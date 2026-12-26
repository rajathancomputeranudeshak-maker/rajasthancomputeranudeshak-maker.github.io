/* PYQ Ghar payment — Razorpay Checkout + Supabase server-jaanch.
   Pakke niyam (Vishal aadesh 26 Dec 2026):
   - Keemat aur plan ka faisla SERVER karta hai (Edge Function
     create-payment-order). Phone sirf plan ka naam bhejta hai.
   - Plan SIRF server ki jaanch ke baad chalu hota hai: Checkout
     signature + Razorpay se payment ki pushti (verify-payment), aur
     peeche webhook bhi wahi kaam karta hai agar phone band ho jaye.
     Screen par "success" dikhna hi kaafi nahi hai.
   - Har student ki ek pakki Student ID (PG-100001 jaisi) server par
     banti hai, kabhi badalti nahi. Har payment ka receipt number,
     Razorpay payment ID aur sthiti profile me dikhti hai — isiliye
     paisa atke to inhi numberon se track hoga, screenshot ke saath.
   - Payment fail/atke to PYQ padhai aur data kabhi band nahi hota.
   - Card/UPI ki jaankari is website par kabhi nahi aati; payment
     Razorpay ki surakshit screen par hota hai.

   v212 tap-bug fix (26 Dec 2026):
   - Purani galti: catch/success me setStatus() ke turant baad
     renderAll() poora box dobara bana deta tha, isliye error/success
     sandesh ek pal me mit jata tha aur tap par kuch badla nahi
     dikhta tha. Ab sandesh module-level lastStatus me rehta hai,
     renderAll() use naye box me wapas laga deta hai, aur payment ke
     baad sirf history hissa taaza hota hai — poora box nahi banta.
   - Sandesh button ke UPAR, bade aksharon me, role=alert ke saath
     aata hai aur scroll karke dikhaya jata hai.
   - AUTH_CONFIG common.js se async load hota hai; ab uske load hone
     ka intezaar hota hai, bina config ke galat URL par nahi jate.
   - Saare student sandesh saaf Devanagari Hindi me hain. */
