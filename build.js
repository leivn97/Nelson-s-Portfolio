#!/usr/bin/env node
// Builds case study pages from case-studies/<slug>/index.md.
// Usage: node build.js
// No dependencies. See README.md for the content format.

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const CASES = path.join(ROOT, 'case-studies');
const SITE = "Nelson's Portfolio";

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Escape, then allow **bold**.
const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const slugId = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- parsing ----------

function parseFrontMatter(text) {
  const m = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error('Missing front matter (--- block) at top of file');
  const meta = {};
  m[1].split('\n').forEach((line) => {
    const i = line.indexOf(':');
    if (i > 0 && !line.trim().startsWith('#')) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  });
  return { meta, body: m[2] };
}

// Split text into [{title, lines}] at headings of the given level (e.g. '## ').
function splitByHeading(body, prefix) {
  const out = [];
  let cur = { title: null, lines: [] };
  body.split('\n').forEach((line) => {
    if (line.startsWith(prefix)) {
      out.push(cur);
      cur = { title: line.slice(prefix.length).trim(), lines: [] };
    } else cur.lines.push(line);
  });
  out.push(cur);
  return out.filter((s) => s.title !== null);
}

const stripComments = (s) => s.replace(/<!--[\s\S]*?-->/g, '');

// Paragraphs: blocks of text separated by blank lines.
function paragraphs(lines) {
  return stripComments(lines.join('\n'))
    .split(/\n\s*\n/)
    .map((p) => p.trim().replace(/\n/g, ' '))
    .filter(Boolean);
}

// ---------- rendering sections ----------

// "01", "02"... above each section heading.
function heading(sec, i) {
  const id = slugId(sec.title) + '-h';
  return `    <span class="block__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
    <h2 class="block__title" id="${id}">${esc(sec.title)}</h2>`;
}

function renderText(sec, i) {
  const id = slugId(sec.title) + '-h';
  // A paragraph starting with "> " becomes a highlighted pull quote.
  const ps = paragraphs(sec.lines).map((p) => p.startsWith('> ')
    ? `    <blockquote class="quote">${inline(p.slice(2))}</blockquote>`
    : `    <p class="block__lead">${inline(p)}</p>`).join('\n');
  return `  <section class="block" aria-labelledby="${id}">
${heading(sec, i)}
${ps}
  </section>`;
}

// An <img> if the file exists, otherwise the label as a placeholder.
function picture(dir, src, alt) {
  return src && fs.existsSync(path.join(dir, src)) ? `<img src="${esc(src)}" alt="${esc(alt)}">` : esc(alt);
}

