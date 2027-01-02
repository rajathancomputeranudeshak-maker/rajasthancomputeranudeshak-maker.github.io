(function () {
  'use strict';
  var all = (window.TESTS || []).filter(function (t) { return t.type === 'pyq'; });
  function yearOf(t) { var m = (t.title + ' ' + t.id).match(/20\d\d/); return m ? m[0] : ''; }
  var exams = [], years = [];
  all.forEach(function (t) {
    if (exams.indexOf(t.exam) === -1) exams.push(t.exam);
    var y = yearOf(t); if (y && years.indexOf(y) === -1) years.push(y);
  });
  years.sort().reverse();
  var PER = 12, pageNo = Math.max(1,parseInt(new URLSearchParams(location.search).get('page'),10)||1);
  var browser = document.getElementById('pyq-browser');
  if (browser) {
    browser.innerHTML =
      '<div class="panel pyq-filter">' +
      '<input type="search" class="sel" id="pyq-q" placeholder="पेपर खोजो — जैसे: CET, पुलिस 2025, RAS" aria-label="PYQ पेपर खोजो"> ' +
      '<select class="sel" id="pyq-exam" aria-label="भर्ती चुनो"><option value="">सभी भर्तियाँ (' + all.length + ' पेपर)</option>' +
      exams.map(function (e) {
        var n = all.filter(function (t) { return t.exam === e; }).length;
        return '<option value="' + e + '">' + window.esc((window.EXAM_LABEL || {})[e] || e) + ' (' + n + ')</option>';
      }).join('') + '</select> ' +
      '<select class="sel" id="pyq-year" aria-label="वर्ष चुनो"><option value="">सभी वर्ष</option>' +
      years.map(function (y) { return '<option value="' + y + '">' + y + '</option>'; }).join('') +
      '</select></div><p class="sub" id="pyq-count"></p>' +
      '<div class="test-grid" id="pyq-grid"></div>' +
      '<div class="btn-row" id="pyq-pages" style="justify-content:center;margin-top:14px"></div>';
    var qEl = document.getElementById('pyq-q'), eEl = document.getElementById('pyq-exam'),
        yEl = document.getElementById('pyq-year');
    function filtered() {
      var q = qEl.value.trim().toLowerCase();
      return all.filter(function (t) {
        if (eEl.value && t.exam !== eEl.value) return false;
        if (yEl.value && yearOf(t) !== yEl.value) return false;
        if (q && (t.title + ' ' + t.id + ' ' + ((window.EXAM_LABEL || {})[t.exam] || '')).toLowerCase().indexOf(q) === -1) return false;
        return true;
      });
    }
    function render() {
      var list = filtered();
      var pages = Math.max(1, Math.ceil(list.length / PER));
      if (pageNo > pages) pageNo = pages;
      var slice = list.slice((pageNo - 1) * PER, pageNo * PER);
      document.getElementById('pyq-count').textContent =
        list.length + ' पेपर मिले • page ' + pageNo + '/' + pages;
      document.getElementById('pyq-grid').innerHTML = slice.length
        ? slice.map(window.testCard).join('')
        : '<div class="empty">कोई पेपर नहीं मिला — खोज बदलकर देखो।</div>';
      document.getElementById('pyq-pages').innerHTML =
        '<button class="btn ghost small" type="button" id="pyq-prev"' + (pageNo <= 1 ? ' disabled' : '') + '>← पिछला</button>' +
        '<button class="btn ghost small" type="button" id="pyq-next"' + (pageNo >= pages ? ' disabled' : '') + '>अगला →</button>';
      var pv = document.getElementById('pyq-prev'), nx = document.getElementById('pyq-next');
      if (pv) pv.onclick = function () { pageNo--; render(); sync(true); };
      if (nx) nx.onclick = function () { pageNo++; render(); sync(true); };
    }
    [qEl, eEl, yEl].forEach(function (el) {
      el.addEventListener('input', function () { pageNo = 1; render(); sync(false); });
    });
    var ip=new URLSearchParams(location.search); qEl.value=ip.get('q')||''; eEl.value=ip.get('exam')||''; yEl.value=ip.get('year')||'';
    function sync(push){ var u=new URLSearchParams(); if(qEl.value.trim())u.set('q',qEl.value.trim()); if(eEl.value)u.set('exam',eEl.value); if(yEl.value)u.set('year',yEl.value); if(pageNo>1)u.set('page',pageNo); try{history[push?'pushState':'replaceState']({},'',location.pathname+(u.toString()?'?'+u:''));}catch(e){} }
    window.addEventListener('popstate',function(){var p=new URLSearchParams(location.search);qEl.value=p.get('q')||'';eEl.value=p.get('exam')||'';yEl.value=p.get('year')||'';pageNo=Math.max(1,parseInt(p.get('page'),10)||1);render();});
    render();
  }
})();
