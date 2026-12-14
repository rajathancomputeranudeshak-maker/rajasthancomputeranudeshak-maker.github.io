// Shared sidebar and developer-contact modal for every Anudeshak OS page.
// Keeping this markup in one place prevents navigation from drifting between pages.
(function renderSharedLayout() {
  const currentPage = document.body.dataset.page || '';
  const navItems = [
    ['index', 'index.html', 'fa-house', 'Dashboard'],
    ['syllabus', 'syllabus.html', 'fa-list-check', 'Syllabus'],
    ['quiz', 'quiz.html', 'fa-brain', 'Flashcards & Quiz'],
    ['typing', 'typing.html', 'fa-keyboard', 'Typing Tool'],
    ['tracker', 'tracker.html', 'fa-calendar-check', 'Tracker'],
    ['focus', 'focus.html', 'fa-stopwatch', 'Focus Mode'],
    ['notes', 'notes.html', 'fa-book', 'Smart Notes'],
    ['todo', 'todo.html', 'fa-list-check', 'To-Do'],
  ];

  const sidebarRoot = document.getElementById('sidebar-root');
  if (sidebarRoot) {
    sidebarRoot.outerHTML = `
      <aside class="sidebar" id="sidebar" aria-label="Main navigation">
        <div class="sidebar-header">
          <h2><i class="fa-solid fa-microchip" aria-hidden="true"></i> Anudeshak OS</h2>
          <p class="sidebar-subtitle">Rajasthan Computer Instructor</p>
        </div>
        <div class="user-game-profile">
          <div class="avatar-badge" aria-hidden="true"><i class="fa-solid fa-user-astronaut"></i></div>
          <h3>Aspirant</h3>
          <div class="user-level" id="user-level">Level 1: Noob</div>
          <div class="xp-track" aria-hidden="true"><div class="xp-fill" id="xp-progress"></div></div>
          <div class="xp-text"><span id="user-xp">0</span> / 100 XP</div>
        </div>
        <ul class="nav-menu">
          ${navItems.map(([page, href, icon, label]) => `
            <li><a href="${href}" class="nav-item${page === currentPage ? ' active' : ''}"${page === currentPage ? ' aria-current="page"' : ''}>
              <i class="fa-solid ${icon}" aria-hidden="true"></i> ${label}
            </a></li>`).join('')}
          <li><a href="#" class="nav-item" id="contact-link"><i class="fa-solid fa-user-gear" aria-hidden="true"></i> Developer</a></li>
        </ul>
      </aside>`;
  }

  const modalRoot = document.getElementById('contact-modal-root');
  if (modalRoot) {
    modalRoot.outerHTML = `
      <div class="contact-modal" id="contactModal" role="dialog" aria-modal="true" aria-labelledby="contact-title" aria-hidden="true">
        <div class="contact-box glass-box">
          <div class="contact-header">
            <h3 id="contact-title"><i class="fa-solid fa-address-book" aria-hidden="true"></i> Developer</h3>
            <button class="close-modal" id="close-modal-btn" type="button" aria-label="Developer jaankari band karo"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
          </div>
          <div class="contact-body">
            <div class="credit-badge"><i class="fa-solid fa-shield-cat" aria-hidden="true"></i> Designed by: <strong>Vishal Vaishnav</strong></div>
            <div class="contact-links-list">
              <a href="https://wa.me/916367180391" target="_blank" rel="noopener noreferrer" class="contact-link-item" style="border-left-color: #25D366;"><i class="fa-brands fa-whatsapp" aria-hidden="true" style="color: #25D366;"></i> 6367180391 <span class="muted-text">WhatsApp</span></a>
              <a href="https://www.instagram.com/vishalvaishnav7023" target="_blank" rel="noopener noreferrer" class="contact-link-item" style="border-left-color: #E1306C;"><i class="fa-brands fa-instagram" aria-hidden="true" style="color: #E1306C;"></i> vishalvaishnav7023 <span class="muted-text">Instagram</span></a>
              <a href="https://chetakfpo.github.io/chetakfpo/" target="_blank" rel="noopener noreferrer" class="contact-link-item" style="border-left-color: #ff9f43;"><i class="fa-solid fa-building-flag" aria-hidden="true" style="color: #ff9f43;"></i> Chetak FPO <span class="muted-text">Live Project</span></a>
            </div>
          </div>
        </div>
      </div>`;
  }
})();