function renderFlow(sec, i, dir, meta) {
  const id = slugId(sec.title) + '-h';
  const parts = splitByHeading('### _intro\n' + sec.lines.join('\n'), '### ');
  const steps = [];
  const disclosures = [];
  let lead = '';

  parts.forEach((part) => {
    if (part.title === '_intro') {
      // Plain text in this section (not a step image) shows above the steps.
      const text = stripComments(part.lines.join('\n')).split('\n').filter((l) => !/^(!\[|- )/.test(l.trim()));
      lead = paragraphs(text).map((p) => `    <p class="block__lead">${inline(p)}</p>\n`).join('');
      stripComments(part.lines.join('\n')).split('\n').forEach((line) => {
        // "- **Name** text" lines under a step become its sub-sections.
        const item = line.trim().match(/^- \*\*(.+?)\*\*\s*(.*)$/);
        if (item && steps.length) {
          steps[steps.length - 1].items.push(item);
          return;
        }
        const m = line.trim().match(/^!\[(.*?)\]\((.*?)\)\s*(.*)$/);
        if (!m) return;
        // "**Step title** Step description"
        const [, alt, src, caption] = m;
        const [, title, text] = caption.match(/^\*\*(.+?)[.:]?\*\*\s*(.*)$/) || [null, alt, caption];
        steps.push({ items: [], html: (list) => `      <li class="step">
        <div class="step__copy">
          <span class="step__num">Step ${steps.length + 1}</span>
          <h3 class="step__title">${esc(title)}</h3>
          <p class="step__text">${inline(text)}</p>${list}
        </div>
        <div class="slot${meta.mockup === 'phone' ? ' slot--phone' : ''}">${picture(dir, src, alt)}</div>
      </li>` });
      });
    } else {
      // Any "### Title" sub-block becomes a disclosure with "#### Heading" lists.
      const lists = splitByHeading('#### _\n' + part.lines.join('\n'), '#### ').filter((l) => l.title !== '_');
      const body = lists.map((l) => {
        const items = stripComments(l.lines.join('\n')).split('\n')
          .map((x) => x.trim()).filter((x) => /^[-*] /.test(x))
          .map((x) => `            <li>${inline(x.slice(2))}</li>`).join('\n');
        return `        <div class="tracklist">
          <h3 class="tracklist__title">${esc(l.title)}</h3>
          <ul class="tracklist__list">
${items}
          </ul>
        </div>`;
      }).join('\n');
      disclosures.push(`    <details class="disclosure">
      <summary>${esc(part.title)} (expanded): click to open</summary>
      <div class="disclosure__body">
${body}
      </div>
    </details>`);
    }
  });

  return `  <section class="block" aria-labelledby="${id}">
${heading(sec, i)}
${lead}    <ol class="steps">
${steps.map((s) => s.html(s.items.length ? `
          <dl class="step__list">
${s.items.map(([, name, desc]) => `            <dt>${esc(name)}</dt>
            <dd>${inline(desc)}</dd>`).join('\n')}
          </dl>` : '')).join('\n')}
    </ol>
${disclosures.join('\n')}
  </section>`;
}

function renderTicket(t) {
  // "#### KEY | Tag | Title" (KEY and Tag are optional)
  const [key, tag, ...rest] = t.title.split('|').map((x) => x.trim());
  const title = rest.join(' | ');
  const lines = stripComments(t.lines.join('\n')).split('\n').map((l) => l.trim());
  const steps = lines.filter((l) => /^\d+\.\s/.test(l)).map((l) => `            <li>${inline(l.replace(/^\d+\.\s/, ''))}</li>`);
  const text = paragraphs(lines.filter((l) => !/^\d+\.\s/.test(l)));
  const out = [];
  out.push('        <article class="ticket">');
  if (key || tag) out.push(`          <div class="ticket__meta">${[key, tag].filter(Boolean).map(esc).join(' &middot; ')}</div>`);
  out.push(`          <h4 class="ticket__title">${esc(title)}</h4>`);
  text.forEach((p) => out.push(`          <p class="ticket__text">${inline(p)}</p>`));
  if (steps.length) out.push(`          <ol class="ticket__steps">\n${steps.join('\n')}\n          </ol>`);
  out.push('        </article>');
  return out.join('\n');
}

function renderStatus(sec, i) {
  const id = slugId(sec.title) + '-h';
  const parts = splitByHeading('### _intro\n' + sec.lines.join('\n'), '### ');
  const intro = parts.find((p) => p.title === '_intro');
  const cols = parts.filter((p) => p.title !== '_intro');
  const leadHtml = paragraphs(intro.lines).map((p) => `    <p class="status__lead">${inline(p)}</p>`).join('\n');
  let content = '';

  if (cols.length) {
    content = '    <div class="kanban">\n' + cols.map((col) => {
      const tickets = splitByHeading('#### _\n' + col.lines.join('\n'), '#### ').filter((t) => t.title !== '_');
      return `      <section class="kanban__col" aria-label="${esc(col.title)}">
        <h3 class="kanban__head">${esc(col.title)}</h3>
${tickets.map(renderTicket).join('\n')}
      </section>`;
    }).join('\n') + '\n    </div>';
  } else {
    // Simple roadmap: "- Now: text" lines, in order.
    const steps = stripComments(intro.lines.join('\n')).split('\n').map((l) => l.trim())
      .filter((l) => /^[-*] [^:]+:/.test(l)).map((l) => {
        const m = l.slice(2).match(/^([^:]+):\s*(.*)$/);
        return { name: m[1].trim(), text: m[2].trim() };
      });
    if (steps.length) {
      const last = steps.length - 1;
      content = '    <ol class="roadmap">\n' + steps.map((s, i) => {
        const mod = i === 0 ? ' roadmap__step--now' : i === last && last > 0 ? ' roadmap__step--later' : '';
        return `      <li class="roadmap__step${mod}">
        <div class="roadmap__name">${esc(s.name)}</div>
        <div class="roadmap__text">${inline(s.text)}</div>
      </li>`;
      }).join('\n') + '\n    </ol>';
    }
  }
  // Roadmap list lines are not paragraphs; drop them from the lead.
  const lead = steps_free(leadHtml);
  return `  <section class="block" aria-labelledby="${id}">
${heading(sec, i)}
${lead}
${content}
  </section>`;
}

// Remove lead paragraphs that are really roadmap list items.
function steps_free(html) {
  return html.split('\n').filter((l) => !/^\s*<p class="status__lead">- /.test(l)).join('\n');
}

function renderSection(sec, i, dir, meta) {
  const t = sec.title.toLowerCase();
  if (t === 'flow' || t === 'how it works') return renderFlow(sec, i, dir, meta);
  if (t.startsWith('status') || t === 'roadmap') return renderStatus(sec, i);
  return renderText(sec, i);
}

// ---------- page ----------

const SCROLL_JS = `(function () {
  var links = document.querySelectorAll('.toc__link');
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var heads = Array.prototype.map.call(links, function (a) {
    return document.getElementById(a.getAttribute('href').slice(1));
  });
  var bar = document.querySelector('.progress');
  function update() {
    var current = heads[0];
    heads.forEach(function (h) {
      if (h.getBoundingClientRect().top <= 140) current = h;
    });
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var done = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    if (max > 0 && done > 0.99) current = heads[heads.length - 1];
    bar.style.transform = 'scaleX(' + done + ')';
    links.forEach(function (a) { a.removeAttribute('aria-current'); });
    map[current.id].setAttribute('aria-current', 'true');
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();
})();`;

function renderPage(meta, sections, dir) {
  const title = esc(meta.title);
  const desc = esc(meta.description || meta.card_line || '');
  const toc = sections.map((s) => `      <li><a class="toc__link" href="#${slugId(s.title)}-h">${esc(s.title)}</a></li>`).join('\n');
  const blocks = sections.map((s, i) => renderSection(s, i, dir, meta)).join('\n\n');
  const shots = (meta.hero || '').split(',').map((x) => x.trim()).filter(Boolean)
    .map((src) => picture(dir, src, `${meta.title} screen`));
  const hero = shots.length ? `    <figure class="hero-shot">
      <div class="hero-shot__panel">${shots.join('')}</div>${meta.hero_caption ? `
      <figcaption>${inline(meta.hero_caption)}</figcaption>` : ''}
    </figure>\n` : '';
  const tagline = meta.tagline ? `    <p class="detail__tagline">${inline(meta.tagline)}</p>\n` : '';
  const demo = meta.demo ? `    <div class="demo">
      <a class="demo__btn" href="${esc(meta.demo)}" target="_blank" rel="noopener">Try the demo <span aria-hidden="true">&nearr;</span></a>
      <span class="demo__note">Opens in a new tab</span>
    </div>\n` : '';
  return `<!doctype html>
<!-- GENERATED by build.js from index.md. Edit index.md, then run: node build.js -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | ${SITE}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#2F5D50">
<meta property="og:type" content="article">
<meta property="og:title" content="${title} | ${SITE}">
<meta property="og:description" content="${desc}">
<link rel="icon" href="../../assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../styles.css">
</head>
<body>
<div class="progress" aria-hidden="true"></div>
<div class="page">

<nav class="site-nav" aria-label="Main"></nav>

<main class="detail">
  <div class="side">
    <a class="back" href="../../index.html#case-studies">&larr; All projects</a>
    <nav class="toc" aria-label="On this page">
    <ul class="toc__list">
${toc}
    </ul>
    </nav>
${demo}  </div>
  <div class="detail__content">
    <h1 class="detail__title">${title}</h1>
${tagline}${hero}
${blocks}
  </div>
</main>

<footer class="site-footer" id="contact">
</footer>

</div>
<script>
${SCROLL_JS}
</script>
</body>
</html>
`;
}

// ---------- cards ----------

function card(meta, dir, kind, base) {
  const href = `${base}case-studies/${meta.slug}/index.html`;
  const thumbOk = meta.thumb && fs.existsSync(path.join(dir, meta.thumb));
  const thumb = thumbOk
    ? `<img src="${base}case-studies/${meta.slug}/${esc(meta.thumb)}" alt="${esc(meta.title)} screenshot">`
    : `${esc(meta.title)} screenshot`;
  return `      <article class="card">
        <div class="card__thumb">${thumb}</div>
        <div class="card__body">
          <h3 class="card__name">${esc(meta.title)}</h3>
          <p class="card__line">${esc(meta.card_line || '')}</p>
          <a class="btn" href="${href}">View case study <span aria-hidden="true">&rarr;</span></a>
        </div>
      </article>`;
}

function injectCards(file, html) {
  const p = path.join(ROOT, file);
  const src = fs.readFileSync(p, 'utf8');
  const re = /(<!-- cases:start[^>]*-->)[\s\S]*?([ \t]*<!-- cases:end -->)/;
  if (!re.test(src)) throw new Error(`${file}: missing <!-- cases:start --> / <!-- cases:end --> markers`);
  const eol = src.includes('\r\n') ? '\r\n' : '\n';
  const next = src.replace(re, (_, a, b) => a + eol + html.replace(/\n/g, eol) + eol + b);
  if (next !== src) fs.writeFileSync(p, next);
}

// ---------- main ----------

const cases = [];
fs.readdirSync(CASES, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
  .forEach((d) => {
    const dir = path.join(CASES, d.name);
    const mdPath = path.join(dir, 'index.md');
    if (!fs.existsSync(mdPath)) return;
    const { meta, body } = parseFrontMatter(fs.readFileSync(mdPath, 'utf8'));
    meta.slug = meta.slug || d.name;
    if (!meta.title) throw new Error(`${d.name}/index.md: missing title`);
    if ((meta.status || 'published') === 'draft') {
      console.log(`skip (draft): ${d.name}`);
      return;
    }
    const sections = splitByHeading(body, '## ');
    fs.writeFileSync(path.join(dir, 'index.html'), renderPage(meta, sections, dir));
    console.log(`built: case-studies/${d.name}/index.html`);
    cases.push({ meta, dir });
  });

cases.sort((a, b) => Number(a.meta.order || 99) - Number(b.meta.order || 99));
injectCards('index.html', cases.map((c) => card(c.meta, c.dir, 'home', '')).join('\n'));
console.log(`cards updated for ${cases.length} case stud${cases.length === 1 ? 'y' : 'ies'}`);
