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
     Razorpay ki surakshit screen par hota hai. */
(function () {
  'use strict';
  var busy = false;

  function cfg() { return window.PAYMENT_CONFIG || {}; }
  function authCfg() { return window.AUTH_CONFIG || {}; }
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
          if (!r.ok) throw new Error((d && (d.error || d.message)) || ('Server jawab nahi de raha (' + r.status + ')'));
          return d;
        });
      });
  }

  /* Student ID + payment history server se (RLS: sirf apna dikhta hai) */
  function loadMine() {
    if (!user()) return Promise.resolve(null);
    return postJson(restUrl('rpc/get_my_student_code'), {})
      .then(function (code) {
        return fetch(restUrl('payment_orders?select=receipt,plan,amount_paise,status,razorpay_payment_id,created_at,paid_at,refunded_at&order=created_at.desc&limit=20'),
          { headers: headers(false) })
          .then(function (r) { return r.ok ? r.json() : []; })
          .then(function (orders) { return { code: code, orders: Array.isArray(orders) ? orders : [] }; });
      })
      .catch(function () { return null; });
  }

  function statusHindi(st) {
    return {
      created: '⏳ Payment shuru hua, pura nahi',
      paid: '✅ Payment safal — plan chalu',
      failed: '❌ Payment fail (paisa kata ho to bank se apne aap wapas)',
      refunded: '↩️ Refund ho gaya',
      partially_refunded: '↩️ Aadha refund ho gaya'
    }[st] || esc(st);
  }

  function helpLinks(extra) {
    var c = cfg();
    var msg = 'Namaste, PYQ Ghar payment me dikkat hai.' + (extra ? '\n' + extra : '') +
      '\n(Screenshot saath me bhej raha/rahi hoon)';
    return '<div class="btn-row">' +
      '<a class="btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + esc(c.helplineWhatsApp || '') +
        '?text=' + encodeURIComponent(msg) + '">💬 WhatsApp helpline</a>' +
      '<a class="btn ghost" href="mailto:' + esc(c.helplineEmail || '') +
        '?subject=' + encodeURIComponent('PYQ Ghar payment dikkat') +
        '&body=' + encodeURIComponent(msg) + '">✉️ ' + esc(c.helplineEmail || '') + '</a>' +
      '<a class="btn ghost" target="_blank" rel="noopener noreferrer" href="' + esc(c.telegram || 'https://t.me/Pyqghar') + '">✈️ Telegram</a></div>';
  }

  function historyHtml(mine) {
    if (!user()) return '';
    if (!mine) return '<p class="saathi-note">Student ID server se nahi aa payi — net check karke page dobara kholo. Padhai par koi asar nahi.</p>';
    var rows = mine.orders.map(function (o) {
      return '<li><b>' + esc(o.receipt) + '</b> • ' + rupees(o.amount_paise) + ' • ' + statusHindi(o.status) +
        '<br><span class="saathi-note">' + fmtDate(o.paid_at || o.created_at) +
        (o.razorpay_payment_id ? ' • Payment ID: ' + esc(o.razorpay_payment_id) : '') + '</span></li>';
    }).join('');
    return '<p>🪪 Tumhari pakki <b>Student ID: ' + esc(mine.code) + '</b> ' +
      '<span class="saathi-note">(ye kabhi badlegi nahi — payment ki har dikkat me yahi number batana)</span></p>' +
      (rows ? '<h3>Mere payment</h3><ul class="pay-history">' + rows + '</ul>'
            : '<p class="saathi-note">Abhi koi payment nahi hua hai.</p>');
  }

  function paySectionHtml() {
    var c = cfg();
    if (!c.enabled || !c.razorpayKeyId) {
      return '<p class="saathi-note">💳 Payment abhi chalu nahi hua hai, isliye abhi paisa nahi manga ja raha. ' +
        '7-din FREE trial aur waitlist chal raha hai — payment khulte hi sabse pehle khabar milegi.</p>';
    }
    var plan = (c.plans || {})[c.mode] || {};
    if (!user()) {
      return '<div class="btn-row"><a class="btn saffron" href="login.html?next=saathi.html">Free login karke payment karo</a></div>' +
        '<p class="saathi-note">Payment tumhare khate aur Student ID se juda rahega, isliye pehle free login zaroori hai.</p>';
    }
    return '<label class="pay-terms"><input type="checkbox" data-pay-terms> Maine neeche di gayi ' +
      '<b>payment aur refund ki shartein</b> padh li hain aur manzoor hain.</label>' +
      '<div class="btn-row"><button type="button" class="btn saffron" data-pay-now>' +
      '💳 ' + esc(plan.label || 'Payment karo') + '</button></div>' +
      '<p class="saathi-note">UPI / card / netbanking — payment Razorpay ki surakshit screen par hoga, ' +
      'card ki jaankari is website par kabhi nahi aati. Auto-renew nahi hai, paisa apne aap dobara nahi katega.</p>' +
      '<p class="saathi-note" data-pay-status role="status"></p>';
  }

  function renderAll() {
    var boxes = document.querySelectorAll('[data-payment-box]');
    if (!boxes.length) return;
    boxes.forEach(function (el) {
      el.innerHTML = '<section class="panel saathi-card"><h2>💳 Payment aur meri Student ID</h2>' +
        '<div data-pay-history><p class="loading-note">लोड हो रहा है…</p></div>' + paySectionHtml() +
        '<h3>Payment me dikkat ho to?</h3>' +
        '<p>Paisa kat gaya aur plan chalu nahi hua? Ghabrao mat — <b>₹1 bhi fasna nahi chahiye</b>, yahi niyam hai. ' +
        'Student ID + receipt number + screenshot bhej do, jaanch karke plan chalu hoga ya paisa wapas.</p>' +
        helpLinks('') + '</section>';
    });
    boxes.forEach(function (el) {
      var btn = el.querySelector('[data-pay-now]');
      if (btn) btn.addEventListener('click', function () { startPayment(el); });
    });
    loadMine().then(function (mine) {
      document.querySelectorAll('[data-pay-history]').forEach(function (el) { el.innerHTML = historyHtml(mine); });
    });
  }

  function loadCheckout() {
    if (window.Razorpay) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = resolve;
      s.onerror = function () { reject(new Error('Payment screen load nahi hui — net check karke dobara try karo. Paisa nahi kata hai.')); };
      document.head.appendChild(s);
    });
  }

  function setStatus(el, msg) {
    var n = el && el.querySelector('[data-pay-status]');
    if (n) n.textContent = msg;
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

  function startPayment(el) {
    if (busy) return;
    var c = cfg();
    var terms = el.querySelector('[data-pay-terms]');
    if (terms && !terms.checked) { setStatus(el, 'Pehle payment/refund shartein padhkar tick karo, phir payment hoga.'); return; }
    var plan = (c.plans || {})[c.mode] || {};
    busy = true;
    setStatus(el, 'Payment taiyaar ho raha hai…');
    loadCheckout()
      .then(function () {
        return postJson(fnUrl('create-payment-order'), { plan: plan.id, idempotencyKey: idempotencyKey() });
      })
      .then(function (order) {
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
                reject(new Error('Payment screen band ho gayi. Paisa kata ho aur plan chalu na ho to Student ID + screenshot helpline par bhejo — jaanch karke plan ya refund milega.'));
              }
            }
          });
          rzp.on('payment.failed', function () {
            reject(new Error('Payment fail ho gaya. Paisa kata dikhe to bank/Razorpay se apne aap wapas aata hai (aam taur par 5-7 working din). Plan chalu nahi hua hai, dobara try kar sakte ho.'));
          });
          rzp.open();
        });
      })
      .then(function (r) {
        setStatus(el, 'Payment mil gaya, server par jaanch ho rahi hai…');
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
        busy = false;
        setStatus(el, '✅ Payment safal! Receipt: ' + (r.order.receipt || '') +
          ' • Student ID: ' + (r.order.studentCode || '') +
          (r.verify && r.verify.paidUntil ? ' • Saathi chalu: ' + fmtDate(r.verify.paidUntil) + ' tak' : ''));
        renderAll();
      })
      .catch(function (err) {
        busy = false;
        setStatus(el, '⚠️ ' + (err && err.message ? err.message : 'Payment pura nahi hua. Paisa kata ho to helpline par Student ID + screenshot bhejo.'));
        renderAll();
      });
  }

  window.PyqPayment = { renderAll: renderAll, loadMine: loadMine };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderAll);
  else renderAll();
})();
