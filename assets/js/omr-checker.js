/* OMR Marks Checker — CET (स्नातक स्तर).
   नियम: 150 प्रश्न, 300 अंक, सही +2, गलत −2/3, खाली −2/3,
   विकल्प E = 0, 15 से ज़्यादा खाली = "OMR check नहीं होगा" चेतावनी।
   कटौती ठीक 2/3 है (0.67 नहीं — 150 खाली = ठीक −100, −100.5 नहीं);
   दिaccount समय 2 दशमलव तक round होता है।
   हटाया गया प्रश्न अंक और कुल अंक (denominator) दोनों से बाहर —
   जैसे 2 हटे तो कुल 296, qualifying सीमा भी उसी का 40%/35%।
   कोई login नहीं, mobile नहीं; भरे उत्तर सिर्फ़ इसी device के browser
   (localStorage) में save होते हैं ताकि refresh पर न उड़ें — server पर
   कुछ नहीं जाता। नाम/रोल save नहीं होता। */
(function () {
  'use strict';
  var TOTAL = 150, MAX = 300, PLUS = 2, MINUS = 2 / 3;
  var THRESHOLDS = { general: 0.40, scst: 0.35 }; /* कुल अंक का हिस्सा */

  /* ---- शुद्ध गणना (node test में भी यही चलती है) ---- */
  function compute(answers, keyAnswers, deleted) {
    /* Key suraksha: 150 valid A-D na ho to ank bilkul nahi ginne (galat key = galat result) */
    var keyValid = false;
    if (keyAnswers) {
      var ka = typeof keyAnswers === 'string' ? keyAnswers.split('') : keyAnswers;
      keyValid = ka.length === TOTAL && ka.every(function (x, i) {
        return /^[A-D]$/i.test(x || '') || (deleted || []).indexOf(i + 1) !== -1;
      });
      if (!keyValid) keyAnswers = null;
    }
    var del = {};
    (deleted || []).forEach(function (q) { del[q] = true; });
    var r = { correct: 0, wrong: 0, optE: 0, blank: 0, deleted: 0,
      attempted: 0, plus: 0, minus: 0, score: 0, rows: [] };
    for (var i = 0; i < TOTAL; i++) {
      var a = (answers[i] || '').toUpperCase();
      var k = keyAnswers ? (keyAnswers[i] || '').toUpperCase() : '';
      var mark = 0, kind;
      if (del[i + 1]) { kind = 'deleted'; r.deleted++; }
      else if (!a) { kind = 'blank'; r.blank++; mark = -MINUS; }
      else if (a === 'E') { kind = 'optE'; r.optE++; mark = 0; }
      else if (k && a === k) { kind = 'correct'; r.correct++; mark = PLUS; }
      else if (k) { kind = 'wrong'; r.wrong++; mark = -MINUS; }
      else { kind = 'attempted'; }
      if (a && a !== 'E' && kind !== 'deleted') r.attempted++;
      if (mark > 0) r.plus += mark; else r.minus += -mark;
      r.score += mark;
      r.rows.push({ q: i + 1, ans: a, key: k, kind: kind, mark: mark });
    }
    /* हटाए गए प्रश्न denominator से बाहर: कुल अंक = (150 − हटे) × 2 */
    r.maxScore = (TOTAL - r.deleted) * PLUS;
    r.percent = r.maxScore ? Math.round((r.score / r.maxScore) * 1000) / 10 : 0;
    r.score = Math.round(r.score * 100) / 100;
    r.minus = Math.round(r.minus * 100) / 100;
    /* चेतावनी असली खाली गोलों पर है — हटाया गया प्रश्न भी खाली छूटा हो तो गिनेगा */
    r.physicalBlank = answers.filter(function (a) { return !a; }).length;
    r.blankWarning = r.physicalBlank > 15;
    r.keyValid = keyValid;
    return r;
  }
  function statusFor(score, category, maxScore) {
    var max = maxScore > 0 ? maxScore : MAX;
    var need = Math.round(max * (THRESHOLDS[category] || THRESHOLDS.general) * 10) / 10;
    if (score >= need) return { need: need, maxScore: max, state: 'qualified' };
    if (score >= need - 5) return { need: need, maxScore: max, state: 'close' };
    return { need: need, maxScore: max, state: 'not' };
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { compute: compute, statusFor: statusFor, TOTAL: TOTAL, MINUS: MINUS };
    return;
  }

  /* ---- page ---- */
  var DATA = window.OMR_KEYS || { keys: {}, examDates: [] };
  var answers = new Array(TOTAL).fill('');
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(n) { return (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, ''); }

  /* तिथि विकल्प */
  var dateSel = $('omr-date');
  (DATA.examDates || []).forEach(function (d) {
    var o = document.createElement('option'); o.value = d.value; o.textContent = d.label; dateSel.appendChild(o);
  });

  /* key उपलब्ध है या नहीं — साफ़ संदेश */
  var keyIds = Object.keys(DATA.keys || {});
  var banner = $('omr-key-banner');
  if (!keyIds.length) {
    var rBtn = $('omr-result-btn');
    if (rBtn) { rBtn.disabled = true; rBtn.textContent = 'Answer key आने पर परिणाम मिलेगा'; rBtn.title = 'आधिकारिक key आने से पहले अंक नहीं गिने जाते'; }
    var pBtn = $('omr-pdf-btn');
    if (pBtn) pBtn.textContent = ' अपने उत्तर PDF में रखो';
  }
  if (!keyIds.length) {
    banner.innerHTML = '<b> Answer key जल्द आएगी — परीक्षा के बाद यहीं check करो।</b>' +
      '<p>अभी RSSB की आधिकारिक key नहीं आई है, इसलिए अंक अभी नहीं गिने जा सकते — ' +
      'और हम अंदाज़ वाली key लगाकर आपको गलत अंक बिल्कुल नहीं दिखाएँगे। ' +
      'तब तक आप अपने भरे हुए उत्तर नीचे भर दो — वे <b>इसी phone/browser में अपने-आप save</b> ' +
      'होते रहेंगे (refresh करने पर भी नहीं उड़ेंगे), और <b>कॉपी</b> या <b>PDF</b> में भी रख सकते हो; ' +
      'key आते ही यहीं अपने-आप अंक मिल जाएँगे। घबराने की कोई बात नहीं — ' +
      'परीक्षा दे दी, यही सबसे बड़ी बात है।</p>';
  } else {
    banner.innerHTML = '<b> Answer key आ गई है</b> (' + keyIds.length + ' shift/symbol की key उपलब्ध' +
      (DATA.updated ? ', आख़िरी update: ' + esc(DATA.updated) : '') + ')। ' +
      'अपनी तिथि, shift, पेपर कोड और symbol चुनो — key उसी से मिलेगी।';
  }

  /* 150 प्रश्नों की OMR शीट: 15 खंड × 10 प्रश्न */
  var sheet = $('omr-sheet'), html = '';
  for (var b = 0; b < 15; b++) {
    html += '<div class="omr-block"><h3>प्रश्न ' + (b * 10 + 1) + '–' + (b * 10 + 10) + '</h3>';
    for (var i = b * 10; i < b * 10 + 10; i++) {
      html += '<div class="omr-row" data-q="' + i + '"><span class="omr-qno">' + (i + 1) + '</span>' +
        ['A', 'B', 'C', 'D', 'E'].map(function (L) {
          return '<button type="button" class="omr-bubble' + (L === 'E' ? ' is-e' : '') +
            '" data-q="' + i + '" data-v="' + L + '" aria-label="प्रश्न ' + (i + 1) + ' विकल्प ' + L + '">' + L + '</button>';
        }).join('') + '</div>';
    }
    html += '</div>';
  }
  sheet.innerHTML = html;

  function counters() {
    var att = 0, e = 0, blank = 0;
    answers.forEach(function (a) { if (!a) blank++; else if (a === 'E') e++; else att++; });
    $('omr-c-att').textContent = att;
    $('omr-c-e').textContent = e;
    $('omr-c-blank').textContent = blank;
    $('omr-c-filled').textContent = att + e;
    var warn = $('omr-blank-warn');
    if (blank > 15 && att + e > 0) {
      warn.hidden = false;
      warn.className = 'note';
      warn.innerHTML = 'खाली: <b>' + blank + '</b> — भरते रहो; 135+ भरने पर यह नोट हट जाएगा। ' +
        'न आने वाले प्रश्न में E भरना खाली छोड़ने से बेहतर है (E = 0, खाली = −2/3)। ' +
        '15 से ज़्यादा खाली रह जाने पर OMR check न होने का नियम परिणाम के समय फिर दिखेगा।';
    } else warn.hidden = true;
    return { att: att, e: e, blank: blank };
  }
  /* ---- auto-save: refresh par uttar na udein (sirf isi device par) ----
     Naam/roll save NAHI hota; uttar + tithi/shift/code/symbol/shreni. */
  var SAVE_KEY = 'ssca_omr_answers_v1';
  function answerString() {
    return answers.map(function (a) { return a || '-'; }).join('');
  }
  function saveState() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        answers: answerString(),
        date: $('omr-date').value, shift: $('omr-shift').value,
        code: $('omr-code').value, symbol: $('omr-symbol').value,
        category: $('omr-category').value, savedAt: Date.now()
      }));
    } catch (e) { /* private mode: save na ho to bhi page chalega */ }
  }
  function paintAll() {
    sheet.querySelectorAll('.omr-row').forEach(function (row) {
      var q = +row.dataset.q;
      row.querySelectorAll('.omr-bubble').forEach(function (x) {
        x.classList.toggle('sel', x.dataset.v === answers[q]);
      });
      row.classList.toggle('filled', !!answers[q]);
    });
  }
  function restoreState() {
    var sv = null;
    try { sv = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) {}
    if (!sv || typeof sv.answers !== 'string' || sv.answers.length !== TOTAL) return false;
    if (!/^[A-E-]+$/.test(sv.answers)) return false;
    for (var i = 0; i < TOTAL; i++) answers[i] = sv.answers[i] === '-' ? '' : sv.answers[i];
    if (sv.date) $('omr-date').value = sv.date;
    if (sv.shift) $('omr-shift').value = sv.shift;
    if (sv.code) $('omr-code').value = sv.code;
    if (sv.symbol) $('omr-symbol').value = sv.symbol;
    if (sv.category) $('omr-category').value = sv.category;
    paintAll();
    return answers.some(function (a) { return !!a; });
  }
  ['omr-date', 'omr-shift', 'omr-code', 'omr-symbol', 'omr-category'].forEach(function (id) {
    $(id).addEventListener('change', saveState);
    $(id).addEventListener('input', saveState);
  });
  sheet.addEventListener('click', function (ev) {
    var btn = ev.target.closest('.omr-bubble'); if (!btn) return;
    var q = +btn.dataset.q, v = btn.dataset.v;
    answers[q] = (answers[q] === v) ? '' : v; /* दोबारा दबाओ = खाली */
    var row = btn.parentElement;
    row.querySelectorAll('.omr-bubble').forEach(function (x) {
      x.classList.toggle('sel', x.dataset.v === answers[q]);
    });
    row.classList.toggle('filled', !!answers[q]);
    counters();
    saveState();
  });
  if (restoreState()) {
    $('omr-copy-msg').textContent =
      '✓ पहले भरे उत्तर इसी phone/browser से वापस आ गए हैं — refresh पर भी नहीं उड़ेंगे। ' +
      'सब मिटाना हो तो नीचे "सब मिटाओ" दबाओ।';
  }
  counters();

  /* उत्तर कॉपी / वापस भरना (दूसरे phone पर ले जाने का रास्ता) */
  $('omr-copy').addEventListener('click', function () {
    var s = answerString(), msg = $('omr-copy-msg');
    function done() { msg.textContent = '✓ उत्तर कॉपी हो गए। कहीं सुरक्षित रख लो — key आने पर "उत्तर वापस भरो" में चिपकाते ही शीट भर जाएगी।'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(s).then(done, function () { msg.textContent = s; });
    } else msg.textContent = s;
  });
  $('omr-import-btn').addEventListener('click', function () {
    var raw = ($('omr-import').value || '').toUpperCase().replace(/[^A-E-]/g, '');
    var msg = $('omr-copy-msg');
    if (raw.length !== TOTAL) {
      msg.textContent = 'यह उत्तर-पंक्ति ' + raw.length + ' अक्षर की है, 150 की होनी चाहिए। कॉपी किया हुआ पूरा पाठ चिपकाओ।';
      return;
    }
    for (var i = 0; i < TOTAL; i++) answers[i] = raw[i] === '-' ? '' : raw[i];
    paintAll();
    counters();
    saveState();
    msg.textContent = '✓ 150 उत्तर भर गए और इसी browser में save हो गए। ' + (keyIds.length ? 'अब नीचे "मेरा परिणाम देखो" दबाओ।' : 'Answer key आते ही यहीं अंक गिन जाएँगे।');
  });
  $('omr-clear').addEventListener('click', function () {
    window.PYQDialog.confirm('सारे भरे उत्तर मिटा दें? Save हुए उत्तर भी मिट जाएँगे।', { yesLabel: 'हाँ, मिटा दो' })
      .then(function (ok) {
        if (!ok) return;
        answers.fill('');
        paintAll();
        try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
        $('omr-report').hidden = true;
        $('omr-copy-msg').textContent = '';
        counters();
      });
  });

  function findKey(date, shift, code, symbol) {
    var keys = DATA.keys || {};
    var tries = [
      [date, shift, code, symbol].join('|'),
      [date, shift, code, '*'].join('|')
    ];
    for (var t = 0; t < tries.length; t++) if (keys[tries[t]]) return { id: tries[t], key: keys[tries[t]] };
    /* बड़े-छोटे अक्षर का अंतर न रोके */
    var want = tries.map(function (s) { return s.toUpperCase(); });
    var ids = Object.keys(keys);
    for (var i = 0; i < ids.length; i++) {
      if (want.indexOf(ids[i].toUpperCase()) !== -1) return { id: ids[i], key: keys[ids[i]] };
    }
    return null;
  }

  function meta() {
    var dateLabel = dateSel.options[dateSel.selectedIndex] ? dateSel.options[dateSel.selectedIndex].textContent : '';
    return {
      name: $('omr-name').value.trim(),
      roll: $('omr-roll').value.trim(),
      date: dateSel.value, dateLabel: dateLabel,
      shift: $('omr-shift').value,
      shiftLabel: $('omr-shift').value === 'shift2' ? 'Shift-2 (दूसरी पारी)' : 'Shift-1 (पहली पारी)',
      code: $('omr-code').value.trim().toUpperCase(),
      symbol: $('omr-symbol').value.trim().toUpperCase(),
      category: $('omr-category').value,
      categoryLabel: $('omr-category').value === 'scst' ? 'SC / ST (35%)' : 'सामान्य / अन्य (40%)'
    };
  }

  var KIND_LABEL = { correct: 'सही ✓', wrong: 'गलत', optE: 'विकल्प E', blank: 'खाली',
    deleted: 'हटाया गया प्रश्न', attempted: 'भरा हुआ' };

  function encouragement(r, st) {
    if (st.state === 'qualified')
      return ' बधाई हो! संभावित अंक qualifying सीमा से ऊपर हैं। अब आराम करो — ' +
        'आधिकारिक key और परिणाम का इंतज़ार शांति से करो, आपने अपना काम कर दिया।';
    if (st.state === 'close')
      return ' आप सीमा के बहुत करीब हैं — सिर्फ़ ' + fmt(st.need - r.score) + ' अंक का अंतर है। ' +
        'आधिकारिक key में 1–2 प्रश्न इधर-उधर हुए तो परिणाम बदल सकता है। उम्मीद बिल्कुल बाकी है, ' +
        'अभी से मन छोटा मत करो।';
    return ' इस बार संभावित अंक सीमा से नीचे हैं, पर यह सिर्फ़ एक परीक्षा है — आपकी कीमत नहीं। ' +
      'जो ' + r.correct + ' प्रश्न सही हुए, वह आपकी मेहनत का सबूत है। ' +
      'गलतियों की सूची नीचे है; अगली भर्ती में यही सूची आपकी सबसे बड़ी ताक़त बनेगी। हम साथ हैं।';
  }

  function buildReport() {
    var m = meta(), c = counters();
    var found = findKey(m.date, m.shift, m.code, m.symbol);
    var key = found ? found.key : null;
    var r = compute(answers, key ? key.answers : null, key ? key.deleted : null);
    if (key && !r.keyValid) key = null; /* kharab/adhoori key par ank nahi ginne */
    var st = statusFor(r.score, m.category, r.maxScore);
    var today = new Date().toLocaleDateString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric' });

    var head = '<div class="omr-card-head"><div><h2>राजस्थान CET (स्नातक स्तर) — संभावित परिणाम पत्र</h2>' +
      '<p>PYQ Ghar • OMR Marks Checker • ' + esc(today) + '</p></div>' +
      '<div class="omr-free">100% FREE</div></div>' +
      '<table class="omr-meta"><tbody>' +
      '<tr><th>नाम</th><td>' + esc(m.name || '—') + '</td><th>रोल नंबर</th><td>' + esc(m.roll || '—') + '</td></tr>' +
      '<tr><th>परीक्षा तिथि</th><td>' + esc(m.dateLabel) + '</td><th>Shift</th><td>' + esc(m.shiftLabel) + '</td></tr>' +
      '<tr><th>पेपर कोड</th><td>' + esc(m.code || '—') + '</td><th>Booklet Symbol</th><td>' + esc(m.symbol || '—') + '</td></tr>' +
      '<tr><th>श्रेणी</th><td colspan="3">' + esc(m.categoryLabel) + ' — qualifying सीमा ' + fmt(st.need) + '/' + r.maxScore + ' अंक' +
      (r.deleted ? ' (हटाए गए ' + r.deleted + ' प्रश्न कुल अंक से बाहर)' : '') + '</td></tr>' +
      '</tbody></table>';

    var calm = '<div class="omr-calm"><b>पहले यह पढ़ो, फिर अंक देखो:</b> ' +
      'यह <b>संभावित (estimated) परिणाम</b> है, <b>आधिकारिक परिणाम नहीं है</b>। ' +
      'आधिकारिक RSSB key आने पर 1–2 अंक ऊपर-नीचे हो सकते हैं। ' +
      'एक परीक्षा आपका भविष्य तय नहीं करती — साँस लो, पानी पियो, फिर आराम से देखो।</div>';

    var body;
    if (!key) {
      body = '<div class="omr-nokey"><h3> Answer key अभी नहीं आई है</h3>' +
        '<p>' + (keyIds.length
          ? 'आपकी तिथि/shift/पेपर कोड/symbol की key अभी उपलब्ध नहीं है। पेपर कोड और symbol प्रश्न-पुस्तिका के पहले page से मिलाकर फिर देखो — क्रम symbol के हिसाब से बदलता है, इसलिए ग़लत symbol की key से अंक नहीं गिनेंगे।'
          : 'RSSB की आधिकारिक answer key आते ही यहीं आपके अंक गिन जाएँगे। तब तक यह आपकी भरी हुई OMR का सार है — इसे PDF में सुरक्षित रख लो।') +
        '</p></div>' +
        '<div class="omr-stats">' +
        stat(c.att, 'उत्तर भरे (A–D)') + stat(c.e, 'विकल्प E') + stat(c.blank, 'खाली छूटे') +
        stat(c.att + c.e + ' / 150', 'कुल भरे') + '</div>' +
        (r.blankWarning ? '<p class="omr-warn"> 15 से ज़्यादा प्रश्न खाली हैं — नियम के अनुसार <b>OMR check नहीं होगा</b>। आधिकारिक सूचना ही अंतिम है; घबराएँ नहीं।</p>' : '') +
        '<p class="omr-note">अंक तभी गिनेंगे जब आपकी shift और symbol की आधिकारिक key आ जाएगी। ' +
        'अंदाज़ वाली key से गलत अंक दिखाना आपके साथ धोखा होगा — वह हम नहीं करेंगे।</p>';
    } else {
      body = '<div class="omr-score"><div class="omr-score-num">' + fmt(r.score) + ' <span>/ ' + r.maxScore + '</span></div>' +
        '<div class="omr-score-pct">संभावित अंक • ' + r.percent + '%</div>' +
        '<div class="omr-status ' + st.state + '">' +
        (st.state === 'qualified' ? ' संभावित status: Qualified (सीमा ' + st.need + ' से ऊपर)'
          : st.state === 'close' ? ' संभावित status: सीमा के बहुत करीब (' + st.need + ' चाहिए)'
          : ' संभावित status: इस बार सीमा (' + st.need + ') से नीचे') + '</div></div>' +
        '<p class="omr-encourage">' + encouragement(r, st) + '</p>' +
        '<h3>पहले आपकी अच्छाई </h3><div class="omr-stats">' +
        stat(r.correct, 'सही उत्तर (+' + fmt(r.plus) + ' अंक)') +
        stat(r.attempted, 'प्रयास किए प्रश्न') +
        stat(r.optE, 'विकल्प E (0 अंक, नुकसान नहीं)') +
        stat(r.blank, 'खाली छूटे') + '</div>' +
        '<h3>फिर हिसाब, साफ़-साफ़</h3><div class="omr-stats">' +
        stat(r.wrong, 'गलत उत्तर') +
        stat('−' + fmt(r.minus), 'नेगेटिव में गए अंक') +
        stat(r.deleted || 0, 'हटाए गए प्रश्न') +
        stat(fmt(r.score), 'कुल संभावित अंक') + '</div>' +
        (r.blankWarning ? '<p class="omr-warn"> 15 से ज़्यादा प्रश्न खाली हैं — नियम के अनुसार <b>OMR check नहीं होगा</b>। ऊपर का अनुमान सिर्फ़ जानकारी के लिए है; आधिकारिक सूचना ही अंतिम है।</p>' : '') +
        '<p class="omr-note">गणना: सही × 2 − (गलत + खाली) × 2/3 (ठीक, 0.67 का round नहीं), विकल्प E = 0। ' +
        'Key स्रोत: ' + esc(key.source || 'RSSB आधिकारिक key') +
        (key.updated ? ' • Key update: ' + esc(key.updated) : '') +
        (r.deleted ? ' • हटाए गए ' + r.deleted + ' प्रश्न यहाँ अंक और कुल अंक (' + r.maxScore + ') दोनों से बाहर हैं; RSSB का आधिकारिक नियम अलग हुआ तो अंक बदल सकते हैं।' : '') + '</p>';
    }

    /* प्रश्न-वार समीक्षा */
    var rows = r.rows.map(function (row) {
      return '<tr data-kind="' + row.kind + '"><td>' + row.q + '</td><td>' + (row.ans || '—') +
        '</td><td>' + (row.key || '—') + '</td><td>' + KIND_LABEL[row.kind] + '</td><td>' +
        (key ? (row.mark > 0 ? '+' + fmt(row.mark) : row.mark < 0 ? '−' + fmt(-row.mark) : '0') : '—') + '</td></tr>';
    }).join('');
    var review = '<h3>प्रश्न-वार समीक्षा</h3>' +
      '<div class="omr-filters no-print">' +
      ['all|सभी 150', 'correct|सही', 'wrong|गलत', 'optE|विकल्प E', 'blank|खाली'].map(function (f) {
        var p = f.split('|');
        return '<button type="button" class="chip' + (p[0] === 'all' ? ' on' : '') + '" data-filter="' + p[0] + '">' + p[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="omr-table-wrap"><table class="omr-review"><thead><tr>' +
      '<th>प्रश्न</th><th>आपका उत्तर</th><th>सही उत्तर (key)</th><th>status</th><th>अंक</th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>';

    var foot = '<p class="omr-foot">यह संभावित (estimated) परिणाम है, आधिकारिक परिणाम नहीं है। ' +
      'अंतिम अंक RSSB की आधिकारिक key और परिणाम से ही तय होंगे। • <b>© Vishal Vaishnav • PYQ Ghar • pyqghar.com • Telegram: t.me/Pyqghar</b> • ' +
      'सब कुछ FREE, कोई login नहीं; उत्तर सिर्फ़ इसी device के browser में save हैं, server पर कुछ नहीं गया।</p>';

    var rep = $('omr-report');
    rep.innerHTML = head + calm + body + review + foot;
    rep.hidden = false;
    rep.querySelectorAll('[data-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        rep.querySelectorAll('[data-filter]').forEach(function (x) { x.classList.remove('on'); });
        btn.classList.add('on');
        var f = btn.dataset.filter;
        rep.querySelectorAll('.omr-review tbody tr').forEach(function (tr) {
          tr.style.display = (f === 'all' || tr.dataset.kind === f) ? '' : 'none';
        });
      });
    });
    return { meta: m, result: r, hasKey: !!key };
  }
  function stat(v, label) {
    return '<div class="omr-stat"><b>' + v + '</b><span>' + label + '</span></div>';
  }

  $('omr-result-btn').addEventListener('click', function () {
    buildReport();
    $('omr-report').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('omr-pdf-btn').addEventListener('click', function () {
    var out = buildReport();
    var old = document.title;
    document.title = 'CET-OMR-Scorecard' + (out.meta.roll ? '-' + out.meta.roll : '') +
      '-' + out.meta.date + '-' + out.meta.shift;
    document.body.classList.add('omr-printing');
    setTimeout(function () {
      /* v414: WebView me print chup-chaap fail — PYQSave banner se
         Chrome me kholne ki salah deta hai, print koshish bhi karta hai */
      if (window.PYQSave) window.PYQSave.printPage();
      else window.print();
      document.body.classList.remove('omr-printing');
      document.title = old;
    }, 60);
  });
})();
