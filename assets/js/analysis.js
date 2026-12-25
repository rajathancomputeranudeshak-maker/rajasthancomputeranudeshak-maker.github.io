/* PYQ topic analysis — counts computed live from transcribed PYQ data */
(function () {
  'use strict';
  var pyq = window.QUESTIONS_PYQ || [];
  function counts(paper) {
    var c = {}, total = 0;
    if (pyq.length) {
      pyq.forEach(function (q) {
        if (q.pyqPaper === paper) { c[q.subject] = (c[q.subject] || 0) + 1; total++; }
      });
    } else if (window.BANK_INDEX && window.BANK_INDEX.pyqByPaper && window.BANK_INDEX.pyqByPaper[paper]) {
      c = Object.assign({}, window.BANK_INDEX.pyqByPaper[paper]);
      Object.keys(c).forEach(function (s) { total += c[s]; });
    }
    return { c: c, total: total };
  }
  function heat(n, max) {
    if (!n) return '';
    var a = 0.12 + 0.55 * (n / Math.max(1, max));
    return ' style="background:rgba(11,79,138,' + a.toFixed(2) + ');color:' + (a > 0.42 ? '#fff' : 'inherit') + ';font-weight:700"';
  }
  function topicLinks(subject) {
    /* Asal id 'topic-pyq-<subject>-N' hai (purana 'pyq-topic-' prefix
       kabhi match nahi hota tha). DSA/SAD/IT jaise vishay ka topic test
       hai hi nahi — khaali list ka link dene ke bajaye saaf likho. */
    var list = (window.TESTS || []).filter(function (x) { return x.type === 'topic' && x.subject === subject; });
    if (!list.length) return '<span class="sub">टॉपिक टेस्ट नहीं — मॉक/PYQ पेपर में</span>';
    var html = '<a href="tests.html?type=topic&subject=' + subject + '">टॉपिक टेस्ट (' + list.length + ')</a>';
    html += ' • <a href="test.html?id=' + encodeURIComponent(list[0].id) + '">पहला PYQ सेट</a>';
    return html;
  }
  function pct1(n, total) { return Math.round(1000 * n / Math.max(1, total)) / 10; }
  function compareTable(title, note, a, b, subjects, anchor) {
    var max = 0;
    subjects.forEach(function (s) { max = Math.max(max, a.c[s] || 0, b.c[s] || 0); });
    var rows = subjects.map(function (s) {
      var x = a.c[s] || 0, y = b.c[s] || 0;
      var xp = a.total ? x / a.total : 0, yp = b.total ? y / b.total : 0;
      var trend = yp - xp > 0.02 ? '▲ बढ़ा' : (xp - yp > 0.02 ? '▼ घटा' : '— स्थिर');
      return '<tr><td><b>' + window.esc(window.subjectLabel(s)) + '</b></td>' +
        '<td' + heat(x, max) + '>' + x + ' <small>(' + pct1(x, a.total) + '%)</small></td>' +
        '<td' + heat(y, max) + '>' + y + ' <small>(' + pct1(y, b.total) + '%)</small></td>' +
        '<td>' + trend + '</td><td>' + topicLinks(s) + '</td></tr>';
    }).join('');
    return '<h2 class="sec"' + (anchor ? ' id="' + anchor + '"' : '') + '>' + title + '</h2><p class="sub">' + note + '</p>' +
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
  var grandT = ranked.reduce(function (a, s) { return a + totals[s]; }, 0);
  var priority = ranked.map(function (s, i) {
    return '<tr><td>' + (i + 1) + '</td><td><b>' + window.esc(window.subjectLabel(s)) + '</b></td>' +
      '<td>' + totals[s] + '</td>' +
      '<td><span style="display:flex;align-items:center;gap:8px"><span class="bar" style="flex:1"><i style="width:' +
      Math.round(100 * totals[s] / maxT) + '%"></i></span><b>' + pct1(totals[s], grandT) + '%</b></span></td>' +
      '<td>' + topicLinks(s) + '</td></tr>';
  }).join('');

  var suSubjects = Object.keys(su.c).sort(function (x, y) { return su.c[y] - su.c[x]; });
  var suMax = suSubjects.length ? su.c[suSubjects[0]] : 1;
  var suRows = suSubjects.map(function (s) {
    return '<tr><td><b>' + window.esc(window.subjectLabel(s)) + '</b></td><td' + heat(su.c[s], suMax) + '>' + su.c[s] +
      '</td><td>' + Math.round(100 * su.c[s] / Math.max(1, su.total)) + '%</td><td>' + topicLinks(s) + '</td></tr>';
  }).join('');


  /* Visual PYQ weightage heatmap: subject x paper, colour = real PYQ count */
  function heatmapHtml() {
    var papers = [p1a, p1b, p2a, p2b, su];
    var subjects = [];
    papers.forEach(function (p) {
      Object.keys(p.c).forEach(function (s) { if (subjects.indexOf(s) === -1) subjects.push(s); });
    });
    subjects.sort(function (a, b) {
      var ta = papers.reduce(function (x, p) { return x + (p.c[a] || 0); }, 0);
      var tb = papers.reduce(function (x, p) { return x + (p.c[b] || 0); }, 0);
      return tb - ta;
    });
    var max = 0;
    subjects.forEach(function (s) { papers.forEach(function (p) { max = Math.max(max, p.c[s] || 0); }); });
    function cell(n) {
      if (!n) return '<td class="hm hm-0">0</td>';
      var a = 0.15 + 0.75 * n / Math.max(1, max);
      return '<td class="hm" style="background:rgba(224,123,31,' + a.toFixed(2) + ');color:' +
        (a > 0.55 ? '#fff' : 'inherit') + '">' + n + '</td>';
    }
    var rows = subjects.map(function (s) {
      var tot = papers.reduce(function (x, p) { return x + (p.c[s] || 0); }, 0);
      return '<tr><td><b>' + window.esc(window.subjectLabel(s)) + '</b></td>' +
        papers.map(function (p) { return cell(p.c[s] || 0); }).join('') +
        '<td><b>' + tot + '</b></td><td>' + topicLinks(s) + '</td></tr>';
    }).join('');
    var suComp = ['fundamentals','office','programming','dsa','os','networks','security','dbms','sad','web','itdev','reasoning']
      .reduce(function (x, s) { return x + (su.c[s] || 0); }, 0);
    return '<h2 class="sec">कंप्यूटर अनुदेशक + सूचना सहायक — पेपर-वार PYQ ताप-मानचित्र</h2>' +
      '<p class="sub">रंग जितना गहरा, उस विषय से उतने ज़्यादा असली PYQ। कुल ' +
      papers.reduce(function (x, p) { return x + p.total; }, 0) + ' सत्यापित PYQ पर आधारित। ' +
      'सूचना सहायक 2023 में Computer + Reasoning = ' + suComp + '/' + su.total +
      ' (' + Math.round(100 * suComp / Math.max(1, su.total)) + '%) — GK से ज़्यादा computer/reasoning पर ध्यान दें।</p>' +
      '<div style="overflow-x:auto"><table class="analysis heatmap"><thead><tr><th>विषय</th>' +
      papers.map(function (p) { return '<th>' + p.label + '<br>(' + p.total + ')</th>'; }).join('') +
      '<th>कुल</th><th>अभ्यास</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }


  /* ===== Sab 5 bharti: subject-wise PYQ weightage + paper-wise trend =====
     Counts computed from BANK_INDEX.pyqByPaper (transcribed real PYQ only). */
  function paperCounts(id, label) {
    var c = ((window.BANK_INDEX && window.BANK_INDEX.pyqByPaper) || {})[id] || {};
    var total = 0; Object.keys(c).forEach(function (s) { total += c[s]; });
    return { c: c, total: total, label: label };
  }
  function examSection(title, note, papers, anchor) {
    var subjects = [], agg = {}, grand = 0;
    papers.forEach(function (p) {
      grand += p.total;
      Object.keys(p.c).forEach(function (s) {
        if (subjects.indexOf(s) === -1) subjects.push(s);
        agg[s] = (agg[s] || 0) + p.c[s];
      });
    });
    subjects.sort(function (a, b) { return agg[b] - agg[a]; });
    var max = 0;
    subjects.forEach(function (s) { papers.forEach(function (p) { max = Math.max(max, p.c[s] || 0); }); });
    var rows = subjects.map(function (s) {
      var first = papers[0].c[s] || 0, last = papers[papers.length - 1].c[s] || 0;
      var fp = papers[0].total ? first / papers[0].total : 0;
      var lp = papers[papers.length - 1].total ? last / papers[papers.length - 1].total : 0;
      var trend = papers.length < 2 ? '— एक ही पेपर' :
        (lp - fp > 0.02 ? '▲ बढ़ा' : (fp - lp > 0.02 ? '▼ घटा' : '— स्थिर'));
      return '<tr><td><b>' + window.esc(window.subjectLabel(s)) + '</b></td>' +
        papers.map(function (p) { return '<td' + heat(p.c[s] || 0, max) + '>' + (p.c[s] || 0) + ' <small>(' + pct1(p.c[s] || 0, p.total) + '%)</small></td>'; }).join('') +
        '<td><b>' + agg[s] + '</b></td><td>' + Math.round(1000 * agg[s] / Math.max(1, grand)) / 10 + '%</td>' +
        '<td>' + trend + '</td><td>' + topicLinks(s) + '</td></tr>';
    }).join('');
    return '<h2 class="sec"' + (anchor ? ' id="' + anchor + '"' : '') + '>' + title + '</h2><p class="sub">' + note +
      ' कुल <b>' + grand + ' असली PYQ</b> से गिना गया। रुझान = सबसे पुराने बनाम सबसे नए पेपर में विषय का हिस्सा (2% से ज़्यादा बदलाव पर बढ़ा/घटा)।</p>' +
      '<div style="overflow-x:auto"><table class="analysis"><thead><tr><th>विषय</th>' +
      papers.map(function (p) { return '<th>' + p.label + '<br>(' + p.total + ')</th>'; }).join('') +
      '<th>कुल</th><th>भार</th><th>रुझान</th><th>अभ्यास</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  /* Paanchon bharti heatmap: subject x exam (aggregate real PYQ, share %) */
  function fiveExamHeatmapHtml() {
    var groups = [
      { label: 'सूचना सहायक', papers: ['suchna2023'] },
      { label: 'कंप्यूटर अनुदेशक', papers: ['anu2022p1', 'anu2022p2', 'anu2026p1', 'anu2026p2'] },
      { label: 'पुलिस कांस्टेबल (19 पेपर)', papers: ['police2018-14jul-s1','police2018-14jul-s2','police2018-15jul-s1','police2018-15jul-s2','pol2020s1','pol2020-6s2','pol2020-7s1','pol2020-7s2','pol2020-8s1','pol2020-8s2','pol2022s1','pol2022-13s2','pol2022-14s1','pol2022-15s1','pol2022-15s2','pol2022re','pol2025-13s2','pol2025-14s1','pol2025-14s2'] },
      { label: 'पटवार', papers: ['pat2021a', 'pat2025s1', 'pat2025s2'] },
      { label: 'VDO', papers: ['vdop2021s1', 'vdop2021s2', 'vdop2021s3', 'vdop2021s4', 'vdom2021', 'vdo2025'] }
    ].map(function (g) {
      var c = {}, total = 0;
      g.papers.forEach(function (id) {
        var pc = paperCounts(id, id);
        total += pc.total;
        Object.keys(pc.c).forEach(function (sub) { c[sub] = (c[sub] || 0) + pc.c[sub]; });
      });
      return { label: g.label, c: c, total: total };
    });
    var subjects = [];
    groups.forEach(function (g) {
      Object.keys(g.c).forEach(function (sub) { if (subjects.indexOf(sub) === -1) subjects.push(sub); });
    });
    subjects.sort(function (a, b) {
      var ta = groups.reduce(function (x, g) { return x + (g.c[a] || 0); }, 0);
      var tb = groups.reduce(function (x, g) { return x + (g.c[b] || 0); }, 0);
      return tb - ta;
    });
    var maxShare = 0;
    subjects.forEach(function (sub) {
      groups.forEach(function (g) { maxShare = Math.max(maxShare, (g.c[sub] || 0) / Math.max(1, g.total)); });
    });
    function cell(g, sub) {
      var n = g.c[sub] || 0;
      if (!n) return '<td class="hm hm-0">0</td>';
      var share = n / Math.max(1, g.total);
      var a = 0.15 + 0.75 * share / Math.max(0.01, maxShare);
      return '<td class="hm" style="background:rgba(11,79,138,' + a.toFixed(2) + ');color:' +
        (a > 0.55 ? '#fff' : 'inherit') + '">' + n + ' (' + Math.round(1000 * share) / 10 + '%)</td>';
    }
    var rows = subjects.map(function (sub) {
      var tot = groups.reduce(function (x, g) { return x + (g.c[sub] || 0); }, 0);
      return '<tr><td><b>' + window.esc(window.subjectLabel(sub)) + '</b></td>' +
        groups.map(function (g) { return cell(g, sub); }).join('') +
        '<td><b>' + tot + '</b></td><td>' + topicLinks(sub) + '</td></tr>';
    }).join('');
    var grand = groups.reduce(function (x, g) { return x + g.total; }, 0);
    return '<h2 class="sec">मुख्य पाँच भर्तियों का PYQ ताप-मानचित्र — विषय × भर्ती</h2>' +
      '<p class="sub">सूचना सहायक, कंप्यूटर अनुदेशक, पुलिस कांस्टेबल, पटवार और VDO — पाँचों के कुल <b>' + grand +
      ' असली PYQ</b> से गिना गया। हर खाने में प्रश्न-संख्या और उस भर्ती के कुल PYQ में उसका हिस्सा (%) है; रंग हिस्सा (%) के हिसाब से गहरा होता है, ताकि अलग-अलग कुल वाले पेपरों की तुलना सही हो।</p>' +
      '<div style="overflow-x:auto"><table class="analysis heatmap"><thead><tr><th>विषय</th>' +
      groups.map(function (g) { return '<th>' + g.label + '<br>(' + g.total + ' PYQ)</th>'; }).join('') +
      '<th>कुल</th><th>अभ्यास</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function crossCheckHtml() {
    if (!window.VACANCIES) return '';
    return '<h2 class="sec">बाहर के विश्लेषण से तुलना (YouTube/web) बनाम हमारे PYQ</h2>' +
      '<p class="sub">हर भर्ती के महत्वपूर्ण विषय बाहर के syllabus/YouTube-channel विश्लेषण से जाँचे गए हैं; अंतिम प्राथमिकता ऊपर की असली PYQ गिनती से है। जहाँ बाहर की जानकारी हमारे PYQ से अलग है, वहाँ PYQ ही माना गया है।</p>' +
      window.VACANCY_ORDER.map(function (e) { var v = window.VACANCIES[e];
        return '<section class="panel" style="margin-top:12px"><h3>' + window.esc(v.label) + '</h3><p>' + window.esc(v.important) + '</p>' +
          '<p class="sub">स्रोत: ' + v.sources.map(function (x) { return '<a href="' + x[1] + '" target="_blank" rel="noopener noreferrer">' + window.esc(x[0]) + ' ↗</a>'; }).join(' • ') +
          ' • <a href="vacancy.html?exam=' + e + '">भर्ती पेज →</a></p></section>'; }).join('');
  }
  function allExamsHtml() {
    return crossCheckHtml() + examSection('पुलिस कांस्टेबल — विषय-वार PYQ विश्लेषण',
      '19 असली पेपर (2018, 2020, 2022, 2025)। Figure/defective/CA प्रश्न छोड़े गए, इसलिए हर पेपर पूरे प्रश्नों से कुछ कम है।',
      [paperCounts('police2018-14jul-s1','2018 14Jul S1'), paperCounts('police2018-14jul-s2','2018 14Jul S2'), paperCounts('police2018-15jul-s1','2018 15Jul S1'), paperCounts('police2018-15jul-s2','2018 15Jul S2'), paperCounts('pol2020s1','2020 6Nov S1'), paperCounts('pol2020-6s2','2020 6Nov S2'), paperCounts('pol2020-7s1','2020 7Nov S1'), paperCounts('pol2020-7s2','2020 7Nov S2'), paperCounts('pol2020-8s1','2020 8Nov S1'), paperCounts('pol2020-8s2','2020 8Nov S2'), paperCounts('pol2022s1','2022 13May S1'), paperCounts('pol2022-13s2','2022 13May S2'), paperCounts('pol2022-14s1','2022 14May S1'), paperCounts('pol2022-15s1','2022 15May S1'), paperCounts('pol2022-15s2','2022 15May S2'), paperCounts('pol2022re','2022 Re'), paperCounts('pol2025-13s2','2025 13Sep S2'), paperCounts('pol2025-14s1','2025 14Sep S1'), paperCounts('pol2025-14s2','2025 14Sep S2')], 'police') +
    examSection('पटवार — विषय-वार PYQ विश्लेषण',
      '3 असली पेपर (2021, 2025 की दो shift)। हटाए गए/figure प्रश्न छोड़े गए।',
      [paperCounts('pat2021a', '2021'), paperCounts('pat2025s1', '2025 Shift-1'), paperCounts('pat2025s2', '2025 Shift-2')], 'patwar') +
    examSection('VDO (ग्राम विकास अधिकारी) — विषय-वार PYQ विश्लेषण',
      '6 असली पेपर: 2025, Mains 2021, Pre 2021 की चार shift। नोट: 2021 में Pre+Mains थे, 2025 से CET के बाद एक पेपर है — Pre का पैटर्न अलग था, trend सावधानी से पढ़ें।',
      [paperCounts('vdop2021s1', 'Pre 2021 S1'), paperCounts('vdop2021s2', 'Pre 2021 S2'), paperCounts('vdop2021s3', 'Pre 2021 28Dec'), paperCounts('vdop2021s4', 'Pre 2021 S4'), paperCounts('vdom2021', 'Mains 2021'), paperCounts('vdo2025', '2025')], 'vdo') +
    examSection('सूचना सहायक — विषय-वार PYQ विश्लेषण',
      'ईमानदार नोट: सिर्फ़ एक पेपर (2023, परीक्षा 21 Jan 2024) उपलब्ध है, इसलिए trend नहीं बन सकता — भार उसी एक पेपर का है।',
      [paperCounts('suchna2023', '2023')], 'suchna') +
    examSection('कंप्यूटर अनुदेशक — विषय-वार PYQ विश्लेषण (दोनों पेपर मिलाकर)',
      'कंप्यूटर अनुदेशक के 4 पेपर (2022 व 2026, Paper I + II); सूचना सहायक का 1 पेपर ऊपर अलग है — दोनों मिलकर 5 पेपर। Paper-वार अलग तालिकाएँ नीचे भी हैं।',
      [paperCounts('anu2022p1', '2022 P-I'), paperCounts('anu2022p2', '2022 P-II'), paperCounts('anu2026p1', '2026 P-I'), paperCounts('anu2026p2', '2026 P-II')], 'anudeshak');
  }

  /* ===== High-Yield: baar-baar aane wale vishay (data/pyq-repeat.js) =====
     Counts of real PYQ only, generated offline from the 4 PYQ data files. */
  var EXAM_LABEL = { suchna: 'सूचना सहायक', anudeshak: 'अनुदेशक', police: 'पुलिस', patwar: 'पटवार', vdo: 'VDO' };
  (window.VACANCY_ORDER || []).forEach(function (k) {
    if (!EXAM_LABEL[k] && window.VACANCIES && window.VACANCIES[k]) EXAM_LABEL[k] = window.VACANCIES[k].label;
  });
  function byExamText(byExam) {
    var keys = Object.keys(EXAM_LABEL).filter(function (x) { return byExam && byExam[x]; })
      .sort(function (a, b) { return byExam[b] - byExam[a]; });
    var shown = keys.slice(0, 4).map(function (x) { return EXAM_LABEL[x] + ' ' + byExam[x]; }).join(' • ');
    return shown + (keys.length > 4 ? ' • +' + (keys.length - 4) + ' भर्ती' : '');
  }
  function highYieldHtml() {
    var R = window.PYQ_REPEAT;
    if (!R || !R.subtopics || !R.subjects) return '';
    var top30 = R.subtopics.slice(0, 30);
    var maxSub = top30.length ? top30[0].total : 1;
    var subRows = top30.map(function (e, i) {
      return '<tr><td>' + (i + 1) + '</td><td><b>' + window.esc(e.subtopic) + '</b><br><small>' +
        window.esc(window.subjectLabel(e.subject)) + '</small></td>' +
        '<td' + heat(e.total, maxSub) + '>' + e.total + ' बार</td>' +
        '<td>' + window.esc(byExamText(e.byExam)) + '</td>' +
        '<td>' + e.examCount + ' भर्ती • ' + e.paperCount + ' पेपर</td>' +
        '<td>' + topicLinks(e.subject) + '</td></tr>';
    }).join('');
    var ranked = R.subjects.slice(0, 15);
    var maxSubj = ranked.length ? ranked[0].total : 1;
    var subjRows = ranked.map(function (e, i) {
      return '<tr><td>' + (i + 1) + '</td><td><b>' + window.esc(window.subjectLabel(e.subject)) + '</b></td>' +
        '<td><b>' + e.total + '</b></td>' +
        '<td><span style="display:flex;align-items:center;gap:8px"><span class="bar" style="flex:1"><i style="width:' +
        Math.round(100 * e.total / maxSubj) + '%"></i></span><b>' + pct1(e.total, R.generatedFrom) + '%</b></span></td>' +
        '<td>' + window.esc(byExamText(e.byExam)) + '</td>' +
        '<td>' + topicLinks(e.subject) + '</td></tr>';
    }).join('');
    return '<h2 class="sec">बार-बार आने वाले विषय (सबसे अधिक लाभ)</h2>' +
      '<p class="sub">सभी 23 भर्तियों के कुल <b>' + R.generatedFrom + ' असली PYQ</b> गिनकर बनाया गया — practice/AI प्रश्न शामिल नहीं, PYQ Library के 28 पेपर भी नहीं (वे किसी एक भर्ती के नहीं हैं)। ' +
      'पुलिस के PYQ सबसे ज़्यादा हैं, इसलिए पुलिस-भारी उपविषय ऊपर दिखेंगे; अपनी भर्ती का कॉलम देखें, और Coach में यही High-Yield सिर्फ़ आपकी भर्ती के PYQ से बनता है। ' +
      'उपविषय का नाम डेटा में जैसा दर्ज है वैसा ही गिना गया है — हिंदी/English नाम वाला एक ही उपविषय अलग-अलग गिना जा सकता है।</p>' +
      '<h3>Top 30 उपविषय — सबसे ज़्यादा बार आए</h3>' +
      '<div style="overflow-x:auto"><table class="analysis"><thead><tr><th>#</th><th>उपविषय</th><th>कुल बार</th>' +
      '<th>किस भर्ती में कितने</th><th>फैलाव</th><th>अभ्यास</th></tr></thead><tbody>' + subRows + '</tbody></table></div>' +
      '<h3 style="margin-top:18px">विषय दोहराव क्रम (शीर्ष 15)</h3>' +
      '<div style="overflow-x:auto"><table class="analysis"><thead><tr><th>#</th><th>विषय</th><th>कुल PYQ</th>' +
      '<th>हिस्सा (कुल ' + R.generatedFrom + ' में)</th><th>किस भर्ती में कितने</th><th>अभ्यास</th></tr></thead><tbody>' +
      subjRows + '</tbody></table></div>';
  }

  /* ===== Sab 23 bharti: vishay-bhaar + paper-war table (v182) =====
     Data: BANK_INDEX.pyqByTest (har paper-test ki vishay-ginati) +
     tests-meta (paper ke naam). Poora bank load nahi hota. */
  function bhartiSection(exam) {
    var v = (window.VACANCIES || {})[exam]; if (!v) return '';
    var byTest = (window.BANK_INDEX && window.BANK_INDEX.pyqByTest) || {};
    var papers = (window.TESTS || []).filter(function (t) { return t.type === 'pyq' && t.exam === exam; })
      .map(function (t) {
        var c = byTest[t.id] || {}, total = 0;
        Object.keys(c).forEach(function (s) { total += c[s]; });
        return { t: t, c: c, total: total };
      }).filter(function (p) { return p.total > 0; });
    if (!papers.length) return '';
    var agg = {}, grand = 0;
    papers.forEach(function (p) {
      grand += p.total;
      Object.keys(p.c).forEach(function (s) { agg[s] = (agg[s] || 0) + p.c[s]; });
    });
    var subjects = Object.keys(agg).sort(function (a, b) { return agg[b] - agg[a]; });
    var maxAgg = subjects.length ? agg[subjects[0]] : 1;
    var subjRows = subjects.map(function (s) {
      return '<tr><td><b>' + window.esc(window.subjectLabel(s)) + '</b></td>' +
        '<td' + heat(agg[s], maxAgg) + '>' + agg[s] + '</td>' +
        '<td>' + pct1(agg[s], grand) + '%</td><td>' + topicLinks(s) + '</td></tr>';
    }).join('');
    var paperRows = papers.map(function (p) {
      var top = Object.keys(p.c).sort(function (a, b) { return p.c[b] - p.c[a]; }).slice(0, 3)
        .map(function (s) { return window.subjectLabel(s) + ' ' + p.c[s]; }).join(' • ');
      return '<tr><td><a href="test.html?id=' + encodeURIComponent(p.t.id) + '">' + window.esc(p.t.title) + '</a></td>' +
        '<td><b>' + p.total + '</b></td><td>' + window.esc(top) + '</td></tr>';
    }).join('');
    return '<h2 class="sec" id="bharti-' + exam + '">' + window.esc(v.label) + ' — PYQ विश्लेषण</h2>' +
      '<p class="sub">कुल <b>' + grand + ' असली PYQ</b> (' + papers.length + ' पेपर) से गिना गया — सिर्फ़ इसी भर्ती के पेपर, दूसरी भर्ती का level mix नहीं। ' +
      '<a href="vacancy.html?exam=' + exam + '">भर्ती पेज (सिलेबस/मॉक/PYQ) →</a></p>' +
      '<div style="overflow-x:auto"><table class="analysis"><thead><tr><th>विषय</th><th>कुल PYQ</th><th>भार</th><th>अभ्यास</th></tr></thead>' +
      '<tbody>' + subjRows + '</tbody></table></div>' +
      '<h3 style="margin-top:14px">पेपर-वार</h3>' +
      '<div style="overflow-x:auto"><table class="analysis"><thead><tr><th>पेपर</th><th>प्रश्न</th><th>सबसे भारी विषय</th></tr></thead>' +
      '<tbody>' + paperRows + '</tbody></table></div>';
  }
  function allBhartiHtml() {
    var order = window.VACANCY_ORDER || [];
    if (!order.length) return '';
    var index = order.map(function (e) {
      return '<a class="chip" style="display:inline-block;margin:2px;text-decoration:none" href="#bharti-' + e + '">' +
        window.esc(window.VACANCIES[e].label) + '</a>';
    }).join(' ');
    return '<h2 class="sec">सभी 23 भर्तियों का PYQ विश्लेषण</h2>' +
      '<p class="sub">अपनी भर्ती चुनो — हर भर्ती का विषय-भार और पेपर-वार हिसाब उसी के असली PYQ से गिना गया है।</p>' +
      '<p>' + index + '</p>' + order.map(bhartiSection).join('');
  }

  document.getElementById('analysis-root').innerHTML = highYieldHtml() + allBhartiHtml() + fiveExamHeatmapHtml() + heatmapHtml() + allExamsHtml() +
    compareTable('कंप्यूटर अनुदेशक Paper I — 2022 vs 2026',
      '2022 पेपर-I के <b>' + p1a.total + '/95 वैध</b> और 2026 पेपर-I के <b>' + p1b.total + '/98 वैध</b> सत्यापित प्रश्न हैं (बचे हुए आकृति वाले प्रश्न और हटाए गए/bonus छोड़कर)।',
      p1a, p1b, gkSubjects) +
    compareTable('कंप्यूटर अनुदेशक Paper II — 2022 vs 2026',
      'दोनों पेपर लगभग पूरे हैं: 2022 के ' + p2a.total + ' प्रश्न (4 हटाए गए/bonus छोड़े गए) और 2026 के पूरे ' + p2b.total + ' प्रश्न। मानसिक योग्यता के प्रश्न शिक्षाशास्त्र में गिने गए हैं।',
      p2a, p2b, compSubjects) +
    '<h2 class="sec">अगली भर्ती की प्राथमिकता (डेटा-आधारित)</h2>' +
    '<p class="sub">2022 + 2026 दोनों पेपरों में मिलाकर जिस विषय से सबसे ज़्यादा प्रश्न आए, वही सबसे ऊपर। पहले इन विषयों को पक्का करें।</p>' +
    '<div style="overflow-x:auto"><table class="analysis"><thead><tr><th>#</th><th>विषय</th><th>कुल PYQ</th><th>भार (कुल ' + grandT + ' PYQ में हिस्सा)</th><th>अभ्यास</th></tr></thead><tbody>' +
    priority + '</tbody></table></div>' +
    '<h2 class="sec">सूचना सहायक 2023 — विषय-वार भार</h2>' +
    '<p class="sub">असली पेपर (परीक्षा 21 Jan 2024) के ' + su.total + '/143 वैध प्रश्नों का विश्लेषण (7 हटाए गए/bonus और 10 आकृति/ग्राफ वाले प्रश्न छोड़े गए)।</p>' +
    '<div style="overflow-x:auto"><table class="analysis"><thead><tr><th>विषय</th><th>प्रश्न</th><th>हिस्सा</th><th>अभ्यास</th></tr></thead><tbody>' +
    suRows + '</tbody></table></div>';
})();
