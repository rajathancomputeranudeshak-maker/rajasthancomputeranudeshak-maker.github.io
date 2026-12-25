-- Ek account = ek device (Vishal aadesh, 25 Dec 2026)
-- Supabase Dashboard > SQL Editor me ek baar Run karo. Free hai, card nahi.
-- Naye device par login hote hi is table me us device ka naam likh jata hai;
-- purana device agli jaanch par khud logout ho jata hai.
-- Table na bane to bhi login chalta hai (purane refresh-token server se
-- band ho jate hain), sirf turant-kick wali jaanch nahi chalti.

create table if not exists public.device_sessions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  device_id text not null,
  updated_at timestamptz not null default now()
);

alter table public.device_sessions enable row level security;

drop policy if exists "own device row select" on public.device_sessions;
create policy "own device row select"
  on public.device_sessions for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "own device row insert" on public.device_sessions;
create policy "own device row insert"
  on public.device_sessions for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "own device row update" on public.device_sessions;
create policy "own device row update"
  on public.device_sessions for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update on public.device_sessions to authenticated;
