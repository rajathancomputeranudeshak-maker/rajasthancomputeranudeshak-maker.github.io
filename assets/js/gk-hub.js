/* GK Special Hub — Rajasthan GK + India GK. Data: data/gk-hub-data.js (window.GK_HUB / GK_HUB_TESTS).
   Bank load nahi hota: counts precomputed meta se, tests qids se test.html par chalte hain. */
(function () {
  'use strict';
  var HUB = window.GK_HUB || {};
  var TESTS = window.GK_HUB_TESTS || [];
  var esc = window.esc || function (s) { return String(s == null ? '' : s); };

  function byKind(hub, kind, group) {
    return TESTS.filter(function (t) {
      return t.hub === hub && t.hubKind === kind && (!group || t.hubGroup === group);
    });
  }
  function cards(elId, list) {
    var el = document.getElementById(elId);
    if (!el) return;
    el.innerHTML = list.length
      ? list.map(function (t) { return window.testCard(t, null); }).join('')
      : '<div class="empty">इस सेक्शन में अभी टेस्ट नहीं है।</div>';
  }
  function fillSelect(elId, items, onChange) {
    var sel = document.getElementById(elId);
    if (!sel) return null;
    sel.innerHTML = items.map(function (it) {
      return '<option value="' + esc(it.key) + '">' + esc(it.label) + (it.pool != null ? ' — ' + it.pool + ' प्रश्न पूल' : '') + '</option>';
    }).join('');
    sel.addEventListener('change', function () { onChange(sel.value); });
    if (items.length) onChange(items[0].key);
    return sel;
  }

  var raj = HUB.rajasthan || {}, ind = HUB.india || {};
  var rajTests = TESTS.filter(function (t) { return t.hub === 'rajasthan'; }).length;
  var indTests = TESTS.filter(function (t) { return t.hub === 'india'; }).length;

  var stats = document.getElementById('gk-stats');
  if (stats) {
    stats.innerHTML =
      '<div class="hstat"><b>' + (raj.pool || 0).toLocaleString('en-IN') + '</b><span>राजस्थान GK प्रश्न पूल</span></div>' +
      '<div class="hstat"><b>' + (ind.pool || 0).toLocaleString('en-IN') + '</b><span>भारत GK प्रश्न पूल</span></div>' +
      '<div class="hstat"><b>' + (ind.newQuestions || 0) + '</b><span>नए स्थायी भारत GK प्रश्न</span></div>' +
      '<div class="hstat"><b>' + TESTS.length + '</b><span>GK hub टेस्ट (mock + drill)</span></div>';
  }

  /* --- Rajasthan --- */
  var rajSub = document.getElementById('raj-sub');
  if (rajSub) rajSub.textContent = 'विषय-वार प्रश्न एक जगह — कार्ड पर क्लिक करके उस विषय के सभी टॉपिक टेस्ट देखें। कुल ' + rajTests + ' hub टेस्ट।';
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
        '<div class="en">' + (n != null ? n.toLocaleString('en-IN') + ' अभ्यास प्रश्न (hub पूल)' : 'भारत GK hub में श्रेणी drill भी है') + '</div></a>';
    }).join('');
  }
  cards('raj-mocks', byKind('rajasthan', 'mock'));

  fillSelect('sub-select', raj.subtopics || [], function (key) {
    var meta = (raj.subtopics || []).filter(function (x) { return x.key === key; })[0];
    var poolEl = document.getElementById('sub-pool');
    if (poolEl && meta) poolEl.textContent = meta.label + ': कुल ' + meta.pool + ' टैग प्रश्न';
    cards('sub-drills', byKind('rajasthan', 'subtopic', key));
  });

  fillSelect('dist-select', raj.districts || [], function (key) {
    var meta = (raj.districts || []).filter(function (x) { return x.key === key; })[0];
    var poolEl = document.getElementById('dist-pool');
    var empty = document.getElementById('dist-empty');
    var list = byKind('rajasthan', 'district', key);
    if (poolEl && meta) poolEl.textContent = meta.label + ': ' + meta.pool + ' जिला-टैग प्रश्न' + (meta.size ? ' • ' + meta.size + '-प्रश्न drill' : '');
    if (empty) {
      empty.hidden = list.length > 0;
      if (!list.length && meta) empty.textContent = meta.label + ' जिले के टैग प्रश्न अभी कम हैं (' + meta.pool + '), इसलिए formula drill नहीं बन सका। ऊपर उपविषय drill से अभ्यास करें — प्रश्न बढ़ते ही यहाँ drill जुड़ जाएगा।';
    }
    cards('dist-drills', list);
  });

  /* --- India --- */
  var indSub = document.getElementById('ind-sub');
  if (indSub) {
    indSub.textContent = 'स्थायी (static) भारत GK व्यवस्थित रूप से — मौजूदा bank से टैग किए ' +
      (ind.existingTagged || 0).toLocaleString('en-IN') + ' प्रश्न + ' + (ind.newQuestions || 0) +
      ' नए प्रश्न (इतिहास, भूगोल, राजनीति, पुरस्कार, खेल, पुस्तक)। कुल ' + indTests + ' hub टेस्ट।';
  }
  var CAT_LABEL = {
    hist: 'भारत इतिहास', geo: 'भारत भूगोल', pol: 'राजनीति (Polity)', eco: 'अर्थव्यवस्था',
    award: 'पुरस्कार व सम्मान', sport: 'खेल जगत', sci: 'विज्ञान-अंतरिक्ष-संस्कृति',
    book: 'पुस्तक-लेखक', law: 'महिला/बाल कानून'
  };
  var indCatsEl = document.getElementById('ind-cats');
  if (indCatsEl) {
    indCatsEl.innerHTML = Object.keys(CAT_LABEL).map(function (c) {
      var n = (ind.byCategory || {})[c] || 0;
      var fresh = (ind.newByCategory || {})[c] || 0;
      return '<a class="cat-card" href="#cat-select" data-cat="' + c + '"><h3>' + esc(CAT_LABEL[c]) + '</h3>' +
        '<div class="en">' + n.toLocaleString('en-IN') + ' प्रश्न पूल' + (fresh ? ' • ' + fresh + ' नए' : '') + '</div></a>';
    }).join('');
    indCatsEl.addEventListener('click', function (e) {
      var a = e.target.closest('[data-cat]');
      if (!a) return;
      var sel = document.getElementById('cat-select');
      if (sel) { sel.value = a.getAttribute('data-cat'); sel.dispatchEvent(new Event('change')); }
    });
  }
  cards('ind-mocks', byKind('india', 'mock'));

  var examSel = document.getElementById('exam-select');
  function renderExam() { if (examSel) cards('exam-mocks', byKind('india', 'exam-mock', examSel.value)); }
  if (examSel) { examSel.addEventListener('change', renderExam); renderExam(); }

  var catItems = Object.keys(CAT_LABEL).map(function (c) {
    return { key: c, label: CAT_LABEL[c], pool: (ind.byCategory || {})[c] || 0 };
  });
  fillSelect('cat-select', catItems, function (key) {
    var poolEl = document.getElementById('cat-pool');
    if (poolEl) poolEl.textContent = CAT_LABEL[key] + ': कुल ' + (((ind.byCategory || {})[key]) || 0).toLocaleString('en-IN') + ' प्रश्न पूल';
    cards('cat-drills', byKind('india', 'category', key));
  });
})();
