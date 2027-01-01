#!/usr/bin/env node
/*
  Validate every project before you push.

    node tools/check_projects.js

  Catches the problems that break the live site but not your laptop:
    - spec.js that fails to load, or a missing required field
    - project folders not listed in manifest.json (they would never show)
    - missing thumbnail / content.md / images / videos referenced in content.md
    - WRONG FILENAME CASE: Windows ignores case, GitHub Pages does not, so
      "Cover.PNG" vs "cover.png" works locally and 404s online
  Exit code 1 if there are errors (warnings don't fail).
*/
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const PROJ = path.join(ROOT, 'src', 'data', 'projects');
let errors = 0;
let warnings = 0;
const err = (id, msg) => { errors++; console.log(`  ✗ [${id}] ${msg}`); };
const warn = (id, msg) => { warnings++; console.log(`  ! [${id}] ${msg}`); };

// Exact-case existence check (works the same on Windows, macOS and Linux)
function existsExact(rel) {
  const parts = rel.replace(/\\/g, '/').split('/').filter(Boolean);
  let dir = ROOT;
  for (const part of parts) {
    let entries;
    try { entries = fs.readdirSync(dir); } catch { return { ok: false }; }
    if (entries.includes(part)) { dir = path.join(dir, part); continue; }
    const ci = entries.find((e) => e.toLowerCase() === part.toLowerCase());
    return { ok: false, caseMismatch: ci ? path.relative(ROOT, path.join(dir, ci)).replace(/\\/g, '/') : null };
  }
  return { ok: true };
}

