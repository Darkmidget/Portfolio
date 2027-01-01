/* Shared UI Components */

/**
 * Render Top Navbar
 */
function renderNavbar(activePage) {
  const nav = document.getElementById('navbar-container');
  if (!nav) return;

  // Editor and Analytics are owner tools: hidden from public visitors, shown on
  // localhost, with ?dev in the URL, or when you are already on that page.
  const isOwnerView = ['localhost', '127.0.0.1', ''].includes(window.location.hostname)
    || window.location.search.includes('dev');
  const ctx = window.CATALOG ? CATALOG.getUrlContext() : { domain: 'all' };
  const pages = [
    { href: window.CATALOG ? CATALOG.buildUrl('index.html', { domain: ctx.domain }) : 'index.html', label: 'Home', id: 'home' },
    { href: window.CATALOG ? CATALOG.buildUrl('projects.html', { domain: ctx.domain }) : 'projects.html', label: 'Projects', id: 'projects' },
    { href: 'contact.html', label: 'Contact', id: 'contact' },
    { href: 'editor.html', label: 'Editor', id: 'editor', ownerOnly: true },
    { href: 'analytics.html', label: 'Analytics', id: 'analytics', ownerOnly: true },
  ].filter(p => !p.ownerOnly || isOwnerView || p.id === activePage);

  const RESUME_LINKS = [
    { label: 'Multidisciplinary Engineer', href: 'resources/resumes/Vincent_Ho_Resume_Multidisciplinary.pdf' },
    { label: 'Robotics & Autonomy', href: 'resources/resumes/Vincent_Ho_Resume_Robotics.pdf' },
    { label: 'Embedded Systems & Hardware', href: 'resources/resumes/Vincent_Ho_Resume_Embedded_Hardware.pdf' },
    { label: 'Semiconductor, TCAD & RF', href: 'resources/resumes/Vincent_Ho_Resume_Semiconductor_RF.pdf' },
    { label: 'Software & AI Systems', href: 'resources/resumes/Vincent_Ho_Resume_Software_AI.pdf' },
  ];

  const resumeDropdownHtml = `
    <div class="nav-dropdown" id="nav-resume-dropdown">
      <button type="button" class="nav-dropdown-trigger" aria-expanded="false" aria-haspopup="true">
        Resume
        <svg class="nav-dropdown-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
      </button>
      <div class="nav-dropdown-menu" role="menu">
        ${RESUME_LINKS.map(r => `<a href="${r.href}" target="_blank" rel="noopener noreferrer" role="menuitem">${r.label}</a>`).join('')}
      </div>
    </div>
  `;

  const publicLinksHtml = pages.filter(p => !p.ownerOnly).map(p =>
    `<a href="${p.href}" class="${p.id === activePage ? 'active' : ''}">${p.label}</a>`
  ).join('');
  const ownerLinksHtml = pages.filter(p => p.ownerOnly).map(p =>
    `<a href="${p.href}" class="${p.id === activePage ? 'active' : ''}">${p.label}</a>`
  ).join('');
  const linksHtml = publicLinksHtml + resumeDropdownHtml + ownerLinksHtml;

  nav.innerHTML = `
    <nav class="navbar" id="main-navbar">
      <div class="navbar-inner">
        <a href="index.html" class="navbar-brand">V<span>.</span>Ho</a>
        <div class="navbar-links" id="navbar-links">
          ${linksHtml}
        </div>
        <button class="navbar-toggle" id="navbar-toggle" aria-label="Menu">
          ${ICONS.menu}
        </button>
      </div>
    </nav>
  `;

  const toggle = document.getElementById('navbar-toggle');
  const links = document.getElementById('navbar-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const isOpen = links.classList.toggle('open');
      toggle.innerHTML = isOpen ? ICONS.close : ICONS.menu;
    });
  }

  const dropdown = document.getElementById('nav-resume-dropdown');
  const trigger = dropdown?.querySelector('.nav-dropdown-trigger');
  if (dropdown && trigger) {
    const closeDropdown = () => {
      dropdown.classList.remove('open');
      trigger.setAttribute('aria-expanded', 'false');
    };
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = dropdown.classList.toggle('open');
      trigger.setAttribute('aria-expanded', String(isOpen));
    });
    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target)) closeDropdown();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDropdown();
    });
  }

  window.addEventListener('scroll', () => {
    const navbar = document.getElementById('main-navbar');
    if (!navbar) return;
    navbar.style.background = window.scrollY > 50 ? 'rgba(9, 9, 11, 0.95)' : 'rgba(9, 9, 11, 0.8)';
  });
}

/**
 * Render Global Footer
 */
function renderFooter() {
  const footer = document.getElementById('footer-container');
  if (!footer) return;

  const d = PORTFOLIO_DATA.profile;
  const year = new Date().getFullYear();

  footer.innerHTML = `
    <footer class="footer">
      <div class="container">
        <div class="footer-links">
          ${d.links.github ? `<a href="${d.links.github}" target="_blank" rel="noopener">${ICONS.github} GitHub</a>` : ''}
          ${d.links.linkedin ? `<a href="${d.links.linkedin}" target="_blank" rel="noopener">${ICONS.linkedin} LinkedIn</a>` : ''}
          ${d.links.email ? `<a href="mailto:${d.links.email}">${ICONS.email} Email</a>` : ''}
        </div>
        <p>&copy; ${year} ${d.name}. Built with vanilla HTML, CSS & JS.</p>
      </div>
    </footer>
  `;
}

/**
 * Show Toast Notification
 */
function showToast(message, type = 'success') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 3000);
}

/**
 * Initialize Intersection Observer for fade-in elements
 */
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
}

if (typeof window !== 'undefined') {
  window.renderNavbar = renderNavbar;
  window.renderFooter = renderFooter;
  window.showToast = showToast;
  window.initScrollAnimations = initScrollAnimations;
}
