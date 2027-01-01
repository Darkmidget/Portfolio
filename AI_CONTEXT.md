# AI Context & Project Structure

Reference for AI coding assistants (and future me). Static site, no build step,
hosted on GitHub Pages: https://darkmidget.github.io/Portfolio/

## Folder structure

```
Portfolio/
├── index.html, projects.html, project.html, contact.html   public pages
├── editor.html, analytics.html          owner tools (hidden from public nav)
├── src/
│   ├── data/
│   │   ├── projects.js                  profile + skills; auto-collects projects
│   │   ├── quotes.json                  homepage globe quotes
│   │   └── projects/
│   │       ├── manifest.json            ORDERED list of projects to load
│   │       ├── loader.js                boots every page (see "Load order")
│   │       └── <project-id>/
│   │           ├── spec.js              card data + quick specs
│   │           └── content.md           full write-up (Markdown)
│   ├── js/                              UI logic (app, components, renderers, parser…)
│   ├── vendor/marked.min.js             Markdown library (vendored, MIT)
│   ├── css/main.css                     imports every other stylesheet
│   └── scripts/js/scripts.js            homepage 3D quote globe
├── resources/
│   ├── Pictures/<project-id>/           images
│   └── Videos/<project-id>/             videos (keep each < 50 MB)
├── tools/                               Node CLI helpers (see below)
└── .githooks/                           Google Drive desktop.ini cleanup + size guard
```

## Load order (every page)

1. The page defines `window.__onProjectsLoaded = () => { render… }`.
2. `loader.js` fetches `manifest.json` and `src/data/roles.json` (no-cache), loads every `<id>/spec.js`.
3. Then loads in order: `projects.js` → `career.js` (if not already loaded) → `vendor/marked.min.js` → `icons.js` →
   `utils.js` → `catalog.js` → `parser.js` → `components.js` → `renderers.js` → `app.js`.
4. Calls `__onProjectsLoaded()`.

Inline page scripts must not call these helpers before step 4. Put that code
inside `__onProjectsLoaded` (see `editor.html` → `__initEditor`).

## spec.js schema

```js
const PROJECT_my_id = {
  id: "my-id",                 // = folder name; used in project.html?id=my-id
  title: "…",
  status: "completed",         // completed | in-progress | planning | on-hold
  category: "Electronics",     // broad bucket used for the filter pills
  tags: ["…"],                 // first 3 shown on the card
  thumbnail: "resources/Pictures/my-id/cover.jpg",
  date: "2026",
  summary: "One plain-English sentence (<200 chars).",
  featured: true,              // homepage
  links: { github: "", demo: "", other: "" },
  specs: { "Label": "value" }, // "Quick Specs" grid on the detail page
  contentFile: "src/data/projects/my-id/content.md"
};
if (typeof window !== 'undefined') window.PROJECT_my_id = PROJECT_my_id;
```

`projects.js` collects every `window.PROJECT_*` automatically. There's no list to
update there.

## content.md features (src/js/parser.js)

- GitHub-flavoured Markdown via `marked`: tables, nested lists, raw HTML (`<video>`).
- Math: `$inline$`, `$$display$$`, rendered with KaTeX (loaded only if used).
- Diagrams: a fenced code block with the language `mermaid`, rendered by Mermaid
  (loaded only if used).
- Callouts: `> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`, `[!DECISION]`, `[!ADAPTATION]`, `[!PIVOT]`.
- Headings get ids, so you can link to a section: `project.html?id=x#results`.
- Paths are relative to the site root: `resources/Pictures/<id>/file.png`.

## Standard procedure: add a project

```bash
node tools/new-project.js <project-id> "Title"   # folder + spec.js + content.md + manifest
# add images to resources/Pictures/<project-id>/, edit spec.js and content.md
node tools/check_projects.js                     # must report 0 errors
```

## Rules

- Filenames are **case-sensitive on GitHub Pages** (not on Windows). Run
  `check_projects.js` before pushing.
- Don't commit files over 100 MB (the pre-commit hook blocks them). Compress
  videos to about 1080p H.264 at under 50 MB.
- Don't add a build step or framework. The site must keep working as plain
  static files.

## Resume Context Base

- `src/data/career.js`: education, work experience, leadership, awards, and role-keyed profile summaries (`CAREER_DATA`).
- `src/data/roles.json`: role presets (`multidisciplinary`, `robotics`, `embedded-hw`, `semiconductor-rf`, `software-ai`) with skill categories and featured project IDs.
- `spec.js` optional `resume` block: `{ roles, org, roleTitle, period, bullets: [{ lead, text, roles }] }`.
- `Secrets/resume-private.json` (gitignored): optional local `{ "phone": "+65 ..." }` merged by the CLI.
- `node tools/build-resume-context.js --all`: compiles `scratch/resume-context/<role>.context.md`, `<role>.resume.json`, and `master-context.md`.
- `resume.html`: owner-only 1-page printable resume builder with role presets and AI context copy.
