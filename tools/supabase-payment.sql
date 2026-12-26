-- PYQ Ghar payment system — Supabase dashboard SQL Editor me ek baar Run
-- (Vishal aadesh 26 Dec 2026: ₹1 test pehle, phir ₹99/6 mahine;
--  har student ki pakki unique ID, har payment track ho, ₹1 bhi na fase)
--
-- Suraksha niyam:
-- * Student sirf APNI Student ID, APNE payment aur APNA plan padh sakta hai.
-- * Payment order banana, plan chalu karna, refund likhna — sirf server
--   (Edge Function, service_role) karega. Phone se koi plan chalu nahi
--   kar sakta, chahe code badal le.
-- * Ek Razorpay payment = ek hi baar plan (idempotent). Webhook dobara
--   aaye ya verify dobara chale, din dobara nahi badhenge.
-- * Student ID ek baar bani to kabhi badlegi nahi (trigger rokta hai).

create extension if not exists pgcrypto;

-- 1) Pakki Student ID: PG-100001, PG-100002 ... (kabhi change nahi)
create sequence if not exists public.student_code_seq start with 100001;

create table if not exists public.student_identity (
  user_id uuid primary key references auth.users(id) on delete cascade,
  student_code text not null unique
    default ('PG-' || nextval('public.student_code_seq')::text),
  created_at timestamptz not null default now()
);
alter table public.student_identity enable row level security;
drop policy if exists "own identity read" on public.student_identity;
create policy "own identity read" on public.student_identity
  for select to authenticated using (auth.uid() = user_id);
grant select on public.student_identity to authenticated;

create or replace function public.student_identity_immutable()
returns trigger language plpgsql as $$
begin
  if new.student_code is distinct from old.student_code
     or new.user_id is distinct from old.user_id then
    raise exception 'Student ID kabhi nahi badalti';
  end if;
  return new;
end $$;
drop trigger if exists student_identity_immutable on public.student_identity;
create trigger student_identity_immutable
  before update on public.student_identity
  for each row execute function public.student_identity_immutable();

-- Login student apni ID le/banaye (pehli baar banti hai, phir wahi milti hai)
create or replace function public.get_my_student_code()
returns text
language plpgsql security definer set search_path = public
as $$
declare v_code text;
begin
  if auth.uid() is null then raise exception 'login chahiye'; end if;
  insert into public.student_identity (user_id) values (auth.uid())
    on conflict (user_id) do nothing;
  select student_code into v_code from public.student_identity
    where user_id = auth.uid();
  return v_code;
end $$;
revoke all on function public.get_my_student_code() from public, anon;
grant execute on function public.get_my_student_code() to authenticated;

-- 2) Har payment ka poora record (track karne ke liye)
create table if not exists public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  student_code text not null,
  plan text not null check (plan in ('saathi_test_1', 'saathi_99_6m')),
  amount_paise integer not null check (amount_paise > 0),
  currency text not null default 'INR',
  status text not null default 'created'
    check (status in ('created', 'paid', 'failed', 'refunded', 'partially_refunded')),
  receipt text not null unique,
  idempotency_key text not null,
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  refund_id text,
  refund_amount_paise integer,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  refunded_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, idempotency_key)
);
create index if not exists payment_orders_user_idx
  on public.payment_orders (user_id, created_at desc);
create index if not exists payment_orders_status_idx
  on public.payment_orders (status, created_at desc);
alter table public.payment_orders enable row level security;
drop policy if exists "own orders read" on public.payment_orders;
create policy "own orders read" on public.payment_orders
  for select to authenticated using (auth.uid() = user_id);
grant select on public.payment_orders to authenticated;
-- Insert/update student ko nahi: sirf service_role (Edge Function).

-- 3) Saathi plan (purani table ho to wahi aage badhegi, data nahi mitega)
create table if not exists public.saathi_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'saathi_99_6m',
  paid_until timestamptz not null,
  payment_ref text,
  updated_at timestamptz not null default now()
);
alter table public.saathi_subscriptions
  add column if not exists student_code text,
  add column if not exists last_payment_id text,
  add column if not exists total_paid_paise integer not null default 0;
alter table public.saathi_subscriptions enable row level security;
drop policy if exists "own subscription read" on public.saathi_subscriptions;
create policy "own subscription read" on public.saathi_subscriptions
  for select to authenticated using (auth.uid() = user_id);
grant select on public.saathi_subscriptions to authenticated;