(function () {
  'use strict';
  var busy = false;
  /* Aakhri sthiti-sandesh: renderAll() ke baad bhi bacha rehta hai */
  var lastStatus = null; /* { msg, html, kind } kind: error|success|info */
  var authConfigPromise = null;

  function cfg() { return window.PAYMENT_CONFIG || {}; }
  function authCfg() { return window.AUTH_CONFIG || {}; }
  function authReady() { var c = authCfg(); return !!(c.url && c.anonKey); }
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function session() { return read('ssca_auth_session_v1', null); }
  function user() { var s = session(); return (s && s.user && s.user.id) ? s.user : null; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtDate(t) {
    if (!t) return '';
    try { return new Date(t).toLocaleDateString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric' }); }
    catch (e) { return ''; }
  }
  function rupees(paise) { return '₹' + (Number(paise || 0) / 100).toLocaleString('hi-IN'); }

  /* AUTH_CONFIG common.js async load karta hai — uske aane ka
     intezaar karo. Na mile to saaf galti, galat URL par kabhi nahi. */
  function ensureAuthConfig() {
    if (authReady()) return Promise.resolve(authCfg());
    if (authConfigPromise) return authConfigPromise;
    authConfigPromise = new Promise(function (resolve, reject) {
      var done = false;
      var timer = setTimeout(function () {
        if (done) return; done = true; authConfigPromise = null;
        if (authReady()) resolve(authCfg());
        else reject(new Error('भुगतान की तैयारी पूरी नहीं हो पाई। इंटरनेट जाँचकर पेज दोबारा खोलो और फिर कोशिश करो। पैसा नहीं कटा है।'));
      }, 10000);
      function finish(ok) {
        if (done) return; done = true; clearTimeout(timer);
        if (ok && authReady()) resolve(authCfg());
        else {
          authConfigPromise = null;
          reject(new Error('भुगतान की तैयारी पूरी नहीं हो पाई। इंटरनेट जाँचकर पेज दोबारा खोलो और फिर कोशिश करो। पैसा नहीं कटा है।'));
        }
      }
      try {
        var s = document.createElement('script');
        s.src = (window.SITE_ROOT || './') + 'data/auth-config.js?' + (window.SITE_VER || 'v212');
        s.onload = function () { finish(true); };
        s.onerror = function () { finish(false); };
        document.head.appendChild(s);
      } catch (e) { finish(false); }
    });
    return authConfigPromise;
  }

  function fnUrl(name) { return String(authCfg().url || '').replace(/\/$/, '') + '/functions/v1/' + name; }
  function restUrl(path) { return String(authCfg().url || '').replace(/\/$/, '') + '/rest/v1/' + path; }
  function headers(json) {
    var s = session();
    var h = { 'apikey': authCfg().anonKey || '', 'Authorization': 'Bearer ' + ((s && s.access_token) || authCfg().anonKey || '') };
    if (json) h['Content-Type'] = 'application/json';
    return h;
  }
  function postJson(url, body) {
    return fetch(url, { method: 'POST', headers: headers(true), body: JSON.stringify(body || {}) })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (!r.ok) {
            var err = new Error((d && (d.error || d.message)) || '');
            err.status = r.status;
            throw err;
          }
          return d;
        });
      });
  }

  /* Student ID + payment history server se (RLS: sirf apna dikhta hai) */
  function loadMine() {
    if (!user()) return Promise.resolve(null);
    return ensureAuthConfig().then(function () {
      return postJson(restUrl('rpc/get_my_student_code'), {})
        .then(function (code) {
          return fetch(restUrl('payment_orders?select=receipt,student_code,plan,amount_paise,status,razorpay_order_id,razorpay_payment_id,refund_amount_paise,created_at,paid_at,refunded_at&user_id=eq.' + encodeURIComponent(user().id) + '&order=created_at.desc&limit=50'),
            { headers: headers(false) })
            .then(function (r) { return r.ok ? r.json() : []; })
            .then(function (orders) { return { code: code, orders: Array.isArray(orders) ? orders : [] }; });
        });
    }).catch(function () { return null; });
  }

  /* Sirf history hissa taaza karo — sthiti-sandesh aur button ko
     haath mat lagao. Naya data na mile to purana hi rehne do. */
  function refreshHistory() {
    return loadMine().then(function (mine) {
      if (!mine) return;
      document.querySelectorAll('[data-pay-history]').forEach(function (el) { el.innerHTML = historyHtml(mine); });
      document.querySelectorAll('[data-order-list]').forEach(function (el) { el.innerHTML = ordersHtml(mine); bindOrderButtons(el); });
    });
  }

  function statusHindi(st) {
    return {
      created: '⏳ भुगतान शुरू हुआ, पूरा नहीं हुआ',
      paid: '✅ भुगतान सफल — योजना चालू है',
      failed: '❌ भुगतान असफल (पैसा कटा हो तो बैंक से अपने आप वापस आता है)',
      refunded: '↩️ पैसा वापस (refund) हो गया है',
      partially_refunded: '↩️ आधा पैसा वापस (refund) हो गया है'
    }[st] || esc(st);
  }

  function helpLinks(extra) {
    var c = cfg();
    var msg = 'नमस्ते, PYQ Ghar भुगतान में दिक्कत है।' + (extra ? '\n' + extra : '') +
      '\n(स्क्रीनशॉट साथ में भेज रहा/रही हूँ)';
    return '<div class="btn-row">' +
      '<a class="btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + esc(c.helplineWhatsApp || '') +
        '?text=' + encodeURIComponent(msg) + '">💬 WhatsApp सहायता</a>' +
      '<a class="btn ghost" href="mailto:' + esc(c.helplineEmail || '') +
        '?subject=' + encodeURIComponent('PYQ Ghar भुगतान दिक्कत') +
        '&body=' + encodeURIComponent(msg) + '">✉️ ' + esc(c.helplineEmail || '') + '</a>' +
      '<a class="btn ghost" target="_blank" rel="noopener noreferrer" href="' + esc(c.telegram || 'https://t.me/Pyqghar') + '">✈️ Telegram</a></div>';
  }

  function historyHtml(mine) {
    if (!user()) return '';
    if (!mine) return '<p class="saathi-note">Student ID सर्वर से नहीं आ पाई — इंटरनेट जाँचकर पेज दोबारा खोलो। पढ़ाई पर कोई असर नहीं है।</p>';
    var rows = mine.orders.map(function (o) {
      return '<li><b>' + esc(o.receipt) + '</b> • ' + rupees(o.amount_paise) + ' • ' + statusHindi(o.status) +
        '<br><span class="saathi-note">' + fmtDate(o.paid_at || o.created_at) +
        (o.razorpay_payment_id ? ' • Payment ID: ' + esc(o.razorpay_payment_id) : '') + '</span></li>';
    }).join('');
    return '<p>🪪 तुम्हारी पक्की <b>Student ID: ' + esc(mine.code) + '</b> ' +
      '<span class="saathi-note">(यह कभी नहीं बदलेगी — भुगतान की हर दिक्कत में यही नंबर बताना)</span></p>' +
      (rows ? '<h3>मेरे भुगतान</h3><ul class="pay-history">' + rows + '</ul>'
            : '<p class="saathi-note">अभी कोई भुगतान नहीं हुआ है।</p>');
  }


  /* ---- ऑर्डर / लेन-देन tab (Vishal aadesh 26 Dec 20:02 IST) ----
     Sirf apna data: RLS ke saath-saath query me user_id filter bhi hai.
     Khaali ho to imaandar sandesh, jhootha order kabhi nahi. */
  function planLabel(plan) {
    return {
      saathi_test_1: '₹1 भुगतान परीक्षण — 1 दिन Saathi',
      saathi_99_6m: 'PYQ Ghar Saathi — ₹99 / 6 महीने'
    }[plan] || esc(plan || 'योजना');
  }
  function orderStatusHindi(st) {
    return {
      created: 'अधूरा — भुगतान पूरा नहीं हुआ',
      paid: 'भुगतान सफल',
      failed: 'असफल',
      refunded: 'धनवापसी हो गई',
      partially_refunded: 'आंशिक धनवापसी हो गई'
    }[st] || esc(st || '');
  }
  function fmtDateTime(t) {
    if (!t) return '';
    try {
      return new Date(t).toLocaleString('hi-IN', {
        day: 'numeric', month: 'long', year: 'numeric',
        hour: 'numeric', minute: '2-digit'
      });
    } catch (e) { return ''; }
  }
  function orderHtml(o, code) {
    var when = fmtDateTime(o.paid_at || o.created_at);
    var helpExtra = 'Student ID: ' + (o.student_code || code || '') +
      '\nरसीद नंबर: ' + (o.receipt || '') +
      (o.razorpay_payment_id ? '\nPayment ID: ' + o.razorpay_payment_id : '') +
      '\nरकम: ' + rupees(o.amount_paise) + '\nस्थिति: ' + orderStatusHindi(o.status);
    return '<li class="order-item">' +
      '<div class="order-head"><b>' + planLabel(o.plan) + '</b>' +
      '<span class="order-amount">' + rupees(o.amount_paise) + '</span></div>' +
      '<p class="order-status order-status-' + esc(o.status || '') + '">' + orderStatusHindi(o.status) + '</p>' +
      '<dl class="order-meta">' +
      (when ? '<div><dt>तारीख़ और समय</dt><dd>' + esc(when) + '</dd></div>' : '') +
      '<div><dt>रसीद नंबर</dt><dd>' + esc(o.receipt || '—') + '</dd></div>' +
      '<div><dt>Student ID</dt><dd>' + esc(o.student_code || code || '—') + '</dd></div>' +
      (o.razorpay_payment_id ? '<div><dt>Payment ID</dt><dd>' + esc(o.razorpay_payment_id) + '</dd></div>' : '') +
      (o.refunded_at ? '<div><dt>धनवापसी तारीख़</dt><dd>' + esc(fmtDateTime(o.refunded_at)) +
        (o.refund_amount_paise ? ' • ' + rupees(o.refund_amount_paise) : '') + '</dd></div>' : '') +
      '</dl>' +
      '<div class="btn-row">' +
      '<button type="button" class="btn ghost" data-copy-receipt="' + esc(o.receipt || '') + '">रसीद नंबर कॉपी करो</button>' +
      '</div><p class="saathi-note" data-copy-note aria-live="polite"></p>' +
      '<p class="saathi-note">पैसा अटका हो तो रसीद नंबर और स्क्रीनशॉट के साथ सहायता लो:</p>' +
      helpLinks(helpExtra) + '</li>';
  }
  function ordersHtml(mine) {
    if (!user()) {
      return '<p>अपने ऑर्डर देखने के लिए पहले मुफ़्त लॉगिन करो।</p>' +
        '<div class="btn-row"><a class="btn saffron" href="login.html?next=profile.html">मुफ़्त लॉगिन करो</a></div>';
    }
    if (!mine) {
      return '<p>ऑर्डर सर्वर से नहीं आ पाए — इंटरनेट जाँचकर दोबारा कोशिश करो। पढ़ाई पर कोई असर नहीं है।</p>' +
        '<div class="btn-row"><button type="button" class="btn ghost" data-order-retry>दोबारा कोशिश करो</button></div>';
    }
    var head = '<p>तुम्हारी पक्की <b>Student ID: ' + esc(mine.code || '—') + '</b> ' +
      '<span class="saathi-note">(यह कभी नहीं बदलेगी)</span></p>';
    if (!mine.orders.length) {
      return head + '<p><b>अभी कोई ऑर्डर नहीं है।</b></p>' +
        '<p class="saathi-note">जब कोई भुगतान होगा, उसका ऑर्डर, रसीद नंबर और स्थिति यहीं दिखेगी। ' +
        'PYQ पढ़ाई हमेशा मुफ़्त है।</p>' +
        '<div class="btn-row"><a class="btn ghost" href="saathi.html">Saathi योजना देखो</a></div>';
    }
    return head + '<ul class="order-list">' +
      mine.orders.map(function (o) { return orderHtml(o, mine.code); }).join('') + '</ul>';
  }
  function bindOrderButtons(scope) {
    if (!scope || !scope.querySelectorAll) return;
    scope.querySelectorAll('[data-copy-receipt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy-receipt') || '';
        var item = btn.closest ? btn.closest('.order-item') : null;
        var note = item ? item.querySelector('[data-copy-note]') : null;
        function done(ok) {
          if (note) note.textContent = ok
            ? 'रसीद नंबर कॉपी हो गया: ' + text
            : 'कॉपी नहीं हो पाया — रसीद नंबर ऊपर लिखा है: ' + text;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
        } else {
          try {
            var ta = document.createElement('textarea');
            ta.value = text; document.body.appendChild(ta); ta.select();
            var ok = document.execCommand('copy');
            document.body.removeChild(ta); done(!!ok);
          } catch (e) { done(false); }
        }
      });
    });
    scope.querySelectorAll('[data-order-retry]').forEach(function (btn) {
      btn.addEventListener('click', function () { renderOrders(); });
    });
  }
  function renderOrders() {
    var boxes = document.querySelectorAll('[data-order-list]');
    if (!boxes.length) return;
    boxes.forEach(function (el) { el.innerHTML = '<p class="loading-note">लोड हो रहा है…</p>'; });
    if (!user()) {
      boxes.forEach(function (el) { el.innerHTML = ordersHtml(null); });
      return;
    }
    loadMine().then(function (mine) {
      boxes.forEach(function (el) { el.innerHTML = ordersHtml(mine); bindOrderButtons(el); });
    });
  }
  /* Profile ke andar tab: प्रोफ़ाइल | ऑर्डर / लेन-देन.
     Neeche wale 5 tab barkarar, nav me bheed nahi. */
  function bindProfileTabs() {
    var tabs = document.querySelectorAll('[data-profile-tab]');
    if (!tabs.length) return;
    function show(name) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-profile-tab') === name;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      document.querySelectorAll('[data-profile-pane]').forEach(function (pane) {
        pane.hidden = pane.getAttribute('data-profile-pane') !== name;
      });
      if (name === 'orders') renderOrders();
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { show(t.getAttribute('data-profile-tab')); });
    });
    if (window.location && window.location.hash === '#orders') show('orders');
  }

  function paySectionHtml() {
    var c = cfg();
    if (!c.enabled || !c.razorpayKeyId) {
      return '<p class="saathi-note">💳 भुगतान अभी चालू नहीं हुआ है, इसलिए अभी पैसा नहीं माँगा जा रहा है। ' +
        '7-दिन का मुफ़्त परीक्षण (FREE trial) और प्रतीक्षा-सूची (waitlist) चल रही है — भुगतान खुलते ही सबसे पहले ख़बर मिलेगी।</p>';
    }
    var plan = (c.plans || {})[c.mode] || {};
    if (!user()) {
      return '<div class="btn-row"><a class="btn saffron" href="login.html?next=saathi.html">मुफ़्त लॉगिन करके भुगतान करो</a></div>' +
        '<p class="saathi-note">भुगतान तुम्हारे खाते और Student ID से जुड़ा रहेगा, इसलिए पहले मुफ़्त लॉगिन ज़रूरी है।</p>';
    }
    /* Sthiti-sandesh button ke UPAR, bada, role=alert — tap karte hi
       dikhe, neeche chhota text bankar gum na ho. */
    return '<label class="pay-terms" data-pay-terms-wrap><input type="checkbox" data-pay-terms> मैंने नीचे दी गई ' +
      '<b>भुगतान और पैसा-वापसी (refund) की शर्तें</b> पढ़ ली हैं और मुझे मंज़ूर हैं।</label>' +
      '<p data-pay-status role="alert" aria-live="assertive" hidden></p>' +
      '<div class="btn-row"><button type="button" class="btn saffron" data-pay-now>' +
      '💳 ' + esc(plan.label || 'भुगतान करो') + '</button></div>' +
      '<p class="saathi-note">UPI / card / netbanking — भुगतान Razorpay की सुरक्षित स्क्रीन पर होगा, ' +
      'card की जानकारी इस वेबसाइट पर कभी नहीं आती। अपने आप दोबारा पैसा नहीं कटेगा (auto-renew नहीं है)।</p>';
  }

  var STATUS_STYLE = {
    error:   { background: '#fdecea', color: '#7f1d1d', border: '2px solid #dc2626' },
    success: { background: '#e6f4ea', color: '#14532d', border: '2px solid #16a34a' },
    info:    { background: '#fef3c7', color: '#78350f', border: '2px solid #d97706' }
  };

  function paintStatus(el, scroll) {
    var n = el && el.querySelector('[data-pay-status]');
    if (!n || !lastStatus) return;
    var st = STATUS_STYLE[lastStatus.kind] || STATUS_STYLE.info;
    if (lastStatus.html) n.innerHTML = lastStatus.html;
    else n.textContent = lastStatus.msg;
    n.removeAttribute('hidden');
    n.style.display = 'block';
    n.style.fontSize = '17px';
    n.style.fontWeight = '700';
    n.style.lineHeight = '1.55';
    n.style.padding = '12px 14px';
    n.style.margin = '12px 0';
    n.style.borderRadius = '10px';
    n.style.background = st.background;
    n.style.color = st.color;
    n.style.border = st.border;
    if (scroll && n.scrollIntoView) {
      try { n.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
    }
  }

  /* Har tap par turant saaf sthiti. Sandesh lastStatus me rehta hai,
     isliye renderAll() ke baad bhi kabhi nahi mit-ta. */
  function setStatus(el, msg, kind, html) {
    lastStatus = { msg: msg || '', html: html || null, kind: kind || 'info' };
    document.querySelectorAll('[data-payment-box]').forEach(function (box) { paintStatus(box, box === el); });
    if (el && !el.querySelector('[data-pay-status]')) paintStatus(el, true);
  }

  function highlightTerms(el, on) {
    var wrap = el && el.querySelector('[data-pay-terms-wrap]');
    if (!wrap) return;
    if (on) {
      wrap.classList.add('pay-terms-highlight');
      wrap.style.outline = '3px solid #dc2626';
      wrap.style.outlineOffset = '2px';
      wrap.style.background = '#fdecea';
      wrap.style.color = '#7f1d1d';
      wrap.style.padding = '10px';
      wrap.style.borderRadius = '10px';
    } else {
      wrap.classList.remove('pay-terms-highlight');
      wrap.style.outline = '';
      wrap.style.outlineOffset = '';
      wrap.style.background = '';
      wrap.style.color = '';
      wrap.style.padding = '';
      wrap.style.borderRadius = '';
    }
  }

  function renderAll() {
    var boxes = document.querySelectorAll('[data-payment-box]');
    if (!boxes.length) return;
    boxes.forEach(function (el) {
      el.innerHTML = '<section class="panel saathi-card"><h2>💳 भुगतान और मेरी Student ID</h2>' +
        '<div data-pay-history><p class="loading-note">लोड हो रहा है…</p></div>' + paySectionHtml() +
        '<h3>भुगतान में दिक्कत हो तो?</h3>' +
        '<p>पैसा कट गया और योजना चालू नहीं हुई? घबराओ मत — <b>₹1 भी फँसना नहीं चाहिए</b>, यही नियम है। ' +
        'Student ID + रसीद (receipt) नंबर + स्क्रीनशॉट भेज दो, जाँच करके योजना चालू होगी या पैसा वापस मिलेगा।</p>' +
        helpLinks('') + '</section>';
      /* Dobara bane box me bhi purana sandesh wapas lagao */
      paintStatus(el, false);
    });
    boxes.forEach(function (el) {
      var btn = el.querySelector('[data-pay-now]');
      if (btn) btn.addEventListener('click', function () { startPayment(el); });
      var terms = el.querySelector('[data-pay-terms]');
      if (terms) terms.addEventListener('change', function () {
        if (terms.checked) highlightTerms(el, false);
      });
    });
    loadMine().then(function (mine) {
      document.querySelectorAll('[data-pay-history]').forEach(function (el) { el.innerHTML = historyHtml(mine); });
      document.querySelectorAll('[data-order-list]').forEach(function (el) { el.innerHTML = ordersHtml(mine); bindOrderButtons(el); });
    });
  }

  function loadCheckout() {
    if (window.Razorpay) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var done = false;
      var timer = setTimeout(function () {
        if (done) return; done = true;
        reject(new Error('भुगतान वाली स्क्रीन खुलने में बहुत देर हो रही है। इंटरनेट जाँचकर दोबारा कोशिश करो। पैसा नहीं कटा है।'));
      }, 15000);
      var s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = function () {
        if (done) return; done = true; clearTimeout(timer);
        if (window.Razorpay) resolve();
        else reject(new Error('भुगतान वाली स्क्रीन नहीं खुल पाई। इंटरनेट जाँचकर दोबारा कोशिश करो। पैसा नहीं कटा है।'));
      };
      s.onerror = function () {
        if (done) return; done = true; clearTimeout(timer);
        reject(new Error('भुगतान वाली स्क्रीन नहीं खुल पाई। इंटरनेट जाँचकर दोबारा कोशिश करो। पैसा नहीं कटा है।'));
      };
      document.head.appendChild(s);
    });
  }

  function idempotencyKey() {
    var k = null;
    try { k = sessionStorage.getItem('ssca_pay_idem_v1'); } catch (e) {}
    if (!k) {
      k = 'pay-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
      try { sessionStorage.setItem('ssca_pay_idem_v1', k); } catch (e) {}
    }
    return k;
  }
  function clearIdempotency() { try { sessionStorage.removeItem('ssca_pay_idem_v1'); } catch (e) {} }

  var LOGIN_LINK = ' <a href="login.html?next=saathi.html" style="color:inherit;text-decoration:underline">यहाँ दबाकर दोबारा लॉगिन करो</a>।';

  /* Galti ko student ki bhasha me badlo. stage batata hai paisa kata
     ho sakta hai ya nahi — jhootha "paisa nahi kata" kabhi nahi. */
  function friendlyError(err, stage) {
    var paidMaybe = (stage === 'checkout' || stage === 'verify');
    if (err && (err.status === 401 || err.status === 403)) {
      if (paidMaybe) {
        return { msg: '⚠️ लॉगिन की अवधि समाप्त हो गई है। यदि पैसा कट गया है तो घबराओ मत — ' +
          'सर्वर पर जाँच चल रही है और योजना अपने आप चालू हो जाएगी। थोड़ी देर में पेज दोबारा खोलकर देखो; ' +
          'फिर भी चालू न हो तो Student ID + स्क्रीनशॉट सहायता (helpline) पर भेजो, पैसा वापस या योजना — एक ज़रूर मिलेगा।' };
      }
      return {
        msg: '⚠️ लॉगिन की अवधि समाप्त हो गई है, इसलिए भुगतान शुरू नहीं हुआ। पैसा नहीं कटा है। दोबारा लॉगिन करके फिर कोशिश करो।',
        html: '⚠️ लॉगिन की अवधि समाप्त हो गई है, इसलिए भुगतान शुरू नहीं हुआ। पैसा नहीं कटा है।' + LOGIN_LINK
      };
    }
    /* Server ka apna Devanagari sandesh ho to wahi dikhao;
       kaccha angrezi server sandesh student ko kabhi nahi. */
    var m = err && err.message ? String(err.message) : '';
    if (m && /[\u0900-\u097F]/.test(m)) return { msg: '⚠️ ' + m };
    if (paidMaybe) {
      return { msg: '⚠️ भुगतान पूरा नहीं हो पाया। यदि पैसा कट गया है तो बैंक/Razorpay से अपने आप वापस आता है, ' +
        'या सर्वर-जाँच से योजना चालू हो जाएगी। Student ID + स्क्रीनशॉट सहायता (helpline) पर भेज दो, हम जाँच करके बता देंगे।' };
    }
    return { msg: '⚠️ भुगतान शुरू नहीं हो पाया — सर्वर से जवाब नहीं मिला। इंटरनेट जाँचकर दोबारा कोशिश करो। पैसा नहीं कटा है।' };
  }

  function startPayment(el) {
    if (busy) return; /* dobara tap = doosra order kabhi nahi */
    var c = cfg();
    var btn = el.querySelector('[data-pay-now]');
    var terms = el.querySelector('[data-pay-terms]');

    if (!c.enabled || !c.razorpayKeyId) {
      setStatus(el, '⚠️ भुगतान अभी चालू नहीं हुआ है, इसलिए अभी पैसा नहीं माँगा जा रहा है। पैसा नहीं कटा है।', 'error');
      return;
    }
    var s = session();
    var expired = !!(s && s.expires_at && (Number(s.expires_at) * 1000) < Date.now());
    if (!user() || !s || !s.access_token || expired) {
      setStatus(el,
        '⚠️ भुगतान के लिए लॉगिन ज़रूरी है' + (expired ? ' — तुम्हारे लॉगिन की अवधि समाप्त हो गई है' : '') +
        '। पैसा नहीं कटा है। दोबारा लॉगिन करके फिर कोशिश करो।', 'error',
        '⚠️ भुगतान के लिए लॉगिन ज़रूरी है' + (expired ? ' — तुम्हारे लॉगिन की अवधि समाप्त हो गई है' : '') +
        '। पैसा नहीं कटा है।' + LOGIN_LINK);
      return;
    }
    if (terms && !terms.checked) {
      highlightTerms(el, true);
      setStatus(el, '⚠️ पहले नीचे दी गई भुगतान और पैसा-वापसी (refund) की शर्तें पढ़कर ऊपर लाल घेरे वाले खाने में टिक (✓) करो, उसके बाद ही भुगतान होगा। पैसा नहीं कटा है।', 'error');
      if (terms.scrollIntoView) { try { terms.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} }
      if (terms.focus) { try { terms.focus(); } catch (e) {} }
      return;
    }
    highlightTerms(el, false);
    var plan = (c.plans || {})[c.mode] || {};
    if (!plan.id) {
      setStatus(el, '⚠️ भुगतान योजना अभी तैयार नहीं है। थोड़ी देर बाद दोबारा कोशिश करो। पैसा नहीं कटा है।', 'error');
      return;
    }

    busy = true;
    var btnHtml = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.setAttribute('aria-disabled', 'true');
      btn.textContent = '⏳ जाँच हो रही है…';
    }
    function finishBusy() {
      busy = false;
      if (btn) {
        btn.disabled = false;
        btn.removeAttribute('aria-disabled');
        btn.innerHTML = btnHtml;
      }
    }

    var stage = 'taiyaari';
    setStatus(el, '⏳ भुगतान तैयार हो रहा है… कृपया इंतज़ार करो, पेज बंद मत करो।', 'info');
    ensureAuthConfig()
      .then(function () {
        stage = 'order';
        return loadCheckout();
      })
      .then(function () {
        return postJson(fnUrl('create-payment-order'), { plan: plan.id, idempotencyKey: idempotencyKey() });
      })
      .then(function (order) {
        stage = 'checkout';
        setStatus(el, '⏳ भुगतान वाली स्क्रीन खुल रही है…', 'info');
        return new Promise(function (resolve, reject) {
          var u = user() || {};
          var rzp = new window.Razorpay({
            key: c.razorpayKeyId,
            amount: order.amountPaise,
            currency: 'INR',
            name: 'PYQ Ghar',
            description: plan.label || 'PYQ Ghar Saathi',
            order_id: order.razorpayOrderId,
            prefill: { email: u.email || '' },
            notes: { student_code: order.studentCode || '', receipt: order.receipt || '' },
            theme: { color: '#b45309' },
            handler: function (resp) { resolve({ order: order, resp: resp }); },
            modal: {
              ondismiss: function () {
                reject(new Error('भुगतान वाली स्क्रीन बंद हो गई। पैसा कटा हो और योजना चालू न हो तो Student ID + स्क्रीनशॉट सहायता (helpline) पर भेजो — जाँच करके योजना या पैसा वापस मिलेगा।'));
              }
            }
          });
          rzp.on('payment.failed', function () {
            reject(new Error('भुगतान असफल हो गया। पैसा कटा दिखे तो बैंक/Razorpay से अपने आप वापस आता है (आम तौर पर 5-7 कार्य-दिवस)। योजना चालू नहीं हुई है, दोबारा कोशिश कर सकते हो।'));
          });
          rzp.open();
        });
      })
      .then(function (r) {
        stage = 'verify';
        setStatus(el, '⏳ भुगतान मिल गया है, सर्वर पर जाँच हो रही है… पेज बंद मत करो।', 'info');
        return postJson(fnUrl('verify-payment'), {
          razorpay_order_id: r.resp.razorpay_order_id,
          razorpay_payment_id: r.resp.razorpay_payment_id,
          razorpay_signature: r.resp.razorpay_signature
        }).then(function (v) { return { order: r.order, verify: v }; });
      })
      .then(function (r) {
        clearIdempotency();
        /* Plan ki sthiti server se taaza karo — phone ke bharose nahi */
        if (window.Saathi && window.Saathi.refreshFromServer) return window.Saathi.refreshFromServer().then(function () { return r; });
        return r;
      })
      .then(function (r) {
        finishBusy();
        setStatus(el, '✅ भुगतान सफल! रसीद (receipt): ' + (r.order.receipt || '') +
          ' • Student ID: ' + (r.order.studentCode || '') +
          (r.verify && r.verify.paidUntil ? ' • Saathi चालू: ' + fmtDate(r.verify.paidUntil) + ' तक' : ''), 'success');
        refreshHistory(); /* sirf history — sandesh nahi mitega */
      })
      .catch(function (err) {
        finishBusy();
        var f = friendlyError(err, stage);
        setStatus(el, f.msg, 'error', f.html);
        refreshHistory(); /* sirf history — sandesh nahi mitega */
      });
  }

  window.PyqPayment = { renderAll: renderAll, loadMine: loadMine, renderOrders: renderOrders,
    _test: { planLabel: planLabel, orderStatusHindi: orderStatusHindi, orderHtml: orderHtml, ordersHtml: ordersHtml } };
  function init() { renderAll(); bindProfileTabs(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
