/* Premium home card: streak + progress ring + aaj ka target 25 + motivation.
   Sab asal attempts data se; koi jhoothi streak/rank nahi. Data na ho to
   imaandar pehla-kadam sandesh. Student data sirf padha jata hai, badla nahi. */
(function () {
  'use strict';
  var el = document.getElementById('premium-card');
  if (!el) return;
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function dayKey(t) { var d = t ? new Date(t) : new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  var attempts = (window.Store && window.Store.attempts) ? window.Store.attempts() : read('ssca_attempts_v1', []);
  if (!Array.isArray(attempts)) attempts = [];
  var perDay = {};
  attempts.forEach(function (a) {
    if (!a || !a.at) return;
    var d = dayKey(a.at);
    perDay[d] = (perDay[d] || 0) + (a.correct || 0) + (a.wrong || 0) + (a.e || 0);
  });
  var today = dayKey();
  var todayQ = perDay[today] || 0;
  var TARGET = 25;
  /* Streak: aaj padhai hui to aaj se, warna kal se peeche ginna (aaj ka din
     abhi baaki hai, streak tooti nahi dikhayenge). */
  var streak = (window.Coach && window.Coach.streak) ? window.Coach.streak(attempts, today) : 0;
  if (!window.Coach || !window.Coach.streak) {
    var cursor = new Date();
    if (!perDay[today]) cursor.setDate(cursor.getDate() - 1);
    while (perDay[dayKey(cursor)] > 0) { streak++; cursor.setDate(cursor.getDate() - 1); }
  }
  var pct = Math.min(100, Math.round(todayQ / TARGET * 100));
  var R = 34, C = 2 * Math.PI * R;
  var quotes = [
    'रोज़ थोड़ा, पर रोज़ — यही selection का रास्ता है।',
    'गलती शर्म नहीं, अगली बार का सही उत्तर है।',
    'असली पेपर से अभ्यास, असली परीक्षा में आत्मविश्वास।',
    'आज के 25 सवाल, कल की मेरिट से एक कदम पास।',
    'धीरे चलो, पर रुको मत — सिलेबस रोज़ छोटा होता है।',
    'कमज़ोर विषय ही सबसे ज़्यादा अंक देता है, उसे पहले पकड़ो।',
    'Revision बिना पढ़ाई अधूरी है — गलती वापसी रोज़ करो।'
  ];
  var quote = quotes[Math.floor(Date.now() / 86400000) % quotes.length];
  var ring = '<svg class="prem-ring" viewBox="0 0 84 84" role="img" aria-label="आज का लक्ष्य ' + pct + '% पूरा">' +
    '<circle cx="42" cy="42" r="' + R + '" class="prem-ring-bg"></circle>' +
    '<circle cx="42" cy="42" r="' + R + '" class="prem-ring-fg" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct / 100)).toFixed(1) + '"></circle>' +
    '<text x="42" y="40" class="prem-ring-num">' + todayQ + '/' + TARGET + '</text>' +
    '<text x="42" y="56" class="prem-ring-lbl">आज के सवाल</text></svg>';
  var head = todayQ >= TARGET
    ? '🎉 आज का लक्ष्य पूरा! अब गलती वापसी या एक मॉक और।'
    : (todayQ > 0 ? 'बढ़िया जा रहे हो — बस ' + (TARGET - todayQ) + ' सवाल और।'
      : 'आज का पहला कदम: सिर्फ़ 25 सवाल। सोचना नहीं, शुरू करो।');
  el.innerHTML = '<section class="panel premium-card">' + ring +
    '<div class="prem-body"><h2>🎯 आज का Target: ' + TARGET + ' सवाल</h2>' +
    '<p class="prem-streak">' + (streak > 0 ? '🔥 <b>' + streak + ' दिन</b> की streak — टूटने मत दो।' : '🔥 आज से streak शुरू करो — पहला दिन आज है।') + '</p>' +
    '<p>' + head + '</p>' +
    '<p class="prem-quote">“' + quote + '”</p>' +
    '<div class="btn-row"><a class="btn" href="#part-aaj">▶ आज की पढ़ाई शुरू करो</a>' +
    '<a class="btn ghost" href="revision.html">गलती वापसी</a></div>' +
    '</div></section>';
})();
