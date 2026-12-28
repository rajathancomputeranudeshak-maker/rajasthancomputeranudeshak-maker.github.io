(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var EXAM_KEYS = ['all', 'chaturth', 'cetgrad', 'cetsr', 'ldc', 'si', 'pashu', 'reet', 'ras', 'grade2', 'lab', 'jail', 'lecturer', 'vanrakshak', 'vanpal', 'agri', 'mahila', 'jracct', 'eoro', 'suchna', 'anudeshak', 'police', 'patwar', 'vdo', 'library'];
  function pickParam(key, allowed, fallback) {
    var v = params.get(key) || fallback;
    return allowed.indexOf(v) !== -1 ? v : fallback;
  }
  var state = {
    exam: pickParam('exam', EXAM_KEYS, 'all'),
    type: pickParam('type', ['all', 'topic', 'mock', 'pyq'], 'all'),
    subject: params.get('subject') || 'all',
    status: pickParam('status', ['all', 'attempted', 'pending'], 'all'),
    sort: pickParam('sort', ['default', 'pending-first', 'attempted-first', 'name', 'unseen-first'], 'default'),
    q: (params.get('q') || '').trim().toLowerCase(),
    page: 1
  };
  if (state.subject !== 'all' && !(window.SUBJECTS && window.SUBJECTS[state.subject])) state.subject = 'all';
  function pageSize() { return window.innerWidth <= 720 ? 12 : 24; }
  var CA_NOTE = window.caNote ? window.caNote() : 'Current Affairs — महीना-वार test';

  function chips(elId, options, key) {
    var el = document.getElementById(elId);
    el.innerHTML = options.map(function (o) {
      return '<button type="button" class="chip' + (state[key] === o[0] ? ' on' : '') + '" data-v="' + o[0] + '">' + o[1] + '</button>';
    }).join(' ');
    el.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      state[key] = b.getAttribute('data-v'); state.page = 1;
      Array.prototype.forEach.call(el.children, function (c) { c.classList.toggle('on', c === b); });
      render();
    });
  }
  chips('f-exam', [['all', 'सभी'], ['chaturth', 'चतुर्थ श्रेणी'], ['cetgrad', 'CET स्नातक'], ['cetsr', 'CET 12वीं'], ['ldc', 'LDC'], ['si', 'पुलिस SI'], ['pashu', 'पशु परिचर'], ['reet', 'REET अध्यापक'], ['ras', 'RAS प्रारम्भिक'], ['grade2', '2nd Grade अध्यापक'], ['lab', 'प्रयोगशाला सहायक'], ['jail', 'जेल प्रहरी'], ['lecturer', 'स्कूल व्याख्याता'], ['vanrakshak', 'वन रक्षक'], ['vanpal', 'वनपाल'], ['agri', 'कृषि पर्यवेक्षक'], ['mahila', 'महिला पर्यवेक्षक'], ['jracct', 'कनिष्ठ लेखाकार'], ['eoro', 'EO/RO'], ['suchna', 'सूचना सहायक'], ['anudeshak', 'कंप्यूटर अनुदेशक'], ['police', 'पुलिस कांस्टेबल'], ['patwar', 'पटवार'], ['vdo', 'VDO'], ['library', 'PYQ Library']], 'exam');
  chips('f-type', [['all', 'सभी'], ['topic', 'topic test'], ['mock', 'full mock'], ['pyq', 'PYQ test']], 'type');
  chips('f-status', [['all', 'सभी'], ['attempted', 'दिए हुए'], ['pending', 'बाकी']], 'status');

  var sel = document.getElementById('f-subject');
  /* Dead combination band (v168 P1): dropdown me sirf wahi vishay jinke
     is bharti+type par asal test >0 hain — pehle 66 exam+subject jode
     chunne par khaali list dete the. GK Special mock har bharti ke liye
     hain, isliye rajasthan-gk/india-gk bhi ginati ke saath aate hain
     (pehle woh subject filter se kabhi chune hi nahi ja sakte the). */
  function subjectCounts() {
    var counts = {};
    (window.TESTS || []).concat(window.GK_HUB_TESTS || []).forEach(function (t) {
      if (!t.subject) return;
      if (state.type !== 'all' && t.type !== state.type) return;
      if (state.exam === 'library') { if (t.exam !== 'library') return; }
      else if (state.exam !== 'all' && window.vacancyAllowsTest && !window.vacancyAllowsTest(state.exam, t)) return;
      counts[t.subject] = (counts[t.subject] || 0) + 1;
    });
    return counts;
  }
  function rebuildSubjects() {
    var allowed = null;
    if (state.exam !== 'all' && state.exam !== 'library' && window.VACANCIES && window.VACANCIES[state.exam]) {
      allowed = window.VACANCIES[state.exam].allowed.concat(['rajasthan-gk', 'india-gk']);
    }
    var counts = subjectCounts();
    if (state.subject !== 'all' && !counts[state.subject]) state.subject = 'all';
    sel.innerHTML = '<option value="all">सभी विषय</option>' + Object.keys(window.SUBJECTS).filter(function (s) {
      return counts[s] > 0 && (!allowed || allowed.indexOf(s) !== -1);
    }).map(function (s) {
      return '<option value="' + s + '"' + (state.subject === s ? ' selected' : '') + '>' +
        window.esc(window.SUBJECTS[s].label) + ' (' + counts[s] + ')</option>';
    }).join('');
    sel.value = state.subject;
  }
  rebuildSubjects();
  sel.addEventListener('change', function () { state.subject = sel.value; state.page = 1; render(); });

  var sortSel = document.getElementById('f-sort');
  if (sortSel) {
    sortSel.value = state.sort;
    sortSel.addEventListener('change', function () { state.sort = sortSel.value; state.page = 1; render(); });
  }
  /* "Sabse zyada naye prashn pehle" asal qids maangta hai — page meta se
     khulta hai, ye sort chune tabhi poora tests.js lazy-load hoga. */
  function ensureUnseenData() {
    if (state.sort !== 'unseen-first' || window.TESTS_FULL || !window.loadTestsFull) return;
    var line = document.getElementById('count-line');
    if (line) line.textContent = 'नए प्रश्नों का हिसाब load हो रहा है…';
    window.loadTestsFull().then(function () { if (state.sort === 'unseen-first') render(); })
      .catch(function () {
        if (line) line.textContent = 'नए प्रश्नों का हिसाब लोड नहीं हुआ — internet check करके sort दोबारा चुनो।';
      });
  }

  var searchEl = document.getElementById('f-search'); if (state.q) searchEl.value = params.get('q');
  searchEl.addEventListener('input', function (e) {
    state.q = e.target.value.trim().toLowerCase(); state.page = 1; render();
  });

  function attemptedIds() {
    var set = {};
    (window.Store && window.Store.attempts ? window.Store.attempts() : []).forEach(function (a) {
      if (a && a.testId) set[a.testId] = true;
    });
    return set;
  }

  function render() {
    ensureUnseenData();
    rebuildSubjects();
    var done = attemptedIds();
    var base = (window.TESTS || []).concat(window.GK_HUB_TESTS || []).filter(function (t) {
      if (state.exam === 'library' && t.exam !== 'library') return false;
      if (state.exam !== 'all' && state.exam !== 'library' && window.vacancyAllowsTest && !window.vacancyAllowsTest(state.exam, t)) return false;
      if (state.exam !== 'all' && !window.vacancyAllowsTest && t.exam !== state.exam && t.exam !== 'both') return false;
      if (state.type !== 'all' && t.type !== state.type) return false;
      if (state.subject !== 'all' && t.subject !== state.subject) return false;
      if (state.q && (t.title + ' ' + window.subjectLabel(t.subject || '') + ' ' + (t.search || '') + ' ' + (t.paper || '') + ' ' + t.id).toLowerCase().indexOf(state.q) === -1) return false;
      return true;
    });
    var attemptedCount = base.filter(function (t) { return done[t.id]; }).length;
    var pendingCount = base.length - attemptedCount;
    var list = base.filter(function (t) {
      if (state.status === 'attempted') return !!done[t.id];
      if (state.status === 'pending') return !done[t.id];
      return true;
    });
    if (state.sort !== 'default') {
      list = list.map(function (t, i) { return { t: t, i: i }; }).sort(function (a, b) {
        if (state.sort === 'name') {
          var c = String(a.t.title).localeCompare(String(b.t.title), 'hi');
          return c !== 0 ? c : a.i - b.i;
        }
        if (state.sort === 'unseen-first' && window.testUniqueUnseen) {
          var ua = window.testUniqueUnseen(a.t).unseen, ub = window.testUniqueUnseen(b.t).unseen;
          if (ua == null) ua = window.testQCount ? window.testQCount(a.t) : 0;
          if (ub == null) ub = window.testQCount ? window.testQCount(b.t) : 0;
          return ub !== ua ? ub - ua : a.i - b.i;
        }
        var da = done[a.t.id] ? 1 : 0, db = done[b.t.id] ? 1 : 0;
        var d = state.sort === 'attempted-first' ? db - da : da - db;
        return d !== 0 ? d : a.i - b.i;
      }).map(function (x) { return x.t; });
    }
    var total = (window.TESTS || []).length + (window.GK_HUB_TESTS || []).length;
    var ownNote = '';
    if (state.exam !== 'all' && state.exam !== 'library') {
      var ownN = base.filter(function (t) { return t.exam === state.exam; }).length;
      var sharedN = base.length - ownN;
      ownNote = ' • इस भर्ती के लिए कुल ' + base.length + ' test = अपने ' + ownN +
        ' (इसी भर्ती के पेपर/mock/topic) + साझा ' + sharedN +
        ' (common विषय + GK/CA — दूसरी भर्ती के पेपर नहीं)';
    }
    document.getElementById('count-line').textContent =
      list.length + ' test दिख रहे हैं (कुल ' + total + ') • दिए हुए ' + attemptedCount + ' • बाकी ' + pendingCount + ownNote +
      ' — हर test में समय, नेगेटिव मार्किंग और अंत में पूरा विश्लेषण मिलेगा।';
    var caNote = document.getElementById('ca-note');
    if (caNote) {
      var showCa = state.subject === 'current' || state.q === 'ca' ||
        state.q.indexOf('करेंट') !== -1 || state.q.indexOf('अफेयर्स') !== -1 || state.q.indexOf('current') !== -1;
      caNote.hidden = !showCa;
      if (showCa) caNote.textContent = CA_NOTE;
    }
    var size = pageSize();
    var pages = Math.max(1, Math.ceil(list.length / size));
    if (state.page > pages) state.page = pages;
    if (state.page < 1) state.page = 1;
    var pageList = list.slice((state.page - 1) * size, state.page * size);
    document.getElementById('test-list').innerHTML = pageList.map(function (t) { return window.testCard(t, state.exam !== 'all' ? state.exam : null); }).join('');
    document.getElementById('no-result').hidden = list.length > 0;
    var pager = document.getElementById('pager');
    if (pager) {
      pager.hidden = pages <= 1;
      if (pages <= 1) pager.innerHTML = ''; /* search se list chhoti ho to purana pager stale na rahe */
      if (pages > 1) {
        var from = (state.page - 1) * size + 1, to = Math.min(list.length, state.page * size);
        pager.innerHTML =
          '<button type="button" class="btn ghost small" data-page="prev"' + (state.page <= 1 ? ' disabled' : '') + '>← पिछला</button>' +
          '<span class="pager-info">page ' + state.page + ' / ' + pages + ' • ' + from + '–' + to + ' / ' + list.length + ' test</span>' +
          '<button type="button" class="btn ghost small" data-page="next"' + (state.page >= pages ? ' disabled' : '') + '>अगला →</button>';
        Array.prototype.forEach.call(pager.querySelectorAll('[data-page]'), function (b) {
          b.addEventListener('click', function () {
            state.page += b.getAttribute('data-page') === 'next' ? 1 : -1;
            render();
            var listEl = document.getElementById('test-list');
            if (listEl) listEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        });
      }
    }
  }
  var resizeT = null;
  window.addEventListener('resize', function () { clearTimeout(resizeT); resizeT = setTimeout(render, 150); });
  render();
})();
