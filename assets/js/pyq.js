(function () {
  'use strict';
  var ksEl = document.getElementById('key-summary');
  if (ksEl && window.KEY_STATUS_SUMMARY) {
    var k = window.KEY_STATUS_SUMMARY;
    ksEl.innerHTML = '<div class="note"><b>कुंजी-स्थिति (ईमानदार हिसाब):</b> कुल ' + k.papers +
      ' PYQ पेपरों में से <b>' + k.final + '</b> का अंतिम कुंजी से मिलान हो चुका है, <b>' + k.primary +
      '</b> प्राथमिक/मॉडल कुंजी पर हैं और <b>' + k.pending + '</b> का कुंजी-मिलान अभी बाकी है' +
      (k.cross ? ' (<b>' + k.cross + '</b> आधिकारिक कुंजी से cross-check)' : '') +
      '। हर पेपर कार्ड पर उसका badge लगा है — मिलान बाकी वाले पेपर को अंतिम-कुंजी वाला न समझें।</div>';
  }
  var pyqTests = (window.TESTS || []).filter(function (t) { return t.type === 'pyq' && t.exam !== 'police' && t.exam !== 'patwar' && t.exam !== 'vdo' && t.exam !== 'library'; });
  var policePyq = (window.TESTS || []).filter(function (t) { return t.type === 'pyq' && t.exam === 'police'; });
  var policeEl = document.getElementById('pyq-police');
  if (policeEl && policePyq.length) policeEl.innerHTML = policePyq.map(window.testCard).join('');
  var libraryPyq = (window.TESTS || []).filter(function (t) { return t.type === 'pyq' && t.exam === 'library'; });
  var libraryEl = document.getElementById('pyq-library');
  if (libraryEl && libraryPyq.length) libraryEl.innerHTML = libraryPyq.map(window.testCard).join('');
  var patwarPyq = (window.TESTS || []).filter(function (t) { return t.type === 'pyq' && t.exam === 'patwar'; });
  var patwarEl = document.getElementById('pyq-patwar');
  if (patwarEl && patwarPyq.length) patwarEl.innerHTML = patwarPyq.map(window.testCard).join('');
  if (pyqTests.length) {
    document.getElementById('pyq-tests').innerHTML =
      '<h2 class="sec">PYQ ऑनलाइन टेस्ट</h2><p class="sub">सत्यापित पिछले प्रश्नों पर आधारित टेस्ट — हर प्रश्न पर परीक्षा और वर्ष लिखा है।</p>' +
      '<div class="test-grid">' + pyqTests.map(window.testCard).join('') + '</div>';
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
  document.getElementById('pyq-suchna').innerHTML =
    links.filter(function (p) { return p.exam === 'suchna'; }).map(card).join('') ||
    '<div class="empty">लिंक शीघ्र जोड़े जाएँगे।</div>';
  document.getElementById('pyq-anudeshak').innerHTML =
    links.filter(function (p) { return p.exam === 'anudeshak'; }).map(card).join('') ||
    '<div class="empty">लिंक शीघ्र जोड़े जाएँगे।</div>';
})();

  var vdoPyq = (window.TESTS || []).filter(function (t) { return t.type === 'pyq' && t.exam === 'vdo'; });
  var vdoEl = document.getElementById('pyq-vdo');
  if (vdoEl && vdoPyq.length) vdoEl.innerHTML = vdoPyq.map(window.testCard).join('');
