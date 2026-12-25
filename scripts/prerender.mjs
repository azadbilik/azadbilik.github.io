// Puts the text a page's script writes into its HTML too, so a search engine or an AI crawler that
// runs no scripts still finds it. For every page in sitemap.xml (this checkout's and ../xerite's,
// ../qalereya's) it opens the page in Azerbaijani, takes what filled the empty containers, strips it
// to headings, text, lists, tables and links, and writes it between <!--pre--> and <!--/pre-->.
// The page's script overwrites it as it starts; in Russian and English it is hidden until then
// (shared/theme.js, [data-pre]).
// Then each page is opened again, in all three languages, and must end up as it was before: a page
// that does not is left without the text, and named.
//
//   node scripts/prerender.mjs            after changing a page's text or its data
//   node scripts/prerender.mjs /musiqi/   only these pages
//
// Needs Playwright: PLAYWRIGHT names a folder whose package.json has it (kitabxana's web app by default).
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname } from 'node:path';

const here = new URL('../', import.meta.url);
const need = createRequire(process.env.PLAYWRIGHT ? `${process.env.PLAYWRIGHT}/package.json` : new URL('../irs-az/apps/web/package.json', here).pathname.replace('/WebstormProjects/irs-az/', '/irs-az/'));
const pw = ['playwright', '@playwright/test', 'playwright-core'].reduce((m, n) => { try { return m ?? need(n); } catch { return m; } }, null);
if (!pw) throw new Error('Playwright not found: set PLAYWRIGHT to a folder that has it');

const MAX = 14_000; // characters of markup a page is given, shared by its containers in order
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.geojson': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const fileOf = (p) => new URL((/^\/(xerite|qalereya)\//.test(p) ? `..${p}` : `.${p}`) + (p.endsWith('/') ? 'index.html' : ''), here);
const drafts = new Map(); // pages being tried, served instead of the file
const server = createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try {
    const body = drafts.get(p) ?? await readFile(fileOf(p));
    res.writeHead(200, { 'content-type': TYPES[extname(p.endsWith('/') ? 'index.html' : p)] ?? 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
}).listen(0);
const base = `http://localhost:${server.address().port}`;
const browser = await pw.chromium.launch();

const strip = (html) => html.replace(/<!--pre-->[\s\S]*?<!--\/pre-->/g, '');
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** The spot in the source where an empty element opens and closes */
const slot = (html, { tag, id }) => {
  const attr = id ? `[^>]*\\bid="${esc(id)}"` : '[^>]*\\bclass="hub-header"';
  const all = [...html.matchAll(new RegExp(`(<${tag}\\b${attr}[^>]*>)(\\s*|<p class="loading">…</p>)(</${tag}>)`, 'g'))];
  return all.length === 1 ? all[0] : null;
};

async function open(path, lang, wait = 2500) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', locale: 'az' });
  const page = await ctx.newPage();
  const errors = [];
  // What a page picks at random (the pair of poets on /soz/) must be the same pick each time
  await page.addInitScript(() => { let n = 1; Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647; });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${base}${path}${lang === 'az' ? '' : `?lang=${lang}`}`, { waitUntil: 'load', timeout: 60_000 });
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(wait);
  return { page, errors, close: () => ctx.close() };
}

/** What a reader sees, to compare: the text, and how many elements of each kind */
async function look(path, lang, wait) {
  const { page, errors, close } = await open(path, lang, wait);
  const seen = await page.evaluate(() => {
    const n = {};
    for (const e of document.body.querySelectorAll('*')) if (!e.closest('.maplibregl-map, canvas')) n[e.tagName] = (n[e.tagName] ?? 0) + 1;
    return JSON.stringify([document.title, document.body.innerText.replace(/\s+/g, ' '), n, document.querySelectorAll('[data-pre]').length]);
  });
  await close();
  return seen + errors.join();
}

/** The containers the page's script filled, as plain markup */
async function take(path, source) {
  const { page, close } = await open(path, 'az');
  const found = await page.evaluate(({ source, MAX }) => {
    const was = new DOMParser().parseFromString(source, 'text/html');
    const KEEP = new Set('H1 H2 H3 H4 P UL OL LI A B I EM STRONG SPAN DIV SECTION ARTICLE NAV TABLE THEAD TBODY TR TH TD DL DT DD FIGCAPTION SMALL BDI TIME BR SUMMARY DETAILS BUTTON LABEL FIGURE BLOCKQUOTE CITE SUP SUB U MARK CODE HEADER FOOTER'.split(' '));
    const SAY = [[/^(v|num|nn|k)$/, 'data'], [/^(yr|mt|sub)$/, 'small'], [/^(who|name|tt)$/, 'b']];
    const text = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const plain = (node) => {
      if (node.nodeType === 3) return text(node.data.replace(/\s+/g, ' '));
      if (node.nodeType !== 1 || !KEEP.has(node.tagName) || node.hidden || node.getAttribute('aria-hidden') === 'true') return '';
      const inner = [...node.childNodes].map(plain).join('');
      if (node.tagName === 'BR') return '<br>';
      if (!inner.trim()) return '';
      // A control does nothing before the script runs: its words stay, as text
      let tag = /^(BUTTON|LABEL)$/.test(node.tagName) ? (/<(h\d|p|div|ul)\b/.test(inner) ? 'div' : 'span') : node.tagName.toLowerCase();
      // A span that only groups is left out, and one that marks a value, a year or a name says so
      // in HTML's own terms, for a reader that looks at the markup (the class stays, for the style)
      if (tag === 'span' && !node.attributes.length) return ` ${inner} `;
      if (tag === 'span') tag = SAY.find(([re]) => re.test(node.className))?.[1] ?? 'span';
      const attr = ['class', 'lang', 'dir', 'data-l', ...(tag === 'a' ? ['href'] : [])]
        .filter((a) => node.getAttribute(a)).map((a) => ` ${a}="${text(node.getAttribute(a)).replace(/"/g, '&quot;')}"`).join('');
      return `<${tag}${attr}>${inner}</${tag}>`;
    };
    /** As much of a long list as fits, whole items only */
    const fit = (el, room) => {
      let out = '';
      for (const c of el.childNodes) {
        let h = plain(c);
        if (!h.trim()) continue;
        if (out.length + h.length > room) {
          if (c.nodeType === 1 && c.children.length && room - out.length > 800) {
            const tag = c.tagName.toLowerCase();
            const cls = c.className && typeof c.className === 'string' ? ` class="${c.className}"` : '';
            const part = fit(c, room - out.length - 60);
            if (part && KEEP.has(c.tagName)) out += `<${tag} data-pre${cls}>${part}</${tag}>`;
          }
          break;
        }
        out += c.nodeType === 1 && /^<\w/.test(h) ? h.replace(/^<(\w+)/, '<$1 data-pre') : `<span data-pre>${h}</span>`;
      }
      return out;
    };
    const out = [];
    let room = MAX;
    const header = document.querySelector('header.hub-header');
    const all = [...(header ? [header] : []), ...document.querySelectorAll('body [id]')];
    for (const el of all) {
      const tag = el.tagName.toLowerCase();
      if (el !== header && !['h1', 'h2', 'h3', 'p', 'div', 'ul', 'ol', 'main', 'nav', 'table', 'footer', 'section'].includes(tag)) continue;
      if (el.closest('dialog, .maplibregl-map, .hub-header') !== (el === header ? header : null) || /legend|lgd|stage|^tabs$/.test(el.id)) continue;
      if (el.querySelector('canvas')) continue;
      const before = el === header ? was.querySelector('header.hub-header') : was.getElementById(el.id);
      if (!before || before.tagName !== el.tagName || (before.innerHTML.trim() && !before.querySelector(':scope > .loading'))) continue;
      if (el !== header && el.innerText.trim().split(/\s+/).length < 3) continue;
      const html = fit(el, room);
      if (!html) continue;
      room -= html.length;
      out.push({ tag, id: el === header ? '' : el.id, html });
    }
    return out;
  }, { source, MAX });
  await close();
  // A link a page makes absolute has this server's address in it
  return found.map((b) => ({ ...b, html: b.html.replaceAll(`href="${base}/`, 'href="/') }));
}

