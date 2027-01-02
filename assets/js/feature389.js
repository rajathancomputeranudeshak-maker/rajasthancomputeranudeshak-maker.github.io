/* Feature 3-8-9 (2026-12-17): har vikalp vyakhya, samay ka hisaab,
   syllabus kitna hua. Sab free, login nahi, data sirf isi device par. */
(function () {
  'use strict';
  var LETTERS = ['A', 'B', 'C', 'D'];
  function esc(s) { return window.esc ? window.esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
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
    /* v225: test pack se khula hai to usi test ki option-why pack me
       aa chuki hai — solution par 10 MB ki 8 filein nahi aayengi */
    if (window.__PACK_WHY_READY__) return Promise.resolve(window.OPTION_WHY || {});
    if (whyPromise) return whyPromise;
    var root = window.SITE_ROOT || './';
    var ver = window.DATA_VER || 'd224'; /* DATA_VER: har release par why cache dobara download na ho */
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
      return Promise.all([one('data/option-why-b.js'), one('data/option-why-2.js'), one('data/option-why-2b.js'), one('data/option-why-3.js'), one('data/option-why-3b.js'), one('data/option-why-4.js'), one('data/option-why-4b.js')])
        .then(function () { return one('data/option-why-5.js'); }) /* v362 patch */
        .then(function () { return one('data/option-why-6.js'); }) /* v368 patch */
        .then(function () { return one('data/option-why-7.js'); }) /* v378 patch */
        .then(function () { return one('data/option-why-8.js'); }); /* v379 patch sabse aakhir me */
    }).then(function () {
      window.OPTION_WHY = window.OPTION_WHY || {};
      Object.assign(window.OPTION_WHY, window.WHY_FIX || {}); /* v380 pakke sudhaar sabse upar */
      window.OPTION_WHY.__complete = true;
      return window.OPTION_WHY;
    }).catch(function (e) { whyPromise = null; throw e; });
    return whyPromise;
  }

  /* ---------- Feature 8: samay ka hisaab ----------
     Reconcile niyam: kul samay (timeTaken) = prashnon par laga samay
     (qTimes ka jod) + prashnon se bahar ka samay (doosri tab / strict
     break — timer chalta raha par koi prashn khula nahi tha). Bahar wala
     samay chhupaya nahi jata; alag row me dikhta hai taaki vishay-bar ka
     jod kul samay se mel khaye. Non-strict Pause timer rok deta hai, isliye
     woh kul samay me hai hi nahi. */
  function timeAnalysis(test, questions, answers, qTimes, timeTaken, totalSec) {
    var bySubject = {}, list = [], qSum = 0;
    questions.forEach(function (q, i) {
      var sec = Math.max(0, (qTimes && qTimes[i]) || 0);
      qSum += sec;
      var d = bySubject[q.subject] || (bySubject[q.subject] = { sec: 0, total: 0, wrong: 0 });
      d.sec += sec; d.total++;
      var verdict = answers[i] === -1 ? 'छोड़ा' : (answers[i] === q.answer ? 'सही' : 'गलत');
      if (verdict === 'गलत') d.wrong++;
      list.push({ n: i + 1, sec: sec, subject: q.subject, verdict: verdict });
    });
    var taken = Math.max(0, Math.round(timeTaken || 0));
    /* Rounding se qSum kul se 1-2 sec upar ja sakta hai — tab bahar=0 */
    if (qSum > taken && qSum > 0) { var scale = taken / qSum; Object.keys(bySubject).forEach(function(s){ bySubject[s].sec *= scale; }); list.forEach(function(x){ x.sec *= scale; }); qSum = taken; } qSum = Math.round(qSum); Object.keys(bySubject).forEach(function(s){ bySubject[s].sec = Math.round(bySubject[s].sec); }); list.forEach(function(x){ x.sec = Math.round(x.sec); }); var otherSec = Math.max(0, taken - qSum);
    var subjects = Object.keys(bySubject).map(function (s) {
      return { subject: s, sec: bySubject[s].sec, total: bySubject[s].total, wrong: bySubject[s].wrong };
    }).sort(function (a, b) { return b.sec - a.sec; });
    var top = list.filter(function (x) { return x.sec > 0; })
      .sort(function (a, b) { return b.sec - a.sec; }).slice(0, 5);
    var advice = 'समय संतुलित रहा — ऐसे ही पहले आसान प्रश्न करके आगे बढ़ो।';
    if (otherSec >= 60 && taken > 0 && otherSec / taken >= 0.15) {
      advice = 'कुल समय का ' + fmtDur(otherSec) + ' प्रश्नों से बाहर गया (दूसरी tab / strict break) — ' +
        'असली परीक्षा में यह समय वापस नहीं मिलता, break छोटा रखो।';
    } else if (subjects.length && qSum > 0) {
      var topSub = subjects[0];
      var share = topSub.sec / Math.max(1, qSum);
      var avg = qSum / Math.max(1, questions.length);
      var topAvg = topSub.sec / Math.max(1, topSub.total);
      if (share >= 0.4 && subjects.length > 1) {
        advice = window.subjectLabel(topSub.subject) + ' में सबसे ज़्यादा समय गया (' + fmtDur(topSub.sec) +
          ') — पहले आसान प्रश्न पूरे करो, कठिन पर अटको मत।';
      } else if (top.length && top[0].sec >= Math.max(120, avg * 3)) {
        advice = 'प्रश्न ' + top[0].n + ' पर ' + fmtDur(top[0].sec) + ' अटके रहे — एक प्रश्न पर ज़्यादा देर रुको तो उसे चिह्नित करके आगे बढ़ो।';
      } else if (topAvg > avg * 1.8 && topSub.total >= 3) {
        advice = window.subjectLabel(topSub.subject) + ' के प्रश्नों में औसत से ज़्यादा समय लग रहा है — इस विषय का topic test अलग से अभ्यास करो।';
      }
    }
    return {
      testId: test.id, title: test.title, at: Date.now(),
      timeTaken: taken, totalSec: totalSec, qTimeSum: qSum, otherSec: otherSec,
      subjects: subjects, top: top, advice: advice
    };
  }
  function timeCardHtml(a) {
    if (!a) return '';
    /* Purane save hue analysis me otherSec nahi hai — subjects se gin lo */
    var qSum = a.qTimeSum != null ? a.qTimeSum
      : (a.subjects || []).reduce(function (x, s) { return x + (s.sec || 0); }, 0);
    var otherSec = a.otherSec != null ? a.otherSec : Math.max(0, (a.timeTaken || 0) - qSum);
    function row(label, sec) {
      var pct = a.timeTaken ? Math.min(100, Math.round(sec / a.timeTaken * 100)) : 0;
      return '<div class="time-row"><span>' + label + '</span>' +
        '<span class="bar time-bar"><i style="width:' + pct + '%"></i></span><b>' +
        fmtDur(sec) + ' (' + pct + '%)</b></div>';
    }
    var shown = (a.subjects || []).filter(function (s) { return s.sec > 0; });
    var subRows = shown.slice(0, 6).map(function (s) {
      return row(esc(window.subjectLabel(s.subject)) + ' (' + esc(s.total) + ' प्रश्न)', s.sec);
    }).join('');
    var restSec = shown.slice(6).reduce(function (x, s) { return x + s.sec; }, 0);
    if (restSec > 0) subRows += row('बाकी विषय', restSec);
    if (otherSec > 0) subRows += row('प्रश्नों से बाहर (दूसरी tab / strict break)', otherSec);
    var topRows = (a.top || []).map(function (x) {
      return '<li>प्रश्न ' + esc(x.n) + ' — ' + fmtDur(x.sec) + ', ' + esc(x.verdict) +
        ' <span class="sub">(' + esc(window.subjectLabel(x.subject)) + ')</span></li>';
    }).join('');
    return '<div class="panel time-card"><h3>⏱ समय का हिसाब</h3>' +
      '<p><b>' + fmtDur(a.timeTaken) + '</b> लगे, कुल समय <b>' + fmtDur(a.totalSec) + '</b> था। ' +
      'प्रश्नों पर <b>' + fmtDur(qSum) + '</b> लगे' +
      (otherSec > 0
        ? ', और <b>' + fmtDur(otherSec) + '</b> प्रश्नों से बाहर गया (दूसरी tab / strict break — timer चलता रहा)। ' +
          'दोनों जोड़कर ही कुल समय बनता है।'
        : ' — सारा समय प्रश्नों पर ही लगा।') +
      ' बिना strict वाला Pause timer रोक देता है, इसलिए वह इस हिसाब में नहीं है।</p>' +
      (subRows ? '<h4>विषय-वार समय — सबसे ज़्यादा समय कहाँ गया (कुल समय का %)</h4>' + subRows : '') +
      (topRows ? '<h4>समय चोर — सबसे ज़्यादा समय वाले प्रश्न</h4><ol class="time-top">' + topRows + '</ol>' : '') +
      '<p class="time-advice"> ' + esc(a.advice) + '</p></div>';
  }
  function saveTimeAnalysis(a) { write('ssca_last_time_analysis_v1', a); }
  function lastTimeAnalysis() { return read('ssca_last_time_analysis_v1', null); }

  /* ---------- Feature 9: syllabus kitna hua ----------
     Imaandar niyam (P1): sirf JAWAB diye prashn gine jaate hain —
     blank / E / sirf dekha hua nahi. Naya khata ssca_answered_qids_v1;
     purana ssca_done_qids_v1 chhua nahi gaya (student data delete nahi),
     par usme blank/E bhi bhare the isliye % usse nahi banta.
     Denominator = syllabus ke vishay (har vishay barabar bhaar),
     bank ka aakaar (8,000+) nahi. */
  function answeredQids() {
    var done = read('ssca_answered_qids_v1', {});
    return (done && typeof done === 'object' && !Array.isArray(done)) ? done : {};
  }
  function markDone(questions, answers) {
    var done = answeredQids();
    var now = Date.now();
    (questions || []).forEach(function (q, i) {
      if (q && q.id && answers && answers[i] >= 0) done[q.id] = now;
    });
    write('ssca_answered_qids_v1', done);
  }
  function syllabusData(exam) {
    var v = window.VACANCIES && window.VACANCIES[exam];
    if (!v) return null;
    var done = answeredQids();
    var attempts = window.Store ? window.Store.attempts() : [];
    var attemptedTests = {};
    attempts.forEach(function (a) {
      if (((a.correct || 0) + (a.wrong || 0)) > 0) attemptedTests[a.testId] = true;
    });
    var seenSubject = {}, topics = [];
    v.sections.forEach(function (sec) {
      (sec.subjects || []).forEach(function (s) {
        if (seenSubject[s]) return;
        seenSubject[s] = true;
        var tests = (window.TESTS || []).filter(function (t) {
          return t.type === 'topic' && t.subject === s && window.vacancyAllowsTest(exam, t);
        });
        var qset = {};
        tests.forEach(function (t) { (t.qids || []).forEach(function (id) { qset[id] = true; }); });
        var poolQ = Object.keys(qset).length;
        var totalQ = Math.min(poolQ, 200); /* lakshya-denominator: poora bank nahi, har vishay 200 prashn ka lakshya */
        var doneQ = Object.keys(qset).filter(function (id) { return done[id]; }).length;
        var doneTests = tests.filter(function (t) { return attemptedTests[t.id]; }).length;
        var next = tests.filter(function (t) { return !attemptedTests[t.id]; })[0] || tests[0] || null;
        topics.push({
          subject: s, section: sec.title, tests: tests.length, doneTests: doneTests,
          totalQ: totalQ, poolQ: poolQ, doneQ: Math.min(doneQ, totalQ),
          pct: totalQ ? Math.min(100, Math.round(doneQ / totalQ * 1000) / 10) : null,
          nextTestId: next ? next.id : null
        });
      });
    });
    var withPractice = topics.filter(function (t) { return t.tests && t.totalQ; });
    var covered = withPractice.filter(function (t) { return t.doneQ > 0; }).length;
    var answeredTotal = topics.reduce(function (a, t) { return a + t.doneQ; }, 0);
    var pct = withPractice.length
      ? Math.round(withPractice.reduce(function (a, t) {
          return a + (t.totalQ ? t.doneQ / t.totalQ * 100 : 0);
        }, 0) / withPractice.length * 10) / 10
      : 0;
    return {
      exam: exam, label: v.label, topics: topics,
      totalTopics: topics.length, practiceTopics: withPractice.length,
      coveredTopics: covered, answeredTotal: answeredTotal, pct: pct
    };
  }
  function syllabusHtmlFull(exam, compact) {
    var d = syllabusData(exam);
    if (!d) return '';
    var rows = d.topics.map(function (t) {
      var right, bar;
      if (!t.tests || !t.totalQ) {
        right = '<span class="sub">topic test अभी नहीं — यह विषय mock/PYQ में आता है</span>';
        bar = '<span class="bar syl-bar"><i style="width:0%"></i></span>';
      } else {
        right = '<b>' + (t.pct > 0 && t.pct < 0.1 ? '&lt;0.1' : t.pct) + '%</b> <span class="sub">(लक्ष्य ' + t.doneQ + '/' + t.totalQ +
          ' प्रश्नों के उत्तर दिए, ' + t.doneTests + '/' + t.tests + ' test)</span>';
        bar = '<span class="bar syl-bar"><i style="width:' + t.pct + '%"></i></span>';
      }
      var inner = '<span class="syl-name"><b>' + esc(window.subjectLabel(t.subject)) + '</b>' +
        (compact ? '' : '<small>' + esc(t.section) + '</small>') + '</span>' + bar +
        '<span class="syl-pct">' + right + '</span>';
      return t.nextTestId
        ? '<a class="syl-row" href="test.html?id=' + encodeURIComponent(t.nextTestId) + '">' + inner + '</a>'
        : '<div class="syl-row">' + inner + '</div>';
    }).join('');
    return '<section class="panel syl-panel"><h3> syllabus कितना हुआ — ' + esc(d.label) + '</h3>' +
      '<p class="syl-overall"><b>' + (d.pct > 0 && d.pct < 0.1 ? '&lt;0.1' : d.pct) + '%</b> <span class="sub">syllabus के ' +
      d.practiceTopics + ' विषयों का औसत (कुल ' + d.totalTopics + ' विषय; ' +
      d.coveredTopics + ' में उत्तर दिए, कुल ' + d.answeredTotal +
      ' प्रश्नों के उत्तर) — हर विषय का लक्ष्य ज़्यादा से ज़्यादा 200 प्रश्न है, पूरे बैंक के आकार से % नहीं बनता। ' +
      'सिर्फ़ उत्तर दिए प्रश्न गिने हैं: blank, E या सिर्फ़ देखा हुआ नहीं।</span></p>' +
      '<div class="bar syl-main-bar"><i style="width:' + d.pct + '%"></i></div>' +
      '<p class="sub">जिस विषय का % कम है, उस पर दबाओ — सीधे उसका topic test खुलेगा।</p>' +
      '<div class="syl-list">' + rows + '</div></section>';
  }
  /* Syllabus % asal topic-qids se banta hai. Meta page (vacancy/progress)
     par poora tests.js pehle se load nahi hota: panel screen ke paas aaye
     tabhi loadTestsFull() chalega, phir asal % bharega. Galat 0% kabhi
     nahi dikhega — tab tak saaf "load हो रहा है" placeholder rahega. */
  function bindSyllabusLazy() {
    var els = document.querySelectorAll('[data-f389-lazy]:not([data-f389-bound])');
    Array.prototype.forEach.call(els, function (el) {
      el.setAttribute('data-f389-bound', '1');
      var parts = el.getAttribute('data-f389-lazy').split('|');
      var exam = parts[0], compact = parts[1] === '1';
      var started = false;
      function fill() {
        if (started) return; started = true;
        window.loadTestsFull().then(function () {
          if (el.parentNode) el.outerHTML = syllabusHtmlFull(exam, compact);
        }).catch(function () {
          started = false;
          el.innerHTML = '<p class="sub">syllabus % लोड नहीं हुआ — internet check करके ' +
            '<button type="button" class="btn ghost small" data-f389-retry>दोबारा कोशिश करो</button></p>';
          var b = el.querySelector('[data-f389-retry]');
          if (b) b.addEventListener('click', fill);
        });
      }
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); fill(); }
        }, { rootMargin: '400px' });
        io.observe(el);
      } else fill();
    });
  }
  function syllabusHtml(exam, compact) {
    if (window.TESTS_FULL || !window.loadTestsFull) return syllabusHtmlFull(exam, compact);
    setTimeout(bindSyllabusLazy, 0);
    return '<section class="panel syl-panel" data-f389-lazy="' + exam + '|' + (compact ? '1' : '0') + '">' +
      '<h3> syllabus कितना हुआ</h3><p class="sub">load हो रहा है…</p></section>';
  }
  /* Vishal aadesh 2026-12-26: jo bharti chuni hai sirf usi ka syllabus %.
     Baaki bharti band option ke andar — mood ke hisab se select karke
     ek-ek karke dekho, page neeche lamba nahi hoga. */
  function myExamKey() {
    var my = null;
    try { my = JSON.parse(localStorage.getItem('ssca_my_exam_v1') || 'null'); }
    catch (e) { my = localStorage.getItem('ssca_my_exam_v1'); }
    return (my && (window.VACANCY_ORDER || []).indexOf(my) !== -1) ? my : null;
  }
  function otherBhartiHtml(exclude) {
    var order = (window.VACANCY_ORDER || []).filter(function (e) { return e !== exclude; });
    var opts = order.map(function (e) {
      var v = window.VACANCIES && window.VACANCIES[e];
      return '<option value="' + esc(e) + '">' + esc(v ? v.label : e) + '</option>';
    }).join('');
    setTimeout(bindSyllabusPicker, 0);
    return '<details class="panel syl-other"><summary> मूड के हिसाब से दूसरी भर्ती का syllabus देखो</summary>' +
      '<p class="sub">एक भर्ती चुनो — सिर्फ़ उसी का syllabus % खुलेगा, बाकी बंद रहेंगे।</p>' +
      '<select class="syl-pick" data-syl-pick aria-label="दूसरी भर्ती चुनो">' +
      '<option value="">— भर्ती चुनो —</option>' + opts + '</select>' +
      '<div data-syl-pick-box></div></details>';
  }
  function bindSyllabusPicker() {
    var sels = document.querySelectorAll('[data-syl-pick]:not([data-syl-bound])');
    Array.prototype.forEach.call(sels, function (sel) {
      sel.setAttribute('data-syl-bound', '1');
      sel.addEventListener('change', function () {
        var box = sel.parentNode.querySelector('[data-syl-pick-box]');
        if (!box) return;
        box.innerHTML = sel.value ? syllabusHtml(sel.value, true) : '';
        bindSyllabusLazy();
      });
    });
  }
  function allSyllabusHtml() {
    var my = myExamKey();
    if (!my) {
      return '<h2 class="sec">syllabus कितना हुआ</h2>' +
        '<section class="panel syl-panel"><p>पहले अपनी भर्ती चुनो — फिर यहाँ सिर्फ़ उसी भर्ती का syllabus % दिखेगा। ' +
        'अभी किसी एक भर्ती का देखना हो तो नीचे से चुन लो।</p></section>' +
        otherBhartiHtml(null);
    }
    var v = window.VACANCIES && window.VACANCIES[my];
    return '<h2 class="sec">syllabus कितना हुआ — आपकी भर्ती' +
      (v ? ' (' + esc(v.label) + ')' : '') + '</h2>' +
      syllabusHtml(my, true) +
      otherBhartiHtml(my);
  }

  window.F389 = {
    whyHtml: whyHtml, bindWhy: bindWhy, loadWhy: loadWhy,
    timeAnalysis: timeAnalysis, timeCardHtml: timeCardHtml,
    saveTimeAnalysis: saveTimeAnalysis, lastTimeAnalysis: lastTimeAnalysis,
    markDone: markDone, syllabusData: syllabusData,
    syllabusHtml: syllabusHtml, allSyllabusHtml: allSyllabusHtml, fmtDur: fmtDur
  };
})();
