/* Common: subject metadata, question bank assembly, storage, header/footer */
(function () {
  'use strict';

  window.SUBJECTS = {
    history:    { label: 'राजस्थान इतिहास', group: 'gk' },
    geography:  { label: 'राजस्थान भूगोल', group: 'gk' },
    district:   { label: 'जिला विशेष', group: 'gk' },
    culture:    { label: 'कला एवं संस्कृति', group: 'gk' },
    polity:     { label: 'राजनीति एवं प्रशासन', group: 'gk' },
    economy:    { label: 'अर्थव्यवस्था एवं योजनाएँ', group: 'gk' },
    science:    { label: 'सामान्य विज्ञान', group: 'ability' },
    reasoning:  { label: 'तर्कशक्ति (Reasoning)', group: 'ability' },
    numeracy:   { label: 'गणित एवं DI', group: 'ability' },
    fundamentals:{ label: 'Computer Fundamentals', group: 'computer' },
    office:     { label: 'MS Office / Data Processing', group: 'computer' },
    programming:{ label: 'Programming (C/C++/Java/Python)', group: 'computer' },
    dsa:        { label: 'Data Structures & Algorithms', group: 'computer' },
    os:         { label: 'OS & Computer Organization', group: 'computer' },
    networks:   { label: 'Computer Networks', group: 'computer' },
    security:   { label: 'Network Security', group: 'computer' },
    dbms:       { label: 'DBMS', group: 'computer' },
    sad:        { label: 'System Analysis & Design', group: 'computer' },
    web:        { label: 'Internet, Web & IoT', group: 'computer' },
    itdev:      { label: 'IT Developments & Mental Ability', group: 'computer' },
    pedagogy:   { label: 'शिक्षाशास्त्र (Pedagogy)', group: 'pedagogy' },
    current:    { label: 'करेंट अफेयर्स (मई–दिसंबर 2026)', group: 'gk' }
  };

  /* --- Build date-fact MCQs from RAJASTHAN_GK_DATES (deterministic options) --- */
  var DATE_SUBJECT = {
    'दुर्ग (निर्माण/समय)': 'culture',
    'प्रमुख संत (जन्म)': 'culture',
    'प्रमुख लोक देवता & देवियाँ (जन्म)': 'culture',
    'महल (समय)': 'culture',
    'मंदिर (समय)': 'culture',
    'प्रमुख हवेलियाँ, छतरियां & स्मारक (समय)': 'culture',
    'प्रमुख अभयारण्य / राष्ट्रीय उद्यान (दर्जा वर्ष)': 'geography',
    'प्रमुख शिलालेख (समय)': 'history',
    'प्रजामण्डल (समय)': 'history',
    'इतिहासकार / क्रांतिकारी (काल/जन्म)': 'history',
    'प्रमुख युद्ध (सन्)': 'history',
    'प्रमुख किसान आन्दोलन (सन्)': 'history',
    'बाघ परियोजनाएं / मृगवन (दर्जा वर्ष)': 'geography',
    'उद्योग (वर्ष)': 'economy',
    'प्रमुख संधियाँ & क्रांति (सन्)': 'history',
    'प्रमुख सभ्यताऐं (उत्खनन/समय)': 'history'
  };

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function dateQuestions() {
    var out = [], n = 0;
    var data = window.RAJASTHAN_GK_DATES || {};
    Object.keys(data).forEach(function (cat) {
      var facts = data[cat];
      var years = [];
      facts.forEach(function (f) { if (years.indexOf(f[1]) === -1) years.push(f[1]); });
      facts.forEach(function (f, idx) {
        n++;
        var seed = hash(cat + '|' + f[0]);
        var distract = [];
        var pool = years.filter(function (y) { return y !== f[1]; });
        for (var k = 0; k < pool.length && distract.length < 3; k++) {
          var pick = pool[(seed + k * 7) % pool.length];
          if (distract.indexOf(pick) === -1) distract.push(pick);
        }
        var options = distract.slice();
        var pos = seed % 4;
        options.splice(pos, 0, f[1]);
        out.push({
          id: 'date-' + ('00' + n).slice(-3) + '-' + idx,
          subject: DATE_SUBJECT[cat] || 'history',
          topic: cat, subtopic: 'महत्वपूर्ण तिथियाँ',
          exam: ['suchna', 'anudeshak'], difficulty: 'medium',
          q: '‘' + f[0] + '’ से संबंधित सही समय/वर्ष कौन-सा है? (' + cat + ')',
          options: options, answer: pos,
          explanation: f[0] + ' — ' + f[1] + '।',
          source: 'practice'
        });
      });
    });
    return out;
  }

  /* --- Assemble full bank (chunks may be lazy-loaded; see loadBank) --- */
  function buildBank() {
    var bank = [];
    (window.QUESTIONS_GK || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_COMPUTER || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_WAVE1 || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_WAVE2 || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_WAVE3 || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_WAVE4 || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_WAVE5 || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_WAVE6 || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_CURRENT || []).forEach(function (q) { bank.push(q); });
    dateQuestions().forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_PYQ || []).forEach(function (q) { bank.push(q); });
    window.BANK = bank;
    window.BANK_BY_ID = {};
    bank.forEach(function (q) { window.BANK_BY_ID[q.id] = q; });
    return bank;
  }
  buildBank();

  /* Lazy-load question-bank chunks on demand (fast first paint on slow networks).
     Order matters: wave GK files define the array, computer files concat onto it. */
  var BANK_CHUNKS = [
    'data/questions-gk.js', 'data/questions-computer.js',
    'data/questions-wave1-gk.js', 'data/questions-wave1-computer.js',
    'data/questions-wave2-gk.js', 'data/questions-wave2-ability.js', 'data/questions-wave2-computer.js',
    'data/questions-wave3-gk.js', 'data/questions-wave3-gk2.js', 'data/questions-wave3-ability.js', 'data/questions-wave3-computer.js', 'data/questions-wave3-computer2.js',
    'data/questions-wave4-gk.js', 'data/questions-wave4-gk2.js', 'data/questions-wave4-gk3.js', 'data/questions-wave4-ability.js', 'data/questions-wave4-computer.js', 'data/questions-wave4-computer2.js',
    'data/questions-wave5-gk.js', 'data/questions-wave5-gk2.js', 'data/questions-wave6.js', 'data/questions-wave6-2.js', 'data/questions-current.js',
    'data/rajasthan-gk-dates.js', 'data/pyq.js'
  ];
  var bankPromise = null;
  window.bankLoaded = function () {
    return !!(window.QUESTIONS_WAVE6 && window.QUESTIONS_CURRENT && window.QUESTIONS_PYQ);
  };
  window.loadBank = function () {
    if (window.bankLoaded()) return Promise.resolve(window.BANK);
    if (bankPromise) return bankPromise;
    bankPromise = BANK_CHUNKS.reduce(function (chain, src) {
      return chain.then(function () {
        return new Promise(function (resolve, reject) {
          var s = document.createElement('script');
          s.src = src + '?v=15';
          s.onload = resolve;
          s.onerror = function () { reject(new Error('load failed: ' + src)); };
          document.head.appendChild(s);
        });
      });
    }, Promise.resolve()).then(function () { return buildBank(); });
    return bankPromise;
  };
  window.bankTotal = function () {
    return window.bankLoaded() ? window.BANK.length
      : (window.BANK_INDEX ? window.BANK_INDEX.total : window.BANK.length);
  };
  window.subjectCount = function (s) {
    if (window.bankLoaded()) return window.BANK.filter(function (q) { return q.subject === s; }).length;
    return (window.BANK_INDEX && window.BANK_INDEX.bySubject[s]) || 0;
  };

  /* --- Storage: attempts + wrong notebook --- */
  var KEY = 'ssca_attempts_v1', WKEY = 'ssca_wrong_v1', SKEY = 'ssca_skipped_v1';
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  window.Store = {
    attempts: function () { return read(KEY, []); },
    addAttempt: function (a) { var all = read(KEY, []); all.push(a); write(KEY, all); },
    bestFor: function (testId) {
      var best = null;
      read(KEY, []).forEach(function (a) {
        if (a.testId === testId && (best === null || a.percent > best.percent)) best = a;
      });
      return best;
    },
    attemptsFor: function (testId) { return read(KEY, []).filter(function (a) { return a.testId === testId; }); },
    wrongIds: function () { return read(WKEY, []); },
    addWrong: function (ids) {
      var cur = read(WKEY, []);
      ids.forEach(function (id) { if (cur.indexOf(id) === -1) cur.push(id); });
      write(WKEY, cur);
    },
    removeWrong: function (ids) { write(WKEY, read(WKEY, []).filter(function (id) { return ids.indexOf(id) === -1; })); },
    clearWrong: function () { write(WKEY, []); },
    skippedIds: function () { return read(SKEY, []); },
    addSkipped: function (ids) {
      var cur = read(SKEY, []);
      ids.forEach(function (id) { if (cur.indexOf(id) === -1) cur.push(id); });
      write(SKEY, cur);
    },
    removeSkipped: function (ids) { write(SKEY, read(SKEY, []).filter(function (id) { return ids.indexOf(id) === -1; })); },
    clearSkipped: function () { write(SKEY, []); }
  };

  window.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  window.fmtTime = function (sec) {
    sec = Math.max(0, Math.round(sec));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    function p(x) { return (x < 10 ? '0' : '') + x; }
    return h > 0 ? h + ':' + p(m) + ':' + p(s) : p(m) + ':' + p(s);
  };
  window.subjectLabel = function (s) { return (window.SUBJECTS[s] || {}).label || s; };


  /* --- Progress backup export/import (all ssca_* keys) --- */
  var BACKUP_KEYS = ['ssca_attempts_v1', 'ssca_wrong_v1', 'ssca_skipped_v1', 'ssca_prefs_v1',
    'ssca_coach_profile_v1', 'ssca_coach_diagnostic_v1', 'ssca_revision_v1', 'ssca_seen_v1',
    'ssca_mission_v1', 'ssca_typing_v1', 'ssca_revision_done_v1', 'ssca_last_backup_v1'];
  window.Backup = {
    keys: BACKUP_KEYS,
    exportData: function () {
      var data = {};
      BACKUP_KEYS.forEach(function (k) {
        var v = read(k, null);
        if (v != null) data[k] = v;
      });
      write('ssca_last_backup_v1', Date.now());
      return { app: 'suchna-sahayak-anudeshak-test-series', version: 1, exportedAt: new Date().toISOString(), data: data };
    },
    importData: function (obj) {
      if (!obj || obj.app !== 'suchna-sahayak-anudeshak-test-series' || !obj.data) {
        throw new Error('invalid backup file');
      }
      var current = {};
      BACKUP_KEYS.forEach(function (k) { var v = read(k, null); if (v != null) current[k] = v; });
      var imported = {};
      BACKUP_KEYS.forEach(function (k) { if (obj.data[k] != null) imported[k] = obj.data[k]; });
      var merged = (window.Coach && window.Coach.mergeBackup)
        ? window.Coach.mergeBackup(current, imported)
        : Object.assign({}, imported, current);
      Object.keys(merged).forEach(function (k) { write(k, merged[k]); });
      return merged;
    },
    lastBackup: function () { return read('ssca_last_backup_v1', 0) || 0; }
  };

  /* Best-score label that stays honest when a test's question count changed */
  window.bestLabel = function (best, test) {
    if (!best) return '';
    var base = best.score + '/' + best.maxScore + ' (' + best.percent + '%)';
    if (test && best.maxScore !== test.marks) {
      base += ' — पुराने ' + best.maxScore + '-अंक संस्करण में; अब टेस्ट ' + test.marks + ' अंक का है';
    }
    return base;
  };

  /* --- Preferences: theme, font size, UI language (persisted) --- */
  var PKEY = 'ssca_prefs_v1';
  var prefs = read(PKEY, {}) || {};
  prefs.theme = prefs.theme === 'dark' ? 'dark' : 'light';
  prefs.font = [0.92, 1, 1.14].indexOf(prefs.font) !== -1 ? prefs.font : 1;
  prefs.lang = prefs.lang === 'en' ? 'en' : 'hi';
  window.Prefs = {
    get: function () { return prefs; },
    set: function (patch) {
      Object.keys(patch).forEach(function (k) { prefs[k] = patch[k]; });
      write(PKEY, prefs); applyPrefs();
    }
  };
  function applyPrefs() {
    var r = document.documentElement;
    r.setAttribute('data-theme', prefs.theme);
    r.setAttribute('lang', prefs.lang === 'en' ? 'en' : 'hi');
    r.style.setProperty('--fs', prefs.font);
  }
  applyPrefs();

  /* UI labels only — questions/notes stay Hindi (technical terms already English) */
  var I18N = {
    home: ['होम', 'Home'], coach: ['चयन कोच', 'Selection Coach'],
    tests: ['टेस्ट सीरीज़', 'Test Series'], pyq: ['PYQ (पिछले पेपर)', 'PYQ Papers'],
    analysis: ['2022 vs 2026 Analysis', '2022 vs 2026 Analysis'],
    syllabus: ['सिलेबस', 'Syllabus'], progress: ['मेरी प्रगति', 'My Progress'],
    tagline: ['टेस्ट सीरीज़ — सिर्फ़ दो भर्तियाँ, पूरा सिलेबस', 'Test Series — only two recruitments, full syllabus'],
    notebook: ['गलती रजिस्टर', 'Error Notebook'],
    loading: ['लोड हो रहा है…', 'Loading…']
  };
  window.t = function (key) {
    var e = I18N[key]; if (!e) return key;
    return prefs.lang === 'en' ? e[1] : e[0];
  };
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    var e = I18N[el.getAttribute('data-i18n')];
    if (e) el.textContent = prefs.lang === 'en' ? e[1] : e[0];
  });

  /* Shared dynamic-test launcher (coach / sprint / bridge) */
  window.launchCoachTest = function (kind, title, questions, minutes, negative, note) {
    var test = {
      id: 'coach-' + kind, title: title, type: 'coach', exam: 'both', subject: null,
      paper: 'चयन कोच', qids: questions.map(function (q) { return q.id; }),
      marks: questions.length, minutes: minutes, negative: negative, perQ: 1,
      coachKind: kind, note: note || ''
    };
    try { sessionStorage.setItem('ssca_dynamic_test', JSON.stringify(test)); } catch (e) {}
    location.href = 'test.html?id=coach-' + kind;
  };

  /* --- Header / footer --- */
  var page = (location.pathname.split('/').pop() || 'index.html');
  function navLink(href, label) {
    return '<a href="' + href + '"' + (page === href ? ' class="active"' : '') + '>' + label + '</a>';
  }
  var header = document.getElementById('site-header');
  if (header) {
    header.innerHTML =
      '<div class="wrap"><div class="header-in">' +
      '<a class="logo" href="index.html"><span class="logo-mark">टे</span><span><b>सूचना सहायक • कंप्यूटर अनुदेशक</b><span>' + window.t('tagline') + '</span></span></a>' +
      '<div class="pref-bar" role="group" aria-label="Display settings">' +
      '<button type="button" class="pref-btn" id="pref-theme" title="Dark / Light mode">' + (prefs.theme === 'dark' ? '☀ Light' : '🌙 Dark') + '</button>' +
      '<button type="button" class="pref-btn" id="pref-font-down" title="Font छोटा">A−</button>' +
      '<button type="button" class="pref-btn" id="pref-font-up" title="Font बड़ा">A+</button>' +
      '<button type="button" class="pref-btn" id="pref-lang" title="UI language (प्रश्न हिंदी में रहेंगे)">' + (prefs.lang === 'en' ? 'हिंदी' : 'English UI') + '</button>' +
      '</div></div><nav class="main" aria-label="मुख्य नेविगेशन">' +
      navLink('index.html', window.t('home')) +
      navLink('coach.html', window.t('coach')) +
      navLink('tests.html', window.t('tests')) +
      navLink('pyq.html', window.t('pyq')) +
      navLink('analysis.html', window.t('analysis')) +
      navLink('syllabus.html', window.t('syllabus')) +
      navLink('progress.html', window.t('progress')) +
      '</nav></div>';
    document.getElementById('pref-theme').addEventListener('click', function () {
      window.Prefs.set({ theme: prefs.theme === 'dark' ? 'light' : 'dark' }); location.reload();
    });
    document.getElementById('pref-font-up').addEventListener('click', function () {
      window.Prefs.set({ font: prefs.font < 1 ? 1 : 1.14 });
    });
    document.getElementById('pref-font-down').addEventListener('click', function () {
      window.Prefs.set({ font: prefs.font > 1 ? 1 : 0.92 });
    });
    document.getElementById('pref-lang').addEventListener('click', function () {
      window.Prefs.set({ lang: prefs.lang === 'en' ? 'hi' : 'en' }); location.reload();
    });
  }
  var footer = document.getElementById('site-footer');
  if (footer) {
    footer.innerHTML =
      '<div class="wrap"><div class="foot-grid">' +
      '<div><h4>सूचना सहायक • कंप्यूटर अनुदेशक टेस्ट सीरीज़</h4>' +
      '<p>राजस्थान की सिर्फ़ दो भर्तियों — सूचना सहायक (Informatics Assistant) और बेसिक कंप्यूटर अनुदेशक — के सिलेबस पर आधारित टॉपिक टेस्ट, फुल मॉक टेस्ट और पिछले वर्षों के पेपर (PYQ)।</p></div>' +
      '<div><h4>टेस्ट</h4><ul>' +
      '<li><a href="tests.html?exam=suchna">सूचना सहायक टेस्ट</a></li>' +
      '<li><a href="tests.html?exam=anudeshak">कंप्यूटर अनुदेशक टेस्ट</a></li>' +
      '<li><a href="tests.html?type=mock">फुल मॉक टेस्ट</a></li>' +
      '<li><a href="pyq.html">PYQ पेपर</a></li>' +
      '<li><a href="analysis.html">2022 vs 2026 Analysis</a></li>' +
      '<li><a href="coach.html">चयन कोच (Selection Coach)</a></li></ul></div>' +
      '<div><h4>संपर्क</h4><ul>' +
      '<li>बनाया गया: <b>Vishal Vaishnav</b></li>' +
      '<li>WhatsApp: <a href="https://wa.me/916367180391" target="_blank" rel="noopener noreferrer">6367180391</a></li>' +
      '<li>Instagram: <a href="https://www.instagram.com/vishalvaishnav7023" target="_blank" rel="noopener noreferrer">vishalvaishnav7023</a></li>' +
      '</ul></div></div>' +
      '<p class="disclaimer">यह एक स्वतंत्र अभ्यास वेबसाइट है। इसका RSSB / RPSC या राजस्थान सरकार से कोई संबंध नहीं है। परीक्षा पैटर्न, सिलेबस और तिथियों की अंतिम जानकारी के लिए हमेशा आधिकारिक अधिसूचना देखें। अभ्यास प्रश्न सिलेबस-आधारित हैं; PYQ के रूप में केवल वही प्रश्न/पेपर दिए गए हैं जिनका स्रोत स्पष्ट लिखा है।</p>' +
      '</div>';
  }

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js?v=15').catch(function () {});
    });
  }
})();
