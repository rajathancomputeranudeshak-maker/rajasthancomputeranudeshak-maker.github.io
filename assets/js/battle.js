/* Dost se Battle LIVE (v289, 2026-12-28) — Host/Join do option.
   Host naam + 10/20/30 + Rajasthan/India GK/dono + topic chunta hai,
   WhatsApp/copy link ya 6-ank code se dost join karta hai. Dono lobby
   me ready karte hain, sirf host start karta hai, ek hi paper dono
   phone par ek saath CBT jaisa chalta hai, saamne wale ki live
   progress (kitne/kul) dikhti hai, pehle submit bhi dikhta hai.
   Raasta: Supabase Realtime broadcast+presence (bina SQL, bina paisa).
   Disconnect/refresh par wahi Battle resume hota hai, samay chalta
   rehta hai. Samay khatm + 2 minute tak dost na aaye/submit na kare
   to dusra jeeta mana jaata hai (walkover) — niyam screen par saaf. */
(function () {
  'use strict';
  var root = document.getElementById('battle-app');
  if (!root) return;
  var esc = window.esc || function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function loggedIn() { var s = read('ssca_auth_session_v1', null); return !!(s && (s.access_token || s.user)); }
  function guestPlayed() { return +localStorage.getItem('ssca_battle_guest_v1') || 0; }
  function record() { return read('ssca_battle_record_v1', { win: 0, loss: 0, draw: 0, streak: 0, best: 0, done: [] }); }
  function uid() {
    var u = read('ssca_battle_uid_v1', '');
    if (!u) { u = 'u' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); write('ssca_battle_uid_v1', u); }
    return u;
  }
  var ME = uid();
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
  function scoreText(s) { return (Math.round((+s || 0) * 100) / 100).toString(); }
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
    write('ssca_battle_record_v1', r); return r;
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

  /* ================= Live session ================= */
  var S = null;          /* session state */
  var ws = null, wsRef = 0, hbTimer = null, reTimer = null, reTry = 0, wsClosedByUs = false;
  var tickTimer = null, joinWaitTimer = null, syncTimer = null;
  function saveSession() {
    if (!S) { try { localStorage.removeItem('ssca_battle_live_v1'); } catch (e) {} return; }
    var c = {}; Object.keys(S).forEach(function (k) { if (k !== 'qs' && k !== 'presence' && k !== 'connected') c[k] = S[k]; });
    write('ssca_battle_live_v1', c);
  }
  function answeredCount() { return S && S.answers ? S.answers.filter(function (a) { return a >= 0; }).length : 0; }
  function totalSec() { return (S ? S.n : 20) * 30; }
  function inviteLink() { return location.origin + location.pathname + '#join=' + S.code; }

  function rtConfig() {
    var c = window.AUTH_CONFIG || {};
    return { url: String(c.url || '').replace(/\/+$/, ''), key: String(c.anonKey || '') };
  }
  function topic() { return 'realtime:battle-' + S.code; }
  function wsSend(t, event, payload) {
    if (!ws || ws.readyState !== 1) return false;
    wsRef++;
    try { ws.send(JSON.stringify({ topic: t, event: event, payload: payload, ref: String(wsRef), join_ref: '1' })); return true; }
    catch (e) { return false; }
  }
  function broadcast(event, payload) {
    payload = payload || {};
    payload.from = ME; payload.role = S.role; payload.name = S.myName;
    return wsSend(topic(), 'broadcast', { type: 'broadcast', event: event, payload: payload });
  }
  var lastTrack = 0;
  function presenceTrack(force) {
    var now = Date.now();
    if (!force && now - lastTrack < 3000) return; /* presence rate-limit se bacho */
    lastTrack = now;
    wsSend(topic(), 'presence', { event: 'track', payload: {
      name: S.myName, role: S.role, ready: !!S.readyMe,
      answered: answeredCount(), total: S.n, submitted: !!S.mySubmit
    } });
  }
  function mySync() {
    return {
      name: S.myName, role: S.role, ready: !!S.readyMe,
      answered: answeredCount(), total: S.n,
      submit: S.mySubmit || null, started: !!S.started, startAt: S.startAt || 0,
      n: S.n, area: S.area, topicName: S.topic || '', ids: S.ids || [],
      hostName: S.role === 'host' ? S.myName : (S.oppName || '')
    };
  }
  function connect() {
    var cfg = rtConfig();
    if (!cfg.url || !cfg.key) { showNetError('Battle server की setting नहीं मिली।'); return; }
    var host = cfg.url.replace(/^https?:\/\//, '');
    wsClosedByUs = false;
    try { ws = new WebSocket('wss://' + host + '/realtime/v1/websocket?apikey=' + encodeURIComponent(cfg.key) + '&vsn=1.0.0'); }
    catch (e) { scheduleReconnect(); return; }
    ws.onopen = function () {
      S._joinRef = String(wsRef + 1);
      wsSend(topic(), 'phx_join', {
        config: { broadcast: { self: false, ack: false }, presence: { key: ME }, private: false },
        access_token: cfg.key
      });
      if (hbTimer) clearInterval(hbTimer);
      hbTimer = setInterval(function () { wsSend('phoenix', 'heartbeat', {}); }, 25000);
      if (syncTimer) clearInterval(syncTimer);
      /* Har 5 second apni sthiti dobara bhejo: ek broadcast kho jaye
         (ready/progress/submit) to dusri taraf khud jud jayega. */
      syncTimer = setInterval(function () {
        if (!S || S.finished || !S.connected) return;
        presenceTrack();
        broadcast('sync', { sync: mySync() });
      }, 5000);
    };
    ws.onmessage = function (m) {
      var d; try { d = JSON.parse(m.data); } catch (e) { return; }
      if (d.event === 'phx_close' || d.event === 'phx_error' ||
          (d.event === 'system' && d.payload && d.payload.status === 'error')) {
        /* Channel band ho gaya (rate-limit/network): poora reconnect */
        S.connected = false; refreshLiveUI();
        try { ws.close(); } catch (e) {}
        return;
      }
      if (d.event === 'phx_reply' && d.topic === topic() && d.ref === S._joinRef &&
          d.payload && d.payload.status === 'ok') {
        reTry = 0; S.connected = true;
        presenceTrack(true);
        broadcast('hello', { sync: mySync() });
        refreshLiveUI();
        return;
      }
      if (d.event === 'presence_state' || d.event === 'presence_diff') { onPresence(d); return; }
      if (d.event === 'broadcast' && d.payload) onBroadcast(d.payload.event, d.payload.payload || {});
    };
    ws.onclose = function () {
      S.connected = false; refreshLiveUI();
      if (!wsClosedByUs) scheduleReconnect();
    };
    ws.onerror = function () { try { ws.close(); } catch (e) {} };
  }
  function scheduleReconnect() {
    if (reTimer || !S || S.finished) return;
    var wait = Math.min(8000, 1000 * Math.pow(2, reTry++));
    reTimer = setTimeout(function () { reTimer = null; if (S && !S.finished) connect(); }, wait);
  }
  function disconnect() {
    wsClosedByUs = true;
    if (hbTimer) clearInterval(hbTimer);
    if (syncTimer) { clearInterval(syncTimer); syncTimer = null; }
    if (reTimer) { clearTimeout(reTimer); reTimer = null; }
    if (ws) { try { ws.close(); } catch (e) {} ws = null; }
  }
  function onPresence(d) {
    if (!S) return;
    S.presence = S.presence || {};
    function apply(map, isJoin) {
      Object.keys(map || {}).forEach(function (k) {
        if (isJoin) S.presence[k] = (map[k].metas && map[k].metas[0]) || {};
        else delete S.presence[k];
      });
    }
    if (d.event === 'presence_state') { S.presence = {}; apply(d.payload, true); }
    else { apply(d.payload && d.payload.joins, true); apply(d.payload && d.payload.leaves, false); }
    var opp = null;
    Object.keys(S.presence).forEach(function (k) {
      if (k !== ME && S.presence[k].role && S.presence[k].role !== S.role) opp = S.presence[k];
    });
    var was = S.oppPresent;
    if (opp) S.oppPresent = true;
    else if (d.event === 'presence_diff' && d.payload && d.payload.leaves &&
             Object.keys(d.payload.leaves).length) S.oppPresent = false;
    if (opp) {
      if (opp.name) S.oppName = opp.name;
      if (typeof opp.ready === 'boolean' && !S.started) S.readyOpp = opp.ready;
      if (typeof opp.answered === 'number') S.oppAnswered = Math.max(S.oppAnswered || 0, opp.answered);
      if (opp.submitted) S.oppSubmitted = true;
    }
    saveSession();
    if (was !== S.oppPresent || opp) refreshLiveUI();
  }
  function mergeOpp(p) {
    if (!p || p.from === ME) return;
    if (p.name) S.oppName = p.name;
    S.oppPresent = true;
    var sy = p.sync || p;
    if (typeof sy.ready === 'boolean' && !S.started) S.readyOpp = sy.ready;
    if (typeof sy.answered === 'number') S.oppAnswered = Math.max(S.oppAnswered || 0, sy.answered);
    if (sy.submit) { S.oppSubmit = sy.submit; S.oppSubmitted = true; }
  }
  function onBroadcast(event, p) {
    if (!S || !p || p.from === ME) return;
    if (event === 'hello') {
      mergeOpp(p);
      if (S.role === 'host') {
        broadcast('config', { sync: mySync() });
        if (S.started) broadcast('start', { startAt: S.startAt, ids: S.ids, n: S.n, area: S.area, topicName: S.topic || '' });
        if (S.mySubmit) broadcast('submit', { submit: S.mySubmit });
        else if (S.started) broadcast('progress', { answered: answeredCount(), total: S.n });
      } else {
        broadcast('sync', { sync: mySync() });
      }
      refreshLiveUI(); return;
    }
    if (event === 'config' || event === 'sync') {
      var sy = p.sync || {};
      mergeOpp(p);
      if (S.role === 'guest' && sy.ids && sy.ids.length && !S.ids.length) {
        S.ids = sy.ids; S.n = sy.n || sy.ids.length; S.area = sy.area || S.area;
        S.topic = sy.topicName || ''; S.oppName = sy.hostName || p.name || S.oppName;
        S.answers = S.ids.map(function () { return -1; });
        if (joinWaitTimer) { clearTimeout(joinWaitTimer); joinWaitTimer = null; }
        saveSession(); preloadPaper(); showLobby();
      }
      if (sy.started && sy.startAt && !S.started && S.role === 'guest') beginPlay(sy.startAt);
      if (S.role === 'host' && event === 'sync' && S.started && !sy.started) {
        broadcast('start', { startAt: S.startAt, ids: S.ids, n: S.n, area: S.area, topicName: S.topic || '' });
      }
      saveSession(); refreshLiveUI(); return;
    }
    if (event === 'ready') { mergeOpp(p); S.readyOpp = !!p.ready; saveSession(); refreshLiveUI(); return; }
    if (event === 'start') {
      if (S.role !== 'guest') return;
      mergeOpp(p);
      if (p.ids && p.ids.length && !S.ids.length) {
        S.ids = p.ids; S.n = p.n || p.ids.length; S.area = p.area || S.area; S.topic = p.topicName || '';
        S.answers = S.ids.map(function () { return -1; });
        preloadPaper();
      }
      beginPlay(p.startAt || Date.now());
      return;
    }
    if (event === 'progress') { mergeOpp(p); saveSession(); refreshLiveUI(); return; }
    if (event === 'submit') {
      mergeOpp(p); saveSession();
      if (S.mySubmit) showResult(false); else refreshLiveUI();
      return;
    }
  }
  function refreshLiveUI() {
    if (!S || S.finished) return;
    if (S.phase === 'lobby') showLobby(true);
    else if (S.phase === 'play') updateHud();
    else if (S.phase === 'waiting') showWaiting(true);
  }

  /* ================= Paper ================= */
  function preloadPaper() {
    if (!S.ids || !S.ids.length) return Promise.resolve(false);
    S.paperReady = false;
    var load = window.loadForQids ? window.loadForQids(S.ids) : Promise.resolve();
    return load.then(function () {
      var qs = S.ids.map(function (id) { return window.BANK_BY_ID && window.BANK_BY_ID[id]; }).filter(Boolean);
      if (qs.length < S.ids.length && window.loadBank) {
        return window.loadBank().then(function () {
          return S.ids.map(function (id) { return window.BANK_BY_ID[id]; }).filter(Boolean);
        });
      }
      return qs;
    }).then(function (qs) {
      if (window.loadHindi) return window.loadHindi().catch(function () {}).then(function () { return qs; });
      return qs;
    }).then(function (qs) {
      S.qs = qs; S.paperReady = qs.length === S.ids.length;
      refreshLiveUI();
      return S.paperReady;
    }).catch(function () { S.paperReady = false; refreshLiveUI(); return false; });
  }

  /* ================= Home: Host / Join ================= */
  function showHome(prefillCode) {
    disconnect();
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
    var saved = read('ssca_battle_live_v1', null);
    var resumeHtml = '';
    if (saved && saved.code && !saved.finished && Date.now() - (saved.createdAt || 0) < 3 * 3600 * 1000) {
      resumeHtml = '<div class="card"><h2>आधा Battle बचा है</h2><p>Code <b>' + esc(saved.code) + '</b> · ' +
        (saved.role === 'host' ? 'तुम Host हो' : 'तुम Join किए हो') +
        (saved.started ? ' · Battle शुरू हो चुका था, समय चल रहा है' : ' · lobby में था') + '</p>' +
        '<p><button class="btn saffron" type="button" id="bt-resume">वहीं से आगे बढ़ो →</button> ' +
        '<button class="btn ghost" type="button" id="bt-discard">पुराना छोड़ो</button></p></div>';
    }
    var name = read('ssca_battle_name_v1', '');
    root.innerHTML = resumeHtml +
      '<div class="card"><h2>दोस्त से Battle — live मुक़ाबला</h2><p>' + recordLine() + '</p>' +
      '<p>दोनों phone पर <b>एक ही paper, एक साथ live</b> चलेगा। सामने वाले ने कितने प्रश्न किए, वो भी live दिखेगा। ' +
      'सही पर <b>+1</b>, गलत पर <b>−1/3</b>। बिना login 3 Battle, फिर free login।</p>' +
      '<p><label>तुम्हारा नाम<br><input id="bt-name" maxlength="24" value="' + esc(name) + '" placeholder="जैसे: जयेश सुथार" style="width:100%"></label></p>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
      '<button class="btn saffron" type="button" id="bt-host-btn" style="padding:16px 8px">🏠 Host बनाओ<br><small>मैं paper चुनूँगा</small></button>' +
      '<button class="btn" type="button" id="bt-join-btn" style="padding:16px 8px">🤝 Join करो<br><small>दोस्त ने बुलाया है</small></button></div>' +
      '<div id="bt-panel"></div></div>';
    var panel = document.getElementById('bt-panel');
    function myName() {
      var v = document.getElementById('bt-name').value.trim();
      if (!v) { alert('पहले अपना नाम लिखो, दोस्त को वही दिखेगा।'); return ''; }
      write('ssca_battle_name_v1', v); return v;
    }
    document.getElementById('bt-host-btn').addEventListener('click', function () {
      if (guestGate()) return;
      panel.innerHTML =
        '<hr><h3>Host — paper तुम चुनो</h3>' +
        '<p><label>प्रश्न कितने?<br><select id="bt-n" style="width:100%">' +
        '<option value="10">10 प्रश्न · 5 minute</option><option value="20" selected>20 प्रश्न · 10 minute</option><option value="30">30 प्रश्न · 15 minute</option></select></label></p>' +
        '<p><label>मैदान चुनो<br><select id="bt-area" style="width:100%">' +
        '<option value="raj">राजस्थान GK</option><option value="india">भारत GK</option><option value="both" selected>राजस्थान + भारत GK</option></select></label></p>' +
        '<p><label>Topic (चाहो तो)<br><select id="bt-topic" style="width:100%"></select></label></p>' +
        '<p id="bt-pool"></p>' +
        '<p>प्रश्न असली PYQ हैं, hard ज़्यादा आएँगे, देखे हुए repeat नहीं होंगे। Lobby बनेगी, दोस्त link/code से आएगा, दोनों ready करोगे, फिर <b>तुम</b> start करोगे।</p>' +
        '<p><button class="btn saffron" type="button" id="bt-create">Lobby बनाओ →</button></p>';
      var areaEl = document.getElementById('bt-area'), topicEl = document.getElementById('bt-topic');
      function fillTopics() {
        var opts = topicOptions(areaEl.value);
        topicEl.innerHTML = '<option value="">सारे topic मिलाकर</option>' + opts.map(function (o) {
          return '<option value="' + esc(o.t) + '">' + esc(o.t) + ' (' + o.n + ' प्रश्न)</option>';
        }).join('');
        document.getElementById('bt-pool').textContent = 'इस मैदान में ' + areaRows(areaEl.value, '').length.toLocaleString('en-IN') + ' असली प्रश्न हैं।';
      }
      areaEl.addEventListener('change', fillTopics); fillTopics();
      document.getElementById('bt-create').addEventListener('click', function () {
        var host = myName(); if (!host) return;
        var n = +document.getElementById('bt-n').value;
        var picked = pick(areaEl.value, topicEl.value, n);
        if (picked.ids.length < n) { alert('इस topic में इतने प्रश्न नहीं हैं, दूसरा topic चुनो।'); return; }
        startSession({
          code: code6(), role: 'host', myName: host, oppName: '', n: n,
          area: areaEl.value, topic: topicEl.value, ids: picked.ids,
          answers: picked.ids.map(function () { return -1; }), idx: 0,
          readyMe: false, readyOpp: false, started: false, startAt: 0,
          mySubmit: null, oppSubmit: null, oppAnswered: 0, oppPresent: false,
          phase: 'lobby', createdAt: Date.now(), guestCounted: false, finished: false
        });
      });
    });
    document.getElementById('bt-join-btn').addEventListener('click', function () { showJoinPanel(prefillCode || ''); });
    function showJoinPanel(code) {
      if (guestGate()) return;
      panel.innerHTML =
        '<hr><h3>Join — दोस्त का code डालो</h3>' +
        '<p><label>Battle code (6 अंक/अक्षर)<br><input id="bt-code" maxlength="6" value="' + esc(code) + '" placeholder="जैसे: AM3BQX" style="width:100%;text-transform:uppercase;font-size:20px;letter-spacing:3px"></label></p>' +
        '<p>Host को lobby खुला रखना होगा। Join करते ही दोनों एक-दूसरे को lobby में दिखोगे, दोनों ready करोगे, Host start करेगा।</p>' +
        '<p><button class="btn saffron" type="button" id="bt-join-go">Lobby में जाओ →</button></p>';
      document.getElementById('bt-join-go').addEventListener('click', function () {
        var guest = myName(); if (!guest) return;
        var c = document.getElementById('bt-code').value.trim().toUpperCase();
        if (c.length !== 6) { alert('Code 6 अंक/अक्षर का होता है, दोस्त से फिर पूछो।'); return; }
        startSession({
          code: c, role: 'guest', myName: guest, oppName: '', n: 20,
          area: 'both', topic: '', ids: [], answers: [], idx: 0,
          readyMe: false, readyOpp: false, started: false, startAt: 0,
          mySubmit: null, oppSubmit: null, oppAnswered: 0, oppPresent: false,
          phase: 'lobby', createdAt: Date.now(), guestCounted: false, finished: false
        });
        joinWaitTimer = setTimeout(function () {
          if (S && S.role === 'guest' && !S.ids.length && !S.finished) {
            root.innerHTML = '<div class="card"><h2>Host lobby में नहीं मिला</h2>' +
              '<p>Code <b>' + esc(S.code) + '</b> सही है तो Host से कहो lobby खुला रखे, फिर दोबारा Join करो। ' +
              'गलत code पर भी यही दिखेगा।</p>' +
              '<p><button class="btn saffron" type="button" id="bt-retry">फिर कोशिश करो</button> ' +
              '<a class="btn ghost" href="battle.html">Battle home</a></p></div>';
            var r = document.getElementById('bt-retry');
            if (r) r.addEventListener('click', function () { saveSession(); showLobby(); connect(); });
          }
        }, 15000);
      });
    }
    if (prefillCode) showJoinPanel(prefillCode);
    var resume = document.getElementById('bt-resume'), discard = document.getElementById('bt-discard');
    if (resume) resume.addEventListener('click', function () {
      var s = read('ssca_battle_live_v1', null);
      if (s) startSession(s, true);
    });
    if (discard) discard.addEventListener('click', function () {
      try { localStorage.removeItem('ssca_battle_live_v1'); } catch (e) {}
      showHome('');
    });
    window.scrollTo(0, 0);
  }
  function startSession(s, isResume) {
    S = s; S.connected = false; S.presence = {};
    if (!S.answers) S.answers = (S.ids || []).map(function () { return -1; });
    saveSession();
    if (S.mySubmit && S.oppSubmit) { preloadPaper().then(function () { showResult(false); }); connect(); return; }
    if (S.started && S.mySubmit) { S.phase = 'waiting'; showWaiting(); connect(); preloadPaper(); return; }
    if (S.started) { connect(); preloadPaper().then(function () { beginPlay(S.startAt, true); }); showCountdown(); return; }
    S.phase = 'lobby';
    showLobby();
    connect();
    if (S.ids && S.ids.length) preloadPaper();
  }
  function showNetError(msg) {
    root.innerHTML = '<div class="card"><h2>Battle नहीं जुड़ा</h2><p>' + esc(msg) + '</p>' +
      '<p>Network जाँचकर फिर कोशिश करो।</p><p><a class="btn saffron" href="battle.html">Battle home</a></p></div>';
  }

  /* ================= Lobby ================= */
  function showLobby(soft) {
    if (!S || S.phase !== 'lobby') return;
    var link = inviteLink();
    var waText = S.myName + ' ने PYQ Ghar पर live Battle बनाया है! Code: ' + S.code + ' — link खोलकर Join करो, दोनों साथ खेलेंगे:';
    var oppLine = S.oppPresent
      ? '<b>' + esc(S.oppName || 'दोस्त') + '</b> आ गया है ' + (S.readyOpp ? '· <b>Ready ✓</b>' : '· ready का इंतज़ार…')
      : (S.role === 'host' ? 'दोस्त का इंतज़ार है — link/code भेजो…' : 'Host से जुड़ रहे हैं…');
    var paperLine = !S.ids.length ? 'Paper Host से आ रहा है…'
      : S.paperReady ? 'Paper तैयार है ✓ (' + S.n + ' प्रश्न, दोनों का एक ही)'
      : 'Paper तैयार हो रहा है…';
    var canStart = S.role === 'host' && S.oppPresent && S.readyMe && S.readyOpp && S.paperReady;
    root.innerHTML =
      '<div class="card"><h2>Battle lobby · code <span style="letter-spacing:3px">' + esc(S.code) + '</span></h2>' +
      '<p>' + (S.connected ? '🟢 Live जुड़ा है' : '🟡 जुड़ रहे हैं… network जाँचो') + ' · ' +
      esc((AREAS[S.area] || {}).label || 'GK') + (S.topic ? ' · ' + esc(S.topic) : '') +
      ' · ' + S.n + ' प्रश्न · ' + (S.n / 2) + ' minute · सही +1, गलत −1/3</p>' +
      '<p style="font-size:18px">👤 <b>' + esc(S.myName) + '</b> (तुम' + (S.role === 'host' ? ', Host' : '') + ')' +
      (S.readyMe ? ' · <b>Ready ✓</b>' : '') + '<br>👤 ' + oppLine + '</p>' +
      '<p>' + paperLine + '</p>' +
      (S.role === 'host'
        ? '<p><a class="btn saffron" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' + encodeURIComponent(waText + ' ' + link) + '">WhatsApp पर दोस्त को बुलाओ</a> ' +
          '<button class="btn ghost" type="button" id="bt-copy">Link copy करो</button> ' +
          '<button class="btn ghost" type="button" id="bt-copy-code">Code copy करो</button></p>' +
          '<p><input readonly value="' + esc(link) + '" style="width:100%" onclick="this.select()"></p>'
        : '') +
      '<p><button class="btn ' + (S.readyMe ? 'ghost' : 'saffron') + '" type="button" id="bt-ready"' +
      (S.ids.length && !S.paperReady ? ' disabled' : '') + '>' +
      (S.readyMe ? 'Ready हूँ ✓ (बदलना है तो दबाओ)' : 'मैं Ready हूँ ✓') + '</button></p>' +
      (S.role === 'host'
        ? '<p><button class="btn saffron" type="button" id="bt-start" style="width:100%;padding:16px;font-size:19px"' + (canStart ? '' : ' disabled') + '>▶ Battle शुरू करो</button></p>' +
          '<p>' + (canStart ? 'दोनों ready हैं — start दबाते ही दोनों phone पर एक साथ paper खुलेगा।'
            : 'Start तब खुलेगा जब दोस्त आकर ready करेगा और तुम भी ready करोगे।') + '</p>'
        : '<p>दोनों ready होते ही <b>Host start करेगा</b>, paper दोनों phone पर एक साथ खुलेगा। इस page को खुला रखो।</p>') +
      '<p style="color:var(--muted)">Network गया या page refresh हुआ तो वही Battle resume होगा; शुरू होने के बाद समय चलता रहेगा।</p>' +
      '<p><button class="btn ghost" type="button" id="bt-leave">Lobby छोड़ो</button></p></div>';
    var copy = document.getElementById('bt-copy'), copyCode = document.getElementById('bt-copy-code');
    function bindCopy(el, text, done) {
      if (el) el.addEventListener('click', function () {
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { el.textContent = done; });
        else el.textContent = 'ऊपर से copy करो';
      });
    }
    bindCopy(copy, link, 'Link copy हो गया ✓');
    bindCopy(copyCode, S.code, 'Code copy हो गया ✓');
    document.getElementById('bt-ready').addEventListener('click', function () {
      S.readyMe = !S.readyMe; saveSession(); presenceTrack();
      broadcast('ready', { ready: S.readyMe });
      showLobby();
    });
    var start = document.getElementById('bt-start');
    if (start) start.addEventListener('click', function () {
      if (!canStart) return;
      var startAt = Date.now() + 4000;
      broadcast('start', { startAt: startAt, ids: S.ids, n: S.n, area: S.area, topicName: S.topic || '' });
      beginPlay(startAt);
    });
    document.getElementById('bt-leave').addEventListener('click', function () {
      disconnect(); S = null; saveSession(); location.hash = ''; showHome('');
    });
    if (!soft) window.scrollTo(0, 0);
  }

  /* ================= Play ================= */
  function showCountdown() {
    root.innerHTML = '<div class="card" style="text-align:center"><h2>Battle शुरू हो रहा है…</h2>' +
      '<p style="font-size:56px;margin:10px"><b id="bt-count">3</b></p>' +
      '<p>' + esc(S.myName) + ' बनाम ' + esc(S.oppName || 'दोस्त') + ' · ' + S.n + ' प्रश्न · सही +1, गलत −1/3</p></div>';
  }
  function beginPlay(startAt, isResume) {
    if (!S || S.mySubmit) return;
    S.started = true; S.startAt = startAt || S.startAt || Date.now();
    S.phase = 'play';
    if (!S.guestCounted) {
      S.guestCounted = true;
      if (!loggedIn()) { try { localStorage.setItem('ssca_battle_guest_v1', String(guestPlayed() + 1)); } catch (e) {} }
    }
    saveSession();
    if (!S.paperReady) {
      root.innerHTML = '<div class="card"><h2>Paper तैयार हो रहा है…</h2><p>समय चल रहा है, बस एक क्षण।</p></div>';
      preloadPaper().then(function (ok) {
        if (!ok) { root.innerHTML = '<div class="card"><h2>Paper load नहीं हुआ</h2><p>Network जाँचकर page refresh करो — वही Battle resume होगा।</p></div>'; return; }
        beginPlay(S.startAt, true);
      });
      startTick();
      return;
    }
    if (Date.now() < S.startAt) { showCountdown(); startTick(); return; }
    renderQuestion();
    startTick();
    broadcast('progress', { answered: answeredCount(), total: S.n });
    presenceTrack();
  }
  function startTick() {
    if (tickTimer) clearInterval(tickTimer);
    tickTimer = setInterval(function () {
      if (!S || S.finished) { clearInterval(tickTimer); tickTimer = null; return; }
      if (S.phase === 'play') {
        var now = Date.now();
        if (now < S.startAt) {
          var c = document.getElementById('bt-count');
          if (c) c.textContent = String(Math.max(1, Math.ceil((S.startAt - now) / 1000)));
          return;
        }
        if (!document.getElementById('bt-time') && S.paperReady) renderQuestion();
        var left = Math.max(0, Math.round((S.startAt + totalSec() * 1000 - now) / 1000));
        var el = document.getElementById('bt-time');
        if (el) el.textContent = fmtUsed(left);
        if (left <= 0 && !S.mySubmit) finish(true);
      } else if (S.phase === 'waiting') {
        var deadline = S.startAt + totalSec() * 1000 + 120000;
        if (!S.oppSubmit && Date.now() > deadline && !S.oppPresent) showResult(true);
        else {
          var w = document.getElementById('bt-wait-opp');
          if (w) w.textContent = oppProgressText();
        }
      }
    }, 300);
  }
  function oppProgressText() {
    var name = S.oppName || 'दोस्त';
    if (S.oppSubmit) return name + ' ने submit कर दिया है ✓';
    return name + ': ' + (S.oppAnswered || 0) + '/' + S.n + ' प्रश्न किए' +
      (S.oppPresent ? ' · live खेल रहा है' : ' · अभी offline है, वापस आने पर resume होगा');
  }
  function updateHud() {
    var o = document.getElementById('bt-opp');
    if (o) o.innerHTML = '🤝 ' + esc(oppProgressText());
    var mine = document.getElementById('bt-mine');
    if (mine) mine.textContent = 'तुम: ' + answeredCount() + '/' + S.n + ' किए';
  }
  function renderQuestion() {
    if (!S.qs || !S.qs.length) return;
    var idx = Math.min(S.idx || 0, S.qs.length - 1); S.idx = idx;
    var q = S.qs[idx], d = window.displayQ ? window.displayQ(q) : q;
    var left = Math.max(0, Math.round((S.startAt + totalSec() * 1000 - Date.now()) / 1000));
    root.innerHTML =
      '<div class="card"><p><b>' + esc(S.myName) + ' बनाम ' + esc(S.oppName || 'दोस्त') + '</b> · code ' + esc(S.code) +
      ' · ' + esc((AREAS[S.area] || {}).label || '') + (S.topic ? ' · ' + esc(S.topic) : '') + '</p>' +
      '<p style="font-size:20px"><b>समय बचा: <span id="bt-time">' + fmtUsed(left) + '</span></b> · प्रश्न ' + (idx + 1) + '/' + S.qs.length +
      ' · सही +1, गलत −1/3</p>' +
      '<p><span id="bt-mine">तुम: ' + answeredCount() + '/' + S.n + ' किए</span><br><span id="bt-opp">🤝 ' + esc(oppProgressText()) + '</span></p>' +
      '<h2 style="font-size:19.5px;line-height:1.55">' + esc(d.q) + '</h2>' +
      d.options.map(function (o, i) {
        return '<p><button class="btn ' + (S.answers[idx] === i ? 'saffron' : 'ghost') + '" type="button" data-opt="' + i + '" style="width:100%;text-align:left">' +
          'ABCD'[i] + '. ' + esc(o) + '</button></p>';
      }).join('') +
      '<p><button class="btn ghost" type="button" id="bt-prev"' + (idx === 0 ? ' disabled' : '') + '>← पिछला</button> ' +
      (idx < S.qs.length - 1
        ? '<button class="btn" type="button" id="bt-next">अगला →</button> '
        : '') +
      '<button class="btn saffron" type="button" id="bt-submit">Submit करो</button></p>' +
      '<p>' + S.qs.map(function (_, i) {
        return '<button class="btn ' + (S.answers[i] >= 0 ? 'saffron' : 'ghost') + '" type="button" data-jump="' + i + '" style="min-width:42px;margin:2px;padding:6px 0">' + (i + 1) + '</button>';
      }).join('') + '</p></div>';
    root.querySelectorAll('[data-opt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        S.answers[idx] = +btn.getAttribute('data-opt');
        if (idx < S.qs.length - 1) S.idx = idx + 1;
        saveSession();
        broadcast('progress', { answered: answeredCount(), total: S.n });
        presenceTrack();
        renderQuestion();
      });
    });
    root.querySelectorAll('[data-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () { S.idx = +btn.getAttribute('data-jump'); saveSession(); renderQuestion(); });
    });
    var prev = document.getElementById('bt-prev'), next = document.getElementById('bt-next'), sub = document.getElementById('bt-submit');
    if (prev) prev.addEventListener('click', function () { S.idx = idx - 1; saveSession(); renderQuestion(); });
    if (next) next.addEventListener('click', function () { S.idx = idx + 1; saveSession(); renderQuestion(); });
    if (sub) sub.addEventListener('click', function () {
      var leftQ = S.n - answeredCount();
      if (leftQ > 0 && !confirm(leftQ + ' प्रश्न बचे हैं। सच में submit करोगे?')) return;
      finish(false);
    });
  }
  function finish(auto) {
    if (!S || S.mySubmit || !S.qs) return;
    var used = Math.min(totalSec(), Math.max(0, Math.round((Date.now() - S.startAt) / 1000)));
    var correct = 0, wrong = 0;
    S.qs.forEach(function (q, i) {
      if (S.answers[i] === q.answer) correct++;
      else if (S.answers[i] >= 0) wrong++;
    });
    S.mySubmit = { correct: correct, wrong: wrong, score: correct - wrong / 3, used: used, auto: !!auto };
    markSeen(S.ids);
    S.phase = 'waiting';
    saveSession();
    broadcast('submit', { submit: S.mySubmit });
    presenceTrack();
    if (S.oppSubmit) showResult(false);
    else { showWaiting(); startTick(); }
  }
  function showWaiting(soft) {
    if (!S) return;
    S.phase = 'waiting';
    root.innerHTML = '<div class="card"><h2>तुमने submit कर दिया ✓</h2>' +
      '<p style="font-size:18px" id="bt-wait-opp">' + esc(oppProgressText()) + '</p>' +
      '<p>दोस्त के submit करते ही result यहीं खुलेगा — अंक, accuracy और speed का पूरा मुक़ाबला। Page खुला रखो।</p>' +
      '<p style="color:var(--muted)">नियम: समय पूरा होने के 2 minute बाद तक दोस्त न आए/submit न करे तो तुम जीते माने जाओगे।</p></div>';
    if (!soft) window.scrollTo(0, 0);
  }

  /* ================= Result ================= */
  function explanations() {
    if (!S.qs) return '';
    return '<div class="card"><h2>हर प्रश्न की व्याख्या — गलती से सीखो</h2>' + S.qs.map(function (q, i) {
      var d = window.displayQ ? window.displayQ(q) : q;
      var mine = S.answers[i], ok = mine === q.answer;
      return '<details style="margin:10px 0"><summary><b>' + (i + 1) + '. ' + (ok ? 'सही ✓' : mine < 0 ? 'छोड़ा' : 'गलत ✗') + '</b> ' + esc(d.q) + '</summary>' +
        '<p>सही जवाब: <b>' + 'ABCD'[q.answer] + '. ' + esc(d.options[q.answer]) + '</b>' +
        (mine >= 0 && !ok ? '<br>तुम्हारा जवाब: ' + 'ABCD'[mine] + '. ' + esc(d.options[mine]) : '') + '</p>' +
        '<p>' + esc(window.cleanExplanation ? window.cleanExplanation(q.explanation || '') : (q.explanation || '')) + '</p>' +
        '<p style="color:var(--muted)">' + esc(q.pyqPaper || q.paper || '') + '</p></details>';
    }).join('') + '</div>';
  }
  function showResult(walkover) {
    if (!S || !S.mySubmit) return;
    S.finished = true; S.phase = 'result';
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
    var mine = S.mySubmit;
    var theirs = S.oppSubmit || { correct: 0, wrong: 0, score: 0, used: totalSec() };
    var verdict;
    if (walkover && !S.oppSubmit) verdict = 'तुम जीत गए! 🏆 (दोस्त समय पर नहीं आया)';
    else if (mine.score > theirs.score) verdict = 'तुम जीत गए! 🏆';
    else if (mine.score < theirs.score) verdict = esc(S.oppName || 'दोस्त') + ' जीत गया';
    else verdict = 'मुक़ाबला बराबर रहा';
    applyResult(S.code, mine.score, walkover && !S.oppSubmit ? mine.score - 1 : theirs.score);
    saveSession();
    var shareText = 'PYQ Ghar Battle: ' + S.myName + ' ' + scoreText(mine.score) + ' — ' + (S.oppName || 'दोस्त') + ' ' + scoreText(theirs.score) + '. अगला मुक़ाबला तुमसे?';
    root.innerHTML = '<div class="card"><h2>' + verdict + '</h2>' +
      compareTable(S.myName, mine, S.oppName || 'दोस्त', theirs) +
      '<p>' + recordLine() + '</p>' +
      '<p><a class="btn ghost" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' +
      encodeURIComponent(shareText + ' https://pyqghar.com/battle.html') + '">WhatsApp पर result भेजो</a> ' +
      '<button class="btn saffron" type="button" id="bt-again">बदला लो — नया Battle</button></p>' +
      '<p style="color:var(--muted)">© Vishal Vaishnav • PYQ Ghar • pyqghar.com • Telegram t.me/Pyqghar</p></div>' +
      explanations();
    document.getElementById('bt-again').addEventListener('click', function () {
      disconnect(); S = null; saveSession(); location.hash = ''; showHome('');
    });
    window.scrollTo(0, 0);
  }

  /* ================= Purana link (v272) ================= */
  function showOldResult(p) {
    var hs = parseFloat(p.hs || '0'), gs = parseFloat(p.gs || '0');
    applyResult(p.result, hs, gs);
    var verdict = hs > gs ? 'तुम जीत गए! 🏆' : hs < gs ? esc(p.guest || 'दोस्त') + ' जीत गया' : 'मुक़ाबला बराबर रहा';
    root.innerHTML = '<div class="card"><h2>' + verdict + '</h2>' +
      compareTable(p.host || 'तुम', { score: hs, correct: +p.hc || 0, wrong: +p.hw || 0, used: +p.ht || 0 },
        p.guest || 'दोस्त', { score: gs, correct: +p.gc || 0, wrong: +p.gw || 0, used: +p.gt || 0 }) +
      '<p>' + recordLine() + '</p><p><a class="btn saffron" href="battle.html">नया live Battle खेलो</a></p></div>';
  }

  var p = params();
  if (p.result) showOldResult(p);
  else if (p.join && p.q && p.hs) showHome(''); /* purana link: naya live Battle home */
  else showHome(p.join ? String(p.join).toUpperCase().slice(0, 6) : '');
})();
