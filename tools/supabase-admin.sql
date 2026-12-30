-- PYQ Ghar Admin Panel suraksha — Supabase SQL Editor me EK baar Run karo.
-- Sirf Vishal ke 2 email admin hain. Koi secret yahan nahi hai.
-- 1) site_settings: map lock target. Padna sabke liye (map page ko chahiye),
--    badalna sirf admin email se login par.
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
drop policy if exists "site_settings_read_all" on public.site_settings;
create policy "site_settings_read_all" on public.site_settings
  for select using (true);
drop policy if exists "site_settings_admin_write" on public.site_settings;
create policy "site_settings_admin_write" on public.site_settings
  for all
  using (lower(coalesce(auth.jwt() ->> 'email','')) in ('pyqghar@gmail.com','vishalvaishnav7023@gmail.com'))
  with check (lower(coalesce(auth.jwt() ->> 'email','')) in ('pyqghar@gmail.com','vishalvaishnav7023@gmail.com'));
insert into public.site_settings (key, value) values
  ('map_offer', '{"unlocked":false,"telegramStart":89,"telegramTarget":250,"instagramStart":78,"instagramTarget":250}'::jsonb)
on conflict (key) do nothing;

-- 2) Views ginati ab sabke liye khuli nahi — sirf admin padhega.
--    (views badhna increment_page_view RPC se pehle jaisa chalta rahega)
drop policy if exists "page_views_select_all" on public.page_views;
drop policy if exists "page_views_admin_select" on public.page_views;
create policy "page_views_admin_select" on public.page_views
  for select using (lower(coalesce(auth.jwt() ->> 'email','')) in ('pyqghar@gmail.com','vishalvaishnav7023@gmail.com'));

-- 3) Admin aankde: views + student ginati. Email jaanch function ke andar hai,
--    dusra koi login kare to khaali jawab milega, data nahi.
create or replace function public.admin_stats()
returns jsonb language plpgsql security definer set search_path = public as $$
declare result jsonb;
begin
  if lower(coalesce(auth.jwt() ->> 'email','')) not in ('pyqghar@gmail.com','vishalvaishnav7023@gmail.com') then
    return jsonb_build_object('error','sirf admin');
  end if;
  select jsonb_build_object(
    'views_today', coalesce((select sum(views) from page_views where day = (now() at time zone 'Asia/Kolkata')::date),0),
    'views_total', coalesce((select sum(views) from page_views),0),
    'students', (select count(*) from progress),
    'top_pages', coalesce((select jsonb_agg(x) from (
        select page, sum(views) as views from page_views
        where day >= (now() at time zone 'Asia/Kolkata')::date - 6
        group by page order by views desc limit 8) x),'[]'::jsonb)
  ) into result;
  return result;
end $$;
revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;
