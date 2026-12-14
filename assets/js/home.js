(function () {
  'use strict';
  var tests = window.TESTS || [];
  var topic = tests.filter(function (t) { return t.type === 'topic'; });
  var mocks = tests.filter(function (t) { return t.type === 'mock'; });
  var pyqTests = tests.filter(function (t) { return t.type === 'pyq'; });

  document.getElementById('hero-stats').innerHTML =
    '<div class="hstat"><b>' + tests.length + '</b><span>कुल टेस्ट</span></div>' +
    '<div class="hstat"><b>' + window.BANK.length + '</b><span>प्रश्न बैंक</span></div>' +
    '<div class="hstat"><b>' + topic.length + '</b><span>टॉपिक टेस्ट</span></div>' +
    '<div class="hstat"><b>' + mocks.length + '</b><span>फुल मॉक टेस्ट</span></div>' +
    '<div class="hstat"><b>' + ((window.PYQ_LINKS || []).length + pyqTests.length) + '</b><span>PYQ पेपर/टेस्ट</span></div>';

  function cats(elId, groups) {
    var html = '';
    Object.keys(window.SUBJECTS).forEach(function (s) {
      if (groups.indexOf(window.SUBJECTS[s].group) === -1) return;
      var ts = topic.filter(function (t) { return t.subject === s; });
      var qs = window.BANK.filter(function (q) { return q.subject === s; }).length;
      if (!ts.length) return;
      html += '<a class="cat-card" href="tests.html?subject=' + s + '"><h3>' + window.esc(window.SUBJECTS[s].label) + '</h3>' +
        '<p>' + ts.length + ' टेस्ट • ' + qs + ' प्रश्न</p></a>';
    });
    document.getElementById(elId).innerHTML = html;
  }
  cats('gk-cats', ['gk', 'ability']);
  cats('comp-cats', ['computer', 'pedagogy']);

  document.getElementById('mock-list').innerHTML = mocks.map(window.testCard).join('');

  var pyqHtml = '';
  if (pyqTests.length) {
    pyqHtml = '<div class="test-grid">' + pyqTests.map(window.testCard).join('') + '</div>';
  }
  pyqHtml += '<p style="margin-top:14px"><a class="btn ghost" href="pyq.html">सभी PYQ पेपर देखें →</a></p>';
  document.getElementById('pyq-highlight').innerHTML = pyqHtml;
})();
