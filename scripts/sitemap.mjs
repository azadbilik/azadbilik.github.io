// Builds sitemap.xml and llms.txt (the same pages with what each is, for AI tools; llmstxt.org): every indexable page of azadbilik.org, this checkout's and its siblings'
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
  { dir: here, prefix: '', skip: /^admin\// },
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
    const text = (re) => html.match(re)?.[1].replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim() ?? '';
    const title = text(/<title>([^<]*)/).replace(/ · Azad Bilik$/, '');
    const about = text(/<meta name="description" content="([^"]*)"/);
    urls.push({ loc, title, about, lastmod: git('log', '-1', '--format=%cs', '--', p) });
  }
}
urls.sort((a, b) => (a.loc < b.loc ? -1 : 1));
// Each page is also in Russian and English, at ?lang= (shared/theme.js names the same alternates in the page)
const alternates = (loc) => [['az', loc], ['ru', `${loc}?lang=ru`], ['en', `${loc}?lang=en`], ['x-default', loc]]
  .map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${h}"/>`).join('');
await writeFile(new URL('sitemap.xml', here), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map((u) => `<url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}${alternates(u.loc)}</url>`).join('\n')}
</urlset>
`);

const SECTIONS = [['Qalereya', 'qalereya/'], ['Ədəbi xəritələr', 'xeriteler/', 'xerite/'], ['Atlas', 'atlas/'], ['Gəzinti', 'gezinti/'], ['Xalçalar', 'xalca/'], ['Musiqi', 'musiqi/'], ['Şəbəkələr', 'sebeke/', 'soz/'], ['Arxiv', 'arxiv/']];
const home = urls.find((u) => u.loc === HOST);
const line = (u) => `- [${u.title}](${u.loc})${u.about ? `: ${u.about}` : ''}`;
// llms.txt names the index of people, not each of their pages (sitemap.xml has them all)
const inSection = (u) => SECTIONS.find(([, ...ps]) => ps.some((p) => u.loc.startsWith(HOST + p)));
await writeFile(new URL('llms.txt', here), `# Azad Bilik

> ${home.about}

Pages are in Azerbaijani; add ?lang=ru or ?lang=en for Russian or English. The texts themselves are in the library, https://kitabxana.az. The data behind the pages is open: https://github.com/azadbilik/data

${SECTIONS.map((s) => `## ${s[0]}\n\n${urls.filter((u) => inSection(u) === s).map(line).join('\n')}`).join('\n\n')}

## Layihə

${urls.filter((u) => u !== home && !inSection(u) && !/\/sexsler\/(?!zaman\/)./.test(u.loc)).map(line).join('\n')}
`);
console.log(`sitemap.xml, llms.txt: ${urls.length} pages`);
