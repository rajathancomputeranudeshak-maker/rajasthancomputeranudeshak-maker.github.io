/* Login config — Supabase Free project (Vishal, 24 Dec 2026).
   url: Project URL, anonKey: publishable / public key.
   Ye publishable key PUBLIC hoti hai — website ke code me dikhna normal hai.
   Asli suraksha database ke RLS rules se hoti hai (tools/supabase-setup.sql),
   har student sirf apni progress dekh/badhal sakta hai.
   Secret / service_role key KABHI yahan mat daalna — wo secret hai. */
window.AUTH_CONFIG = {
  url: 'https://yenqyilddlxlohgyqqky.supabase.co',
  anonKey: 'sb_publishable_DZJVv78VFPIxOvpDTfKsqw_InSIDggJ',
  /* Google login: SIRF tab true karo jab Google Cloud + Supabase dashboard
     me Google provider ON ho jaye. False = button dikhega hi nahi, site
     bilkul nahi tootegi. Google Client Secret yahan KABHI nahi — wo sirf
     Supabase dashboard me jaata hai. */
  googleEnabled: false,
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
  /* Ek account = ek device. Naye device par login hote hi purane device
     ke session band (logout scope=others) + device registry jaanch.
     Poori taakat ke liye tools/supabase-device-session.sql dashboard me
     ek baar Run karna hai; bina uske bhi purane refresh-token band hote
     hain, sirf turant-kick wali jaanch nahi chalti. */
  singleDevice: true
};
