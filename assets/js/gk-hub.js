/* GK Special Hub — Rajasthan GK + India GK. Data: data/gk-hub-data.js (window.GK_HUB / GK_HUB_TESTS).
   Asal data: Rajasthan 12 mock, India 6 mock, sab 50 prashn, sirf asal PYQ. */
(function () {
  'use strict';
  var HUB = window.GK_HUB || {};
  var TESTS = window.GK_HUB_TESTS || []; if(!TESTS.length && !window.__gkRetry){window.__gkRetry=1;var sc=document.createElement('script');sc.src='data/gk-hub-data.js?'+(window.SITE_VER||'v112');sc.onload=function(){if(window.GK_HUB_TESTS&&window.GK_HUB_TESTS.length)location.reload();};sc.onerror=function(){};document.head.appendChild(sc);}
  var esc = window.esc || function (s) { return String(s == null ? '' : s); };
  function cards(elId, list) {
    var el = document.getElementById(elId);
    if (!el) return;
    el.innerHTML = list.length
      ? list.map(function (t) { return window.testCard(t, null); }).join('')
      : '<div class="empty">इस सेक्शन में अभी टेस्ट नहीं है।</div>';
  }
  var raj = HUB.rajasthan || {}, ind = HUB.india || {};
  var rajTests = TESTS.filter(function (t) { return t.hub === 'rajasthan'; });
  var indTests = TESTS.filter(function (t) { return t.hub === 'india'; });
  var stats = document.getElementById('gk-stats');
  if (stats) {
    stats.innerHTML =
      '<div class="hstat"><b>' + (raj.pool || 0).toLocaleString('en-IN') + '</b><span>राजस्थान GK PYQ पूल</span></div>' +
      '<div class="hstat"><b>' + (ind.pool || 0).toLocaleString('en-IN') + '</b><span>भारत GK PYQ पूल</span></div>' +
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
      var n = s[0] === 'science' ? null : (raj.bySubject || {})[s[0]];
      return '<a class="cat-card" href="tests.html?subject=' + s[0] + '"><h3>' + esc(s[1]) + '</h3>' +
        '<div class="en">' + (n != null ? n.toLocaleString('en-IN') + ' असली PYQ (hub पूल)' : 'टॉपिक टेस्ट देखें') + '</div></a>';
    }).join('');
  }
  cards('raj-mocks', rajTests);
  var indSub = document.getElementById('ind-sub');
  if (indSub) {
    indSub.textContent = 'स्थायी (static) भारत GK — असली PYQ पूल ' +
      (ind.pool || 0).toLocaleString('en-IN') + ' प्रश्न। कुल ' + indTests.length + ' hub mock।';
  }
  var IND_SUBJECTS = [
    ['history', 'भारत इतिहास'], ['geography', 'भारत भूगोल'], ['polity', 'राजनीति (Polity)'],
    ['economy', 'अर्थव्यवस्था'], ['culture', 'संस्कृति'], ['india-gk', 'भारत GK (अन्य)']
  ];
  var indCatsEl = document.getElementById('ind-cats');
  if (indCatsEl) {
    indCatsEl.innerHTML = IND_SUBJECTS.map(function (s) {
      var n = (ind.bySubject || {})[s[0]] || 0;
      return '<a class="cat-card" href="tests.html?subject=' + s[0] + '"><h3>' + esc(s[1]) + '</h3>' +
        '<div class="en">' + n.toLocaleString('en-IN') + ' प्रश्न पूल</div></a>';
    }).join('');
  }
  cards('ind-mocks', indTests);
})();
