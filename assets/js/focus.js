/* Launch focus mode + guest demo gate (1 Jan 2027).
   Login + chuni bharti = sirf usi bharti ka content aage.
   Guest = har bharti ka 1 demo test + CA demo + syllabus khula;
   baaki test ke liye free login. Gate sirf start par hai, data kabhi
   delete nahi hota, adhoora attempt hamesha poora karne dete hain. */
(function () {
  'use strict';
  /* Demo = har bharti ka APNA asal PYQ paper (pehle 14 bharti ka demo
     ek hi Science topic test tha — parity audit 25 Dec). */
  var DEMO = {
    chaturth: 'pyq-lib-fourth-ds22',
    cetgrad: 'pyq-lib-cet-grad-2024',
    cetsr: 'pyq-lib-cet-sr-2024',
    grade2: 'pyq-lib-sr-teacher-2024-gk-group-a',
    lab: 'pyq-lib-lab-assistant-2026-p1',
    jail: 'pyq-lib-jail2025-s1',
    lecturer: 'pyq-lib-school-lecturer-paper-i-ga-gs-group-a-2022-11-10-2022',
    vanrakshak: 'pyq-lib-van-rakshak-130a',
    vanpal: 'pyq-lib-vanpal-2026-g12p',
    agri: 'pyq-lib-agri-supervisor-2026',
    mahila: 'pyq-lib-supervisor-woman-2026-4hj3',
    jracct: 'pyq-lib-junior-accountant-2023-paper-i',
    eoro: 'pyq-lib-eo-ro-re-exam-2025',
    ldc: 'pyq-lib-ldc2026-p1',
    si: 'pyq-lib-si-2021-paper-ii-gk-gs-13-09-2021',
    pashu: 'pyq-lib-animal-attendant-2024-a13',
    reet: 'pyq-lib-reet-mains-2025-l2sm',
    ras: 'pyq-lib-ras-pre-2023',
    suchna: 'pyq-suchna2023',
    anudeshak: 'pyq-anu2026p1',
    police: 'pyq-police-2025-13s2',
    patwar: 'pyq-patwar-2025s1',
    vdo: 'pyq-vdo2025'
  };
  var DEMO_EXTRA = ['ca-2026-12'];
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function loggedIn() {
    var s = read('ssca_auth_session_v1', null);
    return !!(s && s.user && s.user.id);
  }
  function exam() {
    var e = read('ssca_my_exam_v1', null);
    if (typeof e === 'string' && window.VACANCIES && window.VACANCIES[e]) return e;
    var p = read('ssca_profile_v1', null);
    if (p && p.exam && window.VACANCIES && window.VACANCIES[p.exam]) return p.exam;
    return null;
  }
  function isDemo(id) {
    if (DEMO_EXTRA.indexOf(id) !== -1) return true;
    for (var k in DEMO) if (DEMO[k] === id) return true;
    return false;
  }
  function canStart(id) {
    if (loggedIn()) return true;
    if (isDemo(id)) return true;
    var ip = read('ssca_attempt_inprogress_v1', null);
    if (ip && ip.id === id) return true; /* adhoora attempt kabhi mat roko */
    return false;
  }
  function loginUrl(next) {
    return 'login.html?next=' + encodeURIComponent(next || 'index.html');
  }
  window.Focus = {
    DEMO: DEMO, loggedIn: loggedIn, exam: exam, isDemo: isDemo,
    canStart: canStart, loginUrl: loginUrl,
    state: function () { return { loggedIn: loggedIn(), exam: exam() }; }
  };

  /* Home focus: login + bharti chuni ho to dusri bharti ke card chhupao,
     upar saaf banner + profile se badalne ka rasta. */
  document.addEventListener('DOMContentLoaded', function () {
    var page = (location.pathname.split('/').pop() || 'index.html');
    var e = exam();
    if (page === 'index.html' || page === '') {
      if (loggedIn() && e) {
        document.querySelectorAll('a[href*="vacancy.html?exam="]').forEach(function (a) {
          var m = /exam=([a-z0-9]+)/.exec(a.getAttribute('href') || '');
          if (m && m[1] !== e) {
            var card = a.closest('.exam-card,article,li') || a;
            card.style.display = 'none';
          }
        });
        var hero = document.querySelector('main .wrap, main');
        if (hero && !document.getElementById('focus-banner')) {
          var label = (window.VACANCIES[e] && window.VACANCIES[e].label) || e;
          var b = document.createElement('div');
          b.id = 'focus-banner'; b.className = 'note';
          b.innerHTML = '🎯 आपकी भर्ती: <b>' + label + '</b> — नीचे सिर्फ़ इसी भर्ती का content है। ' +
            '<a href="login.html#profile">Profile से भर्ती बदलो</a>';
          hero.insertBefore(b, hero.firstChild);
        }
      } else if (!loggedIn()) {
        var main = document.querySelector('main .wrap, main');
        if (main && !document.getElementById('demo-banner')) {
          var d = document.createElement('div');
          d.id = 'demo-banner'; d.className = 'note';
          d.innerHTML = '👋 <b>Demo free है</b> — हर भर्ती का 1 demo test बिना login दो। ' +
            'पूरा content (सारे test, mock, PYQ) <b>free login</b> से खुलेगा। ' +
            '<a href="login.html">Free login करो →</a>';
          main.insertBefore(d, main.firstChild);
        }
      }
    }
  });
})();
