(function () {
  'use strict';
  var tests = (window.TESTS || []).concat(window.GK_HUB_TESTS || []);
  var topic = tests.filter(function (t) { return t.type === 'topic'; });
  var mocks = tests.filter(function (t) { return t.type === 'mock'; });
  var pyqTests = tests.filter(function (t) { return t.type === 'pyq'; });

  /* Ginati ek hi auto-source se (data/site-counts.js); na mile to asal data se gin kar */
  var SC = window.SITE_COUNTS || { testsTotal: tests.length, total: window.bankTotal(),
    byType: { topic: topic.length, mock: mocks.length, pyq: pyqTests.length } };
  var fmt = window.fmtNum || function (n) { return n; };
  document.getElementById('hero-stats').innerHTML =
    '<div class="hstat"><b>' + fmt(SC.testsTotal) + '</b><span>कुल test</span></div>' +
    '<div class="hstat"><b>' + fmt(SC.total) + '</b><span>प्रश्न (' + fmt(SC.pyqTotal) + ' असली PYQ + ' + fmt(SC.caTotal) + ' CA)</span></div>' +
    '<div class="hstat"><b>' + (window.VACANCY_ORDER ? window.VACANCY_ORDER.length : 23) + '</b><span>भर्तियाँ</span></div>' +
    '<div class="hstat"><b>0</b><span>AI-प्रश्न</span></div>' +
    '<p class="hero-break">' + fmt(SC.byType.topic) + ' topic test • ' + fmt(SC.byType.mock) + ' full mock • ' + fmt(SC.byType.pyq) + ' PYQ पेपर</p>';
  /* Resume card: adhoora attempt sabse upar (mission se bhi pehle).
     Sirf asal test-list wala attempt; student data kabhi delete nahi. */
  (function () {
    var el = document.getElementById('resume-card');
    if (!el) return;
    var map = {};
    try { map = JSON.parse(localStorage.getItem('ssca_attempt_inprogress_v1') || '{}') || {}; } catch (e) { map = {}; }
    var byId = {};
    tests.forEach(function (t) { byId[t.id] = t; });
    var best = null;
    Object.keys(map).forEach(function (id) {
      var sv = map[id], t = byId[id];
      if (!t || !sv || !Array.isArray(sv.answers) || !Array.isArray(sv.qids)) return;
      if (!best || (sv.savedAt || 0) > (best.sv.savedAt || 0)) best = { t: t, sv: sv };
    });
    if (!best) return;
    var answered = best.sv.answers.filter(function (a) { return a >= 0; }).length;
    el.innerHTML = '<section class="panel resume-card"><h2>अधूरा test जारी रखो</h2>' +
      '<p><b>' + window.esc(best.t.title) + '</b> — ' + answered + '/' + best.sv.qids.length +
      ' उत्तर दिए हैं। वहीं से आगे बढ़ो जहाँ छोड़ा था।</p>' +
      '<a class="btn hero-primary resume-btn" href="test.html?id=' + encodeURIComponent(best.t.id) +
      '">जारी रखो →</a></section>';
  })();

  function cats(elId, groups) {
    var html = '';
    Object.keys(window.SUBJECTS).forEach(function (s) {
      if (groups.indexOf(window.SUBJECTS[s].group) === -1) return;
      var ts = topic.filter(function (t) { return t.subject === s; });
      var qs = window.subjectCount(s);
      if (!ts.length) return;
      var line = ts.length + ' test • ' + qs + ' प्रश्न';
      if (s === 'current' && window.caCounts) { var cc = window.caCounts(); line = cc.caTests + ' CA test (' + cc.months + ' महीना + ' + cc.mixed + ' मिक्स्ड) • ' + cc.total + ' अलग प्रश्न + ' + cc.pyqTopic + ' PYQ topic test (' + cc.pyqTopicQ + ' प्रश्न)'; }
      html += '<a class="cat-card" href="tests.html?type=topic&subject=' + s + '"><h3>' + window.esc(window.SUBJECTS[s].label) + '</h3>' +
        '<p>' + line + '</p></a>';
    });
    document.getElementById(elId).innerHTML = html;
  }
  cats('gk-cats', ['gk', 'ability', 'language']);
  cats('comp-cats', ['computer', 'pedagogy']);

  /* Hero counters me GK Hub tests bhi shamil hain (kul = tests.js + GK hub);
     homepage mock list me sirf bharti mocks dikhao, GK hub mocks hub page par hain. */
  document.getElementById('mock-list').innerHTML =
    mocks.filter(function (t) { return t.exam !== 'gk'; }).slice(0, 6).map(window.testCard).join('') +
    '<p style="margin-top:14px"><a class="btn ghost" href="tests.html?type=mock">सभी full mock देखें →</a></p>';

  var pyqHtml = '';
  if (pyqTests.length) {
    pyqHtml = '<div class="test-grid">' + pyqTests.slice(0, 6).map(window.testCard).join('') + '</div>';
  }
  pyqHtml += '<p style="margin-top:14px"><a class="btn ghost" href="pyq.html">सभी PYQ पेपर देखें →</a></p>';
  document.getElementById('pyq-highlight').innerHTML = pyqHtml;

  /* Selection Coach banner — v410: coach-core pehle load se bahar (idle par
     aata hai), tab tak imaandar placeholder/generic banner, phir asal. */
  function renderCoachBanner() {
  var banner = document.getElementById('coach-banner');
  if (!banner) return;
  if (!window.Coach) {
    var hasCoach = false;
    try { hasCoach = !!(localStorage.getItem('ssca_coach_profile_v1') || localStorage.getItem('ssca_coach_diagnostic_v1')); } catch (e) {}
    banner.innerHTML = hasCoach
      ? '<div class="coach-banner"><div class="coach-banner-txt"><h3>चयन कोच</h3><p>आज का mission load हो रहा है…</p></div></div>'
      : '<div class="coach-banner"><div class="coach-banner-txt">' +
        '<h3>चयन कोच — शून्य से चयन तक का निजी कोच</h3>' +
        '<p>50 प्रश्न का डायग्नोस्टिक test दें, कोच आपके कमज़ोर विषय पहचानकर रोज़ का mission, आपके स्तर के हिसाब से test और 180 दिन का plan बनाएगा।</p></div>' +
        '<a class="btn saffron" href="coach.html">चयन कोच शुरू करें</a></div>';
    return;
  }
  if (banner && window.Coach) {
    var prof = window.Coach.profile();
    var diag = window.Coach.diagnostic();
    if (prof || diag) {
      var track = prof ? prof.track : 'both';
      var ready = window.Coach.readiness(window.BANK, track, window.Store.attempts(),
        window.Coach.revisionQueue(), window.Coach.revisionDone());
      var due = window.Coach.dueCount();
      var day = prof ? window.Coach.planDay(prof, window.Coach.dateKey()) : 1;
      banner.innerHTML = '<div class="coach-banner"><div class="ring small" style="--p:' + ready.total + '">' +
        '<div class="ring-in"><b>' + ready.total + '</b><span>/100</span></div></div>' +
        '<div class="coach-banner-txt"><h3>चयन कोच — ' + ready.level + '</h3>' +
        '<p>180 दिन plan का दिन ' + day + ' • आज का mission तैयार है' +
        (due ? ' • <b>' + due + ' प्रश्न दोहराव बाकी</b>' : ' • दोहराव बाकी नहीं') + '</p></div>' +
        '<a class="btn saffron" href="coach.html">आज का mission देखें</a></div>';
    } else {
      banner.innerHTML = '<div class="coach-banner"><div class="coach-banner-txt">' +
        '<h3>चयन कोच — शून्य से चयन तक का निजी कोच</h3>' +
        '<p>50 प्रश्न का डायग्नोस्टिक test दें, कोच आपके कमज़ोर विषय पहचानकर रोज़ का mission, आपके स्तर के हिसाब से test और 180 दिन का plan बनाएगा।</p></div>' +
        '<a class="btn saffron" href="coach.html">चयन कोच शुरू करें</a></div>';
    }
  }
  }
  renderCoachBanner();
  document.addEventListener('pyq-coach-ready', renderCoachBanner);

  /* Aaj kya padhun — ek saaf rasta, bhatkav khatm. Haalat ke hisaab se 3 kadam. */
  function renderTodayPath() {
  var tp = document.getElementById('today-path');
  if (tp) {
    var attempts = window.Store.attempts();
    var due = (window.Coach && window.Coach.dueCount) ? window.Coach.dueCount() : 0;
    var wrong = window.Coach && window.Coach.galtiState ? window.Coach.galtiState().open : window.Store.wrongIds().length;
    var steps;
    if (!attempts.length) {
      steps = [
        ['1', 'पहले स्तर जाँचो', '50 प्रश्न का डायग्नोस्टिक — कमज़ोर विषय साफ़ होंगे', 'coach.html', 'डायग्नोस्टिक शुरू करो'],
        ['2', '80/20 notes पढ़ो', 'सबसे ज़्यादा पूछे जाने वाले topic, page-दर-page', 'notes.html', 'notes खोलो'],
        ['3', 'एक topic test दो', 'असली PYQ से बना test, व्याख्या सहित', 'tests.html?type=topic', 'topic test चुनो']
      ];
    } else {
      steps = [
        ['1', due ? ('दोहराव बाकी: ' + due + ' प्रश्न') : 'आज का mission', due ? 'पहले बाकी दोहराव, फिर नया' : 'कोच का आज का mission पूरा करो', 'coach.html', 'कोच खोलो'],
        ['2', wrong ? ('गलती register: ' + wrong + ' प्रश्न') : '80/20 notes', wrong ? 'गलत हुए प्रश्न दोबारा सही करो' : 'कमज़ोर विषय के notes पढ़ो', wrong ? 'progress.html' : 'notes.html', wrong ? 'गलतियाँ देखो' : 'notes खोलो'],
        ['3', 'एक असली पेपर दो', 'PYQ पेपर असली समय-सीमा में दो', 'pyq.html', 'PYQ पेपर चुनो']
      ];
    }
    tp.innerHTML = '<section class="today-path"><h2>आज क्या पढ़ूँ?</h2><div class="today-grid">' +
      steps.map(function (st) {
        return '<article class="today-card"><span class="today-num">' + st[0] + '</span><h3>' + st[1] +
          '</h3><p>' + st[2] + '</p><a class="btn small" href="' + st[3] + '">' + st[4] + '</a></article>';
      }).join('') + '</div></section>';
  }
  }
  renderTodayPath();
  document.addEventListener('pyq-coach-ready', renderTodayPath);
})();

