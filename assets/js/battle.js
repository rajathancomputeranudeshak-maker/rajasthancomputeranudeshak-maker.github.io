/* Dost se Battle LIVE v292 (2026-12-28) — quiz/live game roop.
   Host 2 mode chunta hai: SUSPENSE default/pehle (sabke submit ke
   baad aakhir me result) ya LIVE baad me (jawab dete hi green/red +
   number saath-saath judta hai). 2 se 10 khiladi, neeche player suchi sabko, rematch
   wahi doston ke saath. Bina login 10 game free, phir free login.
   Raasta: Supabase Realtime broadcast+presence, bina SQL/paisa.
   v413 backend phase (hissa A): server-authority dual-path. SQL
   (supabase-battle-server.sql) + answer-key seed dashboard me Run ho
   jaye to room/start/deadline/jawab/score server tay karta hai
   (RPC battle_*), realtime sirf turant ishare (ready/hello) ke liye
   rehta hai aur broadcast score server-mode me padha hi nahi jata.
   SQL Run na hua ho to purana realtime raasta bina tode chalta hai —
   student ko koi error nahi dikhta. SERVER_REQUIRED true karne par
   purana raasta band ho jayega (SQL+seed pakka live hone ke baad). */
(function () {
  'use strict';
  var root = document.getElementById('battle-app');
  if (!root) return;
  var esc = window.esc || function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function intIn(v,min,max){v=Math.floor(+v);return isFinite(v)?Math.max(min,Math.min(max,v)):min;}
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function loggedIn() { var s = read('ssca_auth_session_v1', null); return !!(s && (s.access_token || s.user)); }
  function guestPlayed() { try { return +localStorage.getItem('ssca_battle_guest_v1') || 0; } catch(e){ return 0; } }
  var GUEST_FREE = 10;
  function record() { return read('ssca_battle_record_v1', { win: 0, loss: 0, draw: 0, streak: 0, best: 0, done: [] }); }
  function uid() {
    var u = read('ssca_battle_uid_v1', '');
    if (!u) { var b=new Uint32Array(3); if(window.crypto&&crypto.getRandomValues)crypto.getRandomValues(b); else b.forEach(function(_,i){b[i]=Math.random()*4294967296;}); u='u'+Array.prototype.map.call(b,function(x){return x.toString(36);}).join(''); write('ssca_battle_uid_v1', u); }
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
  var style = document.createElement('style');
  style.textContent =
    '.bt-hero{background:linear-gradient(135deg,#7b2ff7,#f107a3 55%,#ff8a00);color:#fff;border-radius:18px;padding:20px 16px;text-align:center;box-shadow:0 8px 24px rgba(241,7,163,.28)}' +
    '.bt-hero h2{color:#fff;margin:4px 0;font-size:28px}.bt-hero p{color:#fff}' +
    '.bt-bigbtn{width:100%;padding:18px 10px;font-size:20px;border-radius:16px;border:0;cursor:pointer;color:#fff;font-weight:800;box-shadow:0 6px 18px rgba(11,79,138,.30),inset 0 2px 0 rgba(255,255,255,.35);transition:transform .12s,box-shadow .12s}' +
    '.bt-bigbtn:active{transform:scale(.97);box-shadow:0 2px 8px rgba(11,79,138,.30)}' +
    '.bt-wa{background:linear-gradient(135deg,#128c4a,#25d366);color:#fff}' +
    '.bt-copybtn{background:linear-gradient(135deg,#0b4f8a,#2563eb);color:#fff}' +
    '.bt-host{background:linear-gradient(135deg,#ff8a00,#f107a3)}.bt-join{background:linear-gradient(135deg,#00b4db,#0077b6)}' +
    '.bt-start{background:linear-gradient(135deg,#0e9f6e,#38ef7d);color:#04331c}' +
    '.bt-start:disabled{background:#b9c4cc;color:#5a6a72;cursor:not-allowed}' +
    '.bt-mode{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.bt-mode label{border:3px solid #d7dee4;border-radius:16px;padding:14px 10px;cursor:pointer;text-align:center;background:#fff}' +
    '.bt-mode input{position:absolute;opacity:0;width:1px;height:1px}.bt-mode label:focus-within{outline:3px solid #1D4ED8;outline-offset:2px}.bt-mode label.on-live{border-color:#12b76a;background:#e9fdf3}' +
    '.bt-mode label.on-sus{border-color:#7b2ff7;background:#f4edff}' +
    '.bt-top{background:linear-gradient(135deg,#1a2a6c,#b21f1f 60%,#fdbb2d);color:#fff;border-radius:16px;padding:14px}' +
    '.bt-pills{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}' +
    '.bt-pill{background:rgba(255,255,255,.18);border:2px solid rgba(255,255,255,.55);color:#fff;border-radius:999px;padding:6px 14px;font-weight:800;font-size:17px}' +
    '.bt-pill.danger{background:#e11d48;border-color:#fff;animation:btpulse .7s infinite alternate}' +
    '@keyframes btpulse{from{transform:scale(1)}to{transform:scale(1.09)}}' +
    '@keyframes btpop{0%{transform:scale(1)}45%{transform:scale(1.22)}100%{transform:scale(1)}}' +
    '.bt-pop{animation:btpop .45s ease}' +
    '.bt-opt{width:100%;text-align:left;padding:15px 14px;margin:7px 0;border-radius:14px;border:3px solid #d7dee4;background:#fff;font-size:17.5px;cursor:pointer;color:#16324a}' +
    '.bt-letter{display:inline-block;width:30px;height:30px;line-height:30px;text-align:center;border-radius:50%;color:#fff;font-weight:800;margin-right:9px}' +
    '.bt-opt.sel{border-color:#2563eb;background:#eaf1ff}' +
    '.bt-opt.right{border-color:#12b76a;background:#dcfae9;box-shadow:0 0 0 3px rgba(18,183,106,.3)}' +
    '.bt-opt.wrong{border-color:#e11d48;background:#ffe4ea;box-shadow:0 0 0 3px rgba(225,29,72,.28)}' +
    '.bt-opt:disabled{cursor:default;opacity:1;color:#16324a}' +
    '.bt-feed{border-radius:14px;padding:14px;margin:12px 0;font-size:18px}' +
    '.bt-feed.ok{background:#dcfae9;border:3px solid #12b76a}.bt-feed.no{background:#ffe4ea;border:3px solid #e11d48}' +
    '.bt-theory{background:linear-gradient(135deg,#fff7e0,#ffe9f4);border:3px solid #f5b301;border-radius:14px;padding:14px;margin:12px 0}' +
    '.bt-pal{min-width:42px;margin:2px;padding:7px 0;border-radius:10px;border:2px solid #d7dee4;background:#fff;cursor:pointer;font-weight:700}' +
    '.bt-pal.done{background:#2563eb;color:#fff;border-color:#2563eb}' +
    '.bt-pal.right{background:#12b76a;color:#fff;border-color:#12b76a}.bt-pal.wrong{background:#e11d48;color:#fff;border-color:#e11d48}' +
    '.bt-pal.cur{outline:3px solid #f5b301}' +
    '.bt-prow{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:13px;margin:7px 0;background:var(--card,#f6f9fb);color:var(--ink,#111);border:2px solid var(--line,#e2eaf0)}' +
    '.bt-prow.me{border-color:#f107a3;background:rgba(241,7,163,.12);color:var(--ink,#111)}.bt-prow.first{border-color:#f5b301;background:rgba(245,179,1,.15);color:var(--ink,#111)}' +
    '.bt-ava{width:38px;height:38px;border-radius:50%;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:18px;flex:0 0 auto}' +
    '.bt-bar{display:block;width:100%;height:9px;background:#e2eaf0;border-radius:99px;overflow:hidden;margin-top:4px}' +
    '.bt-bar i{display:block;height:100%;background:linear-gradient(90deg,#00b4db,#38ef7d);border-radius:99px;transition:width .4s}' +
    '.bt-chip{font-size:13px;font-weight:800;border-radius:999px;padding:3px 10px;white-space:nowrap}' +
    '.bt-chip.play{background:#dcfae9;color:#067647}.bt-chip.sub{background:#e0eaff;color:#1849a9}' +
    '.bt-chip.wait{background:#fff3cd;color:#8a6100}.bt-chip.off{background:#eceff1;color:#607d8b}' +
    '.bt-rank{font-size:20px;font-weight:800;min-width:34px;text-align:center}' +
    '.bt-code{font-size:34px;letter-spacing:6px;font-weight:800;color:#b21f1f}' +
    '.bt-exp{border-radius:14px;padding:12px 14px;margin:10px 0;border:3px solid #d7dee4}' +
    '.bt-exp.ok{border-color:#12b76a;background:#f2fdf7}.bt-exp.no{border-color:#e11d48;background:#fff5f7}' +
    '.bt-exp.skip{border-color:#f5b301;background:#fffdf2}' +
    '.bt-hero{padding:12px 12px;border-radius:14px}.bt-hero h2{font-size:22px;margin:2px 0}.bt-hero p{margin:4px 0;font-size:15px}' +
    '.bt-bigbtn{padding:13px 8px;font-size:17px;border-radius:13px;min-height:52px}' +
    '.bt-mode label{padding:9px 6px;border-radius:13px}.bt-top{padding:10px;border-radius:13px}' +
    '.bt-pill{padding:4px 10px;font-size:15px}.bt-pills{gap:6px;margin-top:6px}' +
    '.bt-opt{padding:11px 11px;margin:5px 0;border-radius:12px;font-size:16.5px;min-height:48px}' +
    '.bt-letter{width:26px;height:26px;line-height:26px;margin-right:7px}' +
    '.bt-feed{padding:10px;margin:8px 0;font-size:16px}.bt-theory{padding:10px;margin:8px 0}' +
    '.bt-prow{padding:6px 8px;margin:5px 0;border-radius:11px;gap:8px}.bt-ava{width:32px;height:32px;font-size:16px}' +
    '.bt-code{font-size:28px;letter-spacing:5px}.bt-exp{padding:9px 11px;margin:7px 0}' +
    '.bt-hist{color:var(--ink,#111);padding:8px 10px;margin:6px 0;border-radius:12px;border:2px solid #e2eaf0;background:#f6f9fb}' +
    '.bt-hist.win{border-color:#12b76a;background:#f2fdf7}.bt-hist.loss{border-color:#e11d48;background:#fff5f7}' +
    '.bt-hist.draw{border-color:#f5b301;background:#fffdf2}';
  document.head.appendChild(style);
  var AVA_COLORS = ['#f107a3', '#0083b0', '#ff8a00', '#12b76a', '#7b2ff7', '#e11d48', '#0ea5a4', '#b45309', '#2563eb', '#65a30d'];
  function avaColor(name) { var h = 0; String(name || '?').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) % 997; }); return AVA_COLORS[h % AVA_COLORS.length]; }
  var AREAS = {
    raj: { label: 'राजस्थान GK', subjects: ['history', 'geography', 'culture', 'district', 'rajasthan-gk', 'panchayat', 'revenue'] },
    india: { label: 'भारत GK', subjects: ['india-gk', 'polity', 'economy', 'science', 'law'] },
    both: { label: 'राजस्थान + भारत GK', subjects: ['history', 'geography', 'culture', 'district', 'rajasthan-gk', 'panchayat', 'revenue', 'india-gk', 'polity', 'economy', 'science', 'law', 'current'] }
  };
  var pool = window.BATTLE_POOL || { subjects: [], topics: [], rows: [] };
  function areaRows(area, topic) {
    var subs = (AREAS[area] || AREAS.both).subjects;
    return pool.rows.filter(function (r) { if (window.isRemovedShaq && window.isRemovedShaq(r[0])) return false; /* v380 shaq hate */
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
    if (fresh.length < n) fresh = rows;
    var hard = shuffle(fresh.filter(function (r) { return r[3] === 2; }));
    var med = shuffle(fresh.filter(function (r) { return r[3] === 1; }));
    var easy = shuffle(fresh.filter(function (r) { return r[3] === 0; }));
    var wantHard = Math.min(hard.length, Math.round(n * 0.6));
    var chosen = hard.slice(0, wantHard);
    chosen = chosen.concat(med.slice(0, n - chosen.length));
    if (chosen.length < n) chosen = chosen.concat(hard.slice(wantHard, wantHard + (n - chosen.length)));
    if (chosen.length < n) chosen = chosen.concat(easy.slice(0, n - chosen.length));
    return { ids: shuffle(chosen).map(function (r) { return r[0]; }), poolSize: rows.length };
  }
  function code6() {
    var c = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', s = '';
    var buf=new Uint32Array(6); (window.crypto||{}).getRandomValues?crypto.getRandomValues(buf):buf.forEach(function(_,i){buf[i]=Math.random()*4294967296;}); for (var i = 0; i < 6; i++) s += c[buf[i] % c.length];
    return s;
  }
  function params() {
    var h = location.hash.replace(/^#/, ''), out = {};
    h.split('&').forEach(function (p) {
      var i = p.indexOf('='); if (i > 0) { try { out[decodeURIComponent(p.slice(0, i))] = decodeURIComponent(p.slice(i + 1)); } catch(e){} }
    });
    return out;
  }
  function scoreText(s) { return (Math.round((+s || 0) * 100) / 100).toString(); }
  function fmtUsed(sec) { sec = +sec || 0; return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }
  function accText(correct, wrong) { var a = (+correct || 0) + (+wrong || 0); return a ? Math.round((+correct || 0) * 100 / a) + '%' : '—'; }
  function recordLine() {
    var r = record();
    if (!r.win && !r.loss && !r.draw) return 'अभी कोई Battle नहीं खेला — पहला मुक़ाबला बनाओ।';
    return 'तुम्हारा record: <b>' + esc(r.win) + ' जीत · ' + esc(r.loss) + ' हार · ' + esc(r.draw) + ' बराबर</b>' +
      (r.streak > 1 ? ' · 🔥 लगातार <b>' + esc(r.streak) + ' जीत</b> की streak' : '') +
      (r.best > 1 ? ' · सबसे अच्छी streak ' + esc(r.best) : '');
  }
  function applyResult(code, mine, bestOther) {
    var r = record();
    if (r.done.indexOf(code) !== -1) return r;
    r.done.push(code); if (r.done.length > 200) r.done = r.done.slice(-200);
    if (mine > bestOther) { r.win++; r.streak++; if (r.streak > r.best) r.best = r.streak; }
    else if (mine < bestOther) { r.loss++; r.streak = 0; }
    else r.draw++;
    write('ssca_battle_record_v1', r); return r;
  }

  function history() { var h = read('ssca_battle_history_v1', []); return Array.isArray(h) ? h : []; }
  function saveHistory(entry) {
    var h = history();
    if (h.some(function (x) { return x.code === entry.code; })) return h;
    h.unshift(entry); if (h.length > 50) h = h.slice(0, 50);
    write('ssca_battle_history_v1', h); return h;
  }
  function historyHtml(limit) {
    var h = history().slice(0, limit || 10);
    if (!h.length) return '';
    return '<h3>🗂️ Battle history — किससे जीते, किससे हारे</h3>' + h.map(function (x) {
      var icon = x.result === 'win' ? '🏆 जीत' : x.result === 'loss' ? '💔 हार' : '🤝 बराबर';
      var d = new Date(x.at || 0);
      var when = isNaN(d) ? '' : d.toLocaleDateString('hi-IN', { day: 'numeric', month: 'short' }) + ' ' +
        d.toLocaleTimeString('hi-IN', { hour: 'numeric', minute: '2-digit' });
      var opp = (x.opponents || []).map(function (o) {
        return esc(o.name) + ' ' + scoreText(o.score) + ' अंक (' + esc(o.acc) + ')';
      }).join(' · ');
      return '<div class="bt-hist ' + (x.result === 'win' || x.result === 'loss' ? x.result : 'draw') + '"><b>' + icon + '</b> · ' + when +
        ' · ' + (x.mode === 'suspense' ? '🤫 Suspense' : '⚡ Live') + ' · ' + esc(x.n) + ' प्रश्न<br>' +
        'तुम: <b>⭐ ' + scoreText(x.myScore) + ' अंक</b> · Accuracy <b>' + esc(x.myAcc) + '</b>' +
        (x.rank ? ' · Rank ' + esc(x.rank) + '/' + esc(x.total) : '') +
        (opp ? '<br>सामने: ' + opp : '') + '</div>';
    }).join('');
  }
  function guestGate() {
    if (!loggedIn() && guestPlayed() >= GUEST_FREE) {
      root.innerHTML = '<div class="card"><h2>' + GUEST_FREE + ' Battle पूरे हो गए 🎮</h2>' +
        '<p>बिना login ' + GUEST_FREE + ' Battle मिलते हैं। आगे खेलने के लिए free login करो — पैसा बिल्कुल नहीं लगेगा, ' +
        'login के बाद <b>बहुत सारे Battle</b> खेल सकते हो, record और streak सुरक्षित रहेगा।</p>' +
        '<p><a class="btn saffron" href="login.html?next=' + encodeURIComponent('battle.html' + location.hash) + '">Free login करो →</a></p><p>' + recordLine() + '</p></div>';
      return true;
    }
    return false;
  }
  function guestLine() {
    if (loggedIn()) return 'तुम login हो — जितने चाहो Battle खेलो 🎮';
    var left = Math.max(0, GUEST_FREE - guestPlayed());
    return 'बिना login <b>' + GUEST_FREE + ' Battle FREE</b> · तुम्हारे <b>' + left + '</b> बचे हैं, फिर free login से बहुत सारे।';
  }

  /* ================= Live session (2-10 khiladi) ================= */
  var S = null;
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
  function myLive() {
    var correct = 0, wrong = 0, run = 0, bestRun = 0;
    if (S && S.qs) S.qs.forEach(function (q, i) {
      if (S.answers[i] === q.answer) { correct++; run++; if (run > bestRun) bestRun = run; }
      else if (S.answers[i] >= 0) { wrong++; run = 0; }
    });
    else if (S && S.liveCache) return S.liveCache;
    var out = { correct: correct, wrong: wrong, score: Math.round((correct - wrong / 3) * 100) / 100, run: run };
    if (S) S.liveCache = out;
    return out;
  }
  function playerList() {
    /* Server-mode: suchi server ki hai — naam/ready/jawab-ginati/
       submit/score sab server se, broadcast se kuch nahi. Apna live
       ank turant dikhane ke liye local hai, final server ka hi. */
    if (S.server && S.serverPlayers && S.serverPlayers.length) {
      var slist = S.serverPlayers.filter(function (p) {
        return S.serverStatus === 'lobby' || p.in_roster || p.id === S.playerId;
      }).map(function (p) {
        var me = p.id === S.playerId;
        var lv = me && S.mode === 'live' && !S.mySubmit ? myLive() : null;
        return {
          id: me ? ME : p.id, serverId: p.id, name: p.name || 'दोस्त',
          role: p.role || 'guest', ready: !!p.ready,
          answered: p.answered || 0,
          present: me || (p.last_seen_ago_sec != null && p.last_seen_ago_sec <= 30),
          submitted: !!p.submitted,
          submit: p.submitted ? { correct: p.correct || 0, wrong: p.wrong || 0,
            score: p.score || 0, used: p.used_sec } : null,
          score: lv ? lv.score : (p.score || 0),
          correct: lv ? lv.correct : (p.correct || 0),
          wrong: lv ? lv.wrong : (p.wrong || 0), me: me
        };
      });
      slist.sort(function (a, b) {
        if (S.mode === 'live' || S.phase === 'result') return (Math.round(b.score*100)-Math.round(a.score*100)) || (a.wrong-b.wrong) || (((a.submit&&a.submit.used)!=null?a.submit.used:1e9)-((b.submit&&b.submit.used)!=null?b.submit.used:1e9)) || String(a.id).localeCompare(String(b.id));
        return (b.answered - a.answered) || String(a.id).localeCompare(String(b.id));
      });
      return slist;
    }
    /* Me + baaki khiladi, ek suchi. Live mode: ank se rank,
       suspense: kitne sawal kiye usse (ank aakhir me khulega). */
    var list = [{
      id: ME, name: S.myName, role: S.role, ready: !!S.readyMe,
      answered: answeredCount(), present: true, submitted: !!S.mySubmit,
      submit: S.mySubmit || null,
      score: S.mySubmit ? S.mySubmit.score : myLive().score,
      correct: S.mySubmit ? S.mySubmit.correct : myLive().correct,
      wrong: S.mySubmit ? S.mySubmit.wrong : myLive().wrong, me: true
    }];
    Object.keys(S.players || {}).forEach(function (id) {
      if (id === ME) return;
      if (S.playerIds && S.playerIds.length && S.playerIds.indexOf(id) === -1 && S.started) return;
      var p = S.players[id];
      list.push({
        id: id, name: p.name || 'दोस्त', role: p.role || 'guest', ready: !!p.ready,
        answered: p.answered || 0, present: !!p.present, submitted: !!p.submit,
        submit: p.submit || null,
        score: p.submit ? p.submit.score : (p.score || 0),
        correct: p.submit ? p.submit.correct : (p.correct || 0),
        wrong: p.submit ? p.submit.wrong : (p.wrong || 0), me: false
      });
    });
    list.sort(function (a, b) {
      if (S.mode === 'live' || S.phase === 'result') return (Math.round(b.score*100)-Math.round(a.score*100)) || (a.wrong-b.wrong) || (((a.submit&&a.submit.used)!=null?a.submit.used:1e9)-((b.submit&&b.submit.used)!=null?b.submit.used:1e9)) || String(a.id).localeCompare(String(b.id));
      return (b.answered - a.answered) || String(a.id).localeCompare(String(b.id));
    });
    return list;
  }
  function presentPlayers() { return playerList().filter(function (p) { return p.present; }); }
  function statusChip(p) {
    if (S.phase === 'lobby') {
      if (!p.present) return '<span class="bt-chip off">⚪ offline</span>';
      return p.ready ? '<span class="bt-chip play">✅ Ready</span>' : '<span class="bt-chip wait">⏳ ready बाकी</span>';
    }
    if (p.submitted) return '<span class="bt-chip sub">✅ submit कर दिया</span>';
    if (!p.present) return '<span class="bt-chip off">⚪ offline · बाकी</span>';
    return '<span class="bt-chip play">🟢 live खेल रहा है</span>';
  }
  function playersHtml(title) {
    var list = playerList();
    var showScore = S.mode === 'live' || S.phase === 'result';
    return '<div class="bt-players"><h3 style="margin:6px 0">' + (title || '👥 खिलाड़ी सूची') +
      ' (' + list.length + ' खिलाड़ी)</h3>' +
      list.map(function (p, i) {
        var pct = S.n ? Math.min(100, Math.round(p.answered * 100 / S.n)) : 0;
        return '<div class="bt-prow' + (p.me ? ' me' : '') + (i === 0 && S.started ? ' first' : '') + '">' +
          '<span class="bt-rank">' + (S.started ? (i === 0 ? '👑' : (i + 1)) : '·') + '</span>' +
          '<span class="bt-ava" style="background:' + avaColor(p.name) + '">' + esc(String(p.name || '?').slice(0, 1)) + '</span>' +
          '<span style="flex:1;min-width:0"><b>' + esc(p.name) + '</b>' +
          (p.role === 'host' ? ' 🏠 Host' : '') + (p.me ? ' (तुम)' : '') +
          '<br><small>' + p.answered + '/' + S.n + ' प्रश्न किए' +
          (showScore ? ' · ⭐ <b>' + scoreText(p.score) + ' अंक</b> · सही ' + p.correct + ' / गलत ' + p.wrong : ' · अंक suspense में आखिर में खुलेगा') +
          '</small><span class="bt-bar"><i style="width:' + pct + '%"></i></span></span>' +
          statusChip(p) + '</div>';
      }).join('') + '</div>';
  }
  function rtConfig() {
    var c = window.AUTH_CONFIG || {};
    return { url: String(c.url || '').replace(/\/+$/, ''), key: String(c.anonKey || '') };
  }
  /* ================= Server-authority layer (v413) =================
     RPC = Supabase PostgREST /rest/v1/rpc/battle_* (publishable key,
     wahi jo auth.js istemal karta hai; asal pehchan player_token hai
     jo server deta hai). Har RPC {ok:true,...} ya {ok:false,error}
     deta hai. RPC mile hi na (SQL Run nahi) to caller purane raaste
     par girta hai. */
  var SERVER_REQUIRED = false; /* SQL+seed pakka live ho jaye tab true */
  var serverPollTimer = null, serverPollBusy = false, serverSubmitBusy = false;
  function rpc(name, body, timeoutMs) {
    var cfg = rtConfig();
    if (!cfg.url || !cfg.key || !window.fetch) return Promise.reject(new Error('no-config'));
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeoutMs || 6000) : null;
    return fetch(cfg.url + '/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: { 'apikey': cfg.key, 'Authorization': 'Bearer ' + cfg.key,
                 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (timer) clearTimeout(timer);
      return r.json().catch(function () { return null; }).then(function (d) {
        if (!r.ok) { var e = new Error('rpc-' + r.status); e.status = r.status; throw e; }
        return d;
      });
    }).catch(function (e) { if (timer) clearTimeout(timer); throw e; });
  }
  /* Feature detection: health ok + keys bhare hon tabhi server-mode.
     keys=0 = seed Run nahi hua. Dono haal me purana raasta. */
  function serverHealth() {
    return rpc('battle_health', {}, 2500).then(function (d) {
      return !!(d && d.ok && d.keys > 0);
    }).catch(function () { return false; });
  }
  function serverCreate(name, mode, area, topicName, ids) {
    return serverHealth().then(function (up) {
      if (!up) return null;
      return rpc('battle_create', { p_name: name, p_mode: mode, p_area: area,
        p_topic: topicName || '', p_qids: ids }, 8000)
        .then(function (d) { return d && d.ok ? d : null; })
        .catch(function () { return null; });
    });
  }
  function serverJoin(code, name) {
    return rpc('battle_join', { p_code: code, p_name: name,
      p_player_id: null, p_player_token: null }, 6000)
      .then(function (d) { return d || { ok: false, error: 'BATTLE_UNAVAILABLE' }; })
      .catch(function () { return { ok: false, error: 'BATTLE_UNAVAILABLE' }; });
  }
  function serverCall(name, extra) {
    var body = { p_code: S.code, p_player_id: S.playerId,
                 p_player_token: S.playerToken };
    Object.keys(extra || {}).forEach(function (k) { body[k] = extra[k]; });
    return rpc(name, body, 8000);
  }
  function applyServerState(st) {
    if (!S || !S.server || !st || st.code !== S.code) return;
    S.serverOffsetMs = (st.server_now_ms || Date.now()) - Date.now();
    S.serverStatus = st.status;
    S.serverFinal = !!st.final;
    S.serverPlayers = st.players || [];
    S.serverLastOkAt = Date.now();
    if (st.mode) S.mode = st.mode;
    if (st.n) S.n = st.n;
    if (st.area) S.area = st.area;
    if (typeof st.topic === 'string') S.topic = st.topic;
    if (st.host_name) S.hostName = st.host_name;
    if (Array.isArray(st.qids) && st.qids.length &&
        JSON.stringify(st.qids) !== JSON.stringify(S.ids)) {
      S.ids = st.qids.slice();
      if (!S.answers || S.answers.length !== S.ids.length)
        S.answers = S.ids.map(function () { return -1; });
      preloadPaper();
    }
    if (st.me && !(S._readyPendingUntil && Date.now() < S._readyPendingUntil))
      S.readyMe = !!st.me.ready;
    /* Server par lock/save jawab wapas lo (resume/reconnect): live me
       server ka jawab pakka, suspense me local naya jawab jeetega
       kyunki wo abhi sync ho raha hoga. */
    if (Array.isArray(st.my_answers)) {
      S.ackedAnswers = S.ackedAnswers || {};
      st.my_answers.forEach(function (choice, i) {
        if (choice >= 0) {
          S.ackedAnswers[i] = choice;
          if (S.mode === 'live' || !(S.answers[i] >= 0)) S.answers[i] = choice;
        }
      });
    }
    var meRow = S.serverPlayers.filter(function (p) {
      return p.id === S.playerId; })[0];
    if (meRow && meRow.submitted && st.final) {
      S.mySubmit = { correct: meRow.correct || 0, wrong: meRow.wrong || 0,
        score: meRow.score || 0, used: meRow.used_sec, auto: false };
      S.submitPending = false;
    } else if (st.me && st.me.submitted && !S.mySubmit) {
      var _lv = S.qs ? myLive() : { correct: 0, wrong: 0, score: 0 };
      S.mySubmit = { correct: _lv.correct, wrong: _lv.wrong, score: _lv.score,
        used: st.me.used_sec, auto: false };
      S.phase = 'waiting';
    }
    saveSession();
    if (st.status === 'playing' || st.status === 'finished') {
      if (st.me && !st.me.in_roster && S.role === 'guest' && !S.started) {
        showLate(); return;
      }
      S.playerIds = S.serverPlayers.filter(function (p) {
        return p.in_roster; }).map(function (p) { return p.id; });
      if (!S.started && st.started_at_ms) {
        beginPlay(st.started_at_ms - S.serverOffsetMs, true);
        return;
      }
    }
    if (st.final && S.phase !== 'result') {
      if (!S.mySubmit && meRow) {
        S.mySubmit = { correct: meRow.correct || 0, wrong: meRow.wrong || 0,
          score: meRow.score || 0, used: meRow.used_sec, auto: true };
        markSeen(S.ids);
      }
      if (S.mySubmit) {
        if (S.paperReady) showResult(false);
        else preloadPaper().then(function () { showResult(false); });
        return;
      }
    }
    refreshLiveUI();
  }
  function serverPollNow() {
    if (!S || !S.server || serverPollBusy || S.finished) return;
    serverPollBusy = true;
    var code = S.code;
    var work = (S.submitPending && !serverSubmitBusy)
      ? serverSubmitNow() : serverCall('battle_state', {});
    work.then(function (d) {
      serverPollBusy = false;
      if (!S || S.code !== code) return;
      if (d && d.ok && d.state) applyServerState(d.state);
      else if (d && d.error === 'BATTLE_AUTH') {
        /* Room expire/token gaya: server-mode chhodkar local sthiti
           se aage badho, student ka khel beech me na ruke. */
        S.server = false; saveSession(); refreshLiveUI();
      }
    }).catch(function () { serverPollBusy = false; });
    /* Atke jawab bhi saath-saath server bhejte raho */
    if (S.started && !S.mySubmit) serverSyncAnswers();
  }
  function startServerPoll() {
    if (serverPollTimer) clearInterval(serverPollTimer);
    if (!S || !S.server) return;
    serverPollTimer = setInterval(serverPollNow, 3000);
    serverPollNow();
  }
  var syncBusy = false;
  function serverSyncAnswers() {
    if (!S || !S.server || syncBusy || S.mySubmit || !S.started) return;
    S.ackedAnswers = S.ackedAnswers || {};
    var todo = [];
    (S.answers || []).forEach(function (choice, i) {
      if (choice >= 0 && S.ackedAnswers[i] !== choice) todo.push(i);
    });
    if (!todo.length) return;
    syncBusy = true;
    var code = S.code;
    var chain = Promise.resolve();
    todo.forEach(function (i) {
      chain = chain.then(function () {
        if (!S || S.code !== code || S.mySubmit) return null;
        return serverCall('battle_answer',
          { p_q_index: i, p_choice: S.answers[i] }).then(function (d) {
          if (!S || S.code !== code) return;
          if (d && d.ok) {
            S.ackedAnswers[i] = d.choice;
            if (S.mode === 'live' && d.choice !== S.answers[i]) {
              S.answers[i] = d.choice; saveSession(); renderQuestion();
            }
          } else if (d && (d.error === 'BATTLE_DEADLINE' ||
                           d.error === 'BATTLE_ALREADY_SUBMITTED')) {
            S.ackedAnswers[i] = S.answers[i]; /* dobara try bekaar */
          }
        }).catch(function () { /* network: agle poll par phir try */ });
      });
    });
    chain.then(function () { syncBusy = false; });
  }
  function serverSubmitNow() {
    if (serverSubmitBusy) return Promise.resolve(null);
    serverSubmitBusy = true;
    return serverCall('battle_submit', { p_answers: S.answers.slice() })
      .then(function (d) {
        serverSubmitBusy = false;
        if (d && d.ok) S.submitPending = false;
        return d;
      }).catch(function (e) { serverSubmitBusy = false; throw e; });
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
    if (!force && now - lastTrack < 3000) return;
    lastTrack = now;
    var lv = myLive();
    wsSend(topic(), 'presence', { event: 'track', payload: {
      name: S.myName, role: S.role, ready: !!S.readyMe,
      answered: answeredCount(), total: S.n, submitted: !!S.mySubmit,
      score: (!S.server && S.mode === 'live') ? lv.score : 0,
      correct: (!S.server && S.mode === 'live') ? lv.correct : 0,
      wrong: (!S.server && S.mode === 'live') ? lv.wrong : 0,
      server: !!S.server
    } });
  }
  function mySync() {
    var lv = myLive();
    return {
      name: S.myName, role: S.role, ready: !!S.readyMe,
      answered: answeredCount(), total: S.n,
      score: (!S.server && S.mode === 'live') ? lv.score : 0,
      correct: (!S.server && S.mode === 'live') ? lv.correct : 0,
      wrong: (!S.server && S.mode === 'live') ? lv.wrong : 0,
      submit: S.server ? null : (S.mySubmit || null),
      server: !!S.server, started: !!S.started, startAt: S.startAt || 0,
      n: S.n, area: S.area, topicName: S.topic || '', ids: S.ids || [],
      mode: S.mode, maxPlayers: S.maxPlayers, playerIds: S.playerIds || [],
      hostName: S.role === 'host' ? S.myName : (S.hostName || '')
    };
  }
  function connect() {
    if (ws && (ws.readyState===0||ws.readyState===1)) return;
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
      if (!window.__btVis) { window.__btVis = true;
        document.addEventListener('visibilitychange', function () {
          if (!S || document.hidden) return;
          try { presenceTrack(); broadcast('sync', { sync: mySync() }); } catch (e) {}
          if (!S.connected) { try { connect(); } catch (e) {} }
          if (typeof tick === 'function') { try { tick(); } catch (e) {} }
        });
      }
      syncTimer = setInterval(function () {
        if (!S || S.finished || !S.connected) return;
        presenceTrack();
        broadcast('sync', { sync: mySync() });
      }, 5000);
    };
    var myWs = ws, myTopic = topic();
    ws.onmessage = function (m) { if (ws!==myWs || !S || topic()!==myTopic) return; if (typeof m.data==='string' && m.data.length>65536) return;
      var d; try { d = JSON.parse(m.data); } catch (e) { return; }
      if (d.event === 'phx_close' || d.event === 'phx_error' ||
          (d.event === 'system' && d.payload && d.payload.status === 'error')) {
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
      if (d.topic !== myTopic) return;
      if (d.event === 'presence_state' || d.event === 'presence_diff') { onPresence(d); return; }
      if (d.event === 'broadcast' && d.payload) onBroadcast(d.payload.event, d.payload.payload || {});
    };
    ws.onclose = function () { if (ws!==myWs) return; ws=null;
      if (S) S.connected = false;
      refreshLiveUI();
      if (!wsClosedByUs) scheduleReconnect();
    };
    ws.onerror = function () { try { myWs.close(); } catch (e) {} };
  }
  function scheduleReconnect() {
    if (reTimer || !S || S.finished) return;
    var wait = Math.min(8000, 1000 * Math.pow(2, reTry++)) + Math.floor(Math.random()*700); /* jitter: sab phone ek saath na takrayen */
    reTimer = setTimeout(function () { reTimer = null; if (S && !S.finished) connect(); }, wait);
  }
  function disconnect() {
    wsClosedByUs = true;
    if (typeof tickTimer !== 'undefined' && tickTimer) { clearInterval(tickTimer); tickTimer = null; }
    if (hbTimer) clearInterval(hbTimer);
    if (syncTimer) { clearInterval(syncTimer); syncTimer = null; }
    if (reTimer) { clearTimeout(reTimer); reTimer = null; }
    if (joinWaitTimer) { clearTimeout(joinWaitTimer); joinWaitTimer = null; }
    if (serverPollTimer) { clearInterval(serverPollTimer); serverPollTimer = null; }
    if (ws) { try { ws.close(); } catch (e) {} ws = null; }
  }
  function inRoster(id) {
    return !S.playerIds || !S.playerIds.length || S.playerIds.indexOf(id) !== -1;
  }
  function showLate() {
    disconnect();
    root.innerHTML = '<div class="bt-hero"><div style="font-size:40px">⏰⚔️</div><h2>Battle शुरू हो चुका है</h2>' +
      '<p>ये मुक़ाबला पहले ही शुरू हो गया है, बीच में नया खिलाड़ी नहीं जुड़ सकता — ' +
      'वरना result सबका बिगड़ जाएगा।</p></div>' +
      '<div class="card"><p>Host से कहो अगला Battle बनाए, या खुद Host बनकर दोस्तों को बुलाओ — ' +
      '2 से 10 दोस्त, बिल्कुल FREE! 🔥</p>' +
      '<p><a class="bt-bigbtn bt-start" style="display:block;text-align:center;text-decoration:none" href="battle.html">🎮 नया Battle बनाओ</a></p>' +
      '<p style="color:var(--muted)">© Vishal Vaishnav • PYQ Ghar • pyqghar.com • Telegram t.me/Pyqghar</p></div>';
    S = null; saveSession();
  }
  function ensurePlayer(id, name, role) {
    S.n=intIn((S.ids||[]).length||S.n||0,0,30); S.mode=S.mode==='live'?'live':'suspense'; S.players = S.players || {}; Object.keys(S.players).forEach(function(k){var q=S.players[k]||{}; q.name=String(q.name||'दोस्त').slice(0,40); q.correct=intIn(q.correct,0,S.n||20); q.wrong=intIn(q.wrong,0,(S.n||20)-q.correct); q.answered=intIn(q.answered,0,S.n||20); q.score=Math.round((q.correct-q.wrong/3)*100)/100; if(q.submit){q.submit={correct:q.correct,wrong:q.wrong,score:q.score,used:intIn(q.submit.used,0,86400)};} S.players[k]=q;});
    /* Roster lock (v315 bug fix): Battle shuru hone ke baad sirf wahi
       khiladi andar rahenge jo start ke samay lobby me the. Teesra
       baad me judkar result nahi rokega, use saaf sandesh jayega. */
    if (S.started && S.playerIds && S.playerIds.length && !inRoster(id)) {
      if (S.role === 'host') broadcast('late', { to: id });
      return null;
    }
    if (!S.players[id]) {
      /* Khiladi select option hataya (Vishal aadesh v315): limit pakki
         2 se 10, lobby full ho to naya khiladi andar nahi. */
      var count = 1 + Object.keys(S.players).filter(function(k){return S.players[k].present;}).length;
      if (!S.started && count >= 10) {
        if (S.role === 'host') broadcast('full', { to: id });
        return null;
      }
      S.players[id] = { name: name || 'दोस्त', role: role || 'guest', ready: false, answered: 0, present: true, submit: null, score: 0, correct: 0, wrong: 0 };
    }
    var p = S.players[id];
    if (name) p.name = String(name).slice(0,40);
    if (role==='host'||role==='guest') p.role = role;
    return p;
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
    Object.keys(S.players || {}).forEach(function (id) { S.players[id].present = !!S.presence[id]; });
    Object.keys(S.presence).forEach(function (k) {
      if (k === ME) return;
      var meta = S.presence[k] || {};
      var p = ensurePlayer(k, meta.name, meta.role);
      if (!p) return;
      p.present = true;
      if (typeof meta.ready === 'boolean' && !S.started) p.ready = meta.ready;
      if (S.server) return; /* score/answered server se aayega */
      if (S.started) p.answered = Math.max(p.answered || 0, intIn(meta.answered,0,S.n||20));
      if (S.started && S.mode === 'live') { p.correct=intIn(meta.correct,0,S.n||20); p.wrong=intIn(meta.wrong,0,(S.n||20)-p.correct); p.score=Math.round((p.correct-p.wrong/3)*100)/100; }
    });
    saveSession(); refreshLiveUI();
  }
  function mergePlayer(p) {
    if (!p || p.from === ME) return null;
    var pl = ensurePlayer(p.from, p.name, p.role);
    if (!pl) return null;
    pl.present = true;
    var sy = p.sync || p;
    if (typeof sy.ready === 'boolean' && !S.started) pl.ready = sy.ready;
    if (S.server) return pl; /* peer ka score/submit server-mode me nahi padhte */
    if (S.started) pl.answered = Math.max(pl.answered || 0, intIn(sy.answered,0,S.n||20));
    if (S.started && S.mode === 'live') { pl.correct=intIn(sy.correct,0,S.n||20); pl.wrong=intIn(sy.wrong,0,(S.n||20)-pl.correct); pl.score=Math.round((pl.correct-pl.wrong/3)*100)/100; }
    if (S.started && sy.submit) { var sc=intIn(sy.submit.correct,0,S.n||20), sw=intIn(sy.submit.wrong,0,(S.n||20)-sc); pl.submit={correct:sc,wrong:sw,score:Math.round((sc-sw/3)*100)/100,used:intIn(sy.submit.used,0,86400)}; pl.correct=sc; pl.wrong=sw; pl.score=pl.submit.score; pl.answered=Math.max(pl.answered||0,sc+sw); }
    return pl;
  }
  function adoptConfig(sy, fromName) {
    if (!sy || !Array.isArray(sy.ids) || !sy.ids.length || sy.ids.length>30 || new Set(sy.ids).size!==sy.ids.length) return false;
    var poolIds={}; (pool.rows||[]).forEach(function(r){poolIds[r[0]]=1;});
    if (sy.ids.some(function(id){return typeof id!=='string'||id.length>60||!poolIds[id];})) return false;
    var fresh = !S.ids.length;
    if (fresh) {
      S.ids = sy.ids.map(String); S.n = S.ids.length; S.area = AREAS[sy.area] ? sy.area : S.area;
      S.topic = String(sy.topicName || '').slice(0,80); S.mode = sy.mode==='live' ? 'live' : 'suspense';
      S.maxPlayers = intIn(sy.maxPlayers||10,2,10);
      S.hostName = sy.hostName || fromName || '';
      S.answers = S.ids.map(function () { return -1; });
      if (joinWaitTimer) { clearTimeout(joinWaitTimer); joinWaitTimer = null; }
      preloadPaper();
    }
    if (Array.isArray(sy.playerIds) && sy.playerIds.length && !S.playerIds.length) S.playerIds = sy.playerIds.slice(0,10).map(function(x){return String(x).slice(0,40);});
    return fresh;
  }
  function onBroadcast(event, p) {
    if (!S || !p || p.from === ME || typeof p.from !== 'string' || p.from.length > 40) return;
    /* Host pehchan bandho: pehla host-role wala hi host; uske baad
       config/start/host-left/full/late/rematch sirf usi id se.
       (Broadcast public hai — id nakal phir bhi mumkin, asal server-
       authority backend phase me; ye aam gadbad/teesre ko rokta hai.) */
    if (S.role === 'guest' && p.role === 'host' && !S.hostId) S.hostId = p.from;
    var hostOnly = {config:1,start:1,'host-left':1,full:1,late:1,rematch:1};
    if (S.role === 'guest' && hostOnly[event] && S.hostId && p.from !== S.hostId) return;
    if (S.role === 'guest' && (event === 'start' || event === 'host-left') && p.role !== 'host' && p.from !== S.hostId) return;
    if (event === 'full') {
      if (p.to === ME && !S.started) {
        disconnect();
        root.innerHTML = '<div class="bt-hero"><div style="font-size:40px">👥🔥</div><h2>Battle full हो गया!</h2>' +
          '<p>इस मुक़ाबले में 10 खिलाड़ी पूरे हो गए हैं।</p></div>' +
          '<div class="card"><p>Host से कहो अगला Battle बनाए, या खुद Host बनकर दोस्तों को चुनौती दो — बिल्कुल FREE!</p>' +
          '<p><a class="bt-bigbtn bt-start" style="display:block;text-align:center;text-decoration:none" href="battle.html">🎮 नया Battle बनाओ</a></p></div>';
        S = null; saveSession();
      }
      return;
    }
    if (event === 'late') {
      if (p.to === ME && !S.started) showLate();
      return;
    }
    if (event === 'hello') {
      if (S.role === 'host' && S.started && S.playerIds.length && !inRoster(p.from)) {
        broadcast('late', { to: p.from }); return;
      }
      mergePlayer(p);
      if (S.server) serverPollNow();
      if (S.role === 'host') {
        broadcast('config', { sync: mySync() });
        if (S.started) broadcast('start', startPayload());
        if (S.mySubmit) broadcast('submit', { submit: S.mySubmit });
        else if (S.started) broadcast('progress', progressPayload());
      } else broadcast('sync', { sync: mySync() });
      saveSession(); refreshLiveUI(); return;
    }
    if (event === 'config' || event === 'sync') {
      var sy = p.sync || {};
      mergePlayer(p);
      if (S.role === 'guest' && !S.server && sy.server && !S.started &&
          !S._serverJoinTried) {
        /* Host server-mode me hai par hum purane raaste se aaye (join
           timeout/ purana cache): lobby me hi server seat le lo, warna
           result me hum honge hi nahi. */
        S._serverJoinTried = true;
        var _code = S.code, _name = S.myName;
        serverJoin(_code, _name).then(function (d) {
          if (!S || S.code !== _code || S.started) return;
          if (d && d.ok) {
            S.server = true; S.playerId = d.player_id;
            S.playerToken = d.player_token; S.ackedAnswers = {};
            if (joinWaitTimer) { clearTimeout(joinWaitTimer); joinWaitTimer = null; }
            applyServerState(d.state);
            startServerPoll();
            if (S.phase === 'lobby') showLobby();
          }
        });
      }
      if (S.server && sy.started && !S.started) serverPollNow();
      if (S.role === 'guest') {
        var wasEmpty = !S.ids.length;
        adoptConfig(sy, p.name);
        if (sy.started && sy.playerIds && sy.playerIds.length && sy.playerIds.indexOf(ME) === -1 && !S.started) { showLate(); return; }
        if (wasEmpty && S.ids.length && S.phase === 'lobby') showLobby();
        if (sy.started && sy.startAt && !S.started) { var sAt=+sy.startAt; if (sAt < Date.now()-600000 || sAt > Date.now()+30000) sAt = Date.now()+2000; beginPlay(sAt); }
      }
      if (S.role === 'host' && event === 'sync' && S.started && !sy.started) broadcast('start', startPayload());
      saveSession(); if (S.mySubmit && allSubmitted()) showResult(false); else refreshLiveUI(); return;
    }
    if (event === 'host-left') { if (S.server) { serverPollNow(); return; } if (S.role==='guest' && !S.started) { disconnect(); root.innerHTML='<div class="card"><h2>Host lobby छोड़ गया</h2><p>नया Battle बनाओ या दोस्त से नया code माँगो।</p><p><a class="btn saffron" href="battle.html">Battle home</a></p></div>'; S=null; saveSession(); } return; }
    if (event === 'ready') { var pl = mergePlayer(p); if (pl && !S.started) pl.ready = !!p.ready; saveSession(); if (S.server) serverPollNow(); refreshLiveUI(); return; }
    if (event === 'start') {
      if (S.role !== 'guest') return;
      if (S.server) { serverPollNow(); return; } /* samay server ka */
      if (p.playerIds && p.playerIds.length && p.playerIds.indexOf(ME) === -1) { showLate(); return; }
      mergePlayer(p);
      adoptConfig(p, p.name);
      if (Array.isArray(p.playerIds) && p.playerIds.length) S.playerIds = p.playerIds.slice(0,10).map(function(x){return String(x).slice(0,40);});
      if (p.mode==='live'||p.mode==='suspense') S.mode = p.mode;
      var stAt=+p.startAt||Date.now(); if (stAt < Date.now()-600000 || stAt > Date.now()+30000) stAt = Date.now()+2000;
      beginPlay(stAt);
      return;
    }
    if (event === 'progress') { mergePlayer(p); saveSession(); refreshLiveUI(); return; }
    if (event === 'submit') {
      mergePlayer(p); saveSession();
      if (S.server) { serverPollNow(); refreshLiveUI(); return; }
      if (S.mySubmit && allSubmitted()) showResult(false); else refreshLiveUI();
      return;
    }
    if (event === 'rematch') {
      if (!/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/.test(String(p.newCode||''))) return; S.rematchCode = p.newCode; saveSession();
      if (S.phase === 'result') showResult(false, true);
      else refreshLiveUI();
      return;
    }
  }
  function startPayload() {
    return { startAt: S.startAt, ids: S.ids, n: S.n, area: S.area, topicName: S.topic || '',
      mode: S.mode, maxPlayers: S.maxPlayers, playerIds: S.playerIds || [] };
  }
  function progressPayload() {
    var lv = myLive();
    var out = { answered: answeredCount(), total: S.n };
    if (!S.server && S.mode === 'live') { out.score = lv.score; out.correct = lv.correct; out.wrong = lv.wrong; }
    return out;
  }
  function allSubmitted() {
    if (S && S.server) return !!S.serverFinal;
    var list = playerList();
    return list.length >= 2 && list.every(function (p) { return p.submitted; });
  }
  var _lobbySig = '';
  function refreshLiveUI() {
    if (!S || S.finished) return;
    if (S.phase === 'lobby') {
      /* v400 SRE: har sync par poora lobby dobara mat banao — sirf
         roster/ready/connected badle tabhi (tap/focus bachega) */
      var sig = [S.connected?1:0, S.role, S.server?1:0, S.readyMe?1:0, S.paperReady?1:0,
        (S.serverPlayers||[]).map(function(q){return q.id+':'+(q.ready?1:0)+':'+(q.last_seen_ago_sec<=30?1:0)+':'+(q.name||'');}).join(','),
        Object.keys(S.players||{}).sort().map(function(k){var q=S.players[k]||{};return k+':'+(q.ready?1:0)+':'+(q.present===false?0:1)+':'+(q.name||'');}).join(',')].join('|');
      if (sig === _lobbySig && document.getElementById('bt-ready')) return;
      _lobbySig = sig; showLobby(true);
    }
    else if (S.phase === 'play') updateHud();
    else if (S.phase === 'waiting') showWaiting(true);
  }
  function preloadPaper() {
    if (!S || !S.ids || !S.ids.length) return Promise.resolve(false);
    var _sess=S, _code=S.code, _ids=S.ids.slice();
    S.paperReady = false;
    var load = window.loadForQids ? window.loadForQids(_ids) : Promise.resolve();
    return load.then(function () {
      var qs = _ids.map(function (id) { return window.BANK_BY_ID && window.BANK_BY_ID[id]; }).filter(Boolean);
      if (qs.length < _ids.length && window.loadBank) {
        return window.loadBank().then(function () {
          return _ids.map(function (id) { return window.BANK_BY_ID[id]; }).filter(Boolean);
        });
      }
      return qs;
    }).then(function (qs) {
      if (window.loadHindi) return window.loadHindi().catch(function () {}).then(function () { return qs; });
      return qs;
    }).then(function (qs) {
      if (S!==_sess || S.code!==_code) return false;
      S.qs = qs; S.paperReady = qs.length === _ids.length;
      myLive();
      refreshLiveUI();
      return S.paperReady;
    }).catch(function () { if(S===_sess){S.paperReady = false; refreshLiveUI();} return false; });
  }

  /* ================= Home: Host / Join ================= */
  function modeLabel() { return S.mode === 'suspense' ? '🤫 Suspense mode' : '⚡ Live mode'; }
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
      '<div class="bt-hero"><div style="font-size:26px">⚔️🎮🏆</div><h2>दोस्त से Battle</h2>' +
      '<p><b>2 से 10 दोस्त</b> · एक ही असली PYQ paper · सब phone पर <b>live</b><br>' +
      'सही पर <b>हरा ✓ +1</b> · गलत पर <b>लाल ✗ −1/3</b> · कौन आगे, live दिखेगा!</p></div>' +
      '<div class="card"><p>' + recordLine() + '</p><p>' + guestLine() + '</p>' +
      '<p><label>तुम्हारा नाम<br><input id="bt-name" maxlength="24" value="' + esc(name) + '" placeholder="जैसे: जयेश सुथार" style="width:100%;font-size:18px;padding:10px"></label></p>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
      '<button class="bt-bigbtn bt-host" type="button" id="bt-host-btn">🏠 Host बनाओ<br><small style="font-size:14px">मैं paper + mode चुनूँगा</small></button>' +
      '<button class="bt-bigbtn bt-join" type="button" id="bt-join-btn">🤝 Join करो<br><small style="font-size:14px">दोस्त ने बुलाया है</small></button></div>' +
      '<div id="bt-panel"></div></div>' + (history().length ? '<div class="card">' + historyHtml(10) + '</div>' : '');
    var panel = document.getElementById('bt-panel');
    function myName() {
      var v = document.getElementById('bt-name').value.trim();
      if (!v) { window.PYQDialog.alert('पहले अपना नाम लिखो, दोस्तों को वही दिखेगा।'); return ''; }
      write('ssca_battle_name_v1', v); return v;
    }
    document.getElementById('bt-host-btn').addEventListener('click', function () {
      if (guestGate()) return;
      panel.innerHTML =
        '<hr><h3>🏠 Host — सब तुम चुनो</h3>' +
        '<p><b>Mode चुनो:</b></p><div class="bt-mode">' +
        '<label id="bt-mode-sus" class="on-sus"><input type="radio" name="bt-mode" value="suspense" checked>' +
        '<span style="font-size:30px">🤫</span><br><b>Suspense mode</b><br><small>कोई रंग/अंक नहीं — सबके submit के बाद आखिर में result खुलेगा</small></label>' +
        '<label id="bt-mode-live"><input type="radio" name="bt-mode" value="live">' +
        '<span style="font-size:30px">⚡</span><br><b>Live mode</b><br><small>जवाब देते ही हरा/लाल, अंक साथ-साथ जुड़ेगा, rank live बदलेगी</small></label></div>' +
        '<p><label>प्रश्न कितने?<br><select id="bt-n" style="width:100%;font-size:17px;padding:9px">' +
        '<option value="10">10 प्रश्न · 5 minute</option><option value="20" selected>20 प्रश्न · 10 minute</option><option value="30">30 प्रश्न · 15 minute</option></select></label></p>' +
        '<p>👥 <b>2 से 10 दोस्त</b> जुड़ सकते हैं — जितने आएँ, सब साथ खेलेंगे। कम से कम 2 होते ही start खुलेगा।</p>' +
        '<p><label>मैदान चुनो<br><select id="bt-area" style="width:100%;font-size:17px;padding:9px">' +
        '<option value="raj">राजस्थान GK</option><option value="india">भारत GK</option><option value="both" selected>राजस्थान + भारत GK</option></select></label></p>' +
        '<p><label>Topic (चाहो तो)<br><select id="bt-topic" style="width:100%;font-size:17px;padding:9px"></select></label></p>' +
        '<p id="bt-pool"></p>' +
        '<p>प्रश्न असली PYQ हैं, hard ज़्यादा आएँगे, देखे हुए repeat नहीं होंगे। Lobby बनेगी, दोस्त link/code से आएँगे, सब ready करेंगे, फिर <b>तुम</b> start करोगे।</p>' +
        '<p><button class="bt-bigbtn bt-start" type="button" id="bt-create">🎮 Lobby बनाओ →</button></p>';
      var areaEl = document.getElementById('bt-area'), topicEl = document.getElementById('bt-topic');
      function modeVal() { return document.querySelector('input[name="bt-mode"]:checked').value; }
      panel.querySelectorAll('input[name="bt-mode"]').forEach(function (r) {
        r.addEventListener('change', function () {
          document.getElementById('bt-mode-live').className = modeVal() === 'live' ? 'on-live' : '';
          document.getElementById('bt-mode-sus').className = modeVal() === 'suspense' ? 'on-sus' : '';
        });
      });
      function fillTopics() {
        var opts = topicOptions(areaEl.value);
        topicEl.innerHTML = '<option value="">सारे topic मिलाकर</option>' + opts.map(function (o) {
          return '<option value="' + esc(o.t) + '">' + esc(o.t) + ' (' + o.n + ' प्रश्न)</option>';
        }).join('');
        document.getElementById('bt-pool').textContent = 'इस मैदान में ' + areaRows(areaEl.value, '').length.toLocaleString('en-IN') + ' असली प्रश्न हैं।';
      }
      areaEl.addEventListener('change', fillTopics); fillTopics();
      document.getElementById('bt-create').addEventListener('click', function () { var _b=document.getElementById('bt-create'); if(_b.disabled)return; _b.disabled=true;
        var host = myName(); if (!host) { _b.disabled = false; return; }
        var n = +document.getElementById('bt-n').value;
        var picked = pick(areaEl.value, topicEl.value, n);
        if (picked.ids.length < n) { window.PYQDialog.alert('इस topic में इतने प्रश्न नहीं हैं, दूसरा topic चुनो।'); _b.disabled = false; return; }
        var _mode = modeVal(), _area = areaEl.value, _topic = topicEl.value;
        _b.textContent = '🎮 Lobby बन रही है…';
        serverCreate(host, _mode, _area, _topic, picked.ids).then(function (srv) {
          if (!srv && SERVER_REQUIRED) {
            _b.disabled = false; _b.textContent = '🎮 Lobby बनाओ →';
            window.PYQDialog.alert('Battle server se jud nahi paya. Network jaanchkar phir try karo.');
            return;
          }
          startSession({
            code: srv ? srv.code : code6(), role: 'host', myName: host,
            hostName: host, n: n,
            mode: _mode, maxPlayers: 10,
            area: _area, topic: _topic, ids: picked.ids,
            answers: picked.ids.map(function () { return -1; }), idx: 0,
            readyMe: false, started: false, startAt: 0, players: {}, playerIds: [],
            mySubmit: null, phase: 'lobby', createdAt: Date.now(),
            guestCounted: false, finished: false, rematchCode: '',
            server: !!srv, playerId: srv ? srv.player_id : null,
            playerToken: srv ? srv.player_token : null,
            serverPlayers: srv && srv.state ? srv.state.players : [],
            serverStatus: srv ? 'lobby' : null, ackedAnswers: {}
          });
        });
      });
    });
    document.getElementById('bt-join-btn').addEventListener('click', function () { showJoinPanel(prefillCode || ''); });
    function showJoinPanel(code) {
      if (guestGate()) return;
      panel.innerHTML =
        '<hr><h3>🤝 Join — दोस्त का code डालो</h3>' +
        '<p><label>Battle code (6 अंक/अक्षर)<br><input id="bt-code" maxlength="6" value="' + esc(code) + '" placeholder="जैसे: AM3BQX" style="width:100%;text-transform:uppercase;font-size:24px;letter-spacing:4px;padding:10px"></label></p>' +
        '<p>Host को lobby खुला रखना होगा। Join करते ही सब एक-दूसरे को lobby में दिखेंगे, सब ready करेंगे, Host start करेगा।</p>' +
        '<p><button class="bt-bigbtn bt-join" type="button" id="bt-join-go">🎮 Lobby में जाओ →</button></p>';
      document.getElementById('bt-join-go').addEventListener('click', function () { var _b=document.getElementById('bt-join-go'); if(_b.disabled)return;
        var guest = myName(); if (!guest) return;
        var c = document.getElementById('bt-code').value.trim().toUpperCase();
        if (!/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/.test(c)) { window.PYQDialog.alert('Battle code 6 अंक/अक्षर का होना चाहिए। 0, 1, I, L, O code में नहीं होते।'); return; }
        if (c.length !== 6) { window.PYQDialog.alert('Code 6 अंक/अक्षर का होता है, दोस्त से फिर पूछो।'); return; }
        _b.disabled = true; _b.textContent = '🎮 Lobby में जा रहे हैं…';
        joinSession(c, guest);
      });
    }
    if (prefillCode) showJoinPanel(prefillCode);
    var resume = document.getElementById('bt-resume'), discard = document.getElementById('bt-discard');
    if (resume) resume.addEventListener('click', function () {
      var s = read('ssca_battle_live_v1', null);
      if (s && s.role === 'guest' && !(s.ids && s.ids.length) && !s.started) joinSession(s.code, s.myName);
      else if (s) startSession(s, true);
    });
    if (discard) discard.addEventListener('click', function () {
      try { localStorage.removeItem('ssca_battle_live_v1'); } catch (e) {}
      showHome('');
    });
    window.scrollTo(0, 0);
  }
  function joinSession(c, guest) {
    serverJoin(c, guest).then(function (d) {
      if (d && d.ok && d.state) {
        var st = d.state;
        startSession({
          code: c, role: 'guest', myName: guest,
          hostName: st.host_name || '', n: st.n || 20,
          mode: st.mode || 'suspense', maxPlayers: 10,
          area: st.area || 'both', topic: st.topic || '',
          ids: st.qids || [],
          answers: (st.qids || []).map(function () { return -1; }), idx: 0,
          readyMe: false, started: false, startAt: 0, players: {}, playerIds: [],
          mySubmit: null, phase: 'lobby', createdAt: Date.now(),
          guestCounted: false, finished: false, rematchCode: '',
          server: true, playerId: d.player_id, playerToken: d.player_token,
          serverPlayers: st.players || [], serverStatus: st.status,
          ackedAnswers: {}
        });
        return;
      }
      if (d && d.error === 'BATTLE_FULL') {
        root.innerHTML = '<div class="bt-hero"><div style="font-size:40px">👥🔥</div><h2>Battle full हो गया!</h2>' +
          '<p>इस मुक़ाबले में 10 खिलाड़ी पूरे हो गए हैं।</p></div>' +
          '<div class="card"><p>Host से कहो अगला Battle बनाए, या खुद Host बनकर दोस्तों को चुनौती दो — बिल्कुल FREE!</p>' +
          '<p><a class="bt-bigbtn bt-start" style="display:block;text-align:center;text-decoration:none" href="battle.html">🎮 नया Battle बनाओ</a></p></div>';
        return;
      }
      if (d && d.error === 'BATTLE_LATE') { showLate(); return; }
      if (d && d.error === 'BATTLE_RATE_LIMITED') {
        root.innerHTML = '<div class="card"><h2>Thodi der ruko ⏳</h2>' +
          '<p>Galat code kai baar try hua hai. 10 minute baad sahi code se phir Join karo.</p>' +
          '<p><a class="btn saffron" href="battle.html">Battle home</a></p></div>';
        return;
      }
      if (SERVER_REQUIRED && d && d.error === 'BATTLE_NOT_FOUND') {
        root.innerHTML = '<div class="card"><h2>Host lobby में नहीं मिला</h2>' +
          '<p>Code <b>' + esc(c) + '</b> sahi hai to Host se kaho lobby khula rakhe, phir dobara Join karo.</p>' +
          '<p><a class="btn saffron" href="battle.html">Battle home</a></p></div>';
        return;
      }
      /* BATTLE_NOT_FOUND / server unavailable: host purane raaste par
         ho sakta hai (SQL Run se pehle ka client) — wahi purana join. */
      joinSessionLegacy(c, guest);
    });
  }
  function joinSessionLegacy(c, guest) {
    startSession({
      code: c, role: 'guest', myName: guest, hostName: '', n: 20,
      mode: 'suspense', maxPlayers: 10, area: 'both', topic: '', ids: [], answers: [], idx: 0,
      readyMe: false, started: false, startAt: 0, players: {}, playerIds: [],
      mySubmit: null, phase: 'lobby', createdAt: Date.now(),
      guestCounted: false, finished: false, rematchCode: ''
    });
    joinWaitTimer = setTimeout(function () {
      if (S && S.role === 'guest' && !S.ids.length && !S.finished) {
        var code = S.code, guest = S.myName;
        disconnect(); S = null; saveSession();
        root.innerHTML = '<div class="card"><h2>Host lobby में नहीं मिला</h2>' +
          '<p>Code <b>' + esc(code) + '</b> सही है तो Host से कहो lobby खुला रखे, फिर दोबारा Join करो। ' +
          'गलत code पर भी यही दिखेगा।</p>' +
          '<p><button class="btn saffron" type="button" id="bt-retry">फिर कोशिश करो</button> ' +
          '<button class="btn ghost" type="button" id="bt-recode">Code दोबारा डालो</button></p></div>';
        document.getElementById('bt-retry').addEventListener('click', function () { joinSession(code, guest); });
        document.getElementById('bt-recode').addEventListener('click', function () { showHome(code); });
      }
    }, 15000);
  }
  function startSession(s, isResume) {
    S = s; S.connected = false; S.presence = {};
    S.mode = S.mode || 'suspense';
    S.maxPlayers = Math.min(10, Math.max(2, S.maxPlayers || 10));
    S.players = S.players || {}; S.playerIds = S.playerIds || []; S.idx=Math.max(0,Math.floor(+S.idx||0)); if(Array.isArray(S.answers)) S.answers=S.answers.map(function(a){return a>=0&&a<=3?Math.floor(a):-1;});
    if (!S.answers) S.answers = (S.ids || []).map(function () { return -1; });
    saveSession();
    if (S.mySubmit && allSubmitted()) { preloadPaper().then(function () { showResult(false); }); connect(); if (S.server) startServerPoll(); return; }
    if (S.started && S.mySubmit) { S.phase = 'waiting'; showWaiting(); connect(); preloadPaper(); startTick(); if (S.server) startServerPoll(); return; }
    if (S.started) { connect(); preloadPaper().then(function () { beginPlay(S.startAt, true); }); showCountdown(); if (S.server) startServerPoll(); return; }
    S.phase = 'lobby';
    showLobby();
    connect();
    if (S.server) startServerPoll();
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
    var waText = '⚔️ चुनौती स्वीकार है? ' + S.myName + ' ने तुम्हें PYQ Ghar Battle में बुलाया है! 🔥\n' +
      '🏆 ' + S.n + ' असली PYQ प्रश्न · ' + (S.mode === 'suspense' ? '🤫 Suspense mode — result आखिर में खुलेगा!' : '⚡ Live mode — सही पर हरा +1, गलत पर लाल −1/3, rank live बदलेगी!') + '\n' +
      '👥 2 से 10 दोस्त एक साथ · बिल्कुल FREE, login भी नहीं चाहिए\n' +
      '🎮 Battle code: ' + S.code + '\n👉 नीचे link खोलो, नाम लिखो, Ready करो — देखते हैं कौन जीतेगा! 😎';
    var present = presentPlayers();
    var allReady = present.length >= 2 && present.every(function (p) { return p.ready; });
    var canStart = S.role === 'host' && allReady && S.paperReady && (S.connected || S.server);
    var paperLine = !S.ids.length ? 'Paper Host से आ रहा है…'
      : S.paperReady ? 'Paper तैयार है ✓ (' + S.n + ' प्रश्न, सबका एक ही)'
      : 'Paper तैयार हो रहा है…';
    root.innerHTML =
      '<div class="bt-hero"><h2>🎮 Battle Lobby</h2><p>' + modeLabel() + ' · ' +
      esc((AREAS[S.area] || {}).label || 'GK') + (S.topic ? ' · ' + esc(S.topic) : '') +
      ' · ' + S.n + ' प्रश्न · ' + (S.n / 2) + ' minute<br>सही <b>+1</b> · गलत <b>−1/3</b> · ' +
      present.length + ' खिलाड़ी जुड़े हैं (2 से 10)</p></div>' +
      '<div class="card" style="text-align:center"><p>' + ((S.connected || (S.server && Date.now() - (S.serverLastOkAt || 0) < 15000)) ? '🟢 Live जुड़ा है' : '🟡 जुड़ रहे हैं… network जाँचो') + '</p>' +
      '<p>Battle code<br><span class="bt-code">' + esc(S.code) + '</span></p><p>' + paperLine + '</p>' +
      (S.role === 'host'
        ? '<p><a class="bt-bigbtn bt-wa" style="display:block;text-align:center;text-decoration:none" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' + encodeURIComponent(waText + '\n' + link + '\n📲 रोज़ की तैयारी: Telegram t.me/Pyqghar') + '">💬 WhatsApp पर दोस्तों को चुनौती भेजो</a></p>' +
          '<p><button class="bt-bigbtn bt-copybtn" type="button" id="bt-copy">🔗 बुलावा copy करो (कहीं भी भेजो)</button></p>' +
          '<p><button class="btn ghost" type="button" id="bt-copy-code">सिर्फ़ code copy करो</button></p>' +
          '<p><input readonly value="' + esc(link) + '" style="width:100%" onclick="this.select()"></p>'
        : '<p>Host <b>' + esc(S.hostName || 'दोस्त') + '</b> start करेगा, paper सब phone पर एक साथ खुलेगा। इस page को खुला रखो।</p>') +
      '<p><button class="bt-bigbtn ' + (S.readyMe ? 'bt-join' : 'bt-host') + '" type="button" id="bt-ready"' +
      (!S.ids.length || !S.paperReady ? ' disabled' : '') + '>' +
      (S.readyMe ? '✅ Ready हूँ! (बदलना है तो दबाओ)' : '✋ मैं Ready हूँ') + '</button></p>' +
      (S.role === 'host'
        ? '<p><button class="bt-bigbtn bt-start" type="button" id="bt-start"' + (canStart ? '' : ' disabled') + '>▶ Battle शुरू करो</button></p>' +
          '<p>' + (canStart ? '🔥 सब ready हैं — start दबाते ही सब phone पर एक साथ paper खुलेगा!'
            : present.length < 2 ? 'कम से कम 2 खिलाड़ी चाहिए — दोस्तों को link/code भेजो।'
            : 'Start तब खुलेगा जब आए हुए सब खिलाड़ी ready करेंगे।') + '</p>'
        : '') +
      '<p style="color:var(--muted)">Network गया या page refresh हुआ तो वही Battle resume होगा; शुरू होने के बाद समय चलता रहेगा।</p>' +
      '<p><button class="btn ghost" type="button" id="bt-leave">Lobby छोड़ो</button></p>' +
      playersHtml('👥 खिलाड़ी सूची — कौन आया, कौन ready') + '</div>';
    var copy = document.getElementById('bt-copy'), copyCode = document.getElementById('bt-copy-code');
    function bindCopy(el, text, done) {
      if (el) el.addEventListener('click', function () {
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { el.textContent = done; }).catch(function(){ el.textContent='ऊपर से copy करो'; });
        else el.textContent = 'ऊपर से copy करो';
      });
    }
    bindCopy(copy, waText + '\n' + link + '\n📲 Telegram: t.me/Pyqghar', 'बुलावा copy हो गया ✓ अब दोस्त को भेज दो!');
    bindCopy(copyCode, S.code, 'Code copy हो गया ✓');
    document.getElementById('bt-ready').addEventListener('click', function () {
      S.readyMe = !S.readyMe; saveSession(); presenceTrack(true);
      broadcast('ready', { ready: S.readyMe });
      if (S.server) {
        S._readyPendingUntil = Date.now() + 5000;
        serverCall('battle_ready', { p_ready: S.readyMe })
          .then(function (d) { if (d && d.ok && d.state) applyServerState(d.state); })
          .catch(function () { serverPollNow(); });
      }
      showLobby();
    });
    var start = document.getElementById('bt-start');
    if (start) start.addEventListener('click', function () {
      var _p=presentPlayers(); if (start.disabled || S.started || (!S.connected && !S.server) || !S.paperReady || _p.length<2 || !_p.every(function(x){return x.ready;})) { showLobby(true); return; } start.disabled=true;
      if (S.server) {
        /* Start server karega: roster lock + server samay. Server mana
           kare (koi ready server tak nahi pahuncha) to lobby taaza
           karke phir mauka — purane raaste par chupchaap start nahi,
           warna dost do hisso me bant jayenge. */
        serverCall('battle_start', {}).then(function (d) {
          if (d && d.ok && d.state) {
            applyServerState(d.state);
            broadcast('start', startPayload());
          } else {
            if (d && d.state) applyServerState(d.state);
            serverPollNow();
            setTimeout(function () { if (S && !S.started) showLobby(true); }, 600);
          }
        }).catch(function () {
          serverPollNow();
          setTimeout(function () { if (S && !S.started) showLobby(true); }, 600);
        });
        return;
      }
      S.playerIds = presentPlayers().map(function (p) { return p.id; });
      S.startAt = Date.now() + 4000;
      saveSession();
      broadcast('start', startPayload());
      beginPlay(S.startAt);
    });
    document.getElementById('bt-leave').addEventListener('click', function () {
      if (S.server) serverCall('battle_leave', {}).catch(function () {});
      if (S.role==='host' && !S.started) broadcast('host-left',{});
      disconnect(); S = null; saveSession(); location.hash = ''; showHome('');
    });
    if (!soft) window.scrollTo(0, 0);
  }

  /* ================= Play ================= */
  function showCountdown() {
    root.innerHTML = '<div class="bt-hero"><div style="font-size:44px">⚔️</div><h2>Battle शुरू हो रहा है…</h2>' +
      '<p style="font-size:64px;margin:8px"><b id="bt-count">3</b></p>' +
      '<p>' + modeLabel() + ' · ' + S.n + ' प्रश्न · सही +1, गलत −1/3<br>' +
      (S.mode === 'live' ? 'जवाब देते ही हरा/लाल और अंक दिखेगा — तेज़ और सही, दोनों चाहिए! 🔥'
        : '🤫 Suspense है — अंक आखिर में खुलेगा, दिल थामकर खेलो!') + '</p></div>';
  }
  function beginPlay(startAt, isResume) {
    if (!S || S.mySubmit) return;
    S.started = true; S.startAt = startAt || S.startAt || Date.now();
    S.phase = 'play';
    if (!S.playerIds.length) S.playerIds = playerList().map(function (p) { return p.id; });
    if (!S.guestCounted) {
      S.guestCounted = true;
      if (!loggedIn()) { try { localStorage.setItem('ssca_battle_guest_v1', String(guestPlayed() + 1)); } catch (e) {} }
    }
    saveSession();
    if (!S.paperReady) {
      root.innerHTML = '<div class="card"><h2>Paper तैयार हो रहा है…</h2><p>समय चल रहा है, बस एक क्षण।</p></div>';
      var _code=S.code; preloadPaper().then(function (ok) { if(!S||S.code!==_code||S.mySubmit)return;
        if (!ok) { root.innerHTML = '<div class="card"><h2>Paper load नहीं हुआ</h2><p>Network जाँचकर page refresh करो — वही Battle resume होगा।</p></div>'; return; }
        beginPlay(S.startAt, true);
      });
      startTick();
      return;
    }
    if (Date.now() < S.startAt) { showCountdown(); startTick(); return; }
    renderQuestion();
    startTick();
    broadcast('progress', progressPayload());
    presenceTrack(true);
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
        if (el) {
          el.textContent = '⏰ ' + fmtUsed(left);
          el.className = 'bt-pill' + (left <= 60 ? ' danger' : '');
        }
        if (left <= 0 && !S.mySubmit) finish(true);
      } else if (S.phase === 'waiting') {
        if (allSubmitted()) { showResult(false); return; }
        var deadline = S.startAt + totalSec() * 1000 + 120000;
        if (Date.now() > deadline &&
            (!S.server || Date.now() - (S.serverLastOkAt || 0) > 180000))
          showResult(true);
        else {
          var w = document.getElementById('bt-wait-list');
          if (w) w.innerHTML = playersHtml('👥 खिलाड़ी सूची — कौन submit, कौन बाकी');
        }
      }
    }, 300);
  }
  function updateHud() {
    var list = document.getElementById('bt-players');
    if (list) list.innerHTML = playersHtml('👥 खिलाड़ी सूची — live');
    var sc = document.getElementById('bt-score');
    if (sc && S.mode === 'live') sc.textContent = '⭐ अंक ' + scoreText(myLive().score);
    var mine = document.getElementById('bt-mine');
    if (mine) mine.textContent = '✍️ तुम: ' + answeredCount() + '/' + S.n;
  }
  var LETTER_COLORS = ['#2563eb', '#7b2ff7', '#ff8a00', '#0ea5a4'];
  function renderQuestion(popScore) {
    if (!S.qs || !S.qs.length) return;
    var idx = Math.min(S.idx || 0, S.qs.length - 1); S.idx = idx;
    var q = S.qs[idx], d = window.displayQ ? window.displayQ(q) : q;
    var left = Math.max(0, Math.round((S.startAt + totalSec() * 1000 - Date.now()) / 1000));
    var mine = S.answers[idx];
    var live = S.mode === 'live';
    var lv = myLive();
    var feedback = '';
    if (live && mine >= 0) {
      var ok = mine === q.answer;
      feedback = '<div class="bt-feed ' + (ok ? 'ok' : 'no') + '">' +
        (ok ? '🎉 <b>सही जवाब! +1 अंक</b>' + (lv.run > 1 ? ' · 🔥 लगातार ' + lv.run + ' सही!' : '')
            : '😬 <b>गलत जवाब! −0.33 अंक</b> · सही जवाब हरे रंग में दिख रहा है') +
        '<br>⭐ तुम्हारे अंक अब: <b>' + scoreText(lv.score) + '</b></div>' +
        '<div class="bt-theory"><b>📚 समझो — यही theory काम आएगी:</b><p style="margin:6px 0">' +
        esc(window.cleanExplanation ? window.cleanExplanation(q.explanation || '') : (q.explanation || '')) + '</p>' +
        '<p style="color:var(--muted);margin:0">' + esc(q.pyqPaper || q.paper || '') + '</p></div>';
    }
    root.innerHTML =
      '<div class="bt-top"><b>⚔️ ' + esc(S.myName) + '</b> · ' + modeLabel() + ' · code ' + esc(S.code) +
      ' · ' + esc((AREAS[S.area] || {}).label || '') + (S.topic ? ' · ' + esc(S.topic) : '') +
      '<div class="bt-pills"><span class="bt-pill' + (left <= 60 ? ' danger' : '') + '" id="bt-time">⏰ ' + fmtUsed(left) + '</span>' +
      '<span class="bt-pill">प्रश्न ' + (idx + 1) + '/' + S.qs.length + '</span>' +
      (live ? '<span class="bt-pill' + (popScore ? ' bt-pop' : '') + '" id="bt-score">⭐ अंक ' + scoreText(lv.score) + '</span>' +
        '<span class="bt-pill">✅ ' + lv.correct + ' · ❌ ' + lv.wrong + '</span>'
        : '<span class="bt-pill">🤫 अंक आखिर में</span>') +
      '<span class="bt-pill" id="bt-mine">✍️ तुम: ' + answeredCount() + '/' + S.n + '</span></div></div>' +
      '<div class="card"><h2 style="font-size:19.5px;line-height:1.55;margin-top:4px">' + esc(d.q) + '</h2>' +
      d.options.map(function (o, i) {
        var cls = 'bt-opt', mark = '';
        if (live && mine >= 0) {
          if (i === q.answer) { cls += ' right'; mark = ' <b>✓ सही जवाब</b>'; }
          else if (i === mine) { cls += ' wrong'; mark = ' <b>✗ तुम्हारा गलत जवाब</b>'; }
        } else if (mine === i) cls += ' sel';
        return '<button class="' + cls + '" type="button" data-opt="' + i + '"' +
          (live && mine >= 0 ? ' disabled' : '') + '>' +
          '<span class="bt-letter" style="background:' + LETTER_COLORS[i] + '">' + 'ABCD'[i] + '</span>' +
          esc(o) + mark + '</button>';
      }).join('') +
      feedback +
      '<p><button class="btn ghost" type="button" id="bt-prev"' + (idx === 0 ? ' disabled' : '') + '>← पिछला</button> ' +
      (idx < S.qs.length - 1 ? '<button class="btn" type="button" id="bt-next">अगला प्रश्न →</button> ' : '') +
      '<button class="btn saffron" type="button" id="bt-submit">🏁 Submit करो</button></p>' +
      '<p>' + S.qs.map(function (qq, i) {
        var cls = 'bt-pal' + (i === idx ? ' cur' : '');
        if (S.answers[i] >= 0) cls += live ? (S.answers[i] === qq.answer ? ' right' : ' wrong') : ' done';
        return '<button class="' + cls + '" type="button" data-jump="' + i + '">' + (i + 1) + '</button>';
      }).join('') + '</p>' +
      '<div id="bt-players">' + playersHtml('👥 खिलाड़ी सूची — live') + '</div></div>';
    root.querySelectorAll('[data-opt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!S || S.mySubmit || S.finished || Date.now() > S.startAt + totalSec()*1000) return;
        if (live && S.answers[idx] >= 0) return; /* live me jawab pakka, badal nahi sakte */
        S.answers[idx] = +btn.getAttribute('data-opt');
        myLive();
        if (S.server) serverSyncAnswers();
        if (!live && idx < S.qs.length - 1) S.idx = idx + 1;
        saveSession();
        broadcast('progress', progressPayload());
        presenceTrack(true);
        renderQuestion(live);
      });
    });
    root.querySelectorAll('[data-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () { S.idx = +btn.getAttribute('data-jump'); saveSession(); renderQuestion(); });
    });
    var prev = document.getElementById('bt-prev'), next = document.getElementById('bt-next'), sub = document.getElementById('bt-submit');
    if (prev) prev.addEventListener('click', function () { S.idx = idx - 1; saveSession(); renderQuestion(); });
    if (next) next.addEventListener('click', function () { S.idx = idx + 1; saveSession(); renderQuestion(); });
    if (sub) sub.addEventListener('click', function () { if(sub.disabled||S.mySubmit)return; sub.disabled=true;
      var leftQ = S.n - answeredCount();
      if (leftQ <= 0) { finish(false); return; }
      window.PYQDialog.confirm(leftQ + ' प्रश्न बचे हैं। सच में submit करोगे?', { yesLabel: 'हाँ, submit करो', noLabel: 'नहीं, और हल करूँगा' })
        .then(function (ok) {
          if (!ok) { sub.disabled = false; return; }
          if (!S.mySubmit) finish(false);
        });
    });
  }
  function finish(auto) {
    if (!S || S.mySubmit || !S.qs) return;
    var used = Math.min(totalSec(), Math.max(0, Math.round((Date.now() - S.startAt) / 1000)));
    var lv = myLive();
    /* Server-mode me ye sirf asthayi (provisional) hai taaki screen
       waiting dikhaye; asal correct/wrong/score/used server dega aur
       final par yahi badal jayega. Suspense me score dikhta bhi nahi. */
    S.mySubmit = { correct: lv.correct, wrong: lv.wrong, score: lv.score, used: used, auto: !!auto };
    markSeen(S.ids);
    S.phase = 'waiting';
    if (S.server) S.submitPending = true;
    saveSession();
    broadcast('submit', { submit: S.server ? null : S.mySubmit });
    presenceTrack(true);
    if (S.server) {
      showWaiting(); startTick();
      serverSubmitNow().then(function (d) {
        if (d && d.ok && d.state) applyServerState(d.state);
      }).catch(function () { /* poll dobara try karega */ });
      return;
    }
    if (allSubmitted()) showResult(false);
    else { showWaiting(); startTick(); }
  }
  function showWaiting(soft) {
    if (!S) return;
    S.phase = 'waiting';
    var suspense = S.mode === 'suspense';
    root.innerHTML = '<div class="bt-hero"><div style="font-size:40px">' + (suspense ? '🤫' : '🏁') + '</div>' +
      '<h2>तुमने submit कर दिया ✓</h2><p>' +
      (suspense ? 'Suspense बना हुआ है — सबके submit के बाद ही result खुलेगा। दिल थामो! 😬'
        : 'तुम्हारे अंक: <b>⭐ ' + scoreText(S.mySubmit.score) + '</b> · बाकी खिलाड़ियों का इंतज़ार…') +
      '</p></div><div class="card"><div id="bt-wait-list">' +
      playersHtml('👥 खिलाड़ी सूची — कौन submit, कौन बाकी') + '</div>' +
      '<p>सबके submit करते ही result यहीं खुलेगा — अंक, accuracy और speed का पूरा मुक़ाबला। Page खुला रखो।</p>' +
      '<p style="color:var(--muted)">नियम: समय पूरा होने के 2 minute बाद तक जो submit न करे, उसका result वहीं तक का माना जाएगा।</p></div>';
    if (!soft) window.scrollTo(0, 0);
  }

  /* ================= Result + Rematch ================= */
  function explanations() {
    if (!S.qs) return '';
    return '<div class="card"><h2>📚 हर प्रश्न की व्याख्या — गलती से सीखो</h2>' + S.qs.map(function (q, i) {
      var d = window.displayQ ? window.displayQ(q) : q;
      var mine = S.answers[i], ok = mine === q.answer;
      return '<div class="bt-exp ' + (ok ? 'ok' : mine < 0 ? 'skip' : 'no') + '">' +
        '<p style="margin:2px 0"><b>' + (i + 1) + '. ' + (ok ? '✅ सही (+1)' : mine < 0 ? '⏭️ छोड़ा (0)' : '❌ गलत (−0.33)') + '</b> ' + esc(d.q) + '</p>' +
        '<p style="margin:4px 0">सही जवाब: <b style="color:#067647">' + 'ABCD'[q.answer] + '. ' + esc(d.options[q.answer]) + ' ✓</b>' +
        (mine >= 0 && !ok ? '<br>तुम्हारा जवाब: <b style="color:#b42318">' + 'ABCD'[mine] + '. ' + esc(d.options[mine]) + ' ✗</b>' : '') + '</p>' +
        '<div class="bt-theory" style="margin:8px 0"><b>📚 Theory:</b><p style="margin:4px 0">' +
        esc(window.cleanExplanation ? window.cleanExplanation(q.explanation || '') : (q.explanation || '')) + '</p></div>' +
        '<p style="color:var(--muted);margin:0">' + esc(q.pyqPaper || q.paper || '') + '</p></div>';
    }).join('') + '</div>';
  }
  function showResult(walkover, keepScroll) {
    if (!S || !S.mySubmit) return;
    if (S.server && !S.serverFinal &&
        Date.now() - (S.serverLastOkAt || 0) <= 180000) {
      serverPollNow(); return; /* final server se aayega */
    }
    if (S.finished && S.phase==='result' && !keepScroll) return;
    S.finished = true; S.phase = 'result';
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
    var list = playerList();
    var mine = list.filter(function (p) { return p.me; })[0];
    var others = list.filter(function (p) { return !p.me; });
    var bestOther = others.length ? Math.max.apply(null, others.map(function (p) { return p.score; })) : -999;
    var top = list[0];
    var tieTop = list.filter(function (p) { return p.score === top.score; }).length > 1;
    var verdict;
    if (mine.score > bestOther) verdict = '🏆 तुम जीत गए!';
    else if (mine.score < bestOther) verdict = '🏆 ' + esc(top.name) + ' जीत गया';
    else verdict = '🤝 मुक़ाबला बराबर रहा';
    /* v410 shared-rank: ank + tiebreak (galat ginati, samay) teeno barabar
       hon to ek hi rank/medal (1,1,3). Sirf ank barabar par tiebreak alag
       ho to rank alag — sort wala hi kram. */
    function rankOf(p) {
      var used = function (x) { return (x.submit && x.submit.used != null) ? x.submit.used : null; };
      return 1 + list.filter(function (x) {
        if (Math.round(x.score * 100) !== Math.round(p.score * 100)) return Math.round(x.score * 100) > Math.round(p.score * 100);
        if (x.wrong !== p.wrong) return x.wrong < p.wrong;
        var xu = used(x), pu = used(p);
        if (xu == null && pu == null) return false;
        if (xu == null) return false;
        if (pu == null) return true;
        return xu < pu;
      }).length;
    }
    applyResult(S.code, mine.score, bestOther);
    saveHistory({ code: S.code, at: Date.now(), mode: S.mode, n: S.n,
      result: mine.score > bestOther ? 'win' : mine.score < bestOther ? 'loss' : 'draw',
      myScore: mine.score, myAcc: accText(mine.correct, mine.wrong),
      rank: rankOf(mine), total: list.length,
      opponents: others.map(function (p) { return { name: p.name, score: p.score, acc: accText(p.correct, p.wrong) }; }) });
    saveSession();
    var medals = ['🥇', '🥈', '🥉'];
    var rankHtml = list.map(function (p, i) {
      var rk = rankOf(p);
      return '<div class="bt-prow' + (p.me ? ' me' : '') + (rk === 1 ? ' first' : '') + '">' +
        '<span class="bt-rank">' + (medals[rk - 1] || rk) + '</span>' +
        '<span class="bt-ava" style="background:' + avaColor(p.name) + '">' + esc(String(p.name || '?').slice(0, 1)) + '</span>' +
        '<span style="flex:1;min-width:0"><b>' + esc(p.name) + '</b>' + (p.role === 'host' ? ' 🏠 Host' : '') + (p.me ? ' (तुम)' : '') +
        '<br><small>⭐ <b>' + scoreText(p.score) + ' अंक</b> · ✅ सही ' + p.correct + ' · ❌ गलत ' + p.wrong +
        ' · Accuracy ' + accText(p.correct, p.wrong) +
        ' · ⏱️ speed ' + (p.submit ? fmtUsed(p.submit.used) : 'submit नहीं किया') + '</small></span>' +
        statusChip(p) + '</div>';
    }).join('');
    var shareText = '⚔️ PYQ Ghar Battle का result आ गया! 🏆\n' + list.map(function (p, i) {
      var rk = rankOf(p);
      return (medals[rk - 1] || rk + '.') + ' ' + p.name + ' — ' + scoreText(p.score) + ' अंक (Accuracy ' + accText(p.correct, p.wrong) + ')';
    }).join('\n') + '\n🔥 अगला मुक़ाबला तुमसे! 2 से 10 दोस्त, असली PYQ प्रश्न, बिल्कुल FREE — हिम्मत है तो आ जाओ! 😎';
    var rematchHtml;
    if (S.role === 'host') {
      rematchHtml = '<button class="bt-bigbtn bt-start" type="button" id="bt-rematch">🔁 Rematch — वही दोस्त, नया paper</button>' +
        '<p>दबाते ही नई lobby बनेगी और दोस्तों को यहीं Rematch का button दिखेगा।</p>';
    } else if (S.rematchCode) {
      rematchHtml = '<button class="bt-bigbtn bt-start" type="button" id="bt-rematch-join">🔁 Rematch lobby में जाओ (code ' + esc(S.rematchCode) + ')</button>';
    } else {
      rematchHtml = '<p>🔁 Host Rematch बनाएगा तो यहीं button आ जाएगा — page खुला रखो।</p>';
    }
    root.innerHTML = '<div class="bt-hero"><div style="font-size:28px">🎉🏆🎉</div><h2>' + verdict + '</h2>' +
      '<p>' + modeLabel() + ' · ' + S.n + ' प्रश्न' + (tieTop ? ' · ऊपर बराबरी रही' : '') + '</p></div>' +
      '<div class="card"><h2>👥 Final ranking — पूरा मुक़ाबला</h2>' + rankHtml +
      '<p>' + recordLine() + '<br>' + guestLine() + '</p>' + rematchHtml +
      '<p><a class="bt-bigbtn bt-wa" style="display:block;text-align:center;text-decoration:none" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' +
      encodeURIComponent(shareText + '\n🎮 Battle खेलो: https://pyqghar.com/battle.html\n📲 Telegram: t.me/Pyqghar') + '">💬 WhatsApp पर result भेजकर चुनौती दो</a></p><p>' +
      '<button class="btn saffron" type="button" id="bt-again">🎮 नया Battle (नए दोस्त)</button></p>' +
      '<p style="color:var(--muted)">© Vishal Vaishnav • PYQ Ghar • pyqghar.com • Telegram t.me/Pyqghar</p></div>' +
      '<div class="card">' + historyHtml(5) + '</div>' + explanations();
    var rm = document.getElementById('bt-rematch');
    if (rm) rm.addEventListener('click', function () {
      if (rm.disabled) return;
      if (guestGate()) return;
      rm.disabled = true; rm.textContent = 'Rematch बन रहा है…';
      var picked = pick(S.area, S.topic, S.n);
      if (picked.ids.length < S.n) { window.PYQDialog.alert('इस topic में नए प्रश्न नहीं बचे, नया Battle बनाओ।'); rm.disabled = false; rm.textContent = '🔁 Rematch — वही दोस्त, नया paper'; return; }
      var keep = { myName: S.myName, n: S.n, mode: S.mode, maxPlayers: S.maxPlayers, area: S.area, topic: S.topic };
      var _oldCode = S.code;
      serverCreate(keep.myName, keep.mode, keep.area, keep.topic, picked.ids)
        .then(function (srv) {
          if (!S || S.code !== _oldCode || S.phase !== 'result') return;
          if (!srv && SERVER_REQUIRED) {
            rm.disabled = false;
            rm.textContent = '🔁 Rematch — वही दोस्त, नया paper';
            window.PYQDialog.alert('Battle server se jud nahi paya. Phir try karo.');
            return;
          }
          var newCode = srv ? srv.code : code6();
          broadcast('rematch', { newCode: newCode });
          setTimeout(function () {
            if (!S || S.code !== _oldCode || S.phase !== 'result') return;
            disconnect();
            startSession({
              code: newCode, role: 'host', myName: keep.myName, hostName: keep.myName, n: keep.n,
              mode: keep.mode, maxPlayers: keep.maxPlayers, area: keep.area, topic: keep.topic,
              ids: picked.ids, answers: picked.ids.map(function () { return -1; }), idx: 0,
              readyMe: false, started: false, startAt: 0, players: {}, playerIds: [],
              mySubmit: null, phase: 'lobby', createdAt: Date.now(),
              guestCounted: false, finished: false, rematchCode: '',
              server: !!srv, playerId: srv ? srv.player_id : null,
              playerToken: srv ? srv.player_token : null,
              serverPlayers: srv && srv.state ? srv.state.players : [],
              serverStatus: srv ? 'lobby' : null, ackedAnswers: {}
            });
          }, 600);
        });
    });
    var rj = document.getElementById('bt-rematch-join');
    if (rj) rj.addEventListener('click', function () {
      if (rj.disabled) return;
      if (guestGate()) return;
      rj.disabled = true;
      var c = S.rematchCode, guest = S.myName;
      disconnect();
      joinSession(c, guest);
    });
    document.getElementById('bt-again').addEventListener('click', function () {
      disconnect(); S = null; saveSession(); location.hash = ''; showHome('');
    });
    if (!keepScroll) window.scrollTo(0, 0);
  }

  /* ================= Purana link (v272) ================= */
  function showOldResult(p) {
    var hs = parseFloat(p.hs || '0'), gs = parseFloat(p.gs || '0');
    applyResult(p.result, hs, gs);
    var verdict = hs > gs ? '🏆 तुम जीत गए!' : hs < gs ? '🏆 ' + esc(p.guest || 'दोस्त') + ' जीत गया' : '🤝 मुक़ाबला बराबर रहा';
    root.innerHTML = '<div class="card"><h2>' + verdict + '</h2>' +
      '<p>' + esc(p.host || 'तुम') + ': <b>' + scoreText(hs) + ' अंक</b> · ' + esc(p.guest || 'दोस्त') + ': <b>' + scoreText(gs) + ' अंक</b></p>' +
      '<p>' + recordLine() + '</p><p><a class="btn saffron" href="battle.html">🎮 नया live Battle खेलो</a></p></div>';
  }

  var p = params();
  if (p.result) showOldResult(p);
  else if (p.join && p.q && p.hs) showHome('');
  else showHome(p.join ? String(p.join).trim().toUpperCase() : '');
  window.addEventListener('hashchange',function(){ if(!S||S.finished) location.reload(); });
})();
