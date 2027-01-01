/* ========================================
   Project Catalog & Navigation Model (catalog.js)
   ======================================== */

(function () {
  const DOMAIN_ORDER = ['robotics', 'embedded-hw', 'semiconductor-rf', 'software-ai'];

  const DOMAIN_LABELS = {
    all: 'All',
    robotics: 'Robotics',
    'embedded-hw': 'Hardware & Embedded',
    'semiconductor-rf': 'Semiconductor & RF',
    'software-ai': 'Software'
  };

  const LINK_DEFS = [
    { key: 'github', label: 'GitHub', icon: 'github', variant: 'btn-outline' },
    { key: 'demo', label: 'Live Demo', icon: 'link', variant: 'btn-primary' },
    { key: 'paper', label: 'Paper', icon: 'paper', variant: 'btn-outline' },
    { key: 'video', label: 'Video', icon: 'video', variant: 'btn-outline' },
    { key: 'slides', label: 'Slides', icon: 'layers', variant: 'btn-outline' },
    { key: 'other', label: 'Link', icon: 'link', variant: 'btn-outline' }
  ];

  const SKILL_TOKEN_MAP = {
    'ros 2 (humble)': 'ros',
    'behavior trees (bt.cpp / groot2 / pytrees)': 'behavior tree',
    'mppi / lqr control': 'mppi',
    'analog bjt circuits': 'bjt',
    'verilog / fpga (vivado)': 'fpga',
    'esp32 / arduino': 'arduino',
    'raspberry pi / hailo-8': 'raspberry pi',
    'hardware-in-the-loop (hil)': 'hil',
    'silvaco tcad (atlas / deckbuild)': 'silvaco',
    'cst studio suite': 'cst studio',
    'antenna magus': 'antenna',
    'em simulation': 'cst studio',
    'plasma etch apc': 'plasma',
    'autodesk fusion 360': 'fusion 360',
    'git / github': 'github',
    'javascript / html / css': 'javascript',
    'yolov8 / 3d perception': 'yolo'
  };

  function getDomains() {
    return Array.isArray(window.PORTFOLIO_ROLES) ? window.PORTFOLIO_ROLES : [];
  }

  function getDomainById(domainId) {
    if (!domainId || domainId === 'all') return null;
    return getDomains().find((d) => d.id === domainId) || null;
  }

  function getPublicDomains() {
    const domains = getDomains();
    const list = [{ id: 'all', label: DOMAIN_LABELS.all }];
    DOMAIN_ORDER.forEach((id) => {
      const d = domains.find((item) => item.id === id);
      if (d) list.push({ id: d.id, label: DOMAIN_LABELS[d.id] || d.label });
    });
    return list;
  }

  function getUrlContext(search) {
    const params = new URLSearchParams(typeof search === 'string' ? search : window.location.search);
    const rawDomain = params.get('domain') || params.get('role') || 'all';
    const validDomain = rawDomain === 'all' || Boolean(getDomainById(rawDomain)) ? rawDomain : 'all';
    return {
      id: params.get('id') || '',
      domain: validDomain,
      q: params.get('q') || '',
      featured: params.get('featured') === '1'
    };
  }

  function buildUrl(page, ctx = {}) {
    const params = new URLSearchParams();
    if (ctx.id) params.set('id', ctx.id);
    if (ctx.domain && ctx.domain !== 'all') params.set('domain', ctx.domain);
    if (ctx.q) params.set('q', ctx.q);
    if (ctx.featured) params.set('featured', '1');
    const qs = params.toString();
    return qs ? `${page}?${qs}` : page;
  }

  function syncUrlContext(ctx) {
    if (typeof window === 'undefined' || !window.history || !window.history.replaceState) return;
    const file = (window.location.pathname.split('/').pop() || 'index.html');
    window.history.replaceState(null, '', buildUrl(file, ctx));
  }

  function getProjectMeta(project) {
    if (!project) return null;
    const domainSet = new Set();
    if (Array.isArray(project.roles)) project.roles.forEach((r) => domainSet.add(r));
    if (project.resume && Array.isArray(project.resume.roles)) {
      project.resume.roles.forEach((r) => domainSet.add(r));
    }
    getDomains().forEach((d) => {
      if (Array.isArray(d.featuredProjects) && d.featuredProjects.includes(project.id)) {
        domainSet.add(d.id);
      }
    });
    const career = window.CAREER_DATA;
    if (career) {
      (career.experience || []).forEach((exp) => {
        if (exp.projectId === project.id && Array.isArray(exp.roles)) {
          exp.roles.forEach((r) => domainSet.add(r));
        }
      });
    }

    const specs = project.specs || {};
    const ownership = project.ownership || specs['My Role'] || project.resume?.roleTitle || '';
    const outcome = project.outcome || specs['Result'] || specs['Rank'] || specs['Awards'] || '';
    const evidence = Array.isArray(project.evidence) ? project.evidence : [];

    const parts = [
      project.title,
      project.summary,
      project.category,
      ownership,
      outcome,
      ...(project.tags || []),
      ...evidence,
      ...Object.keys(specs),
      ...Object.values(specs),
      ...(project.resume?.bullets || []).flatMap((b) => [b.lead || '', b.text || ''])
    ];

    return {
      domains: Array.from(domainSet),
      ownership,
      outcome,
      evidence,
      searchHaystack: parts.filter(Boolean).join(' ').toLowerCase()
    };
  }

  function matchesDomain(project, domainId) {
    if (!domainId || domainId === 'all') return true;
    const meta = getProjectMeta(project);
    if (domainId === 'multidisciplinary') {
      return meta.domains.includes('multidisciplinary') || Boolean(project.featured);
    }
    return meta.domains.includes(domainId);
  }

  function sortProjects(projects) {
    const dateVal = typeof window._projectDateValue === 'function' ? window._projectDateValue : () => 0;
    return (projects || []).slice().sort((a, b) => dateVal(b) - dateVal(a));
  }

  function getHomepageFeatured(projects, domainId) {
    const matching = (projects || []).filter((p) => matchesDomain(p, domainId));
    const sorted = sortProjects(matching);
    const featured = sorted.filter((p) => Boolean(p.featured));
    const limit = (!domainId || domainId === 'all') ? 6 : 4;
    if (featured.length >= limit) return featured.slice(0, limit);
    const rest = sorted.filter((p) => !p.featured);
    return sortProjects(featured.concat(rest).slice(0, limit));
  }

  function getSkillProjectMatches(projects, skillName) {
    const raw = String(skillName || '').toLowerCase().trim();
    const token = SKILL_TOKEN_MAP[raw] || raw.split('/')[0].split('(')[0].trim();
    const matched = (projects || []).filter((p) => {
      const meta = getProjectMeta(p);
      return meta.searchHaystack.includes(token);
    });
    return {
      count: matched.length,
      query: token,
      projectIds: matched.map((p) => p.id)
    };
  }

  function getAdjacentProjects(projects, projectId, domainId) {
    const pool = sortProjects(
      (projects || []).filter((p) => matchesDomain(p, domainId))
    );

    const index = pool.findIndex((p) => p.id === projectId);
    const prev = index > 0 ? pool[index - 1] : null;
    const next = index >= 0 && index < pool.length - 1 ? pool[index + 1] : null;

    return { prev, next, index, total: pool.length };
  }

  function getMilestones(domainId) {
    const career = window.CAREER_DATA;
    if (!career) return [];
    const items = [];
    const domainMatch = (domains) => {
      if (!domainId || domainId === 'all') return true;
      if (!Array.isArray(domains) || domains.length === 0) return true;
      return domains.includes('all') || domains.includes(domainId);
    };

    (career.experience || []).forEach((exp) => {
      if (domainMatch(exp.roles)) {
        items.push({
          period: exp.period,
          title: `${exp.role} — ${exp.company}`,
          detail: exp.bullets?.[0]?.text || '',
          projectId: exp.projectId || ''
        });
      }
    });

    (career.leadership || []).forEach((lead) => {
      if (domainMatch(lead.roles)) {
        items.push({
          period: lead.period,
          title: `${lead.role} — ${lead.organization}`,
          detail: lead.bullets?.[1]?.text || lead.bullets?.[0]?.text || '',
          projectId: lead.projectId || ''
        });
      }
    });

    (career.awards || []).forEach((group) => {
      if (group.category === 'Global Exposure' || group.category === 'Institutional Honors') return;
      (group.items || []).forEach((aw) => {
        if (domainMatch(aw.roles)) {
          items.push({
            period: aw.year || '',
            title: aw.text,
            detail: group.category,
            projectId: aw.projectId || ''
          });
        }
      });
    });

    return items;
  }

  window.CATALOG = {
    DOMAIN_ORDER,
    DOMAIN_LABELS,
    LINK_DEFS,
    getDomains,
    getDomainById,
    getPublicDomains,
    getUrlContext,
    buildUrl,
    syncUrlContext,
    getProjectMeta,
    matchesDomain,
    sortProjects,
    getHomepageFeatured,
    getSkillProjectMatches,
    getAdjacentProjects,
    getMilestones
  };
})();