/* v413 homepage halka: home-light.js idle chain me aata hai; click
   usse pehle ho jaye to yahin load kar lo. Fail ho to reject —
   sprint/drill purane loadBank raaste par gir jayenge. */
window.ensureHomeLight = function () {
  if (window.HomeLight) return Promise.resolve(window.HomeLight);
  if (window.__homeLightPromise) return window.__homeLightPromise;
  window.__homeLightPromise = new Promise(function (resolve, reject) {
    var sc = document.createElement('script');
    sc.src = 'assets/js/home-light.js?v=413';
    sc.onload = function () {
      if (window.HomeLight) resolve(window.HomeLight);
      else { window.__homeLightPromise = null; reject(new Error('home-light nahi aaya')); }
    };
    sc.onerror = function () {
      window.__homeLightPromise = null;
      reject(new Error('home-light load fail'));
    };
    document.body.appendChild(sc);
  });
  return window.__homeLightPromise;
};

/* Daily Sprint CTA (homepage) */
(function () {
  'use strict';
  function initSprint() {
  var el = document.getElementById('sprint-cta');
  if (!el || !window.Coach || el.dataset.coachDone) return;
  el.dataset.coachDone = '1';
  var today = window.Coach.dateKey();
  var done = window.Store.attempts().some(function (a) {
    return a.testId === 'coach-sprint' && window.Coach.dateKey(a.at) === today;
  });
  el.innerHTML = '<div class="sprint-banner"><div style="flex:1;min-width:240px">' +
    '<h3>आज का 15-मिनट का तेज़ दोहराव</h3>' +
    '<p>20 कठिन सवाल — बाकी दोहराव और आपके कमज़ोर विषय।' +
    (done ? ' आज का अभ्यास पूरा हो चुका है।' : ' रोज़ का सबसे तेज़ अभ्यास।') + '</p></div>' +
    '<button class="btn" id="home-sprint-btn" type="button">अभ्यास शुरू करें</button></div>';
  var sprintBtn = document.getElementById('home-sprint-btn');
  /* Iraada dikhe to halka pool shard pehle se (data-saver par nahi) */
  ['pointerover', 'touchstart'].forEach(function (ev) {
    sprintBtn.addEventListener(ev, function () {
      if (window.HomeLight) {
        var prof = window.Coach.profile();
        window.HomeLight.prefetch(prof ? prof.track : 'both');
      }
    }, { once: true, passive: true });
  });
  sprintBtn.addEventListener('click', function () {
    var btn = this; btn.disabled = true; btn.textContent = 'प्रश्न लोड हो रहे हैं…';
    function negativeFor(track) {
      return track === 'suchna' ? 0 : track === 'police' ? 0.25 :
        track === 'patwar' ? 0.6667 : track === 'vdo' ? 0.4167 : 0.3333;
    }
    /* Purana raasta (fallback): poora bank + tests-full, jaisa pehle tha */
    function oldWay() {
      var prep = window.loadBank();
      if (window.loadTestsFull && !window.TESTS_FULL) {
        prep = prep.then(function () { return window.loadTestsFull().catch(function () {}); });
      }
      return prep.then(function () {
        var prof = window.Coach.profile();
        var track = prof ? prof.track : 'both';
        var qs = window.Coach.sprintQuestions(window.BANK, track, window.Store.attempts(),
          window.Coach.revisionQueue(), today, 20, window.Coach.seen());
        window.launchCoachTest('sprint', 'रोज़ का तेज़ दोहराव — ' + today, qs, 15,
          negativeFor(track), '20 कठिन सवाल, 15 मिनट। बाकी दोहराव और कमज़ोर विषय।');
      });
    }
    /* v413 halka raasta: sirf apni bharti ka pool shard; kuch fail ho
       to purana raasta — student kabhi atakta nahi */
    ensureHomeLight().then(function () { return window.HomeLight.sprint(); })
      .then(function (res) {
        window.launchCoachTest('sprint', 'रोज़ का तेज़ दोहराव — ' + today,
          res.questions, 15, negativeFor(res.track),
          '20 कठिन सवाल, 15 मिनट। बाकी दोहराव और कमज़ोर विषय।', res.carry);
      })
      .catch(function () { return oldWay(); })
      .catch(function () { btn.disabled = false; btn.textContent = 'net नहीं आया — दोबारा दबाओ'; });
  });
  }
  initSprint();
  document.addEventListener('pyq-coach-ready', initSprint);
})();

