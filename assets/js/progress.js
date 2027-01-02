(function () {
  'use strict';
  var app = document.getElementById('progress-app');
  function render() {
  var attempts = window.Store.attempts();
  var wrong = window.Store.wrongIds().filter(function (id) { return window.BANK_BY_ID[id]; });
  var skippedIds = (window.Store.skippedIds ? window.Store.skippedIds() : []).filter(function (id) { return window.BANK_BY_ID[id]; });
  var queue = window.Coach ? window.Coach.revisionQueue() : {};
  var galtiKhata = {};
  try { galtiKhata = JSON.parse(localStorage.getItem('ssca_galti_v1') || '{}') || {}; } catch (e) {}
  var notebook = window.Coach
    ? window.Coach.errorNotebook(wrong, skippedIds, queue, window.BANK_BY_ID, null, galtiKhata)
    : { entries: [], bySubject: {}, wrongCount: wrong.length, skippedCount: skippedIds.length, eCount: 0, openCount: wrong.length, dueCount: 0 };
  /* Galti register download: print ke alawa asal file (offline padhne ke liye) */
  function downloadNotebook() {
    var rows = notebook.entries.map(function (e, i) {
      var q = e.q, dq = window.displayQ ? window.displayQ(q) : q;
      var kind = e.kind === 'wrong' ? 'गलत हुआ था' : e.kind === 'e' ? 'E चिह्नित था' : 'छोड़ा था';
      var status = e.dueToday ? 'आज रिवीजन due' : e.due ? 'रिवीजन: ' + e.due + ' (stage ' + ((e.stage || 0) + 1) + '/' + (e.stages || 3) + ')' : 'रिवीजन कतार में नहीं';
      return '<section><h3>' + (i + 1) + '. ' + window.esc(window.subjectLabel(q.subject)) + ' — ' + kind + ' • ' + status + '</h3>' +
        '<p>' + window.esc(dq.q) + '</p><ol type="A">' +
        dq.options.map(function (o, j) { return '<li' + (j === q.answer ? ' style="font-weight:700"' : '') + '>' + window.esc(o) + (j === q.answer ? ' ✓ सही उत्तर' : '') + '</li>'; }).join('') +
        '</ol><p><b>व्याख्या:</b> ' + window.esc(window.cleanExplanation ? window.cleanExplanation(q.explanation) : (q.explanation || '')) + '</p></section>';
    }).join('');
    var html = '<!DOCTYPE html><html lang="hi"><head><meta charset="UTF-8"><title>गलती register</title>' +
      '<style>body{font-family:sans-serif;max-width:820px;margin:24px auto;padding:0 16px;line-height:1.55}section{border-bottom:1px solid #ccc;padding:14px 0}h3{margin:0 0 6px}</style></head><body><img src="https://pyqghar.com/assets/logo-mark.svg" alt="" style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-18deg);width:72%;opacity:.09;pointer-events:none;z-index:0;-webkit-print-color-adjust:exact;print-color-adjust:exact">' +
      '<p><b>© Vishal Vaishnav • PYQ Ghar • pyqghar.com • Telegram: t.me/Pyqghar</b> — बिना अनुमति copy/बेचना मना है।</p>' +
      '<h1>गलती register — ' + notebook.openCount + ' खुली गलती, ' + notebook.dueCount + ' आज due</h1>' +
      '<p>Galti loop: कल (48 घंटे के अंदर), फिर गलती के 3रे और 7वें दिन। Download: ' + new Date().toLocaleString('hi-IN') + '</p>' +
      rows + '<footer style="border-top:2px solid #333;margin-top:18px;padding-top:10px;font-weight:700">© Vishal Vaishnav • PYQ Ghar • pyqghar.com • Telegram: t.me/Pyqghar — बिना अनुमति copy/बेचना मना है।</footer></body></html>';
    var fname = 'galti-register-' + new Date().toISOString().slice(0, 10) + '.html';
    if (window.PYQSave) { window.PYQSave.downloadText(fname, html, 'text/html;charset=utf-8', { copyLabel: 'गलती register का text copy करो' }); return; }
    var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fname;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function bindNotebook() {
    var nbFilter = document.getElementById('nb-filter');
    if (nbFilter && !nbFilter.__bound) { nbFilter.__bound = true; nbFilter.addEventListener('change', function () {
      var v = nbFilter.value;
      Array.prototype.forEach.call(document.querySelectorAll('.nb-entry'), function (el) {
        el.style.display = (!v || el.getAttribute('data-subject') === v) ? '' : 'none';
      });
    }); }
    var dl = document.getElementById('nb-download');
    if (dl) dl.addEventListener('click', downloadNotebook);
    var pr = document.getElementById('nb-print');
    if (pr && !pr.__bound) { pr.__bound = true; pr.addEventListener('click', function () { if (window.PYQSave) window.PYQSave.printPage(); else window.print(); }); }
  }
  function importMsg(merged) {
    var r = merged.__reconciliation || {};
    function after(x) { return x && x.after != null ? x.after : null; }
    var parts = [];
    if (after(r.attempts) != null) parts.push('कुल प्रयास ' + after(r.attempts));
    if (after(r.galti) != null) parts.push('गलती खाता ' + after(r.galti) + ' प्रविष्टि');
    if (after(r.doneQids) != null) parts.push('syllabus किए प्रश्न ' + after(r.doneQids));
    if (after(r.wrong) != null) parts.push('गलत प्रश्न ' + after(r.wrong));
    if (after(r.revision) != null) parts.push('रिवीजन कतार ' + after(r.revision));
    return 'बैकअप import हो गया (' + (merged.__importedKeys || 0) + ' प्रकार का data' +
      (parts.length ? ' — merge के बाद: ' + parts.join(', ') : '') +
      (merged.__exportedAt ? ', backup तारीख़ ' + new Date(merged.__exportedAt).toLocaleDateString('hi-IN') : '') +
      ') — page refresh हो रहा है…';
  }

  /* --- Auto Error Notebook (ek hi block, dono haalat me) --- */
  /* --- Auto Error Notebook (गलती register) --- */
  var LETTERS = ['A', 'B', 'C', 'D'];
  function nbEntryHtml(e) {
    var q = e.q;
    var status = e.dueToday ? '<span class="verdict no">आज रिवीजन due</span>'
      : e.due ? '<span class="verdict skip">रिवीजन: ' + e.due + ' (stage ' + ((e.stage || 0) + 1) + '/' + (e.stages || 3) + ')</span>'
      : '<span class="verdict skip">रिवीजन कतार में नहीं</span>';
    return '<div class="nb-entry" data-subject="' + window.esc(q.subject) + '">' +
      '<div class="qnum">' + window.esc(window.subjectLabel(q.subject)) + ' • ' +
      (e.kind === 'wrong' ? '<span class="verdict no">गलत हुआ था</span>' : e.kind === 'e' ? '<span class="verdict skip">E चिह्नित था — रिवीजन कतार में</span>' : '<span class="verdict skip">छोड़ा था</span>') +
      ' ' + status +
      (q.source && q.source !== 'practice' ? ' <span class="tag pyq">' + window.esc(window.cleanSource ? window.cleanSource(q.source) : q.source) + '</span>' : '') + '</div>' +
       '<p class="qtext">' + window.esc(window.displayQ ? window.displayQ(q).q : q.q) + '</p>' + (window.renderFigure ? window.renderFigure(q) : '') +
      '<p><b>सही उत्तर: ' + LETTERS[q.answer] + '. ' + window.esc(window.displayQ ? window.displayQ(q).options[q.answer] : q.options[q.answer]) + '</b></p>' +
      '<div class="expl"><b>व्याख्या:</b> ' + window.esc(window.cleanExplanation ? window.cleanExplanation(q.explanation) : q.explanation) + '</div></div>';
  }
  var nbHtml = '<h2 class="sec" id="notebook">गलती register (Auto Error Notebook)</h2>' +
    '<p class="sub">आपके हर गलत, E चिह्नित और छोड़े हुए सवाल का एक ही personal register — सही उत्तर, व्याख्या और Galti loop (कल यानी 48 घंटे के अंदर, फिर गलती के 3रे और 7वें दिन) की status के साथ। सही करते जाने पर सवाल रजिस्टर से हटते जाएँगे।</p>';
  if (!notebook.entries.length) {
    nbHtml += '<div class="empty"><h3>रजिस्टर खाली है</h3><p>test दें — गलत/छोड़े सवाल अपने आप यहाँ जुड़ जाएँगे।</p></div>';
  } else {
    nbHtml += '<div class="stat-grid">' +
      '<div class="stat"><b>' + notebook.openCount + '</b><span>खुली गलती (एक account)</span></div>' +
      '<div class="stat"><b>' + notebook.wrongCount + '</b><span>गलत सवाल</span></div>' +
      '<div class="stat"><b>' + notebook.eCount + '</b><span>E चिह्नित सवाल</span></div>' +
      '<div class="stat"><b>' + notebook.skippedCount + '</b><span>छोड़े सवाल</span></div>' +
      '<div class="stat"><b>' + notebook.dueCount + '</b><span>आज रिवीजन due</span></div></div>' +
      '<div class="filters no-print"><div class="filter-row"><span class="flabel">विषय</span>' +
      '<select class="sel" id="nb-filter"><option value="">सभी विषय (' + notebook.entries.length + ')</option>' +
      Object.keys(notebook.bySubject).sort().map(function (s) {
        return '<option value="' + window.esc(s) + '">' + window.esc(window.subjectLabel(s)) + ' (' + window.esc(notebook.bySubject[s]) + ')</option>';
      }).join('') + '</select>' +
      '<button class="btn small" id="nb-print" type="button"> Print / PDF</button>' +
      '<button class="btn small" id="nb-download" type="button">⬇ गलती register Download</button>' +
      (wrong.length ? '<a class="btn saffron small" href="test.html?id=wrong-retry">गलत सवालों का अभ्यास (' + wrong.length + ')</a>' : '') +
      '</div></div><div id="nb-list">' + notebook.entries.map(nbEntryHtml).join('') + '</div>';
  }

  var lastB = window.Backup ? window.Backup.lastBackup() : 0;
  var backupAgeDays = lastB ? Math.floor((Date.now() - lastB) / 86400000) : null;
  var backupReminder = attempts.length >= 5 && (!lastB || Date.now() - lastB > 7 * 86400000);
  var backupHtml = '<div class="panel no-print" style="margin-bottom:18px;border:2px solid var(--saffron)"><h3> प्रगति बैकअप (Backup / Restore) — ज़रूरी</h3>' +
    (backupReminder
      ? '<div role="alert" style="background:#fff3e0;border:2px solid #e8760a;border-radius:10px;padding:12px 14px;margin:10px 0;color:#7a3c00">' +
        '<b> बैकअप reminder:</b> आप ' + attempts.length + ' test दे चुके हैं और ' +
        (lastB ? 'पिछला बैकअप ' + backupAgeDays + ' दिन पुराना है (7 दिन से ज़्यादा)' : 'अभी तक कोई बैकअप नहीं लिया गया है') +
        '। अभी नीचे से बैकअप download करके सुरक्षित जगह रखें — device/browser बदलते ही बिना backup के सारी progress जा सकती है।</div>'
      : '') +
    '<p><b>ईमानदार नोट:</b> Login बिल्कुल free है — पूरा content उसी से खुलता है — <a href="login.html">login</a> किया हो तो प्रगति आपके account में sync होती है और दूसरे phone पर भी मिलती है; बिना login प्रगति सिर्फ़ इसी browser/device में रहती है। <span data-auth-status></span> ' +
    'इसलिए <b>backup file भी रखना सबसे सुरक्षित है</b> — login न हो तो दूसरे phone/browser पर ले जाने का यही रास्ता है। Browser data clear करना, phone बदलना या browser हटाना बिना login/backup के attempts, गलती register, revision और coach profile मिटा सकता है। ' +
    'वही file import करने से सब वापस आ जाता है (merge होता है, पुराना data नहीं मिटता)।</p>' +
    '<p><b>पिछला बैकअप:</b> ' + (lastB
      ? new Date(lastB).toLocaleString('hi-IN') + ' (' + (backupAgeDays === 0 ? 'आज' : backupAgeDays + ' दिन पहले') + ')'
      : 'कभी नहीं लिया गया') + '</p>' +
    '<div class="btn-row"><button class="btn saffron" id="backup-export" type="button">⬇ बैकअप Download करें</button>' +
    '<label class="btn ghost" for="backup-file" style="cursor:pointer">⬆ बैकअप Import करें</label>' +
    '<input type="file" id="backup-file" accept="application/json,.json" hidden>' +
    '<button class="btn ghost" id="backup-code-copy" type="button"> Backup Code Copy करें</button></div>' +
    '<p class="sub">दूसरे phone/domain पर ले जाना हो तो code copy करके वहाँ नीचे paste कर दें — file की ज़रूरत नहीं। Progress इसी device में IndexedDB में भी auto-mirror होती है, localStorage clear होने पर वापस आ जाती है।</p>' +
    '<div class="btn-row"><input id="backup-code-input" type="text" placeholder="यहाँ backup code paste करें (PYQG.…)" style="flex:1;min-width:220px;padding:10px;border:1px solid var(--border,#ccc);border-radius:8px">' +
    '<button class="btn" id="backup-code-import" type="button">Code से Restore करें</button></div>' +
    '<p id="backup-msg" class="sub"></p></div>';
  function bindBackup() {
    var ex = document.getElementById('backup-export');
    if (ex) ex.addEventListener('click', function () {
      var backupText = JSON.stringify(window.Backup.exportData(), null, 2);
      var backupName = 'suchna-anudeshak-backup-' + new Date().toISOString().slice(0, 16).replace('T', '-').replace(':', '') + '.json';
      var saveRes = window.PYQSave
        ? window.PYQSave.downloadText(backupName, backupText, 'application/json', { copyLabel: 'Backup text copy करो' })
        : null;
      if (!saveRes) {
        var blob = new Blob([backupText], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = backupName;
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      }
      document.getElementById('backup-msg').textContent = (saveRes && (saveRes.webview || !saveRes.ok)
        ? 'बैकअप download की कोशिश हुई (' + new Date().toLocaleString('hi-IN') + ') — इस app के browser में file न आए तो नीचे वाले banner से backup text copy कर लो या link copy करके Chrome में यही page खोलकर फिर download करो। यही आपकी progress की सुरक्षित copy है।'
        : 'बैकअप download हो गया (' +
        new Date().toLocaleString('hi-IN') + ')। इसे सुरक्षित रखें — यही आपकी progress की सुरक्षित copy है। page refresh करने पर ऊपर पिछला बैकअप तारीख़ update दिखेगी।');
    });
    var cc = document.getElementById('backup-code-copy');
    if (cc) cc.addEventListener('click', function () {
      var code = window.Backup.exportCode();
      var done = function () { document.getElementById('backup-msg').textContent = 'Backup code copy हो गया — इसे सुरक्षित जगह (WhatsApp/Notes) रख लें।'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, function () { window.PYQDialog.copyBox('Backup code copy करें:', code); });
      else window.PYQDialog.copyBox('Backup code copy करें:', code);
    });
    var ci = document.getElementById('backup-code-import');
    if (ci) ci.addEventListener('click', function () {
      try {
        var merged2 = window.Backup.importCode(document.getElementById('backup-code-input').value);
        document.getElementById('backup-msg').textContent = importMsg(merged2);
        setTimeout(function () { location.reload(); }, 900);
      } catch (e) { document.getElementById('backup-msg').textContent = e.message || 'Code सही नहीं है।'; }
    });
    var fi = document.getElementById('backup-file');
    if (fi) fi.addEventListener('change', function () {
      var file = fi.files && fi.files[0];
      if (!file) return;
      file.text().then(function (txt) {
        var parsed;
        try { parsed = JSON.parse(txt); } catch (e) {
          document.getElementById('backup-msg').textContent = 'File पढ़ी नहीं गई — यह JSON backup file नहीं है। सही backup file चुनें।';
          return;
        }
        try {
          var merged = window.Backup.importData(parsed);
          document.getElementById('backup-msg').textContent = importMsg(merged);
          setTimeout(function () { location.reload(); }, 900);
        } catch (e) {
          document.getElementById('backup-msg').textContent = e.message || 'यह सही बैकअप file नहीं है।';
        }
      });
    });
  }
  if (!attempts.length && !notebook.entries.length) {
  app.innerHTML = backupHtml + (window.F389 && window.F389.lastTimeAnalysis() ? window.F389.timeCardHtml(window.F389.lastTimeAnalysis()) : '') + (window.F389 ? window.F389.allSyllabusHtml() : '') + '<div class="empty"><h3>अभी कोई test नहीं दिया है</h3>' +
      '<p>पहला topic test दें — स्कोर, कमज़ोर विषय और गलत प्रश्न यहाँ दिखने लगेंगे।</p>' +
      '<p><a class="btn" href="tests.html">test शुरू करें</a></p></div>' + nbHtml;
    bindBackup(); bindNotebook();
    return;
  }

  var avg = attempts.length ? Math.round(attempts.reduce(function (a, x) { return a + x.percent; }, 0) / attempts.length * 10) / 10 : 0;
  var best = attempts.length ? attempts.reduce(function (a, x) { return Math.max(a, x.percent); }, -Infinity) : 0; /* sab percent negative hon to best 0% jhooth na dikhe */
  var testsDone = {};
  attempts.forEach(function (a) { testsDone[a.testId] = true; });

  var agg = {};
  attempts.forEach(function (a) {
    Object.keys(a.bySubject || {}).forEach(function (s) {
      var d = agg[s] || (agg[s] = { total: 0, correct: 0 });
      d.total += a.bySubject[s].total; d.correct += a.bySubject[s].correct;
    });
  });
  var weakRows = Object.keys(agg).sort(function (a, b) {
    return (agg[a].correct / agg[a].total) - (agg[b].correct / agg[b].total);
  }).map(function (s) {
    var pct = Math.round((agg[s].correct / agg[s].total) * 100);
    return '<tr><td>' + window.esc(window.subjectLabel(s)) + '</td><td>' + window.esc(agg[s].correct) + '/' + window.esc(agg[s].total) + '</td>' +
      '<td><div class="bar"><i style="width:' + pct + '%"></i></div></td><td>' + pct + '%</td>' +
      '<td><a href="tests.html?type=topic&subject=' + encodeURIComponent(s) + '">test दें</a></td></tr>';
  }).join('');

  var history = attempts.slice().reverse().slice(0, 30).map(function (a) {
    return '<tr><td>' + new Date(a.at).toLocaleDateString('hi-IN') + '</td><td>' + window.esc(a.title) + '</td>' +
      '<td>' + window.esc(a.score) + '/' + window.esc(a.maxScore) + '</td><td>' + window.esc(a.percent) + '%</td><td>' + window.esc(a.accuracy) + '%</td></tr>';
  }).join('');


  app.innerHTML = backupHtml +
    '<div class="stat-grid">' +
    '<div class="stat"><b>' + attempts.length + '</b><span>कुल प्रयास</span></div>' +
    '<div class="stat"><b>' + Object.keys(testsDone).length + '</b><span>अलग test दिए</span></div>' +
    '<div class="stat"><b>' + avg + '%</b><span>औसत स्कोर</span></div>' +
    '<div class="stat"><b>' + best + '%</b><span>सर्वश्रेष्ठ स्कोर</span></div>' +
    '<div class="stat"><b>' + notebook.openCount + '</b><span>खुली गलती (एक account)</span></div></div>' +
    (wrong.length
      ? '<div class="panel" style="margin-bottom:18px"><h3>गलत प्रश्न नोटबुक</h3>' +
        '<p>ये प्रश्न आपके पिछले testों में गलत हुए थे। सही करते ही सूची से हट जाएँगे।</p>' +
        '<div class="btn-row"><a class="btn saffron" href="test.html?id=wrong-retry">गलत प्रश्नों का अभ्यास करें (' + wrong.length + ')</a>' +
        '<button class="btn ghost" id="clear-wrong" type="button">नोटबुक साफ़ करें</button></div></div>'
      : '') +
    (weakRows ? '<h2 class="sec">विषय-वार प्रदर्शन</h2><p class="sub">सबसे कमज़ोर विषय सबसे ऊपर।</p>' +
      '<table class="analysis"><tr><th>विषय</th><th>सही</th><th></th><th>%</th><th></th></tr>' + weakRows + '</table>' : '') +
    (window.F389 && window.F389.lastTimeAnalysis() ? '<h2 class="sec">आख़िरी test का समय</h2>' + window.F389.timeCardHtml(window.F389.lastTimeAnalysis()) : '') +
    (window.F389 ? window.F389.allSyllabusHtml() : '') +
    (history ? '<h2 class="sec">हाल के प्रयास</h2>' +
      '<table class="analysis"><tr><th>तारीख़</th><th>test</th><th>स्कोर</th><th>%</th><th>सटीकता</th></tr>' + history + '</table>' : '') + nbHtml;

  bindBackup(); bindNotebook();
  var clearBtn = document.getElementById('clear-wrong');
  if (clearBtn) clearBtn.addEventListener('click', function () {
    window.PYQDialog.confirm('गलत प्रश्नों की नोटबुक साफ़ कर दें?', { yesLabel: 'हाँ, साफ़ करो' })
      .then(function (ok) { if (ok) { window.Store.clearWrong(); location.reload(); } });
  });
  }
  /* E-only / kism-khata prashn bhi load hon — warna notebook se gayab rahte the */
  var nbQueue = window.Coach ? window.Coach.revisionQueue() : {};
  var nbGalti = {};
  try { nbGalti = JSON.parse(localStorage.getItem('ssca_galti_v1') || '{}') || {}; } catch (e) {}
  var nbIds = window.Store.wrongIds()
    .concat(window.Store.skippedIds ? window.Store.skippedIds() : [])
    .concat(Object.keys(nbQueue))
    .concat(Object.keys(nbGalti).filter(function (id) { return nbGalti[id] && !nbGalti[id].closed; }));
  var needBank = nbIds.some(function (id) { return !window.BANK_BY_ID[id]; });
  if (needBank && window.loadForQids) {
    app.innerHTML = '<div class="empty"><h3>गलती register load हो रहा है…</h3></div>';
    window.loadForQids(nbIds).then(render).catch(render);
  } else {
    render();
  }
})();