function checkPath(id, rel, what) {
  if (!rel || /^(https?:|data:|mailto:|#)/.test(rel)) return;
  const clean = decodeURIComponent(rel.split(/[?#]/)[0]).replace(/^\.\//, '');
  const r = existsExact(clean);
  if (r.ok) return;
  if (r.caseMismatch) err(id, `${what} "${clean}" - case differs from "${r.caseMismatch}" (breaks on GitHub Pages)`);
  else err(id, `${what} not found: "${clean}"`);
}

const manifest = JSON.parse(fs.readFileSync(path.join(PROJ, 'manifest.json'), 'utf8'));
const listed = new Set(manifest.projects);
const required = ['id', 'title', 'status', 'category', 'tags', 'date', 'summary'];
const statuses = ['completed', 'in-progress', 'planning', 'on-hold'];
const tiers = ['flagship', 'standard', 'archive'];
const ids = new Set();
const loadedProjects = [];

console.log(`Checking ${manifest.projects.length} projects in manifest.json\n`);

for (const entry of manifest.projects) {
  const specRel = path.posix.join('src/data/projects', entry);
  const exists = existsExact(specRel);
  if (!exists.ok) { checkPath(entry, specRel, 'manifest entry'); continue; }

  const sandbox = { window: {} };
  sandbox.window = sandbox;
  try {
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, specRel), 'utf8'), sandbox, { filename: specRel });
  } catch (e) {
    err(entry, `spec.js has a syntax/runtime error: ${e.message}`);
    continue;
  }
  const key = Object.keys(sandbox).find((k) => k.startsWith('PROJECT_'));
  const p = key && sandbox[key];
  if (!p) { err(entry, 'spec.js does not set window.PROJECT_<id>'); continue; }

  const id = p.id || entry;
  for (const f of required) if (p[f] === undefined || p[f] === '') err(id, `missing "${f}"`);
  if (ids.has(id)) err(id, 'duplicate id');
  ids.add(id);
  if (p.status && !statuses.includes(p.status)) warn(id, `status "${p.status}" is not one of ${statuses.join(', ')}`);
  if (p.tier && !tiers.includes(p.tier)) warn(id, `tier "${p.tier}" is not one of ${tiers.join(', ')}`);
  if (p.evidence !== undefined && !Array.isArray(p.evidence)) err(id, 'evidence must be an array');
  if (p.roles !== undefined && !Array.isArray(p.roles)) err(id, 'roles must be an array');
  if (p.brief !== undefined && (typeof p.brief !== 'object' || Array.isArray(p.brief))) err(id, 'brief must be an object');
  if (p.links) {
    for (const lk of ['paper', 'video', 'slides']) {
      if (p.links[lk]) checkPath(id, p.links[lk], `links.${lk}`);
    }
  }
  loadedProjects.push(p);
  if (!Array.isArray(p.tags)) err(id, 'tags must be an array');
  if (!p.thumbnail) warn(id, 'no thumbnail - card shows a placeholder icon');
  else checkPath(id, p.thumbnail, 'thumbnail');
  if (p.summary && p.summary.length > 260) warn(id, `summary is ${p.summary.length} chars - cards read best under ~200`);

  if (p.contentFile) {
    checkPath(id, p.contentFile, 'contentFile');
    const mdPath = path.join(ROOT, p.contentFile);
    if (fs.existsSync(mdPath)) {
      const md = fs.readFileSync(mdPath, 'utf8').replace(/```[\s\S]*?```/g, '');
      const refs = new Set();
      for (const m of md.matchAll(/!?\[[^\]]*\]\(<?([^)>]+?)>?(?:\s+"[^"]*")?\)/g)) refs.add(m[1].trim());
      for (const m of md.matchAll(/\b(?:src|href|poster)=["']([^"']+)["']/g)) refs.add(m[1].trim());
      for (const r of refs) checkPath(id, r, 'file in content.md');
    }
  } else if (!p.content) {
    warn(id, 'no contentFile or content - detail page will be empty');
  }
}

// Folders that exist but are not in the manifest
for (const d of fs.readdirSync(PROJ)) {
  const spec = path.join(PROJ, d, 'spec.js');
  if (fs.existsSync(spec) && !listed.has(`${d}/spec.js`)) {
    warn(d, `folder not in manifest.json - run: node tools/update-project-manifest.js ${d}`);
  }
}

// Validate career.js, roles.json, and optional spec.resume blocks
const rolesPath = path.join(ROOT, 'src', 'data', 'roles.json');
const careerPath = path.join(ROOT, 'src', 'data', 'career.js');
let validRoleIds = new Set();

if (fs.existsSync(rolesPath)) {
  try {
    const rolesJson = JSON.parse(fs.readFileSync(rolesPath, 'utf8'));
    if (!Array.isArray(rolesJson.roles)) err('roles.json', 'missing "roles" array');
    else {
      for (const r of rolesJson.roles) {
        if (!r.id) { err('roles.json', 'role entry missing "id"'); continue; }
        validRoleIds.add(r.id);
        for (const pid of r.featuredProjects || []) {
          if (!ids.has(pid)) err(`roles.json:${r.id}`, `featuredProjects references unknown id "${pid}"`);
        }
      }
      for (const p of loadedProjects) {
        for (const r of p.roles || []) {
          if (r !== 'all' && !validRoleIds.has(r)) err(p.id, `roles contains unknown role "${r}"`);
        }
        for (const r of p.resume?.roles || []) {
          if (r !== 'all' && !validRoleIds.has(r)) err(p.id, `resume.roles contains unknown role "${r}"`);
        }
      }
    }
  } catch (e) {
    err('roles.json', `invalid JSON: ${e.message}`);
  }
}

if (fs.existsSync(careerPath)) {
  const csb = { window: {}, module: { exports: {} } };
  csb.window = csb;
  try {
    vm.runInNewContext(fs.readFileSync(careerPath, 'utf8'), csb, { filename: 'src/data/career.js' });
    const c = csb.CAREER_DATA;
    if (!c) err('career.js', 'does not define CAREER_DATA');
    else {
      for (const req of ['contact', 'profiles', 'education', 'experience', 'leadership', 'awards']) {
        if (!c[req]) err('career.js', `missing "${req}"`);
      }
      for (const exp of c.experience || []) {
        if (exp.projectId && !ids.has(exp.projectId)) err('career.js', `experience "${exp.id}" references unknown projectId "${exp.projectId}"`);
      }
      for (const l of c.leadership || []) {
        if (l.projectId && !ids.has(l.projectId)) err('career.js', `leadership "${l.id}" references unknown projectId "${l.projectId}"`);
      }
    }
  } catch (e) {
    err('career.js', `syntax/runtime error: ${e.message}`);
  }
}

console.log(`\n${errors} error(s), ${warnings} warning(s)`);
process.exit(errors ? 1 : 0);
