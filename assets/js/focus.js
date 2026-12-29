/* Sab kuch FREE (Vishal aadesh 26 Dec 2026 raat): koi premium, koi trial
   nahi. Aadhe test bina login khule, baaki aadhe free login se.
   Baantwara: har bharti + type (topic me subject bhi) ke andar test
   ek-ek karke FREE / free-login. Demo paper hamesha FREE. Gate sirf
   start par hai, data kabhi delete nahi, adhoora attempt kabhi band nahi. */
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
  /* Aadha-aadha baantwara data se banta hai, haath ki list nahi.
     Group = bharti + type (topic test me subject bhi, taaki har
     subject me aadhe khulein). Group ke andar id kram se ek FREE,
     ek free-login; shuruaat group-naam ke hash se, taaki chhote
     group milakar kul ginati bhi aadhi-aadhi rahe. */
  var freeSetCache = null, freeSetSize = -1;
  function groupKey(t) {
    return t.exam + '|' + t.type + '|' + (t.type === 'topic' ? (t.subject || '') : '');
  }
  function hashStr(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = ((h * 31) + s.charCodeAt(i)) >>> 0;
    return h;
  }
  function freeSet() {
    var all = (window.TESTS || []).concat(window.GK_HUB_TESTS || []);
    if (freeSetCache && freeSetSize === all.length) return freeSetCache;
    var groups = {};
    all.forEach(function (t) {
      if (!t || !t.id) return;
      /* CET 15 Din Challenge ka apna niyam hai (pehle 5 bina login,
         baaki free login) — aadha-aadha baantware me mat gino, warna
         purane teston ki FREE ginati badal jayegi. */
      if (String(t.id).indexOf('mock-cet15-') === 0) return;
      var k = groupKey(t);
      (groups[k] = groups[k] || []).push(t.id);
    });
    var set = {};
    Object.keys(groups).forEach(function (k) {
      var ids = groups[k].slice().sort();
      var off = hashStr(k) % 2;
      ids.forEach(function (id, i) { if ((i + off) % 2 === 0) set[id] = 1; });
    });
    /* Demo paper hamesha FREE; ginati na bigde isliye usi group ke
       ek FREE test se jagah badal do. */
    var demoIds = DEMO_EXTRA.slice();
    for (var dk in DEMO) demoIds.push(DEMO[dk]);
    demoIds.forEach(function (id) {
      if (set[id]) return;
      var t = all.filter(function (x) { return x.id === id; })[0];
      if (t) {
        var swap = (groups[groupKey(t)] || []).filter(function (x) {
          return set[x] && demoIds.indexOf(x) === -1;
        })[0];
        if (swap) delete set[swap];
      }
      set[id] = 1;
    });
    freeSetCache = set; freeSetSize = all.length;
    return set;
  }
  function isFree(id) {
    /* CET 15 Din Challenge: din 1-5 bina login FREE, din 6-15 free login (Vishal niyam v307) */
    var cet15 = /^mock-cet15-(\d\d)$/.exec(String(id));
    if (cet15) return Number(cet15[1]) <= 5;
    if (isDemo(id)) return true;
    if (id === 'wrong-retry' || String(id).indexOf('coach-') === 0) return true;
    return !!freeSet()[id];
  }
  function canStart(id) {
    if (loggedIn()) return true;
    if (isFree(id)) return true;
    var ip = read('ssca_attempt_inprogress_v1', null);
    if (ip && ip.id === id) return true; /* adhoora attempt kabhi mat roko */
    return false;
  }
  function loginUrl(next) {
    return 'login.html?next=' + encodeURIComponent(next || 'index.html');
  }
  window.Focus = {
    DEMO: DEMO, loggedIn: loggedIn, exam: exam, isDemo: isDemo,
    canStart: canStart, isFree: isFree, loginUrl: loginUrl,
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
          b.innerHTML = ' आपकी भर्ती: <b>' + label + '</b> — नीचे सिर्फ़ इसी भर्ती का content है। ' +
            '<a href="profile.html">Profile से भर्ती बदलो</a>';
          hero.insertBefore(b, hero.firstChild);
        }
      } else if (!loggedIn()) {
        var main = document.querySelector('main .wrap, main');
        if (main && !document.getElementById('demo-banner')) {
          var d = document.createElement('div');
          d.id = 'demo-banner'; d.className = 'note';
          d.innerHTML = ' <b>सब कुछ FREE है</b> — आधे test बिना login, बाकी <b>free login</b> से। ' +
            '' +
            '<a href="login.html">Free login करो →</a>';
          main.insertBefore(d, main.firstChild);
        }
      }
    }
  });
})();
