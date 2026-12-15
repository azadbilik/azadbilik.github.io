// Builds sitemap.xml: every indexable page of azadbilik.org, this checkout's and its siblings'
// ../xerite and ../qalereya (project pages on the same host), dated by each page's last commit.
// Left out: noindex pages, the admin, and the gallery's per-picture stubs (they redirect).
//
//   node scripts/sitemap.mjs        after adding, moving or removing a page
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const HOST = 'https://azadbilik.org/';
const here = new URL('../', import.meta.url);
const repos = [
  { dir: here, prefix: '', skip: /^(admin|axin)\// },
  { dir: new URL('../xerite/', here), prefix: 'xerite/', skip: /^$/ },
  { dir: new URL('../qalereya/', here), prefix: 'qalereya/', skip: /^p\// },
];

const urls = [];
for (const { dir, prefix, skip } of repos) {
  if (!existsSync(dir)) throw new Error(`missing checkout: ${fileURLToPath(dir)}`);
  const git = (...args) => execFileSync('git', ['-C', fileURLToPath(dir), ...args], { encoding: 'utf8', maxBuffer: 1 << 26 }).trim();
  const pages = git('ls-files', 'index.html', '*/index.html').split('\n').filter((p) => p && !skip.test(p));
  for (const p of pages) {
    const html = await readFile(new URL(p, dir), 'utf8');
    if (/<meta name="robots"[^>]*noindex/.test(html)) continue;
    const loc = HOST + prefix + p.replace(/index\.html$/, '');
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (canonical !== loc) { console.warn(`skipped ${loc}: canonical is ${canonical ?? 'missing'}`); continue; }
    urls.push({ loc, lastmod: git('log', '-1', '--format=%cs', '--', p) });
  }
}
urls.sort((a, b) => (a.loc < b.loc ? -1 : 1));
await writeFile(new URL('sitemap.xml', here), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`);
console.log(`sitemap.xml: ${urls.length} pages`);
