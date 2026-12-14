/* Anudeshak OS v2 — To-Do targets (priority, due date, filters, daily reset) */
(function () {
  'use strict';
  var AOS = window.AOS;
  if (!AOS || !document.getElementById('todo-app')) return;

  var tasks = [];
  var history = [];
  var filter = 'all';

  function $(id) { return document.getElementById(id); }
  function settings() {
    var s = AOS.getJSON(AOS.KEYS.todoSettings, null);
    return s && typeof s === 'object' ? s : { dailyReset: true };
  }
  function save() {
    AOS.setJSON(AOS.KEYS.tasks, tasks);
    AOS.setJSON(AOS.KEYS.taskHistory, history.slice(-100));
  }
  function load() {
    var t = AOS.getJSON(AOS.KEYS.tasks, []);
    tasks = (Array.isArray(t) ? t : []).map(function (task) {
      return {
        id: task.id || AOS.uid('task'),
        text: task.text || '',
        completed: !!task.completed,
        priority: task.priority || 'med',
        due: task.due || '',
        createdAt: task.createdAt || Date.now(),
        xpAwarded: !!task.xpAwarded
      };
    }).filter(function (task) { return task.text; });
    var h = AOS.getJSON(AOS.KEYS.taskHistory, []);
    history = Array.isArray(h) ? h : [];

    // Daily reset (v1 behaviour, now optional): completed tasks move to history
    var todayLabel = new Date().toLocaleDateString('hi-IN');
    var last = AOS.get(AOS.KEYS.lastDate);
    if (settings().dailyReset && last && last !== todayLabel) {
      tasks.filter(function (t) { return t.completed; }).forEach(function (t) {
        history.push({ text: t.text, date: last });
      });
      tasks = tasks.filter(function (t) { return !t.completed; });
    }
    AOS.set(AOS.KEYS.lastDate, todayLabel);
    save();
  }

  function dueLabel(task) {
    if (!task.due) return '';
    var today = AOS.dateKey();
    if (task.due < today && !task.completed) return '<span class="due-overdue">Overdue · ' + AOS.fmtDate(AOS.parseKey(task.due).getTime()) + '</span>';
    if (task.due === today) return 'Due: Aaj';
    return 'Due: ' + AOS.fmtDate(AOS.parseKey(task.due).getTime());
  }

  function visibleTasks() {
    var today = AOS.dateKey();
    var list = tasks.filter(function (t) {
      if (filter === 'pending') return !t.completed;
      if (filter === 'done') return t.completed;
      if (filter === 'today') return t.due === today || (t.due && t.due < today && !t.completed);
      if (filter === 'high') return t.priority === 'high' && !t.completed;
      return true;
    });
    var prioRank = { high: 0, med: 1, low: 2 };
    return list.sort(function (a, b) {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (prioRank[a.priority] !== prioRank[b.priority]) return prioRank[a.priority] - prioRank[b.priority];
      if ((a.due || '9999') !== (b.due || '9999')) return (a.due || '9999') < (b.due || '9999') ? -1 : 1;
      return a.createdAt - b.createdAt;
    });
  }

  function render() {
    var done = tasks.filter(function (t) { return t.completed; }).length;
    $('todo-progress-text').textContent = tasks.length
      ? done + ' / ' + tasks.length + ' targets complete'
      : 'Aaj ka pehla target set karo';
    $('todo-progress-fill').style.width = tasks.length ? Math.round((done / tasks.length) * 100) + '%' : '0%';
    $('daily-reset-toggle').checked = !!settings().dailyReset;

    var list = visibleTasks();
    if (!list.length) {
      $('task-list').innerHTML = '<div class="empty"><i class="fa-solid fa-list-check" aria-hidden="true"></i>' +
        '<h3>' + (tasks.length ? 'Is filter mein kuch nahi' : 'Koi target nahi hai') + '</h3>' +
        '<p>' + (tasks.length ? 'Dusra filter chuno ya naya target add karo.' : 'Chhota, saaf target likho — jaise "DBMS ke 20 sawal" ya "25 min focus".') + '</p></div>';
    } else {
      $('task-list').innerHTML = list.map(function (t) {
        var prioLabel = t.priority === 'high' ? 'High' : t.priority === 'low' ? 'Low' : 'Medium';
        return '<div class="todo-item' + (t.completed ? ' done' : '') + '">' +
          '<button type="button" class="todo-check" data-toggle="' + t.id + '" aria-label="Target ' +
            (t.completed ? 'pending' : 'complete') + ' mark karo"><i class="fa-solid fa-check" aria-hidden="true"></i></button>' +
          '<span class="todo-text">' + AOS.esc(t.text) +
            (t.due ? '<small>' + dueLabel(t) + '</small>' : '') + '</span>' +
          '<span class="prio prio-' + t.priority + '">' + prioLabel + '</span>' +
          '<button type="button" class="icon-btn" data-delete="' + t.id + '" aria-label="Target delete karo">' +
            '<i class="fa-solid fa-trash" aria-hidden="true"></i></button></div>';
      }).join('');
    }
    $('task-list').querySelectorAll('[data-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () { toggleTask(btn.dataset.toggle); });
    });
    $('task-list').querySelectorAll('[data-delete]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        tasks = tasks.filter(function (t) { return t.id !== btn.dataset.delete; });
        save(); render();
      });
    });

    $('history-list').innerHTML = history.length
      ? history.slice(-10).reverse().map(function (h) {
          return '<div class="history-row"><span class="h-main"><span class="h-title">' + AOS.esc(h.text) + '</span>' +
            '<span class="h-sub" style="display:block">' + AOS.esc(h.date || '') + '</span></span>' +
            '<span class="chip green"><i class="fa-solid fa-check-double" aria-hidden="true"></i> Done</span></div>';
        }).join('')
      : '<div class="empty"><i class="fa-solid fa-clock-rotate-left" aria-hidden="true"></i>' +
        '<h3>History khaali hai</h3><p>Daily reset on ho to complete targets agle din yahan aa jate hain.</p></div>';
  }

  function toggleTask(id) {
    var task = tasks.find(function (t) { return t.id === id; });
    if (!task) return;
    task.completed = !task.completed;
    if (task.completed && !task.xpAwarded) {
      task.xpAwarded = true;
      AOS.addXP(10);
      AOS.logActivity({ tasks: 1 });
      AOS.toast('Target complete! +10 XP', 'fa-circle-check');
    }
    save(); render();
  }

  function addTask() {
    var text = $('task-input').value.trim();
    if (!text) { AOS.toast('Pehle target likho', 'fa-pen'); return; }
    tasks.push({
      id: AOS.uid('task'), text: text, completed: false,
      priority: $('task-priority').value, due: $('task-due').value,
      createdAt: Date.now(), xpAwarded: false
    });
    $('task-input').value = '';
    $('task-due').value = '';
    save(); render();
    $('task-input').focus();
  }

  document.addEventListener('DOMContentLoaded', function () {
    load();
    render();
    $('add-task-btn').addEventListener('click', addTask);
    $('task-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') addTask();
    });
    $('filter-seg').addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      this.querySelectorAll('button').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      filter = btn.dataset.value;
      render();
    });
    $('daily-reset-toggle').addEventListener('change', function () {
      AOS.setJSON(AOS.KEYS.todoSettings, { dailyReset: this.checked });
      AOS.toast(this.checked
        ? 'Daily reset ON — complete targets kal history mein jayenge'
        : 'Daily reset OFF — targets yahin rahenge', 'fa-rotate-right');
    });
    $('clear-done-btn').addEventListener('click', function () {
      var doneTasks = tasks.filter(function (t) { return t.completed; });
      if (!doneTasks.length) { AOS.toast('Koi complete target nahi hai', 'fa-circle-info'); return; }
      doneTasks.forEach(function (t) {
        history.push({ text: t.text, date: new Date().toLocaleDateString('hi-IN') });
      });
      tasks = tasks.filter(function (t) { return !t.completed; });
      save(); render();
      AOS.toast(doneTasks.length + ' targets history mein chale gaye', 'fa-broom');
    });
  });
})();
