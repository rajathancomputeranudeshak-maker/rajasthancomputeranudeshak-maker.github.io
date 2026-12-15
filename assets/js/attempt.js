(function () {
  'use strict';
  var app = document.getElementById('app');
  function init() {
  var id = new URLSearchParams(location.search).get('id') || '';
  var test = null;

  if (id.indexOf('coach-') === 0) {
    try { test = JSON.parse(sessionStorage.getItem('ssca_dynamic_test') || 'null'); } catch (e) { test = null; }
    if (test && test.id !== id) test = null;
  } else if (id === 'wrong-retry') {
    var wrong = window.Store.wrongIds().filter(function (qid) { return window.BANK_BY_ID[qid]; });
    if (wrong.length) {
      test = { id: 'wrong-retry', title: 'गलत प्रश्नों का पुनः अभ्यास', type: 'topic', exam: 'both',
        subject: null, paper: 'Wrong Notebook', qids: wrong.slice(0, 50),
        marks: Math.min(wrong.length, 50), minutes: Math.min(wrong.length, 50), negative: 0, perQ: 1 };
    }
  } else {
    test = (window.TESTS || []).filter(function (t) { return t.id === id; })[0] || null;
  }

  if (!test) {
    app.innerHTML = '<div class="empty"><h2>टेस्ट नहीं मिला</h2><p>यह टेस्ट उपलब्ध नहीं है या गलत प्रश्नों की सूची खाली है।</p>' +
      '<p><a class="btn" href="tests.html">टेस्ट सीरीज़ देखें</a></p></div>';
    return;
  }

  var questions = test.qids.map(function (qid) { return window.BANK_BY_ID[qid]; }).filter(Boolean);
  var answers = questions.map(function () { return -1; });
  var marked = questions.map(function () { return false; });
  var cur = 0, startedAt = null, timerInt = null, remain = test.minutes * 60, finished = false;
  var LETTERS = ['A', 'B', 'C', 'D'];
  var qlang = (window.Prefs && window.Prefs.get().qlang === 'en') ? 'en' : 'hi';
  function qView(q) {
    if (qlang !== 'en') return { q: q.q, options: q.options, en: false, missing: false };
    var en = window.enFor ? window.enFor(q) : null;
    if (en) return { q: en.q, options: en.options, en: true, missing: false };
    return { q: q.q, options: q.options, en: false, missing: true };
  }
  function langBtnHtml() {
    var covered = questions.filter(function (q) { return window.hasEnglish && window.hasEnglish(q); }).length;
    return '<button type="button" class="btn ghost small" id="qlang-btn">' +
      (qlang === 'en' ? 'हिंदी में देखें' : 'English में देखें') + '</button>' +
      '<span class="sub" style="font-size:13px">English उपलब्ध: ' + covered + '/' + questions.length +
      ' प्रश्न (PYQ + करेंट अफेयर्स); बाकी हिंदी में दिखेंगे</span>';
  }
  function bindLangBtn(rerender) {
    var b = document.getElementById('qlang-btn');
    if (!b) return;
    b.addEventListener('click', function () {
      var next = qlang === 'en' ? 'hi' : 'en';
      var apply = function () {
        qlang = next;
        if (window.Prefs) window.Prefs.set({ qlang: qlang });
        rerender();
      };
      if (next === 'en' && window.loadEnglish) window.loadEnglish().then(apply).catch(apply);
      else apply();
    });
  }

  function negText() {
    return test.negative > 0
      ? 'प्रत्येक गलत उत्तर पर ' + (Math.round(test.negative * 100) / 100) + ' अंक कटेंगे'
      : 'गलत उत्तर पर अंक नहीं कटेंगे';
  }

  function showIntro() {
    var best = window.Store.bestFor(test.id);
    var past = window.Store.attemptsFor(test.id);
    app.innerHTML =
      '<div class="panel" style="max-width:760px;margin:0 auto">' +
      '<div class="tags"><span class="tag ' + test.type + '">' + window.TYPE_LABEL[test.type] + '</span>' +
      '<span class="tag">' + (window.EXAM_LABEL[test.exam] || test.exam || '') + '</span>' +
      (test.paper ? '<span class="tag topic">' + window.esc(test.paper) + '</span>' : '') + '</div>' +
      '<h2 style="margin:12px 0 6px">' + window.esc(test.title) + '</h2>' +
      (test.note ? '<p class="sub">' + window.esc(test.note) + '</p>' : '') +
      '<ul class="pattern">' +
      '<li><span>प्रश्न</span><b>' + questions.length + '</b></li>' +
      '<li><span>कुल अंक</span><b>' + test.marks + '</b></li>' +
      '<li><span>समय</span><b>' + test.minutes + ' मिनट</b></li>' +
      '<li><span>नेगेटिव मार्किंग</span><b>' + negText() + '</b></li>' +
      (best ? '<li><span>आपका सर्वश्रेष्ठ स्कोर</span><b>' + best.score + '/' + best.maxScore + ' (' + best.percent + '%)</b></li>' : '') +
      '</ul>' +
      '<p>निर्देश: हर प्रश्न के 4 विकल्प हैं। प्रश्न पैलेट से किसी भी प्रश्न पर जा सकते हैं, संदेह वाले प्रश्न को “Review के लिए चिह्नित” कर सकते हैं। समय समाप्त होते ही टेस्ट अपने आप जमा हो जाएगा। अंत में हर प्रश्न का सही उत्तर और हिंदी व्याख्या मिलेगी।</p>' +
      '<div class="btn-row" style="align-items:center;margin-bottom:12px">' + langBtnHtml() + '</div>' +
      '<div class="btn-row"><button class="btn saffron" id="start-btn" type="button">टेस्ट शुरू करें</button>' +
      '<a class="btn ghost" href="tests.html">वापस टेस्ट सूची</a></div>' +
      (past.length ? '<h3 style="margin-top:24px">पिछले प्रयास</h3><table class="analysis"><tr><th>तारीख़</th><th>स्कोर</th><th>सटीकता</th></tr>' +
        past.slice().reverse().map(function (a) {
          return '<tr><td>' + new Date(a.at).toLocaleString('hi-IN') + '</td><td>' + a.score + '/' + a.maxScore + '</td><td>' + a.accuracy + '%</td></tr>';
        }).join('') + '</table>' : '') +
      '</div>';
    document.getElementById('start-btn').addEventListener('click', start);
    bindLangBtn(showIntro);
  }

  function start2() {
    var row = app.querySelector('.btn-row');
    if (row) row.innerHTML = langBtnHtml();
    bindLangBtn(function () { start2(); });
    renderQ(); renderPalette();
  }
  function start() {
    startedAt = Date.now();
    document.getElementById('attempt-head').hidden = false;
    document.getElementById('attempt-title').textContent = test.title;
    app.innerHTML =
      '<div class="btn-row" style="align-items:center;margin-bottom:12px">' + langBtnHtml() + '</div>' +
      '<div class="attempt-grid"><div id="q-area"></div>' +
      '<aside class="palette-card"><b>प्रश्न पैलेट</b><div class="palette" id="palette"></div>' +
      '<div class="legend">' +
      '<span><i style="background:#178a4c"></i>उत्तर दिया</span>' +
      '<span><i style="background:#b7791f"></i>Review के लिए चिह्नित</span>' +
      '<span><i></i>उत्तर नहीं दिया</span></div>' +
      '<p id="pal-summary" style="font-size:14px;color:var(--muted)"></p>' +
      '<button class="btn saffron" id="submit-side" type="button" style="width:100%">टेस्ट जमा करें</button></aside></div>';
    document.getElementById('submit-side').addEventListener('click', askSubmit);
    bindLangBtn(function () { start2(); });
    renderQ(); renderPalette(); tick();
    timerInt = setInterval(tick, 1000);
    window.scrollTo(0, 0);
  }

  function tick() {
    remain = test.minutes * 60 - Math.floor((Date.now() - startedAt) / 1000);
    var el = document.getElementById('timer');
    el.textContent = window.fmtTime(remain);
    el.classList.toggle('low', remain <= 300);
    if (remain <= 0 && !finished) finish(true);
  }

  function renderQ() {
    var q = questions[cur];
    var v = qView(q);
    document.getElementById('q-area').innerHTML =
      '<div class="qcard"><div class="qnum">प्रश्न ' + (cur + 1) + ' / ' + questions.length +
      ' • ' + window.esc(window.subjectLabel(q.subject)) +
      (q.source && q.source !== 'practice' ? ' • <span class="tag pyq">' + window.esc(q.source) + '</span>' : '') + '</div>' +
      '<p class="qtext">' + window.esc(v.q) + '</p>' + (v.missing ? '<p class="sub">English अनुवाद उपलब्ध नहीं — प्रश्न हिंदी में है।</p>' : '') + (window.renderFigure ? window.renderFigure(q) : '') +
      '<div class="opts">' + v.options.map(function (o, i) {
        return '<button type="button" class="opt' + (answers[cur] === i ? ' sel' : '') + '" data-i="' + i + '">' +
          '<span class="letter">' + LETTERS[i] + '</span><span>' + window.esc(o) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="qnav">' +
      '<button class="btn ghost small" id="prev-btn" type="button"' + (cur === 0 ? ' disabled' : '') + '>← पिछला</button>' +
      '<button class="btn ghost small" id="clear-btn" type="button">उत्तर साफ़ करें</button>' +
      '<button class="btn ghost small" id="mark-btn" type="button">' + (marked[cur] ? 'चिह्न हटाएँ' : 'Review के लिए चिह्नित करें') + '</button>' +
      '<span style="flex:1"></span>' +
      (cur < questions.length - 1
        ? '<button class="btn small" id="next-btn" type="button">अगला →</button>'
        : '<button class="btn saffron small" id="finish-btn" type="button">टेस्ट जमा करें</button>') +
      '</div></div>';

    Array.prototype.forEach.call(document.querySelectorAll('.opt'), function (b) {
      b.addEventListener('click', function () {
        answers[cur] = parseInt(b.getAttribute('data-i'), 10);
        renderQ(); renderPalette();
      });
    });
    var prev = document.getElementById('prev-btn');
    if (prev) prev.addEventListener('click', function () { if (cur > 0) { cur--; renderQ(); renderPalette(); } });
    var next = document.getElementById('next-btn');
    if (next) next.addEventListener('click', function () { if (cur < questions.length - 1) { cur++; renderQ(); renderPalette(); } });
    var fin = document.getElementById('finish-btn');
    if (fin) fin.addEventListener('click', askSubmit);
    document.getElementById('clear-btn').addEventListener('click', function () { answers[cur] = -1; renderQ(); renderPalette(); });
    document.getElementById('mark-btn').addEventListener('click', function () { marked[cur] = !marked[cur]; renderQ(); renderPalette(); });
  }

  function renderPalette() {
    var pal = document.getElementById('palette');
    if (!pal) return;
    pal.innerHTML = questions.map(function (_, i) {
      var cls = 'pal' + (answers[i] >= 0 ? ' answered' : '') + (marked[i] ? ' marked' : '') + (i === cur ? ' current' : '');
      return '<button type="button" class="' + cls + '" data-i="' + i + '">' + (i + 1) + '</button>';
    }).join('');
    Array.prototype.forEach.call(pal.children, function (b) {
      b.addEventListener('click', function () { cur = parseInt(b.getAttribute('data-i'), 10); renderQ(); renderPalette(); });
    });
    var done = answers.filter(function (a) { return a >= 0; }).length;
    document.getElementById('pal-summary').textContent = 'उत्तर दिए: ' + done + ' • बाकी: ' + (questions.length - done);
  }

  function askSubmit() {
    var done = answers.filter(function (a) { return a >= 0; }).length;
    document.getElementById('confirm-text').textContent =
      'आपने ' + questions.length + ' में से ' + done + ' प्रश्नों के उत्तर दिए हैं। जमा करने के बाद उत्तर बदले नहीं जा सकेंगे।';
    document.getElementById('confirm-bg').classList.add('show');
  }
  document.getElementById('confirm-no').addEventListener('click', function () {
    document.getElementById('confirm-bg').classList.remove('show');
  });
  document.getElementById('confirm-yes').addEventListener('click', function () {
    document.getElementById('confirm-bg').classList.remove('show');
    finish(false);
  });
  document.getElementById('submit-top').addEventListener('click', askSubmit);

  document.addEventListener('keydown', function (e) {
    if (!startedAt || finished) return;
    if (e.key >= '1' && e.key <= '4') { answers[cur] = parseInt(e.key, 10) - 1; renderQ(); renderPalette(); }
    if (e.key === 'ArrowRight' && cur < questions.length - 1) { cur++; renderQ(); renderPalette(); }
    if (e.key === 'ArrowLeft' && cur > 0) { cur--; renderQ(); renderPalette(); }
  });

  function finish(auto) {
    if (finished) return;
    finished = true;
    clearInterval(timerInt);
    document.getElementById('attempt-head').hidden = true;
    var timeTaken = Math.min(test.minutes * 60, Math.floor((Date.now() - startedAt) / 1000));
    var correct = 0, wrong = 0, skipped = 0, wrongIds = [], rightIds = [], skippedIds = [];
    var bySubject = {};
    questions.forEach(function (q, i) {
      var s = bySubject[q.subject] || (bySubject[q.subject] = { total: 0, correct: 0, wrong: 0, skipped: 0 });
      s.total++;
      if (answers[i] === -1) { skipped++; s.skipped++; skippedIds.push(q.id); }
      else if (answers[i] === q.answer) { correct++; s.correct++; rightIds.push(q.id); }
      else { wrong++; s.wrong++; wrongIds.push(q.id); }
    });
    var perQ = test.perQ || (test.marks / questions.length);
    var score = Math.round((correct * perQ - wrong * test.negative) * 100) / 100;
    var percent = Math.round((score / test.marks) * 1000) / 10;
    var attempted = correct + wrong;
    var accuracy = attempted ? Math.round((correct / attempted) * 1000) / 10 : 0;

    if (test.id !== 'wrong-retry') {
      window.Store.addAttempt({
        testId: test.id, title: test.title, at: Date.now(), score: score, maxScore: test.marks,
        percent: percent, correct: correct, wrong: wrong, skipped: skipped,
        accuracy: accuracy, timeTaken: timeTaken, bySubject: bySubject
      });
    }
    if (window.Coach) {
      window.Coach.recordResult(test, questions, answers);
    } else {
      window.Store.addWrong(wrongIds);
      window.Store.removeWrong(rightIds);
    }
    if (window.Store.addSkipped) {
      window.Store.addSkipped(skippedIds);
      window.Store.removeSkipped(rightIds.concat(wrongIds));
    }

    var rows = Object.keys(bySubject).sort(function (a, b) {
      return (bySubject[a].correct / bySubject[a].total) - (bySubject[b].correct / bySubject[b].total);
    }).map(function (s) {
      var d = bySubject[s], pct = Math.round((d.correct / d.total) * 100);
      return '<tr><td>' + window.esc(window.subjectLabel(s)) + '</td><td>' + d.correct + '/' + d.total +
        '</td><td>' + d.wrong + '</td><td>' + d.skipped + '</td>' +
        '<td><div class="bar"><i style="width:' + pct + '%"></i></div></td><td>' + pct + '%</td></tr>';
    }).join('');

    function solutionsHtml() { return questions.map(function (q, i) {
      var verdict = answers[i] === -1 ? '<span class="verdict skip">छोड़ा गया</span>'
        : answers[i] === q.answer ? '<span class="verdict ok">सही</span>' : '<span class="verdict no">गलत</span>';
      var v = qView(q);
      return '<div class="sol"><div class="qnum">प्रश्न ' + (i + 1) + ' • ' + window.esc(window.subjectLabel(q.subject)) + ' ' + verdict +
        (q.source && q.source !== 'practice' ? ' <span class="tag pyq">' + window.esc(q.source) + '</span>' : '') + '</div>' +
        '<p class="qtext" style="font-size:16.5px">' + window.esc(v.q) + '</p>' + (v.missing ? '<p class="sub">English अनुवाद उपलब्ध नहीं — प्रश्न हिंदी में है।</p>' : '') + (window.renderFigure ? window.renderFigure(q) : '') +
        '<div class="opts">' + v.options.map(function (o, oi) {
          var cls = 'opt' + (oi === q.answer ? ' correct' : (oi === answers[i] ? ' wrong' : ''));
          return '<div class="' + cls + '"><span class="letter">' + LETTERS[oi] + '</span><span>' + window.esc(o) + '</span></div>';
        }).join('') + '</div>' +
        '<div class="expl"><b>व्याख्या:</b> ' + window.esc(q.explanation) + '</div>' +
        (q.source && q.source !== 'practice'
          ? '<button type="button" class="btn small bridge-btn" data-bridge="' + window.esc(q.id) + '">इसी concept पर 5 hard practice सवाल हल करो →</button>'
          : '') + '</div>';
    }).join(''); }


    var negHtml = '';
    if (window.Coach && window.Coach.negativeAnalysis) {
      var na = window.Coach.negativeAnalysis(questions, answers, perQ, test.negative || 0);
      var lossRows = Object.keys(na.bySubject).filter(function (s) { return na.bySubject[s].wrong > 0; })
        .sort(function (a, b) { return na.bySubject[b].loss - na.bySubject[a].loss; })
        .map(function (s) {
          return '<tr><td>' + window.esc(window.subjectLabel(s)) + '</td><td>' + na.bySubject[s].wrong +
            '</td><td>−' + na.bySubject[s].loss + '</td></tr>';
        }).join('');
      var examLabel = (window.EXAM_LABEL && window.EXAM_LABEL[test.exam]) || test.exam || 'इस भर्ती';
      var verdictText = na.tukkaVerdict === 'no-negative'
        ? 'इस टेस्ट में नेगेटिव मार्किंग नहीं है, इसलिए गलत सवालों से अंक नहीं कटे। फिर भी सटीकता ' + na.accuracy + '% है — ' + (test.exam === 'suchna' ? 'सटीकता बढ़ाने से स्कोर और पक्का होगा।' : 'असली ' + examLabel + ' पेपर में यही आदत महंगी पड़ेगी।')
        : na.tukkaVerdict === 'clean'
          ? 'एक भी गलत उत्तर नहीं — नेगेटिव मार्किंग से शून्य नुकसान। यही exam temperament चाहिए।'
          : na.tukkaVerdict === 'controlled'
            ? 'तुक्के काबू में हैं, लेकिन ' + na.wrong + ' गलत सवालों ने ' + na.marksLost + ' अंक खाए। संदेह वाले सवाल छोड़ना सीखें तो स्कोर और बढ़ेगा।'
            : 'तुक्के महंगे पड़े: प्रयास किए सवालों में ' + na.wrongShareOfAttempted + '% गलत हुए। अगर ये ' + na.wrong + ' सवाल छोड़ देते, तो स्कोर ' + na.scoreIfSkippedWrong + ' होता — यानी ' + na.gainIfSkipped + ' अंक ज़्यादा। नियम: 50% से कम पक्का हो तो ' + examLabel + ' में सवाल छोड़ें।';
      negHtml = '<div class="panel neg-panel' + (na.wrong === 0 ? ' clean' : '') + '" style="margin-bottom:20px">' +
        '<h3>Smart Negative Marking Analyzer</h3>' +
        '<div class="neg-grid">' +
        '<div class="stat"><b>−' + na.marksLost + '</b><span>गलत सवालों से कटे अंक</span></div>' +
        '<div class="stat"><b>' + na.scoreIfSkippedWrong + '</b><span>गलत सवाल छोड़ देते तो स्कोर</span></div>' +
        '<div class="stat"><b>' + na.wrong + ' गलत / ' + na.skipped + ' छोड़े</b><span>तुक्का बनाम संयम</span></div>' +
        '<div class="stat"><b>' + na.accuracy + '%</b><span>प्रयास किए सवालों की सटीकता</span></div>' +
        '</div><p>' + verdictText + '</p>' +
        (lossRows ? '<table class="analysis"><tr><th>विषय</th><th>गलत</th><th>कटे अंक</th></tr>' + lossRows + '</table>' : '') +
        '</div>';
    }

    app.innerHTML =
      '<div class="score-hero"><div>' + (auto ? 'समय समाप्त — टेस्ट जमा हो गया' : 'टेस्ट पूर्ण') + '</div>' +
      '<div class="big">' + score + ' / ' + test.marks + '</div>' +
      '<div>' + window.esc(test.title) + ' • ' + percent + '%</div></div>' +
      '<div class="stat-grid">' +
      '<div class="stat"><b>' + correct + '</b><span>सही उत्तर</span></div>' +
      '<div class="stat"><b>' + wrong + '</b><span>गलत उत्तर</span></div>' +
      '<div class="stat"><b>' + skipped + '</b><span>छोड़े गए</span></div>' +
      '<div class="stat"><b>' + accuracy + '%</b><span>सटीकता (Accuracy)</span></div>' +
      '<div class="stat"><b>' + window.fmtTime(timeTaken) + '</b><span>लिया गया समय</span></div>' +
      '</div>' +
      '<div class="btn-row" style="margin-bottom:20px">' +
      (wrongIds.length ? '<a class="btn saffron" href="test.html?id=wrong-retry">गलत प्रश्न फिर से अभ्यास करें (' + wrongIds.length + ')</a>' : '') +
      '<a class="btn" href="test.html?id=' + encodeURIComponent(test.id) + '">यह टेस्ट फिर दें</a>' +
      '<a class="btn ghost" href="tests.html">और टेस्ट देखें</a>' +
      '<a class="btn ghost" href="progress.html">मेरी प्रगति</a>' +
      '<a class="btn ghost" href="coach.html">चयन कोच</a>' +
      '<a class="btn ghost" href="progress.html#notebook">गलती रजिस्टर</a></div>' + negHtml +
      '<h2 class="sec">विषय-वार विश्लेषण</h2><p class="sub">सबसे कमज़ोर विषय सबसे ऊपर है — पहले उसी का टॉपिक टेस्ट दें।</p>' +
      '<table class="analysis"><tr><th>विषय</th><th>सही</th><th>गलत</th><th>छोड़े</th><th></th><th>%</th></tr>' + rows + '</table>' +
      '<h2 class="sec">सभी प्रश्नों के हल</h2><div class="btn-row" style="align-items:center;margin-bottom:12px">' + langBtnHtml() + '</div><div id="solutions-wrap">' + solutionsHtml() + '</div>';
    function bindBridge() {
      Array.prototype.forEach.call(app.querySelectorAll('[data-bridge]'), function (b) {
        b.addEventListener('click', function () {
          var pyq = window.BANK_BY_ID[b.getAttribute('data-bridge')];
          if (!pyq || !window.Coach) return;
          b.disabled = true; b.textContent = 'लोड हो रहा है…';
          window.loadBank().then(function () {
            var qs = window.Coach.bridgeQuestions(window.BANK, pyq, 5);
            if (!qs.length) { b.disabled = false; return; }
            window.launchCoachTest('bridge', 'PYQ Concept Drill — ' + window.subjectLabel(pyq.subject),
              qs, 5, 0.3333, 'PYQ के concept पर 5 hard practice सवाल (ये PYQ नहीं, अभ्यास प्रश्न हैं)। नेगेटिव मार्किंग −1/3।');
          }).catch(function () { b.disabled = false; });
        });
      });
    }
    bindBridge();
    function solLangToggle() {
      var wrap = document.getElementById('solutions-wrap');
      var row = wrap ? wrap.previousElementSibling : null;
      if (row) row.innerHTML = langBtnHtml();
      if (wrap) wrap.innerHTML = solutionsHtml();
      bindBridge();
      bindLangBtn(solLangToggle);
    }
    bindLangBtn(solLangToggle);
    window.scrollTo(0, 0);
  }

  showIntro();
  }
  function neededQids() {
    var id = new URLSearchParams(location.search).get('id') || '';
    if (id.indexOf('coach-') === 0) {
      try { var t = JSON.parse(sessionStorage.getItem('ssca_dynamic_test') || 'null'); return t ? t.qids : null; }
      catch (e) { return null; }
    }
    if (id === 'wrong-retry') return window.Store.wrongIds().slice(0, 50);
    var test = (window.TESTS || []).filter(function (x) { return x.id === id; })[0];
    return test ? test.qids : null;
  }
  var qids = neededQids();
  var missing = qids && qids.some(function (qid) { return !window.BANK_BY_ID[qid]; });
  if (qids && missing && window.loadForQids) {
    app.innerHTML = '<div class="empty"><h2>प्रश्न लोड हो रहे हैं…</h2><p>धीमे नेटवर्क पर कुछ सेकंड लग सकते हैं। पहली बार के बाद टेस्ट offline भी चलेगा।</p></div>';
    var boot = function () { init(); };
    var prep = window.loadForQids(qids);
    if (window.Prefs && window.Prefs.get().qlang === 'en' && window.loadEnglish) {
      prep = prep.then(function () { return window.loadEnglish().catch(function () {}); });
    }
    prep.then(boot).catch(function () {
      app.innerHTML = '<div class="empty"><h2>प्रश्न लोड नहीं हुए</h2><p>इंटरनेट जाँचकर पेज फिर खोलें।</p></div>';
    });
  } else {
    init();
  }
})();
