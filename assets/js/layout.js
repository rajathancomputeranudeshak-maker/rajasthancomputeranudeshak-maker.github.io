/* ============================================================
   Anudeshak OS v2 — Shared layout
   Sidebar, topbar, mobile bottom-nav, developer modal.
   Rendered once here so every page stays consistent.
   ============================================================ */
(function renderSharedLayout() {
  'use strict';
  var page = document.body.dataset.page || '';
  var title = document.body.dataset.title || 'Anudeshak OS';
  var titleIcon = document.body.dataset.icon || 'fa-bolt';
  var params = new URLSearchParams(window.location.search);
  var isMock = page === 'quiz' && params.get('mode') === 'mock';

  var NAV = [
    { section: 'Study' },
    { id: 'index', href: 'index.html', icon: 'fa-house', label: 'Dashboard' },
    { id: 'syllabus', href: 'syllabus.html', icon: 'fa-list-check', label: 'Syllabus' },
    { id: 'quiz', href: 'quiz.html', icon: 'fa-brain', label: 'Practice Engine' },
    { id: 'mock', href: 'quiz.html?mode=mock', icon: 'fa-file-pen', label: 'Mock Test' },
    { section: 'Tools' },
    { id: 'typing', href: 'typing.html', icon: 'fa-keyboard', label: 'Typing' },
    { id: 'focus', href: 'focus.html', icon: 'fa-stopwatch', label: 'Focus Mode' },
    { id: 'tracker', href: 'tracker.html', icon: 'fa-calendar-check', label: 'Tracker' },
    { id: 'notes', href: 'notes.html', icon: 'fa-book-open', label: 'Smart Notes' },
    { id: 'todo', href: 'todo.html', icon: 'fa-list-check', label: 'To-Do Targets' }
  ];

  function navHTML() {
    return NAV.map(function (item) {
      if (item.section) return '<li class="nav-label" aria-hidden="true">' + item.section + '</li>';
      var active = item.id === 'mock' ? isMock : (item.id === page && !isMock);
      return '<li><a href="' + item.href + '" class="nav-item' + (active ? ' active' : '') + '"' +
        (active ? ' aria-current="page"' : '') + '>' +
        '<i class="fa-solid ' + item.icon + '" aria-hidden="true"></i> ' + item.label + '</a></li>';
    }).join('');
  }

  var sidebarRoot = document.getElementById('sidebar-root');
  if (sidebarRoot) {
    sidebarRoot.outerHTML =
      '<aside class="sidebar" id="sidebar" aria-label="Main navigation">' +
        '<a class="brand" href="index.html">' +
          '<span class="brand-logo"><i class="fa-solid fa-microchip" aria-hidden="true"></i></span>' +
          '<span><span class="brand-name">Anudeshak <span class="v2">OS v2</span></span>' +
          '<span class="brand-sub" style="display:block">Rajasthan Computer Instructor</span></span>' +
        '</a>' +
        '<div class="profile-card">' +
          '<div class="profile-row">' +
            '<span class="avatar"><i class="fa-solid fa-user-astronaut" aria-hidden="true"></i></span>' +
            '<span><span class="profile-name">Aspirant</span><br>' +
            '<span class="profile-rank" id="user-level">Level 1: Noob</span></span>' +
          '</div>' +
          '<div class="xp-track" aria-hidden="true"><div class="xp-fill" id="xp-progress"></div></div>' +
          '<div class="xp-text"><span><span id="user-xp">0</span> / 100 XP</span><span id="xp-total"></span></div>' +
        '</div>' +
        '<ul class="nav">' + navHTML() +
          '<li class="nav-label" aria-hidden="true">About</li>' +
          '<li><button type="button" class="nav-item" id="contact-link">' +
            '<i class="fa-solid fa-user-gear" aria-hidden="true"></i> Developer</button></li>' +
        '</ul>' +
        '<div class="sidebar-foot">Independent study project.<br>RSSB se affiliated nahi hai — exam jaankari ke liye official notification hi final hai.</div>' +
      '</aside><div class="scrim" id="scrim"></div>';
  }

  var topbarRoot = document.getElementById('topbar-root');
  if (topbarRoot) {
    topbarRoot.outerHTML =
      '<nav class="topbar">' +
        '<button class="menu-btn" id="menu-btn" type="button" aria-label="Menu kholo" aria-controls="sidebar" aria-expanded="false">' +
          '<i class="fa-solid fa-bars" aria-hidden="true"></i></button>' +
        '<div class="topbar-title"><i class="fa-solid ' + titleIcon + '" aria-hidden="true"></i><span>' + title + '</span></div>' +
        '<div class="topbar-spacer"></div>' +
        '<span class="streak-chip" id="streak-chip" title="Consecutive study days"><i class="fa-solid fa-fire" aria-hidden="true"></i><span id="streak-count">0</span> din streak</span>' +
        '<button class="icon-btn" id="theme-toggle" type="button" aria-label="Light ya dark theme badlo">' +
          '<i class="fa-solid fa-moon" aria-hidden="true"></i></button>' +
      '</nav>';
  }

  // Mobile bottom navigation
  var bottom = document.createElement('nav');
  bottom.className = 'bottom-nav';
  bottom.setAttribute('aria-label', 'Mobile navigation');
  var bottomItems = [
    ['index', 'index.html', 'fa-house', 'Home'],
    ['syllabus', 'syllabus.html', 'fa-list-check', 'Syllabus'],
    ['quiz', 'quiz.html', 'fa-brain', 'Practice'],
    ['mock', 'quiz.html?mode=mock', 'fa-file-pen', 'Mock']
  ];
  bottom.innerHTML = bottomItems.map(function (it) {
    var active = it[0] === 'mock' ? isMock : (it[0] === page && !isMock);
    return '<a href="' + it[1] + '"' + (active ? ' class="active" aria-current="page"' : '') + '>' +
      '<i class="fa-solid ' + it[2] + '" aria-hidden="true"></i>' + it[3] + '</a>';
  }).join('') +
    '<button type="button" id="bottom-more"><i class="fa-solid fa-grip" aria-hidden="true"></i>More</button>';
  document.body.appendChild(bottom);

  var modalRoot = document.getElementById('contact-modal-root');
  if (modalRoot) {
    modalRoot.outerHTML =
      '<div class="modal" id="contactModal" role="dialog" aria-modal="true" aria-labelledby="contact-title" aria-hidden="true">' +
        '<div class="modal-box">' +
          '<div class="modal-head"><h3 id="contact-title"><i class="fa-solid fa-address-book" aria-hidden="true"></i> Developer</h3>' +
          '<button class="icon-btn" id="close-modal-btn" type="button" aria-label="Developer jaankari band karo">' +
          '<i class="fa-solid fa-xmark" aria-hidden="true"></i></button></div>' +
          '<div class="credit-badge"><i class="fa-solid fa-shield-cat" aria-hidden="true"></i> Designed by: <strong>Vishal Vaishnav</strong></div>' +
          '<div class="contact-list">' +
            '<a href="https://wa.me/916367180391" target="_blank" rel="noopener noreferrer" class="contact-item">' +
              '<i class="fa-brands fa-whatsapp" aria-hidden="true" style="color:#25D366"></i> 6367180391 <small>WhatsApp</small></a>' +
            '<a href="https://www.instagram.com/vishalvaishnav7023" target="_blank" rel="noopener noreferrer" class="contact-item">' +
              '<i class="fa-brands fa-instagram" aria-hidden="true" style="color:#E1306C"></i> vishalvaishnav7023 <small>Instagram</small></a>' +
            '<a href="https://chetakfpo.github.io/chetakfpo/" target="_blank" rel="noopener noreferrer" class="contact-item">' +
              '<i class="fa-solid fa-building-flag" aria-hidden="true" style="color:#ff9f43"></i> Chetak FPO <small>Live Project</small></a>' +
          '</div>' +
        '</div>' +
      '</div>';
  }
})();
