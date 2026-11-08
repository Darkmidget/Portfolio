# Vincent Ho: Engineering Portfolio

**Live site:** https://darkmidget.github.io/Portfolio/

Robotics, electronics, semiconductor and embedded projects, each written up
with the problem, my role, the engineering detail and the results.

The site is plain HTML, CSS and JavaScript on GitHub Pages: no framework, no
build step, no tracking service.

---

## How the site works

| Piece | Where |
|---|---|
| Pages | `index.html` (home), `projects.html` (gallery + search/filter), `project.html?id=<id>` (write-up), `contact.html` |
| One folder per project | `src/data/projects/<id>/spec.js` (card data + quick specs) and `content.md` (write-up) |
| Which projects show, in what order | `src/data/projects/manifest.json` |
| Profile and skills | `src/data/projects.js` |
| Images / videos | `resources/Pictures/<id>/`, `resources/Videos/<id>/` |
| Markdown rendering | `src/js/parser.js`: GitHub-flavoured Markdown, KaTeX math, Mermaid diagrams, callouts |

Full architecture notes: [`AI_CONTEXT.md`](AI_CONTEXT.md).

## Add a project

```bash
node tools/new-project.js smart-greenhouse "Smart Greenhouse"
```

This creates the folder, a `spec.js`, a `content.md` already laid out in a
structure for both recruiters and engineers (in a nutshell → problem → my role →
how it works → highlights → results → lessons), an image folder, and registers
the project in `manifest.json`.

Then:

```bash
node tools/check_projects.js   # missing files, wrong filename case, bad specs
git sync                       # or: git add -A && git commit && git push
```

`editor.html` (open it locally, or add `?dev` to the URL) gives a form with a
live Markdown preview. It can also download `spec.js` and `content.md`.

## Writing tips for `content.md`

- Start with a two-sentence plain-English summary, then go technical.
- Put real numbers in the Quick Specs (`specs` in `spec.js`) and a Results table.
- Use `$…$` / `$$…$$` for equations and a fenced code block with the language
  `mermaid` for block diagrams.
- Keep videos under 50 MB (H.264, 1080p or lower).

## Run locally

Any static server works, for example:

```bash
python -m http.server 8000   # then open http://localhost:8000
```

Opening the HTML file directly (`file://`) does not work, because the browser
blocks the `fetch()` calls for the manifest and `content.md`.

## Repo housekeeping

This repo is stored in Google Drive. See [`GDRIVE_GIT.md`](GDRIVE_GIT.md) for
the `desktop.ini` hooks and the rules for using it from several laptops.
