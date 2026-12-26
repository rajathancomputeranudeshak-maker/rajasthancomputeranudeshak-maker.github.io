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
  /* sthiti: guest | trial-ready | trial | expired | paid | refunded */
  function state(now) {
    now = now || Date.now();
    var d = data();
    if (d.paidUntil && d.paidUntil > now) return { kind: 'paid', until: d.paidUntil, data: d };
    if (!user()) return { kind: 'guest', data: d };
    if (d.trialStart) {
      var end = d.trialStart + TRIAL_MS;
      if (now < end) return { kind: 'trial', until: end, daysLeft: Math.ceil((end - now) / 86400000), data: d };
      if (d.refundedAt) return { kind: 'refunded', data: d };
      return { kind: 'expired', until: end, data: d };
    }
    if (d.refundedAt) return { kind: 'refunded', data: d };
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
    ['Target Mock Series', 'अपनी भर्ती के असली pattern, weightage और syllabus पर 10 mock — topic-वार mock के साथ। आने वाला पेपर कैसा होगा, पहले से पता रहेगा।'],
    ['Telegram पर रोज़ की report', 'सुबह 10 बजे mission, रात 11 बजे पूरा हिसाब — तुम्हारे अपने आँकड़ों से, अपने आप।'],
    ['ग़लती वापसी', 'गलत हुए प्रश्न 1-3-7 दिन के क्रम से खुद सामने आएँगे, जब तक पक्के न हो जाएँ।'],
    ['कमज़ोरी की जाँच', 'कौन-सा topic अंक खा रहा है और समय कहाँ जा रहा है — पूरी report।'],
    ['Hard Challenge, बिना सीमा', 'सिर्फ़ hard असली PYQ, pattern/जाल का अभ्यास और कमज़ोर topic का अभ्यास रोज़, बिना सीमा।'],
    ['PDF pack', 'पेपर, answer key और गलती register एक साथ, हल्के logo watermark के साथ। offline pack भी।'],
    ['Score Blueprint और 180-दिन का plan', 'कितने अंक कहाँ से आएँगे और रोज़ क्या करना है — तुम्हारी भर्ती के हिसाब से।'],
    ['Priority doubt solve', 'महीने में 10 सवाल, जवाब सबसे पहले।']
  ];

  function featureList() {
    return '<ul class="saathi-feats">' + FEATURES.map(function (f) {
      return '<li><span><b>' + f[0] + '</b> — ' + f[1] + '</span></li>';
    }).join('') + '</ul>';
  }
  function priceLine() {
    return '<p class="saathi-price"><b>₹' + PRICE + ' / ' + MONTHS + ' महीने</b> ' +
      '<span>= सिर्फ़ ₹16.5 महीना — एक चाय से भी कम। एक बार का Payment, अपने आप दोबारा नहीं कटेगा, छिपा खर्च नहीं।</span></p>';
  }
  function ctaHtml(s) {
    if (s.kind === 'paid') {
      return '<p class="saathi-ok">Saathi चालू है — ' + fmtDate(s.until) + ' तक। Thank you!</p>';
    }
    if (s.kind === 'refunded') {
      return '<p class="saathi-lock">Refund हो गया है — Saathi plan बंद है। ' +
        '<b>PYQ पढ़ाई हमेशा FREE चलेगी, आपका data सुरक्षित है।</b></p>' + priceLine() +
        '<div class="btn-row"><button type="button" class="btn saffron" data-saathi-waitlist>₹' + PRICE + ' / ' + MONTHS + ' महीने — फिर से शुरू करो</button></div>';
    }
    if (s.kind === 'trial') {
      return '<p class="saathi-ok">7-दिन का free trial चालू है — <b>' + s.daysLeft + ' दिन</b> बाकी (' + fmtDate(s.until) + ' तक)। ' +
        'Premium features खुली हैं, पूरा उपयोग करो।</p>' +
        (s.data.waitlistAt
          ? '<p class="saathi-note">Payment खुलते ही तुम्हें सबसे पहले update मिलेगा — waitlist में नाम जुड़ गया है।</p>'
          : '<div class="btn-row"><button type="button" class="btn saffron" data-saathi-waitlist>₹' + PRICE + ' में जारी रखो — पहले update पाओ</button></div>');
    }
    if (s.kind === 'expired') {
      return '<p class="saathi-lock">Trial ख़त्म हो गया है। Premium features रुक गई हैं — ' +
        '<b>PYQ पढ़ाई और तुम्हारा data बिल्कुल FREE चलता रहेगा, कुछ मिटेगा नहीं।</b></p>' +
        priceLine() +
        (s.data.waitlistAt
          ? '<p class="saathi-ok">Waitlist में नाम है — Payment शुरू होते ही सबसे पहले update मिलेगा।</p>'
          : '<div class="btn-row"><button type="button" class="btn saffron" data-saathi-waitlist>₹' + PRICE + ' / ' + MONTHS + ' महीने — पहले update पाओ</button></div>' +
            '<p class="saathi-note">Payment अभी शुरू नहीं हुआ है, इसलिए अभी पैसा नहीं माँगा जा रहा। नाम लिख दो, शुरू होते ही update मिलेगा।</p>');
    }
    if (s.kind === 'trial-ready') {
      return priceLine() +
        '<div class="btn-row"><button type="button" class="btn saffron" data-saathi-trial>7 दिन का free trial शुरू करो</button></div>' +
        '<p class="saathi-note">card नहीं माँगा जाएगा। Trial ख़त्म होने पर पैसा अपने आप नहीं कटेगा — ' +
        'आगे जारी रखना है या नहीं, फ़ैसला तुम्हारा।</p>';
    }
    return priceLine() +
      '<div class="btn-row"><a class="btn saffron" href="login.html?next=saathi.html">free login करके 7-दिन का trial शुरू करो</a></div>' +
      '<p class="saathi-note">Trial के लिए free login चाहिए, ताकि तुम्हारी report और ग़लती वापसी तुम्हारे account से जुड़ी रहे। card नहीं माँगा जाएगा।</p>';
  }
  function cardHtml(full) {
    var s = state();
    var head = '<div class="saathi-head"><h2>PYQ Ghar Saathi <span class="saathi-badge">premium</span></h2>' +
      '<p><b>PYQ test सबके लिए हमेशा FREE है।</b> Saathi में वह है जिसे बनाने में सबसे ज़्यादा मेहनत लगती है — ' +
      'आने वाली परीक्षा के pattern वाला Target Mock, रोज़ की report और तुम्हारी ग़लतियों की वापसी।</p></div>';
    var body = full ? featureList() : '<p class="saathi-note">Target Mock Series • Telegram पर रोज़ की report • ग़लती वापसी • कमज़ोरी की जाँच • PDF pack</p>';
    var more = full ? '' : '<p class="saathi-note"><a href="saathi.html"><b>Saathi में क्या-क्या मिलेगा, पूरा देखो →</b></a></p>';
    return '<section class="panel saathi-card">' + head + body + ctaHtml(s) + more + '</section>';
  }
  /* Premium hub: trial/paid par khula, warna band sandesh — padhai kabhi band nahi */
  function hubHtml() {
    var s = state();
    if (!hasAccess()) {
      return '<section class="panel saathi-card"><h2>Premium features</h2>' +
        '<p>' + (s.kind === 'expired'
          ? 'Trial ख़त्म है, इसलिए premium features बंद हैं। ₹' + PRICE + ' / ' + MONTHS + ' महीने में जारी रहेंगी — Payment शुरू होते ही update मिलेगा।'
          : 'ये features Saathi premium में हैं। 7 दिन बिल्कुल free trial करके देखो, फिर फ़ैसला करो।') + '</p>' +
        '<p class="saathi-note">तब तक सारे PYQ test, topic test, mock और notes FREE चलते रहेंगे।</p></section>';
    }
    return '<section class="panel saathi-card"><h2>तुम्हारी premium features ' +
      (s.kind === 'trial' ? '<span class="saathi-badge">Trial — ' + s.daysLeft + ' दिन बाकी</span>' : '<span class="saathi-badge">Saathi</span>') + '</h2>' +
      '<div class="btn-row">' +
      '<a class="btn" href="index.html#personal-report">रोज़ की report</a>' +
      '<a class="btn ghost" href="revision.html">ग़लती वापसी</a>' +
      '<a class="btn ghost" href="meri-padhai.html#g8-hard">Hard Challenge</a>' +
      '<a class="btn ghost" href="analysis.html">कमज़ोरी की जाँच</a>' +
      '<a class="btn ghost" href="progress.html">Score Blueprint</a>' +
      '</div><p class="saathi-note">Target Mock Series तैयार हो रही है — पहले वही भर्ती आएगी जिसकी परीक्षा सबसे पास है। ' +
      'तैयार होते ही यहीं खुलेगी; झूठा वादा नहीं।</p></section>';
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
    var base = String(c.url).replace(/\/$/, '') + '/rest/v1/';
    var hdrs = { 'apikey': c.anonKey || '', 'Authorization': 'Bearer ' + ((sess && sess.access_token) || c.anonKey || '') };
    var subQ = fetch(base + 'saathi_subscriptions?select=paid_until,plan&user_id=eq.' + encodeURIComponent(u.id) + '&limit=1', { headers: hdrs })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    var ordQ = fetch(base + 'payment_orders?select=status,refunded_at&user_id=eq.' + encodeURIComponent(u.id) + '&order=created_at.desc&limit=1', { headers: hdrs })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    return Promise.all([subQ, ordQ]).then(function (res) {
      var rows = res[0], orders = res[1];
      if (!Array.isArray(rows)) return false; /* server jawab nahi — purani sthiti chhedo mat */
      var d = data(), now = Date.now();
      /* Server hi sach hai: paid_until ghata ho (refund) to wahi likho,
         row na ho to purani tareekh hatao. Sirf badhana purani galti thi. */
      if (rows[0] && rows[0].paid_until) d.paidUntil = new Date(rows[0].paid_until).getTime();
      else delete d.paidUntil;
      var last = Array.isArray(orders) ? orders[0] : null;
      if (last && last.status === 'refunded' && !(d.paidUntil > now)) {
        d.refundedAt = last.refunded_at ? new Date(last.refunded_at).getTime() : now;
      } else if (d.paidUntil > now) {
        delete d.refundedAt;
      }
      d.updatedAt = now;
      write(KEY, d);
      renderAll();
      return true;
    }).catch(function () { return false; });
  }
  window.Saathi = { state: state, hasAccess: hasAccess, startTrial: startTrial, joinWaitlist: joinWaitlist, renderAll: renderAll, refreshFromServer: refreshFromServer };
  function boot() { renderAll(); refreshFromServer(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
