-- Rajasthan PYQ — views counter (Supabase Free, 24 Dec 2026)
-- Supabase dashboard > SQL Editor me ye poora paste karke Run karo. Ek hi baar.
-- Privacy: sirf din + page ka naam + kul ginati save hoti hai.
-- Koi IP, naam, email, device ya personal data NAHI. Koi tracking nahi.
-- Anon (bina login) sirf increment RPC chala sakta hai aur kul ginati padh
-- sakta hai; table me seedha likh/mita nahi sakta.

create table if not exists public.page_views (
  day date not null default (now() at time zone 'Asia/Kolkata')::date,
  page text not null,
  views bigint not null default 0,
  primary key (day, page)
);

alter table public.page_views enable row level security;

-- Kul ginati sab padh sakte hain (sirf number hai, personal data nahi).
drop policy if exists "page_views_select_all" on public.page_views;
create policy "page_views_select_all"
  on public.page_views for select
  using (true);

-- Seedha insert/update/delete kisi ko nahi — sirf neeche wala RPC.
revoke insert, update, delete on public.page_views from anon, authenticated;
grant select on public.page_views to anon, authenticated;

create or replace function public.increment_page_view(p_page text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Sirf website ke asal page; kachra/spam naam ginati me nahi ghusega.
  if p_page not in (
    'index.html','vacancy.html','coach.html','tests.html','test.html',
    'pyq.html','analysis.html','syllabus.html','progress.html','gk-hub.html',
    'notes.html','login.html','profile.html','privacy.html','legal.html',
    'current-affairs.html','revision.html',
    'omr-checker.html','meri-padhai.html','404.html'
  ) then
    return;
  end if;
  insert into public.page_views (day, page, views)
  values ((now() at time zone 'Asia/Kolkata')::date, p_page, 1)
  on conflict (day, page)
  do update set views = public.page_views.views + 1;
end;
$$;

revoke all on function public.increment_page_view(text) from public;
grant execute on function public.increment_page_view(text) to anon, authenticated;
