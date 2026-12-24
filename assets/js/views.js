/* Views counter (Supabase Free) — sirf din + page + kul ginati.
   Koi IP/personal data/tracking nahi. Ek browser session me ek page
   ek hi baar gina jaata hai, refresh se ginati nahi phoolti.
   Fail ho to chup-chaap ruk jaata hai, site kabhi nahi toot-ti,
   page slow nahi hota (idle samay me halki si request). */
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
    var seenKey = 'ssca_viewed_' + page;
    try {
      if (sessionStorage.getItem(seenKey)) return;
      sessionStorage.setItem(seenKey, '1');
    } catch (e) { /* storage band ho to bhi ek baar bhej do */ }
    function send() {
      try {
        fetch(url + '/rest/v1/rpc/increment_page_view', {
          method: 'POST',
          keepalive: true,
          headers: {
            'apikey': key,
            'Authorization': 'Bearer ' + key,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ p_page: page })
        }).catch(function () {});
      } catch (e) {}
    }
    if ('requestIdleCallback' in window) requestIdleCallback(send, { timeout: 4000 });
    else setTimeout(send, 1500);
  } catch (e) {}
})();
