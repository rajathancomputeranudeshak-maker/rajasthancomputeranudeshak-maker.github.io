/* Profile page (R1 reorganize, 2026-12-26): naam/bharti, pragati,
   streak, test history, settings, Telegram report, madad/legal, logout —
   sab ek jagah, section-wise. Data wahi purani keys se; kuch mitta nahi. */
(function () {
  'use strict';
  var app = document.getElementById('profile-app');
  if (!app) return;
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var prof = read('ssca_profile_v1', {}) || {};
  var myExam = read('ssca_my_exam_v1', null) || prof.exam || '';
  var attempts = read('ssca_attempts_v1', []);
  if (!Array.isArray(attempts)) attempts = [];
  var wrong = read('ssca_wrong_v1', []);
  var wrongCount = (window.Coach && window.Coach.galtiState) ? window.Coach.galtiState().open : (Array.isArray(wrong) ? wrong.length : Object.keys(wrong || {}).length);
  var bookmarks = read('ssca_notes_bookmarks_v1', []);
  var bmCount = Array.isArray(bookmarks) ? bookmarks.length : Object.keys(bookmarks || {}).length;
  var avg = attempts.length ? Math.round(attempts.reduce(function (a, x) { return a + (x.percent || 0); }, 0) / attempts.length * 10) / 10 : 0;
  var best = attempts.length ? Math.max.apply(null, attempts.map(function (x) { return x.percent || 0; })) : 0;
  var streak = 0;
  try {
    if (window.Coach && window.Coach.streak) streak = window.Coach.streak(attempts, new Date());
  } catch (e) {}
  var vac = window.VACANCIES || {};
  var examLabel = (myExam && vac[myExam] && vac[myExam].label) || 'भर्ती अभी नहीं चुनी';
  var name = prof.name || '';
  var initial = (name.trim().charAt(0) || 'प').toUpperCase();
  var history = attempts.slice().reverse().slice(0, 10).map(function (a) {
    var d = a.at || a.date || a.ts || '';
    var ds = d ? new Date(d).toLocaleDateString('hi-IN', { day: 'numeric', month: 'short' }) : '';
    return '<li><span>' + esc(a.title || a.testId || 'test') + (ds ? ' <small>' + esc(ds) + '</small>' : '') +
      '</span><b>' + (a.percent != null ? Math.round(a.percent) + '%' : '') + '</b></li>';
  }).join('');
  var examOptions = '<option value="">— भर्ती चुनो —</option>' + Object.keys(vac).map(function (k) {
    return '<option value="' + esc(k) + '"' + (k === myExam ? ' selected' : '') + '>' + esc(vac[k].label || k) + '</option>';
  }).join('');
  function row(href, icon, label, note) {
    return '<a class="prof-row" href="' + href + '"><span>' + (icon ? icon + ' ' : '') + label +
      (note ? ' <small>' + note + '</small>' : '') + '</span><span aria-hidden="true">›</span></a>';
  }
  app.innerHTML =
    '<section class="panel prof-head">' +
      '<div class="prof-initial" aria-hidden="true">' + esc(initial) + '</div>' +
      '<div><h2 style="margin:0">' + esc(name || 'student') + '</h2>' +
      '<p class="sub" style="margin:2px 0">' + esc(examLabel) + (prof.district ? ' • ' + esc(prof.district) : '') + '</p>' +
      '<p class="sub" style="margin:2px 0" id="prof-login-state">Demo FREE • पूरी पढ़ाई free login से</p></div>' +
    '</section>' +

    '<section class="panel"><h2 class="sec" style="margin-top:0">मेरी प्रगति</h2>' +
      '<div class="prof-stats">' +
        '<div class="stat"><b>' + attempts.length + '</b><span>कुल प्रयास</span></div>' +
        '<div class="stat"><b>' + (attempts.length ? avg + '%' : '—') + '</b><span>औसत स्कोर</span></div>' +
        '<div class="stat"><b>' + (attempts.length ? best + '%' : '—') + '</b><span>सबसे अच्छा</span></div>' +
        '<div class="stat"><b>' + streak + ' दिन</b><span>लगातार दिन</span></div>' +
      '</div>' +
      row('progress.html', '', 'पूरी प्रगति', 'syllabus %, कमज़ोर विषय') +
      row('progress.html#notebook', '', 'मेरी गलती', wrongCount + ' प्रश्न खाते में') +
      row('revision.html', '', 'दोहराव', 'एक पृष्ठ + आज के प्रश्न') +
      row('notes.html', '', 'सहेजे notes', bmCount + ' सहेजे हुए') +
    '</section>' +

    '<section class="panel"><h2 class="sec" style="margin-top:0">मेरा बायोडाटा</h2>' +
      '<p class="sub" id="prof-biodata-state"></p>' +
      '<label for="prof-name">आपका नाम</label>' +
      '<input id="prof-name" type="text" autocomplete="name" maxlength="60" value="' + esc(name) + '" placeholder="जैसे: राहुल शर्मा" style="width:100%;min-height:52px;border:1px solid var(--line);border-radius:12px;padding:12px 14px;font:inherit;background:var(--bg);color:var(--text);margin:6px 0 12px">' +
      '<label for="prof-exam">मेरी भर्ती (बदलने पर पूरी पढ़ाई उसी भर्ती का होगा)</label>' +
      '<select id="prof-exam" style="width:100%;min-height:52px;border:1px solid var(--line);border-radius:12px;padding:12px 14px;font:inherit;background:var(--bg);color:var(--text);margin:6px 0 12px">' + examOptions + '</select>' +
      '<label for="prof-district">जिला</label>' +
      '<input id="prof-district" type="text" maxlength="60" value="' + esc(prof.district || '') + '" placeholder="जैसे: जयपुर" style="width:100%;min-height:52px;border:1px solid var(--line);border-radius:12px;padding:12px 14px;font:inherit;background:var(--bg);color:var(--text);margin:6px 0 12px">' +
      '<label for="prof-education">शिक्षा</label>' +
      '<select id="prof-education" style="width:100%;min-height:52px;border:1px solid var(--line);border-radius:12px;padding:12px 14px;font:inherit;background:var(--bg);color:var(--text);margin:6px 0 12px">' +
      '<option value="">— शिक्षा चुनो —</option>' +
      [['10vi','10वीं'],['12vi','12वीं'],['snatak','स्नातक'],['parasn','परास्नातक'],['anya','अन्य']].map(function (o) {
        return '<option value="' + o[0] + '"' + (prof.education === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
      }).join('') + '</select>' +
      '<label for="prof-mobile">मोबाइल नंबर (वैकल्पिक)</label>' +
      '<input id="prof-mobile" type="tel" inputmode="numeric" maxlength="10" value="' + esc(prof.mobile || '') + '" placeholder="10 अंकों का अपना नंबर" style="width:100%;min-height:52px;border:1px solid var(--line);border-radius:12px;padding:12px 14px;font:inherit;background:var(--bg);color:var(--text);margin:6px 0 12px">' +
      '<label for="prof-birthyear">जन्म वर्ष (वैकल्पिक)</label>' +
      '<input id="prof-birthyear" type="number" inputmode="numeric" value="' + esc(prof.birthYear || '') + '" placeholder="जैसे: 2005" style="width:100%;min-height:52px;border:1px solid var(--line);border-radius:12px;padding:12px 14px;font:inherit;background:var(--bg);color:var(--text);margin:6px 0 12px">' +
      '<p class="sub">बायोडाटा आपके login account से जुड़ा है। आधार नंबर हम कभी नहीं माँगेंगे।</p>' +
      '<button class="btn" id="prof-save" type="button">बायोडाटा सहेजो</button> <span id="prof-saved" class="sub"></span>' +
      row('vacancy.html' + (myExam ? '?exam=' + encodeURIComponent(myExam) : ''), '', 'मेरी भर्ती का page', 'syllabus • test • PYQ') +
      row('syllabus.html', '', 'सभी 23 भर्तियों का syllabus', '') +
    '</section>' +

    '<section class="panel"><h2 class="sec" style="margin-top:0">test इतिहास</h2>' +
      (history ? '<ul class="prof-history">' + history + '</ul>' : '<p class="sub">अभी कोई test नहीं दिया। पहला test दो — इतिहास यहीं दिखेगा।</p>') +
      row('tests.html', '', 'सभी test', '') +
      row('pyq.html', '', 'PYQ बैंक', 'असली पेपर') +
      row('coach.html', '', 'चयन कोच', 'रोज़ का mission') +
      row('meri-padhai.html', '', 'मेरी पढ़ाई', 'Hard Challenge समेत') +
      row('analysis.html', '', 'PYQ विश्लेषण', 'कौन-सा विषय बार-बार') +
    '</section>' +

    '<section class="panel"><h2 class="sec" style="margin-top:0">रोज़ की report</h2>' +
      '<p class="sub">सुबह 10 बजे mission, रात 11 बजे पूरा हिसाब — Telegram पर, बिल्कुल FREE। STOP लिखते ही बंद।</p>' +
      '<p><a class="btn telegram" href="https://t.me/RAJASTHANPYQREPORTBOT" target="_blank" rel="noopener noreferrer">Telegram पर रोज़ की report पाओ</a></p>' +
      row('index.html#personal-report', '', 'website पर आज की report', '') +
      row('https://t.me/Pyqghar', '', 'Telegram चैनल से जुड़ो', 'रोज़ की जानकारी') +
    '</section>' +

    '<section class="panel"><h2 class="sec" style="margin-top:0">setting</h2>' +
      '<p class="sub">जो चुना है वह नीला दिखेगा। बदलाव इसी phone में सहेजा जाता है।</p>' +
      '<div class="prof-settings">' +
        '<div class="set-row"><span class="set-label">अक्षर का आकार</span>' +
          '<span class="set-ctrl">' +
            '<button type="button" class="set-btn" id="prof-font-down" aria-label="अक्षर छोटे करो">A−</button>' +
            '<b class="set-value" id="prof-font-value">100%</b>' +
            '<button type="button" class="set-btn" id="prof-font-up" aria-label="अक्षर बड़े करो">A+</button>' +
          '</span></div>' +
        '<div class="set-row"><span class="set-label">थीम</span>' +
          '<span class="set-ctrl" role="group" aria-label="थीम चुनो">' +
            '<button type="button" class="set-btn" data-prof-theme="light">हल्की</button>' +
            '<button type="button" class="set-btn" data-prof-theme="dark">गहरी</button>' +
            '<button type="button" class="set-btn" data-prof-theme="sepia">पढ़ने वाली</button>' +
          '</span></div>' +
        '<div class="set-row"><span class="set-label">स्क्रीन की भाषा</span>' +
          '<span class="set-ctrl" role="group" aria-label="स्क्रीन की भाषा चुनो">' +
            '<button type="button" class="set-btn" data-prof-lang="hi">हिंदी</button>' +
            '<button type="button" class="set-btn" data-prof-lang="en">English</button>' +
          '</span></div>' +
        '<div class="set-row"><span class="set-label">सरल मोड <small>कम भीड़, सिर्फ़ ज़रूरी चीज़ें</small></span>' +
          '<span class="set-ctrl" role="group" aria-label="सरल मोड">' +
            '<button type="button" class="set-btn" data-prof-simple="off">बंद</button>' +
            '<button type="button" class="set-btn" data-prof-simple="on">चालू</button>' +
          '</span></div>' +
      '</div>' +
    '</section>' +

    '<section class="panel"><h2 class="sec" style="margin-top:0">मदद व नियम</h2>' +
      row('login.html', '', 'login / मेरा account', 'password, सुरक्षा') +
      row('privacy.html', '', 'गोपनीयता', '') +
      row('legal.html#disclaimer', '', 'अस्वीकरण', '') +
      row('legal.html#terms', '', 'शर्तें', '') +
      row('legal.html#copyright', '©', 'कॉपीराइट', '') +
      '<p style="margin-top:14px"><button type="button" class="btn ghost" id="prof-logout">लॉगआउट करो</button></p>' +
      '<p class="sub">लॉगआउट से आपकी प्रगति नहीं मिटेगी — वह इस phone में सुरक्षित रहती है।</p>' +
    '</section>';

  (function biodataState() {
    var fields = [prof.name, myExam, prof.district, prof.education, prof.mobile, prof.birthYear];
    var done = fields.filter(function (x) { return !!x; }).length;
    var el = document.getElementById('prof-biodata-state');
    if (el) el.textContent = 'बायोडाटा ' + done + '/6 पूरा है' + (done < 6 ? ' — बाकी जानकारी भर दो।' : ' ✓ पूरा है।');
  })();
  document.getElementById('prof-save').addEventListener('click', function () {
    var exam = document.getElementById('prof-exam').value;
    var nm = document.getElementById('prof-name').value.trim().slice(0, 60);
    var old = read('ssca_profile_v1', {}) || {};
    old.name = nm; old.exam = exam;
    old.district = document.getElementById('prof-district').value.trim().slice(0, 60);
    old.education = document.getElementById('prof-education').value;
    old.mobile = document.getElementById('prof-mobile').value.replace(/[\s-]/g, '');
    old.birthYear = document.getElementById('prof-birthyear').value.trim();
    if (window.Auth && window.Auth.validateBiodata) {
      var bad = window.Auth.validateBiodata(old);
      if (bad) { document.getElementById('prof-saved').textContent = bad; return; }
    }
    old.updatedAt = Date.now();
    try { localStorage.setItem('ssca_profile_v1', JSON.stringify(old)); } catch (e) {}
    try {
      if (exam) localStorage.setItem('ssca_my_exam_v1', JSON.stringify(exam));
      else localStorage.removeItem('ssca_my_exam_v1');
    } catch (e) {}
    if (window.Auth && window.Auth.saveProfile) { try { window.Auth.saveProfile(old); } catch (e) {} }
    document.getElementById('prof-saved').textContent = '✓ सहेजा गया';
    setTimeout(function () { location.reload(); }, 600);
  });
  function prefs() { return (window.Prefs && window.Prefs.get()) || {}; }
  /* Settings: chuni hui sthiti neeli + aria-pressed; font % turant badalta hai */
  function paintSettings() {
    var p = prefs();
    var fv = document.getElementById('prof-font-value');
    if (fv) fv.textContent = Math.round((p.font || 1) * 100) + '%';
    function mark(attr, value) {
      var btns = app.querySelectorAll('[' + attr + ']');
      for (var i = 0; i < btns.length; i++) {
        var on = btns[i].getAttribute(attr) === value;
        btns[i].classList.toggle('on', on);
        btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }
    mark('data-prof-theme', p.theme || 'light');
    mark('data-prof-lang', p.lang === 'en' ? 'en' : 'hi');
    mark('data-prof-simple', p.simple ? 'on' : 'off');
  }
  paintSettings();
  document.getElementById('prof-font-up').addEventListener('click', function () {
    var f = prefs().font || 1;
    if (window.Prefs) window.Prefs.set({ font: f < 0.92 ? 0.92 : (f < 1 ? 1 : (f < 1.14 ? 1.14 : 1.28)) });
    paintSettings();
  });
  document.getElementById('prof-font-down').addEventListener('click', function () {
    var f = prefs().font || 1;
    if (window.Prefs) window.Prefs.set({ font: f > 1.14 ? 1.14 : (f > 1 ? 1 : (f > 0.92 ? 0.92 : 0.85)) });
    paintSettings();
  });
  app.querySelectorAll('[data-prof-theme]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (window.Prefs) window.Prefs.set({ theme: btn.getAttribute('data-prof-theme') });
      paintSettings();
    });
  });
  app.querySelectorAll('[data-prof-lang]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (prefs().lang === btn.getAttribute('data-prof-lang')) return;
      if (window.Prefs) window.Prefs.set({ lang: btn.getAttribute('data-prof-lang') });
      location.reload();
    });
  });
  app.querySelectorAll('[data-prof-simple]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var on = btn.getAttribute('data-prof-simple') === 'on';
      if (!!prefs().simple === on) return;
      if (window.Prefs) window.Prefs.set({ simple: on });
      location.reload();
    });
  });
  document.getElementById('prof-logout').addEventListener('click', function () {
    if (window.Auth && window.Auth.user && window.Auth.user() && window.Auth.signOut) {
      window.Auth.signOut().then(function () { location.href = 'login.html'; }).catch(function () { location.href = 'login.html'; });
    } else {
      location.href = 'login.html';
    }
  });
  /* Login state — auth.js common.js se der se load hota hai, thoda intezaar */
  var tries = 0;
  (function waitAuth() {
    if (window.Auth && window.Auth.user) {
      var u = window.Auth.user();
      var el = document.getElementById('prof-login-state');
      if (el && u && u.email) el.textContent = 'login: ' + u.email;
      return;
    }
    if (++tries < 20) setTimeout(waitAuth, 300);
  })();
})();
