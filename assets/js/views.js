/* Views counter + takneeki truti ginati (Supabase Free).
   Views: sirf din + page + kul ginati. Ek session me ek page ek baar.
   Truti: sirf page ka naam + chhota saaf vivaran (naam/email/mobile/
   password/uttar kabhi nahi), ek session me zyada se zyada 3, dohraav nahi.
   Dono fail ho to chup-chaap ruk jaate hain, site kabhi nahi toot-ti. */
(function () {
  'use strict';
  try {
    var c = window.AUTH_CONFIG || {};
    var url = String(c.url || '').replace(/\/+$/, '');
    var key = String(c.anonKey || '');
    if (!url || !key) return;
    var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (!page) page = 'index.html';
    if (!/^[a-z0-9-]+\.html$/.test(page)) return;

    function post(fn, body) {
      try {
        fetch(url + '/rest/v1/rpc/' + fn, {
          method: 'POST',
          keepalive: true,
          headers: {
            'apikey': key,
            'Authorization': 'Bearer ' + key,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(body)
        }).catch(function () {});
      } catch (e) {}
    }

    /* Takneeki truti: student ke phone par page toote to hamein pata chale.
       Vivaran saaf karke bheja jaata hai — email, lambe ank aur pata hata kar. */
    var sentErrors = {};
    var errorCount = 0;
    function reportError(raw) {
      try {
        if (errorCount >= 3) return;
        var msg = String(raw || 'unknown')
          .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]')
          .replace(/\d{6,}/g, '[ank]')
          .replace(/https?:\/\/\S+/g, '[link]')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 140);
        if (!msg || sentErrors[msg]) return;
        sentErrors[msg] = 1;
        errorCount += 1;
        post('log_client_error', { p_page: page, p_error: msg });
      } catch (e) {}
    }
    window.addEventListener('error', function (ev) {
      if (ev && ev.message) reportError(ev.message);
    });
    window.addEventListener('unhandledrejection', function (ev) {
      var r = ev && ev.reason;
      reportError(r && r.message ? r.message : r);
    });

    var seenKey = 'ssca_viewed_' + page;
    try {
      if (sessionStorage.getItem(seenKey)) return;
      sessionStorage.setItem(seenKey, '1');
    } catch (e) { /* storage band ho to bhi ek baar bhej do */ }
    function send() { post('increment_page_view', { p_page: page }); }
    if ('requestIdleCallback' in window) requestIdleCallback(send, { timeout: 4000 });
    else setTimeout(send, 1500);
  } catch (e) {}
})();
