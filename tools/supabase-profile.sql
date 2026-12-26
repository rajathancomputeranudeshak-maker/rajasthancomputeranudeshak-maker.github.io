-- Biodata table (Supabase dashboard > SQL Editor, ek baar Run)
-- Naam/bharti/jila/shiksha/mobile/janm-varsh — sab ek hi table me.
-- Photo wala kaam 2026-12-26 ko Vishal ke kehne par hataya gaya:
-- na photo column hai, na storage bucket. Paisa/card nahi.
-- Aadhaar number kabhi nahi manga jayega.
create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 60),
  exam text not null default '' check (char_length(exam) <= 40),
  district text not null default '' check (char_length(district) <= 60),
  education text not null default '' check (char_length(education) <= 40),
  mobile text check (mobile is null or mobile ~ '^[6-9][0-9]{9}$'),
  birth_year integer check (birth_year is null or (birth_year >= 1950 and birth_year <= 2021)),
  updated_at timestamptz not null default now()
);
-- Table pehle ke roop me bani ho to biodata column yahin jud jayenge
alter table public.profiles
  add column if not exists education text not null default ''
    check (char_length(education) <= 40),
  add column if not exists mobile text
    check (mobile is null or mobile ~ '^[6-9][0-9]{9}$'),
  add column if not exists birth_year integer
    check (birth_year is null or (birth_year >= 1950 and birth_year <= 2021));
alter table public.profiles enable row level security;
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = user_id);
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = user_id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on public.profiles to authenticated;
