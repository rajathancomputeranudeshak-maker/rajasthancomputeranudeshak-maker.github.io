/* Anudeshak OS v2 — Tracker (real date-based heatmap, streak, weekly summary) */
(function () {
  'use strict';
  var AOS = window.AOS;
  if (!AOS || !document.getElementById('tracker-app')) return;

  function level(score) {
    if (!score) return 0;
    if (score < 15) return 1;
    if (score < 40) return 2;
    if (score < 80) return 3;
    return 4;
  }

  function render() {
    var activity = AOS.getActivity();
    var today = new Date();
    today.setHours(0, 0, 0, 0);

    // Heatmap: last 26 weeks, columns = weeks (Mon..Sun rows)
    var WEEKS = 26;
    var start = AOS.addDays(today, -(WEEKS * 7 - 1));
    // Align start to Monday
    var dow = (start.getDay() + 6) % 7;
    start = AOS.addDays(start, -dow);
    var cells = '';
    for (var i = 0; i < WEEKS * 7; i++) {
      var d = AOS.addDays(start, i);
      var key = AOS.dateKey(d);
      var future = d > today;
      var score = future ? 0 : AOS.dayScore(activity[key]);
      var day = activity[key] || {};
      var title = AOS.fmtDate(d.getTime()) + (future ? '' :
        ' · ' + score + ' points (' + (day.questions || 0) + ' questions, ' +
        Math.round(day.focusMin || 0) + ' min focus, ' + (day.tasks || 0) + ' tasks)');
      cells += '<span class="heat-cell l' + level(score) + (future ? ' future' : '') +
        '" title="' + AOS.esc(title) + '"></span>';
    }
    document.getElementById('heatmap').innerHTML = cells;

    // Stats
    var active = AOS.activeDayKeys().length;
    var legacy = AOS.legacyActiveDays();
    document.getElementById('stat-streak').textContent = AOS.currentStreak() + ' din';
    document.getElementById('stat-longest').textContent = AOS.longestStreak() + ' din';
    document.getElementById('stat-active').textContent = String(active || legacy);
    document.getElementById('stat-active-sub').textContent = active
      ? 'Date-based study days'
      : legacy ? 'Purane tracker se (dates save nahi thi)' : 'Aaj check-in se shuru karo';

    var totalQ = 0, totalFocus = 0;
    Object.keys(activity).forEach(function (k) {
      totalQ += activity[k].questions || 0;
      totalFocus += activity[k].focusMin || 0;
    });
    document.getElementById('stat-questions').textContent = totalQ;
    document.getElementById('stat-focus').textContent = Math.round(totalFocus) + ' min';

    var legacyNote = document.getElementById('legacy-note');
    if (legacy && !active) {
      legacyNote.style.display = '';
      legacyNote.textContent = 'Purane tracker mein ' + legacy + ' active din mile, lekin unki dates save nahi thi — ' +
        'isliye heatmap aaj se real dates ke saath banega. Kuch bhi delete nahi hua hai.';
    } else {
      legacyNote.style.display = 'none';
    }

    // Last 8 weeks summary bars
    var weeks = [];
    for (var w = 7; w >= 0; w--) {
      var weekStart = AOS.addDays(today, -(w * 7 + ((today.getDay() + 6) % 7)));
      var sum = 0;
      for (var j = 0; j < 7; j++) {
        sum += AOS.dayScore(activity[AOS.dateKey(AOS.addDays(weekStart, j))]);
      }
      weeks.push({ label: w === 0 ? 'Is hafte' : w + ' hafte pehle', score: sum });
    }
    var max = Math.max.apply(null, weeks.map(function (x) { return x.score; }).concat([1]));
    document.getElementById('week-summary').innerHTML = weeks.map(function (x) {
      var pct = Math.round((x.score / max) * 100);
      return '<div class="bar-row"><span class="bar-name">' + x.label + '</span>' +
        '<span class="progress"><span class="progress-fill" style="display:block;width:' + pct + '%"></span></span>' +
        '<span class="bar-num">' + x.score + ' pts</span></div>';
    }).join('');

    // Today card + check-in state
    var t = AOS.todayActivity();
    document.getElementById('today-summary').innerHTML =
      '<span class="chip accent">' + (t.questions || 0) + ' questions</span> ' +
      '<span class="chip accent">' + Math.round(t.focusMin || 0) + ' min focus</span> ' +
      '<span class="chip accent">' + (t.tasks || 0) + ' tasks</span> ' +
      '<span class="chip accent">' + (t.typing || 0) + ' typing test</span>';
    var checkinBtn = document.getElementById('checkin-btn');
    if (t.checkin) {
      checkinBtn.disabled = true;
      checkinBtn.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> Aaj check-in ho gaya';
    } else {
      checkinBtn.disabled = false;
      checkinBtn.innerHTML = '<i class="fa-solid fa-calendar-check" aria-hidden="true"></i> Aaj ki padhai mark karo';
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    render();
    var scroller = document.querySelector('.heatmap-scroll');
    if (scroller) scroller.scrollLeft = scroller.scrollWidth;
    document.getElementById('checkin-btn').addEventListener('click', function () {
      if (AOS.todayActivity().checkin) return;
      AOS.logActivity({ checkin: 1 });
      AOS.addXP(10);
      AOS.toast('Check-in ho gaya! +10 XP · Streak: ' + AOS.currentStreak() + ' din', 'fa-fire');
      render();
    });
  });
})();
