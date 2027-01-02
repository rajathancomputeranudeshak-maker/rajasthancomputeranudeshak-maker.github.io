/* Personal Report Phase-1 (Vishal aadesh 25 Dec 2026)
   Subah 10 baje ke baad: aaj ke 3 mission. Raat 11 baje ke baad: poora hisaab.
   Report sirf student ke apne data se (attempts/galti/roz20) automatic banti hai —
   tick/time/form kabhi nahi. Jo data nahi, wahan saaf "data nahi hai".
   STOP dabate hi band (ssca_personal_report_v1), START se dobara chalu.
   User data kabhi nahi mit-ta; ye file sirf padhti hai, ek chhoti pasand-key likhti hai. */
(function () {
  'use strict';
  var PREF_KEY = 'ssca_personal_report_v1';
  var BOT_URL = 'https://t.me/RAJASTHANPYQREPORTBOT?start=website';

  function read(k, d) {
    try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }
    catch (e) { return d; }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  /* Asia/Kolkata ke hisaab se aaj ki taarikh + ghanta, device timezone kuch bhi ho */
  function istNow(now) {
    var parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', hourCycle: 'h23'
    }).formatToParts(now || new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    return { date: o.year + '-' + o.month + '-' + o.day, hour: parseInt(o.hour, 10) % 24 };
  }
  function shiftDate(dateStr, days) {
    var d = new Date(dateStr + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }
  function attemptDate(a) {
    if (!a || !a.at) return null;
    return istNow(new Date(a.at)).date;
  }
  function isMock(a) {
    return /mock/i.test(String(a.testId || '') + ' ' + String(a.title || ''));
  }

  function collect(now) {
    var ist = istNow(now);
    /* Raat 11 ke baad aaj ka hisaab; subah 10 se pehle kal raat ka hisaab;
       10:00–22:59 subah wali mission report. */
    var mode, reportDate;
    if (ist.hour >= 23) { mode = 'night'; reportDate = ist.date; }
    else if (ist.hour < 10) { mode = 'night'; reportDate = shiftDate(ist.date, -1); }
    else { mode = 'morning'; reportDate = ist.date; }

    var attempts = read('ssca_attempts_v1', []);
    if (!Array.isArray(attempts)) attempts = [];
    var dayAttempts = attempts.filter(function (a) { return attemptDate(a) === reportDate; });
    var prevAttempts = attempts.filter(function (a) {
      return attemptDate(a) === shiftDate(reportDate, -1);
    });

    var sum = { tests: dayAttempts.length, correct: 0, wrong: 0, skipped: 0, e: 0,
                score: 0, maxScore: 0, mocks: 0 };
    dayAttempts.forEach(function (a) {
      sum.correct += a.correct || 0; sum.wrong += a.wrong || 0;
      sum.skipped += a.skipped || 0; sum.e += a.eMarked || 0;
      sum.score += a.score || 0; sum.maxScore += a.maxScore || 0;
      if (isMock(a)) sum.mocks++;
    });
    sum.score = Math.round(sum.score * 100) / 100;

    /* Khula backlog: galti khata (band nahi) + wrong notebook, ek hi ginati (union) */
    var galti = read('ssca_galti_v1', {});
    var openIds = {};
    if (galti && typeof galti === 'object') {
      Object.keys(galti).forEach(function (id) {
        if (galti[id] && !galti[id].closed) openIds[id] = 1;
      });
    }
    var queueIds = read('ssca_revision_v1', {}); if (queueIds && typeof queueIds==='object') Object.keys(queueIds).forEach(function(id){ if(queueIds[id]) openIds[id]=1; }); var wrongIds = read('ssca_wrong_v1', []);
    if (Array.isArray(wrongIds)) wrongIds.forEach(function (id) { openIds[id] = 1; });
    var backlog = Object.keys(openIds).length;

    var roz = read('ssca_roz20_v1', {});
    var rozToday = 0;
    if (roz && typeof roz === 'object') {
      Object.keys(roz).forEach(function (id) { if (roz[id] === ist.date) rozToday++; });
    }

    /* Kamzor vishay: pichhle 30 din ke attempt bySubject se, kam se kam 5 prashn */
    var cutoff = shiftDate(ist.date, -30);
    var bySub = {};
    attempts.forEach(function (a) {
      var d = attemptDate(a);
      if (!d || d < cutoff || !a.bySubject) return;
      Object.keys(a.bySubject).forEach(function (s) {
        var t = bySub[s] || (bySub[s] = { total: 0, correct: 0, wrong: 0 });
        t.total += a.bySubject[s].total || 0;
        t.correct += a.bySubject[s].correct || 0;
        t.wrong += a.bySubject[s].wrong || 0;
      });
    });
    var weak = null;
    Object.keys(bySub).forEach(function (s) {
      var t = bySub[s];
      if (t.total < 5) return;
      var pct = Math.round((t.correct / t.total) * 100);
      if (!weak || pct < weak.pct) weak = { subject: s, pct: pct, total: t.total, correct: t.correct };
    });

    var exam = read('ssca_my_exam_v1', null);
    var profile = read('ssca_profile_v1', null);
    if ((!exam || typeof exam !== 'string') && profile && profile.exam) exam = profile.exam;
    var examLabel = null;
    if (exam && window.VACANCIES && window.VACANCIES[exam]) {
      examLabel = window.VACANCIES[exam].name || window.VACANCIES[exam].title || exam;
    }
    var session = read('ssca_auth_session_v1', null);
    var loggedIn = !!(session && session.user && session.user.id);
    var name = (profile && profile.name) ? String(profile.name).split(' ')[0] : null;

    return { mode: mode, date: reportDate, today: ist.date, hour: ist.hour,
             sum: sum, prevTests: prevAttempts.length, backlog: backlog,
             rozToday: rozToday, weak: weak, examLabel: examLabel,
             loggedIn: loggedIn, name: name, hasData: attempts.length > 0 || backlog > 0 };
  }

  function weakLabel(w) {
    if (!w) return null;
    var label = (window.subjectLabel ? window.subjectLabel(w.subject) : w.subject);
    return label + ' (' + w.correct + '/' + w.total + ' सही, ' + w.pct + '%)';
  }

  function missions(r, when) {
    var m = [];
    m.push(r.backlog > 0
      ? 'बची गलती: ' + r.backlog + ' खुली गलती — पहले इनका दोहराव'
      : 'बची गलती: खुली गलती 0 — गलती खाता साफ़ है');
    m.push(when === 'today' && r.sum.mocks > 0
      ? 'mock: आज का mock हो गया (' + r.sum.mocks + ') — परिणाम की गलतियाँ देखो'
      : 'mock: ' + (when === 'today' ? 'आज' : 'कल') + ' 1 पूरा mock' +
        (r.examLabel ? ' (' + r.examLabel + ')' : '') + ', समय पर');
    m.push(r.weak
      ? 'कमज़ोर विषय: ' + weakLabel(r.weak) + ' — रोज़ 20 इसी से शुरू करो'
      : 'रोज़ 20: आज के 20 प्रश्न (कमज़ोर विषय के आँकड़े अभी नहीं हैं)');
    return m;
  }

  function idea(r) {
    var s = r.sum;
    if (!s.tests) return 'आज test के आँकड़े नहीं हैं — कल पहला कदम: रोज़ 20 से शुरुआत, फिर 1 mock।';
    if (s.e > s.correct && s.e >= 5) return 'E (छोड़ा) ज़्यादा है (' + s.e + ') — पहले आसान प्रश्न पक्के करो, E सिर्फ़ सच में न आने पर।';
    if (s.wrong > s.correct) return 'गलत (' + s.wrong + ') सही (' + s.correct + ') से ज़्यादा — गति से पहले सही करना, तुक्का कम करो।';
    if (r.weak) return 'सबसे ज़्यादा अंक ' + weakLabel(r.weak) + ' सुधारने से बढ़ेंगे — कल का पहला घंटा इसी को दो।';
    return 'आज का काम दर्ज है — कल वही समय, वही क्रम: बची गलती, mock, रोज़ 20।';
  }

  /* Telegram report (Phase-2): bina login seedha bot (aam mission);
     login par 6-ankon ka code banta hai, code bot ko bhejne se report
     student ke apne data se banti hai. Token yahan kabhi nahi aata. */
  function telegramHtml(r) {
    var sub = '<br><small>सुबह 10 बजे mission • रात 11 बजे हिसाब • बंद करने के लिए बॉट में STOP लिखो।</small>';
    if (!r.loggedIn) {
      return '<p style="margin:10px 0 0"><a class="btn" href="' + BOT_URL +
        '" target="_blank" rel="noopener">Telegram पर रोज़ की report पाओ</a>' + sub +
        '<br><small>बिना login आम mission मिलेंगे — free login करके कोड जोड़ोगे तो report आपके अपने आँकड़ों से बनेगी।</small></p>';
    }
    return '<p style="margin:10px 0 0"><button type="button" class="btn" id="pr-telegram">' +
      'Telegram पर रोज़ की report पाओ</button> <span id="pr-telegram-code"></span>' + sub + '</p>';
  }
  function authConfig(cb) {
    if (window.AUTH_CONFIG && window.AUTH_CONFIG.url && window.AUTH_CONFIG.anonKey) {
      cb(window.AUTH_CONFIG); return;
    }
    var s = document.createElement('script');
    s.src = 'data/auth-config.js?' + (window.SITE_VER || 'v192');
    s.onload = function () { cb(window.AUTH_CONFIG || null); };
    s.onerror = function () { cb(null); };
    document.head.appendChild(s);
  }
  function bindTelegram() {
    var b = document.getElementById('pr-telegram');
    if (!b) return;
    b.onclick = function () {
      var out = document.getElementById('pr-telegram-code');
      var session = read('ssca_auth_session_v1', null);
      if (!session || !session.access_token) {
        if (out) out.textContent = 'पहले free login करो, फिर कोड बनेगा।';
        return;
      }
      b.disabled = true;
      if (out) out.textContent = 'कोड बन रहा है…';
      authConfig(function (cfg) {
        if (!cfg) {
          b.disabled = false;
          if (out) out.textContent = 'कोड नहीं बन पाया — इंटरनेट जाँचकर दोबारा कोशिश करो। पढ़ाई पर कोई असर नहीं।';
          return;
        }
        /* Purana access_token (1 ghante me expire) error deta tha —
           pehle refresh karo, phir code banao. */
        var fresh = Promise.resolve(session);
        if (session.refresh_token && session.expires_at &&
            session.expires_at - Math.floor(Date.now() / 1000) < 300) {
          fresh = fetch(String(cfg.url).replace(/\/+$/, '') + '/auth/v1/token?grant_type=refresh_token', {
            method: 'POST',
            headers: { apikey: cfg.anonKey, 'content-type': 'application/json' },
            body: JSON.stringify({ refresh_token: session.refresh_token })
          }).then(function (r) { return r.ok ? r.json() : session; })
            .then(function (d) {
              if (d && d.access_token) {
                d.expires_at = d.expires_at || (Math.floor(Date.now() / 1000) + (d.expires_in || 3600));
                try { localStorage.setItem('ssca_auth_session_v1', JSON.stringify(d)); } catch (e) {}
                return d;
              }
              return session;
            }).catch(function () { return session; });
        }
        fresh.then(function (s2) { session = s2;
        fetch(String(cfg.url).replace(/\/+$/, '') + '/rest/v1/rpc/create_telegram_link_code', {
          method: 'POST',
          headers: {
            apikey: cfg.anonKey,
            authorization: 'Bearer ' + session.access_token,
            'content-type': 'application/json'
          },
          body: '{}'
        }).then(function (res) {
          if (!res.ok) throw new Error('rpc ' + res.status);
          return res.json();
        }).then(function (code) {
          b.disabled = false;
          if (typeof code !== 'string' || !/^\d{6}$/.test(code)) throw new Error('code nahi bana');
          if (out) out.innerHTML = 'कोड: <b>' + esc(code) + '</b> (10 मिनट) — ' +
            '<a href="' + BOT_URL + '" target="_blank" rel="noopener">बॉट खोलो</a> और यह कोड भेज दो।';
        }).catch(function () {
          b.disabled = false;
          if (out) out.textContent = 'कोड नहीं बन पाया — login/इंटरनेट जाँचकर दोबारा कोशिश करो। पढ़ाई पर कोई असर नहीं।';
        });
        });
      });
    };
  }

  function render() {
    var host = document.getElementById('personal-report');
    if (!host) return;
    var pref = read(PREF_KEY, {});
    if (pref && pref.off) {
      host.innerHTML = '<div class="panel" style="margin-bottom:14px">' +
        '<b>मेरी रोज़ की report</b> — बंद है (STOP)। ' +
        '<button type="button" class="btn ghost" id="pr-start">START — फिर चालू करो</button></div>';
      var b = document.getElementById('pr-start');
      if (b) b.onclick = function () {
        try { localStorage.setItem(PREF_KEY, JSON.stringify({ off: false })); } catch (e) {}
        render();
      };
      return;
    }
    var r = collect();
    var head, lines = [];
    if (r.mode === 'morning') {
      head = 'सुबह की report — आज के 3 mission' + (r.name ? ', ' + esc(r.name) : '');
      missions(r, 'today').forEach(function (x, i) { lines.push((i + 1) + '. ' + esc(x)); });
      lines.push('खुली बची गलती: <b>' + r.backlog + '</b> • रोज़ 20 आज: <b>' +
        Math.min(r.rozToday, 20) + '/20</b>');
      if (!r.hasData) lines.push('आपके पढ़ाई के आँकड़े अभी नहीं हैं — पहला test देते ही report आपकी अपनी बन जाएगी।' +
        (r.examLabel ? ' भर्ती: ' + esc(r.examLabel) + '।' : ' पहले अपनी भर्ती चुनो।'));
      else if (r.prevTests === 0) lines.push('सच: कल कोई test नहीं हुआ — आज mock वाला mission छूटना नहीं चाहिए।');
    } else {
      head = 'रात का हिसाब — ' + esc(r.date) + (r.name ? ', ' + esc(r.name) : '');
      if (!r.sum.tests) {
        lines.push('आज test के <b>आँकड़े नहीं हैं</b> — कोई प्रयास दर्ज नहीं। झूठी तसल्ली नहीं: कल का पहला mission रोज़ 20 + 1 mock है।');
      } else {
        lines.push('test: <b>' + r.sum.tests + '</b> (mock ' + r.sum.mocks + ') • सही <b>' + r.sum.correct +
          '</b> • गलत <b>' + r.sum.wrong + '</b> • छोड़े <b>' + r.sum.skipped + '</b> (E ' + r.sum.e + ')');
        lines.push('अंक: <b>' + r.sum.score + '/' + r.sum.maxScore + '</b>');
      }
      lines.push('बची गलती: <b>' + r.backlog + '</b> खुली गलती • रोज़ 20 आज: <b>' +
        Math.min(r.rozToday, 20) + '/20</b>');
      lines.push(r.weak ? 'कमज़ोर विषय: <b>' + esc(weakLabel(r.weak)) + '</b>'
                        : 'कमज़ोर विषय: आँकड़े नहीं हैं (कम से कम 5 प्रश्न के विषय-आँकड़े चाहिए)।');
      lines.push('<b>कल के 3 mission:</b>');
      missions(r, 'tomorrow').forEach(function (x, i) { lines.push((i + 1) + '. ' + esc(x)); });
      lines.push('आज का सुझाव: ' + esc(idea(r)));
    }
    if (!r.loggedIn) {
      lines.push('<small>बिना login report सिर्फ़ इसी phone के आँकड़ों से है — free login से प्रगति account में सुरक्षित होगी। सब FREE — आधे test बिना login, बाकी free login से।</small>');
    }
    host.innerHTML = '<div class="panel" style="margin-bottom:14px">' +
      '<h3 style="margin-bottom:8px">' + head + '</h3>' +
      lines.map(function (l) { return '<p style="margin:4px 0">' + l + '</p>'; }).join('') +
      telegramHtml(r) +
      '<p style="margin:8px 0 0"><button type="button" class="btn ghost" id="pr-stop">STOP — report बंद करो</button></p></div>';
    bindTelegram();
    var s = document.getElementById('pr-stop');
    if (s) s.onclick = function () {
      try { localStorage.setItem(PREF_KEY, JSON.stringify({ off: true })); } catch (e) {}
      render();
    };
  }

  window.PersonalReport = { collect: collect, render: render, _istNow: istNow };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
