/* Project Data Renderers */

/**
 * Render a single project card
 */
function renderProjectCard(project) {
  const statusClass = project.status.replace(/\s+/g, '-');
  const placeholder = `<div class="placeholder-icon">${ICONS.code}</div>`;
  // If the image is missing, swap in the placeholder instead of a broken-image icon
  const thumbnailHtml = project.thumbnail
    ? `<img src="${project.thumbnail}" alt="${project.title}" loading="lazy"${project.thumbnailFit === 'contain' ? ' class="fit-contain"' : ''} onerror="this.outerHTML=this.dataset.fallback" data-fallback='${placeholder.replace(/'/g, '&#39;')}'>`
    : placeholder;

  const tagsHtml = project.tags.slice(0, 3).map(tag =>
    `<span class="badge badge-tag">${tag}</span>`
  ).join('');

  return `
    <a href="project.html?id=${project.id}" class="project-card">
      <div class="project-card-thumb">${thumbnailHtml}</div>
      <div class="project-card-body">
        <div class="project-card-header">
          <h3 class="project-card-title">${project.title}</h3>
          <span class="badge badge-status ${statusClass}">
            <span class="dot"></span>
            ${project.status.replace('-', ' ')}
          </span>
        </div>
        <p class="project-card-summary">${project.summary}</p>
        <div class="project-card-footer">
          <div class="project-card-tags">${tagsHtml}</div>
          <span class="text-muted" style="font-size:0.8rem;">${project.date}</span>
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

  const urlParams = new URLSearchParams(window.location.search);
  const projectId = urlParams.get('id');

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

  const statusClass = project.status.replace(/\s+/g, '-');
  const linksHtml = [];
  if (project.links.github) linksHtml.push(`<a href="${project.links.github}" target="_blank" class="btn btn-outline btn-sm">${ICONS.github} GitHub</a>`);
  if (project.links.demo) linksHtml.push(`<a href="${project.links.demo}" target="_blank" class="btn btn-primary btn-sm">${ICONS.link} Live Demo</a>`);
  if (project.links.other) linksHtml.push(`<a href="${project.links.other}" target="_blank" class="btn btn-outline btn-sm">${ICONS.link} Link</a>`);

  const tagsHtml = project.tags.map(t => `<span class="badge badge-tag">${t}</span>`).join('');
  const coverHtml = project.thumbnail ? `<img src="${project.thumbnail}" alt="${project.title}" class="project-detail-cover" onerror="this.remove()">` : '';

  // Render structured specs if available
  let specsHtml = '';
  if (project.specs && Object.keys(project.specs).length > 0) {
    const specItems = Object.entries(project.specs).map(([label, value]) => `
      <div class="spec-item">
        <span class="spec-label">${label}</span>
        <span class="spec-value">${value}</span>
      </div>
    `).join('');
    specsHtml = `
      <div class="project-specs">
        <h3>Quick Specs</h3>
        <div class="specs-grid">
          ${specItems}
        </div>
      </div>
    `;
  }

  document.title = `${project.title} | Vincent Ho`;

  container.innerHTML = `
    <div class="container">
      <div class="project-detail-header">
        <a href="projects.html" class="project-detail-back">${ICONS.back} Back to Projects</a>
        <h1 class="project-detail-title">${project.title}</h1>
        <div class="project-detail-meta">
          <span class="badge badge-status ${statusClass}"><span class="dot"></span>${project.status.replace('-', ' ')}</span>
          <span class="project-detail-meta-item">${ICONS.calendar} ${project.date}</span>
          <span class="project-detail-meta-item">${ICONS.folder} ${project.category}</span>
        </div>
        <div class="project-detail-tags">${tagsHtml}</div>
        ${linksHtml.length > 0 ? `<div class="project-detail-links">${linksHtml.join('')}</div>` : ''}
      </div>
      ${coverHtml}
      ${specsHtml}
      <div class="markdown-content">
        ${parseMarkdown(content)}
      </div>
    </div>
  `;

  const md = container.querySelector('.markdown-content');
  // The cover photo is already shown above: don't repeat it as the write-up's first image
  const firstImg = md.querySelector('img');
  if (firstImg && project.thumbnail && decodeURI(firstImg.getAttribute('src') || '') === decodeURI(project.thumbnail)) {
    const holder = firstImg.parentElement;
    firstImg.remove();
    if (holder && holder.tagName === 'P' && !holder.textContent.trim() && !holder.children.length) holder.remove();
  }

  // Equations (KaTeX) and diagrams (Mermaid) are loaded only if this page uses them
  await enhanceMarkdown(md);

  // Jump to #section links after the content exists
  if (window.location.hash) {
    const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    if (target) target.scrollIntoView();
  }
}

if (typeof window !== 'undefined') {
  window.renderProjectCard = renderProjectCard;
  window.renderProjectDetail = renderProjectDetail;
}
