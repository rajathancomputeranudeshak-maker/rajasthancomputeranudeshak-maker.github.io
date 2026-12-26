/* PYQ Ghar Saathi — premium trial gate (Vishal aadesh 26 Dec 2026)
   Niyam pakke:
   - PYQ test / padhai hamesha FREE. Gate sirf premium (Saathi) suvidha par.
   - Premium pehle din se gate ke saath dikhe, keemat saaf: ₹99 / 6 mahine.
   - Har login student ko ek baar 7-din trial, card nahi mangna.
   - Trial khatm = premium rukega, PYQ padhai aur student data kabhi nahi.
   - Payment abhi live nahi hai — jhootha "kharido" button nahi. Trial ke
     baad waitlist; payment live hote hi pehle khabar. Server par plan
     chalu sirf payment ki server-jaanch ke baad hoga (paidUntil wahi se
     aayega, phone screen ke "success" se nahi).
   Trial sthiti ssca_saathi_v1 me rehti hai aur progress ke saath cloud
   sync hoti hai (auth.js PROGRESS_KEYS), isliye dusre phone par bhi
   wahi trial chalega, dobara 7 din nahi milenge. */
(function () {
  'use strict';
  var KEY = 'ssca_saathi_v1';
  var TRIAL_MS = 7 * 24 * 60 * 60 * 1000;
  var PRICE = 99, MONTHS = 6;

  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function user() {
    var s = read('ssca_auth_session_v1', null);
    return (s && s.user && s.user.id) ? s.user : null;
  }
  function data() {
    var d = read(KEY, {});
    return (d && typeof d === 'object' && !Array.isArray(d)) ? d : {};
  }
  /* sthiti: guest | trial-ready | trial | expired | paid */
  function state(now) {
    now = now || Date.now();
    var d = data();
    if (d.paidUntil && d.paidUntil > now) return { kind: 'paid', until: d.paidUntil, data: d };
    if (!user()) return { kind: 'guest', data: d };
    if (d.trialStart) {
      var end = d.trialStart + TRIAL_MS;
      if (now < end) return { kind: 'trial', until: end, daysLeft: Math.ceil((end - now) / 86400000), data: d };
      return { kind: 'expired', until: end, data: d };
    }
    return { kind: 'trial-ready', data: d };
  }
  function hasAccess(now) {
    var s = state(now);
    return s.kind === 'trial' || s.kind === 'paid';
  }
  function startTrial() {
    if (!user()) { location.href = 'login.html?next=saathi.html'; return false; }
    var d = data();
    if (d.trialStart) return false; /* ek baar hi — dobara trial nahi */
    d.trialStart = Date.now();
    d.updatedAt = Date.now();
    write(KEY, d);
    renderAll();
    return true;
  }
  function joinWaitlist() {
    if (!user()) { location.href = 'login.html?next=saathi.html'; return false; }
    var d = data();
    if (!d.waitlistAt) { d.waitlistAt = Date.now(); d.updatedAt = Date.now(); write(KEY, d); }
    renderAll();
    return true;
  }
  function fmtDate(t) {
    try { return new Date(t).toLocaleDateString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric' }); }
    catch (e) { return ''; }
  }

  var FEATURES = [
    ['🎯', 'Target Mock Series', 'Apni bharti ke asal pattern, weightage aur syllabus par 10 mock — topic-wise mock ke saath. Aane wala paper kaisa aayega, pehle se pata.'],
    ['✈️', 'Telegram par roz personal report', 'Subah 10 baje mission, raat 11 baje poora hisaab — tumhare apne data se, automatic.'],
    ['🔁', 'Galti Wapsi auto-ilaaj', 'Galat prashn 1-3-7 din ke schedule par khud saamne aayenge, jab tak pakke na ho jayein.'],
    ['🩻', 'Kamzori X-Ray + Time Chor', 'Kaun sa topic ank kha raha hai, samay kahan ja raha hai — poori report.'],
    ['🔥', 'Hard Challenge bina seema', 'Sirf hard asal PYQ, Pattern/Trap drill aur kamzor-topic drill roz bina seema.'],
    ['📄', 'PDF print pack', 'Paper + kunji + galti register ek saath, halke logo watermark ke saath. Offline pack bhi.'],
    ['🧭', 'Score Blueprint + 180-din plan', 'Kitne ank kahan se aayenge aur roz kya karna hai — tumhari bharti ke hisaab se.'],
    ['💬', 'Priority doubt', 'Mahine me 10 sawal, jawab sabse pehle.']
  ];

  function featureList() {
    return '<ul class="saathi-feats">' + FEATURES.map(function (f) {
      return '<li><span class="saathi-ico" aria-hidden="true">' + f[0] + '</span><span><b>' + f[1] + '</b> — ' + f[2] + '</span></li>';
    }).join('') + '</ul>';
  }
  function priceLine() {
    return '<p class="saathi-price"><b>₹' + PRICE + ' / ' + MONTHS + ' mahine</b> ' +
      '<span>= sirf ₹16.5/mahina — ek chai se bhi kam. Ek baar ka payment, auto-renew nahi, chhupa kharcha nahi.</span></p>';
  }
  function ctaHtml(s) {
    if (s.kind === 'paid') {
      return '<p class="saathi-ok">✅ Saathi chalu hai — ' + fmtDate(s.until) + ' tak. Dhanyavaad!</p>';
    }
    if (s.kind === 'trial') {
      return '<p class="saathi-ok">✅ 7-din trial chalu hai — <b>' + s.daysLeft + ' din</b> baaki (' + fmtDate(s.until) + ' tak). ' +
        'Premium suvidha khuli hai, poora istemal karo.</p>' +
        (s.data.waitlistAt
          ? '<p class="saathi-note">Payment khulte hi tumhe sabse pehle khabar milegi — waitlist me naam jud gaya hai ✓</p>'
          : '<div class="btn-row"><button type="button" class="btn saffron" data-saathi-waitlist>₹' + PRICE + ' me jaari rakho — pehle khabar pao</button></div>');
    }
    if (s.kind === 'expired') {
      return '<p class="saathi-lock">🔒 Trial khatm ho gaya. Premium suvidha ruk gayi hai — ' +
        '<b>PYQ padhai aur tumhara data bilkul free chalta rahega, kuch mitega nahi.</b></p>' +
        priceLine() +
        (s.data.waitlistAt
          ? '<p class="saathi-ok">✓ Waitlist me naam hai — payment shuru hote hi sabse pehle khabar milegi.</p>'
          : '<div class="btn-row"><button type="button" class="btn saffron" data-saathi-waitlist>₹' + PRICE + ' / ' + MONTHS + ' mahine — pehle khabar pao</button></div>' +
            '<p class="saathi-note">Payment abhi shuru nahi hua hai, isliye abhi paisa nahi manga ja raha. Naam likha do, shuru hote hi khabar milegi.</p>');
    }
    if (s.kind === 'trial-ready') {
      return priceLine() +
        '<div class="btn-row"><button type="button" class="btn saffron" data-saathi-trial>▶ 7 din FREE trial shuru karo</button></div>' +
        '<p class="saathi-note">Card nahi manga jayega. Trial khatm par paisa apne aap nahi katega — ' +
        'aage jaari rakhna hai ya nahi, faisla tumhara.</p>';
    }
    return priceLine() +
      '<div class="btn-row"><a class="btn saffron" href="login.html?next=saathi.html">Free login karke 7-din trial shuru karo</a></div>' +
      '<p class="saathi-note">Trial ke liye free login chahiye taaki tumhari report aur galti-ilaaj tumhare khate se juda rahe. Card nahi manga jayega.</p>';
  }
  function cardHtml(full) {
    var s = state();
    var head = '<div class="saathi-head"><h2>⭐ PYQ Ghar Saathi <span class="saathi-badge">Premium</span></h2>' +
      '<p><b>PYQ test sabke liye hamesha FREE hai.</b> Saathi me wo hai jo banane me sabse zyada mehnat lagti hai — ' +
      'aane wale exam ke pattern wala Target Mock, roz ki personal report aur tumhari galtiyon ka auto-ilaaj.</p></div>';
    var body = full ? featureList() : '<p class="saathi-note">🎯 Target Mock Series • ✈️ Telegram roz report • 🔁 Galti Wapsi • 🩻 Kamzori X-Ray • 📄 PDF pack</p>';
    var more = full ? '' : '<p class="saathi-note"><a href="saathi.html"><b>Saathi me kya-kya milega, poora dekho →</b></a></p>';
    return '<section class="panel saathi-card">' + head + body + ctaHtml(s) + more + '</section>';
  }
  /* Premium hub: trial/paid par khula, warna band sandesh — padhai kabhi band nahi */
  function hubHtml() {
    var s = state();
    if (!hasAccess()) {
      return '<section class="panel saathi-card"><h2>🔒 Premium suvidha</h2>' +
        '<p>' + (s.kind === 'expired'
          ? 'Trial khatm hai, isliye premium suvidha band hai. ₹' + PRICE + ' / ' + MONTHS + ' mahine me jaari rahegi — payment shuru hote hi khabar milegi.'
          : 'Ye suvidha Saathi premium me hai. 7 din bilkul FREE trial karke dekho, phir faisla karo.') + '</p>' +
        '<p class="saathi-note">Tab tak saare PYQ test, topic test, mock aur notes free chalte rahenge.</p></section>';
    }
    return '<section class="panel saathi-card"><h2>⭐ Tumhari premium suvidha ' +
      (s.kind === 'trial' ? '<span class="saathi-badge">Trial — ' + s.daysLeft + ' din baaki</span>' : '<span class="saathi-badge">Saathi</span>') + '</h2>' +
      '<div class="btn-row">' +
      '<a class="btn" href="index.html#personal-report">✈️ Roz ki personal report</a>' +
      '<a class="btn ghost" href="revision.html">🔁 Galti Wapsi</a>' +
      '<a class="btn ghost" href="meri-padhai.html#g8-hard">🔥 Hard Challenge</a>' +
      '<a class="btn ghost" href="analysis.html">🩻 Kamzori X-Ray</a>' +
      '<a class="btn ghost" href="progress.html">🧭 Score Blueprint</a>' +
      '</div><p class="saathi-note">🎯 Target Mock Series taiyaari me hai — pehle wahi bharti aayegi jiski pariksha sabse paas hai. ' +
      'Series taiyaar hote hi yahin khulegi; jhootha vaada nahi.</p></section>';
  }
  function renderAll() {
    document.querySelectorAll('[data-saathi-card]').forEach(function (el) {
      el.innerHTML = cardHtml(el.getAttribute('data-saathi-card') === 'full');
    });
    document.querySelectorAll('[data-saathi-hub]').forEach(function (el) { el.innerHTML = hubHtml(); });
    document.querySelectorAll('[data-saathi-trial]').forEach(function (b) {
      b.addEventListener('click', startTrial);
    });
    document.querySelectorAll('[data-saathi-waitlist]').forEach(function (b) {
      b.addEventListener('click', joinWaitlist);
    });
  }
  /* Payment ke baad plan ki sthiti SERVER se taaza karo.
     paid_until sirf server (payment jaanch/webhook) likhta hai;
     phone yahan use sirf padhkar dikhata hai, khud kabhi nahi badhata. */
  function refreshFromServer() {
    var u = user(), c = window.AUTH_CONFIG || {};
    if (!u || !c.url) return Promise.resolve(false);
    var sess = read('ssca_auth_session_v1', null);
    return fetch(String(c.url).replace(/\/$/, '') + '/rest/v1/saathi_subscriptions?select=paid_until,plan&limit=1', {
      headers: { 'apikey': c.anonKey || '', 'Authorization': 'Bearer ' + ((sess && sess.access_token) || c.anonKey || '') }
    }).then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        if (Array.isArray(rows) && rows[0] && rows[0].paid_until) {
          var until = new Date(rows[0].paid_until).getTime();
          var d = data();
          if (until > (d.paidUntil || 0)) { d.paidUntil = until; d.updatedAt = Date.now(); write(KEY, d); }
          renderAll();
          return true;
        }
        return false;
      }).catch(function () { return false; });
  }
  window.Saathi = { state: state, hasAccess: hasAccess, startTrial: startTrial, joinWaitlist: joinWaitlist, renderAll: renderAll, refreshFromServer: refreshFromServer };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderAll);
  else renderAll();
})();
