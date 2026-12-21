(function () {
  'use strict';
  function row(subject, desc, exam) {
    var n = (window.TESTS || []).filter(function (t) {
      if (t.type !== 'topic' || t.subject !== subject) return false;
      if (exam && window.vacancyAllowsTest) return window.vacancyAllowsTest(exam, t);
      return exam ? t.exam === exam : (t.exam !== 'police' && t.exam !== 'patwar' && t.exam !== 'vdo');
    }).length;
    var pyq;
    if (exam === 'police' || exam === 'patwar' || exam === 'vdo') {
      var pyqArr = exam === 'police' ? window.QUESTIONS_POLICE_PYQ : exam === 'vdo' ? window.QUESTIONS_VDO_PYQ : window.QUESTIONS_PATWAR_PYQ;
      var pyqIdx = window.BANK_INDEX && (exam === 'police' ? window.BANK_INDEX.policePyqBySubject : exam === 'vdo' ? window.BANK_INDEX.vdoPyqBySubject : window.BANK_INDEX.patwarPyqBySubject);
      pyq = pyqArr ? pyqArr.filter(function (q) { return q.subject === subject; }).length
        : ((pyqIdx && pyqIdx[subject]) || 0);
    } else if (window.QUESTIONS_PYQ) {
      pyq = window.QUESTIONS_PYQ.filter(function (q) { return q.subject === subject; }).length;
    } else if (window.BANK_INDEX && window.BANK_INDEX.pyqByPaper) {
      pyq = ['anu2026p1', 'anu2026p2', 'anu2022p1', 'anu2022p2', 'suchna2023'].reduce(function (a, p) {
        return a + ((window.BANK_INDEX.pyqByPaper[p] || {})[subject] || 0);
      }, 0);
    } else pyq = 0;
    var bank = subject === 'current' ? 300 : pyq;
    var href = 'tests.html?' + (exam ? 'exam=' + exam + '&' : '') + 'subject=' + subject;
    return '<div class="syl-topic"><span><b>' + window.esc(window.subjectLabel(subject)) + '</b>' +
      (desc ? '<br><span style="color:var(--muted);font-size:14px">' + window.esc(desc) + '</span>' : '') +
      '<br><span style="color:var(--muted);font-size:13.5px">' + bank + ' प्रश्न इस भर्ती के लिए • ' + pyq + ' असली PYQ</span></span>' +
      (n ? '<a class="btn ghost small" href="' + href + '">' + n + ' टेस्ट</a>' : '<span class="sub">मॉक/PYQ में</span>') + '</div>';
  }
  document.getElementById('syl-suchna').innerHTML = [
    row('reasoning', 'Data Interpretation, Mental Ability, Analytical/Logical Reasoning, Data Sufficiency', 'suchna'),
    row('numeracy', 'Quantitative Aptitude (स्नातक स्तर)', 'suchna'),
    row('history', 'भारत और विशेषकर राजस्थान का सामान्य ज्ञान', 'suchna'),
    row('geography', 'राजस्थान भूगोल', 'suchna'),
    row('culture', 'राजस्थान कला एवं संस्कृति', 'suchna'),
    row('polity', 'राजस्थान प्रशासन', 'suchna'),
    row('economy', 'राजस्थान अर्थव्यवस्था', 'suchna'),
    row('district', 'जिला विशेष — राजस्थान के जिलों का सामान्य ज्ञान', 'suchna'),
    row('science', 'सामान्य विज्ञान (सामान्य ज्ञान का भाग)', 'suchna'),
    row('fundamentals', 'Computer System, Input-Output Devices, Scanner, Data Representation, Number System, Files', 'suchna'),
    row('os', 'Operating System', 'suchna'),
    row('office', 'MS Word, Excel, PowerPoint, Access', 'suchna'),
    row('dbms', 'MS Access / DBMS परिचय (Office खंड का भाग)', 'suchna'),
    row('programming', 'Algorithms, C Language, OOP Concepts, IDE, Java परिचय', 'suchna'),
    row('networks', 'Internet, Protocols, LAN/MAN/WAN, Browsers', 'suchna'),
    row('web', 'Web Publishing, HTML, E-Commerce', 'suchna'),
    row('security', 'Viruses, Firewalls, Backup, Computer Security', 'suchna'),
    row('itdev', 'IT Developments, Current Affairs (स्थायी अवधारणाएँ)', 'suchna'),
    row('current', 'करेंट अफेयर्स — 13 CA टेस्ट / 309 प्रश्न (+2 PYQ टॉपिक टेस्ट), मई–दिसंबर 2026, पिछले 6–8 माह (राजस्थान सबसे ज़्यादा, फिर भारत, विश्व बिल्कुल नहीं) • अंतिम अपडेट: 17 दिसंबर 2026 • हर सोमवार update', 'suchna')
  ].join('');

  document.getElementById('syl-anu-1').innerHTML = [
    row('culture', 'राजस्थान कला एवं संस्कृति', 'anudeshak'),
    row('history', 'राजस्थान इतिहास', 'anudeshak'),
    row('geography', 'राजस्थान भूगोल', 'anudeshak'),
    row('science', 'सामान्य विज्ञान', 'anudeshak'),
    row('economy', 'राजस्थान समसामयिकी से जुड़े स्थायी विषय', 'anudeshak'),
    row('current', 'करेंट अफेयर्स — 13 CA टेस्ट / 309 प्रश्न (+2 PYQ टॉपिक टेस्ट), मई–दिसंबर 2026, पिछले 6–8 माह (राजस्थान सबसे ज़्यादा, फिर भारत, विश्व बिल्कुल नहीं) • अंतिम अपडेट: 17 दिसंबर 2026 • हर सोमवार update', 'anudeshak'),
    row('polity', 'राजस्थान प्रशासन', 'anudeshak'),
    row('district', 'जिला विशेष — राजस्थान के जिलों का सामान्य ज्ञान', 'anudeshak'),
    row('reasoning', 'Logical Reasoning, Analytical Ability, Decision Making, Mental Ability', 'anudeshak'),
    row('numeracy', 'Basic Numeracy + Data Interpretation (Class X स्तर)', 'anudeshak')
  ].join('');

  document.getElementById('syl-anu-2').innerHTML = [
    row('pedagogy', 'शिक्षाशास्त्र', 'anudeshak'),
    row('itdev', 'Mental Ability + IT के प्रमुख विकास', 'anudeshak'),
    row('fundamentals', 'Fundamentals of Computer', 'anudeshak'),
    row('office', 'Data Processing — MS Word, Excel, PowerPoint, Access', 'anudeshak'),
    row('programming', 'C, C++, Java, .NET, Python, AI, ML, Blockchain, OOP', 'anudeshak'),
    row('dsa', 'Data Structures & Algorithms', 'anudeshak'),
    row('os', 'Computer Organization & Operating System', 'anudeshak'),
    row('networks', 'Communication & Network Concepts', 'anudeshak'),
    row('security', 'Network Security', 'anudeshak'),
    row('dbms', 'Database Management System', 'anudeshak'),
    row('sad', 'System Analysis & Design', 'anudeshak'),
    row('web', 'Internet, Web, HTML, XML, Multimedia, E-Commerce & IoT', 'anudeshak')
  ].join('');
  var policeEl = document.getElementById('syl-police');
  if (policeEl) policeEl.innerHTML = [
    row('reasoning', 'Part A — तर्कशक्ति', 'police'),
    row('numeracy', 'Part A — गणित', 'police'),
    row('fundamentals', 'Part A — कंप्यूटर (मूलभूत)', 'police'),
    row('science', 'Part B — सामान्य विज्ञान', 'police'),
    row('current', 'Part B — करेंट अफेयर्स (13 CA टेस्ट / 309 प्रश्न +2 PYQ टॉपिक टेस्ट, मई–दिसंबर 2026 • अंतिम अपडेट: 17 दिसंबर 2026 • हर सोमवार update)', 'police'),
    row('law', 'Part B — महिला/बाल अधिकार, कानून व योजनाएँ', 'police'),
    row('history', 'Part C — राजस्थान इतिहास', 'police'),
    row('geography', 'Part C — राजस्थान भूगोल', 'police'),
    row('culture', 'Part C — कला एवं संस्कृति', 'police'),
    row('polity', 'Part C — राजनीति एवं प्रशासन', 'police'),
    row('economy', 'Part C — अर्थव्यवस्था एवं योजनाएँ', 'police'),
    row('district', 'Part C — जिला विशेष', 'police')
  ].join('');
  var patwarEl = document.getElementById('syl-patwar');
  if (patwarEl) patwarEl.innerHTML = [
    row('science', 'खंड 1 (38 प्रश्न) — सामान्य विज्ञान', 'patwar'),
    row('history', 'खंड 1+2 — भारत व राजस्थान इतिहास', 'patwar'),
    row('geography', 'खंड 1+2 — भारत व राजस्थान भूगोल', 'patwar'),
    row('polity', 'खंड 1+2 — भारत व राजस्थान राजनीति/प्रशासन', 'patwar'),
    row('culture', 'खंड 2 (30 प्रश्न) — राजस्थान कला-संस्कृति', 'patwar'),
    row('economy', 'खंड 1+2 — अर्थव्यवस्था व योजनाएँ', 'patwar'),
    row('current', 'खंड 1 — करेंट अफेयर्स (13 CA टेस्ट / 309 प्रश्न +2 PYQ टॉपिक टेस्ट; राजस्थान + भारत, विश्व बिल्कुल नहीं; मई–दिसंबर 2026 • अंतिम अपडेट: 17 दिसंबर 2026 • हर सोमवार update)', 'patwar'),
    row('district', 'खंड 2 — जिला विशेष', 'patwar'),
    row('hindi', 'खंड 3 (22 प्रश्न) — सामान्य हिंदी', 'patwar'),
    row('english', 'खंड 3 — General English', 'patwar'),
    row('reasoning', 'खंड 4 (45 प्रश्न) — मानसिक योग्यता व तर्कशक्ति', 'patwar'),
    row('numeracy', 'खंड 4 — मूल संख्यात्मक दक्षता (गणित)', 'patwar'),
    row('fundamentals', 'खंड 5 (15 प्रश्न) — बेसिक कंप्यूटर', 'patwar'),
    row('office', 'खंड 5 — MS Office / डेटा प्रोसेसिंग', 'patwar')
  ].join('');
  var vdoEl = document.getElementById('syl-vdo');
  if (vdoEl) vdoEl.innerHTML = [
    row('hindi', 'सामान्य हिंदी (30 अंक / 24 प्रश्न)', 'vdo'),
    row('english', 'General English (20 अंक / 16 प्रश्न)', 'vdo'),
    row('numeracy', 'गणित (30 अंक / 24 प्रश्न)', 'vdo'),
    row('current', 'सामान्य ज्ञान — करेंट अफेयर्स (13 CA टेस्ट / 309 प्रश्न +2 PYQ टॉपिक टेस्ट; GK 20 अंक का भाग; मई–दिसंबर 2026 • अंतिम अपडेट: 17 दिसंबर 2026 • हर सोमवार update)', 'vdo'),
    row('science', 'सामान्य ज्ञान — सामान्य विज्ञान (GK 20 अंक का भाग)', 'vdo'),
    row('geography', 'भूगोल एवं प्राकृतिक संसाधन (30 अंक / 24 प्रश्न)', 'vdo'),
    row('economy', 'राजस्थान कृषि एवं आर्थिक संसाधन (30 अंक / 24 प्रश्न)', 'vdo'),
    row('panchayat', 'पंचायती राज एवं ग्रामीण विकास (कृषि/अर्थ व GK से जुड़ा VDO-विशेष)', 'vdo'),
    row('history', 'राजस्थान इतिहास (इतिहास-संस्कृति 30 अंक का भाग)', 'vdo'),
    row('culture', 'राजस्थान कला-संस्कृति (इतिहास-संस्कृति 30 अंक का भाग)', 'vdo'),
    row('district', 'जिला विशेष — राजस्थान के जिले (भूगोल खंड का भाग)', 'vdo'),
    row('fundamentals', 'बेसिक कंप्यूटर (10 अंक / 8 प्रश्न)', 'vdo')
  ].join('');
})();
