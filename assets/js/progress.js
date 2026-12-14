(function () {
  'use strict';
  var app = document.getElementById('progress-app');
  var attempts = window.Store.attempts();
  var wrong = window.Store.wrongIds().filter(function (id) { return window.BANK_BY_ID[id]; });

  if (!attempts.length && !wrong.length) {
    app.innerHTML = '<div class="empty"><h3>अभी कोई टेस्ट नहीं दिया है</h3>' +
      '<p>पहला टॉपिक टेस्ट दें — स्कोर, कमज़ोर विषय और गलत प्रश्न यहाँ दिखने लगेंगे।</p>' +
      '<p><a class="btn" href="tests.html">टेस्ट शुरू करें</a></p></div>';
    return;
  }

  var avg = attempts.length ? Math.round(attempts.reduce(function (a, x) { return a + x.percent; }, 0) / attempts.length * 10) / 10 : 0;
  var best = attempts.reduce(function (a, x) { return Math.max(a, x.percent); }, 0);
  var testsDone = {};
  attempts.forEach(function (a) { testsDone[a.testId] = true; });

  var agg = {};
  attempts.forEach(function (a) {
    Object.keys(a.bySubject || {}).forEach(function (s) {
      var d = agg[s] || (agg[s] = { total: 0, correct: 0 });
      d.total += a.bySubject[s].total; d.correct += a.bySubject[s].correct;
    });
  });
  var weakRows = Object.keys(agg).sort(function (a, b) {
    return (agg[a].correct / agg[a].total) - (agg[b].correct / agg[b].total);
  }).map(function (s) {
    var pct = Math.round((agg[s].correct / agg[s].total) * 100);
    return '<tr><td>' + window.esc(window.subjectLabel(s)) + '</td><td>' + agg[s].correct + '/' + agg[s].total + '</td>' +
      '<td><div class="bar"><i style="width:' + pct + '%"></i></div></td><td>' + pct + '%</td>' +
      '<td><a href="tests.html?subject=' + s + '">टेस्ट दें</a></td></tr>';
  }).join('');

  var history = attempts.slice().reverse().slice(0, 30).map(function (a) {
    return '<tr><td>' + new Date(a.at).toLocaleDateString('hi-IN') + '</td><td>' + window.esc(a.title) + '</td>' +
      '<td>' + a.score + '/' + a.maxScore + '</td><td>' + a.percent + '%</td><td>' + a.accuracy + '%</td></tr>';
  }).join('');

  app.innerHTML =
    '<div class="stat-grid">' +
    '<div class="stat"><b>' + attempts.length + '</b><span>कुल प्रयास</span></div>' +
    '<div class="stat"><b>' + Object.keys(testsDone).length + '</b><span>अलग टेस्ट दिए</span></div>' +
    '<div class="stat"><b>' + avg + '%</b><span>औसत स्कोर</span></div>' +
    '<div class="stat"><b>' + best + '%</b><span>सर्वश्रेष्ठ स्कोर</span></div>' +
    '<div class="stat"><b>' + wrong.length + '</b><span>गलत प्रश्न नोटबुक में</span></div></div>' +
    (wrong.length
      ? '<div class="panel" style="margin-bottom:18px"><h3>गलत प्रश्न नोटबुक</h3>' +
        '<p>ये प्रश्न आपके पिछले टेस्टों में गलत हुए थे। सही करते ही सूची से हट जाएँगे।</p>' +
        '<div class="btn-row"><a class="btn saffron" href="test.html?id=wrong-retry">गलत प्रश्नों का अभ्यास करें (' + wrong.length + ')</a>' +
        '<button class="btn ghost" id="clear-wrong" type="button">नोटबुक साफ़ करें</button></div></div>'
      : '') +
    (weakRows ? '<h2 class="sec">विषय-वार प्रदर्शन</h2><p class="sub">सबसे कमज़ोर विषय सबसे ऊपर।</p>' +
      '<table class="analysis"><tr><th>विषय</th><th>सही</th><th></th><th>%</th><th></th></tr>' + weakRows + '</table>' : '') +
    (history ? '<h2 class="sec">हाल के प्रयास</h2>' +
      '<table class="analysis"><tr><th>तारीख़</th><th>टेस्ट</th><th>स्कोर</th><th>%</th><th>सटीकता</th></tr>' + history + '</table>' : '');

  var clearBtn = document.getElementById('clear-wrong');
  if (clearBtn) clearBtn.addEventListener('click', function () {
    if (confirm('गलत प्रश्नों की नोटबुक साफ़ कर दें?')) { window.Store.clearWrong(); location.reload(); }
  });
})();
