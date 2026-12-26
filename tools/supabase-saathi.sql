-- PYQ Ghar Saathi — waitlist + subscription (dashboard SQL Editor me ek baar Run)
-- Payment live hone par plan SIRF server-jaanch (webhook) se chalu hoga,
-- phone screen ke "success" se nahi. paid_until wahi likhega.
create table if not exists public.saathi_waitlist (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.saathi_waitlist enable row level security;
drop policy if exists "own waitlist read" on public.saathi_waitlist;
create policy "own waitlist read" on public.saathi_waitlist
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "own waitlist insert" on public.saathi_waitlist;
create policy "own waitlist insert" on public.saathi_waitlist
  for insert to authenticated with check (auth.uid() = user_id);
grant select, insert on public.saathi_waitlist to authenticated;

create table if not exists public.saathi_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'saathi_99_6m',
  paid_until timestamptz not null,
  payment_ref text,
  updated_at timestamptz not null default now()
);
alter table public.saathi_subscriptions enable row level security;
drop policy if exists "own subscription read" on public.saathi_subscriptions;
create policy "own subscription read" on public.saathi_subscriptions
  for select to authenticated using (auth.uid() = user_id);
-- Insert/update sirf service_role (payment webhook) karega; student nahi.
grant select on public.saathi_subscriptions to authenticated;
