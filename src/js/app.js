/* ========================================
   Portfolio App - Core JavaScript
   Shared across all pages
   ======================================== */

// ─── Homepage Controller ───────────────────
function initHomePage() {
  let ctx = CATALOG.getUrlContext();

  function renderHomeForDomain(domainId) {
    ctx = { ...ctx, domain: domainId || 'all' };
    CATALOG.syncUrlContext({ domain: ctx.domain });
    renderNavbar('home');

    const primaryCta = document.getElementById('hero-primary-cta');
    if (primaryCta) {
      primaryCta.href = CATALOG.buildUrl('projects.html', { domain: ctx.domain });
    }

    const tabsEl = document.getElementById('home-domain-tabs');
    if (tabsEl) {
      const domains = CATALOG.getPublicDomains();
      tabsEl.innerHTML = domains.map(d =>
        `<button type="button" role="tab" aria-selected="${d.id === ctx.domain}" class="domain-tab ${d.id === ctx.domain ? 'active' : ''}" data-domain="${d.id}">${d.label}</button>`
      ).join('');
      tabsEl.querySelectorAll('.domain-tab').forEach(btn => {
        btn.addEventListener('click', () => renderHomeForDomain(btn.dataset.domain));
      });
    }

    const featAllLink = document.getElementById('featured-all-link');
    if (featAllLink) featAllLink.href = CATALOG.buildUrl('projects.html', { domain: ctx.domain });

    renderFeaturedProjects(ctx.domain);
    renderBackground(ctx.domain);
    renderSkills(ctx.domain);
    renderStats(ctx.domain);
  }

  renderHomeForDomain(ctx.domain);
}

