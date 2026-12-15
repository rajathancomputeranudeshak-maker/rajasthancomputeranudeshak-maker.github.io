(function () {
  'use strict';
  function row(subject, desc) {
    var n = (window.TESTS || []).filter(function (t) { return t.type === 'topic' && t.subject === subject; }).length;
    var pyq = window.QUESTIONS_PYQ ? window.QUESTIONS_PYQ.filter(function (q) { return q.subject === subject; }).length : ((window.BANK_INDEX && window.BANK_INDEX.pyqBySubject[subject]) || 0);
    var bank = window.subjectCount ? window.subjectCount(subject) : 0;
    return '<div class="syl-topic"><span><b>' + window.esc(window.subjectLabel(subject)) + '</b>' +
      (desc ? '<br><span style="color:var(--muted);font-size:14px">' + window.esc(desc) + '</span>' : '') +
      '<br><span style="color:var(--muted);font-size:13.5px">' + bank + ' प्रश्न बैंक में • ' + pyq + ' असली PYQ</span></span>' +
      (n ? '<a class="btn ghost small" href="tests.html?subject=' + subject + '">' + n + ' टेस्ट</a>' : '') + '</div>';
  }
  document.getElementById('syl-suchna').innerHTML = [
    row('reasoning', 'Data Interpretation, Mental Ability, Analytical/Logical Reasoning, Data Sufficiency'),
    row('numeracy', 'Quantitative Aptitude (स्नातक स्तर)'),
    row('history', 'भारत और विशेषकर राजस्थान का सामान्य ज्ञान'),
    row('geography', 'राजस्थान भूगोल'),
    row('culture', 'राजस्थान कला एवं संस्कृति'),
    row('polity', 'राजस्थान प्रशासन'),
    row('economy', 'राजस्थान अर्थव्यवस्था'),
    row('fundamentals', 'Computer System, Input-Output Devices, Scanner, Data Representation, Number System, Files'),
    row('os', 'Operating System'),
    row('office', 'MS Word, Excel, PowerPoint, Access'),
    row('programming', 'Algorithms, C Language, OOP Concepts, IDE, Java परिचय'),
    row('networks', 'Internet, Protocols, LAN/MAN/WAN, Browsers'),
    row('web', 'Web Publishing, HTML, E-Commerce'),
    row('security', 'Viruses, Firewalls, Backup, Computer Security'),
    row('itdev', 'IT Developments, Current Affairs (स्थायी अवधारणाएँ)'),
    row('current', 'करेंट अफेयर्स — पिछले 6–8 माह (राजस्थान सबसे ज़्यादा, फिर भारत, थोड़ा विश्व)')
  ].join('');

  document.getElementById('syl-anu-1').innerHTML = [
    row('culture', 'राजस्थान कला एवं संस्कृति'),
    row('history', 'राजस्थान इतिहास'),
    row('geography', 'राजस्थान भूगोल'),
    row('science', 'सामान्य विज्ञान'),
    row('economy', 'राजस्थान समसामयिकी से जुड़े स्थायी विषय'),
    row('current', 'करेंट अफेयर्स — पिछले 6–8 माह (राजस्थान सबसे ज़्यादा, फिर भारत, थोड़ा विश्व)'),
    row('polity', 'राजस्थान प्रशासन'),
    row('reasoning', 'Logical Reasoning, Analytical Ability, Decision Making, Mental Ability'),
    row('numeracy', 'Basic Numeracy + Data Interpretation (Class X स्तर)')
  ].join('');

  document.getElementById('syl-anu-2').innerHTML = [
    row('pedagogy', 'शिक्षाशास्त्र'),
    row('itdev', 'Mental Ability + IT के प्रमुख विकास'),
    row('fundamentals', 'Fundamentals of Computer'),
    row('office', 'Data Processing — MS Word, Excel, PowerPoint, Access'),
    row('programming', 'C, C++, Java, .NET, Python, AI, ML, Blockchain, OOP'),
    row('dsa', 'Data Structures & Algorithms'),
    row('os', 'Computer Organization & Operating System'),
    row('networks', 'Communication & Network Concepts'),
    row('security', 'Network Security'),
    row('dbms', 'Database Management System'),
    row('sad', 'System Analysis & Design'),
    row('web', 'Internet, Web, HTML, XML, Multimedia, E-Commerce & IoT')
  ].join('');
})();
