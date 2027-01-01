/* ========================================
   Markdown rendering
   ----------------------------------------
   parseMarkdown(md)          -> HTML string (synchronous)
   enhanceMarkdown(container) -> renders math + Mermaid diagrams (async)

   Uses the vendored `marked` library (src/vendor/marked.min.js, GitHub-flavoured
   Markdown: tables, nested lists, task lists, raw HTML such as <video>).
   Extras on top of marked:
     - $inline$ and $$display$$ math    -> KaTeX (loaded from CDN only when used)
     - ```mermaid code blocks           -> Mermaid diagrams (loaded only when used)
     - > [!NOTE] / [!TIP] / [!WARNING]  -> styled callout boxes
     - image/link paths containing spaces keep working
     - headings get ids so sections can be linked (project.html?id=x#results)
   ======================================== */

(function () {
  const KATEX_VERSION = '0.16.47';
  const MERMAID_URL = 'https://cdn.jsdelivr.net/npm/mermaid@9.4.3/dist/mermaid.min.js';

  const esc = (s) => String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const slugify = (s) => String(s)
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z]+;/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

  // ─── Math extensions ($…$ and $$…$$) ─────────────────────
  const mathBlock = {
    name: 'mathBlock',
    level: 'block',
    start(src) {
      const m = src.match(/(?:^|\n)\$\$/);
      return m ? m.index + (m[0].startsWith('\n') ? 1 : 0) : undefined;
    },
    tokenizer(src) {
      const m = /^\$\$([\s\S]+?)\$\$[^\S\n]*(?:\n|$)/.exec(src);
      if (m) return { type: 'mathBlock', raw: m[0], text: m[1].trim() };
    },
    renderer(t) {
      return `<div class="math math-display" data-tex="${esc(t.text)}">${esc('$$' + t.text + '$$')}</div>\n`;
    }
  };

  const mathInline = {
    name: 'mathInline',
    level: 'inline',
    start(src) {
      const i = src.indexOf('$');
      return i < 0 ? undefined : i;
    },
    tokenizer(src) {
      let m = /^\$\$([\s\S]+?)\$\$/.exec(src);
      if (m) return { type: 'mathInline', raw: m[0], text: m[1].trim(), display: true };
      // $x$ : no space just inside the dollars, and not followed by a digit,
      // so prices like "$5 and $10" are left alone.
      m = /^\$(?!\s)((?:\\\$|[^$\n])+?)(?<!\s)\$(?!\d)/.exec(src);
      if (m) return { type: 'mathInline', raw: m[0], text: m[1], display: false };
    },
    renderer(t) {
      const cls = t.display ? 'math math-display' : 'math';
      return `<span class="${cls}" data-tex="${esc(t.text)}">${esc(t.raw)}</span>`;
    }
  };

  let headingSlugCounts = {};
  const uniqueSlug = (raw) => {
    const base = slugify(raw) || 'section';
    const count = (headingSlugCounts[base] || 0) + 1;
    headingSlugCounts[base] = count;
    return count === 1 ? base : `${base}-${count}`;
  };

  // ─── Renderer overrides ──────────────────────────────────
  const renderer = {
    code(code, infostring) {
      const lang = (infostring || '').trim().split(/\s+/)[0];
      if (lang === 'mermaid') return `<div class="mermaid">${esc(code)}</div>\n`;
      return false; // default rendering
    },
    heading(text, level, raw) {
      return `<h${level} id="${uniqueSlug(raw)}">${text}</h${level}>\n`;
    },
    image(href, title, text) {
      const t = title ? ` title="${esc(title)}"` : '';
      return `<img src="${esc(href)}" alt="${esc(text)}"${t} loading="lazy">`;
    },
    link(href, title, text) {
      const external = /^https?:\/\//.test(href || '');
      const t = title ? ` title="${esc(title)}"` : '';
      const target = external ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${esc(href)}"${t}${target}>${text}</a>`;
    },
    table(header, body) {
      return `<div class="table-wrap"><table><thead>${header}</thead><tbody>${body}</tbody></table></div>\n`;
    }
  };

  let configured = false;
  function configure() {
    if (configured || typeof marked === 'undefined') return;
    marked.use({ gfm: true, breaks: false, extensions: [mathBlock, mathInline], renderer });
    configured = true;
  }

  // Pre-processing outside fenced/inline code:
  //  - ![alt](path) inside raw HTML blocks (e.g. an image grid <div>) is turned
  //    into <img>, because Markdown is not parsed inside HTML blocks
  //  - link/image targets containing spaces are wrapped in <…> (CommonMark rule)
  function preprocess(md) {
    return md.split(/(```[\s\S]*?```|`[^`\n]*`)/g).map((part, i) => {
      if (i % 2 === 1) return part; // code
      // Text written straight after a closing HTML block tag (e.g. a caption under
      // </video>) would be swallowed into the HTML block: give it its own paragraph.
      part = part.replace(/^([ \t]*<\/(?:video|div|figure|table|iframe|details|section|center|picture|audio)>)[ \t]*\n(?=[ \t]*[^\s<])/gim, '$1\n\n');
      part = part.replace(/^([ \t]+)!\[([^\]]*)\]\(<?([^)>]+?)>?\)[ \t]*$/gm,
        (all, indent, alt, src) => `${indent}<img src="${esc(src.trim())}" alt="${esc(alt)}" loading="lazy">`);
      return part.replace(/(!?\[[^\]]*\]\()([^)<>\n]+)\)/g, (all, open, target) => {
        if (!/\s/.test(target.trim())) return all;
        if (/\s+"[^"]*"\s*$/.test(target)) return all; // has a "title"
        return `${open}<${target.trim()}>)`;
      });
    }).join('');
  }

  // > [!NOTE] style callouts (GitHub syntax + DECISION / ADAPTATION / PIVOT)
  function applyCallouts(html) {
    return html.replace(
      /<blockquote>\s*<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION|ERROR|DECISION|ADAPTATION|PIVOT)\]\s*(?:<br>)?/g,
      (_, kind) => `<blockquote class="callout callout-${kind.toLowerCase()}"><p><span class="callout-title">${kind.charAt(0) + kind.slice(1).toLowerCase()}</span>`
    );
  }

  function parseMarkdown(md) {
    if (!md) return '';
    configure();
    headingSlugCounts = {};
    const src = preprocess(String(md).replace(/\r\n?/g, '\n'));
    if (typeof marked === 'undefined') {
      console.error('parseMarkdown: marked library not loaded');
      return `<pre>${esc(src)}</pre>`;
    }
    return applyCallouts(marked.parse(src));
  }

  // ─── Lazy loaders for heavy libraries ────────────────────
  const loaded = {};
  function loadScript(src) {
    if (!loaded[src]) {
      loaded[src] = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = () => reject(new Error('Failed to load ' + src));
        document.head.appendChild(s);
      });
    }
    return loaded[src];
  }
  function loadCss(href) {
    if (document.querySelector(`link[href="${href}"]`)) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    document.head.appendChild(l);
  }

  async function renderMath(container) {
    const nodes = container.querySelectorAll('.math[data-tex]');
    if (!nodes.length) return;
    const base = `https://cdn.jsdelivr.net/npm/katex@${KATEX_VERSION}/dist/`;
    loadCss(base + 'katex.min.css');
    try {
      await loadScript(base + 'katex.min.js');
    } catch (e) {
      console.warn(e.message, '- equations shown as plain text');
      return;
    }
    nodes.forEach((el) => {
      try {
        katex.render(el.dataset.tex, el, {
          displayMode: el.classList.contains('math-display'),
          throwOnError: false
        });
      } catch (e) {
        console.warn('KaTeX could not render:', el.dataset.tex, e);
      }
    });
  }

  async function renderMermaid(container) {
    const nodes = container.querySelectorAll('.mermaid:not([data-processed])');
    if (!nodes.length) return;
    try {
      await loadScript(MERMAID_URL);
    } catch (e) {
      console.warn(e.message, '- diagrams shown as text');
      return;
    }
    mermaid.initialize({ startOnLoad: false, theme: 'dark', securityLevel: 'strict' });
    try {
      mermaid.init(undefined, nodes);
    } catch (e) {
      console.warn('Mermaid could not render a diagram:', e);
    }
  }

  // ─── Images: enlarge tiny ones, click to zoom ────────────
  function enhanceImages(container) {
    container.querySelectorAll('img').forEach((img) => {
      if (img.dataset.enhanced) return;
      img.dataset.enhanced = '1';
      img.loading = 'lazy';
      img.decoding = 'async';
      const upscale = () => {
        // Small screenshots/schematic crops render unreadably tiny at natural size
        if (img.naturalWidth && img.naturalWidth < 320 && !img.closest('table, .video-grid')) {
          img.style.width = Math.min(img.naturalWidth * 2.5, 520) + 'px';
          img.classList.add('img-upscaled');
        }
      };
      if (img.complete) upscale(); else img.addEventListener('load', upscale, { once: true });
      if (!img.closest('a')) {
        img.classList.add('zoomable');
        img.addEventListener('click', () => openLightbox(img));
      }
    });
  }

  function openLightbox(img) {
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    const big = document.createElement('img');
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    box.appendChild(big);
    if (img.alt) {
      const cap = document.createElement('div');
      cap.className = 'lightbox-caption';
      cap.textContent = img.alt;
      box.appendChild(cap);
    }
    const close = () => { box.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    box.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    document.body.appendChild(box);
  }

  // Large diagrams: show at natural size and scroll sideways instead of shrinking
  function fitMermaid(container) {
    container.querySelectorAll('.mermaid svg').forEach((svg) => {
      const natural = parseFloat(svg.style.maxWidth) || (svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width) || 0;
      const box = svg.parentElement.clientWidth - 32;
      if (natural > box * 1.15) {
        svg.style.maxWidth = 'none';
        svg.style.width = Math.min(natural, box * 2.2) + 'px';
        svg.parentElement.classList.add('mermaid-wide');
      }
    });
  }

  async function enhanceMarkdown(container) {
    if (!container) return;
    enhanceImages(container);
    await Promise.all([renderMath(container), renderMermaid(container)]);
    fitMermaid(container);
  }

  window.parseMarkdown = parseMarkdown;
  window.enhanceMarkdown = enhanceMarkdown;
})();
