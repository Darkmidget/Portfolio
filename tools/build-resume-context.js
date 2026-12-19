#!/usr/bin/env node
/*
  Compile role-tailored resume JSON and AI context packs from the portfolio.

  Usage:
    node tools/build-resume-context.js --role <role-id>
    node tools/build-resume-context.js --all
    node tools/build-resume-context.js --all --out scratch/resume-context --include-content

  Reads:
    src/data/career.js
    src/data/projects.js
    src/data/roles.json
    src/data/projects/<id>/spec.js (via manifest.json)
    Secrets/resume-private.json (optional, gitignored)
*/
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const DEFAULT_OUT = path.join(ROOT, 'scratch', 'resume-context');

function parseArgs(argv) {
  const opts = { role: null, all: false, out: DEFAULT_OUT, includeContent: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--all') opts.all = true;
    else if (a === '--include-content') opts.includeContent = true;
    else if (a === '--role' && argv[i + 1]) opts.role = argv[++i];
    else if (a === '--out' && argv[i + 1]) opts.out = path.resolve(argv[++i]);
  }
  if (!opts.all && !opts.role) opts.all = true;
  return opts;
}

function loadSandboxScript(relPath, extraGlobals = {}) {
  const sandbox = { window: {}, module: { exports: {} }, ...extraGlobals };
  sandbox.window = sandbox;
  const code = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  vm.runInNewContext(code, sandbox, { filename: relPath });
  return sandbox;
}

function matchesRole(itemRoles, roleId) {
  if (!Array.isArray(itemRoles) || itemRoles.length === 0) return true;
  return itemRoles.includes('all') || itemRoles.includes(roleId);
}

function loadAllData() {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/projects/manifest.json'), 'utf8'));
  const rolesConfig = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/roles.json'), 'utf8'));
  const careerSandbox = loadSandboxScript('src/data/career.js');
  const career = careerSandbox.CAREER_DATA;

  const projectGlobals = {};
  const projects = [];
  for (const entry of manifest.projects) {
    const specSandbox = loadSandboxScript(path.posix.join('src/data/projects', entry));
    const key = Object.keys(specSandbox).find((k) => k.startsWith('PROJECT_'));
    if (key && specSandbox[key]) {
      projectGlobals[key] = specSandbox[key];
      projects.push(specSandbox[key]);
    }
  }

  const portfolioSandbox = { window: {}, ...projectGlobals };
  portfolioSandbox.window = portfolioSandbox;
  const projectsCode = fs.readFileSync(path.join(ROOT, 'src/data/projects.js'), 'utf8') + '\n;window.PORTFOLIO_DATA = PORTFOLIO_DATA;';
  vm.runInNewContext(projectsCode, portfolioSandbox, { filename: 'src/data/projects.js' });
  const portfolio = portfolioSandbox.PORTFOLIO_DATA;

  const privatePath = path.join(ROOT, 'Secrets', 'resume-private.json');
  let privateData = {};
  if (fs.existsSync(privatePath)) {
    try {
      privateData = JSON.parse(fs.readFileSync(privatePath, 'utf8'));
    } catch (e) {
      console.warn(`Warning: could not parse Secrets/resume-private.json: ${e.message}`);
    }
  }

  return { career, portfolio, projects, roles: rolesConfig.roles || [], privateData };
}

