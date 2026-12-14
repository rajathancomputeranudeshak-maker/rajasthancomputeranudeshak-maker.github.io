/* PYQ topic analysis — counts computed live from transcribed PYQ data */
(function () {
  'use strict';
  var pyq = window.QUESTIONS_PYQ || [];
  function counts(paper) {
    var c = {}, total = 0;
    pyq.forEach(function (q) {
      if (q.pyqPaper === paper) { c[q.subject] = (c[q.subject] || 0) + 1; total++; }
    });
    return { c: c, total: total };
  }
  function heat(n, max) {
    if (!n) return '';
    var a = 0.12 + 0.55 * (n / Math.max(1, max));
    return ' style="background:rgba(11,79,138,' + a.toFixed(2) + ');color:' + (a > 0.42 ? '#fff' : 'inherit') + ';font-weight:700"';
  }
  function topicLinks(subject) {
    var t = (window.TESTS || []).filter(function (x) { return x.id.indexOf('pyq-topic-' + subject) === 0; })[0];
    var html = '<a href="tests.html?subject=' + subject + '">टॉपिक टेस्ट</a>';
    if (t) html += ' • <a href="test.html?id=' + encodeURIComponent(t.id) + '">PYQ सेट</a>';
    return html;
  }
  function compareTable(title, note, a, b, subjects) {
    var max = 0;
    subjects.forEach(function (s) { max = Math.max(max, a.c[s] || 0, b.c[s] || 0); });
    var rows = subjects.map(function (s) {
      var x = a.c[s] || 0, y = b.c[s] || 0;
      var trend = y > x ? '▲ बढ़ा' : (y < x ? '▼ घटा' : '— स्थिर');
      return '<tr><td><b>' + window.esc(window.subjectLabel(s)) + '</b></td>' +
        '<td' + heat(x, max) + '>' + x + '</td><td' + heat(y, max) + '>' + y + '</td>' +
        '<td>' + trend + '</td><td>' + topicLinks(s) + '</td></tr>';
    }).join('');
    return '<h2 class="sec">' + title + '</h2><p class="sub">' + note + '</p>' +
      '<div style="overflow-x:auto"><table class="analysis"><thead><tr><th>विषय</th><th>' + a.label +
      '<br>(' + a.total + ' प्रश्न)</th><th>' + b.label + '<br>(' + b.total + ' प्रश्न)</th><th>बदलाव</th><th>अभ्यास</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>';
  }
  var p1a = counts('anu2022p1'); p1a.label = '2022 Paper I';
  var p1b = counts('anu2026p1'); p1b.label = '2026 Paper I';
  var p2a = counts('anu2022p2'); p2a.label = '2022 Paper II';
  var p2b = counts('anu2026p2'); p2b.label = '2026 Paper II';
  var su = counts('suchna2023'); su.label = 'सूचना सहायक 2023';

  var gkSubjects = ['reasoning', 'numeracy', 'history', 'geography', 'culture', 'polity', 'economy', 'science'];
  var compSubjects = ['pedagogy', 'fundamentals', 'office', 'programming', 'dsa', 'os', 'networks', 'security', 'dbms', 'sad', 'web', 'itdev'];

  /* Priority list from combined Anudeshak PYQ weight */
  var totals = {};
  [p1a, p1b, p2a, p2b].forEach(function (p) {
    Object.keys(p.c).forEach(function (s) { totals[s] = (totals[s] || 0) + p.c[s]; });
  });
  var ranked = Object.keys(totals).sort(function (x, y) { return totals[y] - totals[x]; });
  var maxT = totals[ranked[0]] || 1;
  var priority = ranked.map(function (s, i) {
    return '<tr><td>' + (i + 1) + '</td><td><b>' + window.esc(window.subjectLabel(s)) + '</b></td>' +
      '<td>' + totals[s] + '</td><td><span class="bar"><i style="width:' + Math.round(100 * totals[s] / maxT) + '%"></i></span></td>' +
      '<td>' + topicLinks(s) + '</td></tr>';
  }).join('');

  var suSubjects = Object.keys(su.c).sort(function (x, y) { return su.c[y] - su.c[x]; });
  var suMax = suSubjects.length ? su.c[suSubjects[0]] : 1;
  var suRows = suSubjects.map(function (s) {
    return '<tr><td><b>' + window.esc(window.subjectLabel(s)) + '</b></td><td' + heat(su.c[s], suMax) + '>' + su.c[s] +
      '</td><td>' + Math.round(100 * su.c[s] / Math.max(1, su.total)) + '%</td><td>' + topicLinks(s) + '</td></tr>';
  }).join('');

  document.getElementById('analysis-root').innerHTML =
    compareTable('कंप्यूटर अनुदेशक Paper I — 2022 vs 2026',
      '2022 Paper I के अभी <b>' + p1a.total + '/100</b> सत्यापित प्रश्न उपलब्ध हैं (आंशिक — बाकी आधिकारिक PDF से जुड़ेंगे), इसलिए 2022 के आँकड़े कम दिखेंगे। 2026 Paper I के ' + p1b.total + '/100 प्रश्न हैं (आकृति वाले और हटाए गए प्रश्न छोड़कर)।',
      p1a, p1b, gkSubjects) +
    compareTable('कंप्यूटर अनुदेशक Paper II — 2022 vs 2026',
      'दोनों पेपर लगभग पूरे हैं: 2022 के ' + p2a.total + ' प्रश्न (4 हटाए गए/bonus छोड़े गए) और 2026 के पूरे ' + p2b.total + ' प्रश्न। Mental Ability के प्रश्न Pedagogy में गिने गए हैं।',
      p2a, p2b, compSubjects) +
    '<h2 class="sec">अगली भर्ती की प्राथमिकता (डेटा-आधारित)</h2>' +
    '<p class="sub">2022 + 2026 दोनों पेपरों में मिलाकर जिस विषय से सबसे ज़्यादा प्रश्न आए, वही सबसे ऊपर। पहले इन विषयों को पक्का करें।</p>' +
    '<div style="overflow-x:auto"><table class="analysis"><thead><tr><th>#</th><th>विषय</th><th>कुल PYQ</th><th>भार</th><th>अभ्यास</th></tr></thead><tbody>' +
    priority + '</tbody></table></div>' +
    '<h2 class="sec">सूचना सहायक 2023 — विषय-वार भार</h2>' +
    '<p class="sub">असली पेपर (परीक्षा 21 Jan 2024) के ' + su.total + '/150 प्रश्नों का विश्लेषण (7 हटाए गए/bonus और 16 आकृति/ग्राफ वाले प्रश्न छोड़े गए)।</p>' +
    '<div style="overflow-x:auto"><table class="analysis"><thead><tr><th>विषय</th><th>प्रश्न</th><th>हिस्सा</th><th>अभ्यास</th></tr></thead><tbody>' +
    suRows + '</tbody></table></div>';
})();
