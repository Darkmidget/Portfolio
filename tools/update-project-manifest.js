#!/usr/bin/env node
// Add a project to manifest.json (idempotent).
// Usage: node tools/update-project-manifest.js <project-id>
//        node tools/update-project-manifest.js <project-id>/spec.js   (also accepted)

const fs = require('fs');
const path = require('path');

const manifestPath = path.join(__dirname, '..', 'src', 'data', 'projects', 'manifest.json');
let arg = (process.argv[2] || '').trim().replace(/\\/g, '/');
if (!arg) {
  console.error('Usage: node tools/update-project-manifest.js <project-id>');
  process.exit(1);
}
if (!arg.endsWith('.js')) arg = arg.replace(/\/$/, '') + '/spec.js';

const specPath = path.join(__dirname, '..', 'src', 'data', 'projects', arg);
if (!fs.existsSync(specPath)) {
  console.error(`Not found: src/data/projects/${arg}`);
  process.exit(1);
}

try {
  const data = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  data.projects = data.projects || [];
  if (!data.projects.includes(arg)) {
    data.projects.push(arg);
    fs.writeFileSync(manifestPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
    console.log('Added', arg, 'to manifest');
  } else {
    console.log(arg, 'already in manifest');
  }
} catch (e) {
  console.error('Error updating manifest:', e.message);
  process.exit(1);
}
