/* Project Data Renderers */

/**
 * Render a single project card
 */
function renderProjectCard(project, ctx = {}) {
  const statusClass = project.status.replace(/\s+/g, '-');
  const placeholder = `<div class="placeholder-icon">${ICONS.code}</div>`;
  const thumbnailHtml = project.thumbnail
    ? `<img src="${project.thumbnail}" alt="${project.title}" loading="lazy"${project.thumbnailFit === 'contain' ? ' class="fit-contain"' : ''} onerror="this.outerHTML=this.dataset.fallback" data-fallback='${placeholder.replace(/'/g, '&#39;')}'>`
    : placeholder;

  const href = window.CATALOG
    ? CATALOG.buildUrl('project.html', { id: project.id, domain: ctx.domain })
    : `project.html?id=${project.id}`;

  const statusHtml = project.status !== 'completed'
    ? `<span class="badge badge-status ${statusClass}"><span class="dot"></span>${project.status.replace('-', ' ')}</span>`
    : `<span class="text-muted" style="font-size:0.78rem;flex-shrink:0;">${project.date}</span>`;

  const tagsHtml = project.tags.slice(0, 3).map(tag =>
    `<span class="badge badge-tag">${tag}</span>`
  ).join('');

  return `
    <a href="${href}" class="project-card">
      <div class="project-card-thumb">${thumbnailHtml}</div>
      <div class="project-card-body">
        <div class="project-card-header">
          <h3 class="project-card-title">${project.title}</h3>
          ${statusHtml}
        </div>
        <p class="project-card-summary">${project.summary}</p>
        <div class="project-card-footer">
          <div class="project-card-tags">${tagsHtml}</div>
          <span class="text-muted" style="font-size:0.78rem;">${project.category}</span>
        </div>
      </div>
    </a>
  `;
}

/**
 * Render Project Detail Page
 */
