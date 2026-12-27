/* Dost se Battle v1 (2026-12-27) — host paper banata hai, khud khelta hai,
   phir WhatsApp/copy link se dost ko bulata hai. Dost wahi paper khelkar
   turant jeet-haar dekhta hai aur result link host ko wapas bhejta hai.
   Server nahi hai: paper ke qids + host score link me jaate hain, isliye
   dono ka paper hu-ba-hu ek hai. Live lobby/code-join Phase-2 (Supabase). */
(function () {
  'use strict';
  var root = document.getElementById('battle-app');
  if (!root) return;
  var esc = window.esc || function (s) { return String(s == null ? '' : s); };
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function loggedIn() { var s = read('ssca_auth_session_v1', null); return !!(s && (s.access_token || s.user)); }
  function guestPlayed() { return +localStorage.getItem('ssca_battle_guest_v1') || 0; }
  function record() { return read('ssca_battle_record_v1', { win: 0, loss: 0, draw: 0, streak: 0, best: 0, done: [] }); }
  function saveRecord(r) { write('ssca_battle_record_v1', r); }
  function seenSet() { return read('ssca_battle_seen_v1', []); }
  function markSeen(ids) {
    var s = seenSet(), m = {}; s.forEach(function (i) { m[i] = 1; });
    ids.forEach(function (i) { if (!m[i]) { s.push(i); m[i] = 1; } });
    if (s.length > 8000) s = s.slice(s.length - 8000);
    write('ssca_battle_seen_v1', s);
  }
  var AREAS = {
    raj: { label: 'राजस्थान GK', subjects: ['history', 'geography', 'culture', 'district', 'rajasthan-gk', 'panchayat', 'revenue'] },
    india: { label: 'भारत GK', subjects: ['india-gk', 'polity', 'economy', 'science', 'law'] },
    both: { label: 'राजस्थान + भारत GK', subjects: ['history', 'geography', 'culture', 'district', 'rajasthan-gk', 'panchayat', 'revenue', 'india-gk', 'polity', 'economy', 'science', 'law', 'current'] }
  };
  var pool = window.BATTLE_POOL || { subjects: [], topics: [], rows: [] };
  function areaRows(area, topic) {
    var subs = (AREAS[area] || AREAS.both).subjects;
    return pool.rows.filter(function (r) {
      if (subs.indexOf(pool.subjects[r[1]]) === -1) return false;
      if (topic && pool.topics[r[2]] !== topic) return false;
      return true;
    });
  }
  function topicOptions(area) {
    var count = {};
    areaRows(area, '').forEach(function (r) { var t = pool.topics[r[2]]; count[t] = (count[t] || 0) + 1; });
    return Object.keys(count).filter(function (t) { return count[t] >= 30; })
      .sort(function (a, b) { return count[b] - count[a]; }).slice(0, 60)
      .map(function (t) { return { t: t, n: count[t] }; });
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* Hard pehle: ~60% hard, baaki medium; easy tabhi jab pool chhota ho.
     Dekhe hue prashn repeat nahi (pool khatm ho to imaandari se batao). */
  function pick(area, topic, n) {
    var rows = areaRows(area, topic);
    var seen = {}; seenSet().forEach(function (i) { seen[i] = 1; });
    var fresh = rows.filter(function (r) { return !seen[r[0]]; });
    var reset = false;
    if (fresh.length < n) { fresh = rows; reset = true; }
    var hard = shuffle(fresh.filter(function (r) { return r[3] === 2; }));
    var med = shuffle(fresh.filter(function (r) { return r[3] === 1; }));
    var easy = shuffle(fresh.filter(function (r) { return r[3] === 0; }));
    var wantHard = Math.min(hard.length, Math.round(n * 0.6));
    var chosen = hard.slice(0, wantHard);
    chosen = chosen.concat(med.slice(0, n - chosen.length));
    if (chosen.length < n) chosen = chosen.concat(hard.slice(wantHard, wantHard + (n - chosen.length)));
    if (chosen.length < n) chosen = chosen.concat(easy.slice(0, n - chosen.length));
    return { ids: shuffle(chosen).map(function (r) { return r[0]; }), poolSize: rows.length, reset: reset };
  }
  function code6() {
    var c = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 6; i++) s += c[Math.floor(Math.random() * c.length)];
    return s;
  }
  function params() {
    var h = location.hash.replace(/^#/, ''), out = {};
    h.split('&').forEach(function (p) {
      var i = p.indexOf('='); if (i > 0) out[decodeURIComponent(p.slice(0, i))] = decodeURIComponent(p.slice(i + 1));
    });
    return out;
  }
  function linkFor(obj) {
    var parts = Object.keys(obj).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(obj[k]); });
    return location.origin + location.pathname + '#' + parts.join('&');
  }
  function scoreText(s) { return (Math.round(s * 100) / 100).toString(); }
  function fmtUsed(sec) { sec = +sec || 0; return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }
  function accText(correct, wrong) { var a = (+correct || 0) + (+wrong || 0); return a ? Math.round((+correct || 0) * 100 / a) + '%' : '—'; }
  function compareTable(aName, a, bName, b) {
    return '<table style="width:100%;text-align:center"><tr><th></th><th>' + esc(aName) + '</th><th>' + esc(bName) + '</th></tr>' +
      '<tr><td>अंक</td><td><b>' + scoreText(a.score) + '</b></td><td><b>' + scoreText(b.score) + '</b></td></tr>' +
      '<tr><td>सही / गलत</td><td>' + a.correct + ' / ' + a.wrong + '</td><td>' + b.correct + ' / ' + b.wrong + '</td></tr>' +
      '<tr><td>Accuracy</td><td>' + accText(a.correct, a.wrong) + '</td><td>' + accText(b.correct, b.wrong) + '</td></tr>' +
      '<tr><td>समय (speed)</td><td>' + fmtUsed(a.used) + '</td><td>' + fmtUsed(b.used) + '</td></tr></table>';
  }
  function recordLine() {
    var r = record();
    if (!r.win && !r.loss && !r.draw) return 'अभी कोई Battle नहीं खेला — पहला मुक़ाबला बनाओ।';
    return 'तुम्हारा record: <b>' + r.win + ' जीत · ' + r.loss + ' हार · ' + r.draw + ' बराबर</b>' +
      (r.streak > 1 ? ' · लगातार <b>' + r.streak + ' जीत</b> की streak' : '') +
      (r.best > 1 ? ' · सबसे अच्छी streak ' + r.best : '');
  }
  function applyResult(code, mine, theirs) {
    var r = record();
    if (r.done.indexOf(code) !== -1) return r;
    r.done.push(code); if (r.done.length > 200) r.done = r.done.slice(-200);
    if (mine > theirs) { r.win++; r.streak++; if (r.streak > r.best) r.best = r.streak; }
    else if (mine < theirs) { r.loss++; r.streak = 0; }
    else r.draw++;
    saveRecord(r); return r;
  }
  function guestGate() {
    if (!loggedIn() && guestPlayed() >= 3) {
      root.innerHTML = '<div class="card"><h2>3 Battle पूरे हो गए</h2>' +
        '<p>बिना login 3 Battle मिलते हैं। आगे खेलने के लिए free login करो — पैसा बिल्कुल नहीं लगेगा, तुम्हारा record और streak सुरक्षित रहेगा।</p>' +
        '<p><a class="btn saffron" href="login.html">Free login करो →</a></p><p>' + recordLine() + '</p></div>';
      return true;
    }
    return false;
  }

  /* ---------- Host setup ---------- */
  function showSetup() {
    if (guestGate()) return;
    var name = read('ssca_battle_name_v1', '');
    root.innerHTML =
      '<div class="card"><h2>Battle बनाओ — दोस्त को हराओ</h2>' +
      '<p>' + recordLine() + '</p>' +
      '<p><label>तुम्हारा नाम<br><input id="bt-name" maxlength="24" value="' + esc(name) + '" placeholder="जैसे: जयेश सुथार" style="width:100%"></label></p>' +
      '<p><label>प्रश्न कितने?<br><select id="bt-n" style="width:100%">' +
      '<option value="10">10 प्रश्न · 5 minute</option><option value="20" selected>20 प्रश्न · 10 minute</option><option value="30">30 प्रश्न · 15 minute</option></select></label></p>' +
      '<p><label>मैदान चुनो<br><select id="bt-area" style="width:100%">' +
      '<option value="raj">राजस्थान GK</option><option value="india">भारत GK</option><option value="both" selected>राजस्थान + भारत GK</option></select></label></p>' +
      '<p><label>Topic (चाहो तो)<br><select id="bt-topic" style="width:100%"></select></label></p>' +
      '<p id="bt-pool"></p>' +
      '<p>सही पर <b>+1</b>, गलत पर <b>−1/3</b>। प्रश्न असली PYQ हैं, hard ज़्यादा आएँगे, देखे हुए repeat नहीं होंगे। तुम खेलकर link भेजोगे, दोस्त वही paper खेलेगा।</p>' +
      '<p><button class="btn saffron" type="button" id="bt-start">Battle शुरू करो →</button></p></div>';
    var areaEl = document.getElementById('bt-area'), topicEl = document.getElementById('bt-topic');
    function fillTopics() {
      var opts = topicOptions(areaEl.value);
      topicEl.innerHTML = '<option value="">सारे topic मिलाकर</option>' + opts.map(function (o) {
        return '<option value="' + esc(o.t) + '">' + esc(o.t) + ' (' + o.n + ' प्रश्न)</option>';
      }).join('');
      document.getElementById('bt-pool').textContent = 'इस मैदान में ' + areaRows(areaEl.value, '').length.toLocaleString('en-IN') + ' असली प्रश्न हैं।';
    }
    areaEl.addEventListener('change', fillTopics); fillTopics();
    document.getElementById('bt-start').addEventListener('click', function () {
      var host = document.getElementById('bt-name').value.trim() || 'Host';
      write('ssca_battle_name_v1', host);
      var n = +document.getElementById('bt-n').value;
      var picked = pick(areaEl.value, topicEl.value, n);
      if (picked.ids.length < n) { alert('इस topic में इतने प्रश्न नहीं हैं, दूसरा topic चुनो।'); return; }
      play({ host: host, n: n, area: areaEl.value, topic: topicEl.value, code: code6(), ids: picked.ids, role: 'host' });
    });
  }

  /* ---------- Play ---------- */
  function play(b) {
    root.innerHTML = '<div class="card"><h2>Paper तैयार हो रहा है…</h2><p>सिर्फ़ तुम्हारे ' + b.n + ' प्रश्न load हो रहे हैं।</p></div>';
    var load = window.loadForQids ? window.loadForQids(b.ids) : Promise.resolve();
    load.then(function () {
      var qs = b.ids.map(function (id) { return window.BANK_BY_ID[id]; }).filter(Boolean);
      /* Kuch prashn na mile to ek baar poora bank load karke phir jaancho —
         chunk map kabhi purana ho jaye to bhi paper atke nahi (v274). */
      if (qs.length < b.ids.length && window.loadBank) {
        return window.loadBank().then(function () {
          qs = b.ids.map(function (id) { return window.BANK_BY_ID[id]; }).filter(Boolean);
          return qs;
        });
      }
      return qs;
    }).then(function (qs) {
      if (qs.length < b.ids.length) {
        root.innerHTML = '<div class="card"><h2>Paper load नहीं हुआ</h2><p>Network जाँचकर फिर खोलो।</p><p><a class="btn" href="battle.html">Battle पर वापस</a></p></div>';
        return;
      }
      if (window.loadHindi) window.loadHindi().catch(function () {}).then(function () { run(b, qs); });
      else run(b, qs);
    }).catch(function () {
      root.innerHTML = '<div class="card"><h2>Paper load नहीं हुआ</h2><p>Network जाँचकर फिर खोलो।</p></div>';
    });
  }
  function run(b, qs) {
    var answers = qs.map(function () { return -1; }), idx = 0;
    var totalSec = b.n * 30, left = totalSec, started = Date.now(), timer = null, submitted = false;
    function fmt(s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
    function render() {
      var q = qs[idx], d = window.displayQ ? window.displayQ(q) : q;
      root.innerHTML =
        '<div class="card"><p><b>' + esc(b.host) + ' का Battle</b> · code <b>' + esc(b.code) + '</b> · ' +
        esc((AREAS[b.area] || {}).label || '') + (b.topic ? ' · ' + esc(b.topic) : '') + '</p>' +
        '<p style="font-size:20px"><b>समय बचा: <span id="bt-time">' + fmt(left) + '</span></b> · प्रश्न ' + (idx + 1) + '/' + qs.length +
        ' · सही +1, गलत −1/3</p>' +
        '<h2 style="font-size:19.5px;line-height:1.55">' + esc(d.q) + '</h2>' +
        d.options.map(function (o, i) {
          return '<p><button class="btn ' + (answers[idx] === i ? 'saffron' : 'ghost') + '" type="button" data-opt="' + i + '" style="width:100%;text-align:left">' +
            'ABCD'[i] + '. ' + esc(o) + '</button></p>';
        }).join('') +
        '<p><button class="btn ghost" type="button" id="bt-prev"' + (idx === 0 ? ' disabled' : '') + '>← पिछला</button> ' +
        (idx < qs.length - 1
          ? '<button class="btn" type="button" id="bt-next">अगला →</button>'
          : '<button class="btn saffron" type="button" id="bt-submit">Submit करो</button>') + '</p>' +
        '<p>जवाब दिए: ' + answers.filter(function (a) { return a >= 0; }).length + '/' + qs.length + '</p></div>';
      root.querySelectorAll('[data-opt]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          answers[idx] = +btn.getAttribute('data-opt');
          if (idx < qs.length - 1) idx++;
          render();
        });
      });
      var prev = document.getElementById('bt-prev'), next = document.getElementById('bt-next'), sub = document.getElementById('bt-submit');
      if (prev) prev.addEventListener('click', function () { idx--; render(); });
      if (next) next.addEventListener('click', function () { idx++; render(); });
      if (sub) sub.addEventListener('click', function () { finish(false); });
    }
    function finish(auto) {
      if (submitted) return; submitted = true;
      if (timer) clearInterval(timer);
      var used = Math.min(totalSec, Math.round((Date.now() - started) / 1000));
      var correct = 0, wrong = 0;
      qs.forEach(function (q, i) {
        if (answers[i] === q.answer) correct++;
        else if (answers[i] >= 0) wrong++;
      });
      var score = correct - wrong / 3;
      markSeen(b.ids);
      if (!loggedIn()) { try { localStorage.setItem('ssca_battle_guest_v1', String(guestPlayed() + 1)); } catch (e) {} }
      showResult(b, qs, answers, { correct: correct, wrong: wrong, score: score, used: used, auto: auto });
    }
    timer = setInterval(function () {
      left--;
      var el = document.getElementById('bt-time');
      if (el) el.textContent = fmt(Math.max(0, left));
      if (left <= 0) finish(true);
    }, 1000);
    render();
  }

  /* ---------- Result ---------- */
  function explanations(qs, answers) {
    return '<div class="card"><h2>हर प्रश्न की व्याख्या</h2>' + qs.map(function (q, i) {
      var d = window.displayQ ? window.displayQ(q) : q;
      var mine = answers[i], ok = mine === q.answer;
      return '<details style="margin:10px 0"><summary><b>' + (i + 1) + '. ' + (ok ? 'सही ✓' : mine < 0 ? 'छोड़ा' : 'गलत ✗') + '</b> ' + esc(d.q) + '</summary>' +
        '<p>सही जवाब: <b>' + 'ABCD'[q.answer] + '. ' + esc(d.options[q.answer]) + '</b>' +
        (mine >= 0 && !ok ? '<br>तुम्हारा जवाब: ' + 'ABCD'[mine] + '. ' + esc(d.options[mine]) : '') + '</p>' +
        '<p>' + esc(window.cleanExplanation ? window.cleanExplanation(q.explanation || '') : (q.explanation || '')) + '</p>' +
        '<p style="color:var(--muted)">' + esc(q.pyqPaper || q.paper || '') + '</p></details>';
    }).join('') + '</div>';
  }
  function shareButtons(text, link) {
    return '<p><a class="btn saffron" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' +
      encodeURIComponent(text + ' ' + link) + '">WhatsApp पर भेजो</a> ' +
      '<button class="btn ghost" type="button" id="bt-copy">Link copy करो</button></p>' +
      '<p><input readonly value="' + esc(link) + '" style="width:100%" onclick="this.select()"></p>';
  }
  function bindCopy(link) {
    var c = document.getElementById('bt-copy');
    if (c) c.addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(link).then(function () { c.textContent = 'Copy हो गया ✓'; });
      else c.textContent = 'ऊपर link चुनकर copy करो';
    });
  }
  function showResult(b, qs, answers, r) {
    var head = '<div class="card"><h2>' + (r.auto ? 'समय पूरा — ' : '') + 'तुम्हारा score: ' + scoreText(r.score) + '/' + b.n + '</h2>' +
      '<p>सही ' + r.correct + ' · गलत ' + r.wrong + ' · छोड़े ' + (b.n - r.correct - r.wrong) +
      ' · समय ' + Math.floor(r.used / 60) + ':' + ('0' + (r.used % 60)).slice(-2) + '</p>';
    if (b.role === 'host') {
      var invite = linkFor({ join: b.code, host: b.host, n: b.n, area: b.area, topic: b.topic || '', q: b.ids.join(','),
        hs: scoreText(r.score), hc: r.correct, hw: r.wrong, ht: r.used });
      root.innerHTML = head +
        '<p>अब दोस्त को यही paper भेजो। वो खेलेगा तो तुरंत पता चलेगा कौन जीता।</p>' +
        shareButtons(b.host + ' ने PYQ Ghar पर Battle बनाया है — वही paper खेलकर हराओ तो जानें! Code: ' + b.code, invite) +
        '<p>' + recordLine() + '</p><p><a class="btn ghost" href="battle.html">नया Battle बनाओ</a></p></div>' +
        explanations(qs, answers);
      bindCopy(invite);
    } else {
      var hostScore = parseFloat(b.hs || '0');
      var verdict = r.score > hostScore ? 'तुम जीत गए! 🏆' : r.score < hostScore ? esc(b.host) + ' जीत गया' : 'मुक़ाबला बराबर रहा';
      applyResult(b.code, r.score, hostScore);
      var back = linkFor({ result: b.code, host: b.host, guest: b.guest, n: b.n, area: b.area, topic: b.topic || '',
        hs: scoreText(hostScore), hc: b.hc, hw: b.hw, ht: b.ht, gs: scoreText(r.score), gc: r.correct, gw: r.wrong, gt: r.used });
      root.innerHTML = head +
        '<h2>' + verdict + '</h2>' + compareTable(b.guest, r, b.host, { score: hostScore, correct: +b.hc || 0, wrong: +b.hw || 0, used: +b.ht || 0 }) +
        '<p>Result ' + esc(b.host) + ' को वापस भेजो, उसका record भी जुड़ जाएगा।</p>' +
        shareButtons('Battle result: ' + b.guest + ' ' + scoreText(r.score) + ' — ' + b.host + ' ' + scoreText(hostScore) + '. PYQ Ghar पर अगला मुक़ाबला?', back) +
        '<p>' + recordLine() + '</p><p><a class="btn saffron" href="battle.html">बदला लो — नया Battle बनाओ</a></p></div>' +
        explanations(qs, answers);
      bindCopy(back);
    }
    window.scrollTo(0, 0);
  }

  /* ---------- Join / result-back ---------- */
  function showJoin(p) {
    if (guestGate()) return;
    var name = read('ssca_battle_name_v1', '');
    root.innerHTML = '<div class="card"><h2>' + esc(p.host || 'दोस्त') + ' ने तुम्हें Battle में बुलाया है</h2>' +
      '<p>' + esc(p.n || '') + ' प्रश्न · ' + esc((AREAS[p.area] || {}).label || 'GK') + (p.topic ? ' · ' + esc(p.topic) : '') +
      ' · समय ' + (p.n || 0) / 2 + ' minute · सही +1, गलत −1/3</p>' +
      '<p>वही paper है जो ' + esc(p.host || 'host') + ' ने खेला था। Score छिपा है — खेलकर ही पता चलेगा।</p>' +
      '<p><label>तुम्हारा नाम<br><input id="bt-guest" maxlength="24" value="' + esc(name) + '" placeholder="जैसे: जयेश सुथार" style="width:100%"></label></p>' +
      '<p><button class="btn saffron" type="button" id="bt-join">मुक़ाबला शुरू करो →</button></p>' +
      '<p>' + recordLine() + '</p></div>';
    document.getElementById('bt-join').addEventListener('click', function () {
      var guest = document.getElementById('bt-guest').value.trim() || 'दोस्त';
      write('ssca_battle_name_v1', guest);
      play({ host: p.host, guest: guest, n: +p.n, area: p.area, topic: p.topic || '', code: p.join,
        ids: String(p.q || '').split(',').filter(Boolean), hs: p.hs, hc: p.hc, hw: p.hw, ht: p.ht, role: 'guest' });
    });
  }
  function showResultBack(p) {
    var hs = parseFloat(p.hs || '0'), gs = parseFloat(p.gs || '0');
    applyResult(p.result, hs, gs);
    var verdict = hs > gs ? 'तुम जीत गए! 🏆' : hs < gs ? esc(p.guest || 'दोस्त') + ' जीत गया' : 'मुक़ाबला बराबर रहा';
    root.innerHTML = '<div class="card"><h2>' + verdict + '</h2>' +
      compareTable(p.host || 'तुम', { score: hs, correct: +p.hc || 0, wrong: +p.hw || 0, used: +p.ht || 0 }, p.guest || 'दोस्त', { score: gs, correct: +p.gc || 0, wrong: +p.gw || 0, used: +p.gt || 0 }) +
      '<p>' + recordLine() + '</p>' +
      '<p><a class="btn saffron" href="battle.html">अगला Battle बनाओ</a></p></div>';
  }

  var p = params();
  if (p.join && p.q) showJoin(p);
  else if (p.result) showResultBack(p);
  else showSetup();
})();
