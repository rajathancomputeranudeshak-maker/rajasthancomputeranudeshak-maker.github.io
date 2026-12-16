/* Common: subject metadata, question bank assembly, storage, header/footer */
(function () {
  'use strict';
  /* Site root (domain root ya subpath, dono par sahi) — 404 deep-URL par bhi links/SW toote nahi */
  var ROOT = './';
  try { if (document.currentScript && document.currentScript.src) ROOT = new URL('../../', document.currentScript.src).pathname; } catch (e) {}
  window.SITE_ROOT = ROOT;

  window.SUBJECTS = {
    history:    { label: 'राजस्थान इतिहास', group: 'gk' },
    geography:  { label: 'राजस्थान भूगोल', group: 'gk' },
    district:   { label: 'जिला विशेष', group: 'gk' },
    culture:    { label: 'कला एवं संस्कृति', group: 'gk' },
    polity:     { label: 'राजनीति एवं प्रशासन', group: 'gk' },
    economy:    { label: 'अर्थव्यवस्था एवं योजनाएँ', group: 'gk' },
    law:        { label: 'महिला/बाल अधिकार एवं कानून', group: 'gk' },
    hindi:      { label: 'सामान्य हिंदी', group: 'language' },
    english:    { label: 'General English', group: 'language' },
    revenue:    { label: 'भूमि अभिलेख एवं राजस्व', group: 'gk' },
    panchayat:  { label: 'पंचायती राज एवं ग्रामीण विकास', group: 'gk' },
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
    current:    { label: 'करेंट अफेयर्स (मई–दिसंबर 2026)', group: 'gk' },
    'rajasthan-gk': { label: 'राजस्थान GK (Rajasthan GK)', group: 'gk' },
    'india-gk': { label: 'भारत GK (India GK)', group: 'gk' }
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
    (window.QUESTIONS_POLICE || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_POLICE_PYQ || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_PATWAR || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_PATWAR_PYQ || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_VDO || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_VDO_PYQ || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_NONVERBAL || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_INDIA_GK || []).forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_LIBRARY_PYQ || []).forEach(function (q) { bank.push(q); });
    dateQuestions().forEach(function (q) { bank.push(q); });
    (window.QUESTIONS_PYQ || []).forEach(function (q) { bank.push(q); });
    window.BANK = bank;
    window.BANK_BY_ID = {};
    bank.forEach(function (q) { window.BANK_BY_ID[q.id] = q; });
    return bank;
  }
  buildBank();

  /* Lazy-load question-bank chunks on demand (fast first paint on slow networks).
     Blueprint Update 3: chunks parallel load hote hain, aur ek test ke liye
     sirf uske qids wale chunks (loadForQids) — pura ~24 MB bank nahi. */
  var BANK_CHUNKS = [
    'data/questions-gk.js', 'data/questions-computer.js',
    'data/questions-wave1-gk.js', 'data/questions-wave1-computer.js',
    'data/questions-wave2-gk.js', 'data/questions-wave2-ability.js', 'data/questions-wave2-computer.js',
    'data/questions-wave3-gk.js', 'data/questions-wave3-gk2.js', 'data/questions-wave3-ability.js', 'data/questions-wave3-computer.js', 'data/questions-wave3-computer2.js',
    'data/questions-wave4-gk.js', 'data/questions-wave4-gk2.js', 'data/questions-wave4-gk3.js', 'data/questions-wave4-ability.js', 'data/questions-wave4-computer.js', 'data/questions-wave4-computer2.js',
    'data/questions-wave5-gk.js', 'data/questions-wave5-gk2.js', 'data/questions-wave6.js', 'data/questions-wave6-2.js', 'data/questions-current.js',
    'data/rajasthan-gk-dates.js', 'data/pyq.js',
    'data/questions-police.js', 'data/questions-police-pyq.js',
    'data/questions-patwar.js', 'data/questions-patwar-pyq.js',
    'data/questions-vdo.js', 'data/questions-vdo-pyq.js',
    'data/questions-nonverbal.js', 'data/questions-india-gk.js',
    'data/questions-library-pyq.js', 'data/questions-library-pyq-2.js', 'data/questions-library-pyq-3.js', 'data/questions-library-pyq-4.js', 'data/questions-library-pyq-5.js', 'data/questions-library-pyq-6.js', 'data/questions-library-pyq-7.js', 'data/questions-library-pyq-8.js', 'data/questions-library-pyq-9.js'
  ];
  /* qid-prefix -> chunk file, taaki ek test ke liye sirf zaroori chunks load hon */
  var CHUNK_RULES = {};
  [
    'base-cf base-db base-dbms base-dsa base-fund base-itd base-net base-off base-office base-os base-ped base-prog base-sad base-sec base-web: data/questions-computer.js',
    'ca: data/questions-current.js',
    'base-cult base-eco base-geo base-hist base-num base-pol base-rea base-sci: data/questions-gk.js',
    'cf-w1 db-w1 dsa-w1 itd-w1 net-w1 off-w1 os-w1 ped-w1 prog-w1 sad-w1 sec-w1 web-w1: data/questions-wave1-computer.js',
    'cult-w1 dist-w1 eco-w1 geo-w1 hist-w1 num-w1 pol-w1 rea-w1 sci-w1: data/questions-wave1-gk.js',
    'num-w2 rea-w2 sci-w2: data/questions-wave2-ability.js',
    'db-w2 dsa-w2 fund-w2 itd-w2 net-w2 off-w2 os-w2 ped-w2 prog-w2 sad-w2 sec-w2 web-w2: data/questions-wave2-computer.js',
    'cult-w2 dist-w2 eco-w2 geo-w2 hist-w2 pol-w2: data/questions-wave2-gk.js',
    'num-w3 rea-w3 sci-w3: data/questions-wave3-ability.js',
    'db-w3 net-w3 os-w3 prog-w3: data/questions-wave3-computer.js',
    'dsa-w3 fun-w3 itd-w3 off-w3 ped-w3 sad-w3 sec-w3 web-w3: data/questions-wave3-computer2.js',
    'cult-w3 hist-w3: data/questions-wave3-gk.js',
    'dist-w3 eco-w3 geo-w3 pol-w3: data/questions-wave3-gk2.js',
    'num-w4 rea-w4: data/questions-wave4-ability.js',
    'db-w4 net-w4 os-w4 prog-w4: data/questions-wave4-computer.js',
    'dsa-w4 fun-w4 itd-w4 off-w4 ped-w4 sad-w4 sec-w4 web-w4: data/questions-wave4-computer2.js',
    'cult-w4 hist-w4: data/questions-wave4-gk.js',
    'geo-w4 sci-w4: data/questions-wave4-gk2.js',
    'dist-w4 eco-w4 pol-w4: data/questions-wave4-gk3.js',
    'cult-w5 geo-w5 hist-w5: data/questions-wave5-gk.js',
    'dist-w5 eco-w5 pol-w5 sci-w5: data/questions-wave5-gk2.js',
    'dbms-w6 dist-w6 dsa-w6 fun-w6 itd-w6 net-w6 num-w6 off-w6 os-w6 ped-w6 prog-w6 sad-w6 sec-w6 web-w6: data/questions-wave6-2.js',
    'cult-w6 eco-w6 geo-w6 hist-w6 pol-w6 rea-w6 sci-w6: data/questions-wave6.js'
  ].forEach(function (line) {
    var parts = line.split(': ');
    parts[0].split(' ').forEach(function (k) { CHUNK_RULES[k] = parts[1]; });
  });
  function chunkForQid(id) {
    if (/^(jamadar2025|si2025p2-0604|reet2024l1|reet2024l2s2)-/.test(id)) return 'data/questions-library-pyq-9.js';
    if (!id) return null;
    if (/^si2025p2-0504-q(004|018|024|028)$/.test(id) || /^(animal2024y11|animal2024b14|animal2024z10|ldc2018p2|supw2024x31|lab2022geo|lab2026geo|pti2022p2|pyq-lib-si-2025-p1-hindi)-/.test(id) || (/^computor2024-/.test(id) && +id.split('-q')[1] > 20) || /^lab2026-p2-/.test(id) || (/^lab2022sci-p2-/.test(id) && +id.split('-q')[1] > 40) || (/^(tax2018p1|tax2018p2|ldc2018p1)-/.test(id) && +id.split('-q')[1] > 20)) return 'data/questions-library-pyq-8.js';
    if (/^(animal2024x12|animal2024c09|cl2014gs|sl2025c|pti2022p1|fg2022-132a|si2025p2-0504|rpsc-hm2018p1|animal2024a13|supw2019|ras2012|ras2010|ras2008)-/.test(id) || (/^sl2024b-/.test(id) && +id.split('-q')[1] > 10) || (/^lsa2022-/.test(id) && +id.split('-q')[1] > 20) || (/^lab2022sci-p2-/.test(id) && +id.split('-q')[1] > 20)) return 'data/questions-library-pyq-7.js';
    if (/^(srt2018b|srt2022b|srt2022d|so2023|pti2011|sl2024b|steno2024p2|agrisup2018|ldc2024p2|vanrak2022s2|vanpal2020s1|vanpal2020s2|st24b|tax2018p1|tax2018p2|ldc2018p1|lsa2022|lab2022sci|lsa2025|rpsc-st22a-re|rpsc-sl22b|rpsc-sl18b|sl2018a|sl2018c)-/.test(id) || (/^ldc2024p1-/.test(id) && +id.split('-q')[1] > 50) || (/^supw2024b62-/.test(id) && +id.split('-q')[1] > 40)) return 'data/questions-library-pyq-6.js';
    if (/^(cho2024|steno2024s1|computor2024|tpa2015|ra2016|geo2015|agri2021|fourth56hh|fourtha23z|fourthdb29|fourthjk1|deputy-jailor-2024|asst-prof-2023-gs3|hostel-2016|ldc2024p1|supw2024b62|srt2022c|srt2018a)-/.test(id)) return 'data/questions-library-pyq-5.js';
    if (/^(cet2022sr-134[ef]|reet2022-l2(urdu|punjabi|sindhi)|cet2024grad-b23|cet2024sr-(r15|t19|p12|v23)|sr-teacher-2024-gk[acd]|librarian-g3-2024-p1|protection-officer-2024-gs|computor2021-105|supervisor2026-4hj3|cond2025|agri2024)-/.test(id)) return 'data/questions-library-pyq-4.js';
    if (/^(cet2024|pyq-fourth|ldc2026|jail2025|ras2023|ras2024|si2021|si2016|schl2022|schl2024|schl2025|ras2021|ras2018|college-lecturer|acf-2018)-/.test(id)) return 'data/questions-library-pyq.js';
    if (/^(si2021b|si2021c|reet2025|agri2026|lab2026|fg2022|vanpal2026|cet2022)-/.test(id)) return 'data/questions-library-pyq-2.js';
    if (/^(jracc2023|eoro2025|ras2016|ras2015|cet2022sr|cet2024grad2|reet2022|ras2013o|ras2013d)-/.test(id)) return 'data/questions-library-pyq-3.js';
    if (id.indexOf('pyq-') === 0) return 'data/pyq.js';
    if (id.indexOf('polp-') === 0) return 'data/questions-police.js';
    if (/^pol20/.test(id)) return 'data/questions-police-pyq.js';
    if (id.indexOf('patp-') === 0) return 'data/questions-patwar.js';
    if (/^pat20/.test(id)) return 'data/questions-patwar-pyq.js';
    if (id.indexOf('vdop-') === 0) return 'data/questions-vdo.js';
    if (/^vdo/.test(id)) return 'data/questions-vdo-pyq.js';
    if (id.indexOf('nv-') === 0) return 'data/questions-nonverbal.js';
    if (id.indexOf('indgk-') === 0) return 'data/questions-india-gk.js';
    if (id.indexOf('ca-') === 0) return 'data/questions-current.js';
    if (id.indexOf('date-') === 0) return 'data/rajasthan-gk-dates.js';
    if (id.indexOf('top-w4-') === 0) {
      var tn = parseInt(id.slice(7), 10);
      if (tn <= 4 || (tn >= 20 && tn <= 23)) return 'data/questions-wave4-computer.js';
      if (tn <= 10) return 'data/questions-wave4-computer2.js';
      if (tn <= 12 || tn === 24 || tn === 25) return 'data/questions-wave4-gk.js';
      if (tn <= 14 || tn === 26 || tn === 29) return 'data/questions-wave4-gk2.js';
      if (tn <= 17 || tn === 30) return 'data/questions-wave4-gk3.js';
      return 'data/questions-wave4-ability.js';
    }
    var m = id.match(/^([a-z]+)-w(\d)-(\d+)/);
    if (m) {
      var num = parseInt(m[3], 10);
      if (m[1] === 'geo' && m[2] === '5' && num >= 158) return 'data/questions-wave5-gk2.js';
      if (m[1] === 'rea' && m[2] === '6' && num >= 85) return 'data/questions-wave6-2.js';
      return CHUNK_RULES[m[1] + '-w' + m[2]] || null;
    }
    return CHUNK_RULES['base-' + id.split('-')[0]] || null;
  }
  window.chunkForQid = chunkForQid;
  var loadedChunks = {}, chunkPromises = {};
  function loadChunk(src) {
    if (loadedChunks[src]) return Promise.resolve();
    if (chunkPromises[src]) return chunkPromises[src];
    chunkPromises[src] = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = ROOT + src + '?v=74';
      s.onload = function () { loadedChunks[src] = true; resolve(); };
      s.onerror = function () { delete chunkPromises[src]; reject(new Error('load failed: ' + src)); };
      document.head.appendChild(s);
    });
    return chunkPromises[src];
  }
  function loadChunks(list) {
    /* Ek saath saare chunk nahi — 4-4 karke, kam network par browser atke nahi */
    var queue = list.slice(), active = 0, done = 0;
    return new Promise(function (resolve, reject) {
      function next() {
        if (done >= list.length) { resolve(buildBank()); return; }
        while (active < 4 && queue.length) {
          active++;
          loadChunk(queue.shift()).then(function () { active--; done++; next(); }, reject);
        }
      }
      if (!list.length) { resolve(buildBank()); return; }
      next();
    });
  }
  window.bankLoaded = function () {
    return BANK_CHUNKS.every(function (c) { return loadedChunks[c]; });
  };
  window.loadBank = function () {
    if (window.bankLoaded()) return Promise.resolve(window.BANK);
    return loadChunks(BANK_CHUNKS);
  };
  /* Sirf diye gaye qids ke chunks load karo (topic test = aam taur par 1-4 chunks) */
  window.loadForQids = function (qids) {
    var need = {}, unknown = false;
    (qids || []).forEach(function (id) {
      if (window.BANK_BY_ID && window.BANK_BY_ID[id]) return;
      var c = chunkForQid(id);
      if (c) need[c] = true; else unknown = true;
    });
    if (unknown) return window.loadBank();
    var list = Object.keys(need).filter(function (c) { return !loadedChunks[c]; });
    if (!list.length) return Promise.resolve(window.BANK);
    return loadChunks(list);
  };
  window.bankTotal = function () {
    return window.bankLoaded() ? window.BANK.length
      : (window.BANK_INDEX ? window.BANK_INDEX.total : window.BANK.length);
  };
  window.subjectCount = function (s) {
    /* Rajasthan GK card = GK Special hub pool (tag-based, alag subject nahi);
       CA card = 300 month-wise CA prashn (472 me PYQ current bhi hai). */
    if (s === 'rajasthan-gk') return (window.GK_HUB && window.GK_HUB.rajasthan && window.GK_HUB.rajasthan.pool) || 9042;
    if (s === 'india-gk') return (window.GK_HUB && window.GK_HUB.india && window.GK_HUB.india.pool) || 3347;
    if (s === 'current') return 300;
    if (window.bankLoaded()) return window.BANK.filter(function (q) { return q.subject === s; }).length;
    return (window.BANK_INDEX && window.BANK_INDEX.bySubject[s]) || 0;
  };

  /* --- Per-question English (PYQ + Current Affairs; lazy data file) --- */
  var enPromise = null;
  window.englishLoaded = function () { return !!window.QUESTIONS_EN; };
  window.loadEnglish = function () {
    if (window.QUESTIONS_EN) return Promise.resolve(window.QUESTIONS_EN);
    if (enPromise) return enPromise;
    enPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = ROOT + 'data/questions-en.js?v=74';
      s.onload = function () { resolve(window.QUESTIONS_EN || {}); };
      s.onerror = function () { enPromise = null; reject(new Error('English data load failed')); };
      document.head.appendChild(s);
    });
    return enPromise;
  };
  /* English version mile to {q, options}, warna null (imaandar label ke liye).
     PYQ ka stored text pehle se English hai (asli paper bilingual tha);
     data/questions-en.js mein 2 Hindi PYQ + 300 CA ke anuvaad aur
     1,394 English-dominant mock practice questions (q+options as-is) hain. */
  /* Stored text pehle se shudh English hai (Devanagari 0, Roman-Hindi shabd nahi)
     to wahi English hai — alag anuvaad file me dohraane ki zaroorat nahi.
     Isse ~2,700 computer practice prashn English mode me aa gaye. */
  var HINGLISH = /\b(kya|kaun|kahan|kab|kyon|kyun|hai|hain|tha|thi|mein|ka|ki|ke|ko|se|par|aur|nahi|hota|hoti|hote|karein|karna|batao|nimn|upar|neeche|sahi|galat|chunein|likha|diya|gaya|gayi|wala|wali|bhi|toh|agar|jab|tab|kitna|kitni|kaunsa|kaunsi)\b/i;
  function storedEnglish(q) {
    var txt = (q.q || '') + ' ' + (q.options || []).join(' ');
    if (/[\u0900-\u097F]/.test(txt)) return false;
    if ((txt.match(/[A-Za-z]/g) || []).length < 15) return false;
    return !HINGLISH.test(q.q || '');
  }
  window.storedEnglish = storedEnglish;
  window.enFor = function (q) {
    if (!q) return null;
    var map = window.QUESTIONS_EN || {};
    if (map[q.id]) return map[q.id];
    if (q.lang === 'en') return { q: q.q, options: q.options };
    if (q.lang === 'hi') return null;
    if (q.source && q.source !== 'practice') return { q: q.q, options: q.options };
    if (storedEnglish(q)) return { q: q.q, options: q.options };
    return null;
  };
  window.hasEnglish = function (q) {
    if (!q) return false;
    if (q.lang === 'en') return true;
    if (q.lang === 'hi') return !!(window.QUESTIONS_EN && window.QUESTIONS_EN[q.id]);
    if (q.source && q.source !== 'practice') return true;
    if (q.id && q.id.indexOf('ca-') === 0) return true;
    if (window.QUESTIONS_EN && window.QUESTIONS_EN[q.id]) return true;
    return storedEnglish(q);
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

  /* Dekhe hue prashn (coach seen map) — mock unseen-first + asal unique ginati */
  var seenCacheRaw = null, seenCacheMap = {};
  window.seenIds = function () {
    var raw = null;
    try { raw = localStorage.getItem('ssca_seen_v1'); } catch (e) {}
    if (raw === seenCacheRaw) return seenCacheMap;
    seenCacheRaw = raw;
    var m = read('ssca_seen_v1', {});
    seenCacheMap = (m && typeof m === 'object' && !Array.isArray(m)) ? m : {};
    return seenCacheMap;
  };
  window.testUniqueUnseen = function (t) {
    var qids = (t && t.qids) || [];
    var uniq = {}, seen = window.seenIds(), unseen = 0, seenCount = 0;
    qids.forEach(function (id) {
      if (uniq[id]) return;
      uniq[id] = 1;
      if (seen[id]) seenCount++; else unseen++;
    });
    return { total: qids.length, unique: Object.keys(uniq).length, unseen: unseen, seen: seenCount };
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
    'ssca_mission_v1', 'ssca_typing_v1', 'ssca_revision_done_v1', 'ssca_last_backup_v1',
    'ssca_master_v1', 'ssca_reports_v1', 'ssca_flash_v1', 'ssca_roz20_v1', 'ssca_target_pct_v1',
    'ssca_attempt_inprogress_v1', 'ssca_exam_date_v1', 'ssca_offline_packs_v1', 'ssca_typing_last_passage_v1'];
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
      if (!obj || typeof obj !== 'object') throw new Error('File mein sahi data nahi mila — ye backup file nahi lagti.');
      if (obj.app !== 'suchna-sahayak-anudeshak-test-series') {
        throw new Error('Ye is website ki backup file nahi hai (app naam match nahi hua).');
      }
      if (!obj.data || typeof obj.data !== 'object') throw new Error('Backup file khaali hai — usmein progress data nahi hai.');
      var known = BACKUP_KEYS.filter(function (k) { return obj.data[k] != null; });
      if (!known.length) throw new Error('Backup file mein pehchana jaane wala progress data nahi mila.');
      var current = {};
      BACKUP_KEYS.forEach(function (k) { var v = read(k, null); if (v != null) current[k] = v; });
      var imported = {};
      BACKUP_KEYS.forEach(function (k) { if (obj.data[k] != null) imported[k] = obj.data[k]; });
      var merged = (window.Coach && window.Coach.mergeBackup)
        ? window.Coach.mergeBackup(current, imported)
        : Object.assign({}, imported, current);
      Object.keys(merged).forEach(function (k) { write(k, merged[k]); });
      merged.__importedKeys = known.length; merged.__exportedAt = obj.exportedAt || null; return merged;
    },
    lastBackup: function () { return read('ssca_last_backup_v1', 0) || 0; },
    /* Copy-paste backup code — dusre phone/domain par bina file ke le jaane ke liye */
    exportCode: function () {
      var json = JSON.stringify(window.Backup.exportData());
      return 'SSCA1.' + btoa(unescape(encodeURIComponent(json)));
    },
    importCode: function (code) {
      code = String(code || '').trim();
      if (code.indexOf('SSCA1.') !== 0) throw new Error('Ye sahi backup code nahi hai (SSCA1. se shuru hona chahiye).');
      var json;
      try { json = decodeURIComponent(escape(atob(code.slice(6)))); }
      catch (e) { throw new Error('Backup code adhoora ya kharab hai — poora code dobara copy karein.'); }
      return window.Backup.importData(JSON.parse(json));
    }
  };

  /* --- Progress Vault: IndexedDB mirror ---
     localStorage clear ho jaye to IndexedDB se progress wapas; dono jagah
     copy rehti hai. Server/login ab bhi nahi hai — ye usi device ki suraksha hai. */
  window.ProgressVault = (function () {
    var DB = 'ssca-progress-vault', STORE = 'kv', KEY = 'backup-v1';
    var status = { supported: !!window.indexedDB, mirroredAt: 0, restored: false, persisted: null };
    function open() {
      return new Promise(function (resolve, reject) {
        if (!window.indexedDB) return reject(new Error('no idb'));
        var req = indexedDB.open(DB, 1);
        req.onupgradeneeded = function () { req.result.createObjectStore(STORE); };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      });
    }
    function snapshot() {
      var data = {};
      BACKUP_KEYS.forEach(function (k) { var v = read(k, null); if (v != null) data[k] = v; });
      return { app: 'suchna-sahayak-anudeshak-test-series', version: 1, exportedAt: new Date().toISOString(), data: data };
    }
    function mirror() {
      var snap = snapshot();
      if (!Object.keys(snap.data).length) return Promise.resolve(false);
      return open().then(function (db) {
        return new Promise(function (resolve) {
          var tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).put(snap, KEY);
          tx.oncomplete = function () { status.mirroredAt = Date.now(); db.close(); resolve(true); };
          tx.onerror = function () { db.close(); resolve(false); };
        });
      }).catch(function () { return false; });
    }
    function restoreIfEmpty() {
      if (read('ssca_attempts_v1', []).length || read('ssca_coach_profile_v1', null)) return Promise.resolve(false);
      return open().then(function (db) {
        return new Promise(function (resolve) {
          var req = db.transaction(STORE).objectStore(STORE).get(KEY);
          req.onsuccess = function () {
            db.close();
            var snap = req.result;
            if (snap && snap.data && Object.keys(snap.data).length) {
              try { window.Backup.importData(snap); status.restored = true; resolve(true); return; } catch (e) {}
            }
            resolve(false);
          };
          req.onerror = function () { db.close(); resolve(false); };
        });
      }).catch(function () { return false; });
    }
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persist().then(function (p) { status.persisted = p; }).catch(function () {});
    }
    restoreIfEmpty().then(function (restored) {
      if (restored && !sessionStorage.getItem('ssca_vault_restored')) {
        sessionStorage.setItem('ssca_vault_restored', '1'); location.reload(); return;
      }
      mirror();
    });
    var mirrorTimer = null;
    function scheduleMirror() { clearTimeout(mirrorTimer); mirrorTimer = setTimeout(mirror, 1500); }
    document.addEventListener('visibilitychange', function () { if (document.hidden) mirror(); });
    window.addEventListener('beforeunload', function () { mirror(); });
    setInterval(scheduleMirror, 60000);
    return { status: status, mirrorNow: mirror };
  })();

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
  prefs.qlang = prefs.qlang === 'en' ? 'en' : 'hi';
  prefs.simple = prefs.simple !== false; /* naye vidyarthi ke liye saral mode default */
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
    if (document.body) document.body.classList.toggle('simple-mode', !!prefs.simple);
  }
  applyPrefs();

  /* UI labels only — questions/notes stay Hindi (technical terms already English) */
  var I18N = {
    home: ['होम', 'Home'], coach: ['चयन कोच', 'Selection Coach'],
    tests: ['टेस्ट सीरीज़', 'Test Series'], pyq: ['PYQ (पिछले पेपर)', 'PYQ Papers'],
    analysis: ['PYQ Analysis', 'PYQ Analysis'],
    syllabus: ['सिलेबस', 'Syllabus'], progress: ['मेरी प्रगति', 'My Progress'],
    tagline: ['टेस्ट सीरीज़ — पाँच भर्तियाँ, पूरा सिलेबस', 'Test Series — five recruitments, full syllabus'],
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
  var examParam = null;
  try { examParam = new URLSearchParams(location.search).get('exam'); } catch (e) {}
  function navLink(href, label) {
    var active = page === href ||
      (page === 'vacancy.html' && href === 'vacancy.html?exam=' + examParam) ||
      (page === 'test.html' && href === 'tests.html');
    return '<a href="' + ROOT + href + '"' + (active ? ' class="active"' : '') + '>' + label + '</a>';
  }
  function fixRootLinks(el) {
    if (!el) return;
    el.querySelectorAll('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (h === './') a.setAttribute('href', ROOT);
      else if (h && !/^(https?:|#|\/)/.test(h)) a.setAttribute('href', ROOT + h);
    });
  }
  var header = document.getElementById('site-header');
  if (header) {
    header.innerHTML =
      '<div class="wrap"><div class="header-in">' +
      '<a class="logo" href="./"><span class="logo-mark">टे</span><span><b>सूचना सहायक • कंप्यूटर अनुदेशक • पुलिस • पटवार • VDO</b><span>' + window.t('tagline') + '</span></span></a>' +
      '<div class="pref-bar" role="group" aria-label="Display settings">' +
      '<button type="button" class="pref-btn" id="pref-theme" title="Dark / Light mode">' + (prefs.theme === 'dark' ? '☀ Light' : '🌙 Dark') + '</button>' +
      '<button type="button" class="pref-btn" id="pref-font-down" title="Font छोटा">A−</button>' +
      '<button type="button" class="pref-btn" id="pref-font-up" title="Font बड़ा">A+</button>' +
      '<button type="button" class="pref-btn" id="pref-lang" title="UI language (प्रश्न हिंदी में रहेंगे)">' + (prefs.lang === 'en' ? 'हिंदी' : 'English UI') + '</button>' +
      '<button type="button" class="pref-btn" id="pref-simple" title="Saral mode: kam bheed, sirf zaroori cheezein">' + (prefs.simple ? 'सभी फीचर' : 'सरल मोड') + '</button>' +
      '</div></div><nav class="main" aria-label="मुख्य नेविगेशन">' +
      navLink('index.html', window.t('home')) +
      navLink('coach.html', window.t('coach')) +
      navLink('tests.html', window.t('tests')) +
      navLink('gk-hub.html', 'GK Special') +
      navLink('notes.html', '80/20 नोट्स') +
      navLink('vacancy.html?exam=suchna', 'सूचना सहायक') +
      navLink('vacancy.html?exam=anudeshak', 'अनुदेशक') +
      navLink('vacancy.html?exam=police', 'पुलिस') +
      navLink('vacancy.html?exam=patwar', 'पटवार') +
      navLink('vacancy.html?exam=vdo', 'VDO') +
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
    document.getElementById('pref-simple').addEventListener('click', function () {
      window.Prefs.set({ simple: !prefs.simple }); location.reload();
    });
  }
  var footer = document.getElementById('site-footer');
  if (footer) {
    footer.innerHTML =
      '<div class="wrap"><div class="foot-grid">' +
      '<div><h4>सूचना सहायक • कंप्यूटर अनुदेशक • पुलिस कांस्टेबल • पटवार • VDO टेस्ट सीरीज़</h4>' +
      '<p>राजस्थान की पाँच भर्तियों — सूचना सहायक (Informatics Assistant), बेसिक कंप्यूटर अनुदेशक, राजस्थान पुलिस कांस्टेबल, पटवार और VDO (ग्राम विकास अधिकारी) — के सिलेबस पर आधारित टॉपिक टेस्ट, फुल मॉक टेस्ट और पिछले वर्षों के पेपर (PYQ)।</p></div>' +
      '<div><h4>टेस्ट</h4><ul>' +
      '<li><a href="vacancy.html?exam=suchna">सूचना सहायक — भर्ती पेज</a></li>' +
      '<li><a href="vacancy.html?exam=anudeshak">कंप्यूटर अनुदेशक — भर्ती पेज</a></li>' +
      '<li><a href="vacancy.html?exam=police">पुलिस कांस्टेबल — भर्ती पेज</a></li>' +
      '<li><a href="vacancy.html?exam=patwar">पटवार — भर्ती पेज</a></li>' +
      '<li><a href="vacancy.html?exam=vdo">VDO — भर्ती पेज</a></li>' +
      '<li><a href="tests.html?type=mock">फुल मॉक टेस्ट</a></li>' +
      '<li><a href="pyq.html">PYQ पेपर</a></li>' +
      '<li><a href="analysis.html">PYQ Analysis</a></li>' +
      '<li><a href="gk-hub.html">GK Special Hub</a></li>' +
      '<li><a href="notes.html">80/20 नोट्स</a></li>' +
      '<li><a href="syllabus.html">सिलेबस</a></li>' +
      '<li><a href="progress.html">मेरी प्रगति</a></li>' +
      '<li><a href="coach.html">चयन कोच (Selection Coach)</a></li></ul></div>' +
      '<div><h4>संपर्क</h4><ul>' +
      '<li>बनाया गया: <b>Vishal Vaishnav</b></li>' +
      '<li>WhatsApp: <a href="https://wa.me/916367180391" target="_blank" rel="noopener noreferrer">6367180391</a></li>' +
      '<li>Instagram: <a href="https://www.instagram.com/vishalvaishnav7023" target="_blank" rel="noopener noreferrer">vishalvaishnav7023</a></li>' +
      '</ul></div></div>' +
      '<p class="disclaimer">यह एक स्वतंत्र अभ्यास वेबसाइट है। इसका RSSB / RPSC / राजस्थान पुलिस या राजस्थान सरकार से कोई संबंध नहीं है। परीक्षा पैटर्न, सिलेबस और तिथियों की अंतिम जानकारी के लिए हमेशा आधिकारिक अधिसूचना देखें। अभ्यास प्रश्न सिलेबस-आधारित हैं; PYQ के रूप में केवल वही प्रश्न/पेपर दिए गए हैं जिनका स्रोत स्पष्ट लिखा है।</p>' +
      '</div>';
  }
  fixRootLinks(header);
  fixRootLinks(footer);

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register(ROOT + 'sw.js?v=74').catch(function () {});
    });
  }
})();
