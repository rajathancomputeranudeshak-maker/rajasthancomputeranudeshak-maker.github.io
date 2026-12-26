-- Biodata ke naye column (Supabase dashboard > SQL Editor, ek baar Run)
-- Naam/bharti/jila pehle se hain (tools/supabase-profile.sql).
-- Photo wala kaam hataya gaya hai — tools/supabase-profile.sql ab
-- poori biodata table ek hi Run me bana deta hai, ye file sirf
-- purani table ke liye hai.
-- Mobile/janm-varsh vaikalpik hain. Aadhaar number kabhi nahi manga jayega.
-- Ye SQL na chale to bhi biodata phone + progress sync me surakshit hai;
-- saveProfile purane roop se save kar leta hai.
alter table public.profiles
  add column if not exists education text not null default ''
    check (char_length(education) <= 40),
  add column if not exists mobile text
    check (mobile is null or mobile ~ '^[6-9][0-9]{9}$'),
  add column if not exists birth_year integer
    check (birth_year is null or (birth_year >= 1950 and birth_year <= 2021));
