// Builds /yenilikler/ («Yeniliklər», what's new) and /feed.xml (Atom) from the repositories' own history:
// the day each page of the search index (shared/search.json) first appeared, the day each archive item
// entered arxiv/data/items.json, and how many people's pages (/sexsler/<id>/) were added that day.
// Reads this checkout and its siblings ../qalereya and ../xerite. A page not committed yet counts as today's;
// an archive item not committed yet is left out.
// The history here begins with an import on 2026-11-25, so what is older than START is listed undated.
//
//   node scripts/search-index.mjs && node scripts/whatsnew.mjs      (then scripts/prerender.mjs /yenilikler/ if the page is new)
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const START = '2026-11-29', SHOWN = 8, FEED = 60;
const here = new URL('../', import.meta.url);
const dir = (repo) => fileURLToPath(repo ? new URL(`../${repo}/`, here) : here);
const git = (repo, ...args) => { try { return execFileSync('git', ['-C', dir(repo), ...args], { encoding: 'utf8', maxBuffer: 1 << 28 }); } catch { return ''; } };
const today = new Date().toISOString().slice(0, 10);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const L = ['az', 'ru', 'en'];
const three = (a) => L.map((l, i) => `<span data-l="${l}">${esc(a[i] || a[0])}</span>`).join('');

// The day a file was first committed; today when it is not committed yet; null when it does not exist
const added = (repo, path) => {
  if (!existsSync(dir(repo) + path)) return null;
  return git(repo, 'log', '--diff-filter=A', '--format=%as', '--', path).trim().split('\n').filter(Boolean).pop() || today;
};
const REPOS = [['/qalereya/', 'qalereya'], ['/xerite/', 'xerite']];
const days = new Map();
const day = (d) => { if (!days.has(d)) days.set(d, { pages: [], docs: [], people: 0 }); return days.get(d); };

// Pages
const index = JSON.parse(await readFile(new URL('shared/search.json', here), 'utf8'));
for (const p of index.pages) {
  if (!p.u.startsWith('/') || p.u === '/' || p.u === '/yenilikler/') continue;
  const [prefix, repo] = REPOS.find(([pre]) => p.u.startsWith(pre)) ?? ['/', ''];
  const d = added(repo, `${p.u.slice(prefix.length)}index.html`);
  if (d) day(d).pages.push(p);
}
// Archive items: the first commit of items.json that holds each id
const items = JSON.parse(await readFile(new URL('arxiv/data/items.json', here), 'utf8')).items;
const since = new Map();
for (const line of git('', 'log', '--reverse', '--format=%H %as', '--', 'arxiv/data/items.json').trim().split('\n').filter(Boolean)) {
  const [hash, d] = line.split(' ');
  let then; try { then = JSON.parse(git('', 'show', `${hash}:arxiv/data/items.json`)).items; } catch { continue; }
  for (const it of then) if (!since.has(it.id)) since.set(it.id, d);
}
// An item not committed yet is left out, not dated today: until its commit it is not on the site
for (const it of items) if (since.has(it.id)) day(since.get(it.id)).docs.push(it);
// People's pages, counted
const peopleLog = git('', 'log', '--diff-filter=A', '--format=@%as', '--name-only', '--', 'sexsler/*/index.html');
let at = null;
for (const line of peopleLog.split('\n')) {
  if (line.startsWith('@')) at = line.slice(1);
  else if (/^sexsler\/(?!zaman\/)[^/]+\/index\.html$/.test(line) && existsSync(dir('') + line)) day(at).people++;
}

