/* ============================================================
   Anudeshak OS v2 — Practice Engine + Mock Test
   Modes: Topic Practice, Daily Challenge, Wrong-Question
   Notebook, Bookmarks, Full Mock (negative marking -1/3).
   Banks: 479 Rajasthan GK facts (generated MCQs) +
   data/computer-questions.js practice questions.
   ============================================================ */
(function () {
  'use strict';
  var AOS = window.AOS;
  if (!AOS) return;
  var NEG = (window.ANUDESHAK_CONFIG && window.ANUDESHAK_CONFIG.negativeMarking) || (1 / 3);

  /* ---------- Question bank ---------- */
  function buildGK(rng) {
    rng = rng || Math.random;
    var raw = window.RAJASTHAN_GK_DATES || {};
    var out = [];
    Object.keys(raw).forEach(function (category, ci) {
      var items = raw[category] || [];
      var match = category.match(/\((.*?)\)/);
      var type = match ? match[1] : 'vivaran';
      var values = [];
      items.forEach(function (it) { if (values.indexOf(it[1]) === -1) values.push(it[1]); });
      items.forEach(function (item, i) {
        var correct = item[1];
        var distractors = AOS.shuffle(values.filter(function (v) { return v !== correct; }), rng).slice(0, 3);
        if (distractors.length < 3) return;
        var options = AOS.shuffle([correct].concat(distractors), rng);
        out.push({
          id: 'gk-' + ci + '-' + i,
          paper: 'paper1',
          topic: 'gk::' + category,
          topicLabel: category,
          difficulty: 'medium',
          q: item[0] + ' ka sambandhit ' + type + ' kya hai?',
          options: options,
          answer: options.indexOf(correct),
          explanation: '"' + item[0] + '" ka sambandhit ' + type + ' ' + correct + ' hai.',
          source: 'Rajasthan GK'
        });
      });
    });
    return out;
  }
  function buildComputer() {
    var list = window.COMPUTER_QUESTIONS || [];
    return list.map(function (q) {
      return {
        id: q.id, paper: 'paper2', topic: q.topic, topicLabel: q.topicLabel,
        difficulty: q.difficulty || 'medium', q: q.q, options: q.options.slice(),
        answer: q.answer, explanation: q.explanation || '', source: 'Computer Subject'
      };
    });
  }
  var bankCache = null;
  function buildBank(rng) {
    if (!rng && bankCache) return bankCache;
    var bank = buildGK(rng).concat(buildComputer());
    if (!rng) bankCache = bank;
    return bank;
  }
  function snapshot(q, rng) {
    var options = q.options.slice();
    var answer = q.answer;
    if (rng) {
      var correctText = options[answer];
      options = AOS.shuffle(options, rng);
      answer = options.indexOf(correctText);
    }
    return {
      id: q.id, paper: q.paper, topic: q.topic, topicLabel: q.topicLabel,
      difficulty: q.difficulty, q: q.q, options: options, answer: answer,
      explanation: q.explanation || '', source: q.source || ''
    };
  }
  function poolFor(source) {
    var bank = buildBank();
    if (!source || source === 'mixed') return bank;
    if (source === 'paper1' || source === 'paper2') return bank.filter(function (q) { return q.paper === source; });
    return bank.filter(function (q) { return q.topic === source; });
  }
  function computerTopics() {
    var seen = {}, out = [];
    buildComputer().forEach(function (q) {
      if (!seen[q.topic]) { seen[q.topic] = true; out.push({ key: q.topic, label: q.topicLabel }); }
    });
    return out;
  }
  function gkCategories() { return Object.keys(window.RAJASTHAN_GK_DATES || {}); }

  // Exposed for validation/testing
  window.AOS_QUIZ = { buildGK: buildGK, buildComputer: buildComputer, buildBank: buildBank, poolFor: poolFor };

  if (typeof document === 'undefined' || !document.getElementById('quiz-app')) return;

  /* ---------- DOM helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function show(id) { var el = $(id); if (el) el.style.display = ''; }
  function hide(id) { var el = $(id); if (el) el.style.display = 'none'; }
  function showScreen(name) {
    ['home', 'exam', 'result', 'review'].forEach(function (s) {
      var el = $('screen-' + s);
      if (el) el.style.display = s === name ? '' : 'none';
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- State ---------- */
  var session = null;       // active exam session
  var timerId = null;
  var selectedMode = 'practice';
  var lastResult = null;

  function saveSession() {
    if (session) AOS.setJSON(AOS.KEYS.quizSession, session);
  }
  function clearSession() {
    session = null;
    AOS.remove(AOS.KEYS.quizSession);
    stopTimer();
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

  function getWrong() { var w = AOS.getJSON(AOS.KEYS.wrongNotebook, []); return Array.isArray(w) ? w : []; }
  function getBookmarks() { var b = AOS.getJSON(AOS.KEYS.bookmarks, []); return Array.isArray(b) ? b : []; }
  function isBookmarked(id) { return getBookmarks().some(function (b) { return b.id === id; }); }
  function toggleBookmark(q) {
    var list = getBookmarks();
    var idx = list.findIndex(function (b) { return b.id === q.id; });
    if (idx >= 0) { list.splice(idx, 1); AOS.toast('Bookmark hataya gaya', 'fa-bookmark'); }
    else { list.unshift(snapshot(q)); AOS.toast('Bookmark save ho gaya', 'fa-bookmark'); }
    AOS.setJSON(AOS.KEYS.bookmarks, list.slice(0, 300));
    renderHomeStats();
  }

  /* ---------- Legacy migration (v1 rajGK_exam_state) ---------- */
  function migrateLegacy() {
    var legacy = AOS.getJSON(AOS.KEYS.quizLegacy, null);
    if (!legacy) return;
    AOS.remove(AOS.KEYS.quizLegacy);
    if (AOS.getJSON(AOS.KEYS.quizSession, null)) return;
    if (!legacy.questions || !legacy.questions.length) return;
    var questions = legacy.questions.map(function (q, i) {
      return {
        id: q.id || ('legacy-' + i), paper: 'paper1', topic: 'gk::legacy',
        topicLabel: 'Rajasthan GK', difficulty: 'medium', q: q.text || q.q || '',
        options: q.options || [], answer: q.answerIndex != null ? q.answerIndex : q.answer,
        explanation: '', source: 'Rajasthan GK'
      };
    }).filter(function (q) { return q.q && q.options.length === 4; });
    if (!questions.length) return;
    AOS.setJSON(AOS.KEYS.quizSession, {
      mode: 'practice', title: 'Rajasthan GK (purana test resume)',
      questions: questions, answers: legacy.answers || {}, marked: [],
      current: legacy.currentQuestion || 0, instant: false,
      timerSec: legacy.timeRemaining || null, timeLeft: legacy.timeRemaining || null,
      elapsed: 0, startedAt: Date.now()
    });
  }

  /* ---------- Home ---------- */
  function renderHomeStats() {
    var bank = buildBank();
    var acc = AOS.overallQuizAccuracy();
    var daily = AOS.getJSON(AOS.KEYS.daily, null);
    var dailyDone = daily && daily.date === AOS.dateKey();
    $('stat-bank').textContent = bank.length;
    $('stat-bank-sub').textContent = buildGK().length + ' GK + ' + buildComputer().length + ' Computer';
    $('stat-attempts').textContent = AOS.quizHistory().length;
    $('stat-accuracy').textContent = acc.accuracy == null ? '—' : acc.accuracy + '%';
    $('stat-wrong').textContent = getWrong().length;
    $('stat-bookmarks').textContent = getBookmarks().length;
    $('daily-badge').innerHTML = dailyDone
      ? '<span class="chip green"><i class="fa-solid fa-check" aria-hidden="true"></i> Aaj done · ' + (Math.round(daily.score * 100) / 100) + '/' + daily.total + '</span>'
      : '<span class="chip amber">Aaj ka challenge baki hai</span>';
    $('wrong-badge').innerHTML = '<span class="chip ' + (getWrong().length ? 'red' : 'green') + '">' +
      getWrong().length + ' sawal notebook mein</span>';
    $('bookmark-badge').innerHTML = '<span class="chip accent">' + getBookmarks().length + ' bookmarked</span>';
  }

  function renderResumeBanner() {
    var saved = AOS.getJSON(AOS.KEYS.quizSession, null);
    var banner = $('resume-banner');
    if (!saved || !saved.questions || !saved.questions.length) { banner.style.display = 'none'; return; }
    banner.style.display = '';
    $('resume-text').innerHTML = '<strong>Adhoora test mila:</strong> ' + AOS.esc(saved.title || 'Practice') +
      ' · ' + Object.keys(saved.answers || {}).length + '/' + saved.questions.length + ' answered';
  }

  function sourceOptionsHTML(selected) {
    function opt(value, label) {
      return '<option value="' + AOS.esc(value) + '"' + (value === selected ? ' selected' : '') + '>' + AOS.esc(label) + '</option>';
    }
    var html = opt('mixed', 'Mixed — Paper I + Paper II sab') +
      opt('paper1', 'Paper I — Rajasthan GK (sab categories)') +
      opt('paper2', 'Paper II — Computer Subject (sab topics)');
    html += '<optgroup label="Paper II Topics">';
    computerTopics().forEach(function (t) { html += opt(t.key, t.label); });
    html += '</optgroup><optgroup label="Paper I — GK Categories">';
    gkCategories().forEach(function (c) { html += opt('gk::' + c, c); });
    html += '</optgroup>';
    return html;
  }

  function segHTML(id, options, active) {
    return '<div class="seg" id="' + id + '" role="group">' + options.map(function (o) {
      return '<button type="button" data-value="' + o[0] + '"' + (String(o[0]) === String(active) ? ' class="active"' : '') + '>' + o[1] + '</button>';
    }).join('') + '</div>';
  }
  function segValue(id, fallback) {
    var el = document.querySelector('#' + id + ' button.active');
    return el ? el.dataset.value : fallback;
  }
  function bindSeg(id) {
    var root = $(id);
    if (!root) return;
    root.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      root.querySelectorAll('button').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      if (id === 'mock-count') updateMockTimerNote();
    });
  }
  function updateMockTimerNote() {
    var note = $('mock-timer-note');
    if (!note) return;
    var count = parseInt(segValue('mock-count', '50'), 10);
    note.textContent = 'Timer: ' + Math.round(count * 1.2) + ' minute (exam pattern: 100 sawal / 120 minute) · Negative marking: har galat par −1/3';
  }

  var presetSource = 'mixed';
  function renderSetup() {
    document.querySelectorAll('.mode-card').forEach(function (card) {
      card.classList.toggle('selected', card.dataset.mode === selectedMode);
    });
    var panel = $('setup-panel');
    var html = '';
    if (selectedMode === 'practice') {
      html = '<h3 style="margin-bottom:16px"><i class="fa-solid fa-brain" aria-hidden="true"></i> Topic Practice setup</h3>' +
        '<div class="setup-grid">' +
        '<div class="field"><label class="label" for="practice-source">Paper / Topic</label>' +
        '<select class="select" id="practice-source">' + sourceOptionsHTML(presetSource) + '</select></div>' +
        '<div class="field"><span class="label">Kitne sawal?</span>' + segHTML('practice-count', [[10, '10'], [20, '20'], [30, '30'], [50, '50']], 20) + '</div>' +
        '<div class="field"><label class="label" for="practice-timer">Timer</label>' +
        '<select class="select" id="practice-timer"><option value="0">No timer — araam se seekho</option>' +
        '<option value="60">1 minute / sawal</option><option value="30">30 second / sawal (speed mode)</option></select></div>' +
        '</div>' +
        '<div class="switch-row"><span><strong>Instant feedback</strong><br><span class="muted small">Har sawal par turant sahi/galat + explanation</span></span>' +
        '<label class="switch"><input type="checkbox" id="practice-instant" checked><span class="track"></span></label></div>' +
        '<button class="btn btn-primary btn-block" id="start-btn" type="button"><i class="fa-solid fa-play" aria-hidden="true"></i> Practice shuru karo</button>';
    } else if (selectedMode === 'daily') {
      var daily = AOS.getJSON(AOS.KEYS.daily, null);
      var done = daily && daily.date === AOS.dateKey();
      html = '<h3 style="margin-bottom:10px"><i class="fa-solid fa-calendar-day" aria-hidden="true"></i> Daily Challenge — ' + AOS.fmtDate(Date.now()) + '</h3>' +
        '<p class="muted" style="line-height:1.7;margin-bottom:16px">Aaj ke 20 sawal date se fixed hain — Paper I + Paper II mixed. ' +
        'Instant feedback ke saath. Pehli baar complete karne par <strong>+20 XP bonus</strong>.' +
        (done ? '<br><span class="chip green" style="margin-top:8px">Aaj complete · Score ' + (Math.round(daily.score * 100) / 100) + '/' + daily.total + ' — dobara practice kar sakte ho</span>' : '') + '</p>' +
        '<button class="btn btn-primary btn-block" id="start-btn" type="button"><i class="fa-solid fa-bolt" aria-hidden="true"></i> ' +
        (done ? 'Daily Challenge dobara khelo' : 'Aaj ka challenge shuru karo') + '</button>';
    } else if (selectedMode === 'wrong') {
      var wrong = getWrong();
      html = '<h3 style="margin-bottom:10px"><i class="fa-solid fa-book-open" aria-hidden="true"></i> Wrong-Question Notebook</h3>' +
        '<p class="muted" style="line-height:1.7;margin-bottom:16px">Jo sawal galat hote hain, wo apne aap yahan collect ho jate hain. ' +
        'Retry mein sahi karoge to notebook se hat jayega — yahi asli revision hai.</p>' +
        (wrong.length
          ? '<div class="btn-row"><button class="btn btn-primary" id="start-btn" type="button"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i> ' +
            Math.min(wrong.length, 30) + ' sawal retry karo</button>' +
            '<button class="btn btn-ghost" id="toggle-list-btn" type="button">List dekho (' + wrong.length + ')</button>' +
            '<button class="btn btn-danger" id="clear-list-btn" type="button">Notebook saaf karo</button></div>' +
            '<div id="saved-list" style="display:none;margin-top:18px"></div>'
          : '<div class="empty"><i class="fa-solid fa-circle-check" aria-hidden="true"></i><h3>Notebook khaali hai</h3>' +
            '<p>Abhi koi galat sawal collect nahi hua. Practice karo — galtiyan yahan aayengi, phir unhe harao.</p></div>');
    } else if (selectedMode === 'bookmarks') {
      var marks = getBookmarks();
      html = '<h3 style="margin-bottom:10px"><i class="fa-solid fa-bookmark" aria-hidden="true"></i> Bookmarks</h3>' +
        '<p class="muted" style="line-height:1.7;margin-bottom:16px">Test ke dauraan bookmark kiye gaye sawal yahan milte hain.</p>' +
        (marks.length
          ? '<div class="btn-row"><button class="btn btn-primary" id="start-btn" type="button"><i class="fa-solid fa-play" aria-hidden="true"></i> ' +
            Math.min(marks.length, 30) + ' bookmarked sawal practice karo</button>' +
            '<button class="btn btn-ghost" id="toggle-list-btn" type="button">List dekho (' + marks.length + ')</button>' +
            '<button class="btn btn-danger" id="clear-list-btn" type="button">Bookmarks saaf karo</button></div>' +
            '<div id="saved-list" style="display:none;margin-top:18px"></div>'
          : '<div class="empty"><i class="fa-solid fa-bookmark" aria-hidden="true"></i><h3>Koi bookmark nahi</h3>' +
            '<p>Practice ya mock ke dauraan kisi sawal par bookmark dabao, wo yahan save ho jayega.</p></div>');
    } else if (selectedMode === 'mock') {
      html = '<h3 style="margin-bottom:16px"><i class="fa-solid fa-file-pen" aria-hidden="true"></i> Mock Test setup</h3>' +
        '<div class="setup-grid">' +
        '<div class="field"><label class="label" for="mock-paper">Paper</label>' +
        '<select class="select" id="mock-paper"><option value="mixed">Mixed (Paper I + II)</option>' +
        '<option value="paper1">Paper I — Rajasthan GK</option>' +
        '<option value="paper2">Paper II — Computer Subject</option></select></div>' +
        '<div class="field"><span class="label">Kitne sawal?</span>' + segHTML('mock-count', [[25, '25'], [50, '50'], [100, '100 · Full']], 50) + '</div>' +
        '</div>' +
        '<p class="muted small" id="mock-timer-note" style="margin-bottom:16px;line-height:1.7"></p>' +
        '<p class="muted small" style="margin-bottom:16px;line-height:1.7">Exam jaisa mahaul: instant feedback nahi milega, ' +
        'mark-for-review aur palette milega. Ye practice questions hain, previous-year paper nahi.</p>' +
        '<button class="btn btn-primary btn-block" id="start-btn" type="button"><i class="fa-solid fa-file-pen" aria-hidden="true"></i> Mock test shuru karo</button>';
    }
    panel.innerHTML = html;
    bindSeg('practice-count');
    bindSeg('mock-count');
    updateMockTimerNote();

    var startBtn = $('start-btn');
    if (startBtn) startBtn.addEventListener('click', startSelected);
    var toggleBtn = $('toggle-list-btn');
    if (toggleBtn) toggleBtn.addEventListener('click', function () {
      var list = $('saved-list');
      var open = list.style.display === 'none';
      list.style.display = open ? '' : 'none';
      if (open) renderSavedList(selectedMode === 'wrong' ? getWrong() : getBookmarks(), selectedMode);
    });
    var clearBtn = $('clear-list-btn');
    if (clearBtn) clearBtn.addEventListener('click', function () {
      var isWrong = selectedMode === 'wrong';
      if (!window.confirm(isWrong ? 'Wrong notebook ke saare sawal hata dein?' : 'Saare bookmarks hata dein?')) return;
      AOS.setJSON(isWrong ? AOS.KEYS.wrongNotebook : AOS.KEYS.bookmarks, []);
      renderHomeStats(); renderSetup();
      AOS.toast('Saaf ho gaya', 'fa-trash');
    });
  }

  function renderSavedList(items, mode) {
    var root = $('saved-list');
    if (!root) return;
    root.innerHTML = items.map(function (q, i) {
      return '<div class="review-item"><div class="q-meta"><span class="chip accent">' + AOS.esc(q.topicLabel || '') + '</span>' +
        (q.timesWrong ? '<span class="chip red">' + q.timesWrong + ' baar galat</span>' : '') + '</div>' +
        '<p class="q-text" style="font-size:15px">' + AOS.esc(q.q) + '</p>' +
        '<div class="review-opt is-correct"><i class="fa-solid fa-check" aria-hidden="true"></i> ' + AOS.esc(q.options[q.answer]) + '</div>' +
        (q.explanation ? '<p class="muted small" style="line-height:1.65;margin:8px 0">' + AOS.esc(q.explanation) + '</p>' : '') +
        '<button class="btn btn-ghost btn-sm" type="button" data-remove="' + i + '"><i class="fa-solid fa-trash" aria-hidden="true"></i> Hatao</button></div>';
    }).join('') || '<p class="muted">List khaali hai.</p>';
    root.querySelectorAll('[data-remove]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = mode === 'wrong' ? AOS.KEYS.wrongNotebook : AOS.KEYS.bookmarks;
        var list = AOS.getJSON(key, []);
        list.splice(parseInt(btn.dataset.remove, 10), 1);
        AOS.setJSON(key, list);
        renderHomeStats(); renderSetup();
      });
    });
  }

  function renderHistory() {
    var history = AOS.quizHistory();
    var root = $('history-list');
    if (!history.length) {
      root.innerHTML = '<div class="empty"><i class="fa-solid fa-clock-rotate-left" aria-hidden="true"></i>' +
        '<h3>Koi attempt nahi hai</h3><p>Upar se pehla practice ya mock shuru karo — history aur trend yahan banege.</p></div>';
      $('mock-trend-wrap').style.display = 'none';
      return;
    }
    root.innerHTML = history.slice(-8).reverse().map(function (h) {
      return '<div class="history-row"><span class="h-main"><span class="h-title">' + AOS.esc(h.title || h.mode) + '</span>' +
        '<span class="h-sub" style="display:block">' + AOS.fmtDate(h.ts) + ' · ' + h.correct + ' sahi · ' + h.wrong +
        ' galat · ' + h.skipped + ' skipped · Accuracy ' + h.accuracy + '% · ' + AOS.fmtDuration(h.durationSec) + '</span></span>' +
        '<span class="chip ' + (h.score >= 0 ? 'accent' : 'red') + '">' + (Math.round(h.score * 100) / 100) + ' / ' + h.total + '</span></div>';
    }).join('');
    var mocks = history.filter(function (h) { return h.mode === 'mock'; }).slice(-10);
    if (mocks.length) {
      $('mock-trend-wrap').style.display = '';
      $('mock-trend').innerHTML = mocks.map(function (h) {
        var pct = h.total ? (h.score / h.total) * 100 : 0;
        var height = Math.max(6, Math.abs(pct));
        return '<div class="trend-bar' + (pct < 0 ? ' neg' : '') + '" style="height:' + height + '%" title="' +
          AOS.esc(AOS.fmtDate(h.ts)) + ': ' + (Math.round(h.score * 100) / 100) + '/' + h.total + '"></div>';
      }).join('');
      var best = mocks.reduce(function (m, h) { return Math.max(m, h.total ? h.score / h.total : 0); }, -1);
      $('mock-trend-note').textContent = 'Pichhle ' + mocks.length + ' mocks · Best score: ' + Math.round(best * 100) + '%';
    } else {
      $('mock-trend-wrap').style.display = 'none';
    }
  }

  /* ---------- Start sessions ---------- */
  function startSession(config) {
    session = {
      mode: config.mode, title: config.title,
      questions: config.questions, answers: {}, marked: [],
      current: 0, instant: !!config.instant,
      timerSec: config.timerSec || null,
      timeLeft: config.timerSec || null,
      elapsed: 0, startedAt: Date.now()
    };
    saveSession();
    enterExam();
  }

  function startSelected() {
    if (selectedMode === 'practice') {
      var source = $('practice-source').value;
      var count = parseInt(segValue('practice-count', '20'), 10);
      var perQ = parseInt($('practice-timer').value, 10);
      var pool = poolFor(source);
      if (!pool.length) { AOS.toast('Is topic mein sawal nahi mile', 'fa-triangle-exclamation'); return; }
      var picked = AOS.shuffle(pool).slice(0, Math.min(count, pool.length));
      var label = source === 'mixed' ? 'Mixed Practice'
        : source === 'paper1' ? 'Paper I — Rajasthan GK'
        : source === 'paper2' ? 'Paper II — Computer Subject'
        : (picked[0] ? picked[0].topicLabel : 'Topic Practice');
      startSession({
        mode: 'practice', title: label,
        questions: picked.map(function (q) { return snapshot(q, Math.random); }),
        instant: $('practice-instant').checked,
        timerSec: perQ ? perQ * picked.length : null
      });
    } else if (selectedMode === 'daily') {
      var rng = AOS.seededRng('daily-' + AOS.dateKey());
      var bank = buildBank(rng);
      var dailyPicked = AOS.shuffle(bank, rng).slice(0, 20);
      startSession({
        mode: 'daily', title: 'Daily Challenge · ' + AOS.fmtDate(Date.now()),
        questions: dailyPicked.map(function (q) { return snapshot(q); }),
        instant: true, timerSec: null
      });
    } else if (selectedMode === 'wrong' || selectedMode === 'bookmarks') {
      var items = selectedMode === 'wrong' ? getWrong() : getBookmarks();
      if (!items.length) return;
      var chosen = AOS.shuffle(items).slice(0, 30);
      startSession({
        mode: selectedMode,
        title: selectedMode === 'wrong' ? 'Wrong-Question Notebook Retry' : 'Bookmarks Practice',
        questions: chosen.map(function (q) { return snapshot(q, Math.random); }),
        instant: true, timerSec: null
      });
    } else if (selectedMode === 'mock') {
      var paper = $('mock-paper').value;
      var mockCount = parseInt(segValue('mock-count', '50'), 10);
      var mockPool = poolFor(paper);
      var mockPicked = AOS.shuffle(mockPool).slice(0, Math.min(mockCount, mockPool.length));
      var paperLabel = paper === 'mixed' ? 'Mixed Mock' : paper === 'paper1' ? 'Paper I Mock' : 'Paper II Mock';
      startSession({
        mode: 'mock', title: paperLabel + ' · ' + mockPicked.length + ' sawal',
        questions: mockPicked.map(function (q) { return snapshot(q, Math.random); }),
        instant: false, timerSec: Math.round(mockPicked.length * 1.2) * 60
      });
    }
  }

  /* ---------- Exam screen ---------- */
  function enterExam() {
    showScreen('exam');
    $('exam-title').textContent = session.title;
    buildPalette();
    renderQuestion();
    startTimer();
  }
  function startTimer() {
    stopTimer();
    updateTimerUI();
    timerId = setInterval(function () {
      if (!session) return;
      session.elapsed++;
      if (session.timerSec) {
        session.timeLeft--;
        if (session.timeLeft <= 0) {
          session.timeLeft = 0;
          updateTimerUI();
          AOS.toast('Samay samapt! Test submit ho raha hai', 'fa-hourglass-end');
          finishExam(true);
          return;
        }
      }
      updateTimerUI();
      if (session.elapsed % 5 === 0) saveSession();
    }, 1000);
  }
  function updateTimerUI() {
    var el = $('exam-timer');
    if (!el || !session) return;
    if (session.timerSec) {
      el.innerHTML = '<i class="fa-solid fa-hourglass-half" aria-hidden="true"></i> ' + AOS.fmtClock(session.timeLeft);
      el.classList.toggle('low', session.timeLeft <= 60);
    } else {
      el.innerHTML = '<i class="fa-solid fa-stopwatch" aria-hidden="true"></i> ' + AOS.fmtClock(session.elapsed);
      el.classList.remove('low');
    }
  }
  function answeredCount() { return Object.keys(session.answers).length; }

  function buildPalette() {
    var root = $('palette');
    root.innerHTML = session.questions.map(function (_, i) {
      return '<button type="button" class="palette-btn" data-q="' + i + '" aria-label="Sawal ' + (i + 1) + '">' + (i + 1) + '</button>';
    }).join('');
    root.querySelectorAll('.palette-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { goTo(parseInt(btn.dataset.q, 10)); });
    });
    updatePalette();
  }
  function updatePalette() {
    document.querySelectorAll('#palette .palette-btn').forEach(function (btn, i) {
      btn.classList.toggle('answered', session.answers[i] != null);
      btn.classList.toggle('marked', session.marked.indexOf(i) !== -1);
      btn.classList.toggle('current', i === session.current);
    });
    var pct = session.questions.length ? (answeredCount() / session.questions.length) * 100 : 0;
    $('exam-progress-fill').style.width = pct + '%';
    $('exam-progress-text').textContent = answeredCount() + ' / ' + session.questions.length + ' answered';
  }

  function renderQuestion() {
    var q = session.questions[session.current];
    var chosen = session.answers[session.current];
    var locked = session.instant && chosen != null;
    $('q-counter').textContent = 'Sawal ' + (session.current + 1) + ' / ' + session.questions.length;
    $('q-meta').innerHTML =
      '<span class="chip accent">' + AOS.esc(q.topicLabel || '') + '</span>' +
      '<span class="chip">' + (q.paper === 'paper1' ? 'Paper I' : 'Paper II') + '</span>' +
      '<span class="chip">' + AOS.esc(q.difficulty || 'medium') + '</span>' +
      '<span class="chip">+1 sahi · −1/3 galat</span>';
    $('q-text').textContent = q.q;
    var letters = ['A', 'B', 'C', 'D'];
    $('options').innerHTML = q.options.map(function (opt, i) {
      var cls = 'option-btn';
      if (locked) {
        if (i === q.answer) cls += ' correct';
        else if (i === chosen) cls += ' wrong';
      } else if (i === chosen) cls += ' selected';
      return '<button type="button" class="' + cls + '" data-opt="' + i + '"' + (locked ? ' disabled' : '') + '>' +
        '<span class="opt-letter">' + letters[i] + '</span><span>' + AOS.esc(opt) + '</span></button>';
    }).join('');
    $('options').querySelectorAll('.option-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { selectOption(parseInt(btn.dataset.opt, 10)); });
    });
    var feedback = $('feedback');
    if (locked) {
      var good = chosen === q.answer;
      feedback.className = 'feedback show ' + (good ? 'good' : 'bad');
      feedback.innerHTML = '<strong>' + (good ? 'Sahi jawab! +1 mark' : 'Galat jawab · −1/3 mark') + '</strong>' +
        (good ? '' : 'Sahi jawab: <strong style="display:inline">' + AOS.esc(q.options[q.answer]) + '</strong><br>') +
        AOS.esc(q.explanation || '');
    } else {
      feedback.className = 'feedback';
      feedback.innerHTML = '';
    }
    var bookmarkBtn = $('bookmark-btn');
    var marked = isBookmarked(q.id);
    bookmarkBtn.innerHTML = '<i class="fa-' + (marked ? 'solid' : 'regular') + ' fa-bookmark" aria-hidden="true"></i> ' +
      (marked ? 'Bookmarked' : 'Bookmark');
    var markBtn = $('mark-btn');
    var isMarked = session.marked.indexOf(session.current) !== -1;
    markBtn.innerHTML = '<i class="fa-solid fa-flag" aria-hidden="true"></i> ' + (isMarked ? 'Marked hai' : 'Review ke liye mark');
    markBtn.classList.toggle('btn-danger', isMarked);
    $('prev-btn').disabled = session.current === 0;
    $('next-btn').innerHTML = session.current === session.questions.length - 1
      ? 'Aakhri sawal' : 'Agla sawal <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>';
    updatePalette();
  }

  function selectOption(i) {
    if (!session) return;
    if (session.instant && session.answers[session.current] != null) return;
    session.answers[session.current] = i;
    saveSession();
    renderQuestion();
  }
  function goTo(i) {
    if (!session) return;
    session.current = AOS.clamp(i, 0, session.questions.length - 1);
    saveSession();
    renderQuestion();
  }

  /* ---------- Submit / result ---------- */
  function requestSubmit() {
    if (!session) return;
    var answered = answeredCount();
    var skipped = session.questions.length - answered;
    $('confirm-text').innerHTML =
      '<strong>' + AOS.esc(session.title) + '</strong><br>' +
      answered + ' answered · ' + skipped + ' skipped · ' + session.marked.length + ' marked for review<br>' +
      '<span class="muted small">Scoring: sahi +1, galat −1/3, skipped 0. Submit ke baad jawab nahi badal sakte.</span>';
    var modal = $('confirm-modal');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    $('confirm-submit-btn').focus();
  }
  function closeConfirm() {
    var modal = $('confirm-modal');
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function computeResult() {
    var correct = 0, wrong = 0, skipped = 0, topicMap = {};
    session.questions.forEach(function (q, i) {
      var a = session.answers[i];
      var label = q.topicLabel || 'General';
      if (!topicMap[label]) topicMap[label] = { correct: 0, wrong: 0, skipped: 0, total: 0 };
      topicMap[label].total++;
      if (a == null) { skipped++; topicMap[label].skipped++; }
      else if (a === q.answer) { correct++; topicMap[label].correct++; }
      else { wrong++; topicMap[label].wrong++; }
    });
    var total = session.questions.length;
    var attempted = correct + wrong;
    return {
      mode: session.mode, title: session.title, ts: Date.now(),
      total: total, correct: correct, wrong: wrong, skipped: skipped,
      score: Math.round((correct - wrong * NEG) * 100) / 100,
      accuracy: attempted ? Math.round((correct / attempted) * 100) : 0,
      durationSec: session.elapsed,
      avgSec: total ? Math.round(session.elapsed / total) : 0,
      topicMap: topicMap
    };
  }

  function persistResult(result) {
    // History
    var history = AOS.quizHistory();
    history.push({
      mode: result.mode, title: result.title, ts: result.ts, total: result.total,
      correct: result.correct, wrong: result.wrong, skipped: result.skipped,
      score: result.score, accuracy: result.accuracy, durationSec: result.durationSec
    });
    AOS.setJSON(AOS.KEYS.quizHistory, history.slice(-100));

    // Topic stats + wrong notebook
    var stats = AOS.topicStats();
    var notebook = getWrong();
    session.questions.forEach(function (q, i) {
      var a = session.answers[i];
      if (a == null) return;
      var label = q.topicLabel || 'General';
      if (!stats[label]) stats[label] = { correct: 0, wrong: 0, topic: q.topic && q.topic.indexOf('gk::') !== 0 ? q.topic : '', paper: q.paper };
      var nbIdx = notebook.findIndex(function (n) { return n.id === q.id; });
      if (a === q.answer) {
        stats[label].correct++;
        if (nbIdx >= 0) notebook.splice(nbIdx, 1); // galti sudhar gayi
      } else {
        stats[label].wrong++;
        if (nbIdx >= 0) {
          notebook[nbIdx].timesWrong = (notebook[nbIdx].timesWrong || 1) + 1;
          notebook[nbIdx].lastWrongAt = Date.now();
        } else {
          var snap = snapshot(q);
          snap.timesWrong = 1;
          snap.lastWrongAt = Date.now();
          notebook.unshift(snap);
        }
      }
    });
    AOS.setJSON(AOS.KEYS.topicStats, stats);
    AOS.setJSON(AOS.KEYS.wrongNotebook, notebook.slice(0, 300));

    // Daily challenge record + bonus
    var xp = result.mode === 'mock' ? result.correct * 3 : result.correct * 2;
    if (result.mode === 'daily') {
      var prev = AOS.getJSON(AOS.KEYS.daily, null);
      if (!prev || prev.date !== AOS.dateKey()) {
        xp += 20;
        AOS.setJSON(AOS.KEYS.daily, { date: AOS.dateKey(), score: result.score, total: result.total, ts: Date.now() });
      }
    }
    AOS.logActivity({
      questions: result.correct + result.wrong,
      correct: result.correct,
      minutes: Math.round(result.durationSec / 60)
    });
    if (xp > 0) AOS.addXP(xp);
    result.xpEarned = xp;
  }

  function finishExam(auto) {
    if (!session) return;
    closeConfirm();
    stopTimer();
    var result = computeResult();
    var finishedQuestions = session.questions;
    var finishedAnswers = session.answers;
    persistResult(result);
    lastResult = { result: result, questions: finishedQuestions, answers: finishedAnswers };
    clearSession();
    renderResult(auto);
    showScreen('result');
    renderHomeStats();
    renderHistory();
    renderResumeBanner();
  }

  function renderResult(auto) {
    var r = lastResult.result;
    var pct = r.total ? Math.round((r.score / r.total) * 100) : 0;
    $('result-title').textContent = r.title;
    $('result-score').textContent = (Math.round(r.score * 100) / 100) + ' / ' + r.total;
    $('result-sub').innerHTML = (auto ? 'Samay samapt hone par auto-submit hua. ' : '') +
      'Score percent: <strong>' + pct + '%</strong> · Negative marking (−1/3) ke saath · +' + (r.xpEarned || 0) + ' XP mila';
    $('res-correct').textContent = r.correct;
    $('res-wrong').textContent = r.wrong;
    $('res-skipped').textContent = r.skipped;
    $('res-accuracy').textContent = r.accuracy + '%';
    $('res-time').textContent = AOS.fmtDuration(r.durationSec);
    $('res-avg').textContent = r.avgSec + ' sec/sawal';

    // Self-comparison (honest: only vs own past attempts, no fake percentile)
    var past = AOS.quizHistory().filter(function (h) { return h.mode === r.mode && h.ts !== r.ts; });
    var compare = $('result-compare');
    if (past.length) {
      var pastPct = past.map(function (h) { return h.total ? (h.score / h.total) * 100 : 0; });
      var bestPast = Math.max.apply(null, pastPct);
      var avgPast = pastPct.reduce(function (s, v) { return s + v; }, 0) / pastPct.length;
      compare.innerHTML = 'Apne pichhle ' + past.length + ' ' + AOS.esc(r.mode) + ' attempts se tulna: ' +
        'average <strong>' + Math.round(avgPast) + '%</strong>, best <strong>' + Math.round(bestPast) + '%</strong>. ' +
        (pct >= bestPast ? 'Ye tumhara naya best hai!' : pct >= avgPast ? 'Average se upar ho — momentum banao.' : 'Average se neeche — wrong notebook revise karke dobara try karo.');
    } else {
      compare.textContent = 'Ye is mode ka tumhara pehla attempt hai — agle attempts se tulna yahan dikhegi.';
    }

    var labels = Object.keys(r.topicMap).sort(function (a, b) {
      var ta = r.topicMap[a], tb = r.topicMap[b];
      var accA = (ta.correct + ta.wrong) ? ta.correct / (ta.correct + ta.wrong) : 1;
      var accB = (tb.correct + tb.wrong) ? tb.correct / (tb.correct + tb.wrong) : 1;
      return accA - accB;
    });
    $('result-topics').innerHTML = labels.map(function (label) {
      var t = r.topicMap[label];
      var attempted = t.correct + t.wrong;
      var acc = attempted ? Math.round((t.correct / attempted) * 100) : 0;
      return '<div class="bar-row"><span class="bar-name" title="' + AOS.esc(label) + '">' + AOS.esc(label) + '</span>' +
        '<span class="progress"><span class="progress-fill" style="display:block;width:' + acc + '%"></span></span>' +
        '<span class="bar-num">' + t.correct + '/' + t.total + ' · ' + acc + '%</span></div>';
    }).join('');
    renderReview();
  }

  function renderReview() {
    var root = $('review-list');
    root.innerHTML = lastResult.questions.map(function (q, i) {
      var a = lastResult.answers[i];
      var badge = a == null ? '<span class="chip">Skipped · 0</span>'
        : a === q.answer ? '<span class="chip green">Sahi · +1</span>'
        : '<span class="chip red">Galat · −1/3</span>';
      var opts = q.options.map(function (opt, oi) {
        var cls = 'review-opt';
        var mark = '';
        if (oi === q.answer) { cls += ' is-correct'; mark = '<i class="fa-solid fa-check" aria-hidden="true"></i>'; }
        else if (oi === a) { cls += ' is-wrong'; mark = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>'; }
        return '<div class="' + cls + '">' + mark + '<span>' + AOS.esc(opt) + '</span></div>';
      }).join('');
      return '<div class="review-item"><div class="q-meta"><span class="chip accent">' + AOS.esc(q.topicLabel || '') + '</span>' + badge + '</div>' +
        '<p class="q-text">Q' + (i + 1) + '. ' + AOS.esc(q.q) + '</p>' + opts +
        (q.explanation ? '<p class="muted small" style="line-height:1.7;margin-top:10px"><strong>Explanation:</strong> ' + AOS.esc(q.explanation) + '</p>' : '') +
        '</div>';
    }).join('');
  }

  function exportResult() {
    if (!lastResult) return;
    var r = lastResult.result;
    var lines = [
      'Anudeshak OS — ' + r.title,
      'Date: ' + new Date(r.ts).toLocaleString('hi-IN'),
      'Score: ' + r.score + ' / ' + r.total + ' (negative marking -1/3 ke saath)',
      'Sahi: ' + r.correct + ' · Galat: ' + r.wrong + ' · Skipped: ' + r.skipped,
      'Accuracy: ' + r.accuracy + '% · Samay: ' + AOS.fmtDuration(r.durationSec),
      ''
    ];
    lastResult.questions.forEach(function (q, i) {
      var a = lastResult.answers[i];
      lines.push('Q' + (i + 1) + '. ' + q.q);
      q.options.forEach(function (opt, oi) {
        lines.push('  ' + 'ABCD'[oi] + ') ' + opt +
          (oi === q.answer ? '  [Sahi jawab]' : '') +
          (oi === a && oi !== q.answer ? '  [Tumhara jawab]' : ''));
      });
      if (a == null) lines.push('  [Skipped]');
      if (q.explanation) lines.push('  Explanation: ' + q.explanation);
      lines.push('');
    });
    AOS.download('anudeshak-result-' + AOS.dateKey() + '.txt', lines.join('\n'), 'text/plain');
    AOS.toast('Result export ho gaya', 'fa-download');
  }

  /* ---------- Wire up ---------- */
  function init() {
    migrateLegacy();
    var params = new URLSearchParams(window.location.search);
    if (params.get('topic')) { presetSource = params.get('topic'); selectedMode = 'practice'; }
    else if (params.get('gk')) { presetSource = 'gk::' + params.get('gk'); selectedMode = 'practice'; }
    else if (params.get('paper')) { presetSource = params.get('paper'); selectedMode = 'practice'; }
    var modeParam = params.get('mode');
    if (['practice', 'daily', 'wrong', 'bookmarks', 'mock'].indexOf(modeParam) !== -1) selectedMode = modeParam;

    document.querySelectorAll('.mode-card').forEach(function (card) {
      card.addEventListener('click', function () {
        selectedMode = card.dataset.mode;
        renderSetup();
        $('setup-panel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    $('resume-btn').addEventListener('click', function () {
      var saved = AOS.getJSON(AOS.KEYS.quizSession, null);
      if (saved && saved.questions && saved.questions.length) { session = saved; enterExam(); }
    });
    $('discard-btn').addEventListener('click', function () {
      if (!window.confirm('Adhoora test discard kar dein?')) return;
      AOS.remove(AOS.KEYS.quizSession);
      renderResumeBanner();
    });

    $('prev-btn').addEventListener('click', function () { goTo(session.current - 1); });
    $('next-btn').addEventListener('click', function () { goTo(session.current + 1); });
    $('bookmark-btn').addEventListener('click', function () {
      toggleBookmark(session.questions[session.current]);
      renderQuestion();
    });
    $('mark-btn').addEventListener('click', function () {
      var idx = session.marked.indexOf(session.current);
      if (idx >= 0) session.marked.splice(idx, 1); else session.marked.push(session.current);
      saveSession(); renderQuestion();
    });
    $('clear-answer-btn').addEventListener('click', function () {
      if (session.instant && session.answers[session.current] != null) {
        AOS.toast('Instant feedback mode mein jawab lock ho jata hai', 'fa-lock');
        return;
      }
      delete session.answers[session.current];
      saveSession(); renderQuestion();
    });
    $('submit-btn').addEventListener('click', requestSubmit);
    $('exit-btn').addEventListener('click', function () {
      saveSession();
      stopTimer();
      session = null;
      showScreen('home');
      renderResumeBanner(); renderHomeStats(); renderSetup(); renderHistory();
      AOS.toast('Test save ho gaya — kabhi bhi resume karo', 'fa-floppy-disk');
    });
    $('confirm-cancel-btn').addEventListener('click', closeConfirm);
    $('confirm-submit-btn').addEventListener('click', function () { finishExam(false); });
    $('confirm-modal').addEventListener('click', function (e) { if (e.target === this) closeConfirm(); });

    $('review-btn').addEventListener('click', function () { showScreen('review'); });
    $('back-result-btn').addEventListener('click', function () { showScreen('result'); });
    $('print-btn').addEventListener('click', function () {
      show('screen-review');
      window.print();
      setTimeout(function () { hide('screen-review'); }, 400);
    });
    $('export-btn').addEventListener('click', exportResult);
    $('retry-btn').addEventListener('click', function () {
      if (!lastResult) return;
      startSession({
        mode: lastResult.result.mode, title: lastResult.result.title,
        questions: lastResult.questions.map(function (q) { return snapshot(q, Math.random); }),
        instant: lastResult.result.mode !== 'mock',
        timerSec: lastResult.result.mode === 'mock' ? Math.round(lastResult.questions.length * 1.2) * 60 : null
      });
    });
    $('home-btn').addEventListener('click', function () {
      showScreen('home');
      renderHomeStats(); renderSetup(); renderHistory(); renderResumeBanner();
    });
    $('wrong-revise-btn').addEventListener('click', function () {
      selectedMode = 'wrong';
      showScreen('home');
      renderSetup();
    });

    document.addEventListener('keydown', function (e) {
      if (!session || $('screen-exam').style.display === 'none') return;
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
      if ($('confirm-modal').classList.contains('open')) {
        if (e.key === 'Escape') closeConfirm();
        return;
      }
      var key = e.key.toLowerCase();
      if (key >= '1' && key <= '4') selectOption(parseInt(key, 10) - 1);
      else if (key >= 'a' && key <= 'd') selectOption(key.charCodeAt(0) - 97);
      else if (key === 'arrowright') goTo(session.current + 1);
      else if (key === 'arrowleft') goTo(session.current - 1);
      else if (key === 'm') $('mark-btn').click();
      else if (key === 'b') $('bookmark-btn').click();
    });

    renderHomeStats();
    renderSetup();
    renderHistory();
    renderResumeBanner();

    if (params.get('resume') === '1') {
      var saved = AOS.getJSON(AOS.KEYS.quizSession, null);
      if (saved && saved.questions && saved.questions.length) { session = saved; enterExam(); }
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