const only = process.argv.slice(2);
const paths = [...(await readFile(new URL('sitemap.xml', here), 'utf8')).matchAll(/<loc>https:\/\/azadbilik\.org([^<]+)/g)].map((m) => m[1])
  .filter((p) => !/^\/sexsler\/(?!zaman\/)./.test(p)) // a person's page is written whole by sexsler/scripts/build.mjs: nothing for a script to fill
  .filter((p) => !only.length || only.includes(p));
let bad = 0;
for (const path of paths) {
  const now = await readFile(fileOf(path), 'utf8');
  const source = strip(now);
  drafts.set(path, source);
  const fill = (blocks) => blocks.reduce((html, b) => {
    const at = slot(html, b);
    return at ? html.slice(0, at.index) + at[1] + at[2] + `<!--pre-->${b.html}<!--/pre-->` + at[3] + html.slice(at.index + at[0].length) : html;
  }, source);
  const blocks = (await take(path, source)).filter((b) => slot(source, b));
  const was = {};
  // Twice, early and late: some pages add a line (how to cite the data) when they have the time
  for (const l of ['az', 'ru', 'en']) was[l] = [await look(path, l), await look(path, l, 7000)];
  const same = async (html) => {
    drafts.set(path, html);
    for (const l of ['az', 'ru', 'en']) if (!was[l].includes(await look(path, l)) && !was[l].includes(await look(path, l, 7000))) return l;
    return null;
  };
  let html = fill(blocks);
  let kept = blocks;
  let differs = blocks.length ? await same(html) : null;
  if (differs) {
    // One of the containers is added to, not overwritten: find which, and leave those alone
    kept = [];
    for (const b of blocks) if (!(await same(fill([b])))) kept.push(b);
    html = fill(kept);
    if (await same(html)) { kept = []; html = source; }
    bad++;
  }
  drafts.delete(path);
  if (html !== now) await writeFile(fileOf(path), html);
  const words = kept.map((b) => b.html).join(' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const left = blocks.filter((b) => !kept.includes(b)).map((b) => b.id || 'header');
  console.log(`${path.padEnd(28)} +${String(words).padStart(4)} words in ${kept.length}${left.length ? `; left out, differs (${differs}): ${left.join(', ')}` : ''}`);
}
await browser.close();
server.close();
console.log(`${paths.length} pages, ${bad} with something left out`);
