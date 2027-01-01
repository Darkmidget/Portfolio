/* Projects Loader
   - Reads manifest.json (the single list of project folders to show)
   - Loads: every project's spec.js -> projects.js -> core UI scripts
   - Calls `window.__onProjectsLoaded()` when finished (if defined),
     otherwise dispatches a `projects-ready` event.

   To add a project:  node tools/new-project.js <project-id>
   (creates the folder, spec.js, content.md and registers it here via manifest.json)
*/
(function () {
  const BASE = 'src/data/projects/';

  // Browser caching is normal on the live site; bypassed on localhost or with ?nocache
  const isDev = ['localhost', '127.0.0.1', ''].includes(window.location.hostname);
  const useCache = !isDev && !window.location.search.includes('nocache');
  const cacheBuster = Date.now();
  const withBust = (src) => src + (useCache ? '' : (src.includes('?') ? '&' : '?') + 'v=' + cacheBuster);

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = withBust(src);
      s.async = false; // download in parallel, execute in order
      s.onload = () => resolve(src);
      s.onerror = () => reject(new Error('Failed to load ' + src));
      document.head.appendChild(s);
    });
  }

  function showFatal(message) {
    console.error('projects-loader:', message);
    const target = document.querySelector('main') || document.body;
    const box = document.createElement('div');
    box.style.cssText = 'margin:120px auto 0;max-width:640px;padding:16px 20px;border:1px solid #7f1d1d;background:#1c0d0d;color:#fca5a5;border-radius:8px;font:14px/1.6 system-ui,sans-serif';
    box.textContent = 'Sorry, the projects could not be loaded (' + message + '). Please refresh the page.';
    target.prepend(box);
  }

  async function loadAll() {
    // 1. Manifest + roles.json – always revalidated so newly added projects show up immediately
    let files;
    try {
      const [manifestRes, rolesRes] = await Promise.all([
        fetch(withBust(BASE + 'manifest.json'), { cache: 'no-cache' }),
        fetch(withBust('src/data/roles.json'), { cache: 'no-cache' }).catch(() => null)
      ]);
      if (!manifestRes.ok) throw new Error('manifest.json HTTP ' + manifestRes.status);
      const data = await manifestRes.json();
      if (!Array.isArray(data.projects)) throw new Error('manifest.json has no "projects" array');
      files = data.projects;

      if (rolesRes && rolesRes.ok) {
        const rolesData = await rolesRes.json();
        window.PORTFOLIO_ROLES = Array.isArray(rolesData.roles) ? rolesData.roles : [];
      } else {
        window.PORTFOLIO_ROLES = [];
      }
    } catch (e) {
      showFatal(e.message);
      return;
    }

    // 2. Project spec files (a broken one is skipped, not fatal)
    const results = await Promise.allSettled(files.map((f) => loadScript(BASE + f)));
    results.forEach((r) => { if (r.status === 'rejected') console.error(r.reason.message); });

    // 3. Core modules & app entry point (executed in this order)
    const coreScripts = [
      'src/data/projects.js',
      ...(typeof window.CAREER_DATA === 'undefined' ? ['src/data/career.js'] : []),
      'src/vendor/marked.min.js',
      'src/js/icons.js',
      'src/js/utils.js',
      'src/js/catalog.js',
      'src/js/parser.js',
      'src/js/components.js',
      'src/js/renderers.js',
      'src/js/app.js'
    ];
    try {
      await Promise.all(coreScripts.map(loadScript));
    } catch (e) {
      showFatal(e.message);
      return;
    }

    if (typeof window.__onProjectsLoaded === 'function') {
      try { window.__onProjectsLoaded(); } catch (e) { console.error(e); }
    } else {
      window.dispatchEvent(new Event('projects-ready'));
    }
  }

  loadAll().catch((e) => showFatal(e.message));
})();