/* Hard-mode Paper II drills CTA (homepage) */
(function () {
  'use strict';
  function initDrill() {
  var el = document.getElementById('drill-cta');
  if (!el || !window.Coach || !window.Coach.DRILLS || el.dataset.coachDone) return;
  el.dataset.coachDone = '1';
  var prof0 = window.Coach.profile();
  if (!prof0 || prof0.track !== 'anudeshak') { el.innerHTML = ''; return; } /* Paper-II drill sirf Anudeshak ki hai — baaki 22 bharti ko mat dikhao */
  var today = window.Coach.dateKey();
  el.innerHTML = '<div class="sprint-banner drill-banner"><div style="flex:1;min-width:240px">' +
    '<h3>कठिन अभ्यास — कंप्यूटर अनुदेशक पेपर II</h3>' +
    '<p>20 कठिन सवाल, 15 मिनट, −1/3 नेगेटिव। कोड-आउटपुट, SQL, OS शेड्यूलिंग, सबनेटिंग, DSA — रोज़ नया सेट।</p></div>' +
    '<div class="drill-btns">' + Object.keys(window.Coach.DRILLS).map(function (k) {
      return '<button class="btn small" type="button" data-drill="' + k + '">' + window.Coach.DRILLS[k].label + '</button>';
    }).join('') + '</div></div>';
  Array.prototype.forEach.call(el.querySelectorAll('[data-drill]'), function (b) {
    ['pointerover', 'touchstart'].forEach(function (ev) {
      b.addEventListener(ev, function () {
        if (window.HomeLight) window.HomeLight.prefetch('anudeshak');
      }, { once: true, passive: true });
    });
    b.addEventListener('click', function () {
      var type = b.getAttribute('data-drill');
      var label = b.textContent;
      b.disabled = true; b.textContent = 'load हो रहा है…';
      function launch(qs, carry) {
        window.launchCoachTest('drill-' + type, window.Coach.DRILLS[type].label + ' — ' + today,
          qs, 15, 0.3333, 'कठिन अभ्यास: 20 कठिन सवाल, 15 मिनट, नेगेटिव मार्किंग −1/3।', carry);
      }
      /* v413 halka raasta; fail ho to purana loadBank raasta */
      window.ensureHomeLight()
        .then(function () { return window.HomeLight.drill(type); })
        .then(function (res) { launch(res.questions, res.carry); })
        .catch(function () {
          return window.loadBank().then(function () {
            launch(window.Coach.drillQuestions(window.BANK, type, 20,
              'drill:' + type + ':' + today), null);
          });
        })
        .catch(function () { b.disabled = false; b.textContent = label; });
    });
  });
  }
  initDrill();
  document.addEventListener('pyq-coach-ready', initDrill);
})();

