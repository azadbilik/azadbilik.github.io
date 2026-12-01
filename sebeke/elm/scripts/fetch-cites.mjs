// Who cites the most-cited researchers: for each of the TOP researchers (by citations of their works with at most
// AUTHOR_CAP authors, as in the network), OpenAlex counts the works citing them, grouped by country, institution and
// author. Three grouped requests per 100 cited works. Cached per researcher in data/raw-cites/ (git-ignored); a re-run
// resumes, and it stops cleanly when the free daily budget is spent. No API key, no email sent.
//   node scripts/fetch-cites.mjs [TOP=300]
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
const raw = join(here, '..', 'data', 'raw'), out = join(here, '..', 'data', 'raw-cites');
mkdirSync(out, { recursive: true });
const TOP = +(process.argv[2] ?? 300), AUTHOR_CAP = 25, MINW = 2, CHUNK = 100;
const GROUPS = { countries: 'authorships.countries', insts: 'authorships.institutions.id', authors: 'authorships.author.id' };

const works = new Map();
for (const f of readdirSync(raw).filter(f => f.endsWith('.json.gz')).sort())
  for (const w of JSON.parse(gunzipSync(readFileSync(join(raw, f))))) works.set(w.id, w);
const authors = new Map(); // id -> {w, cites, ids:[]}
for (const w of works.values()) {
  const au = w.authorships ?? [];
  if (au.length > AUTHOR_CAP) continue;
  for (const a of au) {
    const id = a.author?.id; if (!id || !(a.institutions ?? []).some(i => i.country_code === 'AZ')) continue;
    let r = authors.get(id); if (!r) authors.set(id, r = { w: 0, cites: 0, ids: new Set() });
    if (r.ids.has(w.id)) continue;
    r.w++; r.cites += w.cited_by_count ?? 0; if (w.cited_by_count > 0) r.ids.add(w.id);
  }
}
const targets = [...authors.entries()].filter(([, r]) => r.w >= MINW).sort((a, b) => b[1].cites - a[1].cites).slice(0, TOP);
console.log('targets', targets.length, 'requests at most', targets.reduce((s, [, r]) => s + 3 * Math.ceil(r.ids.size / CHUNK), 0));
if (process.argv[3] === 'dry') process.exit(0);

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url) {
  for (let tries = 0; ; ) {
    try {
      const res = await fetch(url);
      if (res.ok) return res.json();
      if (res.status === 429 && res.headers.get('x-ratelimit-remaining') === '0') { console.log('daily budget spent; run again after', Math.round(+res.headers.get('x-ratelimit-reset') / 3600), 'h'); process.exit(2); }
      if (!(res.status === 429 || res.status >= 500)) throw new Error('HTTP ' + res.status + ' ' + (await res.text()).slice(0, 300));
    } catch (e) { if (String(e.message).startsWith('HTTP')) throw e; }
    if (++tries >= 8) throw new Error('giving up on ' + url);
    await sleep(3000 * tries);
  }
}
let done = 0;
for (const [id, r] of targets) {
  const short = id.slice(21), f = join(out, short + '.json');
  if (existsSync(f)) { done++; continue; }
  const ids = [...r.ids].map(x => x.slice(21)), chunks = [];
  for (let i = 0; i < ids.length; i += CHUNK) {
    const c = { works: ids.slice(i, i + CHUNK) };
    for (const [k, g] of Object.entries(GROUPS)) {
      const j = await get(`https://api.openalex.org/works?filter=cites:${c.works.join('|')}&group_by=${g}&per-page=200`);
      c.count = j.meta.count;
      c[k] = j.group_by.map(x => [x.key.replace('https://openalex.org/', ''), x.key_display_name, x.count]);
      await sleep(120);
    }
    chunks.push(c);
  }
  writeFileSync(f, JSON.stringify({ id: short, chunks }));
  if (++done % 10 === 0) console.log('researchers', done, '/', targets.length);
}
console.log('done', done);
