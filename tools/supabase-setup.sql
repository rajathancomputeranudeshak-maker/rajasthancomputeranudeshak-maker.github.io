-- Rajasthan PYQ — free login + progress sync setup
-- Supabase dashboard > SQL Editor me ye poora paste karke Run karo. Ek hi baar.
-- Isse ek table banti hai jisme har student ki progress (JSON) rehti hai.
-- RLS (Row Level Security) on hai: har student sirf APNI row dekh/badhal sakta hai.

create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

drop policy if exists "progress_select_own" on public.progress;
create policy "progress_select_own"
  on public.progress for select
  using (auth.uid() = user_id);

drop policy if exists "progress_insert_own" on public.progress;
create policy "progress_insert_own"
  on public.progress for insert
  with check (auth.uid() = user_id);

drop policy if exists "progress_update_own" on public.progress;
create policy "progress_update_own"
  on public.progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update on public.progress to authenticated;

-- Delete policy jaan-boojh kar NAHI di gayi: progress galti se delete nahi hogi.

-- (25 Dec 2026 login audit) Ek student ki progress par aakaar-seema:
-- koi kharab/abuse wala account 500MB free jagah na bhar de.
-- Chalane se pehle check karo koi asal row isse badi to nahi:
--   select user_id, pg_column_size(data) from public.progress
--   order by 2 desc limit 5;
-- Phir ye chalao (ek hi baar; dobara chalane par error aaye to chhod do):
--   alter table public.progress
--     add constraint progress_data_size check (pg_column_size(data) <= 4194304);
