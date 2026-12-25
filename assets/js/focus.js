/* Launch focus mode + guest demo gate (1 Jan 2027).
   Login + chuni bharti = sirf usi bharti ka content aage.
   Guest = har bharti ka 1 demo test + CA demo + syllabus khula;
   baaki test ke liye free login. Gate sirf start par hai, data kabhi
   delete nahi hota, adhoora attempt hamesha poora karne dete hain. */
(function () {
  'use strict';
  var DEMO = {
    chaturth: 'topic-pyq-science-1', cetgrad: 'topic-pyq-science-1',
    cetsr: 'topic-pyq-science-1', grade2: 'topic-pyq-geography-1',
    lab: 'topic-pyq-geography-1', jail: 'topic-pyq-science-1',
    lecturer: 'topic-pyq-science-1', vanrakshak: 'topic-pyq-science-1',
    vanpal: 'topic-pyq-science-1', agri: 'topic-pyq-geography-1',
    mahila: 'topic-pyq-science-1', jracct: 'topic-pyq-geography-1',
    eoro: 'topic-pyq-geography-1', ldc: 'topic-pyq-science-1',
    si: 'topic-pyq-science-1', pashu: 'topic-pyq-science-1',
    reet: 'topic-pyq-science-1', ras: 'topic-pyq-science-1',
    suchna: 'topic-pyq-science-1', anudeshak: 'topic-pyq-pedagogy-1',
    police: 'topic-pyq-law-1', patwar: 'topic-pyq-hindi-1',
    vdo: 'topic-pyq-hindi-2'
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