async function renderProjectDetail() {
  const container = document.getElementById('project-detail');
  if (!container) return;

  const ctx = window.CATALOG ? CATALOG.getUrlContext() : { id: new URLSearchParams(window.location.search).get('id'), domain: 'all' };
  const projectId = ctx.id;

  if (!projectId) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">${ICONS.code}</div><p>Project not found. <a href="projects.html">Browse all projects</a></p></div>`;
    return;
  }

  const project = PORTFOLIO_DATA.projects.find(p => p.id === projectId);
  if (!project) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">${ICONS.code}</div><p>Project "${projectId}" not found. <a href="projects.html">Browse all projects</a></p></div>`;
    return;
  }

  // Load content from external file if specified
  let content = project.content || '';
  if (project.contentFile) {
    try {
      // no-cache = revalidate with the server, so edits show up right after a push
      const res = await fetch(project.contentFile, { cache: 'no-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      content = await res.text();
    } catch (e) {
      console.error('Failed to load project content from:', project.contentFile, e);
      content = '> [!ERROR]\n> The write-up for this project could not be loaded. Please refresh the page.';
    }
  }

  const meta = window.CATALOG ? CATALOG.getProjectMeta(project) : {
    ownership: project.ownership || ''
  };

  const backHref = window.CATALOG
    ? CATALOG.buildUrl('projects.html', { domain: ctx.domain, q: ctx.q })
    : 'projects.html';
  const domainLabel = window.CATALOG && CATALOG.DOMAIN_LABELS[ctx.domain]
    ? CATALOG.DOMAIN_LABELS[ctx.domain]
    : 'Projects';
  const backLabel = ctx.domain && ctx.domain !== 'all' ? `${domainLabel} Projects` : 'Projects';

  const statusClass = project.status.replace(/\s+/g, '-');
  const linkDefs = window.CATALOG ? CATALOG.LINK_DEFS : [
    { key: 'github', label: 'GitHub', icon: 'github', variant: 'btn-outline' },
    { key: 'demo', label: 'Live Demo', icon: 'link', variant: 'btn-primary' },
    { key: 'paper', label: 'Paper', icon: 'paper', variant: 'btn-outline' },
    { key: 'other', label: 'Link', icon: 'link', variant: 'btn-outline' }
  ];
  const linksHtml = [];
  if (project.links) {
    linkDefs.forEach(def => {
      if (project.links[def.key]) {
        linksHtml.push(`<a href="${project.links[def.key]}" target="_blank" rel="noopener noreferrer" class="btn ${def.variant} btn-sm">${ICONS[def.icon] || ICONS.link} ${def.label}</a>`);
      }
    });
  }

  const tagsHtml = project.tags.map(t => `<span class="badge badge-tag">${t}</span>`).join('');
  const coverHtml = project.thumbnail ? `<img src="${project.thumbnail}" alt="${project.title}" class="project-detail-cover" onerror="this.remove()">` : '';

  // Render structured specs if available (collapse beyond 6 items)
  let specsHtml = '';
  if (project.specs && Object.keys(project.specs).length > 0) {
    const entries = Object.entries(project.specs);
    const specItems = entries.map(([label, value], idx) => `
      <div class="spec-item${idx >= 6 ? ' spec-item-extra' : ''}">
        <span class="spec-label">${label}</span>
        <span class="spec-value">${value}</span>
      </div>
    `).join('');
    const toggleHtml = entries.length > 6
      ? `<button type="button" class="specs-toggle" id="specs-toggle-btn" aria-expanded="false">Show all ${entries.length} specifications</button>`
      : '';
    specsHtml = `
      <div class="project-specs" id="project-specs">
        <div class="project-specs-head">
          <h3>Quick Specs</h3>
          ${toggleHtml}
        </div>
        <div class="specs-grid">
          ${specItems}
        </div>
      </div>
    `;
  }

  // Adjacent Projects (minimal prev / next)
  const navInfo = window.CATALOG
    ? CATALOG.getAdjacentProjects(PORTFOLIO_DATA.projects, project.id, ctx.domain)
    : { prev: null, next: null };

  const pagerHtml = (navInfo.prev || navInfo.next) ? `
    <nav class="project-pager" aria-label="Project navigation">
      ${navInfo.prev
        ? `<a href="${CATALOG.buildUrl('project.html', { id: navInfo.prev.id, domain: ctx.domain })}" class="pager-link pager-prev">
            <span class="pager-dir">${ICONS.chevronLeft} Previous</span>
            <span class="pager-title">${navInfo.prev.title}</span>
          </a>`
        : '<div></div>'}
      ${navInfo.next
        ? `<a href="${CATALOG.buildUrl('project.html', { id: navInfo.next.id, domain: ctx.domain })}" class="pager-link pager-next">
            <span class="pager-dir">Next ${ICONS.chevronRight}</span>
            <span class="pager-title">${navInfo.next.title}</span>
          </a>`
        : '<div></div>'}
    </nav>
  ` : '';

  document.title = `${project.title} | Vincent Ho`;

  container.innerHTML = `
    <div class="reading-progress" id="reading-progress" aria-hidden="true"></div>
    <div class="container project-detail-container">
      <div class="project-detail-header">
        <a href="${backHref}" class="project-detail-back">${ICONS.back} ${backLabel}</a>
        <h1 class="project-detail-title">${project.title}</h1>
        ${project.summary ? `<p class="project-detail-lead">${project.summary}</p>` : ''}
        <div class="project-detail-meta">
          ${project.status !== 'completed' ? `<span class="badge badge-status ${statusClass}"><span class="dot"></span>${project.status.replace('-', ' ')}</span>` : ''}
          <span class="project-detail-meta-item">${ICONS.calendar} ${project.date}</span>
          <span class="project-detail-meta-item">${ICONS.folder} ${project.category}</span>
          ${meta.ownership ? `<span class="project-detail-meta-item">${meta.ownership}</span>` : ''}
        </div>
        <div class="project-detail-tags">${tagsHtml}</div>
        ${linksHtml.length > 0 ? `<div class="project-detail-links">${linksHtml.join('')}</div>` : ''}
      </div>

      <div class="project-detail-layout">
        <div class="project-detail-main">
          ${coverHtml}
          ${specsHtml}
          <details class="project-toc-mobile" id="project-toc-mobile">
            <summary>${ICONS.list} On this page</summary>
            <nav class="project-toc-nav" id="project-toc-mobile-nav"></nav>
          </details>
          <div class="markdown-content">
            ${parseMarkdown(content)}
          </div>
          ${pagerHtml}
        </div>
        <aside class="project-toc-aside" id="project-toc-aside" aria-label="On this page">
          <div class="project-toc-rail">
            <div class="project-toc-header">
              <span>On this page</span>
              <span class="project-toc-time" id="project-read-time"></span>
            </div>
            <nav class="project-toc-nav" id="project-toc-nav"></nav>
          </div>
        </aside>
      </div>
    </div>
  `;

  // Specs collapse toggle
  const specsBox = document.getElementById('project-specs');
  const specsToggle = document.getElementById('specs-toggle-btn');
  if (specsBox && specsToggle) {
    specsToggle.addEventListener('click', () => {
      const expanded = specsBox.classList.toggle('expanded');
      specsToggle.setAttribute('aria-expanded', String(expanded));
      specsToggle.textContent = expanded ? 'Show fewer specs' : `Show all ${Object.keys(project.specs).length} specs`;
    });
  }

  const md = container.querySelector('.markdown-content');
  // The cover photo is already shown above: don't repeat it as the write-up's first image
  const firstImg = md.querySelector('img');
  if (firstImg && project.thumbnail && decodeURI(firstImg.getAttribute('src') || '') === decodeURI(project.thumbnail)) {
    const holder = firstImg.parentElement;
    firstImg.remove();
    if (holder && holder.tagName === 'P' && !holder.textContent.trim() && !holder.children.length) holder.remove();
  }

  // Build Storyboard TOC & Proof Jumps
  _initStoryboardNav(md);

  // Equations (KaTeX) and diagrams (Mermaid) are loaded only if this page uses them
  await enhanceMarkdown(md);

  // Jump to #section links after the content exists
  if (window.location.hash) {
    const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    if (target) target.scrollIntoView();
  }
}

function _initStoryboardNav(md) {
  if (!md) return;

  // Reading time
  const words = (md.textContent || '').trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 220));
  const timeEl = document.getElementById('project-read-time');
  if (timeEl) timeEl.textContent = `~${mins} min read`;

  // Collect headings (h2, plus h3 if few h2s)
  const h2s = Array.from(md.querySelectorAll('h2[id]'));
  const headings = h2s.length >= 3
    ? h2s
    : Array.from(md.querySelectorAll('h2[id], h3[id]')).slice(0, 24);

  const tocHtml = headings.map(h => {
    const cls = h.tagName === 'H3' ? 'toc-link toc-sub' : 'toc-link';
    return `<a href="#${h.id}" class="${cls}" data-target="${h.id}">${h.textContent}</a>`;
  }).join('');

  const desktopNav = document.getElementById('project-toc-nav');
  const mobileNav = document.getElementById('project-toc-mobile-nav');
  const aside = document.getElementById('project-toc-aside');
  const mobileBox = document.getElementById('project-toc-mobile');

  if (headings.length < 2) {
    if (aside) aside.style.display = 'none';
    if (mobileBox) mobileBox.style.display = 'none';
  } else {
    if (desktopNav) desktopNav.innerHTML = tocHtml;
    if (mobileNav) mobileNav.innerHTML = tocHtml;
  }

  // Proof quick-jumps
  const jumpsEl = document.getElementById('proof-jumps');
  if (jumpsEl) {
    const jumps = [];
    const firstVideo = md.querySelector('video');
    if (firstVideo) {
      if (!firstVideo.id) firstVideo.id = 'demo-video';
      jumps.push({ id: firstVideo.id, label: 'Watch Demo Video', icon: 'video' });
    }
    const matchHeading = (re, label, icon) => {
      const h = headings.find(el => re.test(el.textContent));
      if (h) jumps.push({ id: h.id, label, icon });
    };
    matchHeading(/architecture|how it works|system/i, 'Architecture', 'layers');
    matchHeading(/decision|trade-off|adaptation|pivot/i, 'Decisions & Adaptations', 'spark');
    matchHeading(/result|performance|evaluation/i, 'Verified Results', 'check');

    if (jumps.length > 0) {
      jumpsEl.innerHTML = jumps.map(j =>
        `<a href="#${j.id}" class="proof-jump-pill">${ICONS[j.icon] || ''} ${j.label}</a>`
      ).join('');
    }
  }

  // Scroll-spy for active TOC item
  if (headings.length >= 2 && 'IntersectionObserver' in window) {
    const links = Array.from(document.querySelectorAll('.toc-link'));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          links.forEach(l => l.classList.toggle('active', l.dataset.target === entry.target.id));
        }
      });
    }, { rootMargin: '-80px 0px -70% 0px', threshold: 0 });
    headings.forEach(h => observer.observe(h));
  }

  // Reading progress bar
  const bar = document.getElementById('reading-progress');
  if (bar) {
    window.addEventListener('scroll', () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
      bar.style.width = pct + '%';
    }, { passive: true });
  }
}

if (typeof window !== 'undefined') {
  window.renderProjectCard = renderProjectCard;
  window.renderProjectDetail = renderProjectDetail;
}