/* 80/20 Master Pack CTA (homepage) */
(function () {
  'use strict';
  var el = document.getElementById('master-cta');
  if (!el) return;
  el.innerHTML = '<div class="sprint-banner"><div style="flex:1;min-width:240px">' +
    '<h3>80/20 Master Pack — हर भर्ती का अपना, उसी के सबसे ज़्यादा दोहराए जाने वाले प्रश्न</h3>' +
    '<p>सभी 23 भर्तियों का अलग Master Pack — सिर्फ़ उसी भर्ती के असली PYQ से, 50-50 के सेट, हर सेट 3 चक्र। pattern/जाल का अभ्यास, Score Blueprint, रोज़ 20 तथ्य और फ़्लैशcard भी चयन कोच में हैं।</p></div>' +
    '<a class="btn saffron" href="coach.html#master-pack">Master Pack खोलें</a></div>';
})();

/* v212 suvyavasthit kram: pariksha countdown sirf asal pakki taarikh par.
   CET Graduate pariksha 16-18 Jan 2027 site par pehle se likhi hai
   (OMR checker hissa) — countdown sirf tab, jab chuni bharti wahi ho.
   Dusri bharti ki taarikh pakki nahi, isliye wahan countdown nahi;
   student apni taarikh upar wale hisse me khud bhar sakta hai. */