// ─── Featured Projects (Homepage) ──────────
function renderFeaturedProjects(domainId = 'all') {
  const container = document.getElementById('featured-projects');
  if (!container) return;

  const featured = window.CATALOG
    ? CATALOG.getHomepageFeatured(PORTFOLIO_DATA.projects, domainId)
    : _sortByDateDesc(PORTFOLIO_DATA.projects.filter(p => p.featured)).slice(0, 6);

  if (featured.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1">
        <div class="empty-state-icon">${ICONS.code}</div>
        <p>No projects in this category yet.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = featured.map(p => renderProjectCard(p, { domain: domainId })).join('');
}

// ─── Background Milestones (Homepage) ──────
function renderBackground(domainId = 'all') {
  const container = document.getElementById('background-list');
  const section = document.getElementById('background-section');
  if (!container) return;

  const items = window.CATALOG ? CATALOG.getMilestones(domainId) : [];
  if (items.length === 0) {
    if (section) section.style.display = 'none';
    return;
  }
  if (section) section.style.display = '';

  container.innerHTML = items.map(item => {
    const proj = item.projectId
      ? PORTFOLIO_DATA.projects.find(p => p.id === item.projectId)
      : null;
    const href = proj
      ? CATALOG.buildUrl('project.html', { id: proj.id, domain: domainId })
      : '';
    const linkHtml = href
      ? ` <a href="${href}" class="milestone-link">${proj.title} &rarr;</a>`
      : '';

    return `
      <div class="milestone-row">
        <div class="milestone-period">${item.period}</div>
        <div class="milestone-body">
          <div class="milestone-title">${item.title}</div>
          <p class="milestone-detail">${item.detail}${linkHtml}</p>
        </div>
      </div>
    `;
  }).join('');
}

// ─── All Projects (Gallery Page) ───────────
function renderAllProjects() {
  const container = document.getElementById('all-projects');
  const searchInput = document.querySelector('.search-input');
  const domainContainer = document.getElementById('domain-tabs');
  const featuredToggle = document.getElementById('featured-toggle');
  if (!container) return;

  let ctx = CATALOG.getUrlContext();
  if (searchInput && ctx.q) searchInput.value = ctx.q;

  const allProjects = PORTFOLIO_DATA.projects;

  function syncFeaturedToggle() {
    if (!featuredToggle) return;
    featuredToggle.classList.toggle('active', Boolean(ctx.featured));
    featuredToggle.setAttribute('aria-pressed', String(Boolean(ctx.featured)));
  }

  function renderDomainTabs() {
    if (!domainContainer) return;
    const domains = CATALOG.getPublicDomains();
    domainContainer.innerHTML = domains.map(d =>
      `<button type="button" role="tab" aria-selected="${d.id === ctx.domain}" class="domain-tab ${d.id === ctx.domain ? 'active' : ''}" data-domain="${d.id}">${d.label}</button>`
    ).join('');
  }

  if (domainContainer) {
    renderDomainTabs();
    domainContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.domain-tab[data-domain]');
      if (!btn) return;
      ctx.domain = btn.dataset.domain;
      renderDomainTabs();
      renderNavbar('projects');
      applyFilters();
    });
  }

  if (featuredToggle) {
    syncFeaturedToggle();
    featuredToggle.addEventListener('click', () => {
      ctx.featured = !ctx.featured;
      syncFeaturedToggle();
      applyFilters();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', debounce(() => {
      ctx.q = searchInput.value.trim();
      applyFilters();
    }, 180));
  }

  function applyFilters() {
    const query = (searchInput?.value || '').toLowerCase().trim();
    ctx.q = searchInput?.value.trim() || '';
    CATALOG.syncUrlContext(ctx);

    const filtered = CATALOG.sortProjects(allProjects.filter(p => {
      if (!CATALOG.matchesDomain(p, ctx.domain)) return false;
      if (ctx.featured && !p.featured) return false;
      if (query) {
        const meta = CATALOG.getProjectMeta(p);
        if (!meta.searchHaystack.includes(query)) return false;
      }
      return true;
    }));

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">${ICONS.search}</div>
          <p>No projects match your filters.</p>
        </div>
      `;
      return;
    }

    const groups = [];
    const byYear = new Map();
    filtered.forEach(p => {
      const year = (String(p.date || '').match(/\d{4}/) || ['Other'])[0];
      if (!byYear.has(year)) {
        const bucket = { year, items: [] };
        byYear.set(year, bucket);
        groups.push(bucket);
      }
      byYear.get(year).items.push(p);
    });

    if (groups.length >= 2 && filtered.length >= 5) {
      container.innerHTML = groups.map(g => `
        <section class="year-group">
          <div class="year-group-header">
            <h2 class="year-group-title">${g.year}</h2>
            <span class="year-group-count">${g.items.length} ${g.items.length === 1 ? 'project' : 'projects'}</span>
          </div>
          <div class="projects-grid">
            ${g.items.map(p => renderProjectCard(p, ctx)).join('')}
          </div>
        </section>
      `).join('');
    } else {
      container.innerHTML = `
        <div class="projects-grid">
          ${filtered.map(p => renderProjectCard(p, ctx)).join('')}
        </div>
      `;
    }
  }

  applyFilters();
}

// ─── Skills Grid (Homepage) ────────────────
function renderSkills(domainId = 'all') {
  const container = document.getElementById('skills-grid');
  if (!container) return;

  const skills = PORTFOLIO_DATA.skills;
  const groups = {};
  skills.forEach(s => {
    if (!groups[s.category]) groups[s.category] = [];
    groups[s.category].push(s);
  });

  const domainObj = window.CATALOG ? CATALOG.getDomainById(domainId) : null;
  const orderedCategories = Object.keys(groups).sort((a, b) => {
    if (!domainObj || !Array.isArray(domainObj.skillCategories)) return 0;
    const ia = domainObj.skillCategories.indexOf(a);
    const ib = domainObj.skillCategories.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return 0;
  });

  container.innerHTML = orderedCategories.map(category => {
    const items = groups[category];
    const itemsHtml = items.map(s => {
      const match = window.CATALOG
        ? CATALOG.getSkillProjectMatches(PORTFOLIO_DATA.projects, s.name)
        : { count: 0, query: s.name };
      const href = window.CATALOG
        ? CATALOG.buildUrl('projects.html', { domain: domainId, q: match.query })
        : 'projects.html';
      return `<a href="${href}" class="skill-item" title="Browse projects using ${s.name}">${s.name}</a>`;
    }).join('');

    return `
      <div class="skill-group">
        <div class="skill-group-title">${category}</div>
        <div class="skill-list">${itemsHtml}</div>
      </div>
    `;
  }).join('');
}

// ─── Stats (Homepage) ─────────────────────
function renderStats(domainId = 'all') {
  const container = document.getElementById('stats-row');
  if (!container) return;

  const projects = window.CATALOG
    ? PORTFOLIO_DATA.projects.filter(p => CATALOG.matchesDomain(p, domainId))
    : PORTFOLIO_DATA.projects;
  const completed = projects.filter(p => p.status === 'completed').length;
  const totalSkills = PORTFOLIO_DATA.skills.length;

  container.innerHTML = `
    <div class="stat-item">
      <span class="stat-value">${projects.length}</span>
      <span class="stat-label">Projects</span>
    </div>
    <div class="stat-item">
      <span class="stat-value">${completed}</span>
      <span class="stat-label">Completed</span>
    </div>
    <div class="stat-item">
      <span class="stat-value">${totalSkills}</span>
      <span class="stat-label">Technologies</span>
    </div>
  `;
}

// ─── Contact Page ─────────────────────────
function renderContactInfo() {
  const container = document.getElementById('contact-grid');
  if (!container) return;

  const d = PORTFOLIO_DATA.profile;
  const cards = [];

  if (d.links.email) {
    cards.push(`
      <a href="mailto:${d.links.email}" class="contact-card">
        <div class="contact-card-icon">${ICONS.email}</div>
        <div class="contact-card-info">
          <h3>Email</h3>
          <p>${d.links.email}</p>
        </div>
      </a>
    `);
  }

  if (d.links.github) {
    cards.push(`
      <a href="${d.links.github}" target="_blank" rel="noopener" class="contact-card">
        <div class="contact-card-icon">${ICONS.github}</div>
        <div class="contact-card-info">
          <h3>GitHub</h3>
          <p>${d.links.github.replace('https://github.com/', '@')}</p>
        </div>
      </a>
    `);
  }

  if (d.links.linkedin) {
    cards.push(`
      <a href="${d.links.linkedin}" target="_blank" rel="noopener" class="contact-card">
        <div class="contact-card-icon">${ICONS.linkedin}</div>
        <div class="contact-card-info">
          <h3>LinkedIn</h3>
          <p>${d.links.linkedin.replace('https://linkedin.com/in/', '@')}</p>
        </div>
      </a>
    `);
  }

  container.innerHTML = cards.join('');
}

// ─── Init ─────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initScrollAnimations();
});

if (typeof window !== 'undefined') {
  window.initHomePage = initHomePage;
  window.renderFeaturedProjects = renderFeaturedProjects;
  window.renderBackground = renderBackground;
  window.renderAllProjects = renderAllProjects;
  window.renderSkills = renderSkills;
  window.renderStats = renderStats;
  window.renderContactInfo = renderContactInfo;
}
