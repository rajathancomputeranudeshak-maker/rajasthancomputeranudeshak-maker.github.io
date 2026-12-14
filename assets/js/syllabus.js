/* Anudeshak OS v2 — Syllabus tracker (22 topics, status + revision due) */
(function () {
  'use strict';
  var AOS = window.AOS;
  if (!AOS || !document.getElementById('syllabus-app')) return;

  var STATUS = [
    ['not-started', 'Not started'],
    ['in-progress', 'In progress'],
    ['done', 'Done'],
    ['revision', 'Revision']
  ];

  function render() {
    var progress = AOS.syllabusProgress();
    var state = progress.state;

    document.getElementById('ring-overall').innerHTML = AOS.ringSVG(150, 13, progress.overall.percent,
      '<div class="ring-val" style="font-size:32px">' + progress.overall.percent + '%</div><div class="ring-label">Overall</div>');
    document.getElementById('ring-paper1').innerHTML = AOS.ringSVG(116, 11, progress.paper1.percent,
      '<div class="ring-val">' + progress.paper1.percent + '%</div><div class="ring-label">Paper I</div>');
    document.getElementById('ring-paper2').innerHTML = AOS.ringSVG(116, 11, progress.paper2.percent,
      '<div class="ring-val">' + progress.paper2.percent + '%</div><div class="ring-label">Paper II</div>');
    document.getElementById('syllabus-summary-text').textContent =
      progress.overall.done + ' / ' + progress.overall.total + ' topics complete · ' +
      'Paper I: ' + progress.paper1.done + '/' + progress.paper1.total + ' · ' +
      'Paper II: ' + progress.paper2.done + '/' + progress.paper2.total;

    var due = AOS.revisionDue();
    var dueBox = document.getElementById('revision-due');
    if (due.length) {
      dueBox.style.display = '';
      document.getElementById('revision-due-list').innerHTML = due.map(function (d) {
        return '<div class="history-row"><span class="h-main"><span class="h-title">' + AOS.esc(d.topic.name) + '</span>' +
          '<span class="h-sub" style="display:block">Paper ' + d.topic.paper + ' · ' + d.daysAgo + ' din pehle complete kiya tha — revision ka samay hai</span></span>' +
          '<a class="btn btn-ghost btn-sm" href="quiz.html?' + d.topic.practice + '">Practice se revise karo</a></div>';
      }).join('');
    } else {
      dueBox.style.display = 'none';
    }

    [1, 2].forEach(function (paper) {
      var root = document.getElementById('topics-paper' + paper);
      root.innerHTML = AOS.SYLLABUS.filter(function (t) { return t.paper === paper; }).map(function (t) {
        var s = state[t.key] || {};
        var status = s.status || 'not-started';
        var sub = s.updatedAt
          ? 'Last update: ' + AOS.fmtDate(s.updatedAt) + (s.completedAt && status !== 'not-started' && status !== 'in-progress'
              ? ' · Complete: ' + AOS.fmtDate(s.completedAt) : '')
          : 'Abhi shuru nahi kiya';
        var options = STATUS.map(function (o) {
          return '<option value="' + o[0] + '"' + (o[0] === status ? ' selected' : '') + '>' + o[1] + '</option>';
        }).join('');
        return '<div class="topic-row" data-status="' + status + '">' +
          '<span class="topic-status-dot" aria-hidden="true"></span>' +
          '<span class="topic-main"><span class="topic-name">' + AOS.esc(t.name) + '</span>' +
          '<span class="topic-sub" style="display:block">' + AOS.esc(sub) + '</span></span>' +
          '<label class="tiny muted" for="status-' + t.key + '">Status</label>' +
          '<select class="select" id="status-' + t.key + '" data-topic="' + t.key + '">' + options + '</select>' +
          '<a class="btn btn-ghost btn-sm" href="quiz.html?' + t.practice + '"><i class="fa-solid fa-brain" aria-hidden="true"></i> Practice</a>' +
          '</div>';
      }).join('');
    });

    document.querySelectorAll('[data-topic]').forEach(function (select) {
      select.addEventListener('change', function () {
        var key = select.dataset.topic;
        var stateNow = AOS.getSyllabusState();
        var prev = stateNow[key] || {};
        var now = Date.now();
        var entry = { status: select.value, updatedAt: now };
        if (select.value === 'done' || select.value === 'revision') {
          entry.completedAt = prev.completedAt || now;
          if (select.value === 'done' && prev.status !== 'done' && prev.status !== 'revision') {
            entry.completedAt = now;
            AOS.addXP(25);
            AOS.toast('Topic complete! +25 XP', 'fa-trophy');
          }
        }
        stateNow[key] = entry;
        AOS.setJSON(AOS.KEYS.syllabus, stateNow);
        render();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    render();
    document.getElementById('reset-syllabus').addEventListener('click', function () {
      if (!window.confirm('Syllabus progress reset kar dein? Saare topics "Not started" ho jayenge.')) return;
      AOS.remove(AOS.KEYS.syllabus);
      AOS.remove(AOS.KEYS.syllabusLegacy);
      render();
      AOS.toast('Syllabus progress reset ho gaya', 'fa-rotate-right');
    });
  });
})();
