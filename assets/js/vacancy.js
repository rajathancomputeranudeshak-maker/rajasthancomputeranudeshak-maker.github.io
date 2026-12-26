(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var exam = params.get('exam');
  /* v243 organise: exam na ho/galat ho to default Police nahi.
     Chuni bharti (ssca_my_exam_v1) ho to wahi khule, warna 23 bharti
     chunav suchi. Purane vacancy.html?exam= link barkarar. */
  if (!exam || !window.VACANCIES[exam]) {
    var chosen = null;
    try { chosen = JSON.parse(localStorage.getItem('ssca_my_exam_v1')); } catch (e) {}
    exam = (chosen && window.VACANCIES[chosen]) ? chosen : null;
  }
  if (!exam) {
    document.title = 'अपनी भर्ती चुनो — 23 भर्तियाँ | PYQ Ghar';
    document.getElementById('vacancy-root').innerHTML =
      '<h2 class="sec">अपनी भर्ती चुनो — 23 भर्तियाँ</h2>' +
      '<p class="sub">जिस भर्ती की तैयारी कर रहे हो, वही चुनो — syllabus, test, mock, असली PYQ पेपर और विश्लेषण सिर्फ़ उसी भर्ती के मिलेंगे, स्तर नहीं मिलेगा।</p>' +
      '<nav class="bharti-grid" aria-label="23 भर्ती चुनो">' +
      window.VACANCY_ORDER.map(function (e) {
        return '<a class="chip bharti-chip" data-set-exam="' + e + '" href="vacancy.html?exam=' + e + '">' +
          window.esc(window.VACANCIES[e].label) + '</a>';
      }).join('') + '</nav>';
    /* v246: chip dabana = meri bharti pakki (pehle sirf page khulta tha,
       bharti lock nahi hoti thi — Yojana/Padhai galat bharti par chalte) */
    document.querySelectorAll('[data-set-exam]').forEach(function (a) {
      a.addEventListener('click', function () {
        try { localStorage.setItem('ssca_my_exam_v1', JSON.stringify(a.getAttribute('data-set-exam'))); } catch (e) {}
      });
    });
    return;
  }
  var v = window.VACANCIES[exam];
  (function () {
    var label = v.label;
    var t = label + ' — test series, syllabus, PYQ पेपर | PYQ Ghar';
    var d = label + ' की FREE तैयारी: syllabus-आधारित topic test, full mock और असली PYQ पेपर — सिर्फ़ इसी भर्ती के level पर, mix नहीं।';
    var url = 'https://pyqghar.com/vacancy.html?exam=' + exam;
    document.title = t;
    function setMeta(sel, attr, val) {
      var el = document.querySelector(sel);
      if (!el) { el = document.createElement('meta'); document.head.appendChild(el); }
      el.setAttribute(attr, val);
    }
    var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', d);
    var can = document.querySelector('link[rel="canonical"]'); if (can) can.setAttribute('href', url);
    setMeta('meta[property="og:title"]', 'content', t);
    setMeta('meta[property="og:description"]', 'content', d);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[name="twitter:title"]', 'content', t);
    setMeta('meta[name="twitter:description"]', 'content', d);
  })();
  var tests = (window.TESTS || []).filter(function (t) { return window.vacancyAllowsTest(exam, t); });
  var topic = tests.filter(function (t) { return t.type === 'topic'; });
  var mock = tests.filter(function (t) { return t.type === 'mock' && t.exam === exam; });
  var pyq = tests.filter(function (t) { return t.type === 'pyq' && t.exam === exam; });
  var caMonth = (window.TESTS || []).filter(function (t) { return /^ca-\d{4}-\d\d$/.test(t.id); });
  var caMixed = (window.TESTS || []).filter(function (t) { return t.id.indexOf('ca-mixed-') === 0; });

  function subjectTests(s) {
    return topic.filter(function (t) { return t.subject === s; });
  }
  var nav = window.VACANCY_ORDER.map(function (e) {
    return '<a class="chip bharti-chip' + (e === exam ? ' on' : '') + '" href="vacancy.html?exam=' + e + '">' +
      window.esc(window.VACANCIES[e].label) + '</a>';
  }).join(' ');

  var sections = v.sections.map(function (sec) {
    var rows = sec.subjects.map(function (s) {
      var n = subjectTests(s).length;
      return '<div class="syl-topic"><span><b>' + window.esc(window.subjectLabel(s)) + '</b></span>' +
        (n ? '<a class="btn ghost small" href="tests.html?type=topic&exam=' + exam + '&subject=' + s + '">' + n + ' test</a>' : '<span class="sub">mock/PYQ में</span>') + '</div>';
    }).join('');
    return '<section class="panel" style="margin-top:14px"><h3>' + window.esc(sec.title) + '</h3>' +
      '<ul class="note-points">' + sec.topics.map(function (t) { return '<li>' + window.esc(t) + '</li>'; }).join('') + '</ul>' + rows + '</section>';
  }).join('');

  var supplementary = '';
  if (exam === 'patwar') {
    var rev = (window.TESTS || []).filter(function (t) { return t.exam === 'supplementary' && t.subject === 'revenue'; });
    supplementary = '<section class="panel" style="margin-top:14px"><h3>पूरक अभ्यास — syllabus से बाहर, अलग रखा है</h3>' +
      '<p class="sub">भूमि अभिलेख/राजस्व पटवार का कार्य-ज्ञान है, आधिकारिक खंड नहीं। इसलिए यह mock, Coach और diagnostic में <b>नहीं</b> आता — सिर्फ़ चाहो तो अलग से करो।</p>' +
      '<div class="test-grid">' + rev.map(function (t) { return window.testCard(t, exam); }).join('') + '</div></section>';
  }


  /* Exam-specific PYQ analysis: sirf is bharti ke paper, IA mix nahi */
  var PAPER_MAP = {
    chaturth: [["RSSB Fourth Class 19-09-2025 Shift-I (DS22)","2025 DS22"],["RSSB चतुर्थ श्रेणी कर्मचारी 2024 (2025-09-19 Evening, A23Z)","2025 A23Z"],["RSSB Fourth Class 20-09-2025 Shift-I (1XY2)","2025 1XY2"],["RSSB चतुर्थ श्रेणी कर्मचारी 2024 (2025-09-20 Evening, DB29)","2025 DB29"],["RSSB चतुर्थ श्रेणी कर्मचारी 2024 (21-09-2025 Morning, 56HH)","2025 56HH"],["RSSB चतुर्थ श्रेणी कर्मचारी 2024 (21-09-2025 Evening, JK1)","2025 JK1"]],
    grade2: [["RPSC Sr Teacher Gr-II 2018 GK Group-A (28-10-2018)","2018 A"],["RPSC वरिष्ठ अध्यापक (माध्यमिक शिक्षा) प्रतियोगी परीक्षा 2018 — प्रथम प्रश्न-पत्र (सामान्य ज्ञान) Group-B","2018 B"],["RPSC Sr Teacher Gr-II 2022 GK Group-C (29-01-2023)","2022 C"],["RPSC वरिष्ठ अध्यापक (माध्यमिक शिक्षा) प्रतियोगी परीक्षा 2022 — प्रथम प्रश्न-पत्र (सामान्य ज्ञान) Group-D","2022 D"],["RPSC Sr. Teacher Gr-II 2022 Paper-I GK Group-A Re-Exam (30-07-2023 Shift-1)","2022 A पुनः"],["RPSC वरिष्ठ अध्यापक (माध्यमिक शिक्षा) प्रतियोगी परीक्षा 2022 — प्रथम प्रश्न-पत्र (सामान्य ज्ञान) Group-B (पुनः परीक्षा)","2022 B पुनः"],["RPSC Sr. Teacher (Sec. Edu.) Comp. Exam-2024 Paper-I GK (Group-A) (07-09-2025)","2024 A"],["वरिष्ठ अध्यापक (2nd Grade) 2024 Paper-I GK Group-B (08-09-2025)","2024 B"],["RPSC Sr. Teacher (Sec. Edu.) Comp. Exam-2024 Paper-I GK (Group-C) (09-09-2025)","2024 C"],["RPSC Sr. Teacher (Sec. Edu.) Comp. Exam-2024 Paper-I GK (Group-D) (11-09-2025)","2024 D"]],
    lab: [["RSMSSB Lab Assistant (Science) 2022 Paper-II (28-06-2022 Evening)","Sci22 P-II"],["RSMSSB Lab Assistant (Geography) 2022 (30-06-2022)","Geo22"],["RSSB Lab Assistant (Geography) 2026 (6Y89, 09-05-2026)","Geo26"],["RSSB Lab Assistant (Science) Paper-I 2026 (PA22, 10-05-2026 Morning)","Sci26 P-I"],["RSSB Lab Assistant (Science) Paper-II 2026 (10-05-2026 Evening)","Sci26 P-II"]],
    jail: [["RSSB Jail Prahari 2024 Shift-1 (DG-06) 12-04-2025","2025 Shift-1"],["RSSB Jail Prahari 2024 Shift-2 (AX11, 12-04-2025) — PYQ","2025 Shift-2"]],
    lecturer: [["RPSC School Lecturer (School Edu.) 2018 Paper-I GA & GS Group-A — 03-01-2020","2018 A"],["RPSC School Lecturer Paper-I GA & GS Group-B 2018 (06-01-2020)","2018 B"],["RPSC School Lecturer (School Edu.) 2018 Paper-I GA & GS Group-C — 09-01-2020","2018 C"],["RPSC School Lecturer Paper-I GA & GS Group-A 2022 (11-10-2022)","2022 A"],["RPSC School Lecturer Paper-I GA & GS Group-B 2022 (15-10-2022)","2022 B"],["RPSC School Lecturer Paper-I GA & GS Group-A 2024 (23-06-2025)","2024 A"],["RPSC School Lecturer 2024 Paper-I GA & GS Group-B","2024 B"],["RPSC School Lecturer Paper-I GA & GS Group-A 2025 (31-05-2026)","2025 A"],["RPSC School Lecturer Paper-I General Studies Group-C 2025 (10-06-2026)","2025 C"]],
    vanrakshak: [["RSSB Van Rakshak (Forest Guard) 2020 (130A, 12-11-2022 Shift-1)","2020 130A"],["RSSB Van Rakshak (Forest Guard) 2020 (130C, 13-11-2022 Shift-1)","2020 130C"],["RSSB Van Rakshak (Forest Guard) 2020 (130D, 13-11-2022 Shift-2)","2020 130D"],["RSSB Van Rakshak 2022 (132A, 11-12-2022 Morning)","2022 132A"]],
    vanpal: [["RSSB Vanpal (Forester) 2020 Shift-1 (06-11-2022)","2020 S1"],["RSSB Vanpal (Forester) 2020 Shift-2 (06-11-2022, 129B)","2020 S2"],["RSSB Vanpal (Forester) 2026 (G12P, 28-06-2026)","2026"]],
    agri: [["RSSB Agriculture Supervisor 2018 (03-03-2019)","2018"],["RSSB Agriculture Supervisor 2021 (103, 18-09-2021)","2021"],["RSSB Agriculture Supervisor 2023 (04-02-2024)","2023"],["RSSB Agriculture Supervisor 2026 (BXAY, 18-04-2026)","2026"]],
    mahila: [["RSSB Supervisor (Woman) Anganwadi Quota 2019 (51, 03-03-2019) — preliminary key","2019 आंगनबाड़ी"],["RSSB Supervisor (Woman)(Anganwadi Worker Quota) 2024 (B62)","2024 आंगनबाड़ी"],["RSSB Supervisor (Woman Empowerment) 2024 (X31, 07-09-2024)","2024 अधिकारिता"],["RSSB Supervisor (Woman) 2026 (4HJ3, 24-07-2026)","2026"]],
    jracct: [["RSMSSB Junior Accountant & Tehsil Revenue Accountant 2023 Paper-I (Hindi/English/GK/Science/Maths/Computer)","2023 P-I"]],
    eoro: [["RPSC Revenue Officer Gr-II & Executive Officer Gr-IV (Local Self Govt Dept) Comp. Re-Exam 2022, held 2025","2022 पुनः 2025"]],
    cetgrad: [['RSSB CET Graduation Level 2022 (131A, 07-01-2023 Shift-1)','2022 131A'],['RSSB CET Graduation Level 2022 (131B, 07-01-2023 Shift-2)','2022 131B'],['CET Graduation Level 2022 Phase-3 (131C, 08-01-2023 Morning) — PYQ','2022 131C'],['CET Graduation Level 2022 Phase-4 (131D, 08-01-2023 Evening) — PYQ','2022 131D'],['RSSB CET Graduation Level 2024 (A15, 27-09-2024 Shift-1)','2024 A15'],['RSSB CET Graduation Level 2024 — Paper A11 (27-09-2024, Shift-2 Evening)','2024 A11'],['RSSB CET Graduation Level 2024 — Paper A17 (28-09-2024, Shift-1 Morning)','2024 A17'],['RSSB CET Graduation Level 2024 — Paper B23 (28-09-2024, Shift-4 Evening)','2024 B23']],
    cetsr: [['RSSB CET Senior Secondary Level 2022 — Paper 134A (04-02-2023, Shift-1 Morning, Phase-1)','2022 134A'],['RSSB CET Senior Secondary Level 2022 — Paper 134B (04-02-2023, Shift-2 Evening)','2022 134B'],['RSSB CET Senior Secondary Level 2022 — Paper 134C (05-02-2023, Shift-1 Morning, Phase-3)','2022 134C'],['RSSB CET Senior Secondary Level 2022 — Paper 134D (05-02-2023, Shift-2 Evening, Phase-4)','2022 134D'],['CET Senior Secondary 2022 134E','2022 134E'],['CET Senior Secondary 2022 134F','2022 134F'],['RSSB CET Senior Secondary Level 2024 (S17, 22-10-2024 Shift-1)','2024 S17'],['RSSB CET Senior Secondary Level 2024 (Q13, 22-10-2024 Shift-2)','2024 Q13'],['RSSB CET Senior Secondary Level 2024 — Paper R15 (23-10-2024, Shift-3 Morning)','2024 R15'],['RSSB CET Senior Secondary Level 2024 — Paper T19 (23-10-2024, Shift-4 Evening)','2024 T19'],['RSSB CET Senior Secondary Level 2024 — Paper P12 (24-10-2024, Shift-5 Morning)','2024 P12'],['RSSB CET Senior Secondary Level 2024 — Paper V23 (24-10-2024, Shift-6 Evening)','2024 V23']],
    ldc: [['RSMSSB LDC 2018 Paper-I (12-08-2018 First Shift)','2018 P-I'],['RSMSSB LDC 2018 Paper-II (12-08-2018)','2018 P-II'],['RSSB Clerk Grade-II/Jr. Assistant 2024 Paper-I (L91)','2024 P-I'],['RSSB Clerk Grade-II/Jr. Assistant 2024 Paper-II (K12) 11-08-2024','2024 P-II'],['RSSB LDC/Junior Assistant 2026 Paper-I (DG28) 05-07-2026','2026 P-I'],['RSSB LDC/Junior Assistant 2026 Paper-II (BB6) 05-07-2026','2026 P-II']],
    si: [['RPSC SI 2016 Paper-I (General Hindi) 07-10-2018','2016 P-I'],['RPSC SI 2016 Paper-II (GK & GS) 07-10-2018','2016 P-II'],['RPSC SI 2021 Paper-I (General Hindi) 13-09-2021','2021 P-I 13'],['RPSC SI 2021 Paper-II (GK & GS) 13-09-2021','2021 P-II 13'],['RPSC SI 2021 Paper-I (General Hindi) 14-09-2021','2021 P-I 14'],['RPSC SI 2021 Paper-II (GK & GS) 14-09-2021','2021 P-II 14'],['RPSC SI 2021 Paper-I (General Hindi) 15-09-2021','2021 P-I 15'],['RPSC SI 2021 Paper-II (GK & GS) 15-09-2021','2021 P-II 15'],['RPSC SI 2025 Paper-I General Hindi 05-04-2026','2025 P-I'],['RPSC Sub Inspector/Platoon Commander 2025 Paper-II (GK & GS) 05-04-2026','2025 P-II 05'],['RPSC Sub Inspector/Platoon Commander 2025 Paper-II (GK & GS) 06-04-2026','2025 P-II 06']],
    pashu: [['RSSB Animal Attendant 2024 Phase-1 (A13, 01-12-2024 Morning) — final key','2024 Ph-1'],['RSSB पशु परिचर (Animal Attendant) 2024 Phase-2 (X12, 01-12-2024 Evening)','2024 Ph-2'],['RSSB पशु परिचर (Animal Attendant) 2024 Phase-3 (C09, 02-12-2024 Morning)','2024 Ph-3'],['RSSB पशु परिचर (Animal Attendant) 2024 Phase-4 (Y11, 02-12-2024 Evening)','2024 Ph-4'],['RSSB पशु परिचर (Animal Attendant) 2024 Phase-5 (B14, 03-12-2024 Morning)','2024 Ph-5'],['RSSB पशु परिचर (Animal Attendant) 2024 Phase-6 (Z10, 03-12-2024 Evening)','2024 Ph-6']],
    reet: [["RSSB REET Mains 2025 Level-2 Science-Maths (3N4Y, 18-01-2026)", "Mains25 L2 Sci-Maths"], ["RSSB REET Mains 2025 Level-1 General (ZZ8, 17-01-2026)", "Mains25 L1"], ["RSSB REET Mains 2025 Level-2 Social Science (67VX, 18-01-2026)", "Mains25 L2 SS"], ["RSSB REET Mains 2025 Level-2 Hindi (DHD68, 19-01-2026)", "Mains25 L2 Hindi"], ["RSSB REET Mains 2025 Level-2 English (PQR, 19-01-2026)", "Mains25 L2 Eng"], ["RSSB REET Mains 2025 Level-1 Sanskrit (2PP12, 20-01-2026)", "Mains25 L1 Sans"], ["RSSB REET Mains 2025 Level-2 Sanskrit (XQ190, 20-01-2026)", "Mains25 L2 Sans"], ["REET Mains 2022 Level-1 (136)", "Mains22 L1"], ["REET Mains 2022 Level-2 Social Science (138)", "Mains22 L2 SS"], ["REET Mains 2022 Level-2 Science-Maths (137, 25-02-2023)", "Mains22 L2 Sci-Maths"], ["REET Mains 2022 Level-2 Hindi (139, 26-02-2023)", "Mains22 L2 Hindi"], ["REET Mains 2022 Level-2 Sanskrit (140, 27-02-2023)", "Mains22 L2 Sans"], ["REET Mains 2022 Level-2 English (141, 27-02-2023)", "Mains22 L2 Eng"], ["REET Mains 2022 Level-2 Urdu (142, 28-02-2023 Shift-1)", "Mains22 L2 Urdu"], ["REET Mains 2022 Level-2 Punjabi (143, 28-02-2023 Shift-2)", "Mains22 L2 Punjabi"], ["REET Mains 2022 Level-2 Sindhi (144, 01-03-2023 Shift-1)", "Mains22 L2 Sindhi"], ["REET 2024 Eligibility Level-1 Shift-1 (PL-1, 27-02-2025)", "पात्रता24 L1"], ["REET 2024 Eligibility Level-2 Shift-2 (RL-2, 27-02-2025)", "पात्रता24 L2"]],
    ras: [["RPSC RAS Pre 2023", "2023"], ["RPSC RAS Pre 2024", "2024"], ["RPSC RAS Pre 2021", "2021"], ["RPSC RAS Pre 2018", "2018"], ["RPSC RAS Pre 2016", "2016"], ["RPSC RAS Pre 2013 (held 31-10-2015)", "2013 पुनः"], ["RPSC RAS Pre 2013 — Original Paper (26-10-2013, baad me nirast/cancelled)", "2013 मूल"], ["RPSC RAS Pre 2013 — Dausa Centre Paper (19-11-2013, baad me nirast/cancelled)", "2013 दौसा"], ["RPSC RAS/RTS Preliminary Exam 2012 — General Knowledge & General Science (14-06-2012)", "2012"], ["RPSC RAS/RTS Preliminary Exam 2010 — General Knowledge & General Science (29-09-2010)", "2010"], ["RPSC RAS/RTS Preliminary Exam 2008 — GK & General Science (held 07-01-2009)", "2008"]],
    suchna: [['suchna2023','2023']],
    anudeshak: [['anu2022p1','2022 P-I'],['anu2022p2','2022 P-II'],['anu2026p1','2026 P-I'],['anu2026p2','2026 P-II']],
    police: [['police2018-14jul-s1','2018 14Jul S1'],['police2018-14jul-s2','2018 14Jul S2'],['police2018-15jul-s1','2018 15Jul S1'],['police2018-15jul-s2','2018 15Jul S2'],['pol2020s1','2020 6Nov S1'],['pol2020-6s2','2020 6Nov S2'],['pol2020-7s1','2020 7Nov S1'],['pol2020-7s2','2020 7Nov S2'],['pol2020-8s1','2020 8Nov S1'],['pol2020-8s2','2020 8Nov S2'],['pol2022s1','2022 13May S1'],['pol2022-13s2','2022 13May S2'],['pol2022-14s1','2022 14May S1'],['pol2022-15s1','2022 15May S1'],['pol2022-15s2','2022 15May S2'],['pol2022re','2022 Re'],['pol2025-13s2','2025 13Sep S2'],['pol2025-14s1','2025 14Sep S1'],['pol2025-14s2','2025 14Sep S2']],
    patwar: [['pat2021a','2021'],['pat2025s1','2025 Shift-1'],['pat2025s2','2025 Shift-2']],
    vdo: [['vdop2021s1','Pre 2021 S1'],['vdop2021s2','Pre 2021 S2'],['vdop2021s3','Pre 2021 28Dec'],['vdop2021s4','Pre 2021 S4'],['vdom2021','Mains 2021'],['vdo2025','2025']]
  };
  function analysisHtml() {
    /* v182: saare paper pyqByTest se (test id ki vishay-ginati) — purana
       PAPER_MAP kuch bharti me adhoora tha (grade2 10/14, jracct 1/2).
       Label me saal + paper kram; poora naam neeche PYQ suchi me hai. */
    var byTest = (window.BANK_INDEX && window.BANK_INDEX.pyqByTest) || {};
    var papers = pyq.map(function (t, i) {
      var c = byTest[t.id] || {};
      var total = 0; Object.keys(c).forEach(function (s) { total += c[s]; });
      var yr = (String(t.title || '').match(/20\d\d/) || [''])[0];
      return { c: c, total: total, label: (yr ? yr + ' ' : '') + 'पेपर ' + (i + 1) };
    }).filter(function (x) { return x.total > 0; });
    if (!papers.length) {
      papers = (PAPER_MAP[exam] || []).map(function (x) {
        var c = ((window.BANK_INDEX && window.BANK_INDEX.pyqByPaper) || {})[x[0]] || {};
        var total = 0; Object.keys(c).forEach(function (s) { total += c[s]; });
        return { c: c, total: total, label: x[1] };
      }).filter(function (x) { return x.total > 0; });
    }
    if (!papers.length) return '';
    var agg = {}, grand = 0, subjects = [];
    papers.forEach(function (pp) { grand += pp.total; Object.keys(pp.c).forEach(function (s) {
      if (subjects.indexOf(s) === -1) subjects.push(s); agg[s] = (agg[s] || 0) + pp.c[s]; }); });
    subjects.sort(function (a, b) { return agg[b] - agg[a]; });
    var rows = subjects.map(function (s) {
      var fp = papers[0].total ? (papers[0].c[s] || 0) / papers[0].total : 0;
      var lp = papers[papers.length-1].total ? (papers[papers.length-1].c[s] || 0) / papers[papers.length-1].total : 0;
      var trend = papers.length < 2 ? '— एक ही पेपर' : (lp - fp > 0.02 ? '▲ बढ़ा' : (fp - lp > 0.02 ? '▼ घटा' : '— स्थिर'));
      return '<tr><td><b>' + window.esc(window.subjectLabel(s)) + '</b></td>' +
        papers.map(function (pp) { return '<td>' + (pp.c[s] || 0) + ' <small>(' + (Math.round(1000*(pp.c[s]||0)/Math.max(1,pp.total))/10) + '%)</small></td>'; }).join('') +
        '<td><b>' + agg[s] + '</b></td><td>' + (Math.round(1000*agg[s]/Math.max(1,grand))/10) + '%</td><td>' + trend + '</td>' +
        '<td>' + (subjectTests(s).length
          ? '<a href="tests.html?type=topic&exam=' + exam + '&subject=' + s + '">topic test (' + subjectTests(s).length + ')</a>'
          : '<span class="sub">mock/PYQ में</span>') + '</td></tr>';
    }).join('');
    return '<h2 class="sec" id="analysis">' + window.esc(v.label) + ' — PYQ विश्लेषण (सिर्फ़ यही भर्ती)</h2>' +
      '<p class="sub">कुल <b>' + grand + ' असली PYQ</b> (' + papers.length + ' पेपर) से गिना गया' +
      (papers.length < pyq.length ? ' — यह विश्लेषण उपलब्ध ' + pyq.length + ' पेपरों में से ' + papers.length + ' पर है, बाकी पेपर नीचे PYQ सूची में हैं' : '') +
      '। Trend = सबसे पुराने बनाम सबसे नए पेपर में विषय का हिस्सा।</p>' +
      '<div class="vac-analysis-wrap"><table class="analysis vac-analysis"><thead><tr><th>विषय</th>' +
      papers.map(function (pp) { return '<th>' + pp.label + '<br>(' + pp.total + ')</th>'; }).join('') +
      '<th>कुल</th><th>भार</th><th>Trend</th><th>अभ्यास</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  document.getElementById('vacancy-root').innerHTML =
    '<details class="bharti-picker"' + (window.innerWidth > 720 ? ' open' : '') + '><summary><span class="flabel">भर्ती चुनो</span><b>' + window.esc(v.label) + '</b><span class="bp-toggle">बदलो ▾</span></summary><div class="bharti-grid">' + nav + '</div></details>' +
    '<h2 class="sec">' + window.esc(v.label) + ' — एक ही जगह सब कुछ</h2>' +
    '<p class="sub"><b>' + window.esc(v.pattern) + '</b><br>यह भर्ती lock है: यहाँ सिर्फ़ इसी के syllabus के विषय दिखेंगे। ' +
    'Common विषय (जैसे राजस्थान GK) के test साझा हैं, लेकिन जो विषय इस भर्ती में नहीं है, उसके प्रश्न यहाँ के test/mock/Coach में नहीं आएँगे।</p>' +
    '<div class="btn-row"><a class="btn" href="tests.html?exam=' + exam + '">सभी test (' + (tests.length + (window.GK_HUB_TESTS || []).length) + ', CA ' + (caMonth.length + caMixed.length) + ' + GK Special ' + (window.GK_HUB_TESTS || []).length + ' सहित)</a>' +
    '<a class="btn ghost" href="#analysis">PYQ विश्लेषण</a>' +
    '<a class="btn ghost" href="syllabus.html#' + exam + '">syllabus</a>' +
    '<a class="btn ghost" href="coach.html#notes">notes (Coach)</a></div>' +
    '<section class="panel" style="margin-top:14px"><h3>⭐ महत्वपूर्ण विषय — PYQ + बाहर के विश्लेषण से तुलना</h3>' +
    '<p>' + window.esc(v.important) + '</p><p class="sub">Cross-check स्रोत: ' +
    v.sources.map(function (s) { return window.esc(s[0]); }).join(' • ') +
    '</p></section>' +
    (window.F389 ? window.F389.syllabusHtml(exam, false) : '') +
    '<h2 class="sec" id="syllabus">syllabus — खंड-वार, विषय-वार</h2>' + sections + analysisHtml() +
    '<h2 class="sec">mock test (अपने ' + mock.length + ' + GK Special ' + (window.GK_HUB_TESTS || []).length + ')</h2>' +
    (mock.length
      ? '<div class="test-grid">' + mock.map(function (t) { return window.testCard(t, exam); }).join('') + '</div>'
      : '<p class="sub">इस भर्ती का अपना mock अभी नहीं बना है (असली PYQ pool छोटा है) — नीचे GK Special mock से अभ्यास करो, झूठा mock नहीं बनाया गया है।</p>') +
    '<p style="margin-top:12px"><a class="btn ghost" href="tests.html?type=mock&exam=' + exam + '&subject=rajasthan-gk">राजस्थान GK Special mock →</a> ' +
    '<a class="btn ghost" href="tests.html?type=mock&exam=' + exam + '&subject=india-gk">भारत GK Special mock →</a></p>' +
    '<h2 class="sec">PYQ पेपर (' + pyq.length + ')</h2><div class="test-grid">' + pyq.map(function (t) { return window.testCard(t, exam); }).join('') + '</div>' +
    '<h2 class="sec">Current Affairs — ' + (window.caCounts ? window.caCounts().caTests : (caMonth.length + caMixed.length)) + ' CA test / ' + (window.caCounts ? window.caCounts().total : '') + ' प्रश्न (महीना-वार अलग)</h2>' +
    '<p class="sub">' + (window.caNote ? window.caNote() : '') + '। हर महीने का CA अलग test में है, हर प्रश्न पर महीने का chip दिखेगा। राजस्थान + भारत, विश्व बिल्कुल नहीं, फ़ालतू कुछ नहीं।</p>' +
    '<div class="test-grid">' + caMonth.map(function (t) { return window.testCard(t, exam); }).join('') + '</div>' +
    '<h2 class="sec">CA Mixed Mock — सब महीनों के महत्वपूर्ण (' + caMixed.length + ')</h2>' +
    '<div class="test-grid">' + caMixed.map(function (t) { return window.testCard(t, exam); }).join('') + '</div>' + supplementary;
})();
