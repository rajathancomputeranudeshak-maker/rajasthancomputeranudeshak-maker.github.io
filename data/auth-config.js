/* Login config — Supabase Free project (Vishal, 24 Dec 2026).
   url: Project URL, anonKey: publishable / public key.
   Ye publishable key PUBLIC hoti hai — website ke code me dikhna normal hai.
   Asli suraksha database ke RLS rules se hoti hai (tools/supabase-setup.sql),
   har student sirf apni progress dekh/badhal sakta hai.
   Secret / service_role key KABHI yahan mat daalna — wo secret hai. */
window.AUTH_CONFIG = {
  url: 'https://yenqyilddlxlohgyqqky.supabase.co',
  anonKey: 'sb_publishable_DZJVv78VFPIxOvpDTfKsqw_InSIDggJ',
  /* Google login CHALU (27 Dec 2026): Supabase Google provider ENABLED,
     Site URL https://pyqghar.com, redirect https://pyqghar.com/**.
     Google Client Secret yahan KABHI nahi — wo sirf Supabase dashboard
     me jaata hai. */
  googleEnabled: true,
  /* Turnstile SITE key (public hai, yahan dikhna normal hai).
     Khaali = captcha widget nahi dikhega. SECRET key yahan KABHI nahi —
     wo sirf Supabase dashboard (Bot and Abuse Protection) me jaati hai.
     Kram: pehle ye site key daalkar code live karo, phir dashboard me
     captcha ON karo — ulta kram = saara email login band. */
  turnstileSiteKey: '',
  /* Email confirm: SIRF tab true karo jab dashboard me custom SMTP lag
     jaye, test mail asal inbox me aa jaye aur Confirm email ON ho.
     Tab tak false — warna student confirm link ke intezaar me atka rahega
     (default mailer 2 email/hour). True karte hi bina confirm kiya
     account login nahi hoga aur resend-confirm button kaam karega. */
  emailConfirmRequired: false,
  /* Email OTP (Vishal faisla 27 Dec 2026: Google + email OTP dono).
     SIRF tab true karo jab ye kram poora ho: Brevo custom SMTP live +
     test mail asal inbox me aaya + Magic Link template me {{ .Token }}
     (6 ank ka code, ConfirmationURL nahi) + Turnstile site key upar
     bhari aur dashboard me captcha ON + Confirm email ON.
     True karte hi email raasta password ki jagah OTP code wala ho
     jayega — bina email khole login nahi, farzi khata band. Purane
     account bhi wahi email OTP se khulenge, data nahi mitega. */
  emailOtpEnabled: false,
  /* Ek account = ek device. Naye device par login hote hi purane device
     ke session band (logout scope=others) + device registry jaanch.
     Poori taakat ke liye tools/supabase-device-session.sql dashboard me
     ek baar Run karna hai; bina uske bhi purane refresh-token band hote
     hain, sirf turant-kick wali jaanch nahi chalti. */
  singleDevice: true
};