-- 4) Webhook event record (ek event ek hi baar lage)
create table if not exists public.payment_events (
  event_id text primary key,
  event_type text not null,
  payload jsonb not null,
  received_at timestamptz not null default now()
);
alter table public.payment_events enable row level security;
-- Koi policy nahi: sirf service_role padhega/likhega.

-- 5) Payment safal = plan chalu (sirf service_role bula sakta hai)
--    ₹1 test = 1 din, ₹99 = 6 mahine. Wahi payment dobara aaye to
--    din dobara nahi badhenge. Plan pehle se chalu ho to aage jud jayega.
create or replace function public.apply_payment_success(
  p_razorpay_order_id text,
  p_razorpay_payment_id text,
  p_amount_paise integer
) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_order public.payment_orders%rowtype;
  v_until timestamptz;
  v_days interval;
begin
  select * into v_order from public.payment_orders
    where razorpay_order_id = p_razorpay_order_id for update;
  if not found then raise exception 'order nahi mila'; end if;
  if v_order.amount_paise <> p_amount_paise then
    raise exception 'amount match nahi: order % payment %',
      v_order.amount_paise, p_amount_paise;
  end if;
  if v_order.status = 'paid' and v_order.razorpay_payment_id = p_razorpay_payment_id then
    select paid_until into v_until from public.saathi_subscriptions
      where user_id = v_order.user_id;
    return jsonb_build_object('already', true, 'paid_until', v_until,
      'receipt', v_order.receipt, 'student_code', v_order.student_code);
  end if;
  if v_order.status in ('refunded', 'partially_refunded') then
    raise exception 'refund hue order par plan nahi chalu hoga';
  end if;

  v_days := case v_order.plan
    when 'saathi_test_1' then interval '1 day'
    else interval '6 months' end;

  update public.payment_orders
    set status = 'paid', razorpay_payment_id = p_razorpay_payment_id,
        paid_at = now(), updated_at = now()
    where id = v_order.id;

  insert into public.saathi_subscriptions as s
    (user_id, plan, paid_until, payment_ref, student_code,
     last_payment_id, total_paid_paise, updated_at)
  values (v_order.user_id, v_order.plan, now() + v_days, v_order.receipt,
          v_order.student_code, p_razorpay_payment_id,
          v_order.amount_paise, now())
  on conflict (user_id) do update
    set plan = excluded.plan,
        paid_until = greatest(s.paid_until, now()) + v_days,
        payment_ref = excluded.payment_ref,
        student_code = excluded.student_code,
        last_payment_id = excluded.last_payment_id,
        total_paid_paise = s.total_paid_paise + excluded.total_paid_paise,
        updated_at = now()
  returning paid_until into v_until;

  return jsonb_build_object('already', false, 'paid_until', v_until,
    'receipt', v_order.receipt, 'student_code', v_order.student_code);
end $$;
revoke all on function public.apply_payment_success(text, text, integer)
  from public, anon, authenticated;
grant execute on function public.apply_payment_success(text, text, integer)
  to service_role;

-- 6) Refund record (webhook se; poora refund ho to plan wahin rukega
--    agar plan usi payment se chalu hua tha)
create or replace function public.apply_payment_refund(
  p_razorpay_payment_id text,
  p_refund_id text,
  p_refund_amount_paise integer
) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare v_order public.payment_orders%rowtype;
begin
  select * into v_order from public.payment_orders
    where razorpay_payment_id = p_razorpay_payment_id for update;
  if not found then return jsonb_build_object('found', false); end if;
  if v_order.refund_id = p_refund_id then
    return jsonb_build_object('found', true, 'already', true);
  end if;
  update public.payment_orders
    set status = case when p_refund_amount_paise >= amount_paise
                      then 'refunded' else 'partially_refunded' end,
        refund_id = p_refund_id,
        refund_amount_paise = p_refund_amount_paise,
        refunded_at = now(), updated_at = now()
    where id = v_order.id;
  if p_refund_amount_paise >= v_order.amount_paise then
    update public.saathi_subscriptions
      set paid_until = least(paid_until, now()), updated_at = now()
      where user_id = v_order.user_id
        and last_payment_id = p_razorpay_payment_id;
  end if;
  return jsonb_build_object('found', true, 'already', false,
    'receipt', v_order.receipt, 'student_code', v_order.student_code);
end $$;
revoke all on function public.apply_payment_refund(text, text, integer)
  from public, anon, authenticated;
grant execute on function public.apply_payment_refund(text, text, integer)
  to service_role;