(function () {
  'use strict';
  var el = document.getElementById('exam-countdown');
  if (!el) return;
  var exam = null;
  try { exam = JSON.parse(localStorage.getItem('ssca_my_exam_v1') || 'null'); } catch (e) {}
  if (exam !== 'cetgrad') { el.innerHTML = ''; return; }
  var now = new Date();
  var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var examDay = new Date(2027, 0, 16); /* 16 Jan 2027, pehla din */
  var days = Math.round((examDay - today) / 86400000);
  if (days < 0) { el.innerHTML = ''; return; }
  el.innerHTML = '<section class="panel countdown-card"><h3>CET स्नातक परीक्षा — 16–18 जनवरी 2027</h3>' +
    '<p class="count-big">' + (days === 0 ? 'परीक्षा <b>आज</b> से शुरू है' :
      'परीक्षा में <b>' + days + ' दिन</b> बाकी') + '</p>' +
    '<p>रोज़ का mission और ग़लती वापसी ही इन दिनों का सबसे अच्छा उपयोग है। ' +
    'परीक्षा के बाद उत्तर मिलान के लिए <a href="omr-checker.html">OMR जाँच</a> यहीं मिलेगा।</p></section>';
})();

/* v212: baad me bharne wale hisso (top10.js) ke purane number wale
   shirshak naye kram se milao, aur revision hisse me dohraaya gaya
   Current Affairs card hatao (CA ka apna saaf hissa upar hai).
   Kuch kata/chhupa nahi — sirf dohraav aur purana number gaya. */
