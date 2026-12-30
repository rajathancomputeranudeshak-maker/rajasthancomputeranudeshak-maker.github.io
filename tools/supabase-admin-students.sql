-- PYQ Ghar Admin — Student suchi / block / delete / data view-edit
-- Supabase dashboard > SQL Editor me EK baar Run karo.
-- Dobara chalane par bhi surakshit hai. Koi secret yahan nahi hai.
-- Malik: sirf pyqghar@gmail.com / vishalvaishnav7023@gmail.com.
-- Pehle tools/supabase-admin-full.sql chala hona chahiye (admin_email,
-- admin_fresh, admin_audit wahi se aate hain); ye file unhe dobara bhi
-- bana deti hai taaki akeli chalane par bhi kaam kare.
-- Khatarnak kaam (block/delete/progress badalna) par server khud jaanchta
-- hai: (1) admin email, (2) pichhle 10 minute me OTP/login pushti,
-- (3) pushti-shabd. Har kaam admin_audit me likha jata hai.
-- Malik ke apne 2 email block/delete NAHI ho sakte (server rokta hai) —
-- ye limitation nahi, galti se khud ko band karne se bachaav hai.

-- 0) Zaroori table na bane hon to bana do (purana data nahi mitega).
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
alter table public.profiles enable row level security;
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = user_id);
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = user_id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on public.profiles to authenticated;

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

create table if not exists public.device_sessions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  device_id text not null,
  updated_at timestamptz not null default now()
);
alter table public.device_sessions enable row level security;
drop policy if exists "own device row select" on public.device_sessions;
create policy "own device row select" on public.device_sessions
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "own device row insert" on public.device_sessions;
create policy "own device row insert" on public.device_sessions
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "own device row update" on public.device_sessions;
create policy "own device row update" on public.device_sessions
  for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on public.device_sessions to authenticated;

-- 1) Madadgar jaanch (admin-full wali hi, dobara surakshit).
create table if not exists public.admin_audit (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  who text not null,
  action text not null,
  detail text not null default ''
);
alter table public.admin_audit enable row level security;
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

-- 2) Student suchi: kis id/email se login, naam, bharti, jila, mobile,
--    join taarikh, aakhri login, progress taaza kab, block hai ya nahi.
create or replace function public.admin_students()
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if public.admin_email() not in ('pyqghar@gmail.com','vishalvaishnav7023@gmail.com') then
    return jsonb_build_object('error','sirf admin');
  end if;
  return jsonb_build_object(
    'total', (select count(*) from auth.users),
    'blocked', (select count(*) from auth.users where banned_until > now()),
    'students', coalesce((select jsonb_agg(x) from (
      select u.id as user_id,
             u.email,
             si.student_code,
             coalesce(nullif(p.display_name,''), u.raw_user_meta_data ->> 'full_name',
                      u.raw_user_meta_data ->> 'name', '') as naam,
             coalesce(p.exam,'') as bharti,
             coalesce(p.district,'') as jila,
             coalesce(p.education,'') as shiksha,
             p.mobile,
             p.birth_year,
             u.created_at as join_taarikh,
             u.last_sign_in_at as aakhri_login,
             (u.banned_until is not null and u.banned_until > now()) as block_hai,
             pr.updated_at as progress_taaza,
             case when pr.data is null then 0 else pg_column_size(pr.data) end as progress_size,
             ds.updated_at as device_taaza
        from auth.users u
        left join public.profiles p on p.user_id = u.id
        left join public.student_identity si on si.user_id = u.id
        left join public.progress pr on pr.user_id = u.id
        left join public.device_sessions ds on ds.user_id = u.id
       order by u.last_sign_in_at desc nulls last, u.created_at desc
       limit 500) x), '[]'::jsonb)
  );
end $$;
revoke all on function public.admin_students() from public, anon;
grant execute on function public.admin_students() to authenticated;