function buildRoleResume(role, data, includeContent) {
  const { career, portfolio, projects, privateData } = data;
  const roleId = role.id;
  const contact = { ...career.contact, ...privateData };
  const profile = career.profiles[role.profileKey] || career.profiles.multidisciplinary;

  const education = career.education.filter((ed) => {
    if (ed.id === 'huayi') return Boolean(role.includeSecondarySchool);
    return matchesRole(ed.roles, roleId);
  });

  const experience = career.experience
    .filter((exp) => matchesRole(exp.roles, roleId))
    .map((exp) => ({
      ...exp,
      bullets: (exp.bullets || []).filter((b) => matchesRole(b.roles, roleId))
    }));

  const byId = new Map(projects.map((p) => [p.id, p]));
  const selectedProjects = [];
  const cap = typeof role.maxProjects === 'number' ? role.maxProjects : 3;
  for (const pid of role.featuredProjects || []) {
    if (selectedProjects.length >= cap) break;
    const p = byId.get(pid);
    if (!p) continue;
    const res = p.resume || {};
    const bullets = (res.bullets || []).filter((b) => matchesRole(b.roles, roleId));
    const entry = {
      id: p.id,
      title: p.title,
      org: res.org || p.title,
      roleTitle: res.roleTitle || '',
      period: res.period || p.date,
      summary: p.summary,
      specs: p.specs || {},
      bullets: bullets.length > 0 ? bullets : [{ lead: '', text: p.summary }],
      url: `${contact.portfolioUrl}project.html?id=${p.id}`
    };
    if (includeContent && p.contentFile) {
      const mdPath = path.join(ROOT, p.contentFile);
      if (fs.existsSync(mdPath)) {
        entry.contentExcerpt = fs.readFileSync(mdPath, 'utf8').split('\n').slice(0, 40).join('\n');
      }
    }
    selectedProjects.push(entry);
  }

  const leadership = career.leadership
    .filter((l) => matchesRole(l.roles, roleId))
    .map((l) => ({
      ...l,
      bullets: (l.bullets || []).filter((b) => matchesRole(b.roles, roleId))
    }));

  const awards = career.awards
    .map((grp) => {
      if (grp.category === 'Global Exposure' && !role.includeGlobalExposure) return null;
      const items = (grp.items || []).filter((it) => matchesRole(it.roles, roleId));
      return items.length > 0 ? { category: grp.category, items } : null;
    })
    .filter(Boolean);

  const skillsByCategory = {};
  for (const cat of role.skillCategories || []) {
    const items = portfolio.skills
      .filter((s) => s.category === cat && matchesRole(s.roles, roleId))
      .map((s) => s.name);
    if (items.length > 0) skillsByCategory[cat] = items;
  }

  return {
    roleId,
    roleLabel: role.label,
    contact,
    profile,
    education,
    experience,
    projects: selectedProjects,
    leadership,
    awards,
    skills: skillsByCategory
  };
}

function formatContextMarkdown(res) {
  const lines = [];
  lines.push(`# Resume Context Pack: ${res.roleLabel} (\`${res.roleId}\`)`);
  lines.push('');
  lines.push('> Use ONLY the verified facts, metrics, and dates below when tailoring a resume or cover letter to a Job Description.');
  lines.push('');
  lines.push('## Contact');
  lines.push(`- Name: ${res.contact.fullName}`);
  lines.push(`- Email: ${res.contact.email}`);
  lines.push(`- LinkedIn: ${res.contact.linkedin}`);
  lines.push(`- Portfolio: ${res.contact.portfolio}`);
  if (res.contact.phone) lines.push(`- Phone: ${res.contact.phone}`);
  lines.push(`- Location: ${res.contact.location}`);
  lines.push('');
  lines.push('## Profile');
  lines.push(`**${res.profile.headline}** — ${res.profile.summary}`);
  lines.push('');
  lines.push('## Education');
  for (const ed of res.education) {
    lines.push(`- **${ed.institution}** — ${ed.degree} (${ed.period}, ${ed.location})`);
    for (const b of ed.bullets || []) lines.push(`  - ${b}`);
  }
  lines.push('');
  lines.push('## Work Experience');
  for (const exp of res.experience) {
    lines.push(`### ${exp.company} — ${exp.role} (${exp.period}, ${exp.location})`);
    for (const b of exp.bullets) {
      lines.push(`- ${b.lead ? `**${b.lead}:** ` : ''}${b.text}`);
    }
    lines.push('');
  }
  if (res.projects.length > 0) {
    lines.push('## Selected Projects');
    for (const p of res.projects) {
      lines.push(`### ${p.org}${p.roleTitle ? ` — ${p.roleTitle}` : ''} (${p.period})`);
      lines.push(`URL: ${p.url}`);
      for (const b of p.bullets) {
        lines.push(`- ${b.lead ? `**${b.lead}:** ` : ''}${b.text}`);
      }
      if (p.contentExcerpt) {
        lines.push('');
        lines.push('```markdown');
        lines.push(p.contentExcerpt);
        lines.push('```');
      }
      lines.push('');
    }
  }
  lines.push('## Co-Curricular / Leadership');
  for (const l of res.leadership) {
    lines.push(`### ${l.organization} — ${l.role} (${l.period}, ${l.location})`);
    for (const b of l.bullets) {
      lines.push(`- ${b.lead ? `**${b.lead}:** ` : ''}${b.text}`);
    }
    lines.push('');
  }
  lines.push('## Awards & Activities');
  for (const grp of res.awards) {
    lines.push(`- **${grp.category}:** ${grp.items.map((i) => i.text).join(' | ')}`);
  }
  lines.push('');
  lines.push('## Skills');
  for (const [cat, items] of Object.entries(res.skills)) {
    lines.push(`- **${cat}:** ${items.join(', ')}`);
  }
  lines.push('');
  return lines.join('\n');
}

