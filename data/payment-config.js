/* PYQ Ghar payment config — PUBLIC jaankari hi yahan aayegi.
   Razorpay Key ID (rzp_test_... / rzp_live_...) public hoti hai, website
   code me dikhna normal hai. Key SECRET aur Webhook SECRET yahan KABHI
   mat daalna — wo sirf Supabase Edge Functions Secrets me jaate hain.
   Keemat ka asal faisla server (Edge Function) karta hai; yahan ki keemat
   sirf student ko dikhane ke liye hai, badalne se payment nahi badlega.

   Kram (Vishal aadesh 26 Dec 2026):
   1) Pehle mode 'test1' — ₹1 ka asal payment karke poora system check
      (plan chalu, receipt, refund, bank settlement). ₹1 par 1 din
      Saathi milega, ek khate par ek hi baar.
   2) Sab theek ho to enabled true + mode 'live' + live Key ID daalo —
      tab ₹99 / 6 mahine wala plan khulega.
   enabled false = payment button band, sirf waitlist/trial chalega.
   Jhootha "kharido" button kabhi nahi dikhana. */
window.PAYMENT_CONFIG = {
  enabled: false, /* Sab kuch FREE (26 Dec raat): naya payment band */
  mode: 'test1', /* 'test1' = ₹1 test | 'live' = ₹99 / 6 mahine */
  razorpayKeyId: 'rzp_live_UGhAT4MecCk8dl',
  plans: {
    test1: { id: 'saathi_test_1', amountPaise: 100, label: 'पुराना test record' },
    live: { id: 'saathi_99_6m', amountPaise: 9900, label: 'पुराना plan record' }
  },
  helplineWhatsApp: '916367180391',
  helplineEmail: 'pyqghar@gmail.com',
  telegram: 'https://t.me/Pyqghar'
};