-- 3) Ek student ka poora data (profile + progress JSON) — view/edit ke liye.
create or replace function public.admin_student_data(p_user_id text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare result jsonb;
begin
  if public.admin_email() not in ('pyqghar@gmail.com','vishalvaishnav7023@gmail.com') then
    return jsonb_build_object('error','sirf admin');
  end if;
  select jsonb_build_object(
    'user_id', u.id, 'email', u.email, 'student_code', si.student_code,
    'join_taarikh', u.created_at, 'aakhri_login', u.last_sign_in_at,
    'block_hai', (u.banned_until is not null and u.banned_until > now()),
    'profile', coalesce((select to_jsonb(p) from public.profiles p where p.user_id = u.id), '{}'::jsonb),
    'progress', coalesce((select pr.data from public.progress pr where pr.user_id = u.id), '{}'::jsonb),
    'progress_taaza', (select pr.updated_at from public.progress pr where pr.user_id = u.id)
  ) into result
  from auth.users u
  left join public.student_identity si on si.user_id = u.id
  where u.id = p_user_id::uuid;
  return coalesce(result, jsonb_build_object('error','student nahi mila'));
end $$;
revoke all on function public.admin_student_data(text) from public, anon;
grant execute on function public.admin_student_data(text) to authenticated;

-- 4) Student profile edit (naam/bharti/jila/shiksha/mobile) — warning ke
--    baad malik ki marji, OTP nahi (ye mitana nahi hai). Audit me likhega.
create or replace function public.admin_update_student(
  p_user_id text, p_naam text, p_bharti text, p_jila text,
  p_shiksha text, p_mobile text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if public.admin_email() not in ('pyqghar@gmail.com','vishalvaishnav7023@gmail.com') then
    raise exception 'sirf admin';
  end if;
  insert into public.profiles (user_id, display_name, exam, district, education, mobile, updated_at)
  values (p_user_id::uuid, left(coalesce(p_naam,''),60), left(coalesce(p_bharti,''),40),
          left(coalesce(p_jila,''),60), left(coalesce(p_shiksha,''),40),
          nullif(trim(coalesce(p_mobile,'')),''), now())
  on conflict (user_id) do update set
    display_name = excluded.display_name, exam = excluded.exam,
    district = excluded.district, education = excluded.education,
    mobile = excluded.mobile, updated_at = now();
  insert into public.admin_audit(who, action, detail)
    values (public.admin_email(), 'student_profile_edit', p_user_id);
  return jsonb_build_object('ok', true, 'user_id', p_user_id);
end $$;
revoke all on function public.admin_update_student(text,text,text,text,text,text) from public, anon;
grant execute on function public.admin_update_student(text,text,text,text,text,text) to authenticated;

-- 5) KHATARNAK: student block / unblock. OTP pushti + shabd dono chahiye.
--    Block = login band + chalu session turant khatm. Data nahi mit-ta.
create or replace function public.admin_block_student(
  p_user_id text, p_block boolean, p_confirm text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_email text;
begin
  if not public.admin_fresh() then raise exception 'OTP pushti purani hai — dobara OTP pushti karo'; end if;
  if p_confirm <> 'BLOCK' then raise exception 'pushti-shabd galat'; end if;
  select lower(email) into v_email from auth.users where id = p_user_id::uuid;
  if v_email is null then raise exception 'student nahi mila'; end if;
  if v_email in ('pyqghar@gmail.com','vishalvaishnav7023@gmail.com') then
    raise exception 'malik ka apna account block nahi hoga';
  end if;
  update auth.users
     set banned_until = case when p_block then now() + interval '100 years' else null end
   where id = p_user_id::uuid;
  if p_block then
    delete from auth.sessions where user_id = p_user_id::uuid;
  end if;
  insert into public.admin_audit(who, action, detail)
    values (public.admin_email(),
            case when p_block then 'student_block' else 'student_unblock' end,
            v_email || ' (' || p_user_id || ')');
  return jsonb_build_object('ok', true, 'email', v_email, 'block_hai', p_block);
end $$;
revoke all on function public.admin_block_student(text,boolean,text) from public, anon;
grant execute on function public.admin_block_student(text,boolean,text) to authenticated;

-- 6) KHATARNAK: student poora delete (account + progress + profile sab).
--    OTP pushti + 'MITAO' shabd dono chahiye. Wapas nahi aayega.
create or replace function public.admin_delete_student(p_user_id text, p_confirm text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_email text;
begin
  if not public.admin_fresh() then raise exception 'OTP pushti purani hai — dobara OTP pushti karo'; end if;
  if p_confirm <> 'MITAO' then raise exception 'pushti-shabd galat'; end if;
  select lower(email) into v_email from auth.users where id = p_user_id::uuid;
  if v_email is null then raise exception 'student nahi mila'; end if;
  if v_email in ('pyqghar@gmail.com','vishalvaishnav7023@gmail.com') then
    raise exception 'malik ka apna account delete nahi hoga';
  end if;
  delete from auth.users where id = p_user_id::uuid;
  insert into public.admin_audit(who, action, detail)
    values (public.admin_email(), 'student_delete', v_email || ' (' || p_user_id || ')');
  return jsonb_build_object('ok', true, 'email', v_email);
end $$;
revoke all on function public.admin_delete_student(text,text) from public, anon;
grant execute on function public.admin_delete_student(text,text) to authenticated;

-- 7) KHATARNAK: student progress JSON badalna. OTP + 'BADLO' dono chahiye.
create or replace function public.admin_set_progress(
  p_user_id text, p_data jsonb, p_confirm text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not public.admin_fresh() then raise exception 'OTP pushti purani hai — dobara OTP pushti karo'; end if;
  if p_confirm <> 'BADLO' then raise exception 'pushti-shabd galat'; end if;
  if jsonb_typeof(p_data) <> 'object' then raise exception 'progress JSON object hona chahiye'; end if;
  insert into public.progress (user_id, data, updated_at)
  values (p_user_id::uuid, p_data, now())
  on conflict (user_id) do update set data = excluded.data, updated_at = now();
  insert into public.admin_audit(who, action, detail)
    values (public.admin_email(), 'progress_badla', p_user_id);
  return jsonb_build_object('ok', true, 'user_id', p_user_id);
end $$;
revoke all on function public.admin_set_progress(text,jsonb,text) from public, anon;
grant execute on function public.admin_set_progress(text,jsonb,text) to authenticated;

-- 8) Views ka poora record (pichhle 30 din, din-page ginati) — sirf admin.
create or replace function public.admin_views()
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if public.admin_email() not in ('pyqghar@gmail.com','vishalvaishnav7023@gmail.com') then
    return jsonb_build_object('error','sirf admin');
  end if;
  return coalesce((select jsonb_agg(x) from (
    select day, page, views from public.page_views
     where day >= (now() at time zone 'Asia/Kolkata')::date - 29
     order by day desc, views desc limit 500) x), '[]'::jsonb);
end $$;
revoke all on function public.admin_views() from public, anon;
grant execute on function public.admin_views() to authenticated;
