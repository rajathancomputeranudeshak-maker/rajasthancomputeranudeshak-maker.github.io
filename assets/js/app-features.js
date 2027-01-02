/* App Features Wave 1 — Vishal ke app concept se best ideas, website ke hisaab se.
   80/20 Master Pack, Pattern/Trap drill, Score Blueprint, Roz 20 tathya,
   Flashcards, Printable OMR, galat-prashn report, din ka summary.
   Sab data student ke apne local data se; koi fake rank/percentile nahi. */
(function () {
  'use strict';
  var KEYS = {
    master: 'ssca_master_v1', reports: 'ssca_reports_v1',
    flash: 'ssca_flash_v1', roz20: 'ssca_roz20_v1'
  };
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return window.esc ? window.esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function todayKey() { return window.Coach ? window.Coach.dateKey() : new Date().toISOString().slice(0, 10); }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function seededShuffle(arr, seedStr) {
    var a = arr.slice(), s = hash(seedStr) || 1;
    function rnd() { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ---------- Pattern Engine ---------- */
  var PATTERNS = {
    statement: 'कथन-आधारित', match: 'सुमेलित (Match)', assertion: 'कथन-कारण',
    asatya: 'असत्य/नकारात्मक', code: 'Code-Output', numerical: 'संख्यात्मक',
    chronology: 'कालक्रम', factual: 'तथ्यात्मक'
  };
  function patternOf(q) {
    if (!q) return 'factual';
    var t = q.q || '';
    if (q.format === 'statement') return 'statement';
    if (q.format === 'match') return 'match';
    if (q.format === 'assertion') return 'assertion';
    if (q.format === 'code-output') return 'code';
    if (q.format === 'numerical') return 'numerical';
    if (q.format === 'chronology') return 'chronology';
    if (/सुमेलित|match the following/i.test(t)) return 'match';
    if (/अभिकथन|assertion/i.test(t)) return 'assertion';
    if (/कथन|statement/i.test(t)) return 'statement';
    if (/असत्य|गलत है|सही नहीं|नहीं है|not correct|incorrect|which of the following is not|except/i.test(t)) return 'asatya';
    if (/printf|cout|#include|public static|output क्या|आउटपुट/i.test(t)) return 'code';
    if (q.subject === 'numeracy' || q.subject === 'reasoning') return 'numerical';
    return 'factual';
  }
  function isTrap(q) {
    return q && q.difficulty === 'hard' &&
      (q.format === 'statement' || q.format === 'assertion' || patternOf(q) === 'asatya' ||
       /नहीं|असत्य|गलत|not|except|केवल|सभी/i.test(q.q || ''));
  }
  function trapNote(q, chosenIdx) {
    var p = patternOf(q);
    var base = {
      statement: 'जाल कथनों में था — एक कथन सही और दूसरा आधा-सही होता है। हर कथन को अलग-अलग जाँचें, "केवल/सभी" जैसे शब्दों पर रुकें।',
      assertion: 'जाल कथन और कारण के संबंध में था — दोनों सही होना और कारण का सही स्पष्टीकरण होना दो अलग बातें हैं।',
      asatya: 'जाल नकारात्मक शब्द में था — प्रश्न "सही नहीं/असत्य" पूछ रहा था, दिमाग़ "सही" वाला विकल्प चुन लेता है।',
      match: 'जाल मिलती-जुलती जोड़ियों में था — सबसे पक्की जोड़ी पहले तय करें, बाकी विकल्प अपने आप कटते हैं।',
      code: 'जाल code के छोटे बदलाव में था — loop/condition को काग़ज़ पर एक-एक step चलाकर देखें।',
      numerical: 'जाल इकाई/प्रतिशत के आधार में था — पहले लिखें कि प्रतिशत किस पर है, फिर गणना करें।',
      chronology: 'जाल पास-पास के वर्षों में था — सबसे पुरानी और सबसे नई घटना पहले तय करें।',
      factual: 'जाल मिलते-जुलते तथ्यों में था — सही उत्तर के साथ बाकी विकल्प क्यों गलत हैं, व्याख्या में देखें।'
    }[p] || '';
    if (chosenIdx != null && chosenIdx >= 0 && chosenIdx !== q.answer) {
      base += ' आपने "' + (q.options[chosenIdx] || '') + '" चुना था — यही वह विकल्प है जो देखने में सही लगता है।';
    }
    return base;
  }

  function staleChip(q) {
    if (!q || !q.pyqPaper) return '';
    var t = q.q || '';
    if (q.subject === 'current' || /वर्तमान|current|हाल ही|recently/i.test(t)) {
      return ' <span class="tag stale" title="समय-बद्ध तथ्य"> ये तथ्य उस समय का है — अब बदल चुका हो सकता है</span>';
    }
    if (q.subject === 'district') {
      return ' <span class="tag stale" title="जिला पुनर्गठन"> जिला पुनर्गठन के बाद तथ्य बदल सकता है</span>';
    }
    return '';
  }
  /* Master Pack bharti-lock (v182): har bharti ka apna pack, sirf usi ke
     asal PYQ se. 'both' track = Suchna + Anudeshak ke set ek ke baad ek. */
  function cleanMaster(one) { /* v380/v381: hate prashn Master Pack se bahar, har track par */
    if (!one || !window.isRemovedShaq) return one;
    var sc = {}; Object.keys(one.scores).forEach(function (id) { if (!window.isRemovedShaq(id)) sc[id] = one.scores[id]; });
    var sets = (one.sets || []).map(function (st) { return st.filter(function (id) { return !window.isRemovedShaq(id); }); });
    return { pool: one.pool, total: Object.keys(sc).length, scores: sc, sets: sets };
  }
  function masterFor(track) {
    var mp = window.MASTER_PACK;
    if (!mp) return null;
    if (!mp.byExam) return mp; /* purana data roop, suraksha ke liye */
    if (track === 'both') {
      /* v381: pehle dono hisse alag-alag saaf, phir jod — pehle 'both'
         filter se pehle return hota tha, 2 hate prashn bach jaate the. */
      var a = cleanMaster(mp.byExam.suchna), b = cleanMaster(mp.byExam.anudeshak);
      if (!a || !b) return a || b || null;
      var scores = {};
      [a, b].forEach(function (x) {
        Object.keys(x.scores).forEach(function (id) {
          if (!scores[id] || x.scores[id][0] > scores[id][0]) scores[id] = x.scores[id];
        });
      });
      return { pool: a.pool + b.pool, total: Object.keys(scores).length, scores: scores, sets: a.sets.concat(b.sets) };
    }
    return cleanMaster(mp.byExam[track] || null);
  }
  function masterChip(q) {
    var mp = window.MASTER_PACK;
    if (!q || !mp) return '';
    var s = null;
    if (mp.byExam) {
      Object.keys(mp.byExam).forEach(function (e) {
        var x = mp.byExam[e].scores[q.id];
        if (x && (!s || x[0] > s[0])) s = x;
      });
    } else if (mp.scores) s = mp.scores[q.id];
    if (!s) return '';
    return ' <span class="tag master" title="80/20 Master Pack repeat-score">⭐ Master ' +
      '★'.repeat(s[1]) + ' (' + s[0] + ')</span>';
  }
  function qChips(q) { return masterChip(q) + staleChip(q); }

  /* ---------- Galat prashn report (v163 imaandar rasta) ----------
     Pehle report sirf phone me save hota tha, kahin bheja nahi jaata tha,
     par button 'Report bheja gaya' kehta tha — galat daava tha.
     Ab: report phone me save + WhatsApp khulta hai (site par pehle se
     public sampark number, footer/legal me wahi hai). Report tabhi
     pahunchegi jab student WhatsApp me 'bhejen' dabaye — shabd wahi
     kehte hain. Sandesh me sirf prashn ID, prashn, srot aur student ka
     likha kaaran jaata hai; naam/score/pragati nahi. WhatsApp par
     student ka number dikhega jaise har WhatsApp sandesh me — prompt
     me ye saaf likha hai, bhejna student ke haath me hai. */
  var REPORT_WA = '916367180391';
  function reports() { return read(KEYS.reports, []); }
  function reportWaUrl(lines) {
    return 'https://wa.me/' + REPORT_WA + '?text=' + encodeURIComponent(lines.join('\n'));
  }
  function reportBtn(qid) {
    var done = reports().some(function (r) { return r.qid === qid; });
    return ' <a class="btn small ghost report-btn" href="https://docs.google.com/forms/d/e/1FAIpQLSfm-MNonFCOEcWi-eQjthQLHrUyJzV_T69Adtcqwf0JX-Cw5Q/viewform" target="_blank" rel="noopener noreferrer"' +
      ' title="Galti Report form खुलेगा — नाम या mobile देना ज़रूरी नहीं है">' +
      (done ? '✓ Report सेव है — form से फिर भेजें?' : ' इस प्रश्न में गलती है? Report करें') + '</a>';
  }
  function bindReports(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll('[data-report]'), function (b) {
      if (b._bound) return; b._bound = true;
      b.addEventListener('click', function () {
        var qid = b.getAttribute('data-report');
        var q = window.BANK_BY_ID && window.BANK_BY_ID[qid];
        window.PYQDialog.prompt('इस प्रश्न में क्या ग़लती है? (उत्तर गलत / विकल्प गलत / व्याख्या गलत / अन्य)\n' +
          'प्रश्न: ' + (q ? String(q.q).slice(0, 120) : qid) + '\n\n' +
          '“भेजो” दबाने पर report आपके phone में सेव होगा और WhatsApp खुलेगा — वहाँ “भेजें” दबाने पर ही report हम तक पहुँचेगी। ' +
          'आपका नाम या score नहीं जाएगा; WhatsApp पर आपका नंबर दिखेगा, जैसे किसी भी WhatsApp संदेश में।', '')
        .then(function (reason) {
        if (reason === null) return;
        var all = reports();
        all.push({ qid: qid, reason: String(reason || 'बिना कारण'), at: Date.now(),
          source: q ? q.source : '', subject: q ? q.subject : '' });
        write(KEYS.reports, all);
        var src = q && q.source ? (window.cleanSource ? window.cleanSource(q.source) : q.source) : '';
        var lines = [' गलत प्रश्न report — PYQ Ghar',
          'प्रश्न ID: ' + qid,
          'प्रश्न: ' + (q ? String(q.q).slice(0, 200) : qid)];
        if (src) lines.push('स्रोत: ' + src);
        lines.push('ग़लती: ' + String(reason || 'बिना कारण'));
        window.open(reportWaUrl(lines), '_blank', 'noopener');
        b.textContent = '✓ Report सेव — WhatsApp में भेजना न भूलें';
        });
      });
    });
  }

  /* ---------- Master Pack tracking (3 round) ----------
     Pragati bharti-wise alag key me (st[track][setNo]); purani bina-bharti
     wali pragati (st[setNo]) mitegi nahi, waisi ki waisi rehti hai. */
  function masterState() { return read(KEYS.master, {}); }
  function recordFinish(test, percent) {
    if (!test || !test.coachKind || test.coachKind.indexOf('master-') !== 0) return;
    var rest = test.coachKind.slice(7);
    var m = rest.match(/^([a-z]+)-(\d+)$/);
    var st = masterState();
    var bucket = st;
    var setNo = rest;
    if (m) {
      if (!st[m[1]] || typeof st[m[1]] !== 'object') st[m[1]] = {};
      bucket = st[m[1]]; setNo = m[2];
    }
    var e = bucket[setNo] || { rounds: 0, best: 0, lastAt: 0 };
    e.rounds = Math.min(3, (e.rounds || 0) + 1);
    e.best = Math.max(e.best || 0, percent || 0);
    e.lastAt = Date.now();
    bucket[setNo] = e;
    write(KEYS.master, st);
  }

  /* ---------- Score Blueprint data ---------- */
  var EXAM_MAX = { suchna: 100, anudeshak: 200, police: 150, patwar: 300, vdo: 200, both: 200 };
  var EXAM_NEG = { suchna: 0, anudeshak: 0.3333, police: 0.25, patwar: 0.6667, vdo: 0.4167, both: 0.3333 };
  (window.VACANCY_ORDER || []).forEach(function (k) {
    var pat = (window.TESTS || []).filter(function (t) { return t.type === 'mock' && t.exam === k; })[0] ||
      (window.TESTS || []).filter(function (t) { return t.type === 'pyq' && t.exam === k; })[0];
    if (pat) {
      if (EXAM_MAX[k] == null) EXAM_MAX[k] = pat.marks;
      if (EXAM_NEG[k] == null && pat.perQ > 0) EXAM_NEG[k] = Math.round(pat.negative / pat.perQ * 10000) / 10000;
    }
  });

  /* ---------- Printable OMR ---------- */
  function printOMR(count, title) {
    var rows = '';
    for (var i = 1; i <= count; i++) {
      rows += '<div class="omr-row"><span class="omr-n">' + i + '</span>' +
        ['A', 'B', 'C', 'D', 'E'].map(function (L) {
          return '<span class="omr-b"><i></i>' + L + '</span>';
        }).join('') + '</div>';
    }
    var html = '<!DOCTYPE html><html lang="hi"><head><meta charset="UTF-8"><title>OMR Sheet — ' + esc(title) + '</title>' +
      '<style>body{font-family:sans-serif;margin:18px;color:#111}h2{margin:0 0 4px}.meta{display:flex;gap:24px;flex-wrap:wrap;margin:10px 0 14px;font-size:14px}' +
      '.meta span{border-bottom:1px solid #333;padding:2px 26px 2px 2px}.omr-grid{column-count:4;column-gap:26px}' +
      '.omr-row{display:flex;align-items:center;gap:7px;padding:3.2px 0;break-inside:avoid;font-size:12px}' +
      '.omr-n{width:30px;text-align:right;font-weight:700}.omr-b{display:inline-flex;align-items:center;gap:2px}' +
      '.omr-b i{display:inline-block;width:15px;height:15px;border:1.6px solid #111;border-radius:50%}' +
      '.note{font-size:12.5px;color:#333;margin-top:12px}@media print{button{display:none}}</style></head><body><img src="https://pyqghar.com/assets/logo-mark.svg" alt="" style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-18deg);width:72%;opacity:.09;pointer-events:none;z-index:0;-webkit-print-color-adjust:exact;print-color-adjust:exact">' +
      '<p style="font-size:12px;font-weight:700;margin:0 0 6px">© Vishal Vaishnav • PYQ Ghar • pyqghar.com • Telegram: t.me/Pyqghar</p>' +
      '<h2>OMR अभ्यास शीट — ' + esc(title) + ' (' + count + ' प्रश्न)</h2>' +
      '<div class="meta"><span>नाम:</span><span>रोल नं:</span><span>तारीख़:</span><span>समय शुरू:</span><span>समय समाप्त:</span></div>' +
      '<div class="omr-grid">' + rows + '</div>' +
      '<p class="note"><b>© Vishal Vaishnav • PYQ Ghar • pyqghar.com • Telegram: t.me/Pyqghar</b> — बिना अनुमति copy/बेचना मना है।</p>' +
      '<p class="note">नियम: गोला पूरा भरें • जो प्रश्न न आए उस पर <b>E</b> भरें (कटौती नहीं) • बिल्कुल खाली छोड़ने पर कटौती लगती है, 10% से ज़्यादा खाली = जोखिम।</p>' +
      '<button onclick="window.print()">Print / PDF सेव करें</button>' +
      '<script>window.onload=function(){setTimeout(function(){window.print()},300)}<\/script></body></html>';
    if (window.PYQSave) { window.PYQSave.openHtml(html, 'omr-sheet-' + count + '.html'); return; }
    var w = window.open('', '_blank');
    if (!w) { window.PYQDialog.alert('Popup block हो गया — browser में popup allow करके फिर कोशिश करें।'); return; }
    w.document.open(); w.document.write(html); w.document.close();
  }

  /* ---------- Coach page sections ---------- */
  function renderCoach(el, ctx) {
    if (!el) return;
    var track = ctx.track, weights = ctx.weights, stats = ctx.stats,
        attempts = ctx.attempts, due = ctx.due, prio = ctx.prio;
    var today = todayKey();
    var mp = masterFor(track);
    var mstAll = masterState();
    var mst = (mstAll[track] && typeof mstAll[track] === 'object') ? mstAll[track] : {};
    var setsDone = mp ? mp.sets.filter(function (_, i) { return mst[i + 1] && mst[i + 1].rounds >= 1; }).length : 0;
    var sets3 = mp ? mp.sets.filter(function (_, i) { return mst[i + 1] && mst[i + 1].rounds >= 3; }).length : 0;
    var reps = reports();
    var maxMarks = EXAM_MAX[track] || 100;

    /* Din ka summary */
    var todayAtt = attempts.filter(function (a) { return window.Coach.dateKey(a.at) === today; });
    var tQ = todayAtt.reduce(function (a, x) { return a + (x.correct || 0) + (x.wrong || 0) + (x.skipped || 0); }, 0);
    var tC = todayAtt.reduce(function (a, x) { return a + (x.correct || 0); }, 0);
    var tW = todayAtt.reduce(function (a, x) { return a + (x.wrong || 0); }, 0);
    var tTime = todayAtt.reduce(function (a, x) { return a + (x.timeTaken || 0); }, 0);
    var streak = window.Coach.streak ? window.Coach.streak(attempts, today) : 0;
    /* Ek mission ginati: denominator aaj ke kul items, done-map ki lambai
       nahi (P0 bug: 2/5 ki jagah 0/5). Coach page wahi summary dikhata hai. */
    var missionDone = 0, missionTotal = 0;
    try {
      var mt = window.Coach.missionToday({ track: track, weights: weights, stats: stats,
        attempts: attempts, dueCount: due, today: today });
      missionDone = mt.done; missionTotal = mt.total;
    } catch (e) {}

    /* Score Blueprint rows */
    var targetPct = read('ssca_target_pct_v1', 70);
    var bpRows = Object.keys(weights).sort(function (a, b) { return weights[b] - weights[a]; }).map(function (s) {
      var w = weights[s], d = stats[s];
      var acc = d && (d.attempted != null ? d.attempted : d.total) >= 5 ? d.scorePct : null;
      var now = acc === null ? 0 : w * maxMarks * acc;
      var tgt = w * maxMarks * (targetPct / 100);
      return { s: s, w: w, acc: acc, now: now, tgt: tgt, gap: Math.max(0, tgt - now) };
    });
    var projNow = bpRows.reduce(function (a, r) { return a + r.now; }, 0);
    var mockWrong = attempts.filter(function (a) {
      var t = (window.TESTS || []).filter(function (x) { return x.id === a.testId; })[0];
      return t && t.type === 'mock';
    }).slice(-5).reduce(function (a, x) { return a + (x.wrong || 0); }, 0);
    var negLeak = Math.round(mockWrong * (EXAM_NEG[track] || 0) * 10) / 10;

    var html = '';
    html += '<h2 class="sec" id="master-pack">9. 80/20 Master Pack — ' + esc(ctx.trackLabel) + ' के सबसे ज़्यादा दोहराए जाने वाले ' + (mp ? mp.total.toLocaleString('en-IN') : '') + ' प्रश्न</h2>' +
      '<p class="sub">सिर्फ़ ' + esc(ctx.trackLabel) + ' के अपने ' + (mp && mp.pool ? mp.pool.toLocaleString('en-IN') : '') + ' असली PYQ में से repeat-score (उपविषय/विषय इसी भर्ती में कितनी बार आया) के हिसाब से चुने गए top ' + (mp ? mp.total.toLocaleString('en-IN') : '') + ' — दूसरी भर्ती के प्रश्न इसमें नहीं मिलते। ' +
      (mp ? mp.sets.length : 0) + ' सेट × 50 प्रश्न (आख़िरी सेट छोटा हो सकता है)। नियम: हर सेट <b>3 बार</b> करें — ' +
      'पहली बार सीखना, दूसरी बार गति, तीसरी बार पक्का। प्रगति: <b>' + setsDone + '/' + (mp ? mp.sets.length : 0) + ' सेट शुरू, ' + sets3 + '/' + (mp ? mp.sets.length : 0) + ' तीनों round पूरे</b>।</p>' +
      '<div class="panel"><div class="master-grid" id="master-grid">' +
      (mp ? mp.sets.map(function (set, i) {
        var e = mst[i + 1];
        var dots = [1, 2, 3].map(function (r) {
          return '<i class="round-dot' + (e && e.rounds >= r ? ' on' : '') + '"></i>';
        }).join('');
        return '<button type="button" class="master-set" data-master="' + (i + 1) + '"><b>सेट ' + (i + 1) + '</b>' +
          '<span class="round-dots">' + dots + '</span>' +
          (e && e.best ? '<small>best ' + e.best + '%</small>' : '<small>' + set.length + ' प्रश्न</small>') + '</button>';
      }).join('') : '<p>Master Pack data load नहीं हुआ।</p>') +
      '</div></div>';

    html += '<h2 class="sec">10. Pattern Drill + Trap Drill — ' + esc(ctx.trackLabel) + '</h2>' +
      '<p class="sub">प्रश्न का <b>pattern</b> पहचानना आधी लड़ाई है। अपनी कमज़ोर pattern चुनकर drill करें। ' +
      '<b>Trap Drill</b> रोज़ hard जाल वाले प्रश्न — हल में "जाल कहाँ था" समझाया जाएगा। ' +
      'सिर्फ़ <b>' + esc(ctx.trackLabel) + ' के अपने असली PYQ</b> से — दूसरी भर्ती के प्रश्न नहीं मिलते; ' +
      'किसी pattern का pool छोटा हो तो drill ईमानदारी से छोटी बनेगी, बाहर से नहीं भरी जाएगी।</p>' +
      '<div class="panel"><div class="drill-btns" id="pattern-btns">' +
      Object.keys(PATTERNS).map(function (p) {
        return '<button class="btn" type="button" data-pattern="' + p + '">' + PATTERNS[p] + '</button>';
      }).join('') +
      '<button class="btn saffron" type="button" id="trap-btn"> आज की Trap Drill</button>' +
      '</div><p class="sub" id="pattern-note" style="margin-top:10px"></p></div>';

    html += '<h2 class="sec">11. Score Blueprint — अंक का नक्शा (' + esc(ctx.trackLabel) + ', कुल ' + maxMarks + ' अंक)</h2>' +
      '<p class="sub">विषय का PYQ भार × आपकी सटीकता = अनुमानित अंक। लक्ष्य चुनें, फिर सबसे बड़ा gap वाला विषय पहले सुधारें। ' +
      'यह अनुमान आपके असली test data से है, कोई गारंटी नहीं।</p>' +
      '<div class="panel"><div class="coach-form"><label>लक्ष्य स्कोर<select class="sel" id="bp-target">' +
      [50, 60, 70, 80].map(function (p) {
        return '<option value="' + p + '"' + (targetPct === p ? ' selected' : '') + '>' + p + '% (' +
          Math.round(maxMarks * p / 100) + ' अंक)</option>';
      }).join('') + '</select></label>' +
      '<p style="margin:0"><b>वर्तमान अनुमान: ' + Math.round(projNow) + '/' + maxMarks + ' अंक</b>' +
      (negLeak ? ' • पिछले mock्स में नेगेटिव से लगभग <b style="color:#c0392b">−' + negLeak + ' अंक</b> रिसे' : '') + '</p></div>' +
      '<table class="analysis"><tr><th>विषय</th><th>भार</th><th>आपकी सटीकता</th><th>अभी के अंक</th><th>लक्ष्य अंक</th><th>Gap</th></tr>' +
      bpRows.map(function (r) {
        return '<tr><td>' + esc(window.subjectLabel(r.s)) + '</td><td>' + Math.round(r.w * 100) + '%</td><td>' +
          (r.acc === null ? 'शुरू नहीं' : Math.round(r.acc * 100) + '%') + '</td><td>' + Math.round(r.now * 10) / 10 +
          '</td><td>' + Math.round(r.tgt * 10) / 10 + '</td><td>' +
          (r.gap > 0.5 ? '<b style="color:#c0392b">+' + Math.round(r.gap * 10) / 10 + '</b>' : '✓') + '</td></tr>';
      }).join('') + '</table></div>';

    html += '<h2 class="sec">12. रोज़ 20 तथ्य + Flashcards</h2>' +
      '<div class="two-col">' +
      '<div class="panel"><h3> आज के 20 तथ्य — ' + esc(ctx.trackLabel) + ' के असली PYQ से</h3>' +
      '<p>रोज़ 20 तथ्य सिर्फ़ <b>' + esc(ctx.trackLabel) + ' के अपने असली PYQ</b> से (सभी विषय, सिर्फ़ GK नहीं) — पहले खुद सोचें, फिर एक tap पर उत्तर + व्याख्या देखें।</p>' +
      '<button class="btn saffron" type="button" id="roz20-btn">आज के 20 तथ्य खोलें</button>' +
      '<div id="roz20-list" style="margin-top:12px"></div></div>' +
      '<div class="panel"><h3> Flashcards — याद है / भूल गया</h3>' +
      '<p>गलत + revision-due + Master Pack प्रश्नों के cards। "भूल गया" वाला प्रश्न revision कतार में जाएगा — कल (48 घंटे के अंदर), फिर गलती के 3रे और 7वें दिन फिर आएगा।</p>' +
      '<button class="btn saffron" type="button" id="flash-btn">Flashcards शुरू करें (20 cards)</button>' +
      '<div id="flash-area" style="margin-top:12px"></div></div></div>';

    html += '<h2 class="sec" id="omr-print">13. Printable OMR + दिन का सारांश</h2>' +
      '<div class="two-col">' +
      '<div class="panel"><h3> OMR अभ्यास शीट (Print/PDF)</h3>' +
      '<p>असली काग़ज़ पर गोला भरने की गति ही असली परीक्षा में काम आती है। शीट print करके mock के साथ भरें।</p>' +
      '<div class="btn-row">' +
      [100, 150, 160, 200].map(function (n) {
        return '<button class="btn" type="button" data-omr="' + n + '">' + n + ' प्रश्न OMR</button>';
      }).join('') + '</div></div>' +
      '<div class="panel"><h3> आज का सारांश + कल का plan</h3>' +
      '<p>आज: <b>' + todayAtt.length + ' test, ' + tQ + ' प्रश्न</b> (' + tC + ' सही, ' + tW + ' गलत' +
      (tC + tW ? ', प्रयास किए सवालों की सटीकता ' + Math.round(tC / (tC + tW) * 100) + '% (' + tC + '/' + (tC + tW) + ')' : '') + '), समय ' +
      window.fmtTime(tTime) + '। Streak: <b>' + streak + ' दिन</b>।' +
      (missionTotal ? ' mission: ' + missionDone + '/' + missionTotal + ' पूरे।' : '') + '</p>' +
      '<p><b>कल का plan:</b> ' +
      (due ? due + ' revision प्रश्न (गलती loop: कल, फिर 3रे और 7वें दिन) पहले, फिर ' : '') +
      prio.slice(0, 2).map(function (p) { return esc(window.subjectLabel(p.subject)); }).join(' + ') +
      ' का topic test, Master Pack का अगला सेट, Trap Drill।</p>' +
      '<p class="sub">गलत प्रश्न report: <b>' + reps.length + '</b> आपके phone में सेव हैं। ' +
      'सेव होना भेजा जाना नहीं है — report हम तक तभी पहुँचेगी जब WhatsApp में “भेजें” दबाएँगे। ' +
      (reps.length ? '<button class="btn small" type="button" id="report-wa">सभी report WhatsApp से भेजो</button> ' +
        '<button class="btn small ghost" type="button" id="report-export">Report file download करें</button> ' +
        '<button class="btn small ghost" type="button" id="report-clear">साफ़ करें</button>' : 'किसी प्रश्न में ग़लती दिखे तो हल के नीचे  बटन से report करें — WhatsApp खुलेगा, भेजना आपके हाथ में है।') +
      '</p></div></div>';

    el.innerHTML = html;

    /* --- bindings --- */
    Array.prototype.forEach.call(el.querySelectorAll('[data-master]'), function (b) {
      b.addEventListener('click', function () {
        var n = parseInt(b.getAttribute('data-master'), 10);
        var qids = mp.sets[n - 1];
        var e = mst[n];
        var round = Math.min(3, ((e && e.rounds) || 0) + 1);
        ctx.launchDynamic('master-' + track + '-' + n, '80/20 Master Pack (' + ctx.trackLabel + ') — सेट ' + n + ' (Round ' + round + '/3)',
          qids.map(function (id) { return { id: id }; }), qids.length, ctx.negForTrack());
      });
    });
    function withBank(btn, fn) {
      var old = btn.textContent; btn.disabled = true; btn.textContent = 'प्रश्न लोड हो रहे हैं…';
      /* Bharti-lock ke liye asal paper ke qids chahiye — tests-full bhi load karo */
      var full = window.loadTestsFull ? window.loadTestsFull() : Promise.resolve();
      Promise.all([window.loadBank(), full]).then(function () { btn.disabled = false; btn.textContent = old; fn(); })
        .catch(function () { btn.disabled = false; btn.textContent = old; });
    }
    function ownPool() {
      return window.Coach && window.Coach.bhartiPool ? window.Coach.bhartiPool(window.BANK, track) : [];
    }
    Array.prototype.forEach.call(el.querySelectorAll('[data-pattern]'), function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-pattern');
        withBank(b, function () {
          var pool = ownPool().filter(function (q) { return patternOf(q) === p; });
          var note = document.getElementById('pattern-note');
          if (!pool.length) {
            if (note) note.textContent = ctx.trackLabel + ' के अपने असली PYQ में ' + PATTERNS[p] +
              ' pattern का कोई प्रश्न नहीं है — दूसरी भर्ती से भरकर drill नहीं बनाई जाएगी। कोई दूसरा pattern चुनें।';
            return;
          }
          if (note) note.textContent = PATTERNS[p] + ' pattern के कुल ' + pool.length + ' प्रश्न ' +
            ctx.trackLabel + ' के अपने असली PYQ में हैं।';
          var mix = { easy: 4, medium: 8, hard: 8 }, out = [], used = {};
          ['easy', 'medium', 'hard'].forEach(function (d) {
            seededShuffle(pool.filter(function (q) { return q.difficulty === d; }), 'pattern:' + track + ':' + p + ':' + d + ':' + today)
              .slice(0, mix[d]).forEach(function (q) { out.push(q); used[q.id] = 1; });
          });
          seededShuffle(pool, 'pattern:fill:' + track + ':' + p + ':' + today).forEach(function (q) {
            if (out.length < 20 && !used[q.id]) { out.push(q); used[q.id] = 1; }
          });
          var qs = out.slice(0, 20);
          ctx.launchDynamic('pattern-' + p, 'Pattern Drill — ' + PATTERNS[p] + ' (' + ctx.trackLabel + ', ' + qs.length + ' प्रश्न)', qs, qs.length, ctx.negForTrack());
        });
      });
    });
    var trapBtn = document.getElementById('trap-btn');
    if (trapBtn) trapBtn.addEventListener('click', function () {
      withBank(trapBtn, function () {
        var pool = ownPool().filter(isTrap);
        var note = document.getElementById('pattern-note');
        if (!pool.length) {
          if (note) note.textContent = ctx.trackLabel + ' के अपने असली PYQ में hard जाल (trap) वाला कोई प्रश्न नहीं है — ' +
            'दूसरी भर्ती से भरकर Trap Drill नहीं बनाई जाएगी। Pattern Drill करें।';
          return;
        }
        var qs = seededShuffle(pool, 'trap:' + track + ':' + today).slice(0, 10);
        ctx.launchDynamic('trap', 'Trap Drill — ' + today + ' (' + ctx.trackLabel + ', जाल वाले ' + qs.length + ' प्रश्न)', qs, qs.length, ctx.negForTrack());
      });
    });
    var bpSel = document.getElementById('bp-target');
    if (bpSel) bpSel.addEventListener('change', function () {
      write('ssca_target_pct_v1', parseInt(bpSel.value, 10)); location.reload();
    });
    var rozBtn = document.getElementById('roz20-btn');
    if (rozBtn) rozBtn.addEventListener('click', function () {
      withBank(rozBtn, function () {
        var qs = window.Coach && window.Coach.roz20Questions
          ? window.Coach.roz20Questions(window.BANK, track, today, 20) : [];
        if (!qs.length) {
          document.getElementById('roz20-list').innerHTML =
            '<p class="sub">' + esc(ctx.trackLabel) + ' के अपने असली PYQ अभी load नहीं हुए — फिर कोशिश करें। दूसरी भर्ती के तथ्य नहीं दिखाए जाएँगे।</p>';
          return;
        }
        var seen = read(KEYS.roz20, {});
        document.getElementById('roz20-list').innerHTML =
          '<p class="sub">' + qs.filter(function (q) { return seen[q.id]; }).length + '/' + qs.length + ' देखे जा चुके हैं</p>' +
          qs.map(function (q, i) {
            return '<div class="roz-card"><b>' + (i + 1) + '. ' + esc(window.subjectLabel(q.subject)) +
              (q.subtopic ? ' • ' + esc(q.subtopic) : '') + '</b>' + qChips(q) +
              '<p style="margin:6px 0">' + esc(window.displayQ ? window.displayQ(q).q : q.q) + '</p>' +
              '<button class="btn small ghost" type="button" data-roz="' + i + '">उत्तर देखें</button>' +
              '<div class="roz-ans" id="roz-ans-' + i + '" hidden><p><b>उत्तर: ' + esc(window.displayQ ? window.displayQ(q).options[q.answer] : q.options[q.answer]) + '</b></p>' +
              '<p class="sub">' + esc(window.cleanExplanation ? window.cleanExplanation(q.explanation) : q.explanation) + '</p></div></div>';
          }).join('');
        Array.prototype.forEach.call(document.querySelectorAll('[data-roz]'), function (b) {
          b.addEventListener('click', function () {
            var i = b.getAttribute('data-roz');
            var box = document.getElementById('roz-ans-' + i);
            box.hidden = !box.hidden;
            if (!box.hidden) { seen[qs[i].id] = today; write(KEYS.roz20, seen); }
          });
        });
      });
    });
    var flashBtn = document.getElementById('flash-btn');
    if (flashBtn) flashBtn.addEventListener('click', function () {
      withBank(flashBtn, function () { startFlashcards(ctx); });
    });
    Array.prototype.forEach.call(el.querySelectorAll('[data-omr]'), function (b) {
      b.addEventListener('click', function () {
        printOMR(parseInt(b.getAttribute('data-omr'), 10), ctx.trackLabel);
      });
    });
    var exp = document.getElementById('report-export');
    if (exp) exp.addEventListener('click', function () {
      var reportText = JSON.stringify({ exportedAt: new Date().toISOString(), reports: reports() }, null, 2);
      if (window.PYQSave) {
        window.PYQSave.downloadText('galat-prashn-report-' + today + '.json', reportText,
          'application/json', { copyLabel: 'Report text copy करो' });
        return;
      }
      var blob = new Blob([reportText], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'galat-prashn-report-' + today + '.json';
      a.click(); URL.revokeObjectURL(a.href);
    });
    var waBtn = document.getElementById('report-wa');
    if (waBtn) waBtn.addEventListener('click', function () {
      var lines = [' गलत प्रश्न report — PYQ Ghar (' + reports().length + ' प्रश्न)'];
      reports().forEach(function (r, i) {
        lines.push((i + 1) + '. ID: ' + r.qid + ' — ग़लती: ' + String(r.reason || 'बिना कारण').slice(0, 120));
      });
      var text = lines.join('\n');
      if (text.length > 1800) text = text.slice(0, 1800) + '\n…(बाकी report file download करके भेजें)';
      window.open('https://wa.me/' + REPORT_WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
    var clr = document.getElementById('report-clear');
    if (clr) clr.addEventListener('click', function () { write(KEYS.reports, []); location.reload(); });
  }

  function startFlashcards(ctx) {
    var area = document.getElementById('flash-area');
    var dueIds = window.Coach.dueIds ? window.Coach.dueIds(50) : [];
    var wrong = window.Coach && window.Coach.galtiState ? window.Coach.galtiState().openIds : window.Store.wrongIds();
    var mpPack = masterFor(ctx && ctx.track);
    var mpIds = mpPack ? Object.keys(mpPack.scores) : [];
    var poolIds = [], seenId = {};
    dueIds.concat(wrong).forEach(function (id) { if (!seenId[id]) { seenId[id] = 1; poolIds.push(id); } });
    seededShuffle(mpIds, 'flash:' + todayKey()).forEach(function (id) {
      if (poolIds.length < 40 && !seenId[id]) { seenId[id] = 1; poolIds.push(id); }
    });
    var deck = poolIds.map(function (id) { return window.BANK_BY_ID[id]; }).filter(Boolean).slice(0, 20);
    if (!deck.length) { area.innerHTML = '<p>अभी कोई card नहीं है — पहले एक test दें।</p>'; return; }
    var idx = 0, known = 0, forgot = 0;
    function show() {
      if (idx >= deck.length) {
        area.innerHTML = '<p><b>Flashcards पूरे!</b> याद था: ' + known + ' • भूल गए: ' + forgot +
          (forgot ? ' — भूले हुए प्रश्न revision कतार में हैं — कल (48 घंटे के अंदर), फिर 3रे और 7वें दिन फिर आएँगे।' : '') + '</p>';
        return;
      }
      var q = deck[idx];
      area.innerHTML = '<div class="flash-card"><p class="sub">Card ' + (idx + 1) + '/' + deck.length +
        ' • ' + esc(window.subjectLabel(q.subject)) + '</p>' +
        '<p style="font-size:17px"><b>' + esc(window.displayQ ? window.displayQ(q).q : q.q) + '</b></p>' +
        '<div id="flash-ans" hidden><p><b>उत्तर: ' + esc(window.displayQ ? window.displayQ(q).options[q.answer] : q.options[q.answer]) + '</b></p>' +
        '<p class="sub">' + esc(window.cleanExplanation ? window.cleanExplanation(q.explanation) : q.explanation) + '</p></div>' +
        '<div class="btn-row"><button class="btn" type="button" id="flash-flip">उत्तर देखें</button>' +
        '<button class="btn saffron" type="button" id="flash-known" hidden>✓ याद है</button>' +
        '<button class="btn ghost" type="button" id="flash-forgot" hidden>✗ भूल गया</button></div></div>';
      document.getElementById('flash-flip').addEventListener('click', function () {
        document.getElementById('flash-ans').hidden = false;
        document.getElementById('flash-known').hidden = false;
        document.getElementById('flash-forgot').hidden = false;
        this.hidden = true;
      });
      document.getElementById('flash-known').addEventListener('click', function () {
        known++;
        var st = read(KEYS.flash, {}); st[q.id] = { known: ((st[q.id] || {}).known || 0) + 1, at: Date.now() };
        write(KEYS.flash, st);
        idx++; show();
      });
      document.getElementById('flash-forgot').addEventListener('click', function () {
        forgot++;
        var st = read(KEYS.flash, {}); st[q.id] = { forgot: ((st[q.id] || {}).forgot || 0) + 1, at: Date.now() };
        write(KEYS.flash, st);
        /* revision queue me daalo: 48 ghante ke andar due */
        if (window.Coach && window.Coach.saveRevisionQueue) {
          var queue = window.Coach.revisionQueue();
          queue[q.id] = { stage: 0, due: window.Coach.addDays(todayKey(), 1),
            lapses: (queue[q.id] ? queue[q.id].lapses || 0 : 0) + 1,
            added: queue[q.id] ? queue[q.id].added : todayKey() };
          window.Coach.saveRevisionQueue(queue);
        }
        if (window.Store.addWrong) window.Store.addWrong([q.id]);
        idx++; show();
      });
    }
    show();
  }

  window.AppF = {
    KEYS: KEYS, PATTERNS: PATTERNS, patternOf: patternOf, isTrap: isTrap,
    trapNote: trapNote, qChips: qChips, reportBtn: reportBtn, bindReports: bindReports,
    recordFinish: recordFinish, printOMR: printOMR, renderCoach: renderCoach, seededShuffle: seededShuffle,
    masterState: masterState, masterFor: masterFor, reports: reports
  };
})();
