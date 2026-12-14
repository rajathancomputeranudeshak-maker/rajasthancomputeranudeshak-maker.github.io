/* ============================================================
   Anudeshak OS v2 — Core
   Shared storage, activity log, streak, XP, syllabus data,
   backup/restore. Loaded on every page before layout/app.
   Existing v1 localStorage keys are preserved / migrated.
   ============================================================ */
(function () {
  'use strict';

  var KEYS = {
    theme: 'theme',
    xp: 'anudeshak_xp',
    examDate: 'anudeshak_exam_date',
    wpm: 'anudeshak_wpm',
    focusCount: 'anudeshak_focus',
    trackerLegacy: 'anudeshak_tracker',
    heatmapLegacy: 'anudeshak_heatmap',
    notes: 'anudeshak_multinotes',
    notesLegacy: 'anudeshak_notes',
    tasks: 'anudeshak_tasks',
    taskHistory: 'anudeshak_task_history',
    lastDate: 'anudeshak_last_date',
    syllabusLegacy: 'anudeshak_syllabus_progress',
    quizLegacy: 'rajGK_exam_state',
    // v2 keys
    activity: 'anudeshak_activity',
    syllabus: 'anudeshak_syllabus_v2',
    quizHistory: 'anudeshak_quiz_history',
    topicStats: 'anudeshak_topic_stats',
    wrongNotebook: 'anudeshak_wrong_notebook',
    bookmarks: 'anudeshak_bookmarks',
    quizSession: 'anudeshak_quiz_session',
    daily: 'anudeshak_daily_challenge',
    typingHistory: 'anudeshak_typing_history',
    focusLog: 'anudeshak_focus_log',
    todoSettings: 'anudeshak_todo_settings'
  };

  function lsGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function lsSet(key, value) { try { localStorage.setItem(key, value); return true; } catch (e) { return false; } }
  function lsRemove(key) { try { localStorage.removeItem(key); } catch (e) { /* ignore */ } }
  function getJSON(key, fallback) {
    var raw = lsGet(key);
    if (raw == null) return fallback;
    try { var v = JSON.parse(raw); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function setJSON(key, value) { return lsSet(key, JSON.stringify(value)); }

  /* ---------- Dates ---------- */
  function dateKey(d) {
    d = d || new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }
  function parseKey(key) { var p = key.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { var c = new Date(d); c.setDate(c.getDate() + n); return c; }
  function fmtDate(ts) {
    try { return new Date(ts).toLocaleDateString('hi-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }
    catch (e) { return dateKey(new Date(ts)); }
  }
  function fmtDuration(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h > 0) return h + 'h ' + m + 'm';
    if (m > 0) return m + 'm ' + s + 's';
    return s + 's';
  }
  function fmtClock(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    var mm = String(m).padStart(2, '0'), ss = String(s).padStart(2, '0');
    return h > 0 ? h + ':' + mm + ':' + ss : mm + ':' + ss;
  }

  /* ---------- Utils ---------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function shuffle(arr, rng) {
    var a = arr.slice(); rng = rng || Math.random;
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function seededRng(seed) {
    var h = 2166136261;
    var str = String(seed);
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    var a = h >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }
  function uid(prefix) { return (prefix || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  function toast(message, icon) {
    if (typeof document === 'undefined') return;
    var root = document.querySelector('.toast-root');
    if (!root) { root = document.createElement('div'); root.className = 'toast-root'; document.body.appendChild(root); }
    var el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<i class="fa-solid ' + (icon || 'fa-circle-check') + '" aria-hidden="true"></i><span>' + esc(message) + '</span>';
    root.appendChild(el);
    setTimeout(function () { el.classList.add('out'); setTimeout(function () { el.remove(); }, 350); }, 3400);
  }

  /* ---------- XP / Level ---------- */
  var RANKS = [
    [50, 'Anudeshak Master'], [25, 'System Admin'], [10, 'Pro Coder'],
    [5, 'Rookie'], [1, 'Noob']
  ];
  function getXP() { return parseInt(lsGet(KEYS.xp), 10) || 0; }
  function levelInfo(xp) {
    xp = xp == null ? getXP() : xp;
    var level = Math.floor(xp / 100) + 1;
    var inLevel = xp % 100;
    var rank = 'Noob';
    for (var i = 0; i < RANKS.length; i++) { if (level >= RANKS[i][0]) { rank = RANKS[i][1]; break; } }
    return { xp: xp, level: level, inLevel: inLevel, toNext: 100 - inLevel, percent: inLevel, rank: rank };
  }
  function addXP(points) {
    points = Math.round(points || 0);
    if (!points) return levelInfo();
    var before = levelInfo();
    lsSet(KEYS.xp, String(Math.max(0, before.xp + points)));
    logActivity({ xp: points });
    var after = levelInfo();
    if (typeof document !== 'undefined') {
      document.dispatchEvent(new CustomEvent('aos:xp', { detail: after }));
      if (after.level > before.level) toast('Level Up! Ab tum Level ' + after.level + ': ' + after.rank + ' ho', 'fa-trophy');
    }
    return after;
  }

  /* ---------- Activity log (real, date-based) ----------
     anudeshak_activity = { 'YYYY-MM-DD': {questions, correct, focusMin,
       typing, tasks, checkin, xp, minutes} }                        */
  function getActivity() {
    var a = getJSON(KEYS.activity, {});
    return (a && typeof a === 'object' && !Array.isArray(a)) ? a : {};
  }
  function dayScore(day) {
    if (!day) return 0;
    return (day.questions || 0) + (day.focusMin || 0) * 2 + (day.tasks || 0) * 5 +
           (day.typing || 0) * 8 + (day.checkin ? 10 : 0) + (day.xp > 0 ? 5 : 0);
  }
  function logActivity(patch, when) {
    var activity = getActivity();
    var key = dateKey(when || new Date());
    var day = activity[key] || { questions: 0, correct: 0, focusMin: 0, typing: 0, tasks: 0, checkin: 0, xp: 0, minutes: 0 };
    Object.keys(patch || {}).forEach(function (k) { day[k] = (day[k] || 0) + (patch[k] || 0); });
    activity[key] = day;
    setJSON(KEYS.activity, activity);
    return day;
  }
  function todayActivity() { return getActivity()[dateKey()] || { questions: 0, correct: 0, focusMin: 0, typing: 0, tasks: 0, checkin: 0, xp: 0, minutes: 0 }; }
  function activeDayKeys() {
    var activity = getActivity();
    return Object.keys(activity).filter(function (k) { return dayScore(activity[k]) > 0; }).sort();
  }
  function legacyActiveDays() {
    var heat = getJSON(KEYS.heatmapLegacy, null);
    if (Array.isArray(heat)) return heat.filter(function (v) { return v > 0; }).length;
    var tracker = getJSON(KEYS.trackerLegacy, null);
    if (Array.isArray(tracker)) return tracker.filter(Boolean).length;
    return 0;
  }
  function currentStreak() {
    var keys = activeDayKeys();
    if (!keys.length) return 0;
    var set = {};
    keys.forEach(function (k) { set[k] = true; });
    var cursor = new Date();
    if (!set[dateKey(cursor)]) cursor = addDays(cursor, -1); // streak survives until end of today
    var streak = 0;
    while (set[dateKey(cursor)]) { streak++; cursor = addDays(cursor, -1); }
    return streak;
  }
  function longestStreak() {
    var keys = activeDayKeys();
    if (!keys.length) return 0;
    var best = 1, run = 1;
    for (var i = 1; i < keys.length; i++) {
      var diff = Math.round((parseKey(keys[i]) - parseKey(keys[i - 1])) / 86400000);
      run = diff === 1 ? run + 1 : 1;
      if (run > best) best = run;
    }
    return best;
  }

  /* ---------- Syllabus data (22 topics) ----------
     practice: quiz.html query for the topic's practice set.   */
  var SYLLABUS = [
    { paper: 1, key: 'rajasthan-art-culture', name: 'Rajasthan Art & Culture', practice: 'paper=paper1' },
    { paper: 1, key: 'rajasthan-history', name: 'Rajasthan History', practice: 'paper=paper1' },
    { paper: 1, key: 'rajasthan-geography', name: 'Rajasthan Geography', practice: 'paper=paper1' },
    { paper: 1, key: 'general-science', name: 'General Science', practice: 'paper=paper1' },
    { paper: 1, key: 'rajasthan-current-affairs', name: 'Rajasthan Current Affairs', practice: 'paper=paper1' },
    { paper: 1, key: 'logical-reasoning', name: 'Logical Reasoning & Analytical Ability', practice: 'paper=paper1' },
    { paper: 1, key: 'decision-making', name: 'Decision Making & Problem Solving', practice: 'paper=paper1' },
    { paper: 1, key: 'mental-ability', name: 'General Mental Ability', practice: 'paper=paper1' },
    { paper: 1, key: 'basic-numeracy', name: 'Basic Numeracy (Class X level)', practice: 'paper=paper1' },
    { paper: 1, key: 'data-interpretation', name: 'Data Interpretation & Data Sufficiency', practice: 'paper=paper1' },
    { paper: 2, key: 'pedagogy', name: 'Pedagogy', practice: 'topic=pedagogy' },
    { paper: 2, key: 'paper2-mental-ability', name: 'Mental Ability & IT Developments', practice: 'topic=fundamentals' },
    { paper: 2, key: 'computer-fundamentals', name: 'Fundamentals of Computer', practice: 'topic=fundamentals' },
    { paper: 2, key: 'data-processing', name: 'Data Processing — MS Word, Excel, PowerPoint, Access', practice: 'topic=office' },
    { paper: 2, key: 'programming-fundamentals', name: 'Programming Fundamentals — C, C++, Java, .NET, Python, AI, ML, Blockchain, OOP', practice: 'topic=programming' },
    { paper: 2, key: 'dsa', name: 'Data Structures & Algorithms', practice: 'topic=dsa' },
    { paper: 2, key: 'computer-organization-os', name: 'Computer Organization & Operating System', practice: 'topic=os' },
    { paper: 2, key: 'networks', name: 'Communication & Network Concepts', practice: 'topic=networks' },
    { paper: 2, key: 'network-security', name: 'Network Security', practice: 'topic=security' },
    { paper: 2, key: 'dbms', name: 'Database Management System', practice: 'topic=dbms' },
    { paper: 2, key: 'system-analysis-design', name: 'System Analysis & Design', practice: 'topic=sad' },
    { paper: 2, key: 'internet-web-iot', name: 'Internet, Web, HTML, XML, Multimedia, E-commerce & IoT Applications', practice: 'topic=web' }
  ];
  var STATUS_WEIGHT = { 'not-started': 0, 'in-progress': 0.5, 'done': 1, 'revision': 1 };

  function getSyllabusState() {
    var state = getJSON(KEYS.syllabus, null);
    if (state && typeof state === 'object' && !Array.isArray(state)) return state;
    // Migrate v1 checkbox progress -> done
    state = {};
    var legacy = getJSON(KEYS.syllabusLegacy, {});
    if (legacy && typeof legacy === 'object') {
      Object.keys(legacy).forEach(function (k) {
        if (legacy[k]) state[k] = { status: 'done', updatedAt: Date.now(), completedAt: Date.now(), migrated: true };
      });
    }
    if (Object.keys(state).length) setJSON(KEYS.syllabus, state);
    return state;
  }
  function syllabusProgress() {
    var state = getSyllabusState();
    function calc(topics) {
      var score = 0, done = 0;
      topics.forEach(function (t) {
        var st = (state[t.key] && state[t.key].status) || 'not-started';
        score += STATUS_WEIGHT[st] || 0;
        if (st === 'done' || st === 'revision') done++;
      });
      return { total: topics.length, done: done, percent: topics.length ? Math.round((score / topics.length) * 100) : 0 };
    }
    return {
      overall: calc(SYLLABUS),
      paper1: calc(SYLLABUS.filter(function (t) { return t.paper === 1; })),
      paper2: calc(SYLLABUS.filter(function (t) { return t.paper === 2; })),
      state: state
    };
  }
  function nextSyllabusTopic() {
    var state = getSyllabusState();
    var inProgress = SYLLABUS.filter(function (t) { return state[t.key] && state[t.key].status === 'in-progress'; })[0];
    if (inProgress) return inProgress;
    return SYLLABUS.filter(function (t) {
      var st = state[t.key] && state[t.key].status;
      return !st || st === 'not-started';
    })[0] || null;
  }
  function revisionDue() {
    var state = getSyllabusState();
    var now = Date.now(), week = 7 * 86400000;
    return SYLLABUS.filter(function (t) {
      var s = state[t.key];
      return s && s.status === 'done' && s.completedAt && (now - s.completedAt) >= week;
    }).map(function (t) {
      return { topic: t, daysAgo: Math.floor((now - state[t.key].completedAt) / 86400000) };
    });
  }

  /* ---------- Quiz aggregates ---------- */
  function quizHistory() {
    var h = getJSON(KEYS.quizHistory, []);
    return Array.isArray(h) ? h : [];
  }
  function topicStats() {
    var s = getJSON(KEYS.topicStats, {});
    return (s && typeof s === 'object' && !Array.isArray(s)) ? s : {};
  }
  function weakTopic(minAttempts) {
    var stats = topicStats(), worst = null;
    Object.keys(stats).forEach(function (label) {
      var s = stats[label], total = (s.correct || 0) + (s.wrong || 0);
      if (total < (minAttempts || 5)) return;
      var acc = total ? s.correct / total : 1;
      if (!worst || acc < worst.accuracy) {
        worst = { label: label, topic: s.topic || '', paper: s.paper || '', correct: s.correct || 0, wrong: s.wrong || 0, total: total, accuracy: acc };
      }
    });
    return worst;
  }
  function overallQuizAccuracy() {
    var stats = topicStats(), c = 0, w = 0;
    Object.keys(stats).forEach(function (k) { c += stats[k].correct || 0; w += stats[k].wrong || 0; });
    return { correct: c, wrong: w, attempted: c + w, accuracy: (c + w) ? Math.round((c / (c + w)) * 100) : null };
  }

  /* ---------- Backup / restore / reset ---------- */
  var BACKUP_KEYS = Object.keys(KEYS).map(function (k) { return KEYS[k]; });
  function exportBackup() {
    var data = { app: 'anudeshak-os', version: 2, exportedAt: new Date().toISOString(), data: {} };
    BACKUP_KEYS.forEach(function (key) {
      var v = lsGet(key);
      if (v != null) data.data[key] = v;
    });
    return data;
  }
  function download(filename, text, type) {
    var blob = new Blob([text], { type: type || 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 800);
  }
  function importBackup(parsed) {
    if (!parsed || parsed.app !== 'anudeshak-os' || !parsed.data || typeof parsed.data !== 'object') {
      throw new Error('Ye Anudeshak OS backup file nahi lagti.');
    }
    var count = 0;
    BACKUP_KEYS.forEach(function (key) {
      if (typeof parsed.data[key] === 'string') { lsSet(key, parsed.data[key]); count++; }
    });
    return count;
  }
  function resetAll() {
    BACKUP_KEYS.forEach(function (key) { lsRemove(key); });
  }

  /* ---------- Ring SVG helper ---------- */
  function ringSVG(size, stroke, percent, centerHTML) {
    var r = (size - stroke) / 2, c = 2 * Math.PI * r;
    var off = c * (1 - clamp(percent || 0, 0, 100) / 100);
    return '<div class="ring-wrap" style="width:' + size + 'px;height:' + size + 'px">' +
      '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true">' +
      '<defs><linearGradient id="aos-grad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#22d3ee"/><stop offset=".55" stop-color="#818cf8"/><stop offset="1" stop-color="#e879f9"/>' +
      '</linearGradient></defs>' +
      '<circle class="ring-bg" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-width="' + stroke + '"/>' +
      '<circle class="ring-fg" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-width="' + stroke + '"' +
      ' stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg>' +
      '<div class="ring-center"><div>' + (centerHTML || '') + '</div></div></div>';
  }

  window.AOS = {
    KEYS: KEYS,
    get: lsGet, set: lsSet, remove: lsRemove, getJSON: getJSON, setJSON: setJSON,
    dateKey: dateKey, parseKey: parseKey, addDays: addDays,
    fmtDate: fmtDate, fmtDuration: fmtDuration, fmtClock: fmtClock,
    esc: esc, shuffle: shuffle, seededRng: seededRng, clamp: clamp, uid: uid, toast: toast,
    getXP: getXP, levelInfo: levelInfo, addXP: addXP,
    getActivity: getActivity, dayScore: dayScore, logActivity: logActivity,
    todayActivity: todayActivity, activeDayKeys: activeDayKeys, legacyActiveDays: legacyActiveDays,
    currentStreak: currentStreak, longestStreak: longestStreak,
    SYLLABUS: SYLLABUS, getSyllabusState: getSyllabusState, syllabusProgress: syllabusProgress,
    nextSyllabusTopic: nextSyllabusTopic, revisionDue: revisionDue,
    quizHistory: quizHistory, topicStats: topicStats, weakTopic: weakTopic,
    overallQuizAccuracy: overallQuizAccuracy,
    exportBackup: exportBackup, importBackup: importBackup, resetAll: resetAll, download: download,
    ringSVG: ringSVG
  };
  window.addXP = addXP; // v1 compatibility
})();
