/* Guide-8 (2026-12-21, Vishal ka aadesh): personal app guide ke 8 feature
   website par — 1 Galti 4 kism + do baar sahi = band, 2 Basic se samjho
   (galat/E par apne aap khula), 3 Kamzori ki 4 pehchan, 4 har bharti
   Score Blueprint, 5 High-ROI personal kram, 6 Apna Mock Banao,
   7 Ravivaar asal paper + printable OMR, 8 Rajasthan jila-naksha.
   Saath me naye sudhar: prashn khojo (paste karke), aaj ka hisaab,
   7-din ki sakriyata. Niyam: 5 bharti alag (pool sirf usi bharti ke
   exam-tag wale asal PYQ + CA), koi andaz tathya nahi — blueprint ke
   ank asal mock pattern se, lakshya abhyaas ke hain cutoff ka daava nahi,
   Basic box me sirf maujooda vyakhya + 80/20 notes ke point + vidhi. */
(function (root) {
  'use strict';
  var GALTI_KEY = 'ssca_galti_v1';
  var BHARTI = (root.VACANCY_ORDER || ['suchna', 'anudeshak', 'police', 'patwar', 'vdo']).slice();
  var KINDS = {
    silly:   { label: 'चूक — जानते हुए गलती', ilaaj: 'प्रश्न दोबारा पढ़ो, “नहीं है” वाले शब्द पर निशान लगाओ।' },
    concept: { label: 'समझ — विषय समझा ही नहीं था', ilaaj: 'पहले 80/20 नोट / मूल समझ वाला खाना पढ़ो, फिर उसी उपविषय के प्रश्न करो।' },
    fifty:   { label: '50-50 — दो विकल्पों में फँसा', ilaaj: '“बाकी विकल्प गलत क्यों?” खोलो; एक विकल्प काटना सीखो।' },
    guess:   { label: 'तुक्का — अंधा अंदाज़ा', ilaaj: 'एक विकल्प काटे बिना प्रयास मत करो; E भरना बेहतर है।' }
  };
  function esc(s) { return root.esc ? root.esc(s) : String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function read(k, d) { try { var v = JSON.parse(root.localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { root.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function todayKey(ts) {
    var d = ts ? new Date(ts) : new Date();
    function p(x) { return (x < 10 ? '0' : '') + x; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function subjectLabel(s) { return root.subjectLabel ? root.subjectLabel(s) : s; }
  function bhartiLabel(b) {
    var v = root.VACANCIES && root.VACANCIES[b];
    return v ? v.label : b;
  }
  function myExam() {
    var e = read('ssca_my_exam_v1', null);
    if (BHARTI.indexOf(e) !== -1) return e;
    var prof = read('ssca_profile_v1', null);
    if (prof && BHARTI.indexOf(prof.exam) !== -1) return prof.exam;
    return 'police';
  }

  /* ---------- 1. Galti 4 kism + do baar lagatar sahi = band ---------- */
  function galtiAll() { var g = read(GALTI_KEY, {}); return (g && typeof g === 'object' && !Array.isArray(g)) ? g : {}; }
  /* Har test ke baad: galat ya E = khata khula, streak 0. Sahi = streak +1
     (ek din me ek hi baar gina jayega taaki ek hi baithak me band na ho),
     do alag din lagatar sahi = band. Beech me galat = streak phir 0. */
  function recordResult(questions, answers, eMarked, today) {
    today = today || todayKey();
    var g = galtiAll(), seen = {}, opened = 0, closedNow = [];
    (questions || []).forEach(function (q, i) {
      if (!q || seen[q.id]) return; seen[q.id] = 1;
      var item = g[q.id];
      var wrong = answers[i] !== -1 && answers[i] != null && answers[i] !== q.answer;
      var e = answers[i] === -1 && eMarked && eMarked[i];
      if (wrong || e) {
        if (!item || item.closed) opened++;
        g[q.id] = { kind: item && item.kind ? item.kind : '', streak: 0,
          lapses: (item ? item.lapses || 0 : 0) + 1, closed: false,
          subject: q.subject, lastWrong: today, lastCorrectDay: '' };
      } else if (answers[i] === q.answer && item && !item.closed) {
        if (item.lastCorrectDay !== today) {
          item.streak = (item.streak || 0) + 1;
          item.lastCorrectDay = today;
          if (item.streak >= 2) { item.closed = true; item.closedDay = today; closedNow.push(q.id); }
        }
      }
    });
    write(GALTI_KEY, g);
    return { opened: opened, closedNow: closedNow };
  }
  function classify(qid, kind) {
    if (!KINDS[kind]) return false;
    var g = galtiAll();
    if (!g[qid]) g[qid] = { kind: '', streak: 0, lapses: 1, closed: false, lastWrong: todayKey(), lastCorrectDay: '' };
    g[qid].kind = kind; g[qid].closed = false;
    write(GALTI_KEY, g);
    return true;
  }
  function galtiSummary() {
    /* Ek backlog ginati: wrong + revision queue (E samet) + kism-khata
       ka union (Coach.unifiedGalti). Kism-band alag, loop-graduate alag —
       khula prashn kisi bhi khate me ho, ginati me ek hi baar aayega. */
    var g = galtiAll(), out = { open: 0, closed: 0, unmarked: 0, byKind: {}, openIds: [] };
    Object.keys(KINDS).forEach(function (k) { out.byKind[k] = 0; });
    if (root.Coach && root.Coach.unifiedGalti) {
      var uni = root.Coach.unifiedGalti({
        wrongIds: root.Store && root.Store.wrongIds ? root.Store.wrongIds() : read('ssca_wrong_v1', []),
        skippedIds: root.Store && root.Store.skippedIds ? root.Store.skippedIds() : read('ssca_skipped_v1', []),
        queue: root.Coach.revisionQueue ? root.Coach.revisionQueue() : read('ssca_revision_v1', {}),
        galti: g
      });
      out.open = uni.open; out.openIds = uni.openIds;
      out.closed = uni.closed; out.unmarked = uni.unmarked;
      out.due = uni.due; out.eOnly = uni.eOnly;
      Object.keys(out.byKind).forEach(function (k) { out.byKind[k] = uni.byKind[k] || 0; });
      return out;
    }
    Object.keys(g).forEach(function (id) {
      var it = g[id]; if (!it) return;
      if (it.closed) { out.closed++; return; }
      out.open++; out.openIds.push(id);
      if (it.kind && out.byKind[it.kind] != null) out.byKind[it.kind]++; else out.unmarked++;
    });
    return out;
  }
  function galtiChipsHtml(q) {
    var g = galtiAll()[q.id];
    if (!g || g.closed) return '';
    var chips = Object.keys(KINDS).map(function (k) {
      return '<button type="button" class="g8-chip' + (g.kind === k ? ' on' : '') +
        '" data-galti-kind="' + k + '" data-galti-qid="' + esc(q.id) + '" aria-pressed="' + (g.kind === k) + '">' +
        esc(KINDS[k].label.split(' — ')[0]) + '</button>';
    }).join('');
    return '<div class="g8-galti"><span>यह गलती किस प्रकार की थी?</span><div class="g8-chips">' + chips + '</div>' +
      '<small>दो अलग दिन लगातार सही होते ही यह account बंद हो जाएगा (दोहराव सातवें दिन सही होने पर पूरा होगा)' +
      (g.streak ? ' — अभी ' + g.streak + '/2 सही हो चुके हैं' : '') + '.</small></div>';
  }
  function bindGalti(rootEl) {
    if (!rootEl) return;
    Array.prototype.forEach.call(rootEl.querySelectorAll('[data-galti-kind]'), function (b) {
      if (b.__g8Bound) return; b.__g8Bound = true;
      b.addEventListener('click', function () {
        classify(b.getAttribute('data-galti-qid'), b.getAttribute('data-galti-kind'));
        var wrap = b.closest('.g8-galti');
        if (wrap) Array.prototype.forEach.call(wrap.querySelectorAll('.g8-chip'), function (c) {
          var on = c === b; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on);
        });
      });
    });
  }

  /* ---------- 2. Basic se samjho (galat/E par apne aap khula) ---------- */
  var METHOD = {
    reasoning: 'विधि: पहले नियम पकड़ो (अंतर / क्रम / संबंध), फिर विकल्प पर लगाओ। एक उदाहरण से नियम पक्का किए बिना आगे मत बढ़ो।',
    numeracy: 'विधि: दिए गए आँकड़े लिखो, पूछा क्या है वह अलग रखो, फिर सबसे छोटा रास्ता (प्रतिशत / अनुपात / इकाई) चुनो। अंत में इकाई और अंदाज़ से जाँचो।',
    maths: 'विधि: दिए गए आँकड़े लिखो, पूछा क्या है वह अलग रखो, फिर सबसे छोटा रास्ता चुनो। अंत में इकाई से जाँचो।',
    hindi: 'विधि: शब्द का मूल रूप और संदर्भ देखो; मिलते-जुलते विकल्प एक-एक करके काटो।',
    english: 'विधि: पहले काल / कर्ता-क्रिया देखो, फिर बाकी विकल्प काटो। एक नियम एक प्रश्न — नियम याद करो, जवाब नहीं।',
    current: 'विधि: योजना / आँकड़े को महीने के साथ याद रखो; पुराना आँकड़ा ही सबसे बड़ा जाल है।'
  };
  function notesPointsFor(q) {
    var notes = root.NOTES && root.NOTES[q.subject];
    if (!notes || !notes.sections || q.subject === 'current') return [];
    var GENERIC = { rajasthan: 1, india: 1, general: 1, question: 1, paper: 1, exam: 1, based: 1, related: 1 };
    var keys = String(q.subtopic || '').toLowerCase()
      .split(/[^a-z\u0900-\u097F]+/)
      .filter(function (w) { return w.length > 3 && !GENERIC[w]; });
    var scored = [];
    notes.sections.forEach(function (sec) {
      var head = String(sec.h || '').toLowerCase();
      var score = 0;
      keys.forEach(function (k) { if (head.indexOf(k) !== -1) score += 2; });
      sec.points.forEach(function (pt) {
        var low = String(pt).toLowerCase(), s = score;
        keys.forEach(function (k) { if (low.indexOf(k) !== -1) s++; });
        if (s >= 2) scored.push({ s: s, pt: pt, h: sec.h }); /* kamzor match nahi dikhayenge */
      });
    });
    scored.sort(function (a, b) { return b.s - a.s; });
    var out = [], seenPt = {};
    scored.forEach(function (x) { if (out.length < 2 && !seenPt[x.pt]) { seenPt[x.pt] = 1; out.push(x); } });
    return out;
  }
  /* userAns: chuna vikalp (-1 = chhoda/E). Galat ya E par khula, sahi par band.
     Andar sirf maujooda vyakhya, notes ke mile point aur vidhi — naya tathya nahi. */
  function basicHtml(q, userAns) {
    var isWrongOrE = userAns !== q.answer;
    var pts = notesPointsFor(q);
    var method = METHOD[q.subject] || 'विधि: सही जवाब का तथ्य एक पंक्ति में लिखकर याद करो, फिर देखो बाकी विकल्प किस तथ्य से कटते हैं।';
    /* English mode me English vyakhya mile to wahi (data/questions-en.js
       ka expl, Hindi vyakhya ka anuvaad); warna Hindi vyakhya hi dikhegi,
       jhootha English daava nahi. */
    var enExpl = (root.Prefs && root.Prefs.get().qlang === 'en' && root.QUESTIONS_EN && root.QUESTIONS_EN[q.id] && root.QUESTIONS_EN[q.id].expl) || '';
    var inner = '<div class="expl"><b>' + (enExpl ? 'Explanation:' : 'व्याख्या:') + '</b> ' + esc(enExpl || (window.cleanExplanation ? window.cleanExplanation(q.explanation) : q.explanation) || '') + '</div>' +
      '<p class="g8-basic-meta"><b>विषय:</b> ' + esc(subjectLabel(q.subject)) +
      (q.subtopic ? ' • <b>Upvishay:</b> ' + esc(q.subtopic) : '') + '</p>' +
      (pts.length ? '<ul class="g8-points">' + pts.map(function (x) {
        return '<li>' + esc(x.pt) + ' <small>(80/20 note: ' + esc(x.h) + ')</small></li>';
      }).join('') + '</ul>' : '') +
      '<p class="g8-method">' + esc(method) + '</p>';
    if (isWrongOrE) {
      return '<div class="g8-basic open"><div class="g8-basic-head"> Basic se samjho</div>' + inner + '</div>';
    }
    return '<details class="g8-basic"><summary> Basic se samjho</summary>' + inner + '</details>';
  }

  /* ---------- 3. Kamzori ki 4 pehchan (apne attempt data se) ---------- */
  function subjectAgg(attempts) {
    var agg = {};
    (attempts || []).forEach(function (a) {
      Object.keys(a.bySubject || {}).forEach(function (s0) { var s = s0==='maths'?'numeracy':s0;
        var d = a.bySubject[s], g = agg[s] || (agg[s] = { total: 0, correct: 0, wrong: 0, skipped: 0, timeSec: 0, timeQ: 0 });
        g.total += d.total || 0; g.correct += d.correct || 0; g.wrong += d.wrong || 0; g.skipped += d.skipped || 0;
      });
      var tbs = a.timeBySubject;
      if (Array.isArray(tbs)) tbs.forEach(function (t) { if(!t) return; var s=t.subject==='maths'?'numeracy':t.subject; var g=agg[s]||(agg[s]={total:0,correct:0,wrong:0,skipped:0,timeSec:0,timeQ:0}); g.timeSec+=t.sec||0; g.timeQ+=t.total||t.count||0; });
      else if (tbs) Object.keys(tbs).forEach(function (s0) { var s=s0==='maths'?'numeracy':s0; var g=agg[s]; if(!g) return; var t=tbs[s0]; if(typeof t==='number') g.timeSec+=t; else if(t) { g.timeSec+=t.sec||t.time||t.totalSec||0; g.timeQ+=t.count||t.q||t.total||0; } });
    });
    return agg;
  }
  /* Pehchan ka kram: samay (sahi par dheema) > dar (chhodta zyada, sahi theek)
     > ati-aatmavishwas (prayas zyada, galat zyada) > gyaan (sahi kam).
     Kam data par pehchan nahi — imaandar “data kam hai”. */
  function weaknessRows(attempts) {
    var agg = subjectAgg(attempts);
    var totSec = 0, totQ = 0;
    Object.keys(agg).forEach(function (s) { totSec += agg[s].timeSec; totQ += agg[s].timeQ || agg[s].total; });
    var avgSec = totSec && totQ ? totSec / totQ : 0;
    return Object.keys(agg).map(function (s) {
      var g = agg[s], attempted = g.correct + g.wrong;
      var acc = attempted ? g.correct / attempted : 0;
      var skipShare = g.total ? g.skipped / g.total : 0;
      var wrongShare = attempted ? g.wrong / attempted : 0;
      var secPerQ = g.timeSec && (g.timeQ || g.total) ? g.timeSec / (g.timeQ || g.total) : 0;
      var kind = 'data-kam', ilaaj = 'इस विषय के और प्रश्न करो, तब पहचान पक्की होगी।';
      if (g.total >= 10) {
        if (secPerQ && avgSec && secPerQ > avgSec * 1.5 && acc >= 0.5) {
          kind = 'samay'; ilaaj = 'युक्ति वाले नोट पहले, फिर समय बाँधकर अभ्यास। सही आता है, गति बढ़ानी है।';
        } else if (skipShare > 0.4 && acc >= 0.5) {
          kind = 'dar'; ilaaj = 'रोज़ इस विषय के थोड़े प्रश्न बिना डरे करो — आता है, हाथ बढ़ाना है।';
        } else if (acc < 0.35 && attempted >= 10) {
          kind = 'gyaan'; ilaaj = 'पहले 80/20 नोट / मूल समझ, फिर उसी उपविषय के प्रश्न। सीधा mock नहीं।';
        } else if (wrongShare > 0.35 && attempted >= 10) {
          kind = 'ati-aatmavishwas'; ilaaj = 'एक विकल्प काटे बिना प्रयास बंद करो; 50-50 वाला हिसाब परिणाम में देखो।';
        } else if (acc < 0.5) {
          kind = 'gyaan'; ilaaj = 'पहले 80/20 नोट / मूल समझ, फिर उसी उपविषय के प्रश्न। सीधा mock नहीं।';
        } else { kind = 'theek'; ilaaj = 'दोहराव बनाए रखो; मेहनत कमज़ोर विषय पर लगाओ।'; }
      }
      return { subject: s, total: g.total, correct: g.correct, wrong: g.wrong, skipped: g.skipped,
        acc: Math.round(acc * 100), skipShare: Math.round(skipShare * 100),
        secPerQ: secPerQ ? Math.round(secPerQ) : 0, kind: kind, ilaaj: ilaaj };
    }).sort(function (a, b) { return a.acc - b.acc || b.total - a.total; });
  }
  var WEAK_LABEL = { gyaan: ' ज्ञान की कमज़ोरी', dar: ' डर की कमज़ोरी',
    'ati-aatmavishwas': ' अति-आत्मविश्वास', samay: '⏱ समय की कमज़ोरी',
    theek: ' ठीक है', 'data-kam': '… आँकड़े कम हैं' };
  function topicTestLink(subject) {
    var t = (root.TESTS || []).filter(function (x) {
      return x.type === 'topic' && x.subject === subject;
    })[0];
    return t ? 'test.html?id=' + encodeURIComponent(t.id) : 'tests.html';
  }

  /* ---------- 4. Score Blueprint har bharti (asal mock pattern se) ---------- */
  function mockPattern(bharti) {
    var mocks = (root.TESTS || []).filter(function (t) { return t.type === 'mock' && t.exam === bharti; });
    if (!mocks.length) mocks = (root.TESTS || []).filter(function (t) { return t.type === 'pyq' && t.exam === bharti; });
    if (!mocks.length) return null;
    var t = mocks[0];
    var qn = root.testQCount ? root.testQCount(t) : (t.qids || []).length;
    return { q: qn, marks: t.marks, minutes: t.minutes,
      negative: t.negative || 0, perQ: t.perQ || (qn ? t.marks / qn : 1) };
  }
  /* Lakshya = kul ank ka 55/70/85% (abhyaas lakshya, cutoff ka daava nahi).
     Galat ka andaz prayas ke ~15% par rakha; sahi = (lakshya + galat×negative)/perQ. */
  function blueprintRows(bharti) {
    var p = mockPattern(bharti); if (!p) return [];
    return [0.55, 0.70, 0.85].map(function (frac) {
      var target = Math.round(p.marks * frac);
      var wrong = Math.max(0, Math.round(p.q * 0.10));
      var correct = Math.ceil((target + wrong * p.negative) / p.perQ);
      if (correct + wrong > p.q) { wrong = Math.max(0, p.q - correct); }
      var score = Math.round((correct * p.perQ - wrong * p.negative) * 10) / 10;
      return { frac: Math.round(frac * 100), target: target, correct: correct,
        wrong: wrong, attempt: correct + wrong, score: score };
    });
  }
  function blueprintHtml(bharti) {
    var p = mockPattern(bharti);
    if (!p) return '<p>इस भर्ती का mock प्रारूप आँकड़ों में नहीं मिला।</p>';
    var rows = blueprintRows(bharti).map(function (r) {
      return '<tr><td><b>' + r.target + ' अंक</b> (' + r.frac + '%)</td><td>' + r.correct +
        ' सही</td><td>' + r.wrong + ' गलत</td><td>' + r.attempt + ' प्रयास</td><td>' + r.score + '</td></tr>';
    }).join('');
    return '<p class="g8-note">' + esc(bhartiLabel(bharti)) + ' — ' + p.q + ' प्रश्न • ' + p.marks +
      ' अंक • ' + p.minutes + ' मिनट • सही +' + (Math.round(p.perQ * 100) / 100) +
      (p.negative ? ' • गलत −' + (Math.round(p.negative * 100) / 100) : ' • गलत पर ऋणात्मक अंक नहीं') +
      '. ये अभ्यास के लक्ष्य हैं, कट-ऑफ़ का दावा नहीं।</p>' +
      '<div class="g8-tablewrap"><table class="analysis"><tr><th>लक्ष्य</th><th>सही</th><th>गलत</th><th>कुल प्रयास</th><th>अंक बनेंगे</th></tr>' +
      rows + '</table></div>' +
      '<p class="g8-note">सीख: पूरा पेपर करना ज़रूरी नहीं — सही प्रश्न चुनना और गलत घटाना ही अंक है।</p>';
  }

  /* ---------- 5. High-ROI personal kram ---------- */
  /* ROI = vishay ka wazan (bank me us vishay ke asal PYQ ka hissa, bharti ke
     allowed vishay ke andar) × apni kamzori (1 − accuracy). Attempt na ho to
     sirf wazan — aur wo saaf likha jayega. */
  function roiRows(bharti, attempts) {
    var allowed = (root.VACANCIES && root.VACANCIES[bharti] && root.VACANCIES[bharti].allowed) || [];
    var bySub = (root.BANK_INDEX && root.BANK_INDEX.bySubject) || {};
    var totalW = allowed.reduce(function (a, s) { return a + (bySub[s] || 0); }, 0) || 1;
    var agg = subjectAgg(attempts);
    var galti = galtiAll(), galtiBySub = {};
    Object.keys(galti).forEach(function (id) {
      var it = galti[id];
      if (it && !it.closed && it.subject) galtiBySub[it.subject] = (galtiBySub[it.subject] || 0) + 1;
    });
    return allowed.map(function (s) {
      var weight = (bySub[s] || 0) / totalW;
      var g = agg[s], attempted = g ? g.correct + g.wrong : 0;
      var acc = attempted ? g.correct / attempted : null;
      var gap = acc == null ? 0.5 : (1 - acc);
      return { subject: s, weightPct: Math.round(weight * 1000) / 10,
        acc: acc == null ? null : Math.round(acc * 100), attempted: attempted,
        galti: galtiBySub[s] || 0, roi: Math.round(weight * gap * 10000) / 100 };
    }).filter(function (r) { return r.weightPct > 0; })
      .sort(function (a, b) { return b.roi - a.roi; }).slice(0, 5);
  }

  /* ---------- 6. Apna Mock Banao (bharti lock: sirf usi bharti ke tag wale
     asal PYQ + CA; library ka prashn bharti mock me nahi ghusega) ---------- */
  function poolFor(bharti, subjects, pyqOnly) {
    var allowed = (root.VACANCIES && root.VACANCIES[bharti] && root.VACANCIES[bharti].allowed) || [];
    var want = (subjects && subjects.length ? subjects : allowed)
      .filter(function (s) { return allowed.indexOf(s) !== -1; });
    /* Usi bharti ke asal paper ke qids (library paper bhi bharti ke naam
       par hai to wahi uska asal PYQ hai); exam-tag purani 5 ke liye. */
    var own = {}, ownN = 0;
    (root.TESTS || []).forEach(function (t) {
      if (t.type === 'pyq' && t.exam === bharti && t.qids) {
        t.qids.forEach(function (id) { if (!own[id]) { own[id] = 1; ownN++; } });
      }
    });
    return (root.BANK || []).filter(function (q) {
      if (want.indexOf(q.subject) === -1) return false;
      if (q.subject === 'current') return !pyqOnly; /* Hard Challenge me sirf asal PYQ, CA nahi */
      if (ownN) return !!own[q.id];
      return Array.isArray(q.exam) && q.exam.indexOf(bharti) !== -1;
    });
  }
  function pickMock(pool, count, seedStr) {
    var seen = root.seenIds ? root.seenIds() : {};
    var byDiff = { easy: [], medium: [], hard: [] };
    pool.forEach(function (q) { (byDiff[q.difficulty] || byDiff.medium).push(q); });
    function shuffled(arr, seed) {
      var a = arr.slice(), h = 0, i, j, t;
      for (i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
      for (i = a.length - 1; i > 0; i--) {
        h = (h * 1103515245 + 12345) >>> 0; j = h % (i + 1);
        t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }
    /* Difficulty formula: 25% easy, 35% medium, 40% hard; unseen pehle */
    var want = { easy: Math.round(count * 0.25), medium: Math.round(count * 0.35) };
    want.hard = count - want.easy - want.medium;
    var out = [], used = {};
    ['easy', 'medium', 'hard'].forEach(function (d) {
      var list = shuffled(byDiff[d], seedStr + ':' + d)
        .sort(function (a, b) { return (seen[a.id] ? 1 : 0) - (seen[b.id] ? 1 : 0); });
      list.slice(0, want[d]).forEach(function (q) { if (!used[q.id]) { used[q.id] = 1; out.push(q); } });
    });
    if (out.length < count) {
      shuffled(pool, seedStr + ':fill').forEach(function (q) {
        if (out.length < count && !used[q.id]) { used[q.id] = 1; out.push(q); }
      });
    }
    return shuffled(out.slice(0, count), seedStr + ':order');
  }
  function launchApnaMock(bharti, subjects, count, level) {
    var prep = root.loadBank();
    if (root.loadTestsFull) prep = prep.then(function () { return root.loadTestsFull().catch(function () {}); });
    return prep.then(function () {
      var pool = poolFor(bharti, subjects, level === 'hard');
      if (level && level !== 'mix') pool = pool.filter(function (q) { return q.difficulty === level; });
      if (pool.length < 10) throw new Error('इस स्तर पर सिर्फ़ ' + pool.length + ' प्रश्न मिले — विषय बढ़ाओ या स्तर बदलो। आसान प्रश्न छिपाकर नहीं मिलाए जाएँगे।');
      var n = Math.min(count, pool.length);
      var qs;
      if (level && level !== 'mix') {
        var seen2 = root.seenIds ? root.seenIds() : {};
        qs = pool.slice().sort(function (a, b) { return (seen2[a.id] ? 1 : 0) - (seen2[b.id] ? 1 : 0); }).slice(0, n);
      } else {
        qs = pickMock(pool, n, 'apna:' + bharti + ':' + Date.now());
      }
      var p = mockPattern(bharti) || { perQ: 1, negative: 0.3333, minutes: n, q: n };
      var minutes = Math.max(5, Math.round(n * (p.minutes / p.q)));
      var levelLabel = level === 'hard' ? 'Hard Challenge' : level === 'easy' ? 'आसान स्तर' : level === 'medium' ? 'मध्यम स्तर' : 'अपना mock';
      var test = { id: 'coach-apna-mock', title: levelLabel + ' — ' + bhartiLabel(bharti) + ' (' + n + ' प्रश्न)',
        type: 'coach', exam: bharti, subject: null, paper: 'अपना mock',
        qids: qs.map(function (q) { return q.id; }),
        marks: Math.round(n * p.perQ * 100) / 100, minutes: minutes,
        negative: p.negative, perQ: p.perQ, coachKind: 'apna-mock',
        note: level === 'hard' ? 'सिर्फ़ hard असली PYQ, उसी भर्ती के। सामयिकी और आसान प्रश्न नहीं मिलाए गए।' : 'तुम्हारे चुने विषय, उसी भर्ती के असली PYQ से।' };
      try { root.sessionStorage.setItem('ssca_dynamic_test', JSON.stringify(test)); } catch (e) {}
      root.location.href = 'test.html?id=coach-apna-mock';
      return test;
    });
  }

  /* ---------- 7. Ravivaar asal paper + printable OMR ---------- */
  function nextSunday(from) {
    var d = from ? new Date(from) : new Date();
    d.setHours(0, 0, 0, 0);
    var add = (7 - d.getDay()) % 7;
    d.setDate(d.getDate() + add);
    return d;
  }
  function sundayPaper(bharti, date) {
    var papers = (root.TESTS || []).filter(function (t) { return t.type === 'pyq' && t.exam === bharti; });
    if (!papers.length) return null;
    var d = date || nextSunday();
    var week = Math.floor(d.getTime() / (7 * 24 * 3600 * 1000));
    return papers[week % papers.length];
  }
  function printOMR(n, title) {
    var rows = '';
    for (var i = 1; i <= n; i++) {
      rows += '<div class="r"><span class="no">' + i + '</span>' +
        ['A', 'B', 'C', 'D', 'E'].map(function (L) {
          return '<span class="b">' + L + '</span>';
        }).join('') + '</div>';
    }
    var html = '<!DOCTYPE html><html lang="hi"><head><meta charset="UTF-8"><title>OMR — ' +
      esc(title) + '</title><style>body{font-family:sans-serif;margin:16px}h2{font-size:17px}' +
      '.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px 18px}' +
      '.r{display:flex;align-items:center;gap:5px}.no{width:30px;font-weight:700;text-align:right}' +
      '.b{width:26px;height:26px;border:1.6px solid #333;border-radius:50%;display:inline-flex;' +
      'align-items:center;justify-content:center;font-size:12px}' +
      '@media(max-width:700px){.grid{grid-template-columns:repeat(2,1fr)}}</style></head><body><img src="https://pyqghar.com/assets/logo-mark.svg" alt="" style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-18deg);width:72%;opacity:.09;pointer-events:none;z-index:0;-webkit-print-color-adjust:exact;print-color-adjust:exact">' +
      '<p style="font-size:12px;font-weight:700">© Vishal Vaishnav • PYQ Ghar • pyqghar.com • Telegram: t.me/Pyqghar</p><h2>OMR शीट — ' + esc(title) + ' (' + n + ' प्रश्न)</h2>' +
      '<p><b>© Vishal Vaishnav • PYQ Ghar • pyqghar.com • Telegram: t.me/Pyqghar</b></p><p>नाम: __________________ &nbsp; तारीख़: __________ &nbsp; जो प्रश्न न आए उस पर E भरो, खाली मत छोड़ो।</p>' +
      '<div class="grid">' + rows + '</div>' +
      '<button type="button" onclick="window.print()">Print / PDF सेव करें</button>' +
      '<style>@media print{button{display:none}}</style>' +
      '<script>window.onload=function(){window.print()}<\/script></body></html>';
    /* v414 WebView fallback: Telegram/WhatsApp in-app browser me nayi
       khidki chup-chaap band ho jaati thi. PYQSave wahan sheet file
       download + banner deta hai; asal browser me purana raasta hi. */
    if (root.PYQSave) { root.PYQSave.openHtml(html, 'omr-sheet-' + n + '.html'); return true; }
    var w = root.open('', '_blank');
    if (!w) return false;
    w.document.open(); w.document.write(html); w.document.close();
    return true;
  }

  /* ---------- 8. Rajasthan jila-naksha (ginati asal prashno se) ---------- */
  /* Jila naam sirf khoj ke liye; har jile ke saamne wahi ginati dikhegi jo
     bank ke prashno me us naam ke milne se banti hai. Naksha schematic hai. */
  var DISTRICTS = [
    ['श्रीगंगानगर', 8, 12], ['हनुमानगढ़', 22, 10], ['बीकानेर', 18, 28], ['चूरू', 38, 20],
    ['झुंझुनू', 52, 16], ['सीकर', 50, 26], ['जयपुर', 58, 36], ['अलवर', 72, 28],
    ['भरतपुर', 84, 34], ['धौलपुर', 88, 44], ['करौली', 76, 46], ['दौसा', 66, 42],
    ['सवाई माधोपुर', 68, 52], ['टोंक', 56, 50], ['अजमेर', 46, 44], ['नागौर', 36, 40],
    ['जैसलमेर', 8, 44], ['बाड़मेर', 16, 62], ['जोधपुर', 28, 56], ['पाली', 36, 62],
    ['सिरोही', 34, 76], ['जालोर', 24, 74], ['राजसमंद', 42, 70], ['उदयपुर', 40, 82],
    ['डूंगरपुर', 46, 92], ['बांसवाड़ा', 56, 92], ['प्रतापगढ़', 58, 84], ['चित्तौड़गढ़', 52, 74],
    ['भीलवाड़ा', 50, 62], ['बूंदी', 62, 62], ['कोटा', 70, 66], ['बारां', 80, 68],
    ['झालावाड़', 72, 80]
  ];
  function districtQuestions(name) {
    var alt = name === 'झुंझुनू' ? 'झुंझुनूं' : (name === 'श्रीगंगानगर' ? 'गंगानगर' : null);
    return (root.BANK || []).filter(function (q) {
      var txt = (q.q || '') + ' ' + (q.explanation || '') + ' ' + (q.options || []).join(' ');
      return txt.indexOf(name) !== -1 || (alt && txt.indexOf(alt) !== -1);
    });
  }

  /* ---------- Naya: prashn khojo (paste karke bhi) ---------- */
  function searchQuestions(text, limit) {
    var words = String(text || '').toLowerCase().split(/[^a-z0-9\u0900-\u097F]+/)
      .filter(function (w) { return w.length > 2; });
    if (!words.length) return [];
    var scored = [];
    (root.BANK || []).forEach(function (q) {
      var hay = ((q.q || '') + ' ' + (q.options || []).join(' ') + ' ' + (q.subtopic || '')).toLowerCase();
      var s = 0;
      words.forEach(function (w) { if (hay.indexOf(w) !== -1) s++; });
      if (s >= Math.min(2, words.length)) scored.push({ q: q, s: s });
    });
    return scored.sort(function (a, b) { return b.s - a.s; })
      .slice(0, limit || 10).map(function (x) { return x.q; });
  }

  /* ---------- Naya: aaj ka hisaab + 7 din ---------- */
  function todayHisaab(attempts) {
    var today = todayKey();
    var todays = (attempts || []).filter(function (a) { return todayKey(a.at) === today; });
    var g = galtiSummary();
    var days = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date(); d.setDate(d.getDate() - i);
      var key = todayKey(d.getTime());
      days.push({ key: key, n: (attempts || []).filter(function (a) { return todayKey(a.at) === key; }).length });
    }
    return { tests: todays.length,
      best: todays.length ? Math.max.apply(null, todays.map(function (a) { return a.percent || 0; })) : null,
      galtiOpen: g.open, galtiClosed: g.closed, days: days };
  }

  /* ---------- Page render (meri-padhai.html) ---------- */
  function bhartiSelectHtml(id, current) {
    return '<label>Bharti chuno <select class="sel" id="' + id + '">' +
      BHARTI.map(function (b) {
        return '<option value="' + b + '"' + (b === current ? ' selected' : '') + '>' + esc(bhartiLabel(b)) + '</option>';
      }).join('') + '</select></label>';
  }
  function renderPage() {
    var app = document.getElementById('guide8-app');
    if (!app) return;
    var bharti = myExam();
    var attempts = root.Store ? root.Store.attempts() : [];
    var hisaab = todayHisaab(attempts);
    var galti = galtiSummary();
    var weak = weaknessRows(attempts).filter(function (r) { return r.total >= 5; });
    var roi = roiRows(bharti, attempts);
    var sun = nextSunday();
    var isSunday = new Date().getDay() === 0;
    var paper = sundayPaper(bharti, sun);
    var allowed = (root.VACANCIES && root.VACANCIES[bharti] && root.VACANCIES[bharti].allowed) || [];

    app.innerHTML =
      '<section class="panel g8-sec" id="g8-hisaab"><h3> आज का हिसाब</h3>' +
      '<div class="stat-grid">' +
      '<div class="stat"><b>' + hisaab.tests + '</b><span>आज के test</span></div>' +
      '<div class="stat"><b>' + (hisaab.best == null ? '—' : hisaab.best + '%') + '</b><span>आज का सबसे अच्छा अंक</span></div>' +
      '<div class="stat"><b>' + hisaab.galtiOpen + '</b><span>खुली गलती (बची हुई)</span></div>' +
      '<div class="stat"><b>' + hisaab.galtiClosed + '</b><span>बंद हो चुकी गलती</span></div></div>' +
      '<p class="g8-note">पिछले 7 दिन: ' + hisaab.days.map(function (d) {
        return '<span class="g8-day' + (d.n ? ' on' : '') + '" title="' + d.key + ': ' + d.n + ' test">' + (d.n || '·') + '</span>';
      }).join(' ') + '</p></section>' +

      '<section class="panel g8-sec" id="g8-galti"><h3> गलती खाता — 4 प्रकार, दो बार सही = बंद</h3>' +
      (galti.open || galti.closed
        ? '<p>खुली गलतियाँ: <b>' + galti.open + '</b> • बंद: <b>' + galti.closed + '</b></p>' +
          '<div class="g8-tablewrap"><table class="analysis"><tr><th>प्रकार</th><th>गिनती</th><th>उपाय</th></tr>' +
          Object.keys(KINDS).map(function (k) {
            return '<tr><td>' + esc(KINDS[k].label) + '</td><td>' + galti.byKind[k] + '</td><td>' + esc(KINDS[k].ilaaj) + '</td></tr>';
          }).join('') +
          (galti.unmarked ? '<tr><td>प्रकार नहीं चुना</td><td>' + galti.unmarked + '</td><td>परिणाम के हल में हर गलती का प्रकार चुनो।</td></tr>' : '') +
          '</table></div>' +
          (galti.open ? '<p><button type="button" class="btn" id="g8-galti-retry">खुली गलतियाँ फिर से करो (' + Math.min(galti.open, 50) + ')</button></p>' : '')
        : '<p>अभी कोई गलती दर्ज नहीं। test दो — गलत या E वाला प्रश्न अपने आप यहाँ आएगा। दो अलग दिन लगातार सही = account बंद; दोहराव कल, तीसरे और सातवें दिन चलेगा।</p>') +
      '</section>' +

      '<section class="panel g8-sec" id="g8-kamzori"><h3> कमज़ोरी की 4 पहचान</h3>' +
      (weak.length
        ? '<div class="g8-tablewrap"><table class="analysis"><tr><th>विषय</th><th>पहचान</th><th>सही/प्रयास</th><th>छोड़े</th><th>उपाय</th><th></th></tr>' +
          weak.map(function (r) {
            return '<tr><td>' + esc(subjectLabel(r.subject)) + '</td><td>' + esc(WEAK_LABEL[r.kind]) +
              '</td><td>' + r.acc + '% (' + r.correct + '/' + (r.correct + r.wrong) + ')</td><td>' + r.skipShare +
              '%</td><td>' + esc(r.ilaaj) + '</td><td><a class="btn ghost small" href="' + topicTestLink(r.subject) + '">test</a></td></tr>';
          }).join('') + '</table></div>'
        : '<p>पहचान के लिए पहले कुछ test दो — यह तुम्हारे अपने प्रयास के आँकड़ों से बनता है, अंदाज़ से नहीं।</p>') +
      '</section>' +

      '<section class="panel g8-sec" id="g8-blueprint"><h3> Score Blueprint — हर भर्ती</h3>' +
      bhartiSelectHtml('g8-bharti', bharti) + '<div id="g8-blueprint-body">' + blueprintHtml(bharti) + '</div></section>' +

      '<section class="panel g8-sec" id="g8-roi"><h3> सबसे लाभदायक — यह पढ़ो, अंक बढ़ेंगे</h3>' +
      '<p class="g8-note">' + esc(bhartiLabel(bharti)) + ' के हिसाब से: विषय का भार × तुम्हारी कमज़ोरी।' +
      (attempts.length ? '' : ' अभी प्रयास के आँकड़े नहीं हैं, इसलिए क्रम सिर्फ़ भार से है।') + '</p>' +
      '<div class="g8-tablewrap"><table class="analysis"><tr><th>क्रम</th><th>विषय</th><th>भार</th><th>तुम्हारी सटीकता</th><th>खुली गलती</th><th></th></tr>' +
      roi.map(function (r, i) {
        return '<tr><td>' + (i + 1) + '</td><td><b>' + esc(subjectLabel(r.subject)) + '</b></td><td>' + r.weightPct +
          '%</td><td>' + (r.acc == null ? 'आँकड़े नहीं' : r.acc + '% (' + r.attempted + ' प्रयास)') + '</td><td>' + r.galti +
          '</td><td><a class="btn ghost small" href="' + topicTestLink(r.subject) + '">test करो</a></td></tr>';
      }).join('') + '</table></div></section>' +

      '<section class="panel g8-sec" id="g8-apna"><h3> अपना mock बनाओ</h3>' +
      '<p class="g8-note">विषय चुनो (खाली छोड़ा तो भर्ती के सारे विषय), संख्या चुनो — प्रश्न सिर्फ़ ' +
      esc(bhartiLabel(bharti)) + ' के असली PYQ + सामयिकी से आएँगे, दूसरी भर्ती/संग्रह से नहीं।</p>' +
      '<div class="g8-subjects">' + allowed.map(function (s) {
        return '<label class="g8-check"><input type="checkbox" class="g8-apna-sub" value="' + s + '"> ' + esc(subjectLabel(s)) + '</label>';
      }).join('') + '</div>' +
      '<p><label>स्तर <select class="sel" id="g8-apna-level">' +
      '<option value="mix" selected>सामान्य (25/35/40)</option><option value="easy">आसान</option>' +
      '<option value="medium">मध्यम</option><option value="hard">कठिन — सिर्फ़ hard PYQ</option></select></label> ' +
      '<label>प्रश्न <select class="sel" id="g8-apna-count">' +
      [10, 25, 50, 100].map(function (n) { return '<option value="' + n + '"' + (n === 25 ? ' selected' : '') + '>' + n + '</option>'; }).join('') +
      '</select></label> <button type="button" class="btn saffron" id="g8-apna-go">mock शुरू करो</button></p>' +
      '<p class="g8-note" id="g8-apna-msg" role="status"></p></section>' +

      '<section class="panel g8-sec" id="g8-hard"><h3> Hard Challenge</h3>' +
      '<p class="g8-note">सिर्फ़ <b>कठिन असली PYQ</b>, तुम्हारी भर्ती के। आसान प्रश्न छिपाकर नहीं मिलाया जाएगा; प्रश्न-समूह कम हो तो साफ़ बता दिया जाएगा।</p>' +
      '<p><label>प्रश्न <select class="sel" id="g8-hard-count">' +
      [10, 25, 50].map(function (n) { return '<option value="' + n + '"' + (n === 25 ? ' selected' : '') + '>' + n + '</option>'; }).join('') +
      '</select></label> <button type="button" class="btn saffron" id="g8-hard-go"> Hard Challenge शुरू करो</button></p>' +
      '<p class="g8-note" id="g8-hard-info" role="status"></p>' +
      '<p class="g8-note" id="g8-hard-msg" role="status"></p></section>' +

      '<section class="panel g8-sec" id="g8-ravivaar"><h3> रविवार असली पेपर + OMR</h3>' +
      (paper
        ? '<p>' + (isSunday ? '<b>आज रविवार है — असली पेपर का दिन!</b>' :
            'अगला रविवार: <b>' + sun.toLocaleDateString('hi-IN', { day: 'numeric', month: 'long' }) + '</b>') +
          '<br>इस हफ़्ते का पेपर: <b>' + esc(paper.title) + '</b> (' + (root.testQCount ? root.testQCount(paper) : (paper.qids || []).length) + ' प्रश्न • ' +
          paper.marks + ' अंक • ' + paper.minutes + ' minute)</p>' +
          '<div class="btn-row"><a class="btn" href="test.html?id=' + encodeURIComponent(paper.id) + '">पेपर ऑनलाइन दो</a>' +
          '<button type="button" class="btn ghost" id="g8-omr-print"> छपने योग्य OMR (' + (root.testQCount ? root.testQCount(paper) : (paper.qids || []).length) + ')</button>' +
          '<a class="btn ghost" href="omr-checker.html">OMR जाँच</a></div>' +
          '<p class="g8-note">हफ़्ते भर mock अभ्यास है, रविवार परीक्षा — असली पेपर, असली समय, बीच में रुकना नहीं।</p>'
        : '<p>इस भर्ती का असली पेपर आँकड़ों में नहीं मिला।</p>') +
      '</section>' +

      '<section class="panel g8-sec" id="g8-naksha"><h3> राजस्थान ज़िला-नक्शा</h3>' +
      '<p class="g8-note">ज़िला दबाओ — उस ज़िले के नाम वाले असली प्रश्न गिनकर दिखेंगे। नक्शा रूपरेखा है, पैमाना नहीं।</p>' +
      '<div class="g8-map" role="group" aria-label="राजस्थान के ज़िले">' +
      DISTRICTS.map(function (d) {
        return '<button type="button" class="g8-district" data-district="' + esc(d[0]) +
          '" style="left:' + d[1] + '%;top:' + d[2] + '%">' + esc(d[0]) + '</button>';
      }).join('') + '</div><div id="g8-district-body"><p class="g8-note">कोई ज़िला चुनो…</p></div></section>' +

      '<section class="panel g8-sec" id="g8-search"><h3> प्रश्न खोजो</h3>' +
      '<p class="g8-note">प्रश्न या तथ्य के शब्द लिखो या पूरा प्रश्न चिपकाओ — संग्रह से मिलता प्रश्न, जवाब और व्याख्या सामने।</p>' +
      '<p><input class="search" id="g8-search-input" type="search" placeholder="जैसे: झीलों की नगरी / Article 370 / binary" style="width:100%"></p>' +
      '<div id="g8-search-body"></div></section>';

    var sel = document.getElementById('g8-bharti');
    if (sel) sel.addEventListener('change', function () {
      write('ssca_my_exam_v1', sel.value);
      renderPage();
    });
    var retry = document.getElementById('g8-galti-retry');
    if (retry) retry.addEventListener('click', function () {
      retry.disabled = true; retry.textContent = 'आँकड़े आ रहे हैं…';
      root.loadBank().then(function () {
        var ids = galtiSummary().openIds.filter(function (id) { return root.BANK_BY_ID[id]; }).slice(0, 50);
        var qs = ids.map(function (id) { return root.BANK_BY_ID[id]; });
        if (!qs.length) { retry.disabled = false; return; }
        root.launchCoachTest('galti', 'गलती खाता — खुली गलतियाँ (' + qs.length + ')', qs, qs.length, 0,
          'दो अलग दिन लगातार सही = account बंद। आज सही हुआ तो कल फिर आएगा।');
      }).catch(function () { retry.disabled = false; });
    });
    var go = document.getElementById('g8-apna-go');
    if (go) go.addEventListener('click', function () {
      var subs = Array.prototype.map.call(
        document.querySelectorAll('.g8-apna-sub:checked'), function (c) { return c.value; });
      var count = +document.getElementById('g8-apna-count').value;
      var msg = document.getElementById('g8-apna-msg');
      go.disabled = true; msg.textContent = 'प्रश्न चुने जा रहे हैं…';
      launchApnaMock(bharti, subs, count, document.getElementById('g8-apna-level').value).catch(function (e) {
        go.disabled = false; msg.textContent = e.message;
      });
    });
    var hardInfo = document.getElementById('g8-hard-info');
    var hardCount = document.getElementById('g8-hard-count');
    function updateHardInfo() {
      if (!hardInfo || !hardCount) return;
      var pool = (root.SITE_COUNTS && root.SITE_COUNTS.hardPoolByExam) ? root.SITE_COUNTS.hardPoolByExam[bharti] : null;
      var want = +hardCount.value;
      var n = pool == null ? want : Math.min(want, pool);
      var p = mockPattern(bharti) || { perQ: 1, negative: 0.3333, minutes: n, q: n };
      var minutes = Math.max(5, Math.round(n * (p.minutes / p.q)));
      hardInfo.innerHTML = 'भर्ती: <b>' + esc(bhartiLabel(bharti)) + '</b>' +
        (pool == null ? '' : ' • कठिन प्रश्न-समूह: <b>' + pool + ' असली PYQ</b>') +
        ' • इस test में: <b>' + n + ' प्रश्न</b>' +
        (pool != null && pool < want ? ' (प्रश्न-समूह इतना ही है, आसान प्रश्न नहीं मिलाया जाएगा)' : '') +
        ' • समय <b>' + minutes + ' मिनट</b> • कुल <b>' + (Math.round(n * p.perQ * 100) / 100) +
        ' अंक</b> (सही +' + (Math.round(p.perQ * 100) / 100) +
        (p.negative ? ', गलत −' + (Math.round(p.negative * 100) / 100) : ', गलत पर ऋणात्मक अंक नहीं') + ')';
      var goBtn = document.getElementById('g8-hard-go');
      if (goBtn && pool != null && pool < 10) { goBtn.disabled = true; hardInfo.innerHTML += ' • प्रश्न-समूह 10 से कम है, इसलिए Hard Challenge अभी नहीं बनेगी।'; }
    }
    if (hardCount) hardCount.addEventListener('change', updateHardInfo);
    updateHardInfo();
    var hardGo = document.getElementById('g8-hard-go');
    if (hardGo) hardGo.addEventListener('click', function () {
      var msg = document.getElementById('g8-hard-msg');
      hardGo.disabled = true; msg.textContent = 'कठिन PYQ चुने जा रहे हैं…';
      launchApnaMock(bharti, [], +document.getElementById('g8-hard-count').value, 'hard').catch(function (e) {
        hardGo.disabled = false; msg.textContent = e.message;
      });
    });
    var omrBtn = document.getElementById('g8-omr-print');
    if (omrBtn && paper) omrBtn.addEventListener('click', function () {
      if (!printOMR((root.testQCount ? root.testQCount(paper) : (paper.qids || []).length), paper.title)) {
        omrBtn.textContent = 'नई खिड़की बंद है — ब्राउज़र में अनुमति दो';
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-district]'), function (b) {
      b.addEventListener('click', function () {
        var name = b.getAttribute('data-district');
        var body = document.getElementById('g8-district-body');
        Array.prototype.forEach.call(document.querySelectorAll('[data-district]'), function (x) {
          x.classList.toggle('on', x === b);
        });
        body.innerHTML = '<p class="g8-note">' + esc(name) + ' के प्रश्न गिने जा रहे हैं…</p>';
        root.loadBank().then(function () {
          var qs = districtQuestions(name);
          body.innerHTML = '<p><b>' + esc(name) + '</b> — संग्रह में इस नाम के <b>' + qs.length +
            '</b> प्रश्न मिले।</p>' + (qs.length
              ? '<p><button type="button" class="btn" id="g8-district-test">' + esc(name) +
                ' के ' + Math.min(qs.length, 25) + ' प्रश्न करो</button></p>' +
                qs.slice(0, 3).map(function (q) {
                  return '<div class="g8-hit"><b>' + esc(subjectLabel(q.subject)) + '</b> — ' +
                    esc(root.displayQ ? root.displayQ(q).q : q.q) + '</div>';
                }).join('')
              : '<p class="g8-note">इस नाम का प्रश्न संग्रह में नहीं मिला।</p>');
          var tb = document.getElementById('g8-district-test');
          if (tb) tb.addEventListener('click', function () {
            root.launchCoachTest('jila', name + ' — ज़िला विशेष प्रश्न', qs.slice(0, 25),
              Math.min(qs.length, 25), 0.3333, 'ज़िले के नाम वाले असली PYQ।');
          });
        }).catch(function () { body.innerHTML = '<p class="g8-note">आँकड़े नहीं आए, दोबारा दबाओ।</p>'; });
      });
    });
    var input = document.getElementById('g8-search-input'), timer = null;
    if (input) input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        var body = document.getElementById('g8-search-body');
        if (input.value.trim().length < 3) { body.innerHTML = ''; return; }
        body.innerHTML = '<p class="g8-note">खोजा जा रहा है…</p>';
        root.loadBank().then(function () {
          var hits = searchQuestions(input.value, 10);
          body.innerHTML = hits.length ? hits.map(function (q) {
            var v = root.displayQ ? root.displayQ(q) : { q: q.q, options: q.options };
            return '<div class="g8-hit"><div><b>' + esc(subjectLabel(q.subject)) + '</b>' +
              (q.source && q.source !== 'practice' ? ' <span class="tag pyq">' + esc(root.cleanSource ? root.cleanSource(q.source) : q.source) + '</span>' : '') +
              '</div><p>' + esc(v.q) + '</p><p><b>सही जवाब: ' + 'ABCD'[q.answer] + '. ' +
              esc(v.options[q.answer]) + '</b></p><div class="expl">' + esc(window.cleanExplanation ? window.cleanExplanation(q.explanation) : (q.explanation || '')) + '</div></div>';
          }).join('') : '<p class="g8-note">कोई मिलता प्रश्न नहीं मिला — शब्द बदलकर देखो।</p>';
        }).catch(function () { body.innerHTML = '<p class="g8-note">आँकड़े नहीं आए।</p>'; });
      }, 350);
    });
  }

  /* ---------- Doosre page par chhota pravesh (dohraav nahi, ek line) ---------- */
  function injectEntry() {
    var page = (root.location.pathname.split('/').pop() || 'index.html');
    if (page === 'meri-padhai.html' || page === 'test.html') return;
    var main = document.querySelector('main .wrap') || document.querySelector('main');
    if (!main || document.getElementById('g8-entry')) return;
    var g = galtiSummary();
    /* v258: homepage par Meri padhai band box me (Vishal aadesh);
       baaki pageon par ek-line pravesh pehle jaisa. */
    var home = (page === 'index.html' || page === '');
    var div = document.createElement(home ? 'details' : 'div');
    div.className = 'panel g8-entry' + (home ? ' home-box' : ''); div.id = 'g8-entry';
    div.innerHTML = (home
      ? '<summary><b>मेरी पढ़ाई</b> <span class="paper-hint">— गलती खाता' + (g.open ? ' (' + g.open + ' खुली)' : '') + ', खोलो</span></summary><p>गलती खाता' + (g.open ? ' (' + g.open + ' खुली)' : '') +
        ', कमज़ोरी पहचान, Score Blueprint, अपना mock, रविवार पेपर, ज़िला-नक्शा।</p>'
      : '<b> मेरी पढ़ाई</b> — गलती खाता' + (g.open ? ' (' + g.open + ' खुली)' : '') +
        ', कमज़ोरी पहचान, Score Blueprint, अपना mock, रविवार पेपर, ज़िला-नक्शा। ') +
      '<a class="btn small" href="meri-padhai.html">खोलो →</a>';
    main.appendChild(div);
  }

  function scrollToHash() {
    if (typeof document === 'undefined' || !root.location || !root.location.hash) return;
    var el = document.getElementById(root.location.hash.slice(1));
    if (el && el.scrollIntoView) setTimeout(function () { el.scrollIntoView(); }, 60);
  }
  root.Guide8 = {
    recordResult: recordResult, classify: classify, galtiSummary: galtiSummary,
    galtiChipsHtml: galtiChipsHtml, bindGalti: bindGalti, basicHtml: basicHtml,
    weaknessRows: weaknessRows, blueprintRows: blueprintRows, blueprintHtml: blueprintHtml,
    mockPattern: mockPattern, roiRows: roiRows, poolFor: poolFor, pickMock: pickMock,
    launchApnaMock: launchApnaMock, nextSunday: nextSunday, sundayPaper: sundayPaper,
    printOMR: printOMR, districtQuestions: districtQuestions, searchQuestions: searchQuestions,
    todayHisaab: todayHisaab, renderPage: renderPage, KINDS: KINDS, DISTRICTS: DISTRICTS
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Guide8;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { renderPage(); injectEntry(); scrollToHash(); });
    } else { renderPage(); injectEntry(); scrollToHash(); }
  }
})(typeof window !== 'undefined' ? window : globalThis);
