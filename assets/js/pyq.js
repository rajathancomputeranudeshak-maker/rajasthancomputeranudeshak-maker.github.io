(function () {
  'use strict';
  /* Kunji-sthiti ka imaandar hisaab ek jagah (card par badge ka shor nahi) */
  var ksEl = document.getElementById('key-summary');
  if (ksEl && window.KEY_STATUS_SUMMARY) {
    var k = window.KEY_STATUS_SUMMARY;
    ksEl.innerHTML = '<div class="note"><b>कुंजी-स्थिति (ईमानदार हिसाब):</b> कुल ' + k.papers +
      ' PYQ पेपरों में से <b>' + k.final + '</b> का अंतिम कुंजी से मिलान हो चुका है, <b>' + k.primary +
      '</b> प्राथमिक/मॉडल कुंजी पर हैं (बोर्ड ने अंतिम कुंजी जारी नहीं की)' + (k.pending ? ' और <b>' + k.pending + '</b> का कुंजी-मिलान अभी बाकी है' : ', <b>कोई पेपर मिलान-बाकी नहीं</b>') +
      (k.cross ? ' (<b>' + k.cross + '</b> भरोसेमंद source से cross-check मिलान)' : '') +
      '। हर पेपर का मिलान हो चुका है; जहाँ अंतिम कुंजी नहीं मिली वहाँ cross-check लिखा है — झूठा final दावा नहीं।</div>';
  }
  var all = (window.TESTS || []).filter(function (t) { return t.type === 'pyq'; });
  function yearOf(t) { var m = (t.title + ' ' + t.id).match(/20\d\d/); return m ? m[0] : ''; }
  var exams = [], years = [];
  all.forEach(function (t) {
    if (exams.indexOf(t.exam) === -1) exams.push(t.exam);
    var y = yearOf(t); if (y && years.indexOf(y) === -1) years.push(y);
  });
  years.sort().reverse();
  var PER = 12, pageNo = 1;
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
        list.length + ' पेपर मिले • पेज ' + pageNo + '/' + pages;
      document.getElementById('pyq-grid').innerHTML = slice.length
        ? slice.map(window.testCard).join('')
        : '<div class="empty">कोई पेपर नहीं मिला — खोज बदलकर देखो।</div>';
      document.getElementById('pyq-pages').innerHTML =
        '<button class="btn ghost small" type="button" id="pyq-prev"' + (pageNo <= 1 ? ' disabled' : '') + '>← पिछला</button>' +
        '<button class="btn ghost small" type="button" id="pyq-next"' + (pageNo >= pages ? ' disabled' : '') + '>अगला →</button>';
      var pv = document.getElementById('pyq-prev'), nx = document.getElementById('pyq-next');
      if (pv) pv.onclick = function () { pageNo--; render(); };
      if (nx) nx.onclick = function () { pageNo++; render(); };
    }
    [qEl, eEl, yEl].forEach(function (el) {
      el.addEventListener('input', function () { pageNo = 1; render(); });
      el.addEventListener('change', function () { pageNo = 1; render(); });
    });
    render();
  }
  function card(p) {
    return '<article class="tcard"><div class="tags"><span class="tag pyq">PYQ ' + window.esc(p.year) + '</span>' +
      '<span class="tag">' + (window.EXAM_LABEL[p.exam] || p.exam || '') + '</span>' +
      (p.paper ? '<span class="tag topic">' + window.esc(p.paper) + '</span>' : '') +
      '<span class="tag topic">' + (p.official ? 'आधिकारिक स्रोत' : 'सत्यापित संग्रह पृष्ठ') + '</span></div>' +
      '<h3>' + window.esc(p.title) + '</h3>' +
      (p.note ? '<p style="margin:0;color:var(--muted);font-size:14.5px">' + window.esc(p.note) + '</p>' : '') +
      '<div class="spacer"></div>' +
      '<a class="btn" href="' + window.esc(p.url) + '" target="_blank" rel="noopener noreferrer">पेपर खोलें / डाउनलोड करें ↗</a></article>';
  }
  var links = window.PYQ_LINKS || [];
  var sEl = document.getElementById('pyq-suchna'), aEl = document.getElementById('pyq-anudeshak');
  if (sEl) sEl.innerHTML = links.filter(function (p) { return p.exam === 'suchna'; }).map(card).join('') ||
    '<div class="empty">लिंक शीघ्र जोड़े जाएँगे।</div>';
  if (aEl) aEl.innerHTML = links.filter(function (p) { return p.exam === 'anudeshak'; }).map(card).join('') ||
    '<div class="empty">लिंक शीघ्र जोड़े जाएँगे।</div>';
})();