function formatMasterContext(data) {
  const { career, projects } = data;
  const lines = [];
  lines.push('# Master Portfolio & Career Context');
  lines.push('');
  lines.push(`Total projects: ${projects.length}`);
  lines.push('');
  lines.push('## All Projects Quick Reference');
  for (const p of projects) {
    lines.push(`- **${p.title}** (\`${p.id}\`, ${p.date}, ${p.category}): ${p.summary}`);
    const specPairs = Object.entries(p.specs || {}).slice(0, 5).map(([k, v]) => `${k}: ${v}`);
    if (specPairs.length > 0) lines.push(`  - Specs: ${specPairs.join(' | ')}`);
  }
  lines.push('');
  lines.push('## Career & Education');
  for (const ed of career.education) lines.push(`- ${ed.institution} — ${ed.degree} (${ed.period})`);
  for (const exp of career.experience) lines.push(`- ${exp.company} — ${exp.role} (${exp.period})`);
  for (const l of career.leadership) lines.push(`- ${l.organization} — ${l.role} (${l.period})`);
  lines.push('');
  return lines.join('\n');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const data = loadAllData();
  fs.mkdirSync(opts.out, { recursive: true });

  const targets = opts.all
    ? data.roles
    : data.roles.filter((r) => r.id === opts.role);

  if (targets.length === 0) {
    console.error(`Unknown role "${opts.role}". Available: ${data.roles.map((r) => r.id).join(', ')}`);
    process.exit(1);
  }

  for (const role of targets) {
    const resolved = buildRoleResume(role, data, opts.includeContent);
    const jsonPath = path.join(opts.out, `${role.id}.resume.json`);
    const mdPath = path.join(opts.out, `${role.id}.context.md`);
    fs.writeFileSync(jsonPath, JSON.stringify(resolved, null, 2) + '\n', 'utf8');
    fs.writeFileSync(mdPath, formatContextMarkdown(resolved), 'utf8');

    const skillCount = Object.values(resolved.skills).reduce((n, arr) => n + arr.length, 0);
    const bulletCount = resolved.experience.reduce((n, e) => n + e.bullets.length, 0) +
      resolved.projects.reduce((n, p) => n + p.bullets.length, 0);
    console.log(`[${role.id}] projects=${resolved.projects.length} bullets=${bulletCount} skills=${skillCount} -> ${path.relative(ROOT, mdPath)}`);
  }

  const masterPath = path.join(opts.out, 'master-context.md');
  fs.writeFileSync(masterPath, formatMasterContext(data), 'utf8');
  console.log(`[master] projects=${data.projects.length} -> ${path.relative(ROOT, masterPath)}`);
}

main();
