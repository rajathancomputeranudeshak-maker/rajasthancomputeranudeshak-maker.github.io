(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var exam = params.get('exam') || 'police';
  if (!window.VACANCIES[exam]) exam = 'police';
  var v = window.VACANCIES[exam];
  var tests = (window.TESTS || []).filter(function (t) { return window.vacancyAllowsTest(exam, t); });
  var topic = tests.filter(function (t) { return t.type === 'topic'; });
  var mock = tests.filter(function (t) { return t.type === 'mock' && t.exam === exam; });
  var pyq = tests.filter(function (t) { return t.type === 'pyq' && t.exam === exam; });
  var caMonth = (window.TESTS || []).filter(function (t) { return t.id.indexOf('ca-2026-') === 0; });
  var caMixed = (window.TESTS || []).filter(function (t) { return t.id.indexOf('ca-mixed-') === 0; });

  function subjectTests(s) {
    return topic.filter(function (t) { return t.subject === s; });
  }
  var nav = window.VACANCY_ORDER.map(function (e) {
    return '<a class="chip' + (e === exam ? ' on' : '') + '" href="vacancy.html?exam=' + e + '">' +
      window.esc(window.VACANCIES[e].label) + '</a>';
  }).join(' ');

  var sections = v.sections.map(function (sec) {
    var rows = sec.subjects.map(function (s) {
      var n = subjectTests(s).length;
      return '<div class="syl-topic"><span><b>' + window.esc(window.subjectLabel(s)) + '</b></span>' +
        (n ? '<a class="btn ghost small" href="tests.html?exam=' + exam + '&subject=' + s + '">' + n + ' टेस्ट</a>' : '<span class="sub">मॉक/PYQ में</span>') + '</div>';
    }).join('');
    return '<section class="panel" style="margin-top:14px"><h3>' + window.esc(sec.title) + '</h3>' +
      '<ul class="note-points">' + sec.topics.map(function (t) { return '<li>' + window.esc(t) + '</li>'; }).join('') + '</ul>' + rows + '</section>';
  }).join('');

  var supplementary = '';
  if (exam === 'patwar') {
    var rev = (window.TESTS || []).filter(function (t) { return t.exam === 'supplementary' && t.subject === 'revenue'; });
    supplementary = '<section class="panel" style="margin-top:14px"><h3>पूरक अभ्यास — सिलेबस से बाहर, अलग रखा है</h3>' +
      '<p class="sub">भूमि अभिलेख/राजस्व पटवार का कार्य-ज्ञान है, आधिकारिक खंड नहीं। इसलिए यह मॉक, Coach और diagnostic में <b>नहीं</b> आता — सिर्फ़ चाहो तो अलग से करो।</p>' +
      '<div class="test-grid">' + rev.map(window.testCard).join('') + '</div></section>';
  }

  document.getElementById('vacancy-root').innerHTML =
    '<div class="filters"><div class="filter-row"><span class="flabel">भर्ती चुनो</span><span>' + nav + '</span></div></div>' +
    '<h2 class="sec">' + window.esc(v.label) + ' — एक ही जगह सब कुछ</h2>' +
    '<p class="sub"><b>' + window.esc(v.pattern) + '</b><br>यह भर्ती lock है: यहाँ सिर्फ़ इसी के सिलेबस के विषय दिखेंगे। ' +
    'Common विषय (जैसे राजस्थान GK) के टेस्ट साझा हैं, लेकिन जो विषय इस भर्ती में नहीं है, उसके प्रश्न यहाँ के टेस्ट/मॉक/Coach में नहीं आएँगे।</p>' +
    '<div class="btn-row"><a class="btn" href="tests.html?exam=' + exam + '">सभी टेस्ट (' + tests.length + ')</a>' +
    '<a class="btn ghost" href="analysis.html#' + exam + '">PYQ विश्लेषण</a>' +
    '<a class="btn ghost" href="syllabus.html#' + exam + '">सिलेबस</a>' +
    '<a class="btn ghost" href="coach.html#notes">नोट्स (Coach)</a></div>' +
    '<section class="panel" style="margin-top:14px"><h3>⭐ महत्वपूर्ण विषय — PYQ + बाहर के विश्लेषण से cross-check</h3>' +
    '<p>' + window.esc(v.important) + '</p><p class="sub">Cross-check स्रोत: ' +
    v.sources.map(function (s) { return '<a href="' + s[1] + '" target="_blank" rel="noopener noreferrer">' + window.esc(s[0]) + ' ↗</a>'; }).join(' • ') +
    '</p></section>' +
    '<h2 class="sec">सिलेबस — खंड-वार, विषय-वार</h2>' + sections +
    '<h2 class="sec">फुल मॉक (' + mock.length + ')</h2><div class="test-grid">' + mock.map(window.testCard).join('') + '</div>' +
    '<h2 class="sec">PYQ पेपर (' + pyq.length + ')</h2><div class="test-grid">' + pyq.map(window.testCard).join('') + '</div>' +
    '<h2 class="sec">करेंट अफेयर्स — महीना-वार अलग</h2>' +
    '<p class="sub">हर महीने का CA अलग टेस्ट में है, हर प्रश्न पर महीने का chip दिखेगा। राजस्थान + भारत, विश्व बिल्कुल नहीं, फ़ालतू कुछ नहीं।</p>' +
    '<div class="test-grid">' + caMonth.map(window.testCard).join('') + '</div>' +
    '<h2 class="sec">CA Mixed Mock — सब महीनों के महत्वपूर्ण (5)</h2>' +
    '<div class="test-grid">' + caMixed.map(window.testCard).join('') + '</div>' + supplementary;
})();
