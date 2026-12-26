-- PYQ Ghar — farzi/galat-spelling email server par rokna
-- Vishal aadesh 26 Dec 2026: vishal@gnail.coms jaisa farzi khata ban gaya tha.
-- Website ki jaanch (assets/js/auth.js) ke saath ye server jaanch bhi lagegi,
-- taaki koi seedha API se bhi galat-spelling/temporary email ka khata na bana sake.
-- Supabase Dashboard -> SQL Editor me ek baar Run karna hai.
-- Sach: email ka asal malik hona sirf confirm-link se sabit hota hai;
-- uske liye Brevo SMTP + Confirm email ON ab bhi zaroori hai.
-- Ye guard purane khaton ko nahi chhuta, sirf naya khata rokta hai.

create or replace function public.reject_fake_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  d text := lower(split_part(coalesce(new.email, ''), '@', 2));
  stem text := split_part(d, '.', 1);
begin
  -- Asal bade provider ke sahi pate hamesha chalenge
  if d in ('gmail.com','googlemail.com','yahoo.com','yahoo.co.in','yahoo.in',
           'yahoo.co.uk','outlook.com','outlook.in','outlook.co.in','hotmail.com',
           'hotmail.co.in','hotmail.co.uk','live.com','live.in','live.co.in',
           'live.co.uk','rediffmail.com','rediff.com','icloud.com','me.com',
           'mac.com','zoho.com','zoho.in','zoho.eu','proton.me','protonmail.com',
           'protonmail.ch','pm.me','msn.com','aol.com','aol.co.uk','mail.com',
           'email.com','ymail.com','rocketmail.com','gmx.com','gmx.net','gmx.de',
           'yandex.com','yandex.ru','qq.com','163.com','126.com','fastmail.com',
           'hushmail.com','tutanota.com','tuta.io','inbox.com','gail.com')
     or d ~ '\.(gov|nic|ac|edu)\.in$' then
    return new;
  end if;

  -- Bade provider ke naam par galat pata: gmail.con, gmail.coms, yahoo.xyz ...
  if stem in ('gmail','googlemail','yahoo','outlook','hotmail','rediffmail',
              'icloud','protonmail','zoho','live','msn','aol','ymail') then
    raise exception 'Email me galti hai — sahi asal email likho, jaise naam@gmail.com';
  end if;

  -- Provider naam chipka hua farzi domain: mygmail.com, gmail123.com ...
  if stem like '%gmail%' or stem like '%yahoo%' or stem like '%outlook%'
     or stem like '%hotmail%' or stem like '%rediffmail%' or stem like '%icloud%' then
    raise exception 'Email me galti hai — sahi asal email likho, jaise naam@gmail.com';
  end if;

  -- Aam galat spelling
  if d in ('gnail.com','gamil.com','gmial.com','gmaill.com','gmal.com','gmai.com',
           'gmail.con','gmail.coom','gmail.cm','gmail.om','gmail.comm','gmail.coms',
           'yaho.com','yahooo.com','yahoo.con','yahoo.cm','yahho.com','yhaoo.com',
           'outlok.com','outllook.com','outlook.con','hotmal.com','hotmial.com',
           'hotmail.con','rediffmal.com','redifmail.com','icloud.con','icoud.com',
           'live.con','msn.con','aol.con','zoho.con','protonmail.con') then
    raise exception 'Email me galti hai — sahi asal email likho, jaise naam@gmail.com';
  end if;

  -- Temporary/farzi email service
  if d in ('tempmail.com','temp-mail.org','10minutemail.com','guerrillamail.com',
           'mailinator.com','yopmail.com','throwawaymail.com','fakeinbox.com',
           'sharklasers.com','getnada.com','maildrop.cc','dispostable.com',
           'trashmail.com','example.com','test.com','tempinbox.com','mailnesia.com',
           'mintemail.com','spamgourmet.com','mytemp.email','tempmailo.com',
           'burnermail.io','emailondeck.com','inboxkitten.com','mohmal.com',
           'tmail.com','tmpmail.org','anonbox.net','mailcatch.com','spambox.us',
           'trash-mail.com') then
    raise exception 'Asthayi email nahi chalega — apna asal email likho';
  end if;

  return new;
end;
$$;

drop trigger if exists reject_fake_email on auth.users;
create trigger reject_fake_email
  before insert on auth.users
  for each row execute function public.reject_fake_email();
