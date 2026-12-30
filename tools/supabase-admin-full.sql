-- PYQ Ghar Admin FULL ACCESS — Supabase SQL Editor me EK baar Run karo.
-- Dobara chalane par bhi surakshit hai. Koi secret yahan nahi hai.
-- Malik: sirf pyqghar@gmail.com / vishalvaishnav7023@gmail.com.
-- Khatarnak kaam (mitana/reset) par server khud jaanchta hai:
--   (1) admin email, (2) pichhle 10 minute me OTP/login pushti (amr),
--   (3) pushti-shabd. Teeno bina mana. Har kaam admin_audit me likha jata hai.

-- 1) site_settings: sab setting. Padna sabko (map/banner page ko chahiye),
--    badalna sirf admin.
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
  ('map_offer', '{"unlocked":false,"telegramStart":89,"telegramTarget":250,"instagramStart":78,"instagramTarget":250}'::jsonb),
  ('announcement', '{"enabled":false,"text":"","link":""}'::jsonb)
on conflict (key) do nothing;

-- 2) Views ginati sirf admin padhega.
drop policy if exists "page_views_select_all" on public.page_views;
drop policy if exists "page_views_admin_select" on public.page_views;
create policy "page_views_admin_select" on public.page_views
  for select using (lower(coalesce(auth.jwt() ->> 'email','')) in ('pyqghar@gmail.com','vishalvaishnav7023@gmail.com'));

-- 3) Audit record: khatarnak kaam kisne, kab, kya kiya.
create table if not exists public.admin_audit (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  who text not null,
  action text not null,
  detail text not null default ''
);
alter table public.admin_audit enable row level security;
-- Koi direct policy nahi: sirf neeche wale function (security definer) chhooyenge.

-- 4) Madadgar jaanch: admin hai? taaza OTP/login pushti (10 minute) hai?
create or replace function public.admin_email()
returns text language sql stable as $$
  select lower(coalesce(auth.jwt() ->> 'email',''));
$$;
create or replace function public.admin_fresh()
returns boolean language sql stable as $$
  select public.admin_email() in ('pyqghar@gmail.com','vishalvaishnav7023@gmail.com')
     and exists (
       select 1 from jsonb_array_elements(coalesce(auth.jwt() -> 'amr','[]'::jsonb)) e
       where (e ->> 'timestamp')::bigint > extract(epoch from now())::bigint - 600
     );
$$;
revoke all on function public.admin_email() from public, anon;
revoke all on function public.admin_fresh() from public, anon;
grant execute on function public.admin_email() to authenticated;
grant execute on function public.admin_fresh() to authenticated;

-- 5) Admin aankde.
create or replace function public.admin_stats()
returns jsonb language plpgsql security definer set search_path = public as $$
declare result jsonb;
begin
  if public.admin_email() not in ('pyqghar@gmail.com','vishalvaishnav7023@gmail.com') then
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

-- 6) Audit suchi (sirf admin).
create or replace function public.admin_audit_list()
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if public.admin_email() not in ('pyqghar@gmail.com','vishalvaishnav7023@gmail.com') then
    return '[]'::jsonb;
  end if;
  return coalesce((select jsonb_agg(x) from (
    select at, who, action, detail from admin_audit order by at desc limit 50) x),'[]'::jsonb);
end $$;
revoke all on function public.admin_audit_list() from public, anon;
grant execute on function public.admin_audit_list() to authenticated;

-- 7) KHATARNAK: setting mitana. OTP pushti + 'MITAO' shabd dono chahiye.
create or replace function public.admin_delete_setting(p_key text, p_confirm text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.admin_fresh() then raise exception 'OTP pushti purani hai — dobara OTP pushti karo'; end if;
  if p_confirm <> 'MITAO' then raise exception 'pushti-shabd galat'; end if;
  delete from site_settings where key = p_key;
  get diagnostics n = row_count;
  insert into admin_audit(who, action, detail)
    values (public.admin_email(), 'setting_mitayi', p_key || ' (' || n || ' row)');
  return jsonb_build_object('mita', n, 'key', p_key);
end $$;
revoke all on function public.admin_delete_setting(text,text) from public, anon;
grant execute on function public.admin_delete_setting(text,text) to authenticated;

-- 8) KHATARNAK: views ginati zero. OTP pushti + 'ZERO' shabd dono chahiye.
create or replace function public.admin_reset_views(p_confirm text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.admin_fresh() then raise exception 'OTP pushti purani hai — dobara OTP pushti karo'; end if;
  if p_confirm <> 'ZERO' then raise exception 'pushti-shabd galat'; end if;
  delete from page_views;
  get diagnostics n = row_count;
  insert into admin_audit(who, action, detail)
    values (public.admin_email(), 'views_zero', n || ' row miti');
  return jsonb_build_object('mita', n);
end $$;
revoke all on function public.admin_reset_views(text) from public, anon;
grant execute on function public.admin_reset_views(text) to authenticated;

-- 9) KHATARNAK: ek student ki progress mitana. OTP + 'MITAO' dono chahiye.
create or replace function public.admin_delete_progress(p_user_id text, p_confirm text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.admin_fresh() then raise exception 'OTP pushti purani hai — dobara OTP pushti karo'; end if;
  if p_confirm <> 'MITAO' then raise exception 'pushti-shabd galat'; end if;
  delete from progress where user_id = p_user_id::uuid;
  get diagnostics n = row_count;
  insert into admin_audit(who, action, detail)
    values (public.admin_email(), 'progress_mitayi', p_user_id || ' (' || n || ' row)');
  return jsonb_build_object('mita', n, 'user_id', p_user_id);
end $$;
revoke all on function public.admin_delete_progress(text,text) from public, anon;
grant execute on function public.admin_delete_progress(text,text) to authenticated;
