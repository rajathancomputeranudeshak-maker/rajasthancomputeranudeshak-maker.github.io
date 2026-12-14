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
  var INTERVALS = [1, 3, 7, 21, 45]; // spaced revision days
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
  function shuffled(arr, seedStr) {
    var a = arr.slice(), r = rng(seedStr);
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* Subjects relevant per track */
  var TRACK_SUBJECTS = {
    anudeshak: ['reasoning', 'numeracy', 'history', 'geography', 'culture', 'polity', 'economy', 'science', 'district',
      'pedagogy', 'fundamentals', 'office', 'programming', 'dsa', 'os', 'networks', 'security', 'dbms', 'sad', 'web', 'itdev'],
    suchna: ['reasoning', 'numeracy', 'history', 'geography', 'culture', 'polity', 'economy', 'science',
      'fundamentals', 'office', 'programming', 'dsa', 'os', 'networks', 'security', 'dbms', 'sad', 'web', 'itdev'],
    both: ['reasoning', 'numeracy', 'history', 'geography', 'culture', 'polity', 'economy', 'science', 'district',
      'pedagogy', 'fundamentals', 'office', 'programming', 'dsa', 'os', 'networks', 'security', 'dbms', 'sad', 'web', 'itdev']
  };

  /* PYQ weightage per subject for a track, computed from transcribed PYQ data.
     Latest Anudeshak papers (2026) count double. +1 smoothing so syllabus
     subjects absent in one paper still get a small share. Returns shares summing to 1. */
  function subjectWeights(bank, track) {
    var subjects = TRACK_SUBJECTS[track] || TRACK_SUBJECTS.both;
    function rawFor(papers) { // papers: {pyqPaper: multiplier}
      var c = {};
      subjects.forEach(function (s) { c[s] = 1; });
      (bank || []).forEach(function (q) {
        if (q.pyqPaper && papers[q.pyqPaper] && c[q.subject] != null) c[q.subject] += papers[q.pyqPaper];
      });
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
    var both = {}, tot = 0;
    subjects.forEach(function (s) { both[s] = ((anu[s] || 0) + (su[s] || 0)) / 2; tot += both[s]; });
    subjects.forEach(function (s) { both[s] = both[s] / tot; });
    return both;
  }

  /* Subject performance from attempt history (+ diagnostic bySubject) */
  function subjectStats(attempts) {
    var agg = {};
    (attempts || []).forEach(function (a) {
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

  /* Diagnostic: 50 practice questions sampled by PYQ weightage */
  function diagnosticQuestions(bank, track, n, seedStr) {
    n = n || 50;
    var weights = subjectWeights(bank, track);
    var alloc = allocate(weights, n, 1);
    var out = [];
    Object.keys(alloc).forEach(function (s) {
      if (!alloc[s]) return;
      var pool = bank.filter(function (q) { return q.subject === s && q.source === 'practice'; });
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
      var pool = bank.filter(function (q) {
        return q.subject === s && q.source === 'practice' && !used[q.id] &&
          !(seen && seen[q.id] && seen[q.id] > cutoff);
      });
      // shortfall (unseen pool too small) is topped up from other subjects below
      pickByDifficulty(pool, alloc[s], mix, seedStr + ':' + s).forEach(function (q) {
        if (!used[q.id]) { used[q.id] = 1; out.push(q); }
      });
    });
    if (out.length < n) { // top up from highest-priority subjects, unseen first
      for (var i = 0; i < prio.length && out.length < n; i++) {
        var pool2 = bank.filter(function (q) {
          return q.subject === prio[i].subject && q.source === 'practice' && !used[q.id] &&
            !(seen && seen[q.id] && seen[q.id] > cutoff);
        });
        pickByDifficulty(pool2, n - out.length, mix, seedStr + ':top' + i).forEach(function (q) {
          if (!used[q.id] && out.length < n) { used[q.id] = 1; out.push(q); }
        });
      }
    }
    if (out.length < n) { // last resort: allow recently seen
      shuffled(bank.filter(function (q) { return q.source === 'practice' && !used[q.id]; }), seedStr + ':relax')
        .forEach(function (q) { if (out.length < n && !used[q.id]) { used[q.id] = 1; out.push(q); } });
    }
    return shuffled(out.slice(0, n), seedStr + ':order');
  }

  /* --- Spaced revision queue --- */
  function revisionQueue() { return read(KEYS.revision, {}); }
  function saveRevision(q) { write(KEYS.revision, q); }
  function dueList(queue, today) {
    today = today || dateKey();
    return Object.keys(queue).filter(function (id) { return queue[id].due <= today; })
      .sort(function (a, b) { return queue[a].due < queue[b].due ? -1 : 1; });
  }
  /* Apply one test result to the queue. Returns {added, advanced, graduated:[ids]}.
     kind: 'revision' tests advance intervals; wrong anywhere (re)starts at 1 day. */
  function applyResultToQueue(queue, questions, answers, kind, today) {
    today = today || dateKey();
    var added = 0, advanced = 0, graduated = [];
    questions.forEach(function (q, i) {
      var item = queue[q.id];
      if (answers[i] === -1) return; // skipped: no change
      if (answers[i] !== q.answer) {
        if (!item) added++;
        queue[q.id] = { stage: 0, due: addDays(today, INTERVALS[0]), lapses: (item ? item.lapses || 0 : 0) + 1, added: item ? item.added : today };
      } else if (item) {
        if (kind === 'revision' || item.due <= today) {
          var next = (item.stage || 0) + 1;
          if (next >= INTERVALS.length) { delete queue[q.id]; graduated.push(q.id); }
          else { queue[q.id] = { stage: next, due: addDays(today, INTERVALS[next]), lapses: item.lapses || 0, added: item.added }; advanced++; }
        }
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
    var mocks = (attempts || []).filter(function (a) {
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
    var pyqs = (attempts || []).filter(function (a) {
      var t = testsById[a.testId];
      return t && t.type === 'pyq';
    });
    var pyqScore = pyqs.length ? Math.round(avgPercent(pyqs) * 10) / 10 : 0;

    var today = dateKey();
    var dueNow = dueList(revision || {}, today).length;
    var done = revisionDoneCount || 0;
    var revisionScore;
    if (done === 0 && dueNow === 0) revisionScore = (attempts && attempts.length) ? 100 : 0;
    else revisionScore = Math.round(100 * done / (done + dueNow));

    var parts = [
      { key: 'coverage', label: 'सिलेबस कवरेज', weight: 25, score: coverage, note: 'PYQ भार के हिसाब से कितने विषय शुरू/पक्के हुए' },
      { key: 'accuracy', label: 'विषय सटीकता (PYQ भार सहित)', weight: 35, score: weightedAcc, note: 'भारी विषयों की सटीकता ज़्यादा गिनी जाती है' },
      { key: 'mock', label: 'फुल मॉक प्रदर्शन', weight: 20, score: mockScore, note: mockNote },
      { key: 'pyq', label: 'PYQ पेपर स्कोर', weight: 10, score: pyqScore, note: pyqs.length ? pyqs.length + ' PYQ प्रयास का औसत' : 'अभी कोई PYQ टेस्ट नहीं दिया' },
      { key: 'revision', label: 'रिवीजन पूर्णता', weight: 10, score: revisionScore, note: dueNow ? dueNow + ' प्रश्न रिवीजन के लिए बाकी' : 'रिवीजन बाकी नहीं है' }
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


  /* --- Smart Negative Marking Analyzer (pure) --- */
  function negativeAnalysis(questions, answers, perQ, negative) {
    var correct = 0, wrong = 0, skipped = 0, bySubject = {};
    (questions || []).forEach(function (q, i) {
      var s = bySubject[q.subject] || (bySubject[q.subject] = { total: 0, correct: 0, wrong: 0, skipped: 0, loss: 0 });
      s.total++;
      if (answers[i] === -1 || answers[i] == null) { skipped++; s.skipped++; }
      else if (answers[i] === q.answer) { correct++; s.correct++; }
      else { wrong++; s.wrong++; s.loss = Math.round((s.loss + (negative || 0)) * 100) / 100; }
    });
    var r2 = function (x) { return Math.round(x * 100) / 100; };
    var score = r2(correct * perQ - wrong * (negative || 0));
    var scoreIfSkippedWrong = r2(correct * perQ);
    var attempted = correct + wrong;
    return {
      correct: correct, wrong: wrong, skipped: skipped, attempted: attempted,
      score: score, marksLost: r2(wrong * (negative || 0)),
      scoreIfSkippedWrong: scoreIfSkippedWrong,
      gainIfSkipped: r2(scoreIfSkippedWrong - score),
      accuracy: attempted ? Math.round(correct / attempted * 1000) / 10 : 0,
      wrongShareOfAttempted: attempted ? Math.round(wrong / attempted * 1000) / 10 : 0,
      tukkaVerdict: !(negative > 0) ? 'no-negative'
        : wrong === 0 ? 'clean'
        : (correct / Math.max(1, attempted)) >= 0.65 ? 'controlled' : 'costly',
      bySubject: bySubject
    };
  }

  /* --- PYQ-to-Practice Bridge: 5 hard practice Qs on same concept (pure) --- */
  function bridgeQuestions(bank, pyq, n, seedStr) {
    n = n || 5;
    var practice = (bank || []).filter(function (q) { return q.source === 'practice' && q.id !== pyq.id; });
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
          return q.subject === s && q.source === 'practice' && !used[q.id] && q.difficulty === 'hard';
        });
        if (!pool.length) pool = (bank || []).filter(function (q) {
          return q.subject === s && q.source === 'practice' && !used[q.id] && q.difficulty !== 'easy';
        });
        if (!pool.length) continue;
        var pick = shuffled(pool, seed + ':' + s + ':' + guard)[0];
        used[pick.id] = 1; out.push(pick); progressed = true;
      }
      if (!progressed) break;
    }
    if (out.length < n) {
      shuffled((bank || []).filter(function (q) { return q.source === 'practice' && !used[q.id]; }), seed + ':fill')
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
    Object.keys(queue || {}).forEach(function (id) { add(id, 'wrong'); });
    var bySubject = {};
    entries.forEach(function (e) { bySubject[e.q.subject] = (bySubject[e.q.subject] || 0) + 1; });
    return { entries: entries, bySubject: bySubject,
      wrongCount: entries.filter(function (e) { return e.kind === 'wrong'; }).length,
      skippedCount: entries.filter(function (e) { return e.kind === 'skipped'; }).length,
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

  /* --- Storage wrappers --- */
  var Coach = {
    KEYS: KEYS, INTERVALS: INTERVALS, TRACK_SUBJECTS: TRACK_SUBJECTS, PHASES: PHASES,
    dateKey: dateKey, addDays: addDays, daysBetween: daysBetween,
    subjectWeights: subjectWeights, subjectStats: subjectStats, priorityList: priorityList,
    allocate: allocate, diagnosticQuestions: diagnosticQuestions,
    adaptiveQuestions: adaptiveQuestions, difficultyMix: difficultyMix, recentAccuracy: recentAccuracy,
    dueList: dueList, applyResultToQueue: applyResultToQueue,
    readiness: readiness, phaseForDay: phaseForDay, planDay: planDay, generateMission: generateMission,
    negativeAnalysis: negativeAnalysis, bridgeQuestions: bridgeQuestions,
    sprintQuestions: sprintQuestions, errorNotebook: errorNotebook, typingVerdict: typingVerdict,

    profile: function () { return read(KEYS.profile, null); },
    saveProfile: function (p) { write(KEYS.profile, p); },
    diagnostic: function () { return read(KEYS.diagnostic, null); },
    saveDiagnostic: function (d) { write(KEYS.diagnostic, d); },
    revisionQueue: revisionQueue,
    seen: function () { return read(KEYS.seen, {}); },
    missionState: function () { return read(KEYS.mission, {}); },
    saveMissionState: function (m) { write(KEYS.mission, m); },
    typingHistory: function () { return read(KEYS.typing, []); },
    addTyping: function (t) { var h = read(KEYS.typing, []); h.push(t); write(KEYS.typing, h.slice(-100)); },
    revisionDone: function () { return read(KEYS.revisionDone, 0); },

    /* Called by attempt engine after every finished test */
    recordResult: function (test, questions, answers) {
      var kind = test.coachKind || (test.id === 'wrong-retry' ? 'revision' : 'normal');
      var today = dateKey();
      var queue = revisionQueue();
      var res = applyResultToQueue(queue, questions, answers, kind, today);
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
          if (answers[i] !== -1 && answers[i] !== q.answer) wrongIds.push(q.id);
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
      }
      return res;
    },

    dueCount: function () { return dueList(revisionQueue(), dateKey()).length; },
    dueIds: function (limit) { return dueList(revisionQueue(), dateKey()).slice(0, limit || 50); }
  };

  root.Coach = Coach;
  if (typeof module !== 'undefined' && module.exports) module.exports = Coach;
})(typeof window !== 'undefined' ? window : globalThis);
