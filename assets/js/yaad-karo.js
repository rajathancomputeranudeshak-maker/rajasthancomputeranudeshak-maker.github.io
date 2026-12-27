/* Yaad Karo — app ke 3 kaam ke feature jo website par nahi the:
   1) Suno-Yaad Karo (notes sunna, browser ki Hindi awaaz)
   2) Likhkar Jawab (yaad karke likho, phir asal point se milao)
   3) Score Ladder (apne asal test score ki seedhi, fake rank nahi) */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  var root = document.getElementById('yaad-app');
  if (!root) return;
  var notes = window.NOTES || {};
  var subjects = Object.keys(notes);
  var hour = new Date().getHours();
  var subah = hour >= 5 && hour < 12;

  var html = '';
  if (subah) html += '<div class="card"><h2>सुबह Revision</h2><p>कल की गलती पहले दोहराओ, फिर नया पढ़ो — याद पक्की होती है।</p><p><a class="btn saffron" href="revision.html">कल की गलती दोहराओ →</a></p></div>';

  html += '<div class="card"><h2>सुनो-याद करो</h2><p>पढ़ने का मन न हो तो notes सुनो। विषय चुनो, play दबाओ — Hindi आवाज़ में एक-एक point बोलेगा।</p>' +
    '<p><select id="yk-subject" aria-label="विषय चुनो">' + subjects.map(function (k) { return '<option value="' + esc(k) + '">' + esc(notes[k].title || k) + '</option>'; }).join('') + '</select></p>' +
    '<p><button class="btn saffron" type="button" id="yk-play">▶ सुनना शुरू करो</button> ' +
    '<button class="btn" type="button" id="yk-pause">रुको</button> ' +
    '<button class="btn" type="button" id="yk-stop">बंद करो</button></p>' +
    '<p id="yk-now" aria-live="polite"></p></div>';

  html += '<div class="card"><h2>लिखकर जवाब</h2><p>Topic देखकर याद से लिखो, फिर असली point से मिलाओ। लिखने से याद विकल्प चुनने से ज़्यादा पक्की होती है।</p>' +
    '<div id="yk-write"></div></div>';

  html += '<div class="card"><h2>Score Ladder — अंक की सीढ़ी</h2><div id="yk-ladder"></div></div>';
  root.innerHTML = html;

  /* --- Suno-Yaad --- */
  var queue = [], qi = 0, playing = false;
  function speakNext() {
    if (!playing || qi >= queue.length) { playing = false; var n = document.getElementById('yk-now'); if (n && qi >= queue.length) n.textContent = 'पूरा सुन लिया। अब लिखकर जवाब में खुद को जाँचो।'; return; }
    var u = new SpeechSynthesisUtterance(queue[qi]);
    u.lang = 'hi-IN'; u.rate = 0.95;
    var v = (window.speechSynthesis.getVoices() || []).filter(function (x) { return /^hi/i.test(x.lang); })[0];
    if (v) u.voice = v;
    var now = document.getElementById('yk-now'); if (now) now.textContent = 'सुन रहे हो (' + (qi + 1) + '/' + queue.length + '): ' + queue[qi];
    u.onend = function () { qi++; speakNext(); };
    u.onerror = function () { qi++; speakNext(); };
    window.speechSynthesis.speak(u);
  }
  document.getElementById('yk-play').addEventListener('click', function () {
    if (!('speechSynthesis' in window)) { document.getElementById('yk-now').textContent = 'इस phone/browser में सुनने की सुविधा नहीं है। notes पढ़कर revision करो।'; return; }
    var key = document.getElementById('yk-subject').value, sec = (notes[key] || {}).sections || [];
    queue = []; sec.forEach(function (s) { queue.push(s.h); (s.points || []).forEach(function (p) { queue.push(p); }); });
    qi = 0; playing = true; window.speechSynthesis.cancel(); speakNext();
  });
  document.getElementById('yk-pause').addEventListener('click', function () {
    if (!('speechSynthesis' in window)) return;
    if (window.speechSynthesis.paused) window.speechSynthesis.resume(); else window.speechSynthesis.pause();
  });
  document.getElementById('yk-stop').addEventListener('click', function () {
    playing = false; if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    document.getElementById('yk-now').textContent = 'बंद कर दिया।';
  });

  /* --- Likhkar Jawab --- */
  var pool = [];
  subjects.forEach(function (k) { (notes[k].sections || []).forEach(function (s) { (s.points || []).forEach(function (p) { pool.push({ h: s.h, p: p }); }); }); });
  var stats = read('ssca_yaad_v1', { sahi: 0, galat: 0 });
  function nextWrite() {
    var box = document.getElementById('yk-write'); if (!box || !pool.length) return;
    var item = pool[Math.floor(Math.random() * pool.length)];
    box.innerHTML = '<p><b>Topic: ' + esc(item.h) + '</b> — इस पर जो याद है, अपने शब्दों में लिखो:</p>' +
      '<p><textarea id="yk-ans" rows="3" style="width:100%" placeholder="यहाँ लिखो…"></textarea></p>' +
      '<p><button class="btn saffron" type="button" id="yk-check">असली point देखो</button></p><div id="yk-result"></div>' +
      '<p>अब तक: सही याद ' + stats.sahi + ' · भूल गए ' + stats.galat + '</p>';
    document.getElementById('yk-check').addEventListener('click', function () {
      var r = document.getElementById('yk-result');
      r.innerHTML = '<p><b>असली point:</b> ' + esc(item.p) + '</p>' +
        '<p><button class="btn" type="button" id="yk-sahi">याद था ✓</button> <button class="btn" type="button" id="yk-galat">भूल गया</button></p>';
      document.getElementById('yk-sahi').addEventListener('click', function () { stats.sahi++; try { localStorage.setItem('ssca_yaad_v1', JSON.stringify(stats)); } catch (e) {} nextWrite(); });
      document.getElementById('yk-galat').addEventListener('click', function () { stats.galat++; try { localStorage.setItem('ssca_yaad_v1', JSON.stringify(stats)); } catch (e) {} nextWrite(); });
    });
  }
  nextWrite();

  /* --- Score Ladder --- */
  var reports = read('ssca_reports_v1', []);
  var pcts = (Array.isArray(reports) ? reports : []).map(function (r) {
    if (r && typeof r.pct === 'number') return r.pct;
    if (r && r.total) return Math.round((r.correct || r.score || 0) / r.total * 100);
    return null;
  }).filter(function (x) { return x != null && x >= 0 && x <= 100; });
  var lad = document.getElementById('yk-ladder');
  if (!pcts.length) {
    lad.innerHTML = '<p>अभी कोई test score नहीं है, इसलिए सीढ़ी खाली है — झूठा अंक नहीं दिखाएँगे। पहला test दो, सीढ़ी अपने आप बनेगी।</p><p><a class="btn saffron" href="tests.html">पहला test दो →</a></p>';
  } else {
    var best = Math.max.apply(null, pcts), last = pcts[pcts.length - 1];
    var steps = [40, 50, 60, 70, 80, 90];
    var next = steps.filter(function (s) { return s > best; })[0];
    lad.innerHTML = '<p>सबसे अच्छा score: <b>' + best + '%</b> · आखिरी test: <b>' + last + '%</b> · कुल test: ' + pcts.length + '</p>' +
      steps.map(function (s) { return '<p>' + (best >= s ? '✓' : '○') + ' ' + s + '% का पड़ाव' + (best >= s ? ' — पार' : '') + '</p>'; }).join('') +
      (next ? '<p>अगला पड़ाव <b>' + next + '%</b> है — सिर्फ़ <b>' + (next - best) + '%</b> और चाहिए। गलती दोहराओ, वहीं से अंक बढ़ेगा।</p>' : '<p>सारे पड़ाव पार — अब यही score हर mock में बनाए रखो।</p>');
  }
})();
