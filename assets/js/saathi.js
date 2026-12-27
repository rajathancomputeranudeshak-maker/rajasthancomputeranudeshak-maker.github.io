/* PYQ Ghar Saathi — sab kuch FREE (Vishal aadesh 26 Dec 2026 raat).
   Koi premium nahi, koi trial nahi, koi payment nahi. Saathi naam
   sirf feature ki pehchan hai: Target Mock, roz ki report, galti
   wapsi — sab FREE. Aadhe test bina login, baaki free login se.
   Purana trial/paid data chhua nahi jaata, par gate kahin nahi hai:
   trial khatm hone par bhi kuch band nahi hota. */
(function () {
  'use strict';
  function user() {
    try {
      var s = JSON.parse(localStorage.getItem('ssca_auth_session_v1'));
      return (s && s.user && s.user.id) ? s.user : null;
    } catch (e) { return null; }
  }
  function state() { return { kind: 'free', data: {} }; }
  function hasAccess() { return true; }
  function startTrial() { return true; }
  function joinWaitlist() { return true; }
  function refreshFromServer() { return Promise.resolve(true); }

  var FEATURES = [
    ['Target Mock Series', 'अपनी भर्ती के असली pattern, weightage और syllabus पर mock — topic-वार mock के साथ।'],
    ['Telegram पर रोज़ की report', 'सुबह 10 बजे mission, रात 11 बजे पूरा हिसाब — तुम्हारे अपने आँकड़ों से, अपने आप।'],
    ['ग़लती वापसी', 'गलत हुए प्रश्न 1-3-7 दिन के क्रम से खुद सामने आएँगे, जब तक पक्के न हो जाएँ।'],
    ['कमज़ोरी की जाँच', 'कौन-सा topic अंक खा रहा है और समय कहाँ जा रहा है — पूरी report।'],
    ['Hard Challenge', 'सिर्फ़ hard असली PYQ, pattern का अभ्यास और कमज़ोर topic का अभ्यास रोज़।'],
    ['गलती register print', 'गलती खाता print करके दोहराव करो, हल्के logo watermark के साथ।'],
    ['Score Blueprint और 180-दिन का plan', 'कितने अंक कहाँ से आएँगे और रोज़ क्या करना है — तुम्हारी भर्ती के हिसाब से।']
  ];
  function featureList() {
    return '<ul class="saathi-feats">' + FEATURES.map(function (f) {
      return '<li><span><b>' + f[0] + '</b> — ' + f[1] + '</span></li>';
    }).join('') + '</ul>';
  }
  function freeLine() {
    return '<p class="saathi-ok"><b>सब कुछ FREE है — आधे test बिना login, बाकी free login से। ' +
      '</b></p>';
  }
  function cardHtml(full) {
    /* v258: homepage par Saathi card band box me (Vishal aadesh);
       saathi.html (full) aur profile par pehle jaisa khula. */
    var page = (location.pathname.split('/').pop() || 'index.html');
    var band = !full && (page === 'index.html' || page === '');
    var head = (band
      ? '<summary><b>PYQ Ghar Saathi</b> <span class="saathi-badge">FREE</span> <span class="paper-hint">— खोलो</span></summary>' +
        '<p>Saathi तुम्हारा अपना साथी है — आने वाली परीक्षा के pattern वाला Target Mock, ' +
        'रोज़ की report और तुम्हारी ग़लतियों की वापसी, सब FREE।</p>'
      : '<div class="saathi-head"><h2>PYQ Ghar Saathi <span class="saathi-badge">FREE</span></h2>' +
        '<p>Saathi तुम्हारा अपना साथी है — आने वाली परीक्षा के pattern वाला Target Mock, ' +
        'रोज़ की report और तुम्हारी ग़लतियों की वापसी, सब FREE।</p></div>');
    var body = full ? featureList()
      : '<p class="saathi-note">Target Mock Series • Telegram पर रोज़ की report • ग़लती वापसी • कमज़ोरी की जाँच • गलती print</p>';
    var cta = user()
      ? '<div class="btn-row"><a class="btn saffron" href="tests.html">test शुरू करो</a></div>'
      : '<div class="btn-row"><a class="btn saffron" href="tests.html">बिना login test शुरू करो</a>' +
        '<a class="btn ghost" href="login.html?next=saathi.html">free login करो</a></div>';
    var more = full ? '' : '<p class="saathi-note"><a href="saathi.html"><b>Saathi में क्या-क्या मिलेगा, पूरा देखो →</b></a></p>';
    return band
      ? '<details class="panel saathi-card home-box">' + head + body + freeLine() + cta + more + '</details>'
      : '<section class="panel saathi-card">' + head + body + freeLine() + cta + more + '</section>';
  }
  function hubHtml() {
    return '<section class="panel saathi-card"><h2>तुम्हारी Saathi features <span class="saathi-badge">FREE</span></h2>' +
      '<div class="btn-row">' +
      '<a class="btn" href="index.html#personal-report">रोज़ की report</a>' +
      '<a class="btn ghost" href="revision.html">ग़लती वापसी</a>' +
      '<a class="btn ghost" href="meri-padhai.html#g8-hard">Hard Challenge</a>' +
      '<a class="btn ghost" href="analysis.html">कमज़ोरी की जाँच</a>' +
      '<a class="btn ghost" href="progress.html">Score Blueprint</a>' +
      '</div>' + freeLine() +
      '<p class="saathi-note">Target Mock Series तैयार हो रही है — पहले वही भर्ती आएगी जिसकी परीक्षा सबसे पास है। ' +
      'तैयार होते ही यहीं खुलेगी, बिल्कुल FREE; झूठा वादा नहीं।</p></section>';
  }
  function renderAll() {
    document.querySelectorAll('[data-saathi-card]').forEach(function (el) {
      el.innerHTML = cardHtml(el.getAttribute('data-saathi-card') === 'full');
    });
    document.querySelectorAll('[data-saathi-hub]').forEach(function (el) { el.innerHTML = hubHtml(); });
  }
  window.Saathi = { state: state, hasAccess: hasAccess, startTrial: startTrial,
    joinWaitlist: joinWaitlist, renderAll: renderAll, refreshFromServer: refreshFromServer };
  function boot() {
    renderAll();
    var inp = document.getElementById('saathi-search');
    var grid = document.getElementById('saathi-grid');
    if (inp && grid) inp.addEventListener('input', function () {
      var q = inp.value.trim().toLowerCase();
      grid.querySelectorAll('.feature-box').forEach(function (a) {
        a.style.display = (!q || a.textContent.toLowerCase().indexOf(q) >= 0) ? '' : 'none';
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