const date = (d) => L.map((l) => new Intl.DateTimeFormat(l === 'en' ? 'en-GB' : l, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`)));
const docLine = (docs) => {
  const n = docs.length, more = n - SHOWN;
  const links = (l) => docs.slice(0, SHOWN).map((it) => `<a href="/arxiv/?i=${encodeURIComponent(it.id)}" data-keep-lang>${esc(it[l] || it.az)}</a>`).join(', ');
  const tail = [(m) => `və daha ${m}`, (m) => `и ещё ${m}`, (m) => `and ${m} more`];
  return `<li class="docs"><b>${three([`Arxiv: ${n} yeni sənəd`, `Архив: новых материалов — ${n}`, `Archive: ${n} new item${n === 1 ? '' : 's'}`])}</b><small>${
    L.map((l, i) => `<span data-l="${l}">${links(l)}${more > 0 ? `, ${tail[i](more)}` : ''}</span>`).join('')}</small></li>`;
};
const peopleLine = (n) => `<li><a href="/sexsler/" data-keep-lang><b>${three([`Şəxslər: ${n} yeni səhifə`, `Люди: новых страниц — ${n}`, `People: ${n} new page${n === 1 ? '' : 's'}`])}</b></a></li>`;
const pageLine = (p) => `<li><a href="${esc(p.u)}" data-keep-lang><b>${three(p.n)}</b><small>${three(p.s)}</small></a></li>`;
const body = (e) => e.pages.map(pageLine).join('') + (e.docs.length ? docLine(e.docs) : '') + (e.people ? peopleLine(e.people) : '');

const dated = [...days].filter(([d]) => d >= START).sort(([a], [b]) => (a < b ? 1 : -1));
const old = [...days].filter(([d]) => d < START).reduce((a, [, e]) => ({ pages: [...a.pages, ...e.pages], docs: [...a.docs, ...e.docs], people: a.people + e.people }), { pages: [], docs: [], people: 0 });
const list = dated.map(([d, e]) => `<section class="day"><h2><time datetime="${d}">${three(date(d))}</time></h2><ul>${body(e)}</ul></section>`).join('\n    ')
  + `\n    <section class="day"><h2>${three(['Əvvəllər', 'Раньше', 'Earlier'])}</h2><ul>${body(old)}</ul></section>`;

const path = new URL('yenilikler/index.html', here);
const MARK = /<!--new-->[\s\S]*<!--\/new-->/;
const page = existsSync(path) ? await readFile(path, 'utf8') : null;
if (!page || !MARK.test(page)) throw new Error('yenilikler/index.html needs a <!--new--><!--/new--> pair to fill');
await writeFile(path, page.replace(MARK, () => `<!--new-->\n    ${list}\n    <!--/new-->`));

// Atom: a page is an entry; a day's archive items are one entry
const entries = dated.flatMap(([d, e]) => [
  ...e.pages.map((p) => ({ id: `https://azadbilik.org${p.u}`, link: `https://azadbilik.org${p.u}`, d, title: p.n[0], sum: [p.s[0], `${p.n[1]}: ${p.s[1]}`, `${p.n[2]}: ${p.s[2]}`].join(' · ') })),
  ...(e.docs.length ? [{ id: `https://azadbilik.org/arxiv/#${d}`, link: 'https://azadbilik.org/arxiv/', d, title: `Arxiv: ${e.docs.length} yeni sənəd`, sum: e.docs.slice(0, SHOWN).map((it) => it.az).join(', ') }] : []),
  ...(e.people ? [{ id: `https://azadbilik.org/sexsler/#${d}`, link: 'https://azadbilik.org/sexsler/', d, title: `Şəxslər: ${e.people} yeni səhifə`, sum: '' }] : []),
]).slice(0, FEED);
await writeFile(new URL('feed.xml', here), `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="az">
  <title>Azad Bilik: yeniliklər</title>
  <subtitle>Azərbaycan mədəniyyəti və tarixi haqqında açıq bilik: yeni səhifələr və arxiv sənədləri</subtitle>
  <link href="https://azadbilik.org/yenilikler/"/>
  <link rel="self" type="application/atom+xml" href="https://azadbilik.org/feed.xml"/>
  <id>https://azadbilik.org/</id>
  <updated>${entries[0]?.d ?? today}T00:00:00Z</updated>
  <author><name>Azad Bilik</name></author>
${entries.map((e) => `  <entry>
    <title>${esc(e.title)}</title>
    <link href="${esc(e.link)}"/>
    <id>${esc(e.id)}</id>
    <updated>${e.d}T00:00:00Z</updated>
    <summary>${esc(e.sum)}</summary>
  </entry>`).join('\n')}
</feed>
`);
console.log(`${dated.length} days since ${START} (${dated.map(([d, e]) => `${d.slice(5)}: ${e.pages.length}p ${e.docs.length}d ${e.people}h`).join(', ')}); earlier ${old.pages.length} pages, ${old.docs.length} items; feed ${entries.length} entries`);
