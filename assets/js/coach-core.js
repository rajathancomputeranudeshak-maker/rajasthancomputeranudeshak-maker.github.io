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
  var INTERVALS = [1, 2, 4]; // Galti Backlog: repeat galti ke +1 din (48 ghante ke andar), +3 din, +7 din; +7 par sahi = graduate (band). Cumulative offsets.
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

  /* PYQ weightage per subject for a track, computed from transcribed PYQ data.
     Latest Anudeshak papers (2026) count double. +1 smoothing so syllabus
     subjects absent in one paper still get a small share. Returns shares summing to 1. */
  function subjectWeights(bank, track) {
    var subjects = TRACK_SUBJECTS[track] || TRACK_SUBJECTS.both;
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
  function subjectStats(attempts) {
    var agg = {};
    (attempts || []).forEach(function (a) {
      if (isBlankAttempt(a)) return;
      Object.keys(a.bySubject || {}).forEach(function (s) {
        var d = agg[s] || (agg[s] = { total: 0, correct: 0, wrong: 0, skipped: 0 });
        d.total += a.bySubject[s].total || 0;
        d.correct += a.bySubject[s].correct || 0;
        d.wrong += a.bySubject[s].wrong || 0;
        d.skipped += a.bySubject[s].skipped || 0;
      });
    });
    Object.keys(agg).forEach(function (s) {
      var d = agg[s], att = d.correct + d.wrong;
      d.accuracy = att ? d.correct / att : 0;         // of attempted
      d.scorePct = d.total ? d.correct / d.total : 0; // of all questions
      d.level = d.total < 5 ? 'data-nahi' : (d.scorePct < 0.4 ? 'kamzor' : (d.scorePct < 0.7 ? 'madhyam' : 'mazboot'));
    });
    return agg;
  }

  /* Priority score: high PYQ weight + low accuracy + not covered = study first */
  function priorityList(weights, stats) {
    return Object.keys(weights).map(function (s) {
      var d = stats[s];
      var covered = d && d.total >= 5;
      var acc = covered ? d.scorePct : 0;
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
    var exams = track === 'both' ? ['suchna', 'anudeshak']
      : (['suchna', 'anudeshak', 'police', 'patwar', 'vdo'].indexOf(track) !== -1 ? [track] : ['suchna', 'anudeshak']);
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
    return { generatedFrom: repeat.generatedFrom, exams: exams,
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
  function diagnosticQuestions(bank, track, n, seedStr) {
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
    var out = [];
    Object.keys(alloc).forEach(function (s) {
      if (!alloc[s]) return;
      var pool = poolFor(bank, track, s);
      out = out.concat(pickByDifficulty(pool, alloc[s], { easy: 0.4, medium: 0.45, hard: 0.15 }, seedStr + ':' + s));
    });
    return shuffled(out, seedStr + ':order');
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
      shuffled(bank.filter(function (q) { return usableQ(q) && !used[q.id] && (TRACK_SUBJECTS[track] || []).indexOf(q.subject) !== -1; }), seedStr + ':relax')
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

  /* --- Exam Readiness Score (transparent formula) --- */
  function readiness(bank, track, attempts, revision, revisionDoneCount) {
    var weights = subjectWeights(bank, track);
    var stats = subjectStats(attempts);
    var attemptedW = 0, masteredW = 0, accSum = 0;
    Object.keys(weights).forEach(function (s) {
      var d = stats[s];
      if (d && d.total >= 5) {
        attemptedW += weights[s];
        accSum += weights[s] * d.scorePct;
        if (d.scorePct >= 0.7 && d.total >= 10) masteredW += weights[s];
      }
    });
    var coverage = Math.round((attemptedW * 70 + masteredW * 30) * 10) / 10;
    var weightedAcc = attemptedW ? (accSum / attemptedW) * (0.5 + 0.5 * attemptedW) * 100 : 0;
    weightedAcc = Math.round(weightedAcc * 10) / 10;

    function avgPercent(list) {
      if (!list.length) return null;
      return list.reduce(function (a, x) { return a + Math.max(0, x.percent || 0); }, 0) / list.length;
    }
    var testsById = {};
    (root.TESTS || []).forEach(function (t) { testsById[t.id] = t; });
    var realAttempts = (attempts || []).filter(function (a) { return !isBlankAttempt(a); });
    var mocks = realAttempts.filter(function (a) {
      var t = testsById[a.testId];
      return t && t.type === 'mock';
    });
    var mockScore = 0, mockNote = 'अभी कोई फुल मॉक नहीं दिया';
    if (mocks.length) {
      var last3 = mocks.slice(-3);
      mockScore = avgPercent(last3);
      if (mocks.length >= 2) {
        var prev = mocks.slice(-6, -3);
        if (prev.length) mockScore += Math.max(-5, Math.min(5, (avgPercent(last3) - avgPercent(prev)) / 4));
      }
      mockScore = Math.max(0, Math.min(100, Math.round(mockScore * 10) / 10));
      mockNote = 'पिछले ' + Math.min(3, mocks.length) + ' मॉक का औसत' + (mocks.length >= 4 ? ' + trend' : '');
    }
    var pyqs = realAttempts.filter(function (a) {
      var t = testsById[a.testId];
      return t && t.type === 'pyq';
    });
    var pyqScore = pyqs.length ? Math.max(0, Math.min(100, Math.round(avgPercent(pyqs) * 10) / 10)) : 0; /* purane galat percent (>100) se readiness 100 paar na jaye */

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
        : 'अभी रिवीजन शुरू नहीं हुआ';
    } else {
      revisionScore = Math.round(100 * done / (done + dueNow));
      revisionNote = dueNow ? dueNow + ' प्रश्न रिवीजन के लिए बाकी' : 'रिवीजन बाकी नहीं है';
    }

    var parts = [
      { key: 'coverage', label: 'सिलेबस कवरेज', weight: 25, score: coverage, note: 'PYQ भार के हिसाब से कितने विषय शुरू/पक्के हुए' },
      { key: 'accuracy', label: 'विषय सटीकता (PYQ भार सहित)', weight: 35, score: weightedAcc, note: 'भारी विषयों की सटीकता ज़्यादा गिनी जाती है' },
      { key: 'mock', label: 'फुल मॉक प्रदर्शन', weight: 20, score: mockScore, note: mockNote },
      { key: 'pyq', label: 'PYQ पेपर स्कोर', weight: 10, score: pyqScore, note: pyqs.length ? pyqs.length + ' PYQ प्रयास का औसत' : 'अभी कोई PYQ टेस्ट नहीं दिया' },
      { key: 'revision', label: 'रिवीजन पूर्णता', weight: 10, score: revisionScore, note: revisionNote }
    ];
    var total = Math.round(parts.reduce(function (a, p) { return a + p.score * p.weight / 100; }, 0));
    var level = total < 25 ? 'शुरुआत' : total < 50 ? 'तैयारी' : total < 75 ? 'मज़बूत' : 'Selection Zone';
    return { total: total, level: level, parts: parts, attemptedShare: Math.round(attemptedW * 100), masteredShare: Math.round(masteredW * 100) };
  }

  /* --- 180-day plan --- */
  var PHASES = [
    { from: 1, to: 45, name: 'Foundation (नींव)', goal: 'सभी भारी विषयों के नोट्स + टॉपिक टेस्ट, रोज़ Adaptive टेस्ट' },
    { from: 46, to: 105, name: 'Coverage (पूरा सिलेबस)', goal: 'बचे हुए विषय पूरे, कमज़ोर विषयों पर दोहरा काम, साप्ताहिक मॉक' },
    { from: 106, to: 150, name: 'PYQ + Mock (पेपर अभ्यास)', goal: 'सारे PYQ पेपर समय के साथ, हफ़्ते में 2 फुल मॉक, गलती विश्लेषण' },
    { from: 151, to: 180, name: 'Final Revision (अंतिम दोहराव)', goal: 'सिर्फ़ रिवीजन, one-liner, मॉक और टाइपिंग — नया कुछ नहीं' }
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
      { id: 'study1', kind: 'study', subject: s1.subject, title: 'पढ़ाई ब्लॉक 1', detail: s1.subject, reason: reasonFor(s1) },
      { id: 'study2', kind: 'study', subject: s2.subject, title: 'पढ़ाई ब्लॉक 2', detail: s2.subject, reason: reasonFor(s2) },
      { id: 'adaptive', kind: 'adaptive', title: 'Personal Adaptive टेस्ट', detail: adaptiveN + ' प्रश्न', n: adaptiveN, reason: 'आपके कमज़ोर + भारी विषयों से बना टेस्ट' }
    ];
    if (opts.dueCount > 0) {
      items.push({ id: 'revision', kind: 'revision', title: 'रिवीजन सेट', detail: Math.min(opts.dueCount, 50) + ' प्रश्न due हैं', reason: 'गलत हुए प्रश्न सही समय पर दोहराने से याद पक्की होती है' });
    }
    if (profile.track === 'suchna' || profile.track === 'both') {
      items.push({ id: 'typing', kind: 'typing', title: 'टाइपिंग अभ्यास', detail: 'हिंदी + English, लक्ष्य 20 WPM', reason: 'सूचना सहायक में टाइपिंग qualifying है — रोज़ अभ्यास ज़रूरी' });
    }
    if (day % 30 === 0) items.push({ id: 'monthlymock', kind: 'mock', title: 'मासिक फुल मॉक', detail: 'पूरा पेपर, असली समय में', reason: 'हर 30 दिन में असली परीक्षा जैसा मॉक' });
    else if (day % 7 === 0) items.push({ id: 'weeklymock', kind: 'mock', title: 'साप्ताहिक मॉक', detail: 'एक फुल मॉक टेस्ट', reason: 'हफ़्ते की तैयारी की जाँच' });
    return { date: opts.today, day: day, phase: phase, items: items, focus: prio.slice(0, 7) };
  }
  function reasonFor(p) {
    if (!p.covered) return 'अभी शुरू नहीं हुआ, PYQ भार ' + Math.round(p.weight * 100) + '%';
    return 'PYQ भार ' + Math.round(p.weight * 100) + '%, आपकी सटीकता ' + p.scorePct + '%';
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
  function weakSubtopics(bankById, wrongIds, skippedIds, queue, limit) {
    var groups = {};
    function add(id, w, kind) {
      var q = bankById && bankById[id];
      if (!q || !q.subtopic) return;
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
  function subtopicDrillQuestions(bank, subject, subtopic, n, seen, seedStr) {
    n = n || 20;
    var pool = (bank || []).filter(function (q) {
      return usableQ(q) && q.subject === subject && q.subtopic === subtopic;
    });
    if (pool.length < n) {
      var extra = (bank || []).filter(function (q) {
        return usableQ(q) && q.subject === subject && q.subtopic !== subtopic;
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
  function sprintQuestions(bank, track, attempts, queue, today, n) {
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
        var pool = (bank || []).filter(function (q) {
          return q.subject === s && usableQ(q) && !used[q.id] && q.difficulty === 'hard';
        });
        if (!pool.length) pool = (bank || []).filter(function (q) {
          return q.subject === s && usableQ(q) && !used[q.id] && q.difficulty !== 'easy';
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

  /* --- Auto Error Notebook aggregation (pure) --- */
  function errorNotebook(wrongIds, skippedIds, queue, bankById, today) {
    today = today || dateKey();
    var seen = {}, entries = [];
    function add(id, kind) {
      if (seen[id] || !bankById[id]) return;
      seen[id] = 1;
      var item = (queue || {})[id];
      entries.push({
        q: bankById[id], kind: kind,
        stage: item ? (item.stage || 0) : null,
        due: item ? item.due : null,
        dueToday: !!(item && item.due <= today),
        lapses: item ? (item.lapses || 0) : 0
      });
    }
    (wrongIds || []).forEach(function (id) { add(id, 'wrong'); });
    (skippedIds || []).forEach(function (id) { add(id, 'skipped'); });
    Object.keys(queue || {}).forEach(function (id) {
      add(id, queue[id] && queue[id].via === 'E' ? 'e' : 'wrong');
    });
    var bySubject = {};
    entries.forEach(function (e) { bySubject[e.q.subject] = (bySubject[e.q.subject] || 0) + 1; });
    return { entries: entries, bySubject: bySubject,
      wrongCount: entries.filter(function (e) { return e.kind === 'wrong'; }).length,
      skippedCount: entries.filter(function (e) { return e.kind === 'skipped'; }).length,
      eCount: entries.filter(function (e) { return e.kind === 'e'; }).length,
      dueCount: entries.filter(function (e) { return e.dueToday; }).length };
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

  /* --- Progress backup merge (pure): current + imported -> merged, no data loss --- */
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
          if (!x) out[k][id] = y;
          else if (!y) out[k][id] = x;
          else out[k][id] = (y.stage || 0) > (x.stage || 0) ? y : x;
        });
      } else if (k === 'ssca_seen_v1') {
        out[k] = {};
        Object.keys(a).concat(Object.keys(b)).forEach(function (id) {
          out[k][id] = Math.max(a[id] || 0, b[id] || 0);
        });
      } else if (k === 'ssca_revision_done_v1' || k === 'ssca_last_backup_v1') {
        out[k] = Math.max(+a || 0, +b || 0);
      } else if (k === 'ssca_coach_diagnostic_v1') {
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
        out[k] = (b.date || '') > (a.date || '') ? b : a;
      } else {
        out[k] = a; // profile/prefs: keep current device settings
      }
    });
    return out;
  }

  /* --- Storage wrappers --- */
  var Coach = {
    KEYS: KEYS, INTERVALS: INTERVALS, TRACK_SUBJECTS: TRACK_SUBJECTS, PHASES: PHASES,
    dateKey: dateKey, addDays: addDays, daysBetween: daysBetween,
    subjectWeights: subjectWeights, subjectStats: subjectStats, priorityList: priorityList,
    highYield: highYield,
    allocate: allocate, diagnosticQuestions: diagnosticQuestions,
    adaptiveQuestions: adaptiveQuestions, difficultyMix: difficultyMix, recentAccuracy: recentAccuracy,
    dueList: dueList, applyResultToQueue: applyResultToQueue,
    readiness: readiness, phaseForDay: phaseForDay, planDay: planDay, generateMission: generateMission,
    negativeAnalysis: negativeAnalysis, bridgeQuestions: bridgeQuestions,
    weakSubtopics: weakSubtopics, subtopicDrillQuestions: subtopicDrillQuestions, isBlankAttempt: isBlankAttempt,
    sprintQuestions: sprintQuestions, errorNotebook: errorNotebook, typingVerdict: typingVerdict,
    DRILLS: DRILLS, drillQuestions: drillQuestions,
    KRUTI_MAP: KRUTI_MAP, krutiApply: krutiApply, krutiConvert: krutiConvert,
    mergeBackup: mergeBackup,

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
        if (['suchna', 'anudeshak', 'police', 'patwar', 'vdo'].indexOf(test.exam) !== -1) {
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
