/* Selection Coach core — pure logic + storage.
   All numbers come from the student's real local data. No fake rank/percentile.
   Works in browser (window.Coach) and Node (module.exports) for logic tests. */
(function (root) {
  'use strict';

  var KEYS = {
    profile: 'ssca_coach_profile_v1',
    diagnostic: 'ssca_coach_diagnostic_v1',
    revision: 'ssca_revision_v1',
    seen: 'ssca_seen_v1',
    mission: 'ssca_mission_v1',
    typing: 'ssca_typing_v1',
    revisionDone: 'ssca_revision_done_v1'
  };
  /* Galti loop: INTERVALS agle repeat tak ke gap hain (1, phir 2, phir 4 din),
     isliye galti wale din se cumulative repeat din = 1 (kal, 48 ghante ke
     andar), 3 aur 7. 7ve din sahi = graduate. Shabd aur code ek hi baat. */
  var INTERVALS = [1, 2, 4];
  var GALTI_LOOP = { gaps: INTERVALS, offsets: [1, 3, 7], stages: 3,
    label: 'कल (48 घंटे के अंदर), फिर गलती के 3रे और 7वें दिन' };
  var DAY = 86400000;

  function read(k, d) {
    try {
      var v = JSON.parse(root.localStorage.getItem(k));
      return v == null ? d : v;
    } catch (e) { return d; }
  }
  function write(k, v) { try { root.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function dateKey(ts) {
    var d = new Date(ts == null ? Date.now() : ts);
    function p(x) { return (x < 10 ? '0' : '') + x; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function addDays(key, n) {
    var p = key.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    d.setDate(d.getDate() + n);
    return dateKey(d.getTime());
  }
  function daysBetween(a, b) { // b - a in whole days, date keys
    function t(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).getTime(); }
    return Math.round((t(b) - t(a)) / DAY);
  }

  /* Deterministic shuffle (seeded) so a generated set is stable within a day */
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seedStr) {
    var s = hash(seedStr) || 1;
    return function () {
      s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }
  /* Bank me ab sirf asal PYQ + Current Affairs hain (AI practice hataye
     2026-12-16). Coach pool = PYQ + CA dono. */
  function usableQ(q) { return !!q && (q.source !== 'practice' || q.subject === 'current'); }
  function shuffled(arr, seedStr) {
    var a = arr.slice(), r = rng(seedStr);
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* Subjects relevant per track */
  var TRACK_SUBJECTS = {
    anudeshak: ['reasoning', 'numeracy', 'history', 'geography', 'culture', 'polity', 'economy', 'science', 'district', 'current',
      'pedagogy', 'fundamentals', 'office', 'programming', 'dsa', 'os', 'networks', 'security', 'dbms', 'sad', 'web', 'itdev'],
    suchna: ['reasoning', 'numeracy', 'history', 'geography', 'culture', 'polity', 'economy', 'science', 'current',
      'fundamentals', 'office', 'programming', 'os', 'networks', 'security', 'dbms', 'web', 'itdev'],
    both: ['reasoning', 'numeracy', 'history', 'geography', 'culture', 'polity', 'economy', 'science', 'district', 'current',
      'pedagogy', 'fundamentals', 'office', 'programming', 'dsa', 'os', 'networks', 'security', 'dbms', 'sad', 'web', 'itdev'],
    police: ['reasoning', 'numeracy', 'fundamentals', 'science', 'current', 'law',
      'history', 'geography', 'culture', 'polity', 'economy', 'district'],
    patwar: ['reasoning', 'numeracy', 'hindi', 'english', 'science', 'current',
      'history', 'geography', 'culture', 'polity', 'economy', 'district', 'fundamentals', 'office'],
    vdo: ['hindi', 'english', 'numeracy', 'science', 'current', 'geography', 'economy',
      'panchayat', 'history', 'culture', 'district', 'polity', 'fundamentals']
  };

  var LEGACY_TRACKS = ['suchna', 'anudeshak', 'police', 'patwar', 'vdo', 'both'];
  /* 23 bharti track: purani 5 ke vishay upar pakke; baaki 18 ke vishay
     vacancy data (data/vacancy.js allowed) se — level mix nahi. */
  function trackSubjects(track) {
    if (TRACK_SUBJECTS[track]) return TRACK_SUBJECTS[track].slice();
    var v = root.VACANCIES && root.VACANCIES[track];
    if (v && v.allowed) return v.allowed.slice();
    return TRACK_SUBJECTS.both.slice();
  }
  function isGenericTrack(track) {
    return LEGACY_TRACKS.indexOf(track) === -1 &&
      !!(root.VACANCIES && root.VACANCIES[track]);
  }
  /* Usi bharti ke asal PYQ paper ke qids (tests.js/meta se; meta me qids
     nahi hote to khaali — tab pool exam-tag par girta hai). */
  var ownCache = {};
  function ownQids(track) {
    var tests = root.TESTS || [];
    var key = track + ':' + tests.length + ':' + (tests[0] && tests[0].qids ? 1 : 0);
    if (ownCache[key]) return ownCache[key];
    /* 'both' = Suchna + Anudeshak dono ke asal paper (Master Pack jaisa) */
    var tracks = track === 'both' ? ['suchna', 'anudeshak'] : [track];
    var set = {}, n = 0;
    tests.forEach(function (t) {
      if (t.type === 'pyq' && tracks.indexOf(t.exam) !== -1 && t.qids) {
        t.qids.forEach(function (id) { if (!set[id]) { set[id] = 1; n++; } });
      }
    });
    ownCache = {}; ownCache[key] = n ? set : null;
    return ownCache[key];
  }
  /* Bharti-lock pool (v183): sirf usi bharti ke asal PYQ paper ke prashn.
     CA (ca-*) aur AI/practice kabhi nahi. Tests-meta (qids bina) load ho
     to pool khaali — dusri bharti se bharne ke bajaye band (fail-closed);
     bulane wala pehle loadTestsFull kare. Ek prashn ek hi baar. */
  function bhartiPool(bank, track) {
    var own = ownQids(track);
    if (!own) return [];
    var seen = {}, out = [];
    (bank || []).forEach(function (q) {
      if (!q || seen[q.id] || !own[q.id]) return;
      if (q.source === 'practice' || String(q.id).indexOf('ca-') === 0) return;
      seen[q.id] = 1; out.push(q);
    });
    return out;
  }
  /* Roz 20 Tathya bharti-lock (v183): usi bharti ke asal PYQ, sab vishay
     (Suchna/Anudeshak ko computer tathya bhi, sirf GK nahi). Samay-baddh
     current-vishay wale purane PYQ tathya ke roop me nahi. Seed me bharti
     hai, isliye home aur coach par usi bharti ke wahi 20 aate hain. */
  function roz20Questions(bank, track, today, n) {
    n = n || 20; today = today || dateKey();
    var pool = bhartiPool(bank, track).filter(function (q) { return q.subject !== 'current'; });
    return shuffled(pool, 'roz20:' + track + ':' + today).slice(0, n);
  }

  /* PYQ weightage per subject for a track, computed from transcribed PYQ data.
     Latest Anudeshak papers (2026) count double. +1 smoothing so syllabus
     subjects absent in one paper still get a small share. Returns shares summing to 1. */
  function subjectWeights(bank, track) {
    var subjects = trackSubjects(track);
    if (isGenericTrack(track)) {
      /* Generic bhaar: usi bharti ke asal PYQ paper me vishay ki ginati
         (+1 smoothing). CA ka apna paper nahi hota, isliye syllabus
         floor ~4% — andaz ka bhaar nahi, saaf floor hai. Bank load na
         ho to vacancy section ke vishay-kram se halka bhaar. */
      var own = ownQids(track), raw = {}, ownTotal = 0;
      subjects.forEach(function (x) { raw[x] = 1; });
      (bank || []).forEach(function (q) {
        if (own && own[q.id] && raw[q.subject] != null) { raw[q.subject]++; ownTotal++; }
      });
      if (!ownTotal && root.BANK_INDEX && root.BANK_INDEX.pyqByExamSubject &&
          root.BANK_INDEX.pyqByExamSubject[track]) {
        /* Bank/tests-full load na ho tab bhi PYQ-bhaar (v168 P1): bank-index
           me har bharti ke asal PYQ paper se vishay-ginati pehle se hai,
           isliye home aur coach ke study vishay ek jaise bante hain. */
        var bySubj = root.BANK_INDEX.pyqByExamSubject[track];
        Object.keys(bySubj).forEach(function (x) {
          if (raw[x] != null) { raw[x] += bySubj[x]; ownTotal += bySubj[x]; }
        });
        if (ownTotal && raw.current != null) {
          raw.current += Math.max(1, Math.round(ownTotal * 0.04));
        }
      }
      if (!ownTotal) {
        var secs = (root.VACANCIES[track].sections || []);
        secs.forEach(function (sec) {
          (sec.subjects || []).forEach(function (x) { if (raw[x] != null) raw[x] += 2; });
        });
      } else if (raw.current != null && own && ownTotal) {
        raw.current += Math.max(1, Math.round(ownTotal * 0.04));
      }
      var totG = 0;
      subjects.forEach(function (x) { totG += raw[x]; });
      var wg = {};
      subjects.forEach(function (x) { wg[x] = raw[x] / totG; });
      return wg;
    }
    function rawFor(papers) { // papers: {pyqPaper: multiplier}
      var c = {};
      subjects.forEach(function (s) { c[s] = 1; });
      var hasPyq = (bank || []).some(function (q) { return q.pyqPaper; });
      if (hasPyq) {
        bank.forEach(function (q) {
          if (q.pyqPaper && papers[q.pyqPaper] && c[q.subject] != null) c[q.subject] += papers[q.pyqPaper];
        });
      } else if (root.BANK_INDEX && root.BANK_INDEX.pyqByPaper) {
        Object.keys(papers).forEach(function (paper) {
          var counts = root.BANK_INDEX.pyqByPaper[paper] || {};
          Object.keys(counts).forEach(function (s) {
            if (c[s] != null) c[s] += counts[s] * papers[paper];
          });
        });
      }
      var total = 0;
      subjects.forEach(function (s) { total += c[s]; });
      var w = {};
      subjects.forEach(function (s) { w[s] = c[s] / total; });
      return w;
    }
    var anu = rawFor({ anu2026p1: 2, anu2026p2: 2, anu2022p1: 1, anu2022p2: 1 });
    var su = rawFor({ suchna2023: 1 });
    if (track === 'anudeshak') return anu;
    if (track === 'suchna') return su;
    if (track === 'police') {
      var pw = rawFor({ 'pol2025-13s2': 2, 'pol2025-14s1': 2, 'pol2025-14s2': 2, pol2022s1: 1, pol2022re: 1, pol2020s1: 1, 'pol2020-7s1': 1 });
      /* Women/children law is an official Part B heading but has no separately
         tagged PYQ, so PYQ weight alone would starve it: 8% syllabus floor. */
      if (pw.law < 0.08) {
        var scale = 0.92 / (1 - pw.law);
        Object.keys(pw).forEach(function (k) { if (k !== 'law') pw[k] *= scale; });
        pw.law = 0.08;
      }
      return pw;
    }
    if (track === 'patwar') {
      var tw = rawFor({ pat2025s1: 2, pat2025s2: 2, pat2021a: 1 });
      return tw;
    }
    if (track === 'vdo') {
      var vw = rawFor({ vdo2025: 2, vdom2021: 1, vdop2021s1: 1, vdop2021s3: 1 });
      /* Panchayati Raj/rural development is the VDO job core but PYQ are tagged
         economy/polity, so PYQ weight alone would starve it: 10% syllabus floor. */
      if (vw.panchayat < 0.10) {
        var vscale = 0.90 / (1 - vw.panchayat);
        Object.keys(vw).forEach(function (k) { if (k !== 'panchayat') vw[k] *= vscale; });
        vw.panchayat = 0.10;
      }
      return vw;
    }
    var both = {}, tot = 0;
    subjects.forEach(function (s) { both[s] = ((anu[s] || 0) + (su[s] || 0)) / 2; tot += both[s]; });
    subjects.forEach(function (s) { both[s] = both[s] / tot; });
    return both;
  }

  /* Subject performance from attempt history (+ diagnostic bySubject) */
  /* Khaali submit (ek bhi jawab nahi) asal data nahi hai — coverage/readiness
     me nahi gina jayega. Diagnostic wrapper me correct/wrong fields nahi hote,
     woh hamesha gina jayega. */
  function isBlankAttempt(a) {
    return a && a.correct != null && a.wrong != null && !(a.correct + a.wrong > 0);
  }
  /* Readiness ke niyam (student ko coach page par khule likhe hain):
     - Option E saja nahi hai: scorePct ka denominator total − E hai.
       (Purane attempt me vishay-war E nahi bacha tha, wahan E=0 maana
       jayega — purana data thoda sakht gin sakta hai.)
     - Khaali (blank) denominator me rehta hai, kyunki asal paper me
       uski katauti hoti hai.
     - Recency: 60 din purana data aadha, 120 din purana chauthai
       (half-life 60 din) — recentPct isi bhaar se banta hai.
     - Vishay "shuru" tabhi jab kam-se-kam 5 jawab (sahi+galat) diye hon;
       1-jawab wala attempt readiness nahi badhayega. */
  var RECENCY_HALF_LIFE_DAYS = 60;
  function subjectStats(attempts, nowTs) {
    var agg = {}, now = nowTs || Date.now();
    (attempts || []).forEach(function (a) {
      if (isBlankAttempt(a)) return;
      var ageDays = a.at ? Math.max(0, (now - a.at) / DAY) : 0;
      var w = Math.pow(0.5, ageDays / RECENCY_HALF_LIFE_DAYS);
      Object.keys(a.bySubject || {}).forEach(function (s) {
        var src = a.bySubject[s];
        var d = agg[s] || (agg[s] = { total: 0, correct: 0, wrong: 0, skipped: 0, e: 0,
          wCorrect: 0, wDenom: 0 });
        var e = Math.min(src.e || 0, src.skipped || 0);
        d.total += src.total || 0;
        d.correct += src.correct || 0;
        d.wrong += src.wrong || 0;
        d.skipped += src.skipped || 0;
        d.e += e;
        d.wCorrect += (src.correct || 0) * w;
        d.wDenom += Math.max(0, (src.total || 0) - e) * w;
      });
    });
    Object.keys(agg).forEach(function (s) {
      var d = agg[s], att = d.correct + d.wrong, denom = Math.max(0, d.total - d.e);
      d.attempted = att;
      d.accuracy = att ? d.correct / att : 0;       // diye jawabon me sahi
      d.scorePct = denom ? d.correct / denom : 0;   // E bahar, khaali andar
      d.recentPct = d.wDenom ? d.wCorrect / d.wDenom : 0; // 60-din half-life
      d.level = att < 5 ? 'data-nahi' : (d.recentPct < 0.4 ? 'kamzor' : (d.recentPct < 0.7 ? 'madhyam' : 'mazboot'));
    });
    return agg;
  }

  /* Priority score: high PYQ weight + low accuracy + not covered = study first */
  function priorityList(weights, stats) {
    return Object.keys(weights).map(function (s) {
      var d = stats[s];
      var covered = d && (d.attempted != null ? d.attempted : d.total) >= 5;
      var acc = covered ? (d.recentPct != null ? d.recentPct : d.scorePct) : 0;
      var score = weights[s] * 100 * (1 - acc) + (covered ? 0 : weights[s] * 40);
      return {
        subject: s, weight: weights[s], covered: !!covered,
        accuracy: covered ? Math.round(d.accuracy * 100) : null,
        scorePct: covered ? Math.round(d.scorePct * 100) : null,
        total: d ? d.total : 0, level: d ? d.level : 'data-nahi',
        priority: Math.round(score * 10) / 10
      };
    }).sort(function (a, b) { return b.priority - a.priority; });
  }

  /* High-Yield (PYQ repeat-frequency) for a track, from data/pyq-repeat.js.
     Additive only: does not feed readiness/diagnostic/mission priority.
     Returns null when PYQ_REPEAT is not loaded. */
  function highYield(track, repeat) {
    repeat = repeat || root.PYQ_REPEAT;
    if (!repeat || !repeat.subjects) return null;
    var exams = track === 'both' ? ['suchna', 'anudeshak'] : [track];
    function trackTotal(e) {
      return exams.reduce(function (a, x) { return a + ((e.byExam || {})[x] || 0); }, 0);
    }
    function ranked(list) {
      return (list || []).map(function (e) {
        return { subject: e.subject, topic: e.topic, subtopic: e.subtopic,
          total: e.total, trackTotal: trackTotal(e), byExam: e.byExam,
          examCount: e.examCount, paperCount: e.paperCount };
      }).filter(function (e) { return e.trackTotal > 0; })
        .sort(function (a, b) { return b.trackTotal - a.trackTotal || b.total - a.total; });
    }
    /* Kul ginati usi bharti ki — poori site ki nahi (v182, 23 bharti) */
    var trackPyq = exams.reduce(function (a, x) {
      return a + ((repeat.exams && repeat.exams[x]) || 0);
    }, 0);
    return { generatedFrom: trackPyq || repeat.generatedFrom, exams: exams,
      subjects: ranked(repeat.subjects), subtopics: ranked(repeat.subtopics) };
  }

  /* Largest-remainder allocation of n questions across weighted subjects */
  function allocate(weights, n, minEach) {
    var subjects = Object.keys(weights);
    var alloc = {}, used = 0;
    subjects.forEach(function (s) { alloc[s] = 0; });
    if (minEach) {
      var top = subjects.slice().sort(function (a, b) { return weights[b] - weights[a]; });
      for (var i = 0; i < top.length && used + minEach <= n; i++) { alloc[top[i]] = minEach; used += minEach; }
    }
    var rest = n - used, frac = [];
    subjects.forEach(function (s) {
      var exact = weights[s] * rest, base = Math.floor(exact);
      alloc[s] += base; used += base;
      frac.push({ s: s, f: exact - base });
    });
    frac.sort(function (a, b) { return b.f - a.f; });
    for (var j = 0; used < n && j < frac.length; j++, used++) alloc[frac[j].s]++;
    return alloc;
  }

  function pickByDifficulty(pool, count, diffMix, seedStr) {
    var byDiff = { easy: [], medium: [], hard: [] };
    pool.forEach(function (q) { (byDiff[q.difficulty] || byDiff.medium).push(q); });
    var want = {
      easy: Math.round(count * diffMix.easy),
      hard: Math.round(count * diffMix.hard)
    };
    want.medium = count - want.easy - want.hard;
    var out = [], used = {};
    ['easy', 'medium', 'hard'].forEach(function (d) {
      shuffled(byDiff[d], seedStr + ':' + d).slice(0, want[d]).forEach(function (q) {
        if (!used[q.id]) { used[q.id] = 1; out.push(q); }
      });
    });
    if (out.length < count) { // fill from whatever remains
      shuffled(pool, seedStr + ':fill').forEach(function (q) {
        if (out.length < count && !used[q.id]) { used[q.id] = 1; out.push(q); }
      });
    }
    return out.slice(0, count);
  }

  /* Level lock: basic-computer/language subjects apni bharti ke sawalon se hi
     aayenge (Constable ka computer Anudeshak jaisa advanced nahi hoga). */
  /* Level-lock vishay: sirf usi bharti ke asal paper ke prashn (exam tag se).
     Purane polp-/patp-/vdop- prefix bank me the hi nahi, isliye pool poore
     subject par gir jata tha — ab asal exam tag se bandha hai. */
  var LEVEL_LOCK = {
    police: { fundamentals: 1, law: 1 },
    patwar: { fundamentals: 1, hindi: 1, english: 1 },
    vdo: { fundamentals: 1, hindi: 1, english: 1, panchayat: 1 }
  };
  function poolFor(bank, track, subject) {
    if (isGenericTrack(track)) {
      /* Pool sirf usi bharti ke asal PYQ (+ CA, jo sab bharti ke liye hai).
         Doosri bharti/library ka prashn level mix karke nahi aayega. */
      var own = ownQids(track);
      return bank.filter(function (q) {
        if (q.subject !== subject || !usableQ(q)) return false;
        if (subject === 'current') return true;
        if (own) return !!own[q.id];
        return (q.exam || []).indexOf(track) !== -1;
      });
    }
    var locked = LEVEL_LOCK[track] && LEVEL_LOCK[track][subject];
    if (locked) {
      var own = bank.filter(function (q) {
        return q.subject === subject && usableQ(q) && (q.exam || []).indexOf(track) !== -1;
      });
      if (own.length >= 10) return own;
    }
    return bank.filter(function (q) { return q.subject === subject && usableQ(q); });
  }

  /* Diagnostic: 50 PYQ questions sampled by PYQ weightage */
  function diagnosticQuestions(bank, track, n, seedStr, seen) {
    n = n || 50;
    var weights = subjectWeights(bank, track);
    var alloc = allocate(weights, n, 1);
    if (track === 'patwar') {
      // Patwar diagnostic mein Hindi/English pakka shamil hon (revenue syllabus me nahi, lock se bahar)
      ['hindi', 'english'].forEach(function (s) {
        if (alloc[s] != null && alloc[s] < 2) {
          var need2 = 2 - alloc[s];
          var donor2 = Object.keys(alloc).sort(function (a, b) { return alloc[b] - alloc[a]; })
            .filter(function (x) { return x !== s && alloc[x] > 2; })[0];
          if (donor2) { var take2 = Math.min(need2, alloc[donor2] - 2); alloc[donor2] -= take2; alloc[s] += take2; }
        }
      });
    }
    if (track === 'police' && alloc.law != null && alloc.law < 3) {
      // Police diagnostic mein women/children law pakka shamil ho (Part B)
      var need = 3 - alloc.law;
      var donor = Object.keys(alloc).sort(function (a, b) { return alloc[b] - alloc[a]; })
        .filter(function (x) { return x !== 'law' && alloc[x] > 1; })[0];
      if (donor) { var take = Math.min(need, alloc[donor] - 1); alloc[donor] -= take; alloc.law += take; }
    }
    var out = [], usedD = {};
    Object.keys(alloc).forEach(function (s) {
      if (!alloc[s]) return;
      var pool = poolFor(bank, track, s);
      /* Pehle na dekhe prashn pehle (v168): seen pool sirf kami par */
      var fresh = seen ? pool.filter(function (q) { return !seen[q.id]; }) : pool;
      var picked = pickByDifficulty(fresh, Math.min(alloc[s], fresh.length),
        { easy: 0.4, medium: 0.45, hard: 0.15 }, seedStr + ':' + s);
      if (picked.length < alloc[s]) {
        pickByDifficulty(pool.filter(function (q) {
          return picked.indexOf(q) === -1;
        }), alloc[s] - picked.length, { easy: 0.4, medium: 0.45, hard: 0.15 }, seedStr + ':' + s + ':seen')
          .forEach(function (q) { picked.push(q); });
      }
      picked.forEach(function (q) { if (!usedD[q.id]) { usedD[q.id] = 1; out.push(q); } });
    });
    if (out.length < n) { /* kisi vishay ka pool chhota ho to usi bharti ke baaki vishayo se bharo */
      var fillPool = [];
      trackSubjects(track).forEach(function (s) {
        poolFor(bank, track, s).forEach(function (q) { if (!usedD[q.id]) fillPool.push(q); });
      });
      pickByDifficulty(fillPool, n - out.length, { easy: 0.4, medium: 0.45, hard: 0.15 }, seedStr + ':fill')
        .forEach(function (q) { if (!usedD[q.id] && out.length < n) { usedD[q.id] = 1; out.push(q); } });
    }
    return shuffled(out.slice(0, n), seedStr + ':order');
  }

  function recentAccuracy(attempts, lastN) {
    var recent = (attempts || []).slice(-(lastN || 5));
    var c = 0, w = 0;
    recent.forEach(function (a) { c += a.correct || 0; w += a.wrong || 0; });
    return (c + w) ? c / (c + w) : null;
  }
  function difficultyMix(acc) {
    if (acc == null || acc < 0.5) return { easy: 0.5, medium: 0.4, hard: 0.1 };
    if (acc < 0.7) return { easy: 0.3, medium: 0.5, hard: 0.2 };
    return { easy: 0.15, medium: 0.45, hard: 0.4 };
  }

  /* Adaptive test: weak + high-weightage subjects get more questions;
     recently seen (14 days) questions are avoided. */
  function adaptiveQuestions(bank, track, attempts, seen, n, seedStr, now) {
    n = n || 25;
    now = now || Date.now();
    var weights = subjectWeights(bank, track);
    var stats = subjectStats(attempts);
    var prio = priorityList(weights, stats);
    var pWeights = {}, tot = 0;
    prio.forEach(function (p) { pWeights[p.subject] = p.priority + 0.2; tot += pWeights[p.subject]; });
    Object.keys(pWeights).forEach(function (s) { pWeights[s] = pWeights[s] / tot; });
    var alloc = allocate(pWeights, n, 0);
    var mix = difficultyMix(recentAccuracy(attempts, 5));
    var cutoff = now - 14 * DAY;
    var out = [], used = {};
    Object.keys(alloc).forEach(function (s) {
      if (!alloc[s]) return;
      var pool = poolFor(bank, track, s).filter(function (q) {
        return !used[q.id] && !(seen && seen[q.id] && seen[q.id] > cutoff);
      });
      // shortfall (unseen pool too small) is topped up from other subjects below
      pickByDifficulty(pool, alloc[s], mix, seedStr + ':' + s).forEach(function (q) {
        if (!used[q.id]) { used[q.id] = 1; out.push(q); }
      });
    });
    if (out.length < n) { // top up from highest-priority subjects, unseen first
      for (var i = 0; i < prio.length && out.length < n; i++) {
        var pool2 = poolFor(bank, track, prio[i].subject).filter(function (q) {
          return !used[q.id] && !(seen && seen[q.id] && seen[q.id] > cutoff);
        });
        pickByDifficulty(pool2, n - out.length, mix, seedStr + ':top' + i).forEach(function (q) {
          if (!used[q.id] && out.length < n) { used[q.id] = 1; out.push(q); }
        });
      }
    }
    if (out.length < n) { // last resort: allow recently seen
      shuffled(trackSubjects(track).reduce(function (acc, s) {
        return acc.concat(poolFor(bank, track, s).filter(function (q) { return !used[q.id]; }));
      }, []), seedStr + ':relax')
        .forEach(function (q) { if (out.length < n && !used[q.id]) { used[q.id] = 1; out.push(q); } });
    }
    return shuffled(out.slice(0, n), seedStr + ':order');
  }

  /* --- Spaced revision queue --- */
  function revisionQueue() { return read(KEYS.revision, {}); }
  function saveRevision(q) { write(KEYS.revision, q); }
  function dueList(queue, today) {
    today = today || dateKey();
    return Object.keys(queue || {}).filter(function (id) {
      var item = queue[id];
      // Malformed/imported entry (no due) counts as due so it can self-heal
      // through a revision set instead of crashing or getting stuck forever.
      return item && typeof item === 'object' && (!item.due || item.due <= today);
    }).sort(function (a, b) {
      var da = queue[a].due || '', db = queue[b].due || '';
      return da < db ? -1 : (da > db ? 1 : 0);
    });
  }
  /* Apply one test result to the queue. Returns {added, advanced, graduated:[ids]}.
     Wrong anywhere (re)starts at 1 day. Correct advances one interval ONLY when
     the question is actually due — a 'revision' kind test (e.g. wrong-retry over
     the whole notebook) must not let same-day repeats climb 1->3->7->21->45 and
     graduate in one sitting; early correct practice keeps the stage as is. */
  function applyResultToQueue(queue, questions, answers, kind, today, eMarked) {
    today = today || dateKey();
    var added = 0, advanced = 0, graduated = [], seenIds = {};
    questions.forEach(function (q, i) {
      if (seenIds[q.id]) return; // duplicate id in one test: count once only
      seenIds[q.id] = 1;
      var item = queue[q.id];
      if (answers[i] === -1 || answers[i] == null) {
        /* E chihnit = "yeh mujhe nahi aata" ka spasht sanket — revision queue me
           jayega (kal due). Pehle se queue me hai to stage nahi bigdega, sirf
           due kal se aage nahi jayegi. Bilkul khaali (bina E) queue me nahi —
           uspar OMR katauti ki chetaavni hi kaafi hai. */
        if (eMarked && eMarked[i]) {
          var tomorrow = addDays(today, INTERVALS[0]);
          if (!item) {
            queue[q.id] = { stage: 0, due: tomorrow, lapses: 0, added: today, via: 'E' };
            added++;
          } else if (!item.due || item.due > tomorrow) {
            item.due = tomorrow;
            if (!item.via) item.via = 'E';
          }
        }
        return;
      }
      if (answers[i] !== q.answer) {
        if (!item) added++;
        queue[q.id] = { stage: 0, due: addDays(today, INTERVALS[0]), lapses: (item ? item.lapses || 0 : 0) + 1, added: item ? item.added : today };
      } else if (item && (!item.due || item.due <= today)) {
        var next = (item.stage || 0) + 1;
        if (next >= INTERVALS.length) { delete queue[q.id]; graduated.push(q.id); }
        else { queue[q.id] = { stage: next, due: addDays(today, INTERVALS[next]), lapses: item.lapses || 0, added: item.added }; advanced++; }
      }
    });
    return { added: added, advanced: advanced, graduated: graduated };
  }

  /* --- Exam Readiness Score (transparent formula) ---
     Kul = Coverage*25% + Accuracy*35% + Mock*20% + PYQ*10% + Revision*10%.
     Har hissa 0-100 hai, uske "points" (score*weight/100) jodkar kul banta
     hai — coach page par har hisse ke points aur formula khula dikhta hai.
     Patla attempt (1-2 jawab) kahin nahi ginata:
       vishay "shuru" = >=5 jawab, "pakka" = >=10 jawab + haal ki
       sateekta >=70%; mock/PYQ tabhi jab >=20% prashnon ke jawab diye hon
       (aur kam-se-kam 5). Option E sateekta ke denominator se bahar hai,
       khaali andar. Purana data 60-din half-life se halka padta hai. */
  function isMeaningfulAttempt(a) {
    var answered = (a.correct || 0) + (a.wrong || 0);
    var totalQ = answered + (a.skipped || 0);
    return answered >= 5 && (!totalQ || answered >= Math.ceil(totalQ * 0.2));
  }
  function readiness(bank, track, attempts, revision, revisionDoneCount) {
    var weights = subjectWeights(bank, track);
    var stats = subjectStats(attempts);
    var attemptedW = 0, masteredW = 0, accSum = 0, startedCount = 0, subjectCount = 0;
    Object.keys(weights).forEach(function (s) {
      subjectCount++;
      var d = stats[s];
      if (d && d.attempted >= 5) {
        startedCount++;
        attemptedW += weights[s];
        accSum += weights[s] * d.recentPct;
        if (d.recentPct >= 0.7 && d.attempted >= 10) masteredW += weights[s];
      }
    });
    /* Coverage = shuru vishayon ka PYQ-bhaar*70 + pakke vishayon ka bhaar*30 */
    var coverage = Math.round((attemptedW * 70 + masteredW * 30) * 10) / 10;
    /* Accuracy = pure syllabus par PYQ-bhaar wali haal ki sateekta;
       bina shuru vishay 0 gina jata hai (chhupa shrink factor nahi). */
    var weightedAcc = Math.round(accSum * 1000) / 10;

    function avgPercent(list) {
      if (!list.length) return null;
      return list.reduce(function (a, x) {
        return a + Math.max(0, Math.min(100, x.percent || 0));
      }, 0) / list.length;
    }
    var testsById = {};
    (root.TESTS || []).concat(root.GK_HUB_TESTS || []).forEach(function (t) { testsById[t.id] = t; });
    /* GK mock attempt id se bhi pehchano jab GK data load na ho */
    (attempts || []).forEach(function (a) {
      if (a.testId && a.testId.indexOf('gk-') === 0 && !testsById[a.testId]) {
        testsById[a.testId] = { id: a.testId, type: 'mock', exam: 'gk' };
      }
    });
    var realAttempts = (attempts || []).filter(function (a) { return !isBlankAttempt(a); });
    function ofType(type) {
      var all = realAttempts.filter(function (a) {
        var t = testsById[a.testId];
        return t && t.type === type && !(type === 'mock' && t.subject === 'current');
      });
      var solid = all.filter(isMeaningfulAttempt);
      return { solid: solid, thin: all.length - solid.length };
    }
    var mockInfo = ofType('mock'), mocks = mockInfo.solid;
    var mockScore = 0, mockNote = 'अभी कोई full mock नहीं दिया — यह हिस्सा 0 है';
    if (mocks.length) {
      var last3 = mocks.slice(-3);
      mockScore = avgPercent(last3);
      var trend = 0;
      if (mocks.length >= 4) {
        var prev = mocks.slice(-6, -3);
        trend = Math.max(-5, Math.min(5, (avgPercent(last3) - avgPercent(prev)) / 4));
        mockScore += trend;
      }
      mockScore = Math.max(0, Math.min(100, Math.round(mockScore * 10) / 10));
      mockNote = 'पिछले ' + Math.min(3, mocks.length) + ' mock के % का औसत' +
        (mocks.length >= 4 ? ' + trend (' + (trend >= 0 ? '+' : '') + (Math.round(trend * 10) / 10) + ', अधिकतम ±5)' : '');
    }
    if (mockInfo.thin) mockNote += '। ' + mockInfo.thin + ' mock में 20% से कम जवाब थे — वे नहीं गिने गए';
    var pyqInfo = ofType('pyq'), pyqs = pyqInfo.solid;
    var pyqScore = pyqs.length ? Math.max(0, Math.min(100, Math.round(avgPercent(pyqs) * 10) / 10)) : 0;
    var pyqNote = pyqs.length ? pyqs.length + ' PYQ पेपर के % का औसत' : 'अभी कोई PYQ पेपर नहीं दिया — यह हिस्सा 0 है';
    if (pyqInfo.thin) pyqNote += '। ' + pyqInfo.thin + ' PYQ प्रयास में 20% से कम जवाब थे — वे नहीं गिने गए';

    var today = dateKey();
    var dueNow = dueList(revision || {}, today).length;
    var done = revisionDoneCount || 0;
    /* Revision bina 100 nahi: ek bhi prashn graduate (pura) na hua ho to
       due khaali hone par bhi adhiktam 50 — 100 sirf asal revision se. */
    var revisionScore, revisionNote;
    if (done === 0 && dueNow === 0) {
      revisionScore = realAttempts.length ? 50 : 0;
      revisionNote = realAttempts.length
        ? 'अभी कोई रिवीजन पूरा (graduate) नहीं हुआ — इसलिए 100 नहीं, अधिकतम 50। गलती/E वाले प्रश्न रिवीजन में पक्के करें।'
        : 'अभी रिवीजन शुरू नहीं हुआ — यह हिस्सा 0 है';
    } else {
      revisionScore = Math.round(100 * done / (done + dueNow));
      revisionNote = 'पक्के हुए ' + done + ' / (पक्के ' + done + ' + बाकी ' + dueNow + ') प्रश्न';
    }

    var parts = [
      { key: 'coverage', label: 'syllabus कवरेज', weight: 25, score: coverage,
        note: 'शुरू विषयों का PYQ भार ' + Math.round(attemptedW * 100) + '% × 70 + पक्के विषयों का भार ' +
          Math.round(masteredW * 100) + '% × 30 (' + startedCount + '/' + subjectCount +
          ' विषय शुरू; शुरू = कम-से-कम 5 जवाब, पक्का = 10+ जवाब और हाल की सटीकता 70%+)' },
      { key: 'accuracy', label: 'विषय सटीकता (PYQ भार सहित)', weight: 35, score: weightedAcc,
        note: 'हर विषय की हाल की सटीकता × उसका PYQ भार, सब जोड़कर। बिना शुरू विषय 0 गिना है। ' +
          'विकल्प E सटीकता से बाहर है (सज़ा नहीं), खाली अंदर है। 60 दिन पुराना data आधा गिना जाता है' },
      { key: 'mock', label: 'full mock प्रदर्शन', weight: 20, score: mockScore, note: mockNote },
      { key: 'pyq', label: 'PYQ पेपर स्कोर', weight: 10, score: pyqScore, note: pyqNote },
      { key: 'revision', label: 'रिवीजन पूर्णता', weight: 10, score: revisionScore, note: revisionNote }
    ];
    parts.forEach(function (p) { p.points = Math.round(p.score * p.weight) / 100; });
    var total = Math.round(parts.reduce(function (a, p) { return a + p.points; }, 0));
    var level = total < 25 ? 'शुरुआत' : total < 50 ? 'तैयारी' : total < 75 ? 'मज़बूत' : 'Selection Zone';
    return { total: total, level: level, parts: parts,
      attemptedShare: Math.round(attemptedW * 100), masteredShare: Math.round(masteredW * 100),
      formula: 'कुल = कवरेज×25% + सटीकता×35% + mock×20% + PYQ×10% + रिवीजन×10% — ' +
        'हर हिस्से के अंक (points) जोड़कर ही कुल बना है, कोई छिपा factor नहीं।' };
  }

  /* --- 180-day plan --- */
  var PHASES = [
    { from: 1, to: 45, name: 'Foundation (नींव)', goal: 'सभी भारी विषयों के notes + topic test, रोज़ Adaptive test' },
    { from: 46, to: 105, name: 'Coverage (पूरा syllabus)', goal: 'बचे हुए विषय पूरे, कमज़ोर विषयों पर दोहरा काम, साप्ताहिक mock' },
    { from: 106, to: 150, name: 'PYQ + Mock (पेपर अभ्यास)', goal: 'सारे PYQ पेपर समय के साथ, हफ़्ते में 2 full mock, गलती विश्लेषण' },
    { from: 151, to: 180, name: 'Final Revision (अंतिम दोहराव)', goal: 'सिर्फ़ रिवीजन, one-liner, mock और टाइपिंग — नया कुछ नहीं' }
  ];
  function phaseForDay(day) {
    for (var i = 0; i < PHASES.length; i++) if (day <= PHASES[i].to) return PHASES[i];
    return PHASES[PHASES.length - 1];
  }
  function planDay(profile, today) {
    if (!profile || !profile.startDate) return 1;
    var d = daysBetween(profile.startDate, today || dateKey()) + 1;
    return Math.max(1, Math.min(180, d));
  }

  /* Daily mission generation (pure; UI adds links + completion checks) */
  function generateMission(opts) {
    // opts: {profile, weights, stats, dueCount, today}
    var profile = opts.profile || { track: 'both', hours: 4, startDate: opts.today };
    var day = planDay(profile, opts.today);
    var phase = phaseForDay(day);
    var prio = priorityList(opts.weights, opts.stats);
    // Rotate study blocks a little by day so same two subjects don't repeat daily
    var pool = prio.slice(0, 8);
    var s1 = pool[day % Math.min(4, pool.length)] || prio[0];
    var rest = pool.filter(function (p) { return p.subject !== s1.subject; });
    var s2 = rest[(day + 1) % Math.min(4, rest.length)] || prio[1];
    var adaptiveN = profile.hours >= 6 ? 50 : 25;
    var items = [
      { id: 'roz20', kind: 'roz20', title: 'रोज़ 20 तथ्य', detail: '5 मिनट', reason: 'रोज़ के तथ्य ही गलती वापसी की नींव हैं' },
      { id: 'study1', kind: 'study', subject: s1.subject, title: 'पढ़ाई ब्लॉक 1', detail: s1.subject, reason: reasonFor(s1) },
      { id: 'study2', kind: 'study', subject: s2.subject, title: 'पढ़ाई ब्लॉक 2', detail: s2.subject, reason: reasonFor(s2) },
      { id: 'adaptive', kind: 'adaptive', title: 'Personal Adaptive test', detail: adaptiveN + ' प्रश्न', n: adaptiveN, reason: 'आपके कमज़ोर + भारी विषयों से बना test' }
    ];
    if (opts.dueCount > 0) {
      items.push({ id: 'revision', kind: 'revision', title: 'रिवीजन सेट', detail: Math.min(opts.dueCount, 50) + ' प्रश्न due हैं', reason: 'गलत हुए प्रश्न सही समय पर दोहराने से याद पक्की होती है' });
    }
    if (profile.track === 'suchna' || profile.track === 'both' || profile.track === 'ldc') {
      items.push({ id: 'typing', kind: 'typing', title: 'टाइपिंग अभ्यास', detail: 'हिंदी + English, लक्ष्य 20 WPM', reason: 'सूचना सहायक में टाइपिंग qualifying है — रोज़ अभ्यास ज़रूरी' });
    }
    if (day % 30 === 0) items.push({ id: 'monthlymock', kind: 'mock', title: 'मासिक full mock', detail: 'पूरा पेपर, असली समय में', reason: 'हर 30 दिन में असली परीक्षा जैसा mock' });
    else if (day % 7 === 0) items.push({ id: 'weeklymock', kind: 'mock', title: 'साप्ताहिक mock', detail: 'एक full mock test', reason: 'हफ़्ते की तैयारी की जाँच' });
    return { date: opts.today, day: day, phase: phase, items: items, focus: prio.slice(0, 7) };
  }
  function reasonFor(p) {
    if (!p.covered) return 'अभी शुरू नहीं हुआ, PYQ भार ' + Math.round(p.weight * 100) + '%';
    return 'PYQ भार ' + Math.round(p.weight * 100) + '%, आपकी सटीकता ' + p.scorePct + '%';
  }



  /* --- Ek mission (unified) ---
     Canonical mission = generateMission ke items, state ssca_mission_v1
     {date, done:{itemId:bool}, core:{roz20,test,notebook}}.
     Purane do system (ssca_daily_mission_v1 ke 3 task, ssca_hour_plan_v1
     ke 3 step) delete nahi hote — wohi 3 mukhya kadam hain, isliye
     mergeMissionStates() teeno ko OR-merge karke wapas teeno me likhta
     hai. Har jagah ginati missionSummary() se: denominator hamesha
     aaj ke items ki kul sankhya, done-map ki lambai kabhi nahi. */
  function missionItemDone(item, ctx) {
    ctx = ctx || {};
    var core = ctx.core || {};
    /* Manual tick nahi: pura hona sirf asal kaam (attempt/typing/roz20)
       se banta hai. Purana done-map data surakshit rehta hai, par tick
       ka sach nahi banta. */
    if (item.kind === 'roz20') return !!(core.roz20 || ctx.roz20Done);
    if (item.kind === 'revision') return !!core.notebook;
    var attempts = ctx.attempts || [], today = ctx.today || dateKey();
    function attemptedToday(pred) {
      return attempts.some(function (a) { return dateKey(a.at) === today && pred(a); });
    }
    if (item.kind === 'adaptive') return attemptedToday(function (a) { return a.testId === 'coach-adaptive'; });
    if (item.kind === 'typing') return (ctx.typing || []).some(function (t) { return dateKey(t.at) === today; });
    if (item.kind === 'mock') return attemptedToday(function (a) {
      /* GK Special mock bhi full mock hai (coach page par GK data load na
         ho to id se pehchano); CA Mixed Mock full mock NAHI hai (v168 P1). */
      if (a.testId && a.testId.indexOf('gk-') === 0) return true;
      if (a.testId && a.testId.indexOf('ca-mixed-') === 0) return false;
      var all = (ctx.tests || root.TESTS || []).concat(root.GK_HUB_TESTS || []);
      var t = all.filter(function (x) { return x.id === a.testId; })[0];
      return t && t.type === 'mock' && t.subject !== 'current';
    });
    if (item.kind === 'study') return attemptedToday(function (a) {
      return a.bySubject && a.bySubject[item.subject] && a.bySubject[item.subject].total >= 10;
    });
    return false;
  }
  function missionSummary(items, ctx) {
    items = items || [];
    var doneIds = items.filter(function (it) { return missionItemDone(it, ctx); })
      .map(function (it) { return it.id; });
    return { done: doneIds.length, total: items.length, doneIds: doneIds };
  }
  function mergeMissionStates(today) {
    today = today || dateKey();
    var state = read(KEYS.mission, {});
    if (!state || state.date !== today) state = { date: today, done: {}, core: {} };
    state.done = state.done || {}; state.core = state.core || {};
    var daily = read('ssca_daily_mission_v1', {});
    if (!daily || daily.date !== today) daily = { date: today, tasks: {} };
    daily.tasks = daily.tasks || {};
    var hour = read('ssca_hour_plan_v1', {});
    if (!hour || hour.date !== today) hour = { date: today, step: 0 };
    /* Automatic: purane manual tick (daily/hour) sach nahi bante — core
       sirf asal attempt/roz20 kaam se banta hai. Legacy keys neeche
       mirror hoti rehti hain, data delete nahi hota. */
    var rozMap = read('ssca_roz20_v1', {});
    var rozTodayN = Object.keys(rozMap || {}).filter(function (id) { return rozMap[id] === today; }).length;
    if (rozTodayN >= 20) { state.core.roz20 = true; state.done.roz20 = true; }
    /* Aaj ka koi bhi test = core test kadam pura */
    var attempts = root.Store && root.Store.attempts ? root.Store.attempts() : read('ssca_attempts_v1', []);
    if ((attempts || []).some(function (a) { return dateKey(a.at) === today; })) state.core.test = true;
    if ((attempts || []).some(function (a) {
      return dateKey(a.at) === today &&
        ['coach-revision', 'coach-galti-wapsi', 'wrong-retry'].indexOf(a.testId) !== -1;
    })) { state.core.notebook = true; state.done.revision = true; }
    if (state.core.roz20) state.done.roz20 = true;
    if (state.core.notebook) state.done.revision = true;
    /* Canonical -> legacy mirror (purani keys zinda, backup me bhi) */
    daily.tasks.roz20 = !!state.core.roz20;
    daily.tasks.test = !!state.core.test;
    daily.tasks.notebook = !!state.core.notebook;
    hour.step = state.core.roz20
      ? (state.core.test ? (state.core.notebook ? 3 : 2) : 1)
      : Math.min(hour.step || 0, 0);
    write(KEYS.mission, state);
    write('ssca_daily_mission_v1', daily);
    write('ssca_hour_plan_v1', hour);
    return { state: state, daily: daily, hour: hour };
  }
  function setMissionDone(id, checked, today) {
    /* Manual tick band (v168 P1, automatic-management niyam): mission
       sirf asal kaam (attempt/roz20 ginati/typing) se pura hoga. Ye
       function purane caller ke liye hai — tick lagata nahi, sirf
       asal sthiti merge karke lautata hai. Data delete nahi hota. */
    today = today || dateKey();
    var merged = mergeMissionStates(today), state = merged.state;
    if (!checked && (id === 'adaptive' || id === 'weeklymock' || id === 'monthlymock')) {
      /* core.test aaj ke asal attempt se phir tick ho sakta hai — woh sach hai */
    }
    write(KEYS.mission, state);
    /* Legacy mirror dobara, taaki uncheck wapas zinda na ho */
    var daily = merged.daily, hour = merged.hour;
    daily.tasks.roz20 = !!state.core.roz20;
    daily.tasks.test = !!state.core.test;
    daily.tasks.notebook = !!state.core.notebook;
    hour.step = state.core.roz20
      ? (state.core.test ? (state.core.notebook ? 3 : 2) : 1) : 0;
    write('ssca_daily_mission_v1', daily);
    write('ssca_hour_plan_v1', hour);
    return state;
  }
  /* Aaj ka canonical mission + summary, har page ke liye ek hi hisaab.
     opts wahi jo generateMission ko chahiye; na mile to profile/attempts
     storage se. */
  function missionToday(opts) {
    opts = opts || {};
    var today = opts.today || dateKey();
    var profile = opts.profile || read(KEYS.profile, null);
    var track = (profile && profile.track) || opts.track || 'both';
    if (!profile) profile = { track: track, hours: 4, startDate: today };
    var attempts = opts.attempts || (root.Store && root.Store.attempts
      ? root.Store.attempts() : read('ssca_attempts_v1', []));
    var weights = opts.weights || subjectWeights(root.BANK || [], track);
    var stats = opts.stats || subjectStats(attempts);
    var due = opts.dueCount != null ? opts.dueCount : dueList(revisionQueue(), today).length;
    var mission = generateMission({ profile: profile, weights: weights, stats: stats, dueCount: due, today: today });
    var merged = mergeMissionStates(today);
    var roz = read('ssca_roz20_v1', {});
    var rozToday = Object.keys(roz || {}).filter(function (id) { return roz[id] === today; }).length;
    var ctx = { done: merged.state.done, core: merged.state.core, attempts: attempts,
      typing: read(KEYS.typing, []), today: today, roz20Done: rozToday >= 20 };
    var summary = missionSummary(mission.items, ctx);
    return { mission: mission, items: mission.items, summary: summary,
      done: summary.done, total: summary.total, state: merged.state,
      daily: merged.daily, hour: merged.hour, ctx: ctx, today: today };
  }

  /* --- Smart Negative Marking Analyzer (pure) ---
     Asal score se mel khaata hisaab: galat ki katauti + bilkul khaali (bina E)
     ki OMR katauti (prashn ke ank ka 1/3) dono shamil. opts: {eMarked:[bool],
     omrMode:bool}. Bina opts ke purana vyavhaar (blank penalty 0). */
  function negativeAnalysis(questions, answers, perQ, negative, opts) {
    opts = opts || {};
    var neg = negative || 0;
    var blankPerQ = opts.omrMode ? perQ / 3 : 0;
    var correct = 0, wrong = 0, skipped = 0, eCount = 0, blank = 0, bySubject = {};
    var r2 = function (x) { return Math.round(x * 100) / 100; };
    (questions || []).forEach(function (q, i) {
      var s = bySubject[q.subject] || (bySubject[q.subject] =
        { total: 0, correct: 0, wrong: 0, skipped: 0, eMarked: 0, blank: 0, loss: 0, blankLoss: 0 });
      s.total++;
      if (answers[i] === -1 || answers[i] == null) {
        skipped++; s.skipped++;
        if (opts.omrMode && opts.eMarked && opts.eMarked[i]) { eCount++; s.eMarked++; }
        else if (opts.omrMode) {
          blank++; s.blank++;
          s.blankLoss = r2(s.blankLoss + blankPerQ);
          s.loss = r2(s.loss + blankPerQ);
        }
      }
      else if (answers[i] === q.answer) { correct++; s.correct++; }
      else { wrong++; s.wrong++; s.loss = r2(s.loss + neg); }
    });
    Object.keys(bySubject).forEach(function (k) { /* har kadam r2 karne se 0.01 ka antar aata tha */
      var d = bySubject[k];
      d.blankLoss = r2(d.blank * blankPerQ);
      d.loss = r2(d.wrong * neg + d.blank * blankPerQ);
    });
    var blankPenalty = r2(blank * blankPerQ);
    var wrongLoss = r2(wrong * neg);
    var score = r2(correct * perQ - wrongLoss - blankPenalty);
    /* Galat ki jagah E bharte to: wrong katauti bachta, blank katauti waisa hi */
    var scoreIfSkippedWrong = r2(correct * perQ - blankPenalty);
    /* Khaali ki jagah E bharte to: blank katauti bachta */
    var scoreIfE = r2(score + blankPenalty);
    var attempted = correct + wrong;
    /* Kitna pakka ho tab prayas faydemand: p*perQ > (1-p)*neg */
    var breakevenPct = neg > 0 ? Math.round(neg / (perQ + neg) * 1000) / 10 : 0;
    return {
      correct: correct, wrong: wrong, skipped: skipped, attempted: attempted,
      eMarked: eCount, blank: blank, blankPerQ: r2(blankPerQ),
      blankPenalty: blankPenalty, wrongLoss: wrongLoss,
      totalLoss: r2(wrongLoss + blankPenalty),
      score: score, marksLost: wrongLoss,
      scoreIfSkippedWrong: scoreIfSkippedWrong,
      gainIfSkipped: r2(scoreIfSkippedWrong - score),
      scoreIfE: scoreIfE, gainIfE: blankPenalty,
      breakevenPct: breakevenPct,
      /* Andha tukka (4 vikalp) ka ausat: sahi 1/4, galat 3/4 */
      blindGuessEV: r2(0.25 * perQ - 0.75 * neg),
      accuracy: attempted ? Math.round(correct / attempted * 1000) / 10 : 0,
      wrongShareOfAttempted: attempted ? Math.round(wrong / attempted * 1000) / 10 : 0,
      tukkaVerdict: !(neg > 0) ? 'no-negative'
        : wrong === 0 ? 'clean'
        : (correct / Math.max(1, attempted)) >= 0.65 ? 'controlled' : 'costly',
      bySubject: bySubject
    };
  }

  /* --- Kamzor upvishay (subtopic) drill: galti + E/queue + chhode prashnon se ---
     attempts me sirf subject data hai, isliye upvishay asal galtiyon se niklega:
     wrong notebook (wazan 3), revision queue/E (2), chhode hue (1). */
  function weakSubtopics(bankById, wrongIds, skippedIds, queue, limit, ownSet) {
    var groups = {};
    function add(id, w, kind) {
      var q = bankById && bankById[id];
      if (!q || !q.subtopic) return;
      /* Bharti-lock (v183): is bharti ke asal PYQ se bani galti hi ginegi.
         Purani/dusri bharti ki pragati mitegi nahi, sirf is soochi se bahar
         rahegi. ownSet na diya ho to purana vyavhaar (jaanch ke liye). */
      if (ownSet && !ownSet[id]) return;
      var key = q.subject + '|' + q.subtopic;
      var g = groups[key] || (groups[key] =
        { subject: q.subject, subtopic: q.subtopic, score: 0, wrong: 0, queued: 0, skipped: 0, ids: {} });
      if (g.ids[id]) { // ek prashn, do jagah: halka extra wazan, ginati dono me
        g.score += Math.min(w, 1);
        if (kind === 'wrong') g.wrong++; else if (kind === 'queue') g.queued++; else g.skipped++;
        return;
      }
      g.ids[id] = 1;
      g.score += w;
      if (kind === 'wrong') g.wrong++;
      else if (kind === 'queue') g.queued++;
      else g.skipped++;
    }
    (wrongIds || []).forEach(function (id) { add(id, 3, 'wrong'); });
    Object.keys(queue || {}).forEach(function (id) { add(id, 2, 'queue'); });
    (skippedIds || []).forEach(function (id) { add(id, 1, 'skipped'); });
    return Object.keys(groups).map(function (k) {
      var g = groups[k];
      return { subject: g.subject, subtopic: g.subtopic, score: g.score,
        wrong: g.wrong, queued: g.queued, skipped: g.skipped,
        count: Object.keys(g.ids).length };
    }).sort(function (a, b) { return b.score - a.score || b.count - a.count; })
      .slice(0, limit || 8);
  }
  /* Upvishay drill: usi subtopic ke PYQ prashn, unseen pehle,
     difficulty formula (lagbhag 25/35/40), pool chhota ho to usi subject se bharo. */
  function subtopicDrillQuestions(bank, subject, subtopic, n, seen, seedStr, ownSet) {
    n = n || 20;
    /* Bharti-lock (v183): ownSet ho to sirf usi bharti ke asal PYQ;
       upvishay pool chhota ho to bharai bhi usi bharti ke usi vishay se,
       dusri bharti/CA/AI se kabhi nahi. Pool phir bhi chhota rahe to
       drill imaandari se chhoti banti hai. */
    function inLock(q) {
      return usableQ(q) && q.source !== 'practice' &&
        String(q.id).indexOf('ca-') !== 0 && (!ownSet || ownSet[q.id]);
    }
    var pool = (bank || []).filter(function (q) {
      return inLock(q) && q.subject === subject && q.subtopic === subtopic;
    });
    if (pool.length < n) {
      var extra = (bank || []).filter(function (q) {
        return inLock(q) && q.subject === subject && q.subtopic !== subtopic;
      });
      pool = pool.concat(extra);
    }
    var unseen = pool.filter(function (q) { return !(seen && seen[q.id]); });
    var seenPool = pool.filter(function (q) { return seen && seen[q.id]; });
    var out = [], used = {};
    function take(list, count, seed) {
      pickByDifficulty(list, count, { easy: 0.25, medium: 0.35, hard: 0.40 }, seed)
        .forEach(function (q) { if (!used[q.id] && out.length < n) { used[q.id] = 1; out.push(q); } });
    }
    take(unseen, Math.min(n, unseen.length), (seedStr || subtopic) + ':unseen');
    if (out.length < n) take(seenPool, n - out.length, (seedStr || subtopic) + ':seen');
    return shuffled(out, (seedStr || subtopic) + ':order');
  }

  /* --- PYQ Concept Drill: 5 aur asal PYQ same concept par (pure) --- */
  function bridgeQuestions(bank, pyq, n, seedStr) {
    n = n || 5;
    var practice = (bank || []).filter(function (q) { return usableQ(q) && q.id !== pyq.id; });
    var tiers = [
      practice.filter(function (q) { return q.subject === pyq.subject && q.subtopic && pyq.subtopic && q.subtopic === pyq.subtopic; }),
      practice.filter(function (q) { return q.subject === pyq.subject && q.topic && pyq.topic && q.topic === pyq.topic; }),
      practice.filter(function (q) { return q.subject === pyq.subject; }),
      practice
    ];
    var out = [], used = {};
    var diffRank = { hard: 0, medium: 1, easy: 2 };
    tiers.forEach(function (tier) {
      if (out.length >= n) return;
      var sorted = shuffled(tier, (seedStr || pyq.id) + ':bridge')
        .sort(function (a, b) { return (diffRank[a.difficulty] == null ? 1 : diffRank[a.difficulty]) - (diffRank[b.difficulty] == null ? 1 : diffRank[b.difficulty]); });
      sorted.forEach(function (q) {
        if (out.length < n && !used[q.id]) { used[q.id] = 1; out.push(q); }
      });
    });
    return out;
  }

  /* --- 15-min Daily Rapid Revision Sprint: 20 hard Qs, date-seeded (pure) ---
     Weak ranking uses attempts BEFORE today so the same day always gives the
     same sprint. Revision-due questions come first (max 8). */
  function sprintQuestions(bank, track, attempts, queue, today, n, seen) {
    n = n || 20; today = today || dateKey();
    var byId = {};
    (bank || []).forEach(function (q) { byId[q.id] = q; });
    var out = [], used = {};
    dueList(queue || {}, today).slice(0, 8).forEach(function (id) {
      if (byId[id] && !used[id]) { used[id] = 1; out.push(byId[id]); }
    });
    var past = (attempts || []).filter(function (a) { return dateKey(a.at) < today; });
    var weights = subjectWeights(bank, track || 'both');
    var prio = priorityList(weights, subjectStats(past));
    var seed = 'sprint:' + today + ':' + (track || 'both');
    var subjects = prio.map(function (p) { return p.subject; });
    var guard = 0;
    while (out.length < n && guard++ < 40) {
      var progressed = false;
      for (var i = 0; i < subjects.length && out.length < n; i++) {
        var s = subjects[i];
        var pool = poolFor(bank || [], track || 'both', s).filter(function (q) {
          return !used[q.id] && q.difficulty === 'hard' && !(seen && seen[q.id]);
        });
        if (!pool.length) pool = poolFor(bank || [], track || 'both', s).filter(function (q) {
          return !used[q.id] && q.difficulty === 'hard';
        });
        if (!pool.length) pool = poolFor(bank || [], track || 'both', s).filter(function (q) {
          return !used[q.id] && q.difficulty !== 'easy';
        });
        if (!pool.length) continue;
        var pick = shuffled(pool, seed + ':' + s + ':' + guard)[0];
        used[pick.id] = 1; out.push(pick); progressed = true;
      }
      if (!progressed) break;
    }
    if (out.length < n) {
      shuffled((bank || []).filter(function (q) { return usableQ(q) && !used[q.id]; }), seed + ':fill')
        .forEach(function (q) { if (out.length < n) { used[q.id] = 1; out.push(q); } });
    }
    return shuffled(out, seed + ':order');
  }


  /* --- Ek galti khata (unified view, pure) ---
     Teen purane khate ek hi sach me jude hain, koi key delete nahi hoti:
       ssca_wrong_v1   (galat hue prashn)
       ssca_revision_v1 (spaced-revision queue, E samet)
       ssca_galti_v1   (4-kism khata, khula = backlog)
     Khula backlog = teeno ka union. Sirf chhode (bina E) prashn alag
     ginati me hain, notebook me dikhte hain par backlog nahi badhate.
     E-only prashn (wrong me nahi, queue/khate me hai) backlog me hai. */
  function unifiedGalti(input) {
    input = input || {};
    var today = input.today || dateKey();
    var wrong = (input.wrongIds || []).filter(Boolean);
    var skipped = (input.skippedIds || []).filter(Boolean);
    var queue = (input.queue && typeof input.queue === 'object') ? input.queue : {};
    var galti = (input.galti && typeof input.galti === 'object') ? input.galti : {};
    var wrongSet = {}, skipSet = {}, queueSet = {}, kindOpenSet = {}, kindClosedSet = {};
    wrong.forEach(function (id) { wrongSet[id] = 1; });
    skipped.forEach(function (id) { skipSet[id] = 1; });
    Object.keys(queue).forEach(function (id) { if (queue[id]) queueSet[id] = 1; });
    Object.keys(galti).forEach(function (id) {
      if (!galti[id]) return;
      if (galti[id].closed) kindClosedSet[id] = 1; else kindOpenSet[id] = 1;
    });
    var dueIds = dueList(queue, today);
    var openSet = {}, openIds = [];
    function pushOpen(id) { if (!openSet[id]) { openSet[id] = 1; openIds.push(id); } }
    dueIds.forEach(pushOpen);                       // due pehle — retry ka kram
    wrong.forEach(pushOpen);
    Object.keys(queueSet).forEach(pushOpen);
    Object.keys(kindOpenSet).forEach(pushOpen);
    var eIds = openIds.filter(function (id) {
      return !wrongSet[id] && (queueSet[id] || kindOpenSet[id]);
    });
    var skippedOnlyIds = skipped.filter(function (id) { return !openSet[id]; });
    var byKind = {}, marked = 0;
    openIds.forEach(function (id) {
      var k = galti[id] && galti[id].kind;
      if (k) { byKind[k] = (byKind[k] || 0) + 1; marked++; }
    });
    var closedIds = Object.keys(kindClosedSet).filter(function (id) { return !openSet[id]; });
    return {
      openIds: openIds, open: openIds.length,
      wrongIds: Object.keys(wrongSet), wrong: Object.keys(wrongSet).length,
      skippedIds: Object.keys(skipSet), skipped: Object.keys(skipSet).length,
      skippedOnlyIds: skippedOnlyIds, skippedOnly: skippedOnlyIds.length,
      queuedIds: Object.keys(queueSet), queued: Object.keys(queueSet).length,
      dueIds: dueIds, due: dueIds.length,
      eIds: eIds, eOnly: eIds.length,
      kindOpenIds: Object.keys(kindOpenSet), kindOpen: Object.keys(kindOpenSet).length,
      closedIds: closedIds, closed: closedIds.length,
      byKind: byKind, unmarked: openIds.length - marked,
      notebookIds: openIds.concat(skippedOnlyIds)
    };
  }
  /* Browser: teeno khate padhkar ek ginati. Store na ho to seedha key se. */
  function galtiState(today) {
    var wrong = root.Store && root.Store.wrongIds ? root.Store.wrongIds() : read('ssca_wrong_v1', []);
    var skipped = root.Store && root.Store.skippedIds ? root.Store.skippedIds() : read('ssca_skipped_v1', []);
    return unifiedGalti({
      wrongIds: Array.isArray(wrong) ? wrong : [],
      skippedIds: Array.isArray(skipped) ? skipped : [],
      queue: revisionQueue(), galti: read('ssca_galti_v1', {}), today: today
    });
  }

  /* --- Auto Error Notebook aggregation (pure) --- */
  function errorNotebook(wrongIds, skippedIds, queue, bankById, today, galti) {
    today = today || dateKey();
    var uni = unifiedGalti({ wrongIds: wrongIds, skippedIds: skippedIds,
      queue: queue, galti: galti || {}, today: today });
    var wrongSet = {}, skipOnlySet = {};
    uni.wrongIds.forEach(function (id) { wrongSet[id] = 1; });
    uni.skippedOnlyIds.forEach(function (id) { skipOnlySet[id] = 1; });
    var entries = [];
    uni.notebookIds.forEach(function (id) {
      if (!bankById[id]) return; // bank chunk load hone par hi dikhega
      var item = (queue || {})[id];
      var g = (galti || {})[id];
      entries.push({
        q: bankById[id],
        kind: wrongSet[id] ? 'wrong' : (skipOnlySet[id] ? 'skipped' : 'e'),
        stage: item ? (item.stage || 0) : null,
        stages: GALTI_LOOP.stages,
        due: item ? item.due : null,
        dueToday: !!(item && (!item.due || item.due <= today)),
        lapses: item ? (item.lapses || 0) : (g ? g.lapses || 0 : 0),
        galtiKind: g && !g.closed ? (g.kind || '') : '',
        streak: g && !g.closed ? (g.streak || 0) : 0
      });
    });
    var bySubject = {};
    entries.forEach(function (e) { bySubject[e.q.subject] = (bySubject[e.q.subject] || 0) + 1; });
    return { entries: entries, bySubject: bySubject, unified: uni,
      /* Ek hi ginati: homepage galtiState().open == notebook openCount.
         Entries bank-load par nirbhar hain, ginati nahi. */
      openCount: uni.open,
      wrongCount: entries.filter(function (e) { return e.kind === 'wrong'; }).length,
      skippedCount: entries.filter(function (e) { return e.kind === 'skipped'; }).length,
      eCount: entries.filter(function (e) { return e.kind === 'e'; }).length,
      dueCount: entries.filter(function (e) { return e.dueToday; }).length };
  }

  /* Ek streak paribhasha har jagah: jis din kam se kam 1 prashn ka
     jawab/E diya; aaj na hua ho to kal se ginna (din abhi baaki hai). */
  function streak(attempts, today) {
    var days = {};
    (attempts || []).forEach(function (a) {
      if (a && a.at && ((a.correct || 0) + (a.wrong || 0) + (a.e || 0)) > 0) days[dateKey(a.at)] = 1;
    });
    var dk = today || dateKey();
    if (!days[dk]) dk = addDays(dk, -1);
    var n = 0;
    while (days[dk]) { n++; dk = addDays(dk, -1); }
    return n;
  }

  /* --- Typing benchmark verdict (pure) --- */
  function typingVerdict(netWpm, accuracy) {
    return {
      pass: netWpm >= 20,
      gap: Math.max(0, 20 - netWpm),
      note: netWpm >= 20
        ? (accuracy >= 95 ? '20 WPM लक्ष्य पूरा, सटीकता भी मज़बूत है।' : 'गति लक्ष्य पर है, अब सटीकता 95%+ पर ध्यान दें।')
        : '20 WPM से ' + (20 - netWpm) + ' WPM पीछे हैं — पहले सटीकता, गति अपने आप बढ़ेगी।'
    };
  }


  /* --- Hard-mode Paper II drills (pure) --- */
  var DRILLS = {
    code:    { label: 'Code-Output Drill', subjects: ['programming'], keys: ['output', 'code', 'printf', 'cout', 'loop', 'function', 'pointer', 'array', 'string', 'class', 'object', 'java', 'python', 'c++', 'program'] },
    sql:     { label: 'SQL Drill', subjects: ['dbms'], keys: ['sql', 'query', 'select', 'join', 'table', 'normal', 'key', 'transaction', 'index'] },
    os:      { label: 'OS Scheduling Drill', subjects: ['os'], keys: ['schedul', 'process', 'page', 'memory', 'deadlock', 'semaphore', 'cpu', 'turnaround', 'waiting', 'cache', 'pipeline'] },
    subnet:  { label: 'Subnetting Drill', subjects: ['networks'], keys: ['subnet', 'ip', 'cidr', 'host', 'network address', 'mask', 'tcp', 'udp', 'protocol', 'osi'] },
    dsa:     { label: 'DSA Drill', subjects: ['dsa'], keys: ['complexity', 'tree', 'graph', 'sort', 'stack', 'queue', 'linked', 'hash', 'search', 'heap', 'recursion'] }
  };
  function drillQuestions(bank, type, n, seedStr) {
    var d = DRILLS[type] || DRILLS.code;
    n = n || 20;
    var pool = (bank || []).filter(function (q) {
      return usableQ(q) && d.subjects.indexOf(q.subject) !== -1;
    });
    function score(q) {
      var hay = ((q.q || '') + ' ' + (q.topic || '') + ' ' + (q.subtopic || '')).toLowerCase();
      var s = q.difficulty === 'hard' ? 3 : q.difficulty === 'medium' ? 1 : 0;
      d.keys.forEach(function (k) { if (hay.indexOf(k) !== -1) s += 2; });
      return s;
    }
    var ranked = shuffled(pool, (seedStr || type) + ':drill')
      .map(function (q) { return { q: q, s: score(q) }; })
      .sort(function (a, b) { return b.s - a.s; });
    // Take from top-scoring band so drills stay on-topic but vary by seed/day
    var band = ranked.slice(0, Math.max(n * 3, n));
    return shuffled(band.map(function (x) { return x.q; }), (seedStr || type) + ':pick').slice(0, n);
  }

  /* --- Kruti Dev 010 (Remington) keyboard mapping -> Unicode Devanagari ---
     Key positions per standard Kruti Dev 010 / Remington chart.
     f = ि typed BEFORE consonant; Z = reph typed AFTER; half + k(ा) = full letter. */
  var KRUTI_MAP = {
    '`': 'ँ', '~': '्', '1': '1', '!': '!', '2': '2', '@': '/', '3': '3', '#': 'रु',
    '4': '4', '$': '+', '5': '5', '%': ':', '6': '6', '^': '‘', '7': '7', '&': '’',
    '8': '8', '*': 'द्ध', '9': '9', '(': 'त्र', '0': '0', ')': 'ऋ', '-': ';', '_': '.',
    '=': 'ृ', '+': '़',
    'q': 'ु', 'Q': 'फ', 'w': 'ू', 'W': 'ॅ', 'e': 'म', 'E': 'म्', 'r': 'त', 'R': 'त्',
    't': 'ज', 'T': 'ज्', 'y': 'ल', 'Y': 'ल्', 'u': 'न', 'U': 'न्', 'i': 'प', 'I': 'प्',
    'o': 'व', 'O': 'व्', 'p': 'च', 'P': 'च्', '[': 'ख्', '{': 'क्ष्', ']': ',', '}': 'द्व',
    '\\': '?', '|': 'द्य',
    'a': 'ं', 'A': '।', 's': 'े', 'S': 'ै', 'd': 'क', 'D': 'क्', 'g': 'ह', 'G': 'ळ',
    'h': 'ी', 'H': 'भ्', 'j': 'र', 'J': 'श्र', 'k': 'ा', 'K': 'ज्ञ', 'l': 'स', 'L': 'स्',
    ';': 'य', ':': 'रू', "'": 'श्', '"': 'ष्',
    'z': '्र', 'x': 'ग', 'X': 'ग्', 'c': 'ब', 'C': 'ब्', 'v': 'अ', 'V': 'ट',
    'b': 'इ', 'B': 'ठ', 'n': 'द', 'N': 'छ', 'm': 'उ', 'M': 'ड', ',': 'ए', '<': 'ढ',
    '.': 'ण्', '>': 'झ्', '/': 'ध्', '?': 'घ्', ' ': ' '
  };
  var KRUTI_HALF_FULL = { 'ख्': 'ख', 'घ्': 'घ', 'झ्': 'झ', 'ण्': 'ण', 'थ्': 'थ', 'ध्': 'ध', 'भ्': 'भ', 'श्': 'श', 'ष्': 'ष', 'क्ष्': 'क्ष' };
  /* Pure sequence converter: keys string -> {text, pendingI} given prior text.
     Used by typing UI per keystroke and by tests for whole words. */
  function krutiApply(text, key, pendingI) {
    text = text || '';
    if (key === 'f') return { text: text, pendingI: true };        // ि before consonant
    if (key === 'F') {                                              // थ्
      return { text: text + 'थ्' + (pendingI ? 'ि' : ''), pendingI: false };
    }
    if (key === 'Z') {                                              // reph after consonant
      if (text.slice(-1) === 'इ') return { text: text.slice(0, -1) + 'ई', pendingI: false };
      var m = text.match(/^(.*?)([क-ह](?:्[क-ह])?)([ािीुूेैोौृंँः]*)$/);
      if (m && m[2]) {
        // reph goes before the last consonant (or its conjunct), after earlier letters
        var cluster = m[2], head = m[1];
        if (cluster.length > 1 && cluster[1] !== '्') { head += cluster[0]; cluster = cluster.slice(1); }
        return { text: head + 'र्' + cluster + m[3], pendingI: false };
      }
      return { text: text + 'र्', pendingI: false };
    }
    /* Alt-code wale akshar (UI Alt+1/2/3 bhejta hai) */
    if (key === 'Alt1') return { text: text + 'ङ', pendingI: false };
    if (key === 'Alt2') return { text: text + 'ञ', pendingI: false };
    if (key === 'Alt3') return { text: text + 'ॐ', pendingI: false };
    /* Swar kram: अ+ा=आ, उ+ू=ऊ, अ+े=ए, अ+ै=ऐ, आ+े=ओ, आ+ै=औ, अ+ं=अं, अ+ः=अः */
    var SWAR = { 'अk': 'आ', 'उw': 'ऊ', 'अs': 'ए', 'अS': 'ऐ', 'आs': 'ओ', 'आS': 'औ', 'अa': 'अं', 'अ`': 'अँ', 'अ%': 'अः', 'एs': 'ऐ' };
    if (text && SWAR[text.slice(-1) + key]) {
      return { text: text.slice(0, -1) + SWAR[text.slice(-1) + key], pendingI: false };
    }
    var ch = KRUTI_MAP[key];
    if (ch == null) return { text: text, pendingI: pendingI };
    if (key === 'k') {                                              // ा: half->full, else matra
      var halves = Object.keys(KRUTI_HALF_FULL);
      for (var i = 0; i < halves.length; i++) {
        if (text.slice(-halves[i].length) === halves[i]) {
          return { text: text.slice(0, -halves[i].length) + KRUTI_HALF_FULL[halves[i]], pendingI: false };
        }
      }
    }
    if ((key === 's' || key === 'S') && text.slice(-1) === 'ा') {   // ा+े=ो, ा+ै=ौ
      return { text: text.slice(0, -1) + (key === 's' ? 'ो' : 'ौ'), pendingI: false };
    }
    var out = text + ch;
    if (pendingI && /[क-ह]/.test(ch.slice(-1))) out += 'ि';
    return { text: out, pendingI: false };
  }
  function krutiConvert(keys) {
    var st = { text: '', pendingI: false };
    String(keys || '').split('').forEach(function (k) { st = krutiApply(st.text, k, st.pendingI); });
    return st.text;
  }

  /* --- Progress backup merge (pure): current + imported -> merged, no data loss ---
     Har key merge hoti hai, koi imported key chup-chaap nahi girti:
     galti khata aur syllabus done_qids bhi (P0, 2026-12-22). Conflict me
     niyam har key ke neeche likha hai. Saath me reconciliation ginati
     (pehle / import / baad) non-enumerable __reconciliation par milti hai,
     taaki import ke baad student ko asal ginati dikhai ja sake aur woh
     ginati khud localStorage me key bankar na ghuse. */
  function backupCount(v) {
    if (Array.isArray(v)) return v.length;
    if (v && typeof v === 'object') return Object.keys(v).length;
    return null;
  }
  function mergeBackup(current, imported) {
    current = current || {}; imported = imported || {};
    var out = {};
    var keys = {};
    Object.keys(current).forEach(function (k) { keys[k] = 1; });
    Object.keys(imported).forEach(function (k) { keys[k] = 1; });
    function unionArr(a, b, keyFn) {
      var seen = {}, res = [];
      (a || []).concat(b || []).forEach(function (x) {
        var k = keyFn(x);
        if (!seen[k]) { seen[k] = 1; res.push(x); }
      });
      return res;
    }
    function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }
    /* Galti khata per-prashn: kind dono me se jo bhara ho (taaza wala pehle),
       lapses zyada wala, streak taaza ghatna wala. Band tabhi jab band
       hone ke baad koi nayi galti na hui ho — warna khula (backlog sach). */
    function mergeGaltiEntry(x, y) {
      if (!x) return y;
      if (!y) return x;
      var xDay = [x.lastWrong || '', x.closedDay || '', x.lastCorrectDay || ''].sort().pop();
      var yDay = [y.lastWrong || '', y.closedDay || '', y.lastCorrectDay || ''].sort().pop();
      var fresh = yDay > xDay ? y : x, other = fresh === y ? x : y;
      var lastWrong = [x.lastWrong || '', y.lastWrong || ''].sort().pop();
      var closedDay = [x.closedDay || '', y.closedDay || ''].sort().pop();
      var closed = !!(closedDay && closedDay >= lastWrong && (x.closed || y.closed));
      var merged = {
        kind: fresh.kind || other.kind || '',
        streak: closed ? Math.max(x.streak || 0, y.streak || 0) : (fresh.streak || 0),
        lapses: Math.max(x.lapses || 0, y.lapses || 0),
        closed: closed,
        subject: fresh.subject || other.subject || '',
        lastWrong: lastWrong,
        lastCorrectDay: [x.lastCorrectDay || '', y.lastCorrectDay || ''].sort().pop()
      };
      if (closed) merged.closedDay = closedDay;
      return merged;
    }
    /* Mission/daily/hour: ek hi din ho to tick OR-merge, alag din ho to
       taaza din (purana din ka mission aaj ka sach nahi hai). */
    function mergeDayState(a, b, mergeSameDay) {
      if ((b.date || '') > (a.date || '')) return b;
      if ((a.date || '') > (b.date || '')) return a;
      return mergeSameDay(a, b);
    }
    Object.keys(keys).forEach(function (k) {
      var a = current[k], b = imported[k];
      if (b == null) { out[k] = a; return; }
      if (a == null) { out[k] = b; return; }
      if (k === 'ssca_attempts_v1') {
        out[k] = unionArr(a, b, function (x) { return x.testId + '|' + x.at + '|' + x.score; })
          .sort(function (x, y) { return x.at - y.at; });
      } else if (k === 'ssca_wrong_v1' || k === 'ssca_skipped_v1') {
        out[k] = unionArr(a, b, function (x) { return x; });
      } else if (k === 'ssca_typing_v1') {
        out[k] = unionArr(a, b, function (x) { return x.at + '|' + x.lang + '|' + x.wpm; })
          .sort(function (x, y) { return x.at - y.at; }).slice(-100);
      } else if (k === 'ssca_revision_v1') {
        out[k] = {};
        Object.keys(a).concat(Object.keys(b)).forEach(function (id) {
          var x = a[id], y = b[id];
          if (!x) { out[k][id] = y; return; }
          if (!y) { out[k][id] = x; return; }
          var hi = (y.stage || 0) > (x.stage || 0) ? y
            : (x.stage || 0) > (y.stage || 0) ? x
            : ((y.due || '9999') < (x.due || '9999') ? y : x);
          out[k][id] = { stage: hi.stage || 0, due: hi.due,
            lapses: Math.max(x.lapses || 0, y.lapses || 0),
            added: [x.added || '9999', y.added || '9999'].sort()[0] };
          if (x.via || y.via) out[k][id].via = hi.via || x.via || y.via;
        });
      } else if (k === 'ssca_galti_v1') {
        out[k] = {};
        Object.keys(a).concat(Object.keys(b)).forEach(function (id) {
          out[k][id] = mergeGaltiEntry(a[id], b[id]);
        });
      } else if (k === 'ssca_seen_v1' || k === 'ssca_done_qids_v1' || k === 'ssca_answered_qids_v1') {
        /* Syllabus progress: dono device ke kiye prashn union, taaza samay */
        out[k] = {};
        Object.keys(a).concat(Object.keys(b)).forEach(function (id) {
          out[k][id] = Math.max(+a[id] || 0, +b[id] || 0);
        });
      } else if (k === 'ssca_revision_done_v1' || k === 'ssca_last_backup_v1' ||
                 k === 'ssca_install_dismissed_v1') {
        out[k] = Math.max(+a || 0, +b || 0);
      } else if (k === 'ssca_coach_diagnostic_v1' || k === 'ssca_last_time_analysis_v1') {
        out[k] = (b.at || 0) > (a.at || 0) ? b : a;
      } else if (k === 'ssca_reports_v1') {
        out[k] = unionArr(a, b, function (x) { return x.qid + '|' + x.at; });
      } else if (k === 'ssca_master_v1') {
        out[k] = {};
        Object.keys(a).concat(Object.keys(b)).forEach(function (id) {
          var x = a[id], y = b[id];
          if (!x) out[k][id] = y;
          else if (!y) out[k][id] = x;
          else out[k][id] = { rounds: Math.max(x.rounds || 0, y.rounds || 0),
            best: Math.max(x.best || 0, y.best || 0), lastAt: Math.max(x.lastAt || 0, y.lastAt || 0) };
        });
      } else if (k === 'ssca_flash_v1' || k === 'ssca_roz20_v1') {
        out[k] = {};
        Object.keys(a).concat(Object.keys(b)).forEach(function (id) {
          out[k][id] = a[id] && b[id] ? ((b[id].at || b[id]) > (a[id].at || a[id]) ? b[id] : a[id]) : (a[id] || b[id]);
        });
      } else if (k === 'ssca_mission_v1') {
        out[k] = mergeDayState(a, b, function (x, y) {
          var done = {}, core = {};
          [x.done || {}, y.done || {}].forEach(function (d) {
            Object.keys(d).forEach(function (id) { done[id] = !!(done[id] || d[id]); });
          });
          [x.core || {}, y.core || {}].forEach(function (c) {
            Object.keys(c).forEach(function (id) { core[id] = !!(core[id] || c[id]); });
          });
          return { date: x.date, done: done, core: core };
        });
      } else if (k === 'ssca_daily_mission_v1') {
        out[k] = mergeDayState(a, b, function (x, y) {
          var tasks = {};
          [x.tasks || {}, y.tasks || {}].forEach(function (t) {
            Object.keys(t).forEach(function (id) { tasks[id] = !!(tasks[id] || t[id]); });
          });
          return { date: x.date, tasks: tasks };
        });
      } else if (k === 'ssca_hour_plan_v1') {
        out[k] = mergeDayState(a, b, function (x, y) {
          return { date: x.date, step: Math.max(x.step || 0, y.step || 0) };
        });
      } else if (k === 'ssca_exam_date_v1' || k === 'ssca_offline_packs_v1' ||
                 k === 'ssca_attempt_inprogress_v1') {
        /* Per-bharti/per-test map: union, takraav me is device ka sach */
        out[k] = isObj(a) && isObj(b) ? Object.assign({}, b, a) : a;
      } else if (Array.isArray(a) && Array.isArray(b)) {
        out[k] = unionArr(a, b, function (x) { return JSON.stringify(x); });
      } else if (isObj(a) && isObj(b)) {
        /* Anjaan map key: imported ke khaali sthan bharo, current jeete */
        out[k] = Object.assign({}, b, a);
      } else {
        out[k] = a; // profile/prefs/scalar: is device ki setting
      }
    });
    var reconciliation = { keys: {} };
    Object.keys(keys).forEach(function (k) {
      reconciliation.keys[k] = {
        before: backupCount(current[k]), imported: backupCount(imported[k]),
        after: backupCount(out[k])
      };
    });
    reconciliation.attempts = reconciliation.keys.ssca_attempts_v1 || null;
    reconciliation.galti = reconciliation.keys.ssca_galti_v1 || null;
    reconciliation.doneQids = reconciliation.keys.ssca_done_qids_v1 || null;
    reconciliation.wrong = reconciliation.keys.ssca_wrong_v1 || null;
    reconciliation.revision = reconciliation.keys.ssca_revision_v1 || null;
    Object.defineProperty(out, '__reconciliation', { value: reconciliation, enumerable: false });
    return out;
  }

  /* --- Storage wrappers --- */
  var Coach = {
    KEYS: KEYS, INTERVALS: INTERVALS, GALTI_LOOP: GALTI_LOOP, TRACK_SUBJECTS: TRACK_SUBJECTS, PHASES: PHASES,
    dateKey: dateKey, addDays: addDays, daysBetween: daysBetween,
    subjectWeights: subjectWeights, subjectStats: subjectStats, priorityList: priorityList,
    trackSubjects: trackSubjects, isGenericTrack: isGenericTrack, poolFor: poolFor,
    ownQids: ownQids, bhartiPool: bhartiPool, roz20Questions: roz20Questions,
    highYield: highYield,
    allocate: allocate, diagnosticQuestions: diagnosticQuestions,
    adaptiveQuestions: adaptiveQuestions, difficultyMix: difficultyMix, recentAccuracy: recentAccuracy,
    dueList: dueList, applyResultToQueue: applyResultToQueue,
    readiness: readiness, phaseForDay: phaseForDay, planDay: planDay, generateMission: generateMission,
    missionItemDone: missionItemDone, missionSummary: missionSummary,
    mergeMissionStates: mergeMissionStates, setMissionDone: setMissionDone, missionToday: missionToday,
    unifiedGalti: unifiedGalti, galtiState: galtiState, streak: streak,
    negativeAnalysis: negativeAnalysis, bridgeQuestions: bridgeQuestions,
    weakSubtopics: weakSubtopics, subtopicDrillQuestions: subtopicDrillQuestions, isBlankAttempt: isBlankAttempt,
    sprintQuestions: sprintQuestions, errorNotebook: errorNotebook, typingVerdict: typingVerdict,
    DRILLS: DRILLS, drillQuestions: drillQuestions,
    KRUTI_MAP: KRUTI_MAP, krutiApply: krutiApply, krutiConvert: krutiConvert,
    mergeBackup: mergeBackup, backupCount: backupCount,

    profile: function () { return read(KEYS.profile, null); },
    saveProfile: function (p) { write(KEYS.profile, p); },
    diagnostic: function () { return read(KEYS.diagnostic, null); },
    saveDiagnostic: function (d) { write(KEYS.diagnostic, d); },
    revisionQueue: revisionQueue, saveRevisionQueue: saveRevision,
    seen: function () { return read(KEYS.seen, {}); },
    missionState: function () { return read(KEYS.mission, {}); },
    saveMissionState: function (m) { write(KEYS.mission, m); },
    typingHistory: function () { return read(KEYS.typing, []); },
    addTyping: function (t) { var h = read(KEYS.typing, []); h.push(t); write(KEYS.typing, h.slice(-100)); },
    revisionDone: function () { return read(KEYS.revisionDone, 0); },

    /* Called by attempt engine after every finished test */
    recordResult: function (test, questions, answers, eMarked) {
      var kind = test.coachKind || (test.id === 'wrong-retry' ? 'revision' : 'normal');
      var today = dateKey();
      var queue = revisionQueue();
      var res = applyResultToQueue(queue, questions, answers, kind, today, eMarked);
      saveRevision(queue);
      if (res.graduated.length) write(KEYS.revisionDone, read(KEYS.revisionDone, 0) + res.graduated.length);
      // seen tracking (prune > 60 days)
      var seen = read(KEYS.seen, {}), now = Date.now(), cutoff = now - 60 * DAY;
      questions.forEach(function (q) { seen[q.id] = now; });
      Object.keys(seen).forEach(function (id) { if (seen[id] < cutoff) delete seen[id]; });
      write(KEYS.seen, seen);
      // wrong notebook sync: wrong -> in; graduated -> out; queued correct stays in
      if (root.Store) {
        var wrongIds = [], outIds = res.graduated.slice();
        questions.forEach(function (q, i) {
          if (answers[i] != null && answers[i] !== -1 && answers[i] !== q.answer) wrongIds.push(q.id);
          else if (answers[i] === q.answer && !queue[q.id] && res.graduated.indexOf(q.id) === -1) outIds.push(q.id);
        });
        root.Store.addWrong(wrongIds);
        root.Store.removeWrong(outIds);
      }
      if (kind === 'diagnostic') {
        var bySubject = {};
        questions.forEach(function (q, i) {
          var s = bySubject[q.subject] || (bySubject[q.subject] = { total: 0, correct: 0, wrong: 0, skipped: 0 });
          s.total++;
          if (answers[i] === -1) s.skipped++;
          else if (answers[i] === q.answer) s.correct++;
          else s.wrong++;
        });
        write(KEYS.diagnostic, { at: Date.now(), track: test.exam, bySubject: bySubject });
        var prof = read(KEYS.profile, null);
        if (!prof) write(KEYS.profile, { track: test.exam || 'both', hours: 4, startDate: today });
        /* Home onboarding se sync: diagnostic jis bharti ka tha wahi
           home par bhi chuni hui dikhe (sirf 5 asal bharti). */
        if (test.exam && test.exam !== 'both' && root.VACANCIES && root.VACANCIES[test.exam]) {
          write('ssca_my_exam_v1', test.exam);
        }
      }
      return res;
    },

    dueCount: function () { return dueList(revisionQueue(), dateKey()).length; },
    dueIds: function (limit) { return dueList(revisionQueue(), dateKey()).slice(0, limit || 50); }
  };

  root.Coach = Coach;
  if (typeof module !== 'undefined' && module.exports) module.exports = Coach;
})(typeof window !== 'undefined' ? window : globalThis);
