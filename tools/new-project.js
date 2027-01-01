#!/usr/bin/env node
/*
  Create a new project in one step.

    node tools/new-project.js my-project-id ["My Project Title"]

  Creates
    src/data/projects/<id>/spec.js      card + quick-specs data (edit this)
    src/data/projects/<id>/content.md   the write-up, pre-filled with a structure
                                        that works for recruiters AND engineers
    resources/Pictures/<id>/            put images here
  and adds the project to src/data/projects/manifest.json.
*/
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const id = (process.argv[2] || '').trim();
const title = process.argv[3] || id.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) {
  console.error('Usage: node tools/new-project.js <project-id> ["Title"]');
  console.error('  project-id: lowercase letters, numbers and dashes, e.g. smart-greenhouse');
  process.exit(1);
}

const projDir = path.join(ROOT, 'src', 'data', 'projects', id);
const picDir = path.join(ROOT, 'resources', 'Pictures', id);
if (fs.existsSync(projDir)) {
  console.error(`src/data/projects/${id} already exists - pick another id.`);
  process.exit(1);
}

const varName = 'PROJECT_' + id.replace(/[^a-zA-Z0-9]/g, '_');
const year = String(new Date().getFullYear());

const spec = `const ${varName} = {
  id: "${id}",
  title: ${JSON.stringify(title)},
  status: "in-progress",          // completed | in-progress | planning | on-hold
  category: "Electronics",        // keep to a few broad categories (see AI_CONTEXT.md)
  tier: "standard",               // flagship | standard | archive
  roles: ["embedded-hw"],         // domains from src/data/roles.json
  ownership: "",                  // e.g. "Lead Hardware Engineer"
  outcome: "",                    // 1-line verified result shown on the card
  evidence: ["Hardware"],         // e.g. "Hardware Video", "Simulation", "Award", "Paper", "Code"
  brief: {
    problem: "",
    approach: "",
    role: "",
    result: ""
  },
  tags: ["Tag 1", "Tag 2"],       // first 3 show on the card
  thumbnail: "",                  // e.g. "resources/Pictures/${id}/cover.jpg"
  date: "${year}",
  summary: "One plain-English sentence: what it is and why it matters.",
  featured: false,                // true = shown on the homepage
  links: {
    github: "",
    demo: "",
    other: ""
  },
  // Key numbers an engineer will look for (shown as "Quick Specs")
  specs: {
    "My Role": "",
    "Team Size": "",
    "Duration": "",
    "Key Result": ""
  },
  // Optional: used by tools/build-resume-context.js and resume.html
  // resume: {
  //   roles: ["robotics", "embedded-hw"],
  //   org: ${JSON.stringify(title)},
  //   roleTitle: "",
  //   period: "${year}",
  //   bullets: [{ lead: "", text: "", roles: ["robotics"] }]
  // },
  contentFile: "src/data/projects/${id}/content.md"
};
if (typeof window !== 'undefined') window.${varName} = ${varName};
`;

const content = `## In a nutshell

> One or two sentences anyone can understand: what problem this solves, for whom,
> and the result. No jargon here.

![${title}](resources/Pictures/${id}/cover.jpg)

## The problem

What was wrong or missing, and why it was worth solving. Include a number if you
have one (cost, time, error rate, size of the problem).

## My role

What *you* did, versus the team. e.g. "Led the electronics: power design, PCB
layout and firmware for the motor controller (team of 5)."

## How it works

Plain-English overview first, then the engineering detail. A block diagram helps:

\`\`\`mermaid
graph LR
  A[Input] --> B[Processing] --> C[Output]
\`\`\`

## Key engineering decisions & adaptations

> [!DECISION]
> State the key architectural or design choice and why alternatives were rejected.

> [!ADAPTATION]
> State what broke in testing or hardware and how you adapted.

## Engineering highlights

- The hardest technical decision and the trade-off you made
- A design calculation or simulation, e.g. $P = I^2 R$
- Tools: e.g. KiCad, LTspice, ROS 2, Verilog

## Results

| Metric | Target | Achieved |
|---|---|---|
| Example metric | 10 | 12 |

## What I learned / what I'd do next

Two or three honest bullets.
`;

fs.mkdirSync(projDir, { recursive: true });
fs.mkdirSync(picDir, { recursive: true });
fs.writeFileSync(path.join(projDir, 'spec.js'), spec, 'utf8');
fs.writeFileSync(path.join(projDir, 'content.md'), content, 'utf8');

const manifestPath = path.join(ROOT, 'src', 'data', 'projects', 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
manifest.projects = manifest.projects || [];
const entry = `${id}/spec.js`;
if (!manifest.projects.includes(entry)) manifest.projects.push(entry);
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

console.log(`Created project "${id}":`);
console.log(`  src/data/projects/${id}/spec.js     <- card data`);
console.log(`  src/data/projects/${id}/content.md  <- write-up`);
console.log(`  resources/Pictures/${id}/           <- images`);
console.log('  manifest.json updated');
console.log('\nWhen done editing:  node tools/check_projects.js');
