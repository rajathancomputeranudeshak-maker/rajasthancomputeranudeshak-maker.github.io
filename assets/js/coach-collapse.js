/* Coach 21-section wall sudhar: har h2.sec wala khand band-khand (details) me.
   Pehle 3 khule (setting, readiness, aaj ka mission), baki band — naya
   vidyarthi pehle aaj ka kaam dekhe, bheed nahi. Anchor (#master-pack aadi)
   khand ko khol deta hai. Student data nahi chhua jata. */
(function () {
  'use strict';
  function wrap(container, openFirst) {
    if (!container) return 0;
    var kids = Array.prototype.slice.call(container.children);
    var sections = [], cur = null;
    kids.forEach(function (el) {
      if (el.tagName === 'H2' && el.classList.contains('sec')) { cur = { h: el, body: [] }; sections.push(cur); }
      else if (cur) cur.body.push(el);
    });
    sections.forEach(function (s, i) {
      var d = document.createElement('details');
      d.className = 'coach-sec';
      if (s.h.id) { d.id = s.h.id; s.h.removeAttribute('id'); }
      var sum = document.createElement('summary');
      container.insertBefore(d, s.h);
      sum.appendChild(s.h); d.appendChild(sum);
      s.body.forEach(function (el) { d.appendChild(el); });
      if (i < (openFirst || 0)) d.open = true;
    });
    return sections.length;
  }
  var n = wrap(document.getElementById('coach-app'), 3);
  n += wrap(document.getElementById('app-features'), 0);
  n += wrap(document.getElementById('app-features2'), 0);
  function openHash() {
    if (!location.hash) return;
    var el = document.getElementById(location.hash.slice(1));
    if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView(); }
  }
  window.addEventListener('hashchange', openHash);
  openHash();
})();