(function () {
  'use strict';
  function fix() {
    var aaj = document.querySelector('#part-aaj .part-head');
    if (aaj && aaj.textContent.indexOf('आज का 1 घंटा') === -1) {
      aaj.textContent = 'आज का 1 घंटा और मेरी प्रगति';
    }
    var rev = document.querySelector('#part-revision .part-head');
    if (rev && rev.textContent.indexOf('ग़लती वापसी') === -1) {
      rev.textContent = 'ग़लती वापसी के रास्ते';
    }
    var panels = document.querySelectorAll('#part-revision .panel');
    Array.prototype.forEach.call(panels, function (pn) {
      if (pn.querySelector('a[href="current-affairs.html"]')) pn.remove();
    });
  }
  fix();
  if (window.MutationObserver) {
    var obs = new MutationObserver(fix);
    ['part-aaj', 'part-revision'].forEach(function (id) {
      var host = document.getElementById(id);
      if (host) obs.observe(host, { childList: true });
    });
    /* top10 bhar jaaye to nigrani band — faltu bojh nahi */
    setTimeout(function () { obs.disconnect(); }, 15000);
  }
})();

/* v410 coach lazy: coach-core (82.7 KB raw / 24.7 KB gz) homepage ke pehle
   load se bahar. Idle (max 1.5s) ya pehli interaction par aata hai; phir
   banner/today-path/sprint/drill 'pyq-coach-ready' se asal data bharte hain
   aur mission (ux-upgrade) + kamzori/galti (top10) Coach ke saath dobara
   render hote hain — bina iske mission 0/0 jhootha dikhta. Coach na aaye
   (net fail) to placeholder/generic banner hi rahega, page tootta nahi. */
(function () {
  if (window.Coach) return;
  var started = false;
  function loadScript(src) {
    return new Promise(function (res) {
      var sc = document.createElement('script');
      sc.src = src; sc.onload = res; sc.onerror = res;
      document.body.appendChild(sc);
    });
  }
  function load() {
    if (started) return; started = true;
    loadScript('assets/js/coach-core.js?v=395').then(function () {
      document.dispatchEvent(new Event('pyq-coach-ready'));
      /* v413: sprint/drill halka chunav (chhoti file, pool shard click par) */
      return loadScript('assets/js/home-light.js?v=413');
    }).then(function () {
      return loadScript('assets/js/ux-upgrade.js?v=410');
    }).then(function () { return loadScript('assets/js/top10.js?v=410'); });
  }
  if (window.requestIdleCallback) requestIdleCallback(load, { timeout: 1500 });
  else setTimeout(load, 1000);
  ['pointerdown', 'keydown', 'scroll'].forEach(function (ev) {
    window.addEventListener(ev, load, { once: true, passive: true });
  });
})();

/* v400 SRE: guide8+saathi homepage pehle load se bahar — band hisse
   ke hain, idle samay par aayenge, feature waisa hi chalega */
(function () {
  function load() {
    ['assets/js/guide8.js?v=400', 'assets/js/saathi.js?v=400'].forEach(function (src) {
      var sc = document.createElement('script'); sc.src = src; sc.defer = true;
      document.body.appendChild(sc);
    });
  }
  if (window.PYQEnv && PYQEnv.saveData) { /* data-saver: idle bhaari script nahi */ }
  else if (window.requestIdleCallback) requestIdleCallback(load, { timeout: 4000 });
  else setTimeout(load, 2500);
})();
