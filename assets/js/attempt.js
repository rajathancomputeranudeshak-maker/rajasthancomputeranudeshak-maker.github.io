(function () {
  'use strict';
  var app = document.getElementById('app');
  /* v322 smooth: result-only bhaari script (coach-core/guide8/feature389
     ~158KB) test shuru hone ke raaste se hataye — pehla prashn jaldi.
     Test chalte hue idle samay me load hote hain; submit pehle aa jaye
     to finish() inke aane ka intezaar karta hai, record kabhi nahi chhoot-ta. */
  var lazyResultReady = null, lazyResultTried = false, lazyResultDone = false;
  function loadResultScripts() {
    if (lazyResultReady) return lazyResultReady;
    var files = [];
    if (!window.Coach) files.push('assets/js/coach-core.js?v=220');
    if (!window.Guide8) files.push('assets/js/guide8.js?v=220');
    if (!window.F389) files.push('assets/js/feature389.js?v=368');
    lazyResultTried = true;
    lazyResultReady = files.reduce(function (chain, src) {
      return chain.then(function () {
        return new Promise(function (resolve) {
          var sc = document.createElement('script');
          sc.src = src; sc.onload = resolve; sc.onerror = resolve;
          document.head.appendChild(sc);
        });
      });
    }, Promise.resolve()).then(function () { lazyResultDone = true; });
    return lazyResultReady;
  }
  if (window.requestIdleCallback) requestIdleCallback(function () { loadResultScripts(); }, { timeout: 4000 });
  else setTimeout(loadResultScripts, 2000);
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
    test = (window.TESTS || []).concat(window.GK_HUB_TESTS || []).filter(function (t) { return t.id === id; })[0] || null;
  }

  if (!test) {
    app.innerHTML = '<div class="empty"><h2>test नहीं मिला</h2><p>यह test उपलब्ध नहीं है या गलत प्रश्नों की सूची खाली है।</p>' +
      '<p><a class="btn" href="tests.html">test series देखें</a></p></div>';
    return;
  }

  if (window.Focus && !window.Focus.canStart(id)) {
    app.innerHTML = '<div class="empty"><h2>यह test free login से खुलेगा</h2>' +
      '<p>सब कुछ FREE है — आधे test बिना login, बाकी <b>free login</b> से। आपकी प्रगति सुरक्षित रहेगी।</p>' +
      '<p><a class="btn" href="' + window.Focus.loginUrl('test.html?id=' + encodeURIComponent(id)) + '">Free login करो →</a> ' +
      '<a class="btn ghost" href="tests.html">बिना login वाले test देखो</a></p></div>';
    return;
  }
  var questions = test.qids.map(function (qid) { return window.BANK_BY_ID[qid]; }).filter(Boolean);
  if (!questions.length) { app.innerHTML = '<div class="empty"><h2>इस test में प्रश्न उपलब्ध नहीं हैं</h2><p><a class="btn" href="tests.html">test series देखें</a></p></div>'; return; }
  /* Scoring suraksha: kuch library tests me marks gayab/purana (perQ x prashn se
     bahut kam) hai — usse percent NaN ya 100% se upar chala jata tha. Asal
     adhiktam ank = perQ x uplabdh prashn; marks usse bada ho (partial paper ka
     aadhikarik kul) to wahi rakho, kam/gayab ho to asal adhiktam lo. */
  if (!(test.perQ > 0)) test.perQ = (test.marks > 0 && questions.length) ? test.marks / questions.length : 1;
  var maxPossible = Math.round(test.perQ * questions.length * 100) / 100;
  if (!(test.marks > 0) || test.marks < maxPossible - Math.max(0.51, maxPossible * 0.01)) test.marks = maxPossible;
  if (!(test.negative >= 0)) test.negative = 0;
  if (!(test.minutes > 0)) test.minutes = Math.max(1, questions.length);
  var answers = questions.map(function () { return -1; });
  var marked = questions.map(function () { return false; });
  var seen = questions.map(function () { return false; });
  var eMarked = questions.map(function () { return false; });
  var cur = 0, startedAt = null, timerInt = null, autosaveInt = null;
  /* Feature 8: prashn-dar-prashn samay (pause/off-tab nahi gina jata) */
  var qTimes = questions.map(function () { return 0; }), qTimeStart = null, qTimeIdx = -1;
  function flushQTime() {
    if (qTimeStart && qTimeIdx >= 0 && qTimes[qTimeIdx] != null) {
      qTimes[qTimeIdx] += (Date.now() - qTimeStart) / 1000;
    }
    qTimeStart = null;
  }
  function startQTime() {
    flushQTime();
    if (attemptLive && !finished && !paused && !document.hidden) { qTimeIdx = cur; qTimeStart = Date.now(); }
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      flushQTime();
      /* Tab band/kill ho jaye to bhi qTimes+elapsed ka snapshot taaza rahe;
         bahar bita samay Feature-8 me "prashnon se bahar" row me aayega */
      if (attemptLive && !finished) saveAttempt();
    } else { startQTime(); if (attemptLive && !finished) tick(); }
  });
  var totalSec = test.minutes * 60, remain = totalSec, finished = false, submitting = false;
  var LETTERS = ['A', 'B', 'C', 'D'];
  /* OMR Option-E default sirf asal OMR bharti ke PYQ paper / full mock par
     (v168 P1): topic practice, CA Mixed, GK Special, coach aur wrong-retry
     par default OFF — practice me khaali chhodne ki katauti card par dikhe
     bina score kam nahi karegi. User intro par toggle kar sakta hai. */
  var isCet15 = test.challenge === 'cet15';
  function omrDefault() {
    if (isCet15) return true; /* CET asal niyam: E pakka, band nahi hoga */
    if (test.type !== 'pyq' && test.type !== 'mock') return false;
    if (test.subject === 'current') return false; /* CA Mixed Mock practice hai */
    return ['anudeshak', 'suchna', 'patwar', 'vdo',
      'chaturth', 'cetgrad', 'cetsr', 'grade2', 'lab', 'jail', 'lecturer',
      'vanrakshak', 'vanpal', 'agri', 'mahila', 'jracct', 'reet', 'ras', 'ldc', 'pashu'].indexOf(test.exam) !== -1;
  }
  var omrMode = omrDefault(), introOmr = null;
  var roundMode = false, introRound = null, curRound = 1;
  /* Shuffle (topic/mock) / asal order (PYQ paper), Strict Mock, IA 2023 scoring mode */
  var baseQuestions = questions.slice();
  /* CET15 vishay label: subjectLabel history/geography/polity/economy ko
     hamesha Rajasthan bolta hai — Bharat wale prashn par galat label aata
     tha (INA -> Rajasthan Itihas). CET15 me qids bucketQuota kram me hain,
     isliye khand ka asal label hi dikhao. */
  var cetBucketOf = {};
  if (isCet15 && test.bucketQuota) {
    var bPos = 0;
    test.bucketQuota.forEach(function (bq) {
      for (var bk = 0; bk < bq[1] && bPos < baseQuestions.length; bk++, bPos++) {
        cetBucketOf[baseQuestions[bPos].id] = bq[0];
      }
    });
  }
  function qLabel(q) {
    return (isCet15 && cetBucketOf[q.id]) || window.subjectLabel(q.subject);
  }
  var optionPerms = questions.map(function () { return [0, 1, 2, 3]; });
  var isPyqTest = test.type === 'pyq';
  var isIA2023 = test.id === 'pyq-suchna2023';
  var strictMode = false, introStrict = null;
  var iaMode = 'asal', introIa = null; /* 'asal' = 2023 niyam, 'plain' = sirf sahi ginati */
  function randShuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /* Jin vikalpon ka arth sthan se juda hai (uparyukt sabhi / A aur B dono) unhe
     shuffle nahi karenge — warna prashn hi galat ho jayega. */
  var OPT_RISK = /उपर्युक्त|उपरोक्त|इनमें से कोई नहीं|कोई नहीं|सभी सही|all of the above|none of the above|both\s*[A-D1-4]|^[A-D1-4]\s*(और|and|,)\s*[A-D1-4]|विकल्प\s*[A-D]/i;
  function makePerms(qs) {
    /* Sahi jawab ke sthan A-D me santulit variety: har akshar lagbhag barabar baar */
    var targets = [];
    for (var k = 0; k < qs.length; k++) targets.push(k % 4);
    targets = randShuffle(targets);
    return qs.map(function (q, idx) {
      if (!q.options || q.options.length !== 4 || q.options.some(function (o) { return OPT_RISK.test(o); })) {
        return [0, 1, 2, 3];
      }
      var others = randShuffle([0, 1, 2, 3].filter(function (x) { return x !== q.answer; }));
      var perm = [], oi = 0;
      for (var pos = 0; pos < 4; pos++) perm.push(pos === targets[idx] ? q.answer : others[oi++]);
      return perm;
    });
  }
  function shuffleAttemptOrder() {
    if (isPyqTest) { /* PYQ: asal paper ka order aur vikalp kram jyon ka tyon */
      optionPerms = questions.map(function () { return [0, 1, 2, 3]; });
      return;
    }
    if (test.exam === 'police' && test.type === 'mock' && questions.length === 150) {
      /* Police mock: Part A 60 / B 45 / C 45 ka kram bana rahe, part ke andar shuffle */
      questions = randShuffle(questions.slice(0, 60))
        .concat(randShuffle(questions.slice(60, 105)))
        .concat(randShuffle(questions.slice(105, 150)));
    } else {
      questions = randShuffle(questions);
    }
    optionPerms = makePerms(questions);
  }
  /* Timer model: elapsedBase = pichhle segments ka jama samay; segmentStart = chal
     rahe segment ki shuruaat. Pause par base freeze ho jata hai, isliye paused
     duration elapsed me judta hi nahi (resume par wahi se continue). */
  var attemptId = null; var attemptLive = false, paused = false, elapsedBase = 0, segmentStart = null, startedWall = null;
  /* Answer-Key server pilot (v413): token + server score. Flag band ya
     RPC fail ho to ye khaali rehte hain aur sab purane raaste se chalta
     hai — student kabhi atakta nahi. */
  var akToken = null, akDone = false, akServerScore = null;
  function elapsedSecNow() {
    var e = elapsedBase;
    /* Strict Mock: pause par bhi timer chalta rehta hai (asal exam jaisa) */
    if (attemptLive && segmentStart && (!paused || strictMode)) e += (Date.now() - segmentStart) / 1000;
    return Math.max(0, e);
  }
  function r2(x) { return Math.round(x * 100) / 100; }

  /* --- Autosave / resume: ek map, per test id. Coach dynamic aur wrong-retry me
     qids match check hota hai — sawal badal gaye hon to purana save bekaar. --- */
  var SAVE_KEY = 'ssca_attempt_inprogress_v1'; var saveWarned = false;
  function readSaveMap() {
    try {
      var m = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
      return (m && typeof m === 'object' && !Array.isArray(m)) ? m : {};
    } catch (e) { return {}; }
  }
  function saveAttempt() {
    if (!attemptLive || finished) return;
    if (otherTabLive()) return; /* dusra tab malik hai — uske jawab na kuchlo */
    flushQTime(); startQTime();
    try {
      var map = readSaveMap();
      map[test.id] = {
        answers: answers.slice(), marked: marked.slice(), cur: cur,
        elapsedSec: Math.ceil(elapsedSecNow()), ownerTab: tabId, seen: seen.slice(),
        optionE: { mode: omrMode, marks: eMarked.slice() }, roundMode: roundMode, curRound: curRound,
        optionPerms: optionPerms.map(function (x) { return x.slice(); }),
        strictMode: strictMode, iaMode: iaMode,
        startedWall: startedWall, paused: paused,
        qids: questions.map(function (q) { return q.id; }), savedAt: Date.now(), attemptId: attemptId, akToken: akToken,
        qTimes: qTimes.map(function (x) { return Math.round(x * 10) / 10; })
      };
      var cutoff = Date.now() - 7 * 24 * 3600 * 1000;
      Object.keys(map).forEach(function (k) { if (k !== test.id && (!map[k] || (map[k].savedAt || 0) < cutoff)) delete map[k]; });
      localStorage.setItem(SAVE_KEY, JSON.stringify(map));
      saveWarned = false;
    } catch (e) {
      if (!saveWarned) { saveWarned = true;
        var w = document.getElementById('save-warn');
        if (!w) { w = document.createElement('div'); w.id = 'save-warn'; w.className = 'panel';
          w.setAttribute('role', 'alert'); w.style.cssText = 'border:2px solid #b45309;margin:10px 0';
          w.textContent = '⚠️ जवाब phone में save नहीं हो पा रहे — browser storage भरा है या इस app में बंद है। test पूरा करके परिणाम का screenshot ले लो, और Chrome में खोलकर जगह खाली करो।';
          var qa = document.getElementById('q-area'); if (qa && qa.parentNode) qa.parentNode.insertBefore(w, qa); }
      }
    }
  }
  function clearSaved() {
    try {
      var map = readSaveMap();
      if (map[test.id]) { delete map[test.id]; localStorage.setItem(SAVE_KEY, JSON.stringify(map)); }
    } catch (e) {}
  }
  function loadSaved() {
    var sv = readSaveMap()[test.id];
    if (!sv || !Array.isArray(sv.qids) || sv.qids.length !== baseQuestions.length) return null;
    /* Saved kram shuffle wala ho sakta hai: wahi prashn-set hona chahiye, kram nahi */
    var baseIds = {};
    baseQuestions.forEach(function (q) { baseIds[q.id] = (baseIds[q.id] || 0) + 1; });
    for (var i = 0; i < sv.qids.length; i++) {
      if (!baseIds[sv.qids[i]]) return null;
      baseIds[sv.qids[i]]--;
    }
    if (!Array.isArray(sv.answers) || sv.answers.length !== baseQuestions.length) return null;
    var elapsed = Math.max(0, Math.floor(Number(sv.elapsedSec) || 0));
    /* Strict Mock: page band/reload ka samay bhi gina jayega — timer freeze loophole band */
    if (sv.strictMode && sv.savedAt) elapsed += Math.max(0, Math.floor((Date.now() - Number(sv.savedAt)) / 1000));
    if (elapsed >= totalSec && !sv.strictMode) return null;
    if (elapsed > totalSec) elapsed = totalSec; /* strict: resume par timer turant samapt hoga */
    function boolArr(a) {
      return baseQuestions.map(function (_, i) { return !!(Array.isArray(a) && a[i]); });
    }
    function permArr(a) {
      return baseQuestions.map(function (_, i) {
        var p = Array.isArray(a) ? a[i] : null;
        var ok = Array.isArray(p) && p.length === 4 &&
          [0, 1, 2, 3].every(function (x) { return p.indexOf(x) !== -1; });
        return ok ? p.slice() : [0, 1, 2, 3];
      });
    }
    var mode = omrDefault(), marks = boolArr(null);
    if (typeof sv.optionE === 'boolean') mode = sv.optionE;
    else if (Array.isArray(sv.optionE)) { mode = true; marks = boolArr(sv.optionE); }
    else if (sv.optionE && typeof sv.optionE === 'object') {
      mode = !!sv.optionE.mode; marks = boolArr(sv.optionE.marks);
    }
    return {
      answers: sv.answers.map(function (a) { return (a >= 0 && a <= 3) ? Math.floor(a) : -1; }),
      marked: boolArr(sv.marked), seen: boolArr(sv.seen), eMarked: marks, omrMode: mode,
      cur: Math.min(Math.max(0, Math.floor(Number(sv.cur) || 0)), Math.max(0, baseQuestions.length - 1)),
      elapsedSec: elapsed, paused: !!sv.paused, roundMode: !!sv.roundMode, curRound: sv.curRound || 1,
      startedWall: Number(sv.startedWall) || null, attemptId: sv.attemptId || null, akToken: sv.akToken || null,
      orderQids: sv.qids.slice(), optionPerms: permArr(sv.optionPerms),
      strictMode: !!sv.strictMode, iaMode: sv.iaMode === 'plain' ? 'plain' : 'asal',
      qTimes: baseQuestions.map(function (_, i) { return Math.max(0, Number(Array.isArray(sv.qTimes) ? sv.qTimes[i] : 0) || 0); })
    };
  }
  var tabId = 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  function otherTabLive() {
    var e = readSaveMap()[test.id];
    return !!(e && e.ownerTab && e.ownerTab !== tabId && e.savedAt && (Date.now() - Number(e.savedAt)) < 15000);
  }
  window.addEventListener('pagehide', function () { if (attemptLive && !finished) saveAttempt(); });
  window.addEventListener('storage', function (e) {
    if (e.key !== SAVE_KEY || !attemptLive || finished) return;
    var en = readSaveMap()[test.id];
    if (!en || (en.ownerTab && en.ownerTab !== tabId)) {
      attemptLive = false; clearInterval(timerInt); clearInterval(autosaveInt);
      app.innerHTML = '<div class="empty"><h2>यह test दूसरे tab में चल रहा है</h2><p>एक ही test दो tab में एक साथ नहीं चलेगा — दूसरे tab से जारी रखो, तुम्हारे जवाब सुरक्षित हैं।</p><p><a class="btn" href="tests.html">test series देखें</a></p></div>';
    }
  });
  window.addEventListener('beforeunload', function (e) {
    if (attemptLive && !finished && !leavingTest) {
      saveAttempt();
      e.preventDefault();
      e.returnValue = '';
    }
  });

  /* --- Back warning modal: test chalte hue Back dabaye to seedha bahar
     nahi — pehle saaf chetaavni, attempt save rahega ye bhi likha.
     Guard entry history me ek baar judti hai; Back par modal khulta
     hai aur guard dobara lag jaata hai, taaki galti se dusra Back bhi
     test na uda de. 'Bahar jao' par hi asal me bahar. --- */
  var backGuardArmed = false, leavingTest = false;
  function armBackGuard() {
    if (backGuardArmed) return;
    try {
      history.pushState({ pyqTestGuard: 1 }, '', location.href);
      backGuardArmed = true;
    } catch (e) {}
  }
  function hideBackModal() {
    var bg = document.getElementById('back-bg');
    if (bg) bg.classList.remove('show');
  }
  window.addEventListener('popstate', function () {
    if (leavingTest || !attemptLive || finished) return;
    backGuardArmed = false;
    armBackGuard();
    saveAttempt();
    var doneN = answers.filter(function (a) { return a >= 0; }).length;
    var txt = document.getElementById('back-text');
    if (txt) txt.textContent = 'test अभी चल रहा है — ' + questions.length + ' में से ' + doneN +
      ' उत्तर दिए हैं और ' + window.fmtTime(Math.max(0, remain)) + ' समय बचा है। ' +
      'बाहर जाने पर attempt save रहेगा और यहीं से Resume कर सकोगे, पर timer ' +
      (strictMode ? 'Strict Mock में चलता रहेगा।' : 'यहीं रुक जाएगा — वापस आकर Resume करने पर वहीं से चलेगा।');
    var bg = document.getElementById('back-bg');
    if (bg) bg.classList.add('show');
  });
  var backStayBtn = document.getElementById('back-stay');
  if (backStayBtn) backStayBtn.addEventListener('click', hideBackModal);
  var backLeaveBtn = document.getElementById('back-leave');
  if (backLeaveBtn) backLeaveBtn.addEventListener('click', function () {
    saveAttempt();
    leavingTest = true;
    hideBackModal();
    try { history.go(-2); } catch (e) {}
    /* Seedha test khula tha (peeche koi page nahi) to test suchi par */
    setTimeout(function () { location.href = 'tests.html'; }, 500);
  });

  /* --- Code-block rendering: pehle esc (XSS-safe), phir code jaisi lines <pre> me --- */
  function isCodeLine(line) {
    var t = String(line).trim();
    if (!t) return false;
    if (/^(#include|#define|import\s+[\w.]+\s*;?$|from\s+\w+\s+import\s|using\s+namespace\s)/.test(t)) return true;
    if (/\b(printf|scanf|System\.out|System\.in|console\.log|cout\s*<<|cin\s*>>)/.test(t)) return true;
    if (/^(public|private|protected|static|final|abstract)\b.*[({;=]/.test(t)) return true;
    if (/^(def|class|function)\s+\w+\s*\(/.test(t) || /^class\s+\w+\s*[:{(]/.test(t)) return true;
    if (/^(void|int|float|double|char|boolean|bool|long|short|unsigned|var|let|const)\b.*[({;=]/.test(t)) return true;
    if (/^(for|while|if|else\s+if|switch)\s*\(.*\)\s*\{?\s*$/.test(t)) return true;
    if (/^[{}]\s*$/.test(t) || /^}\s*(else|while|catch)\b/.test(t) || /^(else|try|finally)\s*\{\s*$/.test(t)) return true;
    if (/^(SELECT|INSERT|UPDATE|DELETE|CREATE|DROP|ALTER)\b/i.test(t) && /\b(FROM|INTO|TABLE|SET|WHERE|VALUES)\b/i.test(t)) return true;
    if (/^<\/?[a-zA-Z][^>]*>\s*$/.test(t)) return true;
    var hasDev = /[\u0900-\u097F]/.test(t);
    if (hasDev) return false;
    if (/;\s*$/.test(t) && /[A-Za-z_]\w*\s*(\(|=|\[|\.|::)/.test(t)) return true;
    if (/^[A-Za-z_]\w*(\[[^\]]*\])?\s*(\+\+|--|\+=|-=|\*=|\/=|=)\s*.+/.test(t) && /[;("']|\[/.test(t)) return true;
    if (/^[A-Za-z_]\w*(\.[A-Za-z_]\w*)*\s*\(.*\)\s*;?\s*$/.test(t)) return true;
    return false;
  }
  function inlineCode(escapedLine) {
    return escapedLine.replace(/`([^`]+)`/g, '<code class="code-inline">$1</code>');
  }
  function richText(text) {
    var lines = String(text == null ? '' : text).split('\n');
    var out = [], codeBuf = [], inFence = false;
    function flushCode() {
      if (codeBuf.length) {
        out.push('<pre class="code-block">' + window.esc(codeBuf.join('\n')) + '</pre>');
        codeBuf = [];
      }
    }
    lines.forEach(function (line) {
      if (/^\s*```/.test(line)) {
        if (inFence) { flushCode(); inFence = false; } else { inFence = true; }
        return;
      }
      if (inFence || isCodeLine(line)) { codeBuf.push(line); return; }
      flushCode();
      out.push(inlineCode(window.esc(line)));
    });
    flushCode();
    var html = '';
    out.forEach(function (chunk) {
      if (html && html.slice(-6) !== '</pre>' && chunk.slice(0, 4) !== '<pre') html += '<br>';
      html += chunk;
    });
    return html;
  }
  /* --- Match-table rendering (v392): "सुमेलित कीजिए / Match List-I..."
     wale prashn ek lambi line me ghuse rehte the; ab do column ki
     table banti hai. Suraksha teen gate se: (1) keyword, (2) options
     code-roop me (a-1, b-2... / iv iii ii i), (3) text me do label
     sequence (a b c d + i ii iii iv jaisi) sahi kram me. Aakhir me
     token-preservation: table me original ka ek bhi shabd ghata/badha
     to parse fail aur purana richText hi dikhega. Jawab/options kabhi
     nahi badalte — ye sirf prashn-text ka dikhawa hai. --- */
  var MATCH_KW = /सुमेल|मिलान|मिलाएं|मिलाएँ|मिलाइए|मिलाओ|मेलयत|तालिका|मेल\s*(कीजिए|कीजिये|करिए|करें|करे|करो)|सूची|स्तंभ|स्तम्भ|कॉलम|सही\s+कूट|कूट\s+चुनिए|match|list[-\s]?(i{1,2}|1|2)\b|column/i;
  function isCodeOpt(o) {
    o = String(o == null ? '' : o).trim();
    if (!o) return false;
    var lab = '\\(?(?:[A-Ea-eकखगघ]|[1-9]|i{1,3}|iv|v|I{1,3}|IV|V)\\)?';
    var pairs = o.match(new RegExp('(?:^|[\\s,;])' + lab + '\\s*[-–—:=]\\s*' + lab + '(?=$|[\\s,;.])', 'g'));
    if (pairs && pairs.length >= 3) return true;
    var compact = o.match(/(?:^|[\s,;])[a-eA-E][1-9](?=$|[\s,;.])/g);
    if (compact && compact.length >= 3) return true;
    var compact2 = o.match(/(?:^|[\s,;])[1-9][a-eA-E](?=$|[\s,;.])/g);
    if (compact2 && compact2.length >= 3) return true;
    /* bare sequence: "iv iii ii i" / "(ii) (iii) (iv) (i)" / "3, 1, 4, 2" */
    if (/^\(?(?:[1-9]|i{1,3}|iv|v|I{1,3}|IV|V|[a-eA-E])\)?(?:\s*[, ]\s*\(?(?:[1-9]|i{1,3}|iv|v|I{1,3}|IV|V|[a-eA-E])\)?){2,}\.?$/.test(o)) return true;
    return false;
  }
  var MATCH_FAMILIES = [
    ['A', 'B', 'C', 'D', 'E'],
    ['a', 'b', 'c', 'd', 'e'],
    ['i', 'ii', 'iii', 'iv', 'v'],
    ['I', 'II', 'III', 'IV', 'V'],
    ['1', '2', '3', '4', '5'],
    ['क', 'ख', 'ग', 'घ', 'ङ']
  ];
  function matchLabelTokens(text, fam, isNum, includeBare) {
    var out = [];
    fam.forEach(function (lab, li) {
      var escLab = lab.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      /* roop: (a) | a. | a) — pehle boundary, baad me space/Devanagari/
         bada akshar (a.Vitamin jaisa bina-space bhi); ank-family me
         dashamlav (1.5) label nahi banta */
      var after = isNum ? '(?=$|[\\s\\u0900-\\u097FA-Z(\\u201c"\'])'
                        : '(?=$|[\\s\\u0900-\\u097FA-Z0-9(\\u201c"\'])';
      var re = new RegExp('(^|[\\s;:,।—–\\-\\[(\\u201c"\'])((?:\\(\\s*' + escLab + '\\s*\\))|(?:' + escLab + '\\s*[.)]))' + after, 'g');
      var m;
      while ((m = re.exec(text)) !== null) {
        var start = m.index + m[1].length;
        out.push({ label: lab, li: li, start: start, end: m.index + m[0].length, bare: false });
      }
      if (!includeBare) return;
      /* Bare label: "A दिल्ली, B उत्तर प्रदेश, ..." — comma/semicolon
         wali jaanch aage parseMatch me hoti hai */
      var reBare = new RegExp('(^|[\\s;:,])(' + escLab + ')(?=\\s\\S)', 'g');
      while ((m = reBare.exec(text)) !== null) {
        var bs = m.index + m[1].length;
        if (out.some(function (t) { return t.start === bs; })) continue;
        out.push({ label: lab, li: li, start: bs, end: bs + lab.length, bare: true });
      }
    });
    out.sort(function (x, y) { return x.start - y.start; });
    return out;
  }
  function matchSequences(text, fam, isNum, includeBare) {
    var toks = matchLabelTokens(text, fam, isNum, includeBare);
    var out = [];
    for (var len = 3; len <= 5; len++) {
      var starts = toks.filter(function (t) { return t.li === 0; }).reverse();
      for (var si = 0; si < starts.length; si++) {
        var chosen = [starts[si]], pos = starts[si].start, ok = true;
        for (var li = 1; li < len; li++) {
          var cand = toks.filter(function (t) { return t.li === li && t.start > pos; });
          if (!cand.length) { ok = false; break; }
          chosen.push(cand[0]); pos = cand[0].start;
        }
        if (!ok) continue;
        var first = chosen[0].start, last = chosen[len - 1].start;
        var extra = toks.filter(function (t) {
          return chosen.indexOf(t) === -1 && t.start > first && t.start < last;
        });
        if (extra.length) continue;
        out.push(chosen); /* har sambhav shuruaat; pair chunav pattern+score se */
      }
    }
    return out;
  }
  function matchTokensOf(s) {
    /* । (danda) shabd ka hissa nahi — header alag karne par token na tute */
    return String(s || '').toLowerCase().match(/[a-z0-9\u0900-\u0963\u0966-\u097F]+/g) || [];
  }
  function matchSameTokens(a, b) {
    var ta = matchTokensOf(a).sort(), tb = matchTokensOf(b).sort();
    if (ta.length !== tb.length) return false;
    for (var i = 0; i < ta.length; i++) if (ta[i] !== tb[i]) return false;
    return true;
  }
  function matchCleanItem(s) {
    s = String(s || '').replace(/^[\s,;:।—–\-|]+/, '').replace(/[\s,;:—–\-|]+$/, '').trim();
    while (/[)\]]$/.test(s) && (s.match(/\)/g) || []).length > (s.match(/\(/g) || []).length)
      s = s.slice(0, -1).replace(/[\s,;:—–\-|]+$/, '').trim();
    while (/^[(\\[]/.test(s) && (s.match(/\(/g) || []).length > (s.match(/\)/g) || []).length)
      s = s.slice(1).replace(/^[\s,;:।—–\-|]+/, '').trim();
    return s;
  }
  function parseMatch(text, options) {
    text = String(text == null ? '' : text);
    if (!text || /```/.test(text)) return null;
    if (!MATCH_KW.test(text)) return null;
    if (!options || options.filter(isCodeOpt).length < 3) return null;
    var seqs = [];
    MATCH_FAMILIES.forEach(function (fam, fi) {
      var found = matchSequences(text, fam, fi === 4, false);
      if (!found.length) found = matchSequences(text, fam, fi === 4, true);
      found.forEach(function (s) { seqs.push(s); });
    });
    if (seqs.length < 2) return null;
    /* Do sequence ka pair: ya do block (11112222), ya baari-baari
       (12121212); lambai me 1 se zyada antar nahi. Sabse zyada label
       wala pair, barabari par sabse pehle shuru hone wala. */
    var pair = null, bestScore = -1, bestMinStart = Infinity;
    for (var i = 0; i < seqs.length; i++) for (var j = 0; j < seqs.length; j++) {
      if (i === j) continue;
      var A = seqs[i], B = seqs[j];
      if (A[0].label === B[0].label && A[1].label === B[1].label) continue;
      if (Math.abs(A.length - B.length) > 1) continue;
      var tags = A.map(function (t) { return { p: t.start, f: 0 }; })
        .concat(B.map(function (t) { return { p: t.start, f: 1 }; }))
        .sort(function (x, y) { return x.p - y.p; })
        .map(function (x) { return x.f; }).join('');
      var block = /^0+1+$/.test(tags) || /^1+0+$/.test(tags);
      var inter = /^(01)+0?$/.test(tags) || /^(10)+1?$/.test(tags);
      if (!block && !inter) continue;
      var score = A.length + B.length - Math.abs(A.length - B.length) * 0.5;
      var minStart = Math.min(A[0].start, B[0].start);
      if (score > bestScore || (score === bestScore && minStart < bestMinStart)) {
        bestScore = score; bestMinStart = minStart;
        pair = A[0].start < B[0].start ? [A, B] : [B, A];
      }
    }
    if (!pair) return null;
    var L = pair[0], R = pair[1];
    var all = L.map(function (t) { return { t: t, side: 0 }; })
      .concat(R.map(function (t) { return { t: t, side: 1 }; }))
      .sort(function (x, y) { return x.t.start - y.t.start; });
    /* Bare label wali sequence: har item (aakhiri chhodkar) comma/
       semicolon par khatm ho — warna ye label nahi, aam shabd hai */
    if (L.some(function (t) { return t.bare; }) || R.some(function (t) { return t.bare; })) {
      for (var bk = 0; bk < all.length - 1; bk++) {
        var bRaw = text.slice(all[bk].t.end, all[bk + 1].t.start).trim();
        if (!/[,;]$/.test(bRaw)) return null;
      }
    }
    var intro = text.slice(0, all[0].t.start);
    var items = [[], []], labels = [[], []];
    for (var k = 0; k < all.length; k++) {
      var segEnd = k + 1 < all.length ? all[k + 1].t.start : text.length;
      items[all[k].side].push(text.slice(all[k].t.end, segEnd));
      labels[all[k].side].push(all[k].t.label);
    }
    /* Aakhiri item ke peeche "कूट (A B C D) :" jaisa suffix alag karo */
    var suffix = '';
    var lastSide = all[all.length - 1].side;
    var lastRaw = items[lastSide][items[lastSide].length - 1];
    var sufM = lastRaw.match(/^(.*?)([।.;—–-]\s*(?:(?:सही\s+)?कूट[^।]*|codes?\s*[:：]?[^।]*|choose\b[^।]*|correct\s+code\b[^।]*|उपर्युक्त[^।]*कूट[^।]*|से\s+सही\s+मिलान[^।]*|सही\s+मिलान\s+चुनिए[^।]*|मिलान\s+चुनिए[^।]*))\s*$/i)
      || lastRaw.match(/^(.*?)(\s+(?:कूट\s*(?:\([^)]*\))?\s*[:：—–-]?|codes?\s*[:：]))\s*$/i);
    if (sufM && sufM[1].trim()) {
      items[lastSide][items[lastSide].length - 1] = sufM[1];
      suffix = matchCleanItem(sufM[2]);
    }
    /* Dusre column ka header pehle column ke aakhiri item ke peeche
       chipka hota hai ("...; Founder:" / "— राज्यपाल:") — alag karo */
    var header1 = '', header2 = '';
    var blockLR = L[L.length - 1].start < R[0].start;
    function wordCount(s) { return matchTokensOf(s).length; }
    if (blockLR) {
      var lr = items[0][items[0].length - 1];
      var hm = lr.match(/^(.*?)[;।—–\n]\s*([^;।—–\n]{2,50}?)\s*[:：—–-]?\s*$/)
        || lr.match(/^(.*?),\s*([^,;।—–]{2,40}?)\s*$/);
      if (hm && hm[1].trim()) {
        var cand = matchCleanItem(hm[2]);
        var headerish = /सूची|स्तंभ|स्तम्भ|कॉलम|list|column/i.test(cand)
          || /[:：—–-]\s*$/.test(lr.trim()) || wordCount(cand) <= 3;
        if (cand && wordCount(cand) <= 5 && headerish && !/\d/.test(cand)) {
          var sepStrong = /[;।—–\n]\s*[^;।—–\n]*$/.test(lr);
          if (sepStrong || /सूची|स्तंभ|स्तम्भ|कॉलम|list|column/i.test(cand)) {
            items[0][items[0].length - 1] = hm[1]; header2 = cand;
          }
        }
      }
      if (!header2) {
        var lr3 = items[0][items[0].length - 1];
        var hm3 = lr3.match(/^(.*?)\s*\)\s*([^)]{2,50}?)\s*\(?\s*$/);
        if (hm3 && hm3[1].trim() && /सूची|स्तंभ|स्तम्भ|कॉलम|list|column/i.test(hm3[2]) && wordCount(hm3[2]) <= 6) {
          items[0][items[0].length - 1] = hm3[1]; header2 = matchCleanItem(hm3[2]);
        }
      }
    }
    /* Pehle column ka header intro ke aakhir me ("- Institution:" /
       "सूची-I (पद) –" / ": संप्रदाय") */
    var introClean = intro.replace(/[\s]+$/, '');
    var h1m = introClean.match(/^(.*?[:：;—–-])\s*((?:सूची|स्तंभ|स्तम्भ|कॉलम|list|column)(?:[-\s]?(?:I{1,2}|1|2|A|B|अ|ब|क|ख))?\s*(?:\([^)]{0,40}\))?)\s*[:：—–-]?\s*$/i)
      || introClean.match(/^(.*?[:：])\s*([^:：]{2,40}?)\s*[-—–]?\s*$/);
    if (h1m && h1m[1].trim() && wordCount(h1m[2]) <= 5 && MATCH_KW.test(h1m[1])) {
      header1 = matchCleanItem(h1m[2]); intro = h1m[1];
    }
    if (blockLR && !header2 && header1) {
      var lr2 = items[0][items[0].length - 1];
      var hm2 = lr2.match(/^(.*?),\s*([^,;।—–]{2,40}?)\s*$/);
      if (hm2 && hm2[1].trim() && wordCount(hm2[2]) <= 3 && !/\d/.test(hm2[2])) {
        items[0][items[0].length - 1] = hm2[1]; header2 = matchCleanItem(hm2[2]);
      }
    }
    var cleanItems = items.map(function (col) { return col.map(matchCleanItem); });
    if (cleanItems[0].some(function (x) { return !x; })
      || cleanItems[1].some(function (x) { return !x; })) return null;
    intro = intro.trim();
    /* Token-preservation: original ke saare shabd exactly ek baar —
       kuch ghata/badha to table nahi, purana richText */
    var rebuilt = [intro, header1, header2, suffix].join(' ') + ' ' +
      labels[0].join(' ') + ' ' + labels[1].join(' ') + ' ' +
      cleanItems[0].join(' ') + ' ' + cleanItems[1].join(' ');
    if (!matchSameTokens(text, rebuilt)) return null;
    return { intro: intro, header1: header1, header2: header2, labels: labels, items: cleanItems, suffix: suffix };
  }
  function matchHtml(text, options) {
    var p = null;
    try { p = parseMatch(text, options); } catch (e) { p = null; }
    if (!p) return richText(text);
    var html = '';
    if (p.intro) html += richText(p.intro);
    html += '<table class="match-table">';
    if (p.header1 || p.header2)
      html += '<thead><tr><th>' + richText(p.header1) + '</th><th>' + richText(p.header2) + '</th></tr></thead>';
    html += '<tbody>';
    var rows = Math.max(p.items[0].length, p.items[1].length);
    for (var r = 0; r < rows; r++) {
      html += '<tr><td>' + (p.items[0][r] ? '<b>' + window.esc(p.labels[0][r]) + '.</b> ' + richText(p.items[0][r]) : '') +
        '</td><td>' + (p.items[1][r] ? '<b>' + window.esc(p.labels[1][r]) + '.</b> ' + richText(p.items[1][r]) : '') + '</td></tr>';
    }
    html += '</tbody></table>';
    if (p.suffix) html += richText(p.suffix);
    return html;
  }
  /* Current Affairs hamesha Hindi se shuru (v300) — pichhle test me
     English chuna tha to bhi CA Hindi me khulega; test ke andar
     button se English dekh sakte ho, wo chunav CA ke liye save nahi
     hoga taaki agla CA phir Hindi se shuru ho. */
  var isCaTest = test.subject === 'current' || /^ca-/.test(test.id || '');
  var qlang = isCaTest ? 'hi'
    : ((window.Prefs && window.Prefs.get().qlang === 'en') ? 'en' : 'hi');
  function qView(q, idx) {
    var perm = (idx != null && optionPerms[idx]) || [0, 1, 2, 3];
    function permuted(opts) { return perm.map(function (oi) { return opts[oi]; }); }
    if (qlang !== 'en') { var hi = window.hiFor ? window.hiFor(q) : null;
      if (hi) return { q: hi.q, options: permuted(hi.options), en: false, missing: false, missingHi: false };
      /* Hindi mode me English prashn chup-chaap na ghuse — note lagega.
         English vishay ka prashn English hi rahega, uspar note nahi. */
      var missingHi = q.subject !== 'english' && window.storedEnglish && window.storedEnglish(q);
      return { q: q.q, options: permuted(q.options), en: false, missing: false, missingHi: !!missingHi }; }
    var en = window.enFor ? window.enFor(q) : null;
    if (en) return { q: en.q, options: permuted(en.options), en: true, missing: false, missingHi: false };
    /* English-origin sawal (Devanagari hi nahi) par 'anuvad uplabdh nahi' galat hai —
       missing tabhi jab asal text Hindi ho. */
    return { q: q.q, options: permuted(q.options), en: false, missingHi: false,
      missing: /[\u0900-\u097F]/.test(q.q || '') };
  }
  function langNoteHtml(v) {
    if (v && v.missing) return '<p class="lang-note">इस प्रश्न का English अनुवाद उपलब्ध नहीं है — मूल हिंदी प्रश्न दिख रहा है।</p>';
    if (v && v.missingHi) return '<p class="lang-note">इस प्रश्न का हिंदी अनुवाद उपलब्ध नहीं है — मूल English प्रश्न दिख रहा है।</p>';
    return '';
  }
  function langBtnHtml() {
    var btn = '<button type="button" class="btn ghost small" id="qlang-btn">' +
      (qlang === 'en' ? 'हिंदी में देखें' : 'English में देखें') + '</button>';
    /* v392: coverage imaandari — click se pehle pata ho kitne prashn
       dusri bhasha me milenge (English coverage bank me ~1/3 hai). */
    try {
      var tot = questions.length, have = 0;
      questions.forEach(function (q) {
        if (qlang === 'en') { if ((window.hiFor && window.hiFor(q)) || !(window.storedEnglish && window.storedEnglish(q))) have++; }
        else if (window.enFor && window.enFor(q)) have++;
      });
      if (tot && have < tot) btn += '<span class="lang-cover">इस test में ' + have + '/' + tot +
        ' प्रश्न ' + (qlang === 'en' ? 'हिंदी' : 'English') + ' में हैं (व्याख्या हिंदी में), बाकी मूल भाषा में दिखेंगे।</span>';
    } catch (e) {}
    return btn;
  }
  function bindLangBtn(rerender) {
    var b = document.getElementById('qlang-btn');
    if (!b) return;
    b.addEventListener('click', function () {
      var next = qlang === 'en' ? 'hi' : 'en'; var _live0=attemptLive,_fin0=finished;
      var apply = function () {
        if (submitting || attemptLive!==_live0 || finished!==_fin0) { b.disabled = false; return; }
        qlang = next;
        if (window.Prefs && !isCaTest) window.Prefs.set({ qlang: qlang });
        rerender();
      };
      var fail = function () { b.disabled = false; };
      b.disabled = true;
      /* Pack se khula test: dono bhasha ke anuvaad pack me hi hain,
         poori Hindi (2.56 MB) / English file toggle par nahi aayegi */
      if (window.packCovers && window.packCovers(test.qids)) apply();
      else if (next === 'en' && window.loadEnglish) window.loadEnglish().then(apply).catch(fail);
      else if (next === 'hi' && window.loadHindi) window.loadHindi().then(apply).catch(fail);
      else apply();
    });
  }

  function negText() {
    var base = test.negative > 0
      ? 'प्रत्येक गलत उत्तर पर −' + (Math.round(test.negative * 100) / 100) + ' अंक'
      : 'गलत उत्तर पर अंक नहीं कटेंगे';
    var omr = introOmr === null ? omrDefault() : introOmr;
    if (omr && !(isIA2023 && introIa === 'plain')) {
      var perQ = test.perQ || (test.marks / Math.max(1, questions.length));
      base += ' • E पर कटौती नहीं, बिल्कुल खाली पर −' + r2(perQ / 3) + ' अंक';
    }
    return base;
  }

  function microSheetHtml() {
    if (introStrict) return ''; /* Strict Mock me micro-sheet band */
    var notes = window.NOTES && test.subject && window.NOTES[test.subject];
    if (!notes || test.type !== 'topic') return '';
    var pts = [];
    notes.sections.forEach(function (sec) { sec.points.forEach(function (pt) { pts.push(pt); }); });
    return '<details class="micro-sheet"><summary> पहले ये पढ़ो — Concept Micro-Sheet (' +
      window.esc(window.subjectLabel(test.subject)) + ')</summary><ul class="note-points">' +
      pts.slice(0, 10).map(function (pt) { return '<li>' + window.esc(pt) + '</li>'; }).join('') +
      '</ul><p class="sub">पूरे notes <a href="coach.html#notes">चयन कोच</a> में हैं।</p></details>';
  }
  function showIntro() {
    var best = window.Store.bestFor(test.id);
    var past = window.Store.attemptsFor(test.id);
    var saved = loadSaved();
    if (!saved && readSaveMap()[test.id]) clearSaved(); /* qids badal gaye: purana save hatao */
    if (introOmr === null) introOmr = saved ? saved.omrMode : omrDefault();
    if (introRound === null) introRound = saved ? saved.roundMode : false;
    if (saved && saved.strictMode) introStrict = true; /* strict attempt resume me strict band nahi hoga */
    else if (introStrict === null) introStrict = saved ? saved.strictMode : test.type === 'mock';
    if (introIa === null) introIa = saved ? saved.iaMode : 'asal';
    if (isIA2023) introOmr = introIa === 'asal';
    if (isCet15) introOmr = true;
    var uu = window.testUniqueUnseen ? window.testUniqueUnseen(test)
      : { total: questions.length, unique: questions.length, unseen: questions.length, seen: 0 };
    var typeLabel = (window.TYPE_LABEL && window.TYPE_LABEL[test.type]) || test.type || '';
    var savedDone = saved ? saved.answers.filter(function (a) { return a >= 0; }).length : 0;
    var savedE = saved ? saved.eMarked.filter(Boolean).length : 0;
    var savedRemain = saved ? totalSec - saved.elapsedSec : 0;
    app.innerHTML =
      '<div class="panel" style="max-width:760px;margin:0 auto">' +
      '<div class="tags"><span class="tag ' + test.type + '">' + window.esc(typeLabel) + '</span>' +
      '<span class="tag">' + (window.EXAM_LABEL[test.exam] || test.exam || '') + '</span>' +
      (test.paper && test.paper !== typeLabel ? '<span class="tag topic">' + window.esc(test.paper) + '</span>' : '') + '</div>' +
      '<h2 style="margin:12px 0 6px">' + window.esc(test.title) + '</h2>' +
      (test.note ? '<p class="sub">' + window.esc(test.note) + '</p>' : '') +
      '<ul class="pattern">' +
      '<li><span>प्रश्न</span><b>' + questions.length + ' (unique ' + uu.unique + ')</b></li>' +
      '<li><span>नए / पहले देखे</span><b>' + uu.unseen + ' नए • ' + uu.seen + ' पहले देखे</b></li>' +
      (test.exam === 'police' && test.type === 'mock'
        ? '<li><span>आधिकारिक pattern</span><b>Part A 60 (Reasoning+Maths+Computer) • Part B 45 (GK/Science/CA/महिला-बाल) • Part C 45 (राजस्थान GK)</b></li>'
        : '') +
      '<li><span>कुल अंक</span><b>' + test.marks + '</b></li>' +
      '<li><span>समय</span><b>' + test.minutes + ' मिनट</b></li>' +
      '<li><span>नेगेटिव मार्किंग</span><b>' + negText() + '</b></li>' +
      (best ? '<li><span>आपका सर्वश्रेष्ठ स्कोर</span><b>' + window.esc(best.score) + '/' + window.esc(best.maxScore) + ' (' + window.esc(best.percent) + '%)</b></li>' : '') +
      '</ul>' +
      '<p>' + (isPyqTest
        ? '<b>PYQ असली पेपर के क्रम में है</b> — प्रश्न और विकल्प का क्रम नहीं बदलेगा।'
        : '<b>हर प्रयास में प्रश्न और विकल्प shuffle होंगे</b> — रटकर नहीं, समझकर हल करें। सही उत्तर A–D चारों में संतुलित variety से बँटे रहेंगे' +
          (test.exam === 'police' && test.type === 'mock' ? ' (Part A/B/C का क्रम बना रहेगा, shuffle part के अंदर होगा)' : '') + '।') + '</p>' +
      '<p>निर्देश: हर प्रश्न के 4 विकल्प हैं। प्रश्न पैलेट से किसी भी प्रश्न पर जा सकते हैं, doubt वाले प्रश्न को “Review के लिए चिह्नित” कर सकते हैं। समय समाप्त होते ही test अपने आप जमा हो जाएगा। अंत में हर प्रश्न का सही उत्तर और हिंदी व्याख्या मिलेगी। आपका attempt अपने आप save होता रहेगा — page बंद हो जाए तो यहीं से Resume कर सकते हैं।</p>' +
      '<div id="micro-sheet-slot">' + microSheetHtml() + '</div>' +
      (questions.length >= 50
        ? '<label class="omr-toggle"><input type="checkbox" id="round-toggle"' + (introRound ? ' checked' : '') + '>' +
          '<span><b>3-Round Mode (असली परीक्षा की रणनीति)</b><br><small>Round 1: सिर्फ़ पक्के प्रश्न • Round 2: 50-50 (Review चिह्नित) प्रश्न • ' +
          'Round 3: बचे सब पर E। OMR mode अपने आप चालू होगा।</small></span></label>'
        : '') +
      (test.type === 'mock'
        ? '<label class="omr-toggle"><input type="checkbox" id="strict-toggle"' + (introStrict ? ' checked' : '') + ((saved && saved.strictMode) ? ' disabled' : '') + '>' +
          '<span><b>Strict Mock Mode (असली परीक्षा जैसा)</b><br><small>Pause करने पर प्रश्न छिप जाएँगे और <b>timer नहीं रुकेगा</b> — break का समय भी गिना जाएगा। ' +
          'Concept Micro-Sheet भी बंद रहेगी। Full mock में यह default चालू है; चाहें तो बंद कर सकते हैं।</small></span></label>'
        : '') +
      (isIA2023
        ? '<div class="omr-toggle" style="cursor:default"><span><b>IA 2023 असली नियम — scoring विकल्प चुनें</b><br>' +
          '<label style="display:block;margin:8px 0"><input type="radio" name="ia-mode" value="asal"' + (introIa === 'asal' ? ' checked' : '') + '> ' +
          '<b>असली 2023 नियम (default):</b> गलत उत्तर पर <b>नेगेटिव नहीं</b>, E पर कटौती नहीं, बिल्कुल खाली पर प्रश्न के अंक का −1/3, 10% से ज़्यादा खाली = अयोग्य चेतावनी</label>' +
          '<label style="display:block;margin:8px 0"><input type="radio" name="ia-mode" value="plain"' + (introIa === 'plain' ? ' checked' : '') + '> ' +
          '<b>सिर्फ़ सही गिनती:</b> कोई कटौती नहीं — खाली/E पर भी 0, स्कोर = सही × प्रति-प्रश्न अंक</label>' +
          '<small>दोनों हिसाब result पर साथ दिखेंगे, ताकि असली नियम का असर साफ़ दिखे।</small></span></div>'
        : '') +
      '<label class="omr-toggle"><input type="checkbox" id="omr-toggle"' + (introOmr ? ' checked' : '') + ((isIA2023 || isCet15) ? ' disabled' : '') + '>' +
      '<span><b>OMR Option-E mode</b><br><small>' + (isCet15
        ? 'CET असली नियम: E विकल्प पक्का रहेगा, बंद नहीं होगा।'
        : 'हर प्रश्न में पाँचवाँ विकल्प E “प्रयास नहीं किया” मिलेगा। E भरने पर कटौती नहीं; बिल्कुल खाली छोड़ने पर प्रति प्रश्न −' +
          r2((test.perQ || (test.marks / questions.length)) / 3) + ' अंक (प्रश्न के अंक का 1/3) कटेगा — असली OMR नियम जैसा।') +
      '</small></span></label>' +
      '<div class="btn-row" style="align-items:center;margin-bottom:12px">' + langBtnHtml() + '</div>' +
      (saved
        ? '<div class="note resume-note"><b>अधूरा attempt मिला:</b> ' + savedDone + '/' + questions.length +
          ' उत्तर दिए' + (savedE ? ', ' + savedE + ' पर E चिह्नित' : '') + ', ' + window.fmtTime(savedRemain) +
          ' समय बचा है' + (saved.paused ? ' (Pause किया हुआ था)' : '') + '।</div>' +
          '<div class="btn-row intro-start-bar"><button class="btn saffron" id="resume-btn" type="button">Resume करें (' +
          savedDone + ' उत्तर दिए, ' + window.fmtTime(savedRemain) + ' समय बचा)</button>' +
          (saved.strictMode && savedRemain<=0 ? '' : '<button class="btn ghost" id="fresh-btn" type="button">नया शुरू करें</button>') +
          '<a class="btn ghost" href="tests.html">वापस test सूची</a></div>'
        : '<div class="btn-row intro-start-bar"><button class="btn saffron" id="start-btn" type="button">test शुरू करें</button>' +
          '<a class="btn ghost" href="tests.html">वापस test सूची</a></div>') +
      (past.length ? '<h3 style="margin-top:24px">पिछले प्रयास</h3><table class="analysis"><tr><th>तारीख़</th><th>स्कोर</th><th>सटीकता</th></tr>' +
        past.slice().reverse().map(function (a) {
          return '<tr><td>' + new Date(a.at).toLocaleString('hi-IN') + '</td><td>' + window.esc(a.score) + '/' + window.esc(a.maxScore) + '</td><td>' + ((a.correct || 0) + (a.wrong || 0) ? window.esc(a.accuracy) + '%' : '—') + '</td></tr>';
        }).join('') + '</table>' : '') +
      '</div>';
    var omrBox = document.getElementById('omr-toggle');
    if (omrBox) omrBox.addEventListener('change', function () { introOmr = omrBox.checked; });
    var strictBox = document.getElementById('strict-toggle');
    if (strictBox) strictBox.addEventListener('change', function () {
      introStrict = strictBox.checked; showIntro();
    });
    Array.prototype.forEach.call(document.querySelectorAll('input[name="ia-mode"]'), function (r) {
      r.addEventListener('change', function () {
        introIa = r.value; introOmr = introIa === 'asal';
        if (omrBox) omrBox.checked = introOmr;
      });
    });
    var roundBox = document.getElementById('round-toggle');
    if (roundBox) roundBox.addEventListener('change', function () {
      introRound = roundBox.checked;
      if (introRound && omrBox) { omrBox.checked = true; introOmr = true; }
    });
    var startBtn = document.getElementById('start-btn');
    if (startBtn) startBtn.addEventListener('click', function(){ if(startBtn.disabled)return; startBtn.disabled=true; startFresh(); });
    var resumeBtn = document.getElementById('resume-btn');
    if (resumeBtn) resumeBtn.addEventListener('click', function () { if(resumeBtn.disabled)return; resumeBtn.disabled=true; resumeSaved(loadSaved() || saved); });
    var freshBtn = document.getElementById('fresh-btn');
    if (freshBtn) freshBtn.addEventListener('click', function () { if(freshBtn.disabled)return; freshBtn.disabled=true; clearSaved(); startFresh(); });
    bindLangBtn(showIntro);
  }

  function startFresh() {
    questions = baseQuestions.slice();
    shuffleAttemptOrder();
    strictMode = !!introStrict;
    iaMode = introIa || 'asal';
    answers = questions.map(function () { return -1; });
    marked = questions.map(function () { return false; });
    seen = questions.map(function () { return false; });
    eMarked = questions.map(function () { return false; });
    cur = 0; elapsedBase = 0; paused = false; qTimes = questions.map(function () { return 0; }); qTimeStart = null; qTimeIdx = -1;
    omrMode = introOmr === null ? omrDefault() : introOmr;
    if (isIA2023) omrMode = iaMode === 'asal';
    roundMode = !!introRound; if (roundMode && !(isIA2023 && iaMode === 'plain')) omrMode = true; curRound = 1;
    startedWall = Date.now(); attemptId = (window.crypto&&crypto.randomUUID?crypto.randomUUID():'a'+Date.now()+'-'+Math.random().toString(36).slice(2));
    akToken = null; akDone = false; akServerScore = null;
    beginAttempt();
  }
  function resumeSaved(saved) {
    var byId = {};
    baseQuestions.forEach(function (q) { byId[q.id] = q; });
    questions = saved.orderQids.map(function (qid) { return byId[qid]; }).filter(Boolean);
    if (questions.length !== baseQuestions.length) questions = baseQuestions.slice();
    optionPerms = saved.optionPerms;
    strictMode = introStrict === null ? saved.strictMode : !!introStrict;
    iaMode = introIa || saved.iaMode || 'asal';
    answers = saved.answers.slice(); marked = saved.marked.slice();
    seen = saved.seen.slice(); eMarked = saved.eMarked.slice();
    cur = saved.cur; elapsedBase = saved.elapsedSec; paused = saved.paused;
    attemptId = saved.attemptId || (window.crypto&&crypto.randomUUID?crypto.randomUUID():'a'+Date.now()); qTimes = (saved.qTimes || questions.map(function () { return 0; })).slice(); qTimeStart = null; qTimeIdx = -1;
    akToken = saved.akToken || null; akDone = false; akServerScore = null;
    omrMode = introOmr === null ? saved.omrMode : introOmr;
    if (isIA2023) omrMode = iaMode === 'asal';
    roundMode = introRound === null ? saved.roundMode : !!introRound; curRound = saved.curRound || 1;
    if (roundMode && !(isIA2023 && iaMode === 'plain')) omrMode = true;
    if (!omrMode) eMarked = questions.map(function () { return false; });
    startedWall = saved.startedWall || Date.now();
    beginAttempt();
  }

  function start2() {
    var qa = document.getElementById('q-area');
    var topBefore = qa ? qa.getBoundingClientRect().top : null;
    var row = app.querySelector('.btn-row');
    if (row) row.innerHTML = langBtnHtml();
    bindLangBtn(function () { start2(); });
    renderQ(); renderPalette();
    if (qa && topBefore !== null) window.scrollBy(0, qa.getBoundingClientRect().top - topBefore);
    var nb = document.getElementById('qlang-btn');
    if (nb) nb.focus({ preventScroll: true });
  }
  function beginAttempt() {
    if (otherTabLive()) {
      app.innerHTML = '<div class="empty"><h2>यह test दूसरे tab में चल रहा है</h2><p>एक ही test दो tab में एक साथ नहीं चलेगा — दूसरे tab से जारी रखो, या वह tab बंद करके 15 सेकंड बाद यहाँ खोलो।</p><p><a class="btn" href="tests.html">test series देखें</a></p></div>';
      return;
    }
    attemptLive = true; finished = false; submitting = false;
    /* Answer-Key pilot: server token peeche se lo, test rukega nahi.
       Token na mile to submit par helper ek baar phir koshish karega,
       phir bhi na mile to local score hi chalega (dual-path). */
    if (!akToken && window.AnswerKey && AnswerKey.enabledFor(test)) {
      AnswerKey.start(test, omrMode, attemptId).then(function (r) {
        if (r && r.token && attemptLive && !finished) { akToken = r.token; saveAttempt(); }
      });
    }
    armBackGuard();
    startedAt = startedWall;
    segmentStart = (paused && !strictMode) ? null : Date.now();
    document.getElementById('attempt-head').hidden = false;
    document.getElementById('attempt-title').textContent = test.title;
    var negEl = document.getElementById('attempt-neg');
    if (negEl) negEl.textContent = isCet15 ? '' : 'नेगेटिव मार्किंग: ' + negText();
    app.innerHTML =
      '<div class="btn-row" style="align-items:center;margin-bottom:12px">' + langBtnHtml() + '</div>' +
      '<div class="attempt-grid"><div id="q-area"></div>' +
      '<aside class="palette-card"><b>प्रश्न पैलेट</b><div class="palette" id="palette"></div>' +
      '<div class="legend">' +
      '<span><i style="background:#047857"></i>उत्तर दिया</span>' +
      (omrMode ? '<span><i style="background:#7c5cbf"></i>E चिह्नित (प्रयास नहीं किया)</span>' : '') +
      '<span><i style="background:#F59E0B"></i>Review के लिए चिह्नित</span>' +
      '<span><i style="background:linear-gradient(135deg,#047857 50%,#F59E0B 50%)"></i>उत्तर दिया + Review चिह्नित</span>' +
      '<span><i class="lg-cur"></i>अभी का प्रश्न</span>' +
      '<span><i style="background:#a9cdec"></i>देखा, उत्तर नहीं दिया</span>' +
      '<span><i></i>अभी देखा नहीं</span></div>' +
      '<p id="pal-summary" style="font-size:14px;color:var(--muted)"></p>' +
      (roundMode ? '<div class="round-bar" id="round-bar"></div>' : '') +
      '<p class="sub" style="margin:8px 0 0">Pause और जमा ऊपर की पट्टी से होगा — एक ही जगह।</p></aside></div>' +
      '<div class="sticky-bar" id="sticky-bar">' +
      '<button class="btn ghost small" id="sticky-prev" type="button">← पिछला</button>' +
      '<span class="sticky-info" id="sticky-info"></span>' +
      '<button class="btn small" id="sticky-next" type="button">अगला →</button></div>';
    document.body.classList.add('attempt-live');
    document.getElementById('sticky-prev').addEventListener('click', function () { goTo(cur - 1); });
    document.getElementById('sticky-next').addEventListener('click', function () {
      if (cur < questions.length - 1) goTo(cur + 1);
    });
    renderRoundBar();
    bindLangBtn(function () { start2(); });
    renderQ(); renderPalette(); tick(); startQTime();
    clearInterval(timerInt); clearInterval(autosaveInt);
    timerInt = setInterval(tick, 1000);
    autosaveInt = setInterval(saveAttempt, 2000);
    updatePauseUi();
    saveAttempt();
    window.scrollTo(0, 0);
  }

  function updatePauseUi() {
    var bg = document.getElementById('pause-bg');
    if (bg) {
      bg.classList.toggle('show', !!(attemptLive && paused && !finished));
      bg.classList.toggle('strict', !!strictMode);
    }
    document.body.classList.toggle('strict-paused', !!(strictMode && paused && attemptLive && !finished));
    var title = document.getElementById('pause-title');
    var text = document.getElementById('pause-text');
    if (title) title.textContent = strictMode ? 'Strict Mock — Break (प्रश्न छिपे हैं)' : 'test Pause है';
    if (text) text.textContent = strictMode
      ? 'प्रश्न छिपा दिए गए हैं, लेकिन timer चल रहा है — असली परीक्षा में break का समय भी गिना जाता है। तैयार हों तो Resume करें।'
      : 'Timer रुका हुआ है और आपका attempt save हो गया है। तैयार हों तो Resume करें — समय वहीं से आगे बढ़ेगा जहाँ रुका था।';
    var pt = document.getElementById('pause-top');
    if (pt) pt.textContent = paused ? 'Resume करें' : (strictMode ? 'Break (timer चलेगा)' : 'Pause करें');
  }
  function pauseAttempt() {
    if (!attemptLive || finished || paused || submitting) return;
    if (!strictMode) { elapsedBase = elapsedSecNow(); segmentStart = null; }
    /* Strict: segmentStart chalta rehta hai — timer nahi rukta */
    flushQTime();
    paused = true;
    updatePauseUi(); tick(); saveAttempt();
  }
  function resumeAttempt() {
    if (!attemptLive || finished || !paused) return;
    paused = false;
    if (!strictMode) segmentStart = Date.now();
    updatePauseUi(); tick(); startQTime(); saveAttempt();
  }
  var pauseTopBtn = document.getElementById('pause-top');
  if (pauseTopBtn) pauseTopBtn.addEventListener('click', function () {
    if (paused) resumeAttempt(); else pauseAttempt();
  });
  var pauseResumeBtn = document.getElementById('pause-resume');
  if (pauseResumeBtn) pauseResumeBtn.addEventListener('click', resumeAttempt);

  function tick() {
    remain = totalSec - Math.floor(elapsedSecNow());
    var el = document.getElementById('timer');
    if (el) {
      el.textContent = window.fmtTime(Math.max(0, remain));
      el.classList.toggle('low', remain <= 300);
    }
    if ((!paused || strictMode) && remain <= 0 && !finished) finish(true);
  }

  function goTo(i) {
    if (paused || submitting) return;
    if (i < 0 || i >= questions.length) return;
    flushQTime();
    cur = i; renderQ(); renderPalette(); startQTime(); saveAttempt();
    /* Palette mobile par prashn ke neeche hai — number dabane par prashn
       screen ke bahar reh jata tha. Prashn ko upar lao. */
    var qa = document.getElementById('q-area');
    if (qa && qa.getBoundingClientRect().top < 0) {
      qa.scrollIntoView({ block: 'start' });
    }
  }

  function renderQ() {
    var q = questions[cur];
    var v = qView(q, cur);
    seen[cur] = true;
    document.getElementById('q-area').innerHTML =
      '<div class="qcard"><div class="qnum">प्रश्न ' + (cur + 1) + ' / ' + questions.length +
      ' • ' + window.esc(qLabel(q)) +
      (q.source && q.source !== 'practice' ? ' • <span class="tag pyq">' + window.esc(window.cleanSource ? window.cleanSource(q.source) : q.source) + '</span>' : '') +
      (q.caMonth ? ' • <span class="tag topic">CA अभ्यास: ' + window.esc(q.caMonth) + '</span>' : '') +
      (window.AppF ? window.AppF.qChips(q) : '') + '</div>' +
      langNoteHtml(v) +
      '<div class="qtext"' + (v.en ? ' lang="en"' : '') + '>' + matchHtml(v.q, v.options) + '</div>' + (window.renderFigure ? window.renderFigure(q) : '') +
      '<div class="opts" role="group" aria-label="विकल्प"' + (v.en ? ' lang="en"' : '') + '>' + v.options.map(function (o, di) {
        var oi = optionPerms[cur][di];
        return '<button type="button" class="opt' + (answers[cur] === oi ? ' sel' : '') + '" data-i="' + oi + '" aria-pressed="' + (answers[cur] === oi) + '">' +
          '<span class="letter">' + LETTERS[di] + (answers[cur] === oi ? ' ✓' : '') + '</span><span>' + richText(o) + '</span></button>';
      }).join('') +
      (omrMode
        ? '<button type="button" class="opt e-opt' + (eMarked[cur] ? ' sel' : '') + '" data-e="1" aria-pressed="' + !!eMarked[cur] + '">' +
          '<span class="letter">E</span><span>प्रयास नहीं किया (E)</span></button>'
        : '') +
      '</div>' +
      '<div class="qnav">' +
      '<button class="btn ghost small" id="prev-btn" type="button"' + (cur === 0 ? ' disabled' : '') + '>← पिछला</button>' +
      '<button class="btn ghost small" id="clear-btn" type="button">उत्तर साफ़ करें</button>' +
      '<button class="btn ghost small" id="mark-btn" type="button">' + (marked[cur] ? 'चिह्न हटाएँ' : 'Review के लिए चिह्नित करें') + '</button>' +
      (window.AppF ? window.AppF.reportBtn(q.id) : '') +
      '<span style="flex:1"></span>' +
      (cur < questions.length - 1
        ? '<button class="btn small" id="next-btn" type="button">अगला →</button>'
        : '<span class="sub" style="align-self:center">आख़िरी प्रश्न — जमा ऊपर की पट्टी से करें ↑</span>') +
      '</div></div>';

    Array.prototype.forEach.call(document.querySelectorAll('.opt'), function (b) {
      b.addEventListener('click', function () {
        if (paused || submitting || finished) return;
        var wasE = !!b.getAttribute('data-e'), wasI = b.getAttribute('data-i');
        if (wasE) { answers[cur] = -1; eMarked[cur] = true; }
        else { answers[cur] = parseInt(wasI, 10); eMarked[cur] = false; }
        renderQ(); renderPalette(); saveAttempt();
        var nb = document.querySelector(wasE ? '.opt[data-e]' : '.opt[data-i="' + wasI + '"]');
        if (nb) nb.focus({ preventScroll: true }); /* keyboard/SR focus body par na gire */
      });
    });
    var prev = document.getElementById('prev-btn');
    if (prev) prev.addEventListener('click', function () { goTo(cur - 1); });
    var next = document.getElementById('next-btn');
    if (next) next.addEventListener('click', function () { goTo(cur + 1); });
    document.getElementById('clear-btn').addEventListener('click', function () {
      if (paused || submitting || finished) return;
      answers[cur] = -1; eMarked[cur] = false; renderQ(); renderPalette(); saveAttempt();
    });
    document.getElementById('mark-btn').addEventListener('click', function () {
      if (paused || submitting || finished) return;
      marked[cur] = !marked[cur]; renderQ(); renderPalette(); saveAttempt();
    });
    if (window.AppF) window.AppF.bindReports(document.getElementById('q-area'));
    var sp = document.getElementById('sticky-prev'), sn = document.getElementById('sticky-next'),
        si = document.getElementById('sticky-info');
    if (sp) sp.disabled = cur === 0;
    if (sn) { sn.textContent = cur < questions.length - 1 ? 'अगला →' : 'आख़िरी प्रश्न'; sn.disabled = cur >= questions.length - 1; }
    if (si) si.textContent = (cur + 1) + ' / ' + questions.length;
  }

  function renderRoundBar() {
    var bar = document.getElementById('round-bar');
    if (!bar || !roundMode) return;
    var unans = answers.filter(function (a, i) { return a === -1 && !eMarked[i]; }).length;
    var fifty = marked.filter(function (m, i) { return m && answers[i] === -1 && !eMarked[i]; }).length;
    bar.innerHTML = '<b>3-Round Mode — अभी Round ' + curRound + '</b>' +
      '<div class="btn-row" style="margin-top:8px">' +
      '<button type="button" class="btn small' + (curRound === 1 ? ' saffron' : ' ghost') + '" data-round="1">Round 1: पक्के</button>' +
      '<button type="button" class="btn small' + (curRound === 2 ? ' saffron' : ' ghost') + '" data-round="2">Round 2: 50-50 (' + fifty + ')</button>' +
      '<button type="button" class="btn small' + (curRound === 3 ? ' saffron' : ' ghost') + '" data-round="3">Round 3: बचे ' + unans + ' पर E</button></div>' +
      '<small>50-50 प्रश्नों को "Review के लिए चिह्नित" करें — Round 2 में वही खुलेंगे।</small>';
    Array.prototype.forEach.call(bar.querySelectorAll('[data-round]'), function (b) {
      b.addEventListener('click', function () {
        var r = parseInt(b.getAttribute('data-round'), 10);
        if (r === 3) {
          var left = answers.filter(function (a, i) { return a === -1 && !eMarked[i]; }).length;
          var doRound3 = function () {
            answers.forEach(function (a, i) { if (a === -1 && !eMarked[i]) eMarked[i] = true; });
            curRound = 3; renderQ(); renderPalette(); saveAttempt();
          };
          if (!left) doRound3();
          else window.PYQDialog.confirm('Round 3: बचे हुए ' + left + ' प्रश्नों पर E भर दें? (कटौती नहीं लगेगी)', { yesLabel: 'हाँ, E भरो' })
            .then(function (ok) { if (ok) doRound3(); });
        } else if (r === 2) {
          curRound = 2;
          var first = -1;
          marked.forEach(function (m, i) { if (first === -1 && m && answers[i] === -1 && !eMarked[i]) first = i; });
          if (first === -1) answers.forEach(function (a, i) { if (first === -1 && a === -1 && !eMarked[i]) first = i; });
          renderRoundBar(); saveAttempt();
          if (first !== -1) goTo(first);
        } else { curRound = 1; renderRoundBar(); saveAttempt(); }
      });
    });
  }
  function renderPalette() {
    var pal = document.getElementById('palette');
    if (!pal) return;
    var hadFocus = pal.contains(document.activeElement);
    pal.innerHTML = questions.map(function (_, i) {
      var cls = 'pal' +
        (answers[i] >= 0 ? ' answered' : (eMarked[i] ? ' e-marked' : (seen[i] ? ' seen' : ''))) +
        (marked[i] ? ' marked' : '') + (i === cur ? ' current' : '');
      var st = (answers[i] >= 0 ? 'उत्तर दिया' : (eMarked[i] ? 'E चिह्नित' : (seen[i] ? 'देखा, उत्तर नहीं दिया' : 'अभी देखा नहीं'))) +
        (marked[i] ? ', Review चिह्नित' : '') + (i === cur ? ', अभी का प्रश्न' : '');
      return '<button type="button" class="' + cls + '" data-i="' + i + '" aria-label="प्रश्न ' + (i + 1) + ', ' + st + '"' +
        (i === cur ? ' aria-current="true"' : '') + '>' + (i + 1) + '</button>';
    }).join('');
    if (hadFocus && pal.children[cur]) pal.children[cur].focus({ preventScroll: true });
    Array.prototype.forEach.call(pal.children, function (b) {
      b.addEventListener('click', function () { goTo(parseInt(b.getAttribute('data-i'), 10)); });
    });
    var curBtn = pal.children[cur];
    if (curBtn && pal.scrollHeight > pal.clientHeight &&
        (curBtn.offsetTop < pal.scrollTop || curBtn.offsetTop + curBtn.offsetHeight > pal.scrollTop + pal.clientHeight)) {
      pal.scrollTop = Math.max(0, curBtn.offsetTop - pal.clientHeight / 2);
    }
    var done = answers.filter(function (a) { return a >= 0; }).length;
    var eCount = eMarked.filter(Boolean).length;
    renderRoundBar();
    document.getElementById('pal-summary').textContent =
      'उत्तर दिए: ' + done + (omrMode ? ' • E चिह्नित: ' + eCount : '') +
      ' • Review चिह्नित: ' + marked.filter(Boolean).length +
      ' • बाकी: ' + (questions.length - done - (omrMode ? eCount : 0));
  }

  function askSubmit() {
    if (paused || submitting || finished || !attemptLive) return;
    var done = answers.filter(function (a) { return a >= 0; }).length;
    var eCount = eMarked.filter(Boolean).length;
    var blank = questions.length - done - eCount;
    var perQ = test.perQ || (test.marks / questions.length);
    var msg = 'आपने ' + questions.length + ' में से ' + done + ' प्रश्नों के उत्तर दिए हैं';
    if (omrMode) {
      msg += ', ' + eCount + ' पर E चिह्नित किया है और ' + blank + ' बिल्कुल खाली हैं।' +
        (blank > 0
          ? ' बिल्कुल खाली प्रश्नों पर प्रति प्रश्न −' + r2(perQ / 3) + ' (कुल −' + r2(blank * perQ / 3) +
            ') अंक कटेगा; E चिह्नित पर कटौती नहीं होगी।'
          : ' कोई प्रश्न बिल्कुल खाली नहीं है — OMR कटौती नहीं लगेगी।') +
        (blank > questions.length * 0.1
          ? ' चेतावनी: 10% से ज़्यादा प्रश्न खाली हैं — असली OMR में यह अयोग्यता का कारण बन सकता है, E भरना बेहतर है।'
          : '');
    } else {
      msg += '।';
    }
    document.getElementById('confirm-text').textContent =
      msg + ' जमा करने के बाद उत्तर बदले नहीं जा सकेंगे।';
    document.getElementById('confirm-bg').classList.add('show');
  }
  document.getElementById('confirm-no').addEventListener('click', function () {
    document.getElementById('confirm-bg').classList.remove('show');
  });
  document.getElementById('confirm-yes').addEventListener('click', function () { if (submitting || finished) return;
    document.getElementById('confirm-bg').classList.remove('show');
    finish(false);
  });
  document.getElementById('submit-top').addEventListener('click', askSubmit);

  document.addEventListener('keydown', function (e) {
    if (!attemptLive || finished || paused || submitting) return;
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
    var confirmBg = document.getElementById('confirm-bg');
    if (confirmBg && confirmBg.classList.contains('show')) return;
    var backBg=document.getElementById('back-bg'); if(backBg&&backBg.classList.contains('show'))return;
    if (e.key >= '1' && e.key <= '4') {
      answers[cur] = optionPerms[cur][parseInt(e.key, 10) - 1]; eMarked[cur] = false;
      renderQ(); renderPalette(); saveAttempt();
    }
    if (omrMode && (e.key === '5' || e.key === 'e' || e.key === 'E')) {
      answers[cur] = -1; eMarked[cur] = true;
      renderQ(); renderPalette(); saveAttempt();
    }
    if (e.key === 'ArrowRight') goTo(cur + 1);
    if (e.key === 'ArrowLeft') goTo(cur - 1);
  });

  function finish(auto) {
    if (finished || submitting) return;
    submitting = true;
    var sb = document.getElementById('submit-top');
    if (sb) { sb.disabled = true; sb.textContent = 'जमा हो रहा है…'; sb.setAttribute('aria-busy','true'); }
    if (!lazyResultDone && (!window.Coach || !window.Guide8 || !window.F389)) {
      /* Result script abhi raaste me hain — record surakshit rakhne ke
         liye unke aate hi finish dobara; timer-auto par bhi yahi. */
      loadResultScripts().then(function () { submitting = false; finish(auto); });
      return;
    }
    /* Answer-Key pilot: pehle server score + kunji, phir wahi purana
       finish. Server na mile to bhi finish local kunji se chalega —
       result kabhi nahi rukta. Ek hi baar koshish (akDone). */
    if (!akDone && window.AnswerKey && AnswerKey.enabledFor(test)) {
      akDone = true;
      AnswerKey.submit(test, akToken, questions, answers, eMarked, omrMode)
        .then(function (r) {
          if (r) { AnswerKey.mergeResult(questions, r); akServerScore = r.score; }
          submitting = false; finish(auto);
        });
      return;
    }
    try { if (window.RPYQAnalytics) window.RPYQAnalytics.track('mock_test_submitted', { question_count: questions.length, source_page: 'test' }); } catch (e) {}
    flushQTime();
    var finalElapsed = elapsedSecNow();
    finished = true; attemptLive = false; paused = false;
    hideBackModal();
    if (backGuardArmed) {
      backGuardArmed = false;
      leavingTest = true; /* guard entry chup-chaap paar karo, result yahin rahe */
      try { history.back(); } catch (e) {}
      setTimeout(function () { leavingTest = false; }, 300);
    }
    document.body.classList.remove('attempt-live', 'strict-paused');
    clearInterval(timerInt); clearInterval(autosaveInt);
    /* v408 P0: clearSaved addAttempt ki pushti ke BAAD — pehle hatane se quota/crash par attempt kho jaata tha */
    var confirmBg2 = document.getElementById('confirm-bg');
    if (confirmBg2) confirmBg2.classList.remove('show'); /* timer-auto-submit par modal result ke upar na ruke */
    updatePauseUi();
    document.getElementById('attempt-head').hidden = true;
    var timeTaken = Math.min(totalSec, Math.floor(finalElapsed));
    var correct = 0, wrong = 0, skipped = 0, wrongIds = [], rightIds = [], skippedIds = [];
    var bySubject = {};
    questions.forEach(function (q, i) {
      var subjKey = q.subject === 'maths' ? 'numeracy' : q.subject; var s = bySubject[subjKey] || (bySubject[subjKey] = { total: 0, correct: 0, wrong: 0, skipped: 0, e: 0 });
      s.total++;
      if (answers[i] === -1) { skipped++; s.skipped++; if (omrMode && eMarked[i]) s.e++; skippedIds.push(q.id); }
      else if (answers[i] === q.answer) { correct++; s.correct++; rightIds.push(q.id); }
      else { wrong++; s.wrong++; wrongIds.push(q.id); }
    });
    var perQ = test.perQ || (test.marks / questions.length);
    /* OMR Option-E scoring: E par koi katauti nahi; bilkul blank (na answer na E)
       par perQ/3 katauti — ye test.negative (galat answer) se alag hai. */
    var eCount = omrMode ? eMarked.filter(Boolean).length : 0;
    var blank = Math.max(0, skipped - eCount);
    var omrPenaltyPerQ = omrMode ? perQ / 3 : 0;
    var omrPenaltyTotal = r2(blank * omrPenaltyPerQ);
    var negExact = test.negative; [3,4].forEach(function(d){ if (Math.abs(test.negative - perQ/d) < 0.02) negExact = perQ/d; }); var score = r2(correct * perQ - wrong * negExact - blank * omrPenaltyPerQ);
    var percent = Math.round((score / test.marks) * 1000) / 10;
    /* Pilot jaanch: server score local se milna chahiye. Mel na khaaye
       to student ko local hi dikhta hai, farq sirf console/record me. */
    if (akServerScore != null && Math.abs(akServerScore - score) > 0.005 && window.console) {
      console.warn('AnswerKey score mel nahi:', test.id, 'server', akServerScore, 'local', score);
    }
    var attempted = correct + wrong;
    /* Sateekta = kul prashnon me sahi (1/25 par 100% wala bhram nahi);
       prayas-ki-sateekta alag se Negative Analyzer me dikhti hai. */
    var accuracy = attempted ? Math.round((correct / attempted) * 1000) / 10 : 0; var accuracyTotal = questions.length ? Math.round((correct / questions.length) * 1000) / 10 : 0;

    var timeA = window.F389 ? window.F389.timeAnalysis(test, questions, answers, qTimes, timeTaken, totalSec) : null;
    /* wrong-retry bhi asal kaam hai (v168 P1): attempt save hoga tabhi
       mission ka revision kadam aur streak use gin payenge. */
    var addedAttempt = window.Store.addAttempt({
      testId: test.id, title: test.title, at: Date.now(), score: score, maxScore: test.marks,
      percent: percent, correct: correct, wrong: wrong, skipped: skipped,
      eMarked: omrMode ? eCount : 0, blank: blank, omrPenalty: omrPenaltyTotal,
      accuracy: accuracy, accuracyTotal: accuracyTotal, timeTaken: timeTaken, bySubject: bySubject, roundMode: roundMode,
      timeBySubject: timeA ? timeA.subjects : null,
      strictMode: strictMode, iaMode: isIA2023 ? iaMode : null,
      attemptId: attemptId || (window.crypto&&crypto.randomUUID?crypto.randomUUID():'a'+Date.now()),
      qids: questions.map(function(q){return q.id;}), answers: answers.slice(), eMarkedArr: eMarked.slice(), optionPerms: optionPerms.map(function(x){return x.slice();}),
      perQ: perQ, negative: test.negative, exam: test.exam||null, type: test.type||null, auto: !!auto, akServerScore: akServerScore
    });
    if (addedAttempt !== null) clearSaved(); /* save pusht tabhi in-progress hatao */
    try { history.replaceState(null, '', 'test.html?id=' + encodeURIComponent(test.id) + '&result=' + encodeURIComponent(attemptId || '')); } catch (e) {}
    try { if (window.Auth && Auth.scheduleSync) Auth.scheduleSync(); } catch (e) {}
    if (addedAttempt === true && timeA && window.F389) { window.F389.saveTimeAnalysis(timeA); window.F389.markDone(questions, answers); }
    if (addedAttempt === true && window.AppF) window.AppF.recordFinish(test, percent);
    if (addedAttempt === true && window.Coach) {
      window.Coach.recordResult(test, questions, answers, eMarked);
    }
    if (addedAttempt === true && window.Guide8) window.Guide8.recordResult(questions, answers, eMarked);
    if (!window.Coach) {
      window.Store.addWrong(wrongIds);
      window.Store.removeWrong(rightIds);
    }
    if (window.Store.addSkipped) {
      window.Store.addSkipped(skippedIds);
      window.Store.removeSkipped(rightIds.concat(wrongIds));
    }

    function cet15ReportHtml() {
      /* Bucket kram test.bucketQuota se; qids usi kram me bane hain,
         shuffle se pehle ka kram baseQuestions me hai. */
      var bucketOf = {}, pos = 0;
      (test.bucketQuota || []).forEach(function (bq) {
        for (var k = 0; k < bq[1] && pos < baseQuestions.length; k++, pos++) bucketOf[baseQuestions[pos].id] = bq[0];
      });
      var byB = {}, byTopic = {};
      questions.forEach(function (q, i) {
        var b = bucketOf[q.id] || window.subjectLabel(q.subject);
        var d = byB[b] || (byB[b] = { total: 0, correct: 0, wrong: 0, e: 0, blank: 0 });
        d.total++;
        if (answers[i] === -1) { if (eMarked[i]) d.e++; else d.blank++; }
        else if (answers[i] === q.answer) d.correct++; else d.wrong++;
        if (answers[i] !== q.answer) {
          var tk = b + ' — ' + (q.topic || '');
          byTopic[tk] = (byTopic[tk] || 0) + 1;
        }
      });
      var brows = Object.keys(byB).map(function (b) {
        var d = byB[b];
        var ank = Math.round((d.correct * perQ - d.wrong * test.negative - d.blank * (perQ / 3)) * 100) / 100;
        return { b: b, d: d, ank: ank, pct: d.total ? d.correct / d.total : 0 };
      }).sort(function (a, c) { return a.pct - c.pct; });
      var weak = brows.slice(0, 3).map(function (r) { return r.b; }).join(', ');
      var weakTopics = Object.keys(byTopic).sort(function (a, c) { return byTopic[c] - byTopic[a]; }).slice(0, 5);
      var nextDay = (test.day || 0) + 1;
      return '<div class="panel" style="margin-bottom:20px"><h3>CET 15 दिन Challenge — दिन ' + test.day + ' report</h3>' +
        '<p>सही <b>' + correct + '</b> • गलत <b>' + wrong + '</b> • E <b>' + eCount + '</b> • खाली <b>' + blank + '</b> — गलत और E वाले प्रश्न आपकी <b>गलती Notebook</b> में अपने आप जुड़ गए हैं, revision वहीं से होगा।</p>' +
        '<table class="analysis"><tr><th>खंड</th><th>सही</th><th>गलत</th><th>E/खाली</th><th>अंक</th></tr>' +
        brows.map(function (r) {
          return '<tr><td>' + window.esc(r.b) + '</td><td>' + r.d.correct + '/' + r.d.total + '</td><td>' + r.d.wrong +
            '</td><td>' + r.d.e + '/' + r.d.blank + '</td><td>' + r.ank + '</td></tr>';
        }).join('') + '</table>' +
        '<p><b>कमज़ोर खंड:</b> ' + window.esc(weak) + (weakTopics.length ? '<br><b>कमज़ोर topic:</b> ' + window.esc(weakTopics.join(' • ')) : '') + '</p>' +
        (nextDay <= 15
          ? '<p><b>कल का लक्ष्य:</b> दिन ' + nextDay + ' का mock — उससे पहले आज की गलती Notebook दोहराओ। <a class="btn small" href="test.html?id=mock-cet15-' + (nextDay < 10 ? '0' : '') + nextDay + '">दिन ' + nextDay + ' mock खोलो →</a></p>'
          : '<p><b>Challenge पूरा!</b> अब गलती Notebook के सारे प्रश्न दोहराकर एक full mock फिर दो।</p>') +
        '<p class="sub">© 2026 PYQ Ghar | www.pyqghar.com | Telegram: t.me/Pyqghar | Vishal Vaishnav</p></div>';
    }
    var rows = Object.keys(bySubject).sort(function (a, b) {
      return (bySubject[a].correct / bySubject[a].total) - (bySubject[b].correct / bySubject[b].total);
    }).map(function (s) {
      var d = bySubject[s], pct = Math.round((d.correct / d.total) * 100);
      return '<tr><td>' + window.esc(window.subjectLabel(s)) + '</td><td>' + d.correct + '/' + d.total +
        '</td><td>' + d.wrong + '</td><td>' + d.skipped + '</td>' +
        '<td><div class="bar"><i style="width:' + pct + '%"></i></div></td><td>' + pct + '%</td></tr>';
    }).join('');

    var solFilter = 'all';
    /* v409 chunk-render: 150 hal ek saath banane se result page phone par
       bhaari padta tha. Pehle 30, 'aur hal dikhao' se 30-30 aur.
       Filter/lang badle to 30 par reset; option-why der se aaye to
       student jitna khol chuka hai utna bana rehta hai. Print se pehle
       saare hal render ho jaate hain (beforeprint), print ke baad wapas. */
    var SOL_CHUNK = 30, solShown = SOL_CHUNK;
    function solKind(i) { return answers[i] === -1 ? 'skip' : (answers[i] === questions[i].answer ? 'ok' : 'no'); }
    function solIndexes() {
      var out = [];
      questions.forEach(function (q, i) { if (solFilter === 'all' || solKind(i) === solFilter) out.push(i); });
      return out;
    }
    function solutionsHtml() {
      var idxs = solIndexes();
      var shown = idxs.slice(0, solShown);
      var body = shown.map(function (i) { var q = questions[i];
      var verdict = answers[i] === -1
        ? (eMarked[i] ? '<span class="verdict skip">E — प्रयास नहीं किया</span>'
           : '<span class="verdict skip">छोड़ा गया' + (omrMode ? ' (खाली: −' + r2(omrPenaltyPerQ) + ')' : '') + '</span>')
        : answers[i] === q.answer ? '<span class="verdict ok">सही</span>' : '<span class="verdict no">गलत</span>';
      var v = qView(q, i);
      return '<div class="sol"><div class="qnum">प्रश्न ' + (i + 1) + ' • ' + window.esc(qLabel(q)) + ' ' + verdict +
        (q.source && q.source !== 'practice' ? ' <span class="tag pyq">' + window.esc(window.cleanSource ? window.cleanSource(q.source) : q.source) + '</span>' : '') +
        (q.caMonth ? ' <span class="tag topic">CA अभ्यास: ' + window.esc(q.caMonth) + '</span>' : '') +
        (window.AppF ? window.AppF.qChips(q) : '') + '</div>' + langNoteHtml(v) +
        '<div class="qtext">' + matchHtml(v.q, v.options) + '</div>' + (window.renderFigure ? window.renderFigure(q) : '') +
        '<div class="opts">' + v.options.map(function (o, di) {
          var oi = optionPerms[i][di];
          var cls = 'opt' + (oi === q.answer ? ' correct' : (oi === answers[i] ? ' wrong' : ''));
          return '<div class="' + cls + '"><span class="letter">' + LETTERS[di] + '</span><span>' + richText(o) + '</span></div>';
        }).join('') +
        (omrMode && eMarked[i]
          ? '<div class="opt e-opt sel"><span class="letter">E</span><span>प्रयास नहीं किया (E) — आपने यही चुना था, कटौती नहीं</span></div>'
          : '') +
        '</div>' +
        (window.Guide8 ? window.Guide8.basicHtml(q, answers[i])
          : '<div class="expl"><b>व्याख्या:</b> ' + richText(window.cleanExplanation ? window.cleanExplanation(q.explanation) : q.explanation) + '</div>') +
        (window.Guide8 && answers[i] !== q.answer ? window.Guide8.galtiChipsHtml(q) : '') +
        (window.F389 ? window.F389.whyHtml(q, optionPerms[i]) : '') +
        ((test.coachKind === 'trap' || (window.AppF && window.AppF.isTrap(q) && answers[i] !== -1 && answers[i] !== q.answer))
          ? '<div class="trap-note"> <b>जाल कहाँ था:</b> ' + window.esc(window.AppF.trapNote(q, answers[i])) + '</div>' : '') +
        (window.AppF ? window.AppF.reportBtn(q.id) : '') +
        (q.source && q.source !== 'practice'
          ? '<button type="button" class="btn small bridge-btn" data-bridge="' + window.esc(q.id) + '">इसी concept पर 5 और असली PYQ हल करो →</button>'
          : '') + '</div>';
      }).join('');
      if (idxs.length > shown.length) {
        body += '<div class="no-print" style="text-align:center;margin:16px 0">' +
          '<p class="sub">' + shown.length + ' / ' + idxs.length + ' हल दिख रहे हैं</p>' +
          '<button type="button" class="btn" id="sol-more">और हल दिखाओ (' +
          Math.min(SOL_CHUNK, idxs.length - shown.length) + ' और, कुल ' + idxs.length + ') ▼</button></div>';
      }
      return body;
    }


    var negHtml = '';
    if (window.Coach && window.Coach.negativeAnalysis) {
      var na = window.Coach.negativeAnalysis(questions, answers, perQ, test.negative || 0,
        { eMarked: eMarked, omrMode: omrMode });
      var lossRows = Object.keys(na.bySubject).filter(function (s) { return na.bySubject[s].loss > 0; })
        .sort(function (a, b) { return na.bySubject[b].loss - na.bySubject[a].loss; })
        .map(function (s) {
          return '<tr><td>' + window.esc(window.subjectLabel(s)) + '</td><td>' + na.bySubject[s].wrong +
            (na.bySubject[s].blank ? ' (+' + na.bySubject[s].blank + ' खाली)' : '') +
            '</td><td>−' + na.bySubject[s].loss + '</td></tr>';
        }).join('');
      var examLabel = (window.EXAM_LABEL && window.EXAM_LABEL[test.exam]) || test.exam || 'इस भर्ती';
      var verdictText = na.tukkaVerdict === 'no-negative'
        ? 'इस test में गलत उत्तर पर नेगेटिव मार्किंग नहीं है — इसलिए हर सवाल पर प्रयास ही सही रणनीति है: अंधा तुक्का भी औसत +' +
          r2(perQ / 4) + ' अंक देता है, E से 0 मिलता है' +
          (na.blank ? ' और बिल्कुल खाली छोड़ने पर −' + na.blankPenalty + ' अंक कटे (E भरते तो स्कोर ' + na.scoreIfE + ' होता)' : '') +
          '। सटीकता ' + (na.attempted ? na.accuracy + '%' : '— (कोई प्रयास नहीं)') + ' है — सटीकता बढ़ाने से स्कोर और पक्का होगा।'
        : na.tukkaVerdict === 'clean'
          ? (na.blank ? 'एक भी गलत उत्तर नहीं — नेगेटिव से शून्य नुकसान, लेकिन ' + na.blank + ' बिल्कुल खाली प्रश्नों पर −' + na.blankPenalty + ' अंक कटे। E भरना याद रखें।' : 'एक भी गलत उत्तर नहीं — नेगेटिव मार्किंग से शून्य नुकसान। यही exam temperament चाहिए।')
          : na.tukkaVerdict === 'controlled'
            ? 'तुक्के काबू में हैं, लेकिन ' + na.wrong + ' गलत सवालों ने ' + na.marksLost + ' अंक खाए। doubt वाले सवाल छोड़ना सीखें तो स्कोर और बढ़ेगा।'
            : 'तुक्के महंगे पड़े: प्रयास किए सवालों में ' + na.wrongShareOfAttempted + '% गलत हुए। अगर ये ' + na.wrong + ' सवाल E भरकर छोड़ देते, तो स्कोर ' + na.scoreIfSkippedWrong + ' होता — यानी ' + na.gainIfSkipped + ' अंक ज़्यादा। सही नियम: जब सही होने की संभावना ' + na.breakevenPct + '% से कम हो तभी ' + examLabel + ' में E भरें; 50-50 पर प्रयास औसतन फ़ायदेमंद है।';
      if (omrMode && na.blank) verdictText += ' खाली छोड़े ' + na.blank + ' प्रश्नों की जगह E भरते तो −' + na.blankPenalty + ' अंक बचते और स्कोर ' + na.scoreIfE + ' होता।';
      else if (omrMode) verdictText += ' ध्यान दें: गलत उत्तर की जगह E भरने पर नेगेटिव भी बचता है और खाली छोड़ने की कटौती भी नहीं लगती।';
      negHtml = '<div class="panel neg-panel' + (na.wrong === 0 ? ' clean' : '') + '" style="margin-bottom:20px">' +
        '<h3>Smart Negative Marking Analyzer</h3>' +
        '<div class="neg-grid">' +
        '<div class="stat"><b>−' + na.totalLoss + '</b><span>कुल कटे अंक (गलत −' + na.wrongLoss +
          (omrMode ? ' + खाली −' + na.blankPenalty : '') + ')</span></div>' +
        '<div class="stat"><b>' + na.scoreIfSkippedWrong + '</b><span>गलत की जगह E भरते तो स्कोर</span></div>' +
        (omrMode ? '<div class="stat"><b>' + na.scoreIfE + '</b><span>खाली की जगह E भरते तो स्कोर</span></div>' : '') +
        '<div class="stat"><b>' + na.wrong + ' गलत / ' + (omrMode ? na.eMarked + ' E / ' + na.blank + ' खाली' : na.skipped + ' छोड़े') + '</b><span>तुक्का बनाम संयम</span></div>' +
        '<div class="stat"><b>' + (na.attempted ? na.accuracy + '%' : '—') + '</b><span>प्रयास किए सवालों की सटीकता</span></div>' +
        '</div><p>' + verdictText + '</p>' +
        (lossRows ? '<table class="analysis"><tr><th>विषय</th><th>गलत</th><th>कटे अंक</th></tr>' + lossRows + '</table>' : '') +
        '</div>';
    }

    app.innerHTML =
      (addedAttempt === null
        ? '<div class="panel" role="alert" style="border:2px solid #b91c1c;margin-bottom:14px">⚠️ परिणाम phone में save नहीं हो पाया — storage भरा है। इस screen का screenshot ले लो, जगह खाली करके test फिर खोलो, जवाब यहीं सुरक्षित रखे हैं।</div>'
        : (!navigator.onLine ? '<div class="panel" style="margin-bottom:14px">इंटरनेट नहीं है — परिणाम इसी phone में सुरक्षित है, net आते ही अपने आप sync होगा।</div>' : '')) +
      '<div class="score-hero"><div>' + (auto ? 'समय समाप्त — test जमा हो गया' : 'test पूर्ण') + '</div>' +
      '<div class="big">' + score + ' / ' + test.marks + '</div>' +
      '<div>' + window.esc(test.title) + ' • ' + percent + '%' +
      (score < 0 ? ' — नेगेटिव मार्किंग के कारण स्कोर शून्य से नीचे है, घबराएँ नहीं: नीचे विश्लेषण में कटौती का पूरा हिसाब है' : '') +
      '</div></div>' +
      '<div class="stat-grid">' +
      '<div class="stat"><b>' + correct + '</b><span>सही उत्तर</span></div>' +
      '<div class="stat"><b>' + wrong + '</b><span>गलत उत्तर</span></div>' +
      '<div class="stat"><b>' + skipped + '</b><span>छोड़े गए' + (omrMode ? ' (E + खाली)' : '') + '</span></div>' +
      (omrMode
        ? '<div class="stat"><b>' + eCount + '</b><span>E चिह्नित (कटौती नहीं)</span></div>' +
          '<div class="stat"><b>' + blank + '</b><span>बिल्कुल खाली (−' + omrPenaltyTotal + ' अंक)</span></div>'
        : '') +
      '<div class="stat"><b>' + accuracy + '%</b><span>प्रयास-सटीकता — प्रयास किए ' + attempted + ' में ' + correct + ' सही</span></div>' +
      '<div class="stat"><b>' + window.fmtTime(timeTaken) + '</b><span>लिया गया समय</span></div>' +
      '</div>' +
      '<div class="btn-row" style="margin-bottom:20px">' +
      (wrongIds.length ? '<a class="btn" href="test.html?id=wrong-retry">गलत प्रश्न फिर से अभ्यास करें (' + wrongIds.length + ')</a>' : '') +
      '<a class="btn" href="test.html?id=' + encodeURIComponent(test.id) + '">यह test फिर दें</a>' +
      '<a class="btn ghost" href="tests.html">और test देखें</a>' +
      '<a class="btn ghost" href="progress.html">मेरी प्रगति</a>' +
      '<a class="btn ghost" href="coach.html">चयन कोच</a>' +
      '<a class="btn ghost" href="progress.html#notebook">गलती register</a></div>' +
      (omrMode
        ? '<div class="note"><b>OMR Option-E हिसाब:</b> E चिह्नित ' + eCount + ' प्रश्नों पर कोई कटौती नहीं। ' +
          'बिल्कुल खाली ' + blank + ' प्रश्न × −' + r2(omrPenaltyPerQ) + ' = −' + omrPenaltyTotal + ' अंक कटे।' +
          (blank > questions.length * 0.1
            ? '<br><b> चेतावनी:</b> ' + blank + '/' + questions.length + ' (' +
              Math.round((blank / questions.length) * 1000) / 10 +
              '%) प्रश्न बिल्कुल खाली रहे — 10% से ज़्यादा खाली छोड़ने पर असली OMR नियम में अयोग्यता/कटौती हो सकती है। जो प्रश्न न आए, उस पर E ज़रूर भरें।'
            : '') + '</div>'
        : '') +
      (isIA2023
        ? '<div class="note"><b>IA 2023 scoring हिसाब:</b> चुना गया विकल्प — ' +
          (iaMode === 'asal' ? 'असली 2023 नियम' : 'सिर्फ़ सही गिनती') +
          '। असली नियम से स्कोर <b>' + r2(correct * perQ - blank * perQ / 3) + '</b> ' +
          '(गलत पर नेगेटिव नहीं, E पर कटौती नहीं, खाली/छोड़े ' + blank + ' × −' + r2(perQ / 3) + ') • ' +
          'सिर्फ़ सही गिनती से <b>' + r2(correct * perQ) + '</b> (' + correct + ' सही × ' + r2(perQ) + ')।</div>'
        : '') +
      (strictMode ? '<div class="note"><b>Strict Mock Mode</b> में दिया गया — pause पर भी timer चला, असली परीक्षा जैसा दबाव।</div>' : '') +
      (timeA && window.F389 ? window.F389.timeCardHtml(timeA) : '') +
      '<p><a class="btn" href="#solutions-wrap">▼ सभी हल (व्याख्या सहित) देखो</a></p>' +
      negHtml +
      (isCet15 ? cet15ReportHtml() : '') +
      '<h2 class="sec">विषय-वार विश्लेषण</h2><p class="sub">सबसे कमज़ोर विषय सबसे ऊपर है — पहले उसी का topic test दें।</p>' +
      '<table class="analysis"><tr><th>विषय</th><th>सही</th><th>गलत</th><th>छोड़े</th><th></th><th>%</th></tr>' + rows + '</table>' +
      '<h2 class="sec">सभी प्रश्नों के हल</h2><div class="btn-row" style="align-items:center;margin-bottom:12px">' + langBtnHtml() +
      '<span id="sol-filter">' +
      '<button type="button" class="chip on" data-sol="all">सभी (' + questions.length + ')</button> ' +
      '<button type="button" class="chip" data-sol="no">गलत (' + wrong + ')</button> ' +
      '<button type="button" class="chip" data-sol="skip">छोड़े (' + skipped + ')</button> ' +
      '<button type="button" class="chip" data-sol="ok">सही (' + correct + ')</button></span></div>' +
      '<div id="solutions-wrap">' + solutionsHtml() + '</div>';
    function bindBridge() {
      Array.prototype.forEach.call(app.querySelectorAll('[data-bridge]'), function (b) {
        b.addEventListener('click', function () {
          var pyq = window.BANK_BY_ID[b.getAttribute('data-bridge')];
          if (!pyq || !window.Coach) return;
          b.disabled = true; b.textContent = 'load हो रहा है…';
          window.loadBank().then(function () {
            var qs = window.Coach.bridgeQuestions(window.BANK, pyq, 5);
            if (!qs.length) { b.disabled = false; b.textContent = 'इस concept के और PYQ करो'; return; }
            window.launchCoachTest('bridge', 'PYQ Concept Drill — ' + window.subjectLabel(pyq.subject),
              qs, 5, 0.3333, 'PYQ के concept पर 5 और असली PYQ। नेगेटिव मार्किंग −1/3।');
          }).catch(function () { b.disabled = false; b.textContent = 'फिर कोशिश करो'; });
        });
      });
    }
    function bindSolMore() {
      var more = document.getElementById('sol-more');
      if (more) more.addEventListener('click', function () {
        solShown += SOL_CHUNK;
        renderSolutions(false);
      });
    }
    function renderSolutions(reset) {
      if (reset) solShown = SOL_CHUNK;
      var wrap = document.getElementById('solutions-wrap');
      if (!wrap) return;
      wrap.innerHTML = solutionsHtml() || '<p class="sub">इस श्रेणी में कोई प्रश्न नहीं है।</p>';
      bindBridge();
      bindSolMore();
      if (window.F389) window.F389.bindWhy(app);
      if (window.Guide8) window.Guide8.bindGalti(app);
      if (window.AppF) window.AppF.bindReports(app);
    }
    var solFilterEl = document.getElementById('sol-filter');
    if (solFilterEl) solFilterEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sol]'); if (!b) return;
      solFilter = b.getAttribute('data-sol');
      Array.prototype.forEach.call(solFilterEl.children, function (c) { c.classList.toggle('on', c === b); });
      renderSolutions(true);
    });
    bindBridge();
    bindSolMore();
    /* Print par saare hal: beforeprint me poora render, afterprint me
       student jahan tha wahi chunk wapas. Sirf is result ke liye. */
    var solShownBeforePrint = null;
    var solPrintId = (window.__solPrintId = (window.__solPrintId || 0) + 1);
    window.addEventListener('beforeprint', function () {
      if (window.__solPrintId !== solPrintId) return; /* purane result ka listener chup */
      if (!document.getElementById('solutions-wrap')) return;
      if (solShownBeforePrint === null) solShownBeforePrint = solShown;
      solShown = questions.length;
      renderSolutions(false);
    });
    window.addEventListener('afterprint', function () {
      if (window.__solPrintId !== solPrintId || solShownBeforePrint === null) return;
      solShown = solShownBeforePrint; solShownBeforePrint = null;
      renderSolutions(false);
    });
    if (window.F389) window.F389.bindWhy(app);
    if (window.Guide8) window.Guide8.bindGalti(app);
    /* option-why lazy: solution banne ke baad load, aate hi why-button jodo.
       Load fail (offline, pehli baar) ho to solution waise hi rehta hai. */
    if (window.F389 && window.F389.loadWhy && !(window.OPTION_WHY && window.OPTION_WHY.__complete)) {
      window.F389.loadWhy().then(function () {
        renderSolutions(false); /* khula hua chunk bana rahe, sirf why jude */
      }).catch(function () {});
    }
    if (window.AppF) window.AppF.bindReports(app);
    function solLangToggle() {
      var wrap0 = document.getElementById('solutions-wrap');
      var topB = wrap0 ? wrap0.getBoundingClientRect().top : null;
      var wrap = document.getElementById('solutions-wrap');
      var row = wrap ? wrap.previousElementSibling : null;
      if (row) {
        var keep = document.getElementById('sol-filter');
        row.innerHTML = langBtnHtml();
        if (keep) row.appendChild(keep);
      }
      renderSolutions(true); /* bhasha badli — pehle 30 se shuru, page halka rahe */
      if (window.F389) window.F389.bindWhy(app);
      if (window.Guide8) window.Guide8.bindGalti(app);
    if (window.Guide8) window.Guide8.bindGalti(app);
      if (window.AppF) window.AppF.bindReports(app);
      bindLangBtn(solLangToggle);
      var wrap2 = document.getElementById('solutions-wrap');
      if (wrap2 && topB !== null) window.scrollBy(0, wrap2.getBoundingClientRect().top - topB);
      var nb2 = document.getElementById('qlang-btn');
      if (nb2) nb2.focus({ preventScroll: true });
    }
    bindLangBtn(solLangToggle);
    window.scrollTo(0, 0);
  }


  function showSavedResult(rec) {
    var byId = {}; baseQuestions.forEach(function (q) { byId[q.id] = q; });
    var qs = (rec.qids || []).map(function (qid) { return byId[qid]; }).filter(Boolean);
    document.getElementById('attempt-head').hidden = true;
    app.innerHTML = '<div class="panel"><h2>परिणाम — ' + window.esc(test.title) + '</h2>' +
      '<p>अंक <b>' + window.esc(rec.score) + ' / ' + window.esc(rec.maxScore) + '</b> • सही <b>' + window.esc(rec.correct) + '</b> • गलत <b>' + window.esc(rec.wrong) + '</b> • छोड़े <b>' + window.esc(rec.skipped) + '</b></p>' +
      '<p><a class="btn" href="test.html?id=' + encodeURIComponent(test.id) + '">फिर से test दो</a> <a class="btn ghost" href="tests.html">test series</a></p></div>' +
      qs.map(function (q, i) {
        var a = (rec.answers || [])[i];
        return '<div class="card"><p><b>Q' + (i + 1) + '.</b> ' + window.esc(q.q || q.question || '') + '</p>' +
          '<p>तुम्हारा उत्तर: <b>' + (a >= 0 ? window.esc((q.options || [])[a] || '') : 'छोड़ा') + '</b> • सही उत्तर: <b>' + window.esc((q.options || [])[q.answer] || '') + '</b></p>' +
          (q.explanation ? '<div class="expl"><b>व्याख्या:</b> ' + window.esc(window.cleanExplanation ? window.cleanExplanation(q.explanation) : q.explanation) + '</div>' : '') + '</div>';
      }).join('');
    window.scrollTo(0, 0);
  }
  var resultId = new URLSearchParams(location.search).get('result');
  var savedRec = resultId && window.Store && window.Store.attemptsFor ? window.Store.attemptsFor(test.id).filter(function (a) { return a.attemptId === resultId; })[0] : null;
  if (savedRec) showSavedResult(savedRec); else showIntro();
  /* v163 speed: data/notes.js (739 KB) aur data/master-pack.js (130 KB)
     test khulne ke liye nahi chahiye — notes sirf topic-test micro-sheet/
     Basic box me, master-pack sirf solution ke Master chip me (dono
     guarded). Isliye upfront hata kar idle samay me load; notes aate hi
     micro-sheet slot bhar jaata hai. data/pyq-repeat.js test page par
     koi istemaal hi nahi karta tha (sirf coach/analysis) — poori tarah
     hataya. Student data isse chhua nahi jaata. */
  if (window.loadDataLazy && !(window.PYQEnv && PYQEnv.saveData)) { /* v408: data-saver/2G par 1MB idle download nahi */
    if (test.type === 'topic' && !window.NOTES) window.loadDataLazy('data/notes.js').then(function () {
      var slot = document.getElementById('micro-sheet-slot');
      if (slot && !slot.innerHTML) slot.innerHTML = microSheetHtml();
    });
    if (!window.MASTER_PACK) window.loadDataLazy('data/master-pack.js');
  }
  }
  function neededQids() {
    var id = new URLSearchParams(location.search).get('id') || '';
    if (id.indexOf('coach-') === 0) {
      try { var t = JSON.parse(sessionStorage.getItem('ssca_dynamic_test') || 'null'); return t ? t.qids : null; }
      catch (e) { return null; }
    }
    if (id === 'wrong-retry') return window.Store.wrongIds().slice(0, 50);
    var test = (window.TESTS || []).concat(window.GK_HUB_TESTS || []).filter(function (x) { return x.id === id; })[0];
    return test ? test.qids : null;
  }
  /* v392 skeleton: pack/chunk load hote samay khaali screen ki jagah
     prashn-card jaisa dhacha — student ko pata chale test khul raha hai.
     Asli text bhi rakha hai (screen reader + dheema net). */
  function skeletonHtml(note) {
    return '<div class="skel" role="status" aria-busy="true" aria-label="प्रश्न लोड हो रहे हैं">' +
      '<div class="skel-card" aria-hidden="true">' +
      '<div class="skel-line w40"></div>' +
      '<div class="skel-line"></div><div class="skel-line w80"></div>' +
      '<div class="skel-btn"></div><div class="skel-btn"></div>' +
      '<div class="skel-btn"></div><div class="skel-btn"></div>' +
      '</div>' +
      '<p class="sub" style="text-align:center;margin-top:14px">प्रश्न लोड हो रहे हैं…' +
      (note ? ' ' + note : '') + '</p></div>';
  }
  function loadError() {
    app.innerHTML = '<div class="empty"><h2>प्रश्न लोड नहीं हो पाए</h2>' +
      '<p>कोई बात नहीं — ऐसा कभी-कभी हो जाता है। आपका पिछला progress और अधूरा attempt सुरक्षित है। ' +
      'एक बार फिर कोशिश करके देखें।</p>' +
      '<p><button class="btn saffron" id="load-retry" type="button">फिर कोशिश करें (Retry)</button> ' +
      '<a class="btn ghost" href="tests.html">test सूची पर जाएँ</a></p></div>';
    var retryBtn = document.getElementById('load-retry');
    if (retryBtn) retryBtn.addEventListener('click', function () { location.reload(); });
  }
  /* Purana raasta (chunk + Hindi filein): coach/wrong-retry ke liye,
     aur pack fail ho jaye to fallback — test kabhi atakta nahi */
  function bootOldWay() {
    var qids = neededQids();
    /* v413 homepage halka: sprint/drill ke prashn carry pack me aaye
       hon to chunk + poori Hindi file download nahi hogi. Pack mel
       na khaye to neeche purana raasta waisa hi hai. */
    if (qids && window.loadDynamicPack && window.loadDynamicPack(qids)) {
      init();
      return;
    }
    var missing = qids && qids.some(function (qid) { return !window.BANK_BY_ID[qid]; });
    if (qids && ((missing && window.loadForQids) || window.loadHindi)) {
      app.innerHTML = skeletonHtml('');
      var prep = (missing && window.loadForQids) ? window.loadForQids(qids) : Promise.resolve();
      /* Hindi anuvaad pehle se load — Hindi mode me English prashn flash na ho */
      if (window.loadHindi) prep = prep.then(function () { return window.loadHindi().catch(function () {}); });
      if (window.Prefs && window.Prefs.get().qlang === 'en' && window.loadEnglish) {
        prep = prep.then(function () { return window.loadEnglish().catch(function () {}); });
      }
      prep.then(function () { init(); }).catch(loadError);
    } else {
      init();
    }
  }
  /* v225 smooth: asal test (750) pehle test-wise chhote pack se khulta
     hai — sirf usi ke prashn/anuvaad/why. Gate (bina login / free login)
     pack se PEHLE jaancha jaata hai: login-wala test guest ko pack
     download hi nahi karata, init() wahi gate dikhata hai. Coach aur
     wrong-retry dynamic hain, unka pack nahi — purana raasta. */
  var bootId = new URLSearchParams(location.search).get('id') || '';
  var bootTest = (window.TESTS || []).concat(window.GK_HUB_TESTS || [])
    .filter(function (x) { return x.id === bootId; })[0] || null;
  var gateBand = bootTest && window.Focus && !window.Focus.canStart(bootId);
  if (bootTest && !gateBand && window.loadTestPack) {
    app.innerHTML = skeletonHtml('बस एक पल। पहली बार के बाद test offline भी चलेगा।');
    window.loadTestPack(bootId).then(function () { init(); }).catch(function () {
      /* Pack nahi aaya (offline pehli baar / purana cache): meta me qids
         nahi hain, isliye pehle poora tests data, phir chunk raasta */
      var full = window.loadTestsFull ? window.loadTestsFull() : Promise.resolve();
      full.then(bootOldWay).catch(loadError);
    });
  } else if (bootTest && gateBand) {
    init(); /* gate sandesh; pack download nahi hua */
  } else {
    bootOldWay();
  }
})();
