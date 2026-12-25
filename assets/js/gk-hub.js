/* GK Special Hub — Rajasthan GK + India GK. Data: data/gk-hub-data.js.
   Ginati asal hub test data se gin kar; purana pool label stale tha, hata diya. */
(function () {
  'use strict';
  var HUB = window.GK_HUB || {};
  var TESTS = window.GK_HUB_TESTS || []; if(!TESTS.length && !window.__gkRetry){window.__gkRetry=1;var sc=document.createElement('script');sc.src='data/gk-hub-data.js?'+(window.SITE_VER||'v159');sc.onload=function(){if(window.GK_HUB_TESTS&&window.GK_HUB_TESTS.length)location.reload();};sc.onerror=function(){};document.head.appendChild(sc);}
  var esc = window.esc || function (s) { return String(s == null ? '' : s); };
  function cards(elId, list) {
    var el = document.getElementById(elId);
    if (!el) return;
    el.innerHTML = list.length
      ? list.map(function (t) { return window.testCard(t, null); }).join('')
      : '<div class="empty">इस सेक्शन में अभी टेस्ट नहीं है।</div>';
  }
  var rajTests = TESTS.filter(function (t) { return t.hub === 'rajasthan'; });
  var indTests = TESTS.filter(function (t) { return t.hub === 'india'; });
  function uniqueQ(list) {
    var seen = {}, n = 0;
    list.forEach(function (t) { (t.qids || []).forEach(function (id) {
      if (!seen[id]) { seen[id] = 1; n++; } }); });
    return n;
  }
  var rajQ = uniqueQ(rajTests), indQ = uniqueQ(indTests);
  var stats = document.getElementById('gk-stats');
  if (stats) {
    stats.innerHTML =
      '<div class="hstat"><b>' + rajQ.toLocaleString('en-IN') + '</b><span>राजस्थान GK — hub mock में अलग असली PYQ</span></div>' +
      '<div class="hstat"><b>' + indQ.toLocaleString('en-IN') + '</b><span>भारत GK — hub mock में अलग असली PYQ</span></div>' +
      '<div class="hstat"><b>' + rajTests.length + '</b><span>राजस्थान GK Mock</span></div>' +
      '<div class="hstat"><b>' + indTests.length + '</b><span>भारत GK Mock</span></div>';
  }
  var rajSub = document.getElementById('raj-sub');
  if (rajSub) rajSub.textContent = 'विषय-वार प्रश्न एक जगह — कार्ड पर क्लिक करके उस विषय के सभी टॉपिक टेस्ट देखें। कुल ' + rajTests.length + ' hub mock।';
  var RAJ_SUBJECTS = [
    ['history', 'राजस्थान इतिहास'], ['culture', 'कला एवं संस्कृति'], ['geography', 'राजस्थान भूगोल'],
    ['polity', 'राजनीति एवं प्रशासन'], ['economy', 'अर्थव्यवस्था एवं योजनाएँ'], ['district', 'जिला विशेष'],
    ['science', 'सामान्य विज्ञान (सभी भर्तियाँ)']
  ];
  var rajSubjectsEl = document.getElementById('raj-subjects');
  if (rajSubjectsEl) {
    rajSubjectsEl.innerHTML = RAJ_SUBJECTS.map(function (s) {
      return '<a class="cat-card" href="tests.html?type=topic&subject=' + s[0] + '"><h3>' + esc(s[1]) + '</h3>' +
        '<div class="en">टॉपिक टेस्ट देखें</div></a>';
    }).join('');
  }
  cards('raj-mocks', rajTests);
  var indSub = document.getElementById('ind-sub');
  if (indSub) {
    indSub.textContent = 'स्थायी (static) भारत GK — hub mock में ' +
      indQ.toLocaleString('en-IN') + ' अलग असली PYQ प्रश्न। कुल ' + indTests.length + ' hub mock।';
  }
  var IND_SUBJECTS = [
    ['history', 'भारत इतिहास'], ['geography', 'भारत भूगोल'], ['polity', 'राजनीति (Polity)'],
    ['economy', 'अर्थव्यवस्था'], ['culture', 'संस्कृति'], ['india-gk', 'भारत GK (अन्य)']
  ];
  var indCatsEl = document.getElementById('ind-cats');
  if (indCatsEl) {
    /* Bharat vishay ke alag topic test nahi hain (history/geography aadi ke
       topic test Rajasthan ke hain) — card India mock par hi jayega,
       ginati hub mock ke asal prashno se (data/gk-hub-data.js). */
    var indBy = (HUB.mockBySubject && HUB.mockBySubject.india) || {};
    indCatsEl.innerHTML = IND_SUBJECTS.map(function (s) {
      return '<a class="cat-card" href="#india-gk"><h3>' + esc(s[1]) + '</h3>' +
        '<div class="en">भारत GK mock में ' + (indBy[s[0]] || 0) + ' प्रश्न — mock देखें</div></a>';
    }).join('') +
      '<a class="cat-card" href="tests.html?type=topic&subject=india-gk"><h3>भारत GK टॉपिक टेस्ट</h3>' +
      '<div class="en">अलग PYQ टेस्ट देखें</div></a>';
  }
  cards('ind-mocks', indTests);
})();
