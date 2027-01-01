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
  const archiveSection = document.getElementById('archive-section');
  const searchInput = document.querySelector('.search-input');
  const domainContainer = document.getElementById('domain-tabs');
  if (!container) return;

  let ctx = CATALOG.getUrlContext();
  if (searchInput && ctx.q) searchInput.value = ctx.q;

  const allProjects = PORTFOLIO_DATA.projects;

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

    const sorted = CATALOG.sortProjects(allProjects, ctx.domain);
    const filtered = sorted.filter(p => {
      if (!CATALOG.matchesDomain(p, ctx.domain)) return false;
      if (query) {
        const meta = CATALOG.getProjectMeta(p);
        if (!meta.searchHaystack.includes(query)) return false;
      }
      return true;
    });

    const core = [];
    const archive = [];
    filtered.forEach(p => {
      const meta = CATALOG.getProjectMeta(p);
      if (meta.tier === 'archive') archive.push(p);
      else core.push(p);
    });

    if (core.length === 0 && archive.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1">
          <div class="empty-state-icon">${ICONS.search}</div>
          <p>No projects match your search.</p>
        </div>
      `;
      if (archiveSection) archiveSection.innerHTML = '';
      return;
    }

    container.innerHTML = core.length > 0
      ? core.map(p => renderProjectCard(p, ctx)).join('')
      : '';

    if (archiveSection) {
      if (archive.length === 0) {
        archiveSection.innerHTML = '';
      } else {
        archiveSection.innerHTML = `
          <h2 class="archive-heading">Earlier Work &amp; Explorations</h2>
          <div class="archive-list">
            ${archive.map(p => {
              const href = CATALOG.buildUrl('project.html', { id: p.id, domain: ctx.domain });
              return `
                <a href="${href}" class="archive-row">
                  <span class="archive-year">${p.date}</span>
                  <span class="archive-title">${p.title}</span>
                  <span class="archive-summary">${p.summary}</span>
                </a>
              `;
            }).join('')}
          </div>
        `;
      }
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
