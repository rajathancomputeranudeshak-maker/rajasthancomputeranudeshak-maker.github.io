-- Rajasthan PYQ — takneeki truti ginati (Supabase Free, 26 Dec 2026)
-- Supabase dashboard > SQL Editor me ye poora paste karke Run karo. Ek hi baar.
-- Privacy: sirf din + page ka naam + chhota truti-vivaran + kul ginati.
-- Naam, email, mobile, password, uttar ya IP NAHI rakha jaata.
-- Anon sirf log RPC chala sakta hai; table padhna sirf dashboard/service ko.

create table if not exists public.client_errors (
  day date not null default (now() at time zone 'Asia/Kolkata')::date,
  page text not null,
  error text not null,
  hits bigint not null default 0,
  last_seen timestamptz not null default now(),
  primary key (day, page, error)
);

alter table public.client_errors enable row level security;

revoke all on public.client_errors from anon, authenticated;

create or replace function public.log_client_error(p_page text, p_error text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_error text := left(regexp_replace(coalesce(p_error, ''), '\s+', ' ', 'g'), 140);
begin
  if p_page not in (
    'index.html','vacancy.html','coach.html','tests.html','test.html',
    'pyq.html','analysis.html','syllabus.html','progress.html','gk-hub.html',
    'notes.html','login.html','profile.html','privacy.html','legal.html',
    'current-affairs.html','revision.html','omr-checker.html',
    'meri-padhai.html','404.html'
  ) then
    return;
  end if;
  -- Email ya lambe ank wala vivaran server par bhi nahi ghusega.
  if v_error = '' or v_error ~ '@' or v_error ~ '\d{6,}' then
    return;
  end if;
  insert into public.client_errors (day, page, error, hits, last_seen)
  values ((now() at time zone 'Asia/Kolkata')::date, p_page, v_error, 1, now())
  on conflict (day, page, error)
  do update set hits = public.client_errors.hits + 1, last_seen = now();
end;
$$;

revoke all on function public.log_client_error(text, text) from public;
grant execute on function public.log_client_error(text, text) to anon, authenticated;
