/* Feature 3-8-9 (2026-12-17): har vikalp vyakhya, samay ka hisaab,
   syllabus kitna hua. Sab free, login nahi, data sirf isi device par. */
(function () {
  'use strict';
  var LETTERS = ['A', 'B', 'C', 'D'];
  function esc(s) { return window.esc ? window.esc(s) : String(s == null ? '' : s); }
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function fmtDur(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    if (m >= 60) return Math.floor(m / 60) + ' घंटा ' + (m % 60) + ' मिनट';
    return m ? m + ' मिनट ' + s + ' सेकंड' : s + ' सेकंड';
  }

  /* ---------- Feature 3: baaki vikalp galat kyun ---------- */
  function whyHtml(q, perm) {
    var why = window.OPTION_WHY && window.OPTION_WHY[q.id];
    if (!why || !Array.isArray(why) || why.length !== 4) return '';
    var rows = [];
    for (var di = 0; di < 4; di++) {
      var oi = perm ? perm[di] : di;
      if (oi === q.answer || !why[oi]) continue;
      rows.push('<div class="why-row"><b>' + LETTERS[di] + '</b><span>' + esc(why[oi]) + '</span></div>');
    }
    if (rows.length !== 3) return ''; /* aadha data nahi dikhayenge */
    return '<div class="why-wrap"><button type="button" class="btn ghost small why-btn" aria-expanded="false">बाकी विकल्प गलत क्यों?</button>' +
      '<div class="why-panel" hidden>' + rows.join('') + '</div></div>';
  }
  function bindWhy(root) {
    if (!root) return;
    Array.prototype.forEach.call(root.querySelectorAll('.why-btn'), function (b) {
      if (b.__whyBound) return; b.__whyBound = true;
      b.addEventListener('click', function () {
        var panel = b.parentNode.querySelector('.why-panel');
        var willOpen = panel.hidden;
        Array.prototype.forEach.call(root.querySelectorAll('.why-panel'), function (p) { p.hidden = true; });
        Array.prototype.forEach.call(root.querySelectorAll('.why-btn'), function (x) {
          x.setAttribute('aria-expanded', 'false'); x.textContent = 'बाकी विकल्प गलत क्यों?';
        });
        if (willOpen) {
          panel.hidden = false;
          b.setAttribute('aria-expanded', 'true');
          b.textContent = 'बंद करो';
        }
      });
    });
  }

  /* ---------- Feature 3 data lazy-load (speed 2026-12-20) ----------
     option-why 4 file = 8,299,298 byte; test shuru karne ke liye nahi,
     sirf solution me chahiye. Isliye test.html par static load nahi —
     result/solution par yahi load hota hai, phir runtime-cache se offline.
     Hissa-1 window.OPTION_WHY = {...} karta hai, 2-4 Object.assign —
     isliye pehle hissa-1, phir baaki (warna overwrite se data udega). */
  var whyPromise = null;
  function loadWhy() {
    if (window.OPTION_WHY && window.OPTION_WHY.__complete) return Promise.resolve(window.OPTION_WHY);
    if (whyPromise) return whyPromise;
    var root = window.SITE_ROOT || './';
    var ver = window.SITE_VER || 'v137';
    function one(src) {
      return new Promise(function (resolve, reject) {
        var sc = document.createElement('script');
        sc.src = root + src + '?' + ver;
        sc.onload = resolve;
        sc.onerror = function () { reject(new Error('load failed: ' + src)); };
        document.head.appendChild(sc);
      });
    }
    whyPromise = one('data/option-why.js').then(function () {
      return Promise.all([one('data/option-why-2.js'), one('data/option-why-3.js'), one('data/option-why-4.js')]);
    }).then(function () {
      window.OPTION_WHY = window.OPTION_WHY || {};
      window.OPTION_WHY.__complete = true;
      return window.OPTION_WHY;
    }).catch(function (e) { whyPromise = null; throw e; });
    return whyPromise;
  }

  /* ---------- Feature 8: samay ka hisaab ---------- */
  function timeAnalysis(test, questions, answers, qTimes, timeTaken, totalSec) {
    var bySubject = {}, list = [];
    questions.forEach(function (q, i) {
      var sec = Math.max(0, Math.round((qTimes && qTimes[i]) || 0));
      var d = bySubject[q.subject] || (bySubject[q.subject] = { sec: 0, total: 0, wrong: 0 });
      d.sec += sec; d.total++;
      var verdict = answers[i] === -1 ? 'छोड़ा' : (answers[i] === q.answer ? 'सही' : 'गलत');
      if (verdict === 'गलत') d.wrong++;
      list.push({ n: i + 1, sec: sec, subject: q.subject, verdict: verdict });
    });
    var subjects = Object.keys(bySubject).map(function (s) {
      return { subject: s, sec: bySubject[s].sec, total: bySubject[s].total, wrong: bySubject[s].wrong };
    }).sort(function (a, b) { return b.sec - a.sec; });
    var top = list.filter(function (x) { return x.sec > 0; })
      .sort(function (a, b) { return b.sec - a.sec; }).slice(0, 5);
    var advice = 'समय संतुलित रहा — ऐसे ही पहले आसान प्रश्न करके आगे बढ़ो।';
    if (subjects.length && timeTaken > 0) {
      var topSub = subjects[0];
      var share = topSub.sec / Math.max(1, timeTaken);
      var avg = timeTaken / Math.max(1, questions.length);
      var topAvg = topSub.sec / Math.max(1, topSub.total);
      if (share >= 0.4 && subjects.length > 1) {
        advice = window.subjectLabel(topSub.subject) + ' में सबसे ज़्यादा समय गया (' + fmtDur(topSub.sec) +
          ') — पहले आसान प्रश्न पूरे करो, कठिन पर अटको मत।';
      } else if (top.length && top[0].sec >= Math.max(120, avg * 3)) {
        advice = 'प्रश्न ' + top[0].n + ' पर ' + fmtDur(top[0].sec) + ' अटके रहे — एक प्रश्न पर ज़्यादा देर रुको तो उसे चिह्नित करके आगे बढ़ो।';
      } else if (topAvg > avg * 1.8 && topSub.total >= 3) {
        advice = window.subjectLabel(topSub.subject) + ' के प्रश्नों में औसत से ज़्यादा समय लग रहा है — इस विषय का टॉपिक टेस्ट अलग से अभ्यास करो।';
      }
    }
    return {
      testId: test.id, title: test.title, at: Date.now(),
      timeTaken: timeTaken, totalSec: totalSec, subjects: subjects, top: top, advice: advice
    };
  }
  function timeCardHtml(a) {
    if (!a) return '';
    var subRows = (a.subjects || []).filter(function (s) { return s.sec > 0; }).slice(0, 6).map(function (s) {
      var pct = a.timeTaken ? Math.min(100, Math.round(s.sec / a.timeTaken * 100)) : 0;
      return '<div class="time-row"><span>' + esc(window.subjectLabel(s.subject)) + ' (' + s.total + ' प्रश्न)</span>' +
        '<span class="bar time-bar"><i style="width:' + pct + '%"></i></span><b>' + fmtDur(s.sec) + '</b></div>';
    }).join('');
    var topRows = (a.top || []).map(function (x) {
      return '<li>प्रश्न ' + x.n + ' — ' + fmtDur(x.sec) + ', ' + esc(x.verdict) +
        ' <span class="sub">(' + esc(window.subjectLabel(x.subject)) + ')</span></li>';
    }).join('');
    return '<div class="panel time-card"><h3>⏱ समय का हिसाब</h3>' +
      '<p><b>' + fmtDur(a.timeTaken) + '</b> लगे, कुल समय <b>' + fmtDur(a.totalSec) + '</b> था।' +
      ' Pause और दूसरी tab का समय इसमें नहीं गिना गया है।</p>' +
      (subRows ? '<h4>विषय-वार समय — सबसे ज़्यादा समय कहाँ गया</h4>' + subRows : '') +
      (topRows ? '<h4>समय चोर — सबसे ज़्यादा समय वाले प्रश्न</h4><ol class="time-top">' + topRows + '</ol>' : '') +
      '<p class="time-advice">💡 ' + esc(a.advice) + '</p></div>';
  }
  function saveTimeAnalysis(a) { write('ssca_last_time_analysis_v1', a); }
  function lastTimeAnalysis() { return read('ssca_last_time_analysis_v1', null); }

  /* ---------- Feature 9: syllabus kitna hua ---------- */
  function doneQids() {
    var done = read('ssca_done_qids_v1', {});
    if (!done || typeof done !== 'object' || Array.isArray(done)) done = {};
    var seen = window.seenIds ? window.seenIds() : {};
    Object.keys(seen).forEach(function (id) { if (!done[id]) done[id] = seen[id]; });
    return done;
  }
  function markDone(questions) {
    var done = read('ssca_done_qids_v1', {});
    if (!done || typeof done !== 'object' || Array.isArray(done)) done = {};
    var now = Date.now();
    (questions || []).forEach(function (q) { if (q && q.id) done[q.id] = now; });
    write('ssca_done_qids_v1', done);
  }
  function syllabusData(exam) {
    var v = window.VACANCIES && window.VACANCIES[exam];
    if (!v) return null;
    var done = doneQids();
    var attempts = window.Store ? window.Store.attempts() : [];
    var attemptedTests = {};
    attempts.forEach(function (a) { attemptedTests[a.testId] = true; });
    var seenSubject = {}, topics = [];
    v.sections.forEach(function (sec) {
      (sec.subjects || []).forEach(function (s) {
        if (seenSubject[s]) return;
        seenSubject[s] = true;
        var tests = (window.TESTS || []).filter(function (t) {
          return t.type === 'topic' && t.subject === s && window.vacancyAllowsTest(exam, t);
        });
        var qset = {};
        tests.forEach(function (t) { t.qids.forEach(function (id) { qset[id] = true; }); });
        var totalQ = Object.keys(qset).length;
        var doneQ = Object.keys(qset).filter(function (id) { return done[id]; }).length;
        var doneTests = tests.filter(function (t) { return attemptedTests[t.id]; }).length;
        var next = tests.filter(function (t) { return !attemptedTests[t.id]; })[0] || tests[0] || null;
        topics.push({
          subject: s, section: sec.title, tests: tests.length, doneTests: doneTests,
          totalQ: totalQ, doneQ: doneQ,
          pct: totalQ ? Math.min(100, Math.round(doneQ / totalQ * 1000) / 10) : null,
          nextTestId: next ? next.id : null
        });
      });
    });
    var totalQ = topics.reduce(function (a, t) { return a + t.totalQ; }, 0);
    var doneQ = topics.reduce(function (a, t) { return a + t.doneQ; }, 0);
    return {
      exam: exam, label: v.label, topics: topics, totalQ: totalQ, doneQ: doneQ,
      pct: totalQ ? Math.min(100, Math.round(doneQ / totalQ * 1000) / 10) : 0
    };
  }
  function syllabusHtml(exam, compact) {
    var d = syllabusData(exam);
    if (!d) return '';
    var rows = d.topics.map(function (t) {
      var right, bar;
      if (!t.tests || !t.totalQ) {
        right = '<span class="sub">अभी शुरू नहीं — यह विषय मॉक/PYQ में आता है</span>';
        bar = '<span class="bar syl-bar"><i style="width:0%"></i></span>';
      } else {
        right = '<b>' + t.pct + '%</b> <span class="sub">(' + t.doneQ + '/' + t.totalQ + ' प्रश्न, ' +
          t.doneTests + '/' + t.tests + ' टेस्ट)</span>';
        bar = '<span class="bar syl-bar"><i style="width:' + t.pct + '%"></i></span>';
      }
      var inner = '<span class="syl-name"><b>' + esc(window.subjectLabel(t.subject)) + '</b>' +
        (compact ? '' : '<small>' + esc(t.section) + '</small>') + '</span>' + bar +
        '<span class="syl-pct">' + right + '</span>';
      return t.nextTestId
        ? '<a class="syl-row" href="test.html?id=' + encodeURIComponent(t.nextTestId) + '">' + inner + '</a>'
        : '<div class="syl-row">' + inner + '</div>';
    }).join('');
    return '<section class="panel syl-panel"><h3>📚 सिलेबस कितना हुआ — ' + esc(d.label) + '</h3>' +
      '<p class="syl-overall"><b>' + d.pct + '%</b> हो गया <span class="sub">(' + d.doneQ + '/' + d.totalQ +
      ' टॉपिक-टेस्ट प्रश्न किए — असली किए हुए प्रश्नों से गिना है, अंदाज़ नहीं)</span></p>' +
      '<div class="bar syl-main-bar"><i style="width:' + d.pct + '%"></i></div>' +
      '<p class="sub">जिस विषय का % कम है, उस पर दबाओ — सीधे उसका टॉपिक टेस्ट खुलेगा।</p>' +
      '<div class="syl-list">' + rows + '</div></section>';
  }
  function allSyllabusHtml() {
    var order = window.VACANCY_ORDER || [];
    var my = null;
    try { my = JSON.parse(localStorage.getItem('ssca_my_exam_v1') || 'null'); } catch (e) { my = localStorage.getItem('ssca_my_exam_v1'); }
    if (my && order.indexOf(my) !== -1) {
      order = [my].concat(order.filter(function (e) { return e !== my; }));
    }
    return '<h2 class="sec">सिलेबस कितना हुआ — पाँचों भर्तियाँ</h2>' +
      order.map(function (e) { return syllabusHtml(e, true); }).join('');
  }

  window.F389 = {
    whyHtml: whyHtml, bindWhy: bindWhy, loadWhy: loadWhy,
    timeAnalysis: timeAnalysis, timeCardHtml: timeCardHtml,
    saveTimeAnalysis: saveTimeAnalysis, lastTimeAnalysis: lastTimeAnalysis,
    markDone: markDone, syllabusData: syllabusData,
    syllabusHtml: syllabusHtml, allSyllabusHtml: allSyllabusHtml, fmtDur: fmtDur
  };
})();
