/* App Features Wave 2 — Vishal ke app concept se best ideas, website ke hisaab se.
   28+3 Sprint (exam-date backward plan), Roz Full-Mock Calendar (Ravivaar asal PYQ),
   Taaza Aankade (date + expiry sahit), CA Hub topic-wise,
   Negative Marking Coach (50-50 hisaab, result par), Offline Pack per exam.
   Sab data asal bank/tests/student ke local data se; koi fake rank/date nahi. */
(function () {
  'use strict';
  var KEYS = {
    examDate: 'ssca_exam_date_v1', offline: 'ssca_offline_packs_v1'
  };
  var CACHE_VER = window.SITE_VER || 'v162'; /* purana v82 tha — offline pack galat version ki files lata tha */
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return window.esc ? window.esc(s) : String(s == null ? '' : s); }
  function todayKey() { return window.Coach ? window.Coach.dateKey() : new Date().toISOString().slice(0, 10); }
  function addDays(key, n) {
    if (window.Coach && window.Coach.addDays) return window.Coach.addDays(key, n);
    var d = new Date(key + 'T00:00:00'); d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function daysBetween(a, b) {
    return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
  }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function seededShuffle(arr, seedStr) {
    var a = arr.slice(), s = hash(seedStr) || 1;
    function rnd() { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  var MONTH_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
  function monthLabel(ym) {
    var p = String(ym || '').split('-');
    return (MONTH_HI[parseInt(p[1], 10) - 1] || p[1]) + ' ' + p[0];
  }
  function dateLabel(key) {
    var d = new Date(key + 'T00:00:00');
    return d.getDate() + ' ' + MONTH_HI[d.getMonth()] + ' ' + d.getFullYear();
  }
  var EXAM_MAX = { suchna: 100, anudeshak: 200, police: 150, patwar: 300, vdo: 200, both: 200 };
  var EXAM_LABEL = { suchna: 'सूचना सहायक', anudeshak: 'कंप्यूटर अनुदेशक', police: 'पुलिस कांस्टेबल', patwar: 'पटवार', vdo: 'VDO (ग्राम विकास अधिकारी)', both: 'सूचना सहायक + अनुदेशक' };
  (window.VACANCY_ORDER || []).forEach(function (k) {
    if (!EXAM_LABEL[k]) EXAM_LABEL[k] = window.VACANCIES[k].label;
    var pat = (window.TESTS || []).filter(function (t) { return t.type === 'mock' && t.exam === k; })[0] ||
      (window.TESTS || []).filter(function (t) { return t.type === 'pyq' && t.exam === k; })[0];
    if (pat && EXAM_MAX[k] == null) EXAM_MAX[k] = pat.marks;
  });

  /* ---------- CA category (CA Hub + Taaza dono ke liye ek hi niyam) ---------- */
  var CA_CATS = {
    yojana: 'योजना / फ्लैगशिप', puraskar: 'पुरस्कार', sammelan: 'सम्मेलन / आयोजन',
    khel: 'खेल', budget: 'बजट / अर्थव्यवस्था', niyukti: 'नियुक्ति / चुनाव',
    vigyan: 'विज्ञान / पर्यावरण / रक्षा / IT', anya: 'अन्य महत्वपूर्ण'
  };
  function caCat(q) {
    var t = (q.subtopic || '') + ' ' + (q.q || '');
    if (/योजना|scheme/i.test(t)) return 'yojana';
    if (/पुरस्कार|award|सम्मान/i.test(t)) return 'puraskar';
    if (/खेल|sport|क्रिकेट|ओलंपिक/i.test(t)) return 'khel';
    if (/बजट|अर्थव्यवस्था|आर्थिक|budget|GDP/i.test(t)) return 'budget';
    if (/सम्मेलन|आयोजन|महोत्सव|summit|conference/i.test(t)) return 'sammelan';
    if (/नियुक्ति|चुनाव/i.test(t)) return 'niyukti';
    if (/पर्यावरण|रक्षा|आईटी|विज्ञान|अंतरिक्ष|तकनीक|डिजिटल|AI/i.test(t)) return 'vigyan';
    return 'anya';
  }

  /* ---------- 14. 28+3 Sprint: exam se peeche gin kar plan ---------- */
  function sprintPhase(daysLeft) {
    if (daysLeft > 31) return { name: 'नींव (Sprint से पहले)', target: 65, note: 'अभी 28+3 Sprint शुरू नहीं हुआ — कमज़ोर विषय और Master Pack पर ध्यान दें। Sprint exam से 31 दिन पहले अपने आप शुरू होगा।' };
    if (daysLeft > 14) return { name: 'Secure चरण', target: 65, note: 'पहले सुरक्षित अंक पक्के करें — भारी विषय, रोज़ एक फुल मॉक, गलती का पहला repeat 48 घंटे के अंदर (फिर 3रे और 7वें दिन)।' };
    if (daysLeft > 3) return { name: 'Push चरण', target: 80, note: 'अब अंक बढ़ाने का समय — Trap Drill, High-Yield revision, मॉक में गति + सटीकता दोनों।' };
    if (daysLeft >= 0) return { name: 'आख़िरी 3 दिन', target: 80, note: 'नया कुछ नहीं — सिर्फ़ revision, PYQ paper, Taaza Aankade और नींद। हल्का मॉक ही दें।' };
    return { name: 'Exam हो चुका', target: 0, note: 'ये तारीख़ बीत चुकी है — नई exam तारीख़ डालें।' };
  }
  function sprintPlan(ctx, examDate) {
    var today = todayKey();
    var daysLeft = daysBetween(today, examDate);
    var maxMarks = EXAM_MAX[ctx.track] || 100;
    var prioSubjects = (ctx.prio || []).map(function (p) { return p.subject; });
    if (!prioSubjects.length) prioSubjects = Object.keys(ctx.weights || {});
    var rows = [];
    var start = Math.min(daysLeft, 31);
    for (var d = start; d >= 0; d--) {
      var date = addDays(examDate, -d);
      var dow = new Date(date + 'T00:00:00').getDay();
      var subj = prioSubjects.length ? prioSubjects[(31 - d) % prioSubjects.length] : null;
      var task;
      if (d === 0) task = '🎯 EXAM DAY — शांत रहें, 3-Round Mode: pakke → 50-50 → बचे पर E';
      else if (d <= 3) task = 'सिर्फ़ revision + Taaza Aankade + एक हल्का PYQ paper';
      else if (dow === 0) task = 'रविवार: असली PYQ paper (समय लगाकर) + उसकी गलतियाँ नोट करें';
      else if (d % 7 === 0) task = 'फुल मॉक + Negative Coach हिसाब + गलती backlog साफ़';
      else task = 'फुल मॉक + ' + (subj ? window.subjectLabel(subj) : 'कमज़ोर विषय') + ' टॉपिक टेस्ट + Trap Drill';
      rows.push({ daysLeft: d, date: date, task: task, isToday: date === today,
        phase: d > 14 ? 'Secure ' + Math.round(maxMarks * 0.65) : d > 3 ? 'Push ' + Math.round(maxMarks * 0.8) : 'Final' });
    }
    return { daysLeft: daysLeft, rows: rows, maxMarks: maxMarks };
  }

  /* ---------- 15. Roz Full-Mock Calendar (Ravivaar = asal PYQ) ---------- */
  function mockCalendar(ctx, ndays) {
    var tests = window.TESTS || [];
    var track = ctx.track;
    var mocks = tests.filter(function (t) {
      return t.type === 'mock' && (t.exam === track || (track === 'both' && (t.exam === 'suchna' || t.exam === 'anudeshak' || t.exam === 'both')));
    });
    var pyqs = tests.filter(function (t) {
      return t.type === 'pyq' && (window.testQCount ? window.testQCount(t) : (t.qids || []).length) >= 90 &&
        (t.exam === track || (track === 'both' && (t.exam === 'suchna' || t.exam === 'anudeshak' || t.exam === 'both')));
    });
    if (!pyqs.length) {
      /* Vanpal jaisi bharti me 90+ ka paper nahi — Ravivaar ke liye sabse
         bada asal paper fallback, khaali din nahi. */
      var own = tests.filter(function (t) {
        return t.type === 'pyq' &&
          (t.exam === track || (track === 'both' && (t.exam === 'suchna' || t.exam === 'anudeshak' || t.exam === 'both')));
      }).sort(function (a, b) {
        return (window.testQCount ? window.testQCount(b) : (b.qids || []).length) -
          (window.testQCount ? window.testQCount(a) : (a.qids || []).length);
      });
      if (own.length) pyqs = [own[0]];
    }
    var doneOn = {};
    (ctx.attempts || []).forEach(function (a) {
      doneOn[a.testId + '|' + (window.Coach ? window.Coach.dateKey(a.at) : '')] = a;
    });
    var today = todayKey();
    /* Unseen-first: jis mock me sabse zyada naye (na dekhe) prashn hain woh pehle;
       barabari par seeded kram taaki calendar stable rahe. PYQ rotation waisa hi. */
    var mockOrder = seededShuffle(mocks, 'mockcal:' + track).map(function (t, i) {
      var uu = window.testUniqueUnseen ? window.testUniqueUnseen(t) : { unseen: null };
      return { t: t, i: i, unseen: uu.unseen != null ? uu.unseen : (window.testQCount ? window.testQCount(t) : 0) };
    }).sort(function (a, b) { return b.unseen - a.unseen || a.i - b.i; })
      .map(function (x) { return x.t; });
    var pyqOrder = seededShuffle(pyqs, 'pyqcal:' + track);
    var rows = [], mi = 0, pi = 0;
    var epoch = daysBetween('2026-01-01', today);
    if (pyqOrder.length) pi = ((Math.floor(epoch / 7) % pyqOrder.length) + pyqOrder.length) % pyqOrder.length;
    for (var i = 0; i < (ndays || 14); i++) {
      var date = addDays(today, i);
      var dow = new Date(date + 'T00:00:00').getDay();
      var isSunday = dow === 0;
      var test = isSunday && pyqOrder.length ? pyqOrder[pi++ % pyqOrder.length]
        : mockOrder.length ? mockOrder[mi++ % mockOrder.length] : null;
      rows.push({ date: date, dow: dow, isSunday: isSunday, test: test,
        done: test ? doneOn[test.id + '|' + date] : null, isToday: i === 0 });
    }
    return rows;
  }

  /* ---------- 18. Negative Marking Coach (result par 50-50 hisaab) ---------- */
  function negCoach(o) {
    var perQ = o.perQ || 1, neg = o.negative || 0;
    var r2 = function (x) { return Math.round(x * 100) / 100; };
    var blank = o.blank || 0, blankPenalty = o.blankPenalty || 0;
    if (!neg) {
      /* Negative nahi = har prayas ka ausat fayda; E bharna bhi ghata hai,
         bilkul khaali to katauti ke saath sabse bada ghata. */
      return '<div class="panel neg-panel" style="margin-bottom:20px"><h3>🎯 Negative Marking Coach — नेगेटिव नहीं, तो हर सवाल लगाएँ</h3>' +
        '<p>इस टेस्ट में गलत उत्तर पर नेगेटिव मार्किंग <b>नहीं</b> है — इसलिए <b>हर सवाल पर प्रयास करें</b>: ' +
        '50-50 तो क्या, अंधा तुक्का भी औसत +' + r2(perQ / 4) + ' अंक देता है, जबकि E भरने से 0 मिलता है। ' +
        'E सिर्फ़ तब भरें जब समय बिल्कुल न बचे; बिल्कुल खाली छोड़ना सबसे महंगा है' +
        (blank ? ' — आपके <b>' + blank + ' खाली प्रश्नों पर −' + r2(blankPenalty) + ' अंक</b> कटे, ' +
          'वही सवाल तुक्के से लगाते तो औसत +' + r2(blank * perQ / 4) + ' अंक और मिलते।' : '।') +
        '</p><p>फिर भी सटीकता ही असली स्कोर है: आपके ' + o.wrong + ' गलत सवाल सही होते तो +' +
        r2(o.wrong * perQ) + ' अंक और मिलते।</p></div>';
    }
    var ev5350 = r2(0.5 * perQ - 0.5 * neg);
    var breakeven = Math.round((neg / (perQ + neg)) * 100);
    var tukkaCost = r2(o.wrong * neg);
    var opportunity = r2(o.wrong * (perQ + neg));
    var verdict = ev5350 > 0
      ? '50-50 पर भी प्रयास फ़ायदेमंद है (औसत +' + ev5350 + ' अंक/सवाल) — दो विकल्प कट जाएँ तो ज़रूर लगाएँ।'
      : '50-50 पर प्रयास घाटे का है — जब तक ' + breakeven + '% से ज़्यादा पक्का न हो, E भरकर छोड़ें।';
    return '<div class="panel neg-panel" style="margin-bottom:20px"><h3>🎯 Negative Marking Coach — 50-50 का शुद्ध हिसाब</h3>' +
      '<div class="neg-grid">' +
      '<div class="stat"><b>' + (ev5350 > 0 ? '+' : '') + ev5350 + ' अंक</b><span>50-50 तुक्के का औसत (प्रति सवाल)</span></div>' +
      '<div class="stat"><b>' + breakeven + '%</b><span>कम से कम इतना पक्का हो तभी लगाएँ</span></div>' +
      '<div class="stat"><b style="color:#c0392b">−' + tukkaCost + ' अंक</b><span>तुक्कों की सीधी कीमत (' + o.wrong + ' गलत × −' + r2(neg) + ')</span></div>' +
      '<div class="stat"><b style="color:#c0392b">' + opportunity + ' अंक</b><span>कुल झूला — सही होते तो इतना अंतर पड़ता</span></div>' +
      '</div>' +
      '<p>हिसाब: सही पर +' + r2(perQ) + ', गलत पर −' + r2(neg) + '। 50-50 में आधा समय सही, आधा गलत → औसत ' +
      (ev5350 > 0 ? '+' : '') + ev5350 + ' अंक। <b>' + verdict + '</b></p>' +
      '<p class="sub">नियम याद रखें: 4 विकल्प में से 2 कट गए = 50-50। एक भी नहीं कटा = 25% — ' +
      (0.25 * perQ - 0.75 * neg > 0 ? 'फिर भी औसत फ़ायदा है, प्रयास करें।' : 'औसत घाटा है, E भरें।') +
      ' छोड़े गए ' + o.skipped + ' सवालों में से जो 50-50 थे, वे अंक मेज़ पर रह गए।</p>' +
      (blank ? '<p><b>खाली छोड़ने की कीमत:</b> ' + blank + ' प्रश्न बिल्कुल खाली रहे — उन पर −' + r2(blankPenalty) +
        ' अंक कटे। जो सवाल न आए, उस पर <b>E ज़रूर भरें</b>: E पर कोई कटौती नहीं, खाली पर प्रश्न के अंक का 1/3 कटता है।</p>' : '') +
      '</div>';
  }

  /* ---------- 19. Offline Pack per exam ---------- */
  function examChunks(exam) {
    var need = {}, qcount = 0, tcount = 0;
    (window.TESTS || []).forEach(function (t) {
      var ok = exam === 'both'
        ? (t.exam === 'both' || t.exam === 'suchna' || t.exam === 'anudeshak')
        : (window.vacancyAllowsTest ? window.vacancyAllowsTest(exam, t) : t.exam === exam);
      if (!ok) return;
      tcount++;
      (t.qids || []).forEach(function (id) {
        qcount++;
        var c = window.chunkForQid ? window.chunkForQid(id) : null;
        if (c) {
          need[c] = true;
          /* v160 split: asal chunk ke saath uska -b hissa bhi, warna
             offline pack me aadhe prashn gayab rahenge */
          var SPLIT_B = { 'data/questions-police-pyq.js': 'data/questions-police-pyq-b.js',
            'data/questions-library-pyq.js': 'data/questions-library-pyq-b.js',
            'data/questions-library-pyq-2.js': 'data/questions-library-pyq-2b.js',
            'data/questions-library-pyq-4.js': 'data/questions-library-pyq-4b.js',
            'data/questions-library-pyq-5.js': 'data/questions-library-pyq-5b.js' };
          if (SPLIT_B[c]) need[SPLIT_B[c]] = true;
        }
      });
    });
    return { chunks: Object.keys(need), tests: tcount, qids: qcount };
  }
  function downloadPack(exam, btn, statusEl) {
    /* Chunk ginati asal qids se hai — meta page se aaye to pehle full. */
    if (!window.TESTS_FULL && window.loadTestsFull) {
      if (statusEl) statusEl.textContent = 'Test data load ho raha hai…';
      window.loadTestsFull().then(function () { downloadPack(exam, btn, statusEl); })
        .catch(function () { if (statusEl) statusEl.textContent = 'Load nahi hua — internet check karke dobara try karo.'; });
      return;
    }
    var info = examChunks(exam);
    var core = ['index.html', 'coach.html', 'tests.html', 'test.html', 'pyq.html', 'analysis.html',
      'syllabus.html', 'progress.html', 'assets/css/style.css?v=' + CACHE_VER.slice(1),
      'assets/js/common.js?v=' + CACHE_VER.slice(1), 'assets/js/cards.js?v=' + CACHE_VER.slice(1),
      'assets/js/coach-core.js?v=' + CACHE_VER.slice(1), 'assets/js/app-features.js?v=' + CACHE_VER.slice(1),
      'assets/js/app-features2.js?v=' + CACHE_VER.slice(1), 'assets/js/attempt.js?v=' + CACHE_VER.slice(1),
      'assets/js/coach.js?v=' + CACHE_VER.slice(1), 'assets/js/figure.js?v=' + CACHE_VER.slice(1),
      'data/bank-index.js?v=' + CACHE_VER.slice(1), 'data/tests.js?v=' + CACHE_VER.slice(1), 'data/tests-meta.js?v=' + CACHE_VER.slice(1),
      'data/notes.js?v=' + CACHE_VER.slice(1), 'data/pyq-repeat.js?v=' + CACHE_VER.slice(1),
      'data/master-pack.js?v=' + CACHE_VER.slice(1), 'data/taaza-aankade.js?v=' + CACHE_VER.slice(1),
      'vacancy.html','gk-hub.html','notes.html','current-affairs.html','revision.html','omr-checker.html',
      'assets/js/feature389.js?v=' + CACHE_VER.slice(1), 'assets/js/top10.js?v=' + CACHE_VER.slice(1),
      'assets/js/ux-upgrade.js?v=' + CACHE_VER.slice(1), 'assets/js/ca-page.js?v=' + CACHE_VER.slice(1),
      'assets/js/revision.js?v=' + CACHE_VER.slice(1), 'assets/js/omr-checker.js?v=' + CACHE_VER.slice(1),
      'assets/js/vacancy.js?v=' + CACHE_VER.slice(1), 'assets/js/gk-hub.js?v=' + CACHE_VER.slice(1),
      'assets/js/notes8020.js?v=' + CACHE_VER.slice(1), 'assets/js/progress.js?v=' + CACHE_VER.slice(1),
      'assets/js/pyq.js?v=' + CACHE_VER.slice(1), 'assets/js/syllabus.js?v=' + CACHE_VER.slice(1),
      'assets/js/tests.js?v=' + CACHE_VER.slice(1), 'assets/js/analysis.js?v=' + CACHE_VER.slice(1),
      'assets/js/coach-collapse.js?v=' + CACHE_VER.slice(1), 'assets/js/home.js?v=' + CACHE_VER.slice(1),
      'data/questions-hi-1.js?v=' + CACHE_VER.slice(1), 'data/questions-hi-2.js?v=' + CACHE_VER.slice(1), 'data/questions-hi-3.js?v=' + CACHE_VER.slice(1), 'data/questions-hi-4.js?v=' + CACHE_VER.slice(1), 'data/option-why.js?v=' + CACHE_VER.slice(1), 'data/option-why-b.js?v=' + CACHE_VER.slice(1), 'data/option-why-2.js?v=' + CACHE_VER.slice(1), 'data/option-why-2b.js?v=' + CACHE_VER.slice(1), 'data/option-why-3.js?v=' + CACHE_VER.slice(1), 'data/option-why-3b.js?v=' + CACHE_VER.slice(1), 'data/option-why-4.js?v=' + CACHE_VER.slice(1), 'data/option-why-4b.js?v=' + CACHE_VER.slice(1), 'data/site-counts.js?v=' + CACHE_VER.slice(1),
      'data/gk-hub-data.js?v=' + CACHE_VER.slice(1), 'data/vacancy.js?v=' + CACHE_VER.slice(1),
      'data/notes-india.js?v=' + CACHE_VER.slice(1), 'data/omr-keys.js?v=' + CACHE_VER.slice(1),
      'data/sudhar-suchi.js?v=' + CACHE_VER.slice(1), 'favicon.svg', 'manifest.webmanifest'];
    var urls = core.concat(info.chunks.map(function (c) { return c + '?v=' + CACHE_VER.slice(1); }));
    if (!('caches' in window)) {
      statusEl.textContent = 'इस browser में offline cache उपलब्ध नहीं है — Chrome/Edge में खोलकर कोशिश करें।';
      return;
    }
    btn.disabled = true;
    var done = 0, bytes = 0, failed = 0;
    statusEl.textContent = 'Download शुरू… 0/' + urls.length + ' files';
    caches.open('ssca-offline-' + CACHE_VER).then(function (cache) {
      var chain = Promise.resolve();
      urls.forEach(function (u) {
        chain = chain.then(function () {
          return fetch(u).then(function (res) {
            if (!res.ok) throw new Error(u);
            return res.clone().blob().then(function (b) { bytes += b.size; return cache.put(u, res); });
          }).catch(function () { failed++; }).then(function () {
            done++;
            statusEl.textContent = 'Download हो रहा है… ' + done + '/' + urls.length + ' files (' +
              Math.round(bytes / 104857.6) / 10 + ' MB)';
          });
        });
      });
      return chain;
    }).then(function () {
      btn.disabled = false;
      var packs = read(KEYS.offline, {});
      packs[exam] = { at: Date.now(), files: urls.length - failed, mb: Math.round(bytes / 104857.6) / 10, ver: CACHE_VER };
      write(KEYS.offline, packs);
      statusEl.innerHTML = failed
        ? '⚠️ <b>Offline pack अधूरा है</b> — ' + (urls.length - failed) + '/' + urls.length +
          ' files आईं, ' + failed + ' नहीं आईं। Net ठीक होने पर फिर download करें; अधूरे pack पर भरोसा न करें।'
        : '✅ <b>' + esc(EXAM_LABEL[exam]) + ' offline pack तैयार</b> — ' + urls.length +
          ' files, ' + packs[exam].mb + ' MB। अब बिना net के भी इस भर्ती के ' + info.tests + ' टेस्ट खुलेंगे।';
    }).catch(function () {
      btn.disabled = false;
      statusEl.textContent = 'Download बीच में रुक गया — net जाँचकर फिर कोशिश करें। आधा pack भी काम करेगा, बची files पहली बार खुलने पर cache हो जाएँगी।';
    });
  }

  /* ---------- Coach page sections 14–19 ---------- */
  function renderCoach2(el, ctx) {
    if (!el) return;
    var track = ctx.track;
    var today = todayKey();
    var examDates = read(KEYS.examDate, {});
    var examDate = examDates[track] || '';
    var html = '';

    /* 14. 28+3 Sprint */
    html += '<h2 class="sec" id="sprint283">14. 28+3 Sprint — Exam से पीछे गिनकर Plan</h2>' +
      '<p class="sub">अपनी exam तारीख़ डालें — plan अपने आप बनेगा: पहले <b>Secure चरण</b> (सुरक्षित अंक), फिर <b>Push चरण</b>, ' +
      'आख़िरी 3 दिन सिर्फ़ revision। तारीख़ सिर्फ़ आपके browser में रहती है, कोई official तारीख़ हम नहीं भरते।</p>' +
      '<div class="panel"><div class="coach-form">' +
      '<label>' + esc(ctx.trackLabel) + ' exam तारीख़<input type="date" class="sel" id="exam-date" value="' + esc(examDate) + '"></label>' +
      '<button class="btn saffron" type="button" id="exam-date-save">Plan बनाएँ</button>' +
      (examDate ? '<button class="btn ghost" type="button" id="exam-date-clear">तारीख़ हटाएँ</button>' : '') +
      '</div><div id="sprint-plan" style="margin-top:12px"></div></div>';

    /* 15. Roz mock calendar */
    var cal = mockCalendar(ctx, 14);
    var DAY_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
    html += '<h2 class="sec" id="mock-calendar">15. रोज़ का मॉक टेस्ट — 14 दिन का Calendar</h2>' +
      '<p class="sub">रोज़ एक मॉक (' + esc(ctx.trackLabel) + '), <b>रविवार को असली PYQ paper</b>। ' +
      'मॉक असली PYQ से भर्ती-पैटर्न पर बने हैं (कठिनाई असली पेपर जैसी है, हर मॉक में formula exact नहीं बैठता), calendar में दोहराए नहीं जाते, और <b>जिस मॉक में सबसे ज़्यादा नए (न देखे) प्रश्न हैं वह पहले</b> आता है।</p>' +
      '<div class="panel"><table class="analysis"><tr><th>तारीख़</th><th>दिन</th><th>आज का टेस्ट</th><th>स्थिति</th></tr>' +
      cal.map(function (r) {
        return '<tr' + (r.isToday ? ' style="background:rgba(255,153,51,.14);font-weight:700"' : '') + '><td>' +
          dateLabel(r.date) + (r.isToday ? ' (आज)' : '') + '</td><td>' + DAY_HI[r.dow] +
          (r.isSunday ? ' 📜 PYQ' : '') + '</td><td>' +
          (r.test ? '<a href="test.html?id=' + encodeURIComponent(r.test.id) + '">' + esc(r.test.title) + '</a>' +
            (r.test.type === 'mock' && window.testUniqueUnseen
              ? ' <small>(' + window.testUniqueUnseen(r.test).unseen + '/' + (window.testQCount ? window.testQCount(r.test) : (r.test.qids || []).length) + ' नए प्रश्न)</small>' : '') : '—') +
          '</td><td>' + (r.done ? '✓ दिया (' + r.done.percent + '%)' : r.isToday ? 'आज देना है' : 'आने वाला') + '</td></tr>';
      }).join('') + '</table></div>';

    /* 16. Taaza Aankade */
    var taaza = window.TAAZA_AANKADE || [];
    var thisMonth = today.slice(0, 7);
    var live = taaza.filter(function (f) { return f.validTill >= thisMonth; });
    var expired = taaza.length - live.length;
    html += '<h2 class="sec" id="taaza">16. ताज़ा आँकड़े — तारीख़ के साथ, पुराने अपने आप बाहर</h2>' +
      '<p class="sub">Verified CA bank से लिए गए ताज़ा तथ्य (Rajasthan + India, World बिल्कुल नहीं)। हर तथ्य पर महीना और ' +
      'मान्यता (valid till) लिखी है — 8 महीने से पुराना तथ्य अपने आप हट जाता है। अंतिम update: <b>' +
      esc(window.TAAZA_UPDATED || '—') + '</b> • अभी <b>' + live.length + ' तथ्य</b> live' +
      (expired ? ' • ' + expired + ' पुराने हटाए गए' : '') + '। हर महीने नए तथ्य जुड़ते हैं, पुराने निकलते हैं।</p>' +
      '<div class="panel"><div class="coach-form">' +
      '<label>क्षेत्र<select class="sel" id="taaza-region"><option value="">सभी</option>' +
      '<option value="rajasthan">राजस्थान</option><option value="india">भारत</option></select></label>' +
      '<label>विषय<select class="sel" id="taaza-cat"><option value="">सभी विषय</option>' +
      Object.keys(CA_CATS).map(function (c) { return '<option value="' + c + '">' + CA_CATS[c] + '</option>'; }).join('') +
      '</select></label>' +
      '<label>खोजें<input type="search" class="sel" id="taaza-search" placeholder="शब्द लिखें…"></label></div>' +
      '<div id="taaza-list" style="margin-top:12px"></div></div>';

    /* 17. CA Hub */
    html += '<h2 class="sec" id="ca-hub">17. CA Hub — Current Affairs विषय-वार</h2>' +
      '<p class="sub">' + (window.caNote ? window.caNote() : 'करेंट अफेयर्स') + ' (राजस्थान + भारत, World 0) — विषय के हिसाब से बँटे हुए: ' +
      'योजना, पुरस्कार, सम्मेलन, खेल, बजट। जिस विषय में कमज़ोरी हो, उसी की 20 प्रश्न drill दें (difficulty formula के साथ)।</p>' +
      '<div class="panel"><button class="btn saffron" type="button" id="ca-load">CA Hub खोलें</button>' +
      '<div id="ca-hub-area" style="margin-top:12px"></div></div>';

    /* 19. Offline pack */
    var packs = read(KEYS.offline, {});
    html += '<h2 class="sec" id="offline-pack">18. Offline Pack — बिना Net के टेस्ट</h2>' +
      '<p class="sub">अपनी भर्ती का pack एक बार download करें — उसके सारे टेस्ट, PYQ और नोट्स browser cache में सेव हो जाएँगे। ' +
      'गाँव/धीमे net में भी टेस्ट खुलेंगे। Pack सिर्फ़ आपके phone/computer में रहता है।</p>' +
      '<div class="panel"><div class="btn-row" id="offline-btns">' +
      (window.VACANCY_ORDER || ['suchna', 'anudeshak', 'police', 'patwar', 'vdo']).map(function (e) {
        var info = examChunks(e);
        var p = packs[e];
        return '<button class="btn" type="button" data-pack="' + e + '">⬇ ' + EXAM_LABEL[e] +
          ' (' + info.tests + ' टेस्ट)' + (p ? ' ✓' : '') + '</button>';
      }).join('') + '</div>' +
      '<p class="sub" id="offline-status" style="margin-top:10px">' +
      (Object.keys(packs).length
        ? Object.keys(packs).map(function (e) {
            return EXAM_LABEL[e] + ' pack: ' + packs[e].mb + ' MB (' +
              new Date(packs[e].at).toLocaleDateString('hi-IN') + ')';
          }).join(' • ')
        : 'अभी कोई pack download नहीं है। Wi-Fi पर एक बार download कर लें, फिर net की चिंता ख़त्म।') +
      '</p></div>';

    el.innerHTML = html;

    /* --- Sprint bindings --- */
    function drawSprint() {
      var box = document.getElementById('sprint-plan');
      if (!examDate) {
        box.innerHTML = '<p class="sub">Exam तारीख़ डालते ही दिन-वार plan यहाँ दिखेगा — आज से exam तक, हर दिन क्या करना है।</p>';
        return;
      }
      var plan = sprintPlan(ctx, examDate);
      var ph = sprintPhase(plan.daysLeft);
      box.innerHTML = '<p><b>Exam: ' + dateLabel(examDate) + '</b> • बचे दिन: <b>' +
        (plan.daysLeft >= 0 ? plan.daysLeft : 'बीत गया') + '</b> • चरण: <b>' + ph.name + '</b>' +
        (ph.target ? ' • लक्ष्य: <b>' + Math.round(plan.maxMarks * ph.target / 100) + '/' + plan.maxMarks + ' अंक (' + ph.target + '%)</b>' : '') +
        '</p><p class="sub">' + ph.note + '</p>' +
        (plan.rows.length
          ? '<table class="analysis"><tr><th>तारीख़</th><th>बचे दिन</th><th>चरण</th><th>उस दिन का काम</th></tr>' +
            plan.rows.map(function (r) {
              return '<tr' + (r.isToday ? ' style="background:rgba(255,153,51,.14);font-weight:700"' : '') +
                '><td>' + dateLabel(r.date) + (r.isToday ? ' (आज)' : '') + '</td><td>' + r.daysLeft +
                '</td><td>' + r.phase + '</td><td>' + esc(r.task) + '</td></tr>';
            }).join('') + '</table>'
          : '');
    }
    drawSprint();
    document.getElementById('exam-date-save').addEventListener('click', function () {
      var v = document.getElementById('exam-date').value;
      if (!v) { window.alert('पहले exam तारीख़ चुनें।'); return; }
      examDate = v;
      examDates[track] = v;
      write(KEYS.examDate, examDates);
      drawSprint();
    });
    var clr = document.getElementById('exam-date-clear');
    if (clr) clr.addEventListener('click', function () {
      delete examDates[track]; write(KEYS.examDate, examDates); location.reload();
    });

    /* --- Taaza bindings --- */
    function drawTaaza() {
      var region = document.getElementById('taaza-region').value;
      var cat = document.getElementById('taaza-cat').value;
      var q = document.getElementById('taaza-search').value.trim().toLowerCase();
      var list = live.filter(function (f) {
        return (!region || f.region === region) && (!cat || f.cat === cat) &&
          (!q || (f.question + ' ' + f.answer + ' ' + f.note).toLowerCase().indexOf(q) !== -1);
      });
      document.getElementById('taaza-list').innerHTML =
        '<p class="sub">' + list.length + ' तथ्य दिख रहे हैं</p>' +
        (list.length ? list.map(function (f) {
          return '<div class="roz-card"><b>' + esc(f.question) + '</b>' +
            '<p style="margin:6px 0">उत्तर: <b>' + esc(f.answer) + '</b>' +
            (f.note ? ' — ' + esc(f.note) : '') + '</p>' +
            '<p class="sub">' + (f.region === 'rajasthan' ? 'राजस्थान' : 'भारत') + ' • ' + CA_CATS[f.cat] +
            ' • ' + monthLabel(f.month) + ' • मान्य: ' + monthLabel(f.validTill) + ' तक</p></div>';
        }).join('') : '<p>इस छँटनी में कोई तथ्य नहीं है।</p>');
    }
    drawTaaza();
    ['taaza-region', 'taaza-cat'].forEach(function (id) {
      document.getElementById(id).addEventListener('change', drawTaaza);
    });
    document.getElementById('taaza-search').addEventListener('input', drawTaaza);

    /* --- CA Hub bindings ---
       Button kabhi "loading" par atka nahi rehna chahiye: safal draw par
       button hide, kisi bhi fail (load ya draw) par retry button wapas.
       Data pehle se loaded ho (bank load se) to hub turant khul jata hai. */
    var caBtn = document.getElementById('ca-load');
    var caOpen = function () {
      try {
        drawCAHub(ctx);
        caBtn.hidden = true; caBtn.disabled = false;
        return true;
      } catch (e) {
        caBtn.hidden = false; caBtn.disabled = false;
        caBtn.textContent = 'लोड नहीं हुआ — फिर कोशिश करें';
        return false;
      }
    };
    if (window.QUESTIONS_CURRENT && window.QUESTIONS_CURRENT.length) caOpen();
    caBtn.addEventListener('click', function () {
      if (window.QUESTIONS_CURRENT && window.QUESTIONS_CURRENT.length) { caOpen(); return; }
      caBtn.disabled = true; caBtn.textContent = 'CA प्रश्न लोड हो रहे हैं…';
      var settled = false;
      var fail = function () {
        if (settled) return;
        settled = true;
        caBtn.disabled = false; caBtn.hidden = false;
        caBtn.textContent = 'लोड नहीं हुआ — फिर कोशिश करें';
      };
      var done = function () {
        if (settled) return;
        if (!(window.QUESTIONS_CURRENT && window.QUESTIONS_CURRENT.length)) { fail(); return; }
        settled = true;
        caOpen();
      };
      var s = document.createElement('script');
      s.src = 'data/questions-current.js?v=' + CACHE_VER.slice(1);
      s.onload = done;
      s.onerror = fail;
      document.head.appendChild(s);
      /* Script kabhi onload na de (cache/SW) to poll karke kholo, warna retry. */
      var tries = 0;
      var poll = setInterval(function () {
        if (settled) { clearInterval(poll); return; }
        if (window.QUESTIONS_CURRENT && window.QUESTIONS_CURRENT.length) { clearInterval(poll); done(); }
        else if (++tries >= 20) { clearInterval(poll); fail(); }
      }, 500);
    });

    /* --- Offline bindings --- */
    Array.prototype.forEach.call(el.querySelectorAll('[data-pack]'), function (b) {
      b.addEventListener('click', function () {
        downloadPack(b.getAttribute('data-pack'), b, document.getElementById('offline-status'));
      });
    });
  }

  function drawCAHub(ctx) {
    var area = document.getElementById('ca-hub-area');
    var qs = window.QUESTIONS_CURRENT || [];
    var byCat = {}, byMonth = {}, byRegion = {};
    qs.forEach(function (q) {
      var c = caCat(q);
      (byCat[c] = byCat[c] || []).push(q);
      byMonth[q.caMonth] = (byMonth[q.caMonth] || 0) + 1;
      byRegion[q.caRegion] = (byRegion[q.caRegion] || 0) + 1;
    });
    var months = Object.keys(byMonth).sort();
    area.innerHTML =
      '<p class="sub">महीने के हिसाब से: ' + months.map(function (m) {
        return monthLabel(m) + ' ' + byMonth[m];
      }).join(' • ') + '<br>क्षेत्र: राजस्थान ' + (byRegion.rajasthan || 0) + ' • भारत ' +
      (byRegion.india || 0) + ' • World 0</p>' +
      '<table class="analysis"><tr><th>विषय</th><th>प्रश्न</th><th>राजस्थान / भारत</th><th>Drill</th></tr>' +
      Object.keys(CA_CATS).filter(function (c) { return byCat[c] && byCat[c].length; })
        .sort(function (a, b) { return byCat[b].length - byCat[a].length; })
        .map(function (c) {
          var list = byCat[c];
          var raj = list.filter(function (q) { return q.caRegion === 'rajasthan'; }).length;
          return '<tr><td><b>' + CA_CATS[c] + '</b></td><td>' + list.length + '</td><td>' +
            raj + ' / ' + (list.length - raj) + '</td>' +
            '<td><button class="btn small saffron" type="button" data-ca-drill="' + c + '">20 प्रश्न drill</button></td></tr>';
        }).join('') + '</table>' +
      '<p class="sub" style="margin-top:10px">PYQ सबूत: Suchna/Anudeshak के CA सवालों में राजस्थान 96%, World 0 — ' +
      'इसलिए Hub में भी World नहीं है। योजना/बजट/आर्थिक समीक्षा पर विशेष ध्यान रखें।</p>';
    Array.prototype.forEach.call(area.querySelectorAll('[data-ca-drill]'), function (b) {
      b.addEventListener('click', function () {
        var c = b.getAttribute('data-ca-drill');
        var pool = byCat[c] || [];
        var today = todayKey();
        var mix = { easy: 4, medium: 8, hard: 8 }, out = [], used = {};
        ['easy', 'medium', 'hard'].forEach(function (d) {
          seededShuffle(pool.filter(function (q) { return q.difficulty === d; }), 'ca:' + c + ':' + d + ':' + today)
            .slice(0, mix[d]).forEach(function (q) { out.push(q); used[q.id] = 1; });
        });
        seededShuffle(pool, 'ca:fill:' + c + ':' + today).forEach(function (q) {
          if (out.length < 20 && !used[q.id]) { out.push(q); used[q.id] = 1; }
        });
        ctx.launchDynamic('ca-' + c, 'CA Hub Drill — ' + CA_CATS[c], out.slice(0, 20), 20, ctx.negForTrack());
      });
    });
  }

  window.AppF2 = {
    KEYS: KEYS, CA_CATS: CA_CATS, caCat: caCat, sprintPlan: sprintPlan,
    sprintPhase: sprintPhase, mockCalendar: mockCalendar, negCoach: negCoach,
    examChunks: examChunks, renderCoach2: renderCoach2
  };
})();
