/* ============================================================
   Anudeshak OS v2 — App shell + Dashboard (Command Center)
   ============================================================ */
(function () {
  'use strict';
  var AOS = window.AOS;
  if (!AOS) return;

  /* ---------- Theme ---------- */
  function applyThemeIcon() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    var light = document.documentElement.getAttribute('data-theme') === 'light';
    btn.innerHTML = '<i class="fa-solid ' + (light ? 'fa-sun' : 'fa-moon') + '" aria-hidden="true"></i>';
  }
  function initTheme() {
    var btn = document.getElementById('theme-toggle');
    applyThemeIcon();
    if (!btn) return;
    btn.addEventListener('click', function () {
      var light = document.documentElement.getAttribute('data-theme') === 'light';
      if (light) {
        document.documentElement.removeAttribute('data-theme');
        AOS.set(AOS.KEYS.theme, 'dark');
      } else {
        document.documentElement.setAttribute('data-theme', 'light');
        AOS.set(AOS.KEYS.theme, 'light');
      }
      applyThemeIcon();
    });
  }

  /* ---------- Sidebar / modal ---------- */
  function initShell() {
    var sidebar = document.getElementById('sidebar');
    var scrim = document.getElementById('scrim');
    var menuBtn = document.getElementById('menu-btn');
    function setSidebar(open) {
      if (!sidebar) return;
      sidebar.classList.toggle('open', open);
      if (scrim) scrim.classList.toggle('show', open);
      if (menuBtn) {
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute('aria-label', open ? 'Menu band karo' : 'Menu kholo');
      }
    }
    if (menuBtn) menuBtn.addEventListener('click', function () {
      setSidebar(!sidebar.classList.contains('open'));
    });
    if (scrim) scrim.addEventListener('click', function () { setSidebar(false); });
    var more = document.getElementById('bottom-more');
    if (more) more.addEventListener('click', function () { setSidebar(true); });

    var modal = document.getElementById('contactModal');
    var openBtn = document.getElementById('contact-link');
    var closeBtn = document.getElementById('close-modal-btn');
    function setModal(open) {
      if (!modal) return;
      modal.classList.toggle('open', open);
      modal.setAttribute('aria-hidden', String(!open));
      if (open && closeBtn) closeBtn.focus();
    }
    if (openBtn) openBtn.addEventListener('click', function () { setSidebar(false); setModal(true); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setModal(false); });
    if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) setModal(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { setModal(false); setSidebar(false); }
    });
  }

  /* ---------- Profile / streak chip ---------- */
  function renderProfile() {
    var info = AOS.levelInfo();
    var levelEl = document.getElementById('user-level');
    var xpEl = document.getElementById('user-xp');
    var fill = document.getElementById('xp-progress');
    var total = document.getElementById('xp-total');
    if (levelEl) levelEl.textContent = 'Level ' + info.level + ': ' + info.rank;
    if (xpEl) xpEl.textContent = info.inLevel;
    if (fill) fill.style.width = info.percent + '%';
    if (total) total.textContent = 'Total ' + info.xp + ' XP';
    var streak = document.getElementById('streak-count');
    if (streak) streak.textContent = AOS.currentStreak();
  }
  document.addEventListener('aos:xp', renderProfile);

  /* ---------- PWA ---------- */
  function initPWA() {
    if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () { /* offline support optional */ });
      });
    }
    var deferred = null;
    var installBtn = document.getElementById('btn-install');
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferred = e;
      if (installBtn) installBtn.style.display = '';
    });
    if (installBtn) installBtn.addEventListener('click', function () {
      if (!deferred) { AOS.toast('Browser menu se "Add to Home Screen" / Install chuno', 'fa-mobile-screen'); return; }
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; installBtn.style.display = 'none'; });
    });
  }

  /* ---------- Dashboard ---------- */
  var QUOTES = [
    'सफलता पहले से की गई तैयारी पर निर्भर करती है।',
    'रोज़ थोड़ा-थोड़ा पढ़ना, एक दिन में सब पढ़ने से बेहतर है।',
    'गलती वही करता है जो कोशिश करता है — गलत सवाल ही सबसे अच्छे शिक्षक हैं।',
    'Syllabus खत्म नहीं होता, system से खत्म किया जाता है।',
    'Revision के बिना पढ़ाई, रेत पर लिखा नाम है।',
    'Mock test में गिरना, exam hall में गिरने से सस्ता है।',
    'Consistency ही असली rank है — streak मत तोड़ो।'
  ];

  function greeting() {
    var h = new Date().getHours();
    if (h >= 5 && h < 12) return 'सुप्रभात, कमांडर!';
    if (h >= 12 && h < 17) return 'गुड आफ्टरनून, एस्पिरेंट!';
    if (h >= 17 && h < 22) return 'गुड इवनिंग! आज का रिवीजन हुआ?';
    return 'लेट नाइट ग्राइंडिंग, कमांडर?';
  }

  function setText(id, text) { var el = document.getElementById(id); if (el) el.textContent = text; }
  function setHTML(id, html) { var el = document.getElementById(id); if (el) el.innerHTML = html; }

  function initCountdown() {
    var val = document.getElementById('countdown-val');
    if (!val) return;
    var label = document.getElementById('countdown-label');
    var input = document.getElementById('exam-date-input');
    var clearBtn = document.getElementById('countdown-clear');
    var config = window.ANUDESHAK_CONFIG || {};
    var target = AOS.get(AOS.KEYS.examDate) || config.examDate || '';
    if (input) {
      input.value = target;
      input.addEventListener('change', function () {
        target = input.value;
        if (target) { AOS.set(AOS.KEYS.examDate, target); AOS.toast('Target date set ho gayi', 'fa-calendar-check'); }
        else AOS.remove(AOS.KEYS.examDate);
        update();
      });
    }
    if (clearBtn) clearBtn.addEventListener('click', function () {
      target = ''; if (input) input.value = '';
      AOS.remove(AOS.KEYS.examDate); update();
    });
    function update() {
      if (clearBtn) clearBtn.style.display = target ? '' : 'none';
      if (!target) {
        val.textContent = 'Date TBA';
        if (label) label.textContent = 'Official exam date ka intezaar hai — apni target date set karo';
        return;
      }
      var t = new Date(target + 'T00:00:00').getTime();
      var diff = t - Date.now();
      var day = 86400000;
      if (isNaN(t)) { val.textContent = 'Date TBA'; return; }
      if (diff > day) {
        val.textContent = Math.floor(diff / day) + ' din';
        if (label) label.textContent = 'Target: ' + AOS.fmtDate(t) + ' — har din count karta hai';
      } else if (diff > -day) {
        val.textContent = 'Exam Day!';
        if (label) label.textContent = 'All the best, Aspirant!';
      } else {
        val.textContent = 'Date beet gayi';
        if (label) label.textContent = 'Nayi target date set karo';
      }
    }
    update();
    setInterval(update, 60000);
  }

  function renderWeekChart() {
    var root = document.getElementById('week-chart');
    if (!root) return;
    var activity = AOS.getActivity();
    var days = [], max = 1, total = 0;
    for (var i = 6; i >= 0; i--) {
      var d = AOS.addDays(new Date(), -i);
      var score = AOS.dayScore(activity[AOS.dateKey(d)]);
      days.push({ date: d, score: score, today: i === 0 });
      if (score > max) max = score;
      total += score;
    }
    var names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    root.innerHTML = days.map(function (d) {
      var h = d.score ? Math.max(10, Math.round((d.score / max) * 108)) : 5;
      return '<div class="week-col' + (d.today ? ' today' : '') + '">' +
        '<span class="week-val">' + (d.score || '') + '</span>' +
        '<div class="week-bar' + (d.score ? '' : ' empty') + '" style="height:' + h + 'px" title="' +
          AOS.esc(AOS.fmtDate(d.date.getTime())) + ': ' + d.score + ' points"></div>' +
        '<span class="week-day">' + (d.today ? 'Aaj' : names[d.date.getDay()]) + '</span></div>';
    }).join('');
    setText('week-total', total + ' activity points · pichhle 7 din');
  }

  function missionItems() {
    var today = AOS.todayActivity();
    var daily = AOS.getJSON(AOS.KEYS.daily, null);
    var state = AOS.getSyllabusState();
    var touchedSyllabus = Object.keys(state).some(function (k) {
      return state[k].updatedAt && AOS.dateKey(new Date(state[k].updatedAt)) === AOS.dateKey();
    });
    return [
      { done: !!(daily && daily.date === AOS.dateKey()), text: 'Daily Challenge complete karo', sub: '20 date-seeded questions', href: 'quiz.html?mode=daily' },
      { done: (today.questions || 0) >= 20, text: '20 practice questions', sub: 'Aaj: ' + (today.questions || 0) + ' / 20 questions', href: 'quiz.html' },
      { done: (today.focusMin || 0) >= 25, text: '25 minute deep focus', sub: 'Aaj: ' + Math.round(today.focusMin || 0) + ' / 25 min', href: 'focus.html' },
      { done: (today.typing || 0) >= 1, text: 'Ek typing test', sub: 'Speed + accuracy dono matter karte hain', href: 'typing.html' },
      { done: touchedSyllabus, text: 'Syllabus topic update karo', sub: 'Ek topic ko in-progress / done mark karo', href: 'syllabus.html' }
    ];
  }

  function renderMission() {
    var root = document.getElementById('mission-list');
    if (!root) return;
    var items = missionItems();
    var done = items.filter(function (i) { return i.done; }).length;
    root.innerHTML = items.map(function (i) {
      return '<div class="mission-item' + (i.done ? ' done' : '') + '">' +
        '<span class="mission-check"><i class="fa-solid fa-check" aria-hidden="true"></i></span>' +
        '<span class="mission-text">' + AOS.esc(i.text) + '<small>' + AOS.esc(i.sub) + '</small></span>' +
        (i.done ? '<span class="chip green">Done</span>'
                : '<a class="btn btn-ghost btn-sm" href="' + i.href + '">Shuru karo</a>') +
        '</div>';
    }).join('');
    setHTML('mission-ring', AOS.ringSVG(104, 10, (done / items.length) * 100,
      '<div class="ring-val">' + done + '/' + items.length + '</div><div class="ring-label">Mission</div>'));
  }

  function renderContinue() {
    var root = document.getElementById('continue-body');
    if (!root) return;
    var session = AOS.getJSON(AOS.KEYS.quizSession, null);
    var wrong = AOS.getJSON(AOS.KEYS.wrongNotebook, []);
    var next = AOS.nextSyllabusTopic();
    var rows = [];
    if (session && session.questions && session.questions.length) {
      rows.push({ icon: 'fa-play', title: 'Adhoora test resume karo',
        sub: (session.title || 'Practice') + ' · ' + Object.keys(session.answers || {}).length + '/' + session.questions.length + ' answered',
        href: 'quiz.html?resume=1', cta: 'Resume' });
    }
    if (Array.isArray(wrong) && wrong.length) {
      rows.push({ icon: 'fa-book-open', title: 'Wrong-Question Notebook',
        sub: wrong.length + ' galat sawal revision ke liye ready hain',
        href: 'quiz.html?mode=wrong', cta: 'Revise karo' });
    }
    if (next) {
      rows.push({ icon: 'fa-list-check', title: 'Agla syllabus topic',
        sub: 'Paper ' + next.paper + ' · ' + next.name,
        href: 'quiz.html?' + next.practice, cta: 'Practice' });
    }
    var due = AOS.revisionDue();
    if (due.length) {
      rows.push({ icon: 'fa-rotate-right', title: 'Revision due hai',
        sub: due[0].topic.name + ' — ' + due[0].daysAgo + ' din pehle complete kiya tha',
        href: 'syllabus.html', cta: 'Dekho' });
    }
    if (!rows.length) {
      root.innerHTML = '<div class="empty"><i class="fa-solid fa-rocket" aria-hidden="true"></i>' +
        '<h3>Sab set hai!</h3><p>Practice engine se pehla topic test shuru karo, progress yahin dikhegi.</p>' +
        '<a class="btn btn-primary" href="quiz.html">Practice shuru karo</a></div>';
      return;
    }
    root.innerHTML = rows.map(function (r) {
      return '<div class="history-row"><span class="stat-icon" style="width:46px;height:46px;font-size:18px;border-radius:14px">' +
        '<i class="fa-solid ' + r.icon + '" aria-hidden="true"></i></span>' +
        '<span class="h-main"><span class="h-title">' + AOS.esc(r.title) + '</span>' +
        '<span class="h-sub" style="display:block">' + AOS.esc(r.sub) + '</span></span>' +
        '<a class="btn btn-ghost btn-sm" href="' + r.href + '">' + r.cta + '</a></div>';
    }).join('');
  }

  function renderWeak() {
    var root = document.getElementById('weak-body');
    if (!root) return;
    var weak = AOS.weakTopic(5);
    if (!weak) {
      root.innerHTML = '<div class="empty"><i class="fa-solid fa-chart-line" aria-hidden="true"></i>' +
        '<h3>Abhi data kam hai</h3><p>Kuch topic tests do — kam se kam 5 sawal per topic — phir sabse kamzor topic yahan apne aap dikhega.</p>' +
        '<a class="btn btn-primary" href="quiz.html">Topic practice karo</a></div>';
      return;
    }
    var pct = Math.round(weak.accuracy * 100);
    var href = weak.topic ? 'quiz.html?topic=' + encodeURIComponent(weak.topic)
      : 'quiz.html?gk=' + encodeURIComponent(weak.label);
    root.innerHTML =
      '<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">' +
        AOS.ringSVG(104, 10, pct, '<div class="ring-val">' + pct + '%</div><div class="ring-label">Accuracy</div>') +
        '<div style="flex:1;min-width:200px"><h3 style="font-size:17px;margin-bottom:6px">' + AOS.esc(weak.label) + '</h3>' +
        '<p class="muted small" style="line-height:1.65">' + weak.total + ' sawalon mein ' + weak.correct +
        ' sahi, ' + weak.wrong + ' galat. Is topic par focused practice sabse zyada marks degi.</p>' +
        '<a class="btn btn-primary btn-sm" style="margin-top:12px" href="' + href + '"><i class="fa-solid fa-bullseye" aria-hidden="true"></i> Isi topic ki practice</a></div></div>';
  }

  function renderRecent() {
    var root = document.getElementById('recent-list');
    if (!root) return;
    var history = AOS.quizHistory().slice(-5).reverse();
    if (!history.length) {
      root.innerHTML = '<div class="empty"><i class="fa-solid fa-clock-rotate-left" aria-hidden="true"></i>' +
        '<h3>Koi attempt nahi hai</h3><p>Practice ya mock test doge to result yahan history mein dikhega.</p></div>';
      return;
    }
    root.innerHTML = history.map(function (h) {
      return '<div class="history-row"><span class="h-main"><span class="h-title">' + AOS.esc(h.title || h.mode) + '</span>' +
        '<span class="h-sub" style="display:block">' + AOS.fmtDate(h.ts) + ' · ' + h.correct + ' sahi · ' + h.wrong +
        ' galat · ' + h.skipped + ' skipped · ' + AOS.fmtDuration(h.durationSec) + '</span></span>' +
        '<span class="chip ' + (h.score >= 0 ? 'accent' : 'red') + '">' + (Math.round(h.score * 100) / 100) + ' / ' + h.total + '</span></div>';
    }).join('');
  }

  function renderDashboard() {
    if (!document.getElementById('dashboard')) return;
    setText('greeting', greeting());
    var dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
    setText('quote', QUOTES[dayOfYear % QUOTES.length]);

    var info = AOS.levelInfo();
    setHTML('hero-ring', AOS.ringSVG(148, 12, info.percent,
      '<div class="ring-val" style="font-size:34px">L' + info.level + '</div><div class="ring-label">' + AOS.esc(info.rank) + '</div>'));
    setText('hero-level-line', info.inLevel + ' / 100 XP · agle level ke liye ' + info.toNext + ' XP aur · Total ' + info.xp + ' XP');

    var syllabus = AOS.syllabusProgress();
    setText('stat-syllabus', syllabus.overall.percent + '%');
    setText('stat-syllabus-sub', syllabus.overall.done + ' / ' + syllabus.overall.total + ' topics complete');

    var acc = AOS.overallQuizAccuracy();
    setText('stat-accuracy', acc.accuracy == null ? '—' : acc.accuracy + '%');
    setText('stat-accuracy-sub', acc.attempted ? acc.correct + ' sahi / ' + acc.attempted + ' attempted' : 'Pehla test do, accuracy yahan dikhegi');

    setText('stat-streak', AOS.currentStreak() + ' din');
    setText('stat-streak-sub', 'Longest streak: ' + AOS.longestStreak() + ' din');

    var active = AOS.activeDayKeys().length;
    var legacy = AOS.legacyActiveDays();
    setText('stat-active', String(active || legacy));
    setText('stat-active-sub', active ? 'Date-based study days' : (legacy ? 'Purane tracker se' : 'Aaj se shuru karo'));

    var focusLog = AOS.getJSON(AOS.KEYS.focusLog, []);
    var focusTotal = Array.isArray(focusLog) ? focusLog.reduce(function (s, f) { return s + (f.minutes || 0); }, 0) : 0;
    var today = AOS.todayActivity();
    setText('stat-focus', Math.round(today.focusMin || 0) + ' min');
    setText('stat-focus-sub', 'Aaj ka focus · Total ' + Math.round(focusTotal) + ' min · ' +
      (parseInt(AOS.get(AOS.KEYS.focusCount), 10) || 0) + ' sessions');

    var typing = AOS.getJSON(AOS.KEYS.typingHistory, []);
    var latestWpm = parseInt(AOS.get(AOS.KEYS.wpm), 10) || 0;
    var bestWpm = Array.isArray(typing) && typing.length
      ? Math.max.apply(null, typing.map(function (t) { return t.wpm || 0; })) : latestWpm;
    setText('stat-wpm', (latestWpm || bestWpm || 0) + ' WPM');
    setText('stat-wpm-sub', bestWpm ? 'Best: ' + bestWpm + ' WPM' : 'Pehla typing test do');

    initCountdown();
    renderWeekChart();
    renderMission();
    renderContinue();
    renderWeak();
    renderRecent();
    initBackup();
  }

  /* ---------- Data safety ---------- */
  function initBackup() {
    var exportBtn = document.getElementById('btn-export');
    var importBtn = document.getElementById('btn-import');
    var fileInput = document.getElementById('import-file');
    var resetBtn = document.getElementById('btn-reset');
    if (exportBtn) exportBtn.addEventListener('click', function () {
      AOS.download('anudeshak-os-backup-' + AOS.dateKey() + '.json',
        JSON.stringify(AOS.exportBackup(), null, 2));
      AOS.toast('Backup download ho gaya', 'fa-download');
    });
    if (importBtn && fileInput) {
      importBtn.addEventListener('click', function () { fileInput.click(); });
      fileInput.addEventListener('change', function () {
        var file = fileInput.files && fileInput.files[0];
        if (!file) return;
        file.text().then(function (text) {
          try {
            var count = AOS.importBackup(JSON.parse(text));
            AOS.toast('Backup restore ho gaya (' + count + ' items). Page reload ho raha hai…', 'fa-upload');
            setTimeout(function () { window.location.reload(); }, 900);
          } catch (e) {
            AOS.toast(e.message || 'Backup file padh nahi paye', 'fa-triangle-exclamation');
          }
        }).catch(function () { AOS.toast('File padh nahi paye', 'fa-triangle-exclamation'); });
        fileInput.value = '';
      });
    }
    if (resetBtn) resetBtn.addEventListener('click', function () {
      if (!window.confirm('Saara progress (XP, syllabus, quiz history, notes, tasks) delete ho jayega. Pakka reset karein?')) return;
      if (!window.confirm('Ye wapas nahi aayega. Pehle backup download karna behtar hai. Phir bhi reset karein?')) return;
      AOS.resetAll();
      AOS.toast('Sab reset ho gaya. Nayi shuruaat!', 'fa-rotate-right');
      setTimeout(function () { window.location.reload(); }, 800);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initShell();
    renderProfile();
    initPWA();
    renderDashboard();
  });
})();
