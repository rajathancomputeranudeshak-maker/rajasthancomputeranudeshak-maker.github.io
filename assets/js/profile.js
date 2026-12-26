/* Profile page (R1 reorganize, 2026-12-26): photo/naam/bharti, pragati,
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
  var wrongCount = Array.isArray(wrong) ? wrong.length : Object.keys(wrong || {}).length;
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
    return '<li><span>' + esc(a.title || a.testId || 'टेस्ट') + (ds ? ' <small>' + esc(ds) + '</small>' : '') +
      '</span><b>' + (a.percent != null ? Math.round(a.percent) + '%' : '') + '</b></li>';
  }).join('');
  var examOptions = '<option value="">— भर्ती चुनो —</option>' + Object.keys(vac).map(function (k) {
    return '<option value="' + esc(k) + '"' + (k === myExam ? ' selected' : '') + '>' + esc(vac[k].label || k) + '</option>';
  }).join('');
  function row(href, icon, label, note) {
    return '<a class="prof-row" href="' + href + '"><span>' + icon + ' ' + label +
      (note ? ' <small>' + note + '</small>' : '') + '</span><span aria-hidden="true">›</span></a>';
  }
  app.innerHTML =
    '<section class="panel prof-head">' +
      '<div class="prof-avatar" id="prof-avatar" aria-hidden="true">' + esc(initial) + '</div>' +
      '<div><h2 style="margin:0">' + esc(name || 'विद्यार्थी') + '</h2>' +
      '<p class="sub" style="margin:2px 0">' + esc(examLabel) + (prof.district ? ' • ' + esc(prof.district) : '') + '</p>' +
      '<p class="sub" style="margin:2px 0" id="prof-login-state">Demo FREE • पूरा content free login से</p></div>' +
    '</section>' +

    '<section class="panel"><h2 class="sec" style="margin-top:0">📊 मेरी प्रगति</h2>' +
      '<div class="prof-stats">' +
        '<div class="stat"><b>' + attempts.length + '</b><span>कुल प्रयास</span></div>' +
        '<div class="stat"><b>' + (attempts.length ? avg + '%' : '—') + '</b><span>औसत स्कोर</span></div>' +
        '<div class="stat"><b>' + (attempts.length ? best + '%' : '—') + '</b><span>सबसे अच्छा</span></div>' +
        '<div class="stat"><b>' + streak + ' दिन</b><span>Streak 🔥</span></div>' +
      '</div>' +
      row('progress.html', '📈', 'पूरी प्रगति', 'सिलेबस %, कमज़ोर विषय') +
      row('progress.html#notebook', '❌', 'मेरी गलती', wrongCount + ' प्रश्न खाते में') +
      row('revision.html', '🔁', 'Revision', '1-Page + due प्रश्न') +
      row('notes.html', '🔖', 'Bookmark नोट्स', bmCount + ' सहेजे हुए') +
    '</section>' +

    '<section class="panel"><h2 class="sec" style="margin-top:0">🎯 मेरी भर्ती</h2>' +
      '<label for="prof-name">आपका नाम</label>' +
      '<input id="prof-name" type="text" autocomplete="name" maxlength="60" value="' + esc(name) + '" placeholder="जैसे: राहुल शर्मा" style="width:100%;min-height:52px;border:1px solid var(--line);border-radius:12px;padding:12px 14px;font:inherit;background:var(--bg);color:var(--text);margin:6px 0 12px">' +
      '<label for="prof-exam">मेरी भर्ती (बदलने पर पूरा content उसी भर्ती का होगा)</label>' +
      '<select id="prof-exam" style="width:100%;min-height:52px;border:1px solid var(--line);border-radius:12px;padding:12px 14px;font:inherit;background:var(--bg);color:var(--text);margin:6px 0 12px">' + examOptions + '</select>' +
      '<button class="btn" id="prof-save" type="button">Save करो</button> <span id="prof-saved" class="sub"></span>' +
      row('vacancy.html' + (myExam ? '?exam=' + encodeURIComponent(myExam) : ''), '📝', 'मेरी भर्ती का पेज', 'सिलेबस • टेस्ट • PYQ') +
      row('syllabus.html', '📋', 'सभी 23 भर्तियों का सिलेबस', '') +
    '</section>' +

    '<section class="panel"><h2 class="sec" style="margin-top:0">🧪 टेस्ट इतिहास</h2>' +
      (history ? '<ul class="prof-history">' + history + '</ul>' : '<p class="sub">अभी कोई टेस्ट नहीं दिया। पहला टेस्ट दो — इतिहास यहीं दिखेगा।</p>') +
      row('tests.html', '📝', 'सभी टेस्ट', '') +
      row('pyq.html', '📚', 'PYQ Bank', 'असली पेपर') +
      row('coach.html', '🧭', 'चयन कोच', 'रोज़ का मिशन') +
      row('meri-padhai.html', '🎒', 'मेरी पढ़ाई', 'Hard Challenge समेत') +
      row('analysis.html', '🔍', 'PYQ Analysis', 'कौन-सा topic बार-बार') +
    '</section>' +

    '<section class="panel"><h2 class="sec" style="margin-top:0">✈️ रोज़ की रिपोर्ट</h2>' +
      '<p class="sub">सुबह 10 बजे मिशन, रात 11 बजे पूरा हिसाब — Telegram पर, बिल्कुल FREE। STOP लिखते ही बंद।</p>' +
      '<p><a class="btn telegram" href="https://t.me/RAJASTHANPYQREPORTBOT" target="_blank" rel="noopener noreferrer">Telegram पर रोज़ रिपोर्ट पाओ</a></p>' +
      row('index.html#personal-report', '🏠', 'Website पर आज की रिपोर्ट', '') +
      row('https://t.me/rajasthanpyqv', '📢', 'Telegram Channel Join करो', 'रोज़ की अपडेट') +
    '</section>' +

    '<section class="panel"><h2 class="sec" style="margin-top:0">⚙️ सेटिंग</h2>' +
      '<div class="prof-settings">' +
        '<button type="button" class="pref-btn" id="prof-font-down">A− अक्षर छोटे</button>' +
        '<button type="button" class="pref-btn" id="prof-font-up">A+ अक्षर बड़े</button>' +
        '<button type="button" class="pref-btn" id="prof-theme">🌙 / ☀ थीम बदलो</button>' +
        '<button type="button" class="pref-btn" id="prof-lang">हिंदी / English UI</button>' +
      '</div>' +
    '</section>' +

    '<section class="panel"><h2 class="sec" style="margin-top:0">🆘 मदद व नियम</h2>' +
      row('login.html', '🔐', 'लॉगिन / मेरा Account', 'photo, password') +
      row('privacy.html', '🔒', 'Privacy — गोपनीयता', '') +
      row('legal.html#disclaimer', '📄', 'Disclaimer', '') +
      row('legal.html#terms', '📄', 'Terms', '') +
      row('legal.html#copyright', '©', 'Copyright / DMCA', '') +
      '<p style="margin-top:14px"><button type="button" class="btn ghost" id="prof-logout">Logout करो</button></p>' +
      '<p class="sub">Logout से आपकी प्रगति नहीं मिटेगी — वह इस phone/browser में सुरक्षित रहती है।</p>' +
    '</section>';

  document.getElementById('prof-save').addEventListener('click', function () {
    var exam = document.getElementById('prof-exam').value;
    var nm = document.getElementById('prof-name').value.trim().slice(0, 60);
    var old = read('ssca_profile_v1', {}) || {};
    old.name = nm; old.exam = exam; old.updatedAt = Date.now();
    try { localStorage.setItem('ssca_profile_v1', JSON.stringify(old)); } catch (e) {}
    try {
      if (exam) localStorage.setItem('ssca_my_exam_v1', JSON.stringify(exam));
      else localStorage.removeItem('ssca_my_exam_v1');
    } catch (e) {}
    if (window.Auth && window.Auth.saveProfile) { try { window.Auth.saveProfile(old); } catch (e) {} }
    document.getElementById('prof-saved').textContent = '✓ Save हो गया';
    setTimeout(function () { location.reload(); }, 600);
  });
  function prefs() { return (window.Prefs && window.Prefs.get()) || {}; }
  document.getElementById('prof-font-up').addEventListener('click', function () {
    var f = prefs().font || 1;
    if (window.Prefs) window.Prefs.set({ font: f < 0.92 ? 0.92 : (f < 1 ? 1 : (f < 1.14 ? 1.14 : 1.28)) });
  });
  document.getElementById('prof-font-down').addEventListener('click', function () {
    var f = prefs().font || 1;
    if (window.Prefs) window.Prefs.set({ font: f > 1.14 ? 1.14 : (f > 1 ? 1 : (f > 0.92 ? 0.92 : 0.85)) });
  });
  document.getElementById('prof-theme').addEventListener('click', function () {
    var t = prefs().theme || 'light';
    if (window.Prefs) window.Prefs.set({ theme: t === 'light' ? 'dark' : (t === 'dark' ? 'sepia' : 'light') });
    location.reload();
  });
  document.getElementById('prof-lang').addEventListener('click', function () {
    if (window.Prefs) window.Prefs.set({ lang: prefs().lang === 'en' ? 'hi' : 'en' });
    location.reload();
  });
  document.getElementById('prof-logout').addEventListener('click', function () {
    if (window.Auth && window.Auth.user && window.Auth.user() && window.Auth.signOut) {
      window.Auth.signOut().then(function () { location.href = 'login.html'; }).catch(function () { location.href = 'login.html'; });
    } else {
      location.href = 'login.html';
    }
  });
  /* Login state + photo — auth.js common.js se der se load hota hai, thoda intezaar */
  var tries = 0;
  (function waitAuth() {
    if (window.Auth && window.Auth.user) {
      var u = window.Auth.user();
      var el = document.getElementById('prof-login-state');
      if (el && u && u.email) el.textContent = 'Login: ' + u.email;
      if (u && window.Auth.photoUrl) {
        window.Auth.photoUrl().then(function (url) {
          if (url) {
            var av = document.getElementById('prof-avatar');
            if (av) av.innerHTML = '<img src="' + esc(url) + '" alt="मेरी photo" width="72" height="72" style="border-radius:50%;object-fit:cover;display:block">';
          }
        }).catch(function () {});
      }
      return;
    }
    if (++tries < 20) setTimeout(waitAuth, 300);
  })();
})();
