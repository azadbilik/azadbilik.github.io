// Soviet-era dissertations and their avtoreferats by Azerbaijani scholars (up to 1991), from the Russian State Library's
// public catalogue (search.rsl.ru). Only bibliographic facts are kept (see build-rsl.mjs). Slow on purpose: one request
// every DELAY ms. The catalogue shows at most 100 pages of 10 per query, so each collection is cut by year.
// Result pages are cached in data/raw-rsl/ (git-ignored); a re-run resumes.
//   node scripts/fetch-rsl.mjs
import { writeFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'raw-rsl');
mkdirSync(out, { recursive: true });
const BASE = 'https://search.rsl.ru', DELAY = 3000, Y0 = 1930, Y1 = 1991;
// Baku-published ones, then those published elsewhere (Moscow, Leningrad, Serpukhov…) whose record has an Azerbaijani
// patronymic (оглы / кызы) or names Azerbaijan; build-rsl.mjs drops the likely Turkmen and Kyrgyz ones.
const QUERIES = [
  ['autoref', 'pub_place:Баку col:autoref'], ['disser', 'pub_place:Баку col:disser'],
  ['xautoref', 'col:autoref (оглы OR кызы OR азерб* OR АзССР) NOT pub_place:Баку'], ['xdisser', 'col:disser (оглы OR кызы OR азерб* OR АзССР) NOT pub_place:Баку'],
];
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const sleep = ms => new Promise(r => setTimeout(r, ms));

let cookie = '', token = '';
async function session() {
  const res = await fetch(BASE + '/ru/search', { headers: { 'User-Agent': UA } });
  cookie = res.headers.getSetCookie().map(c => c.split(';')[0]).join('; ');
  token = /csrf-token" content="([^"]+)/.exec(await res.text())[1];
}
async function page(search, yf, yt, p) {
  for (let tries = 0; ; tries++) {
    const body = new URLSearchParams({ _csrf: token, 'SearchFilterForm[search]': search, 'SearchFilterForm[page]': p, 'SearchFilterForm[pubyearfrom]': yf, 'SearchFilterForm[pubyearto]': yt });
    try {
      const res = await fetch(BASE + '/site/ajax-search?language=ru', { method: 'POST', body, headers: { 'User-Agent': UA, Cookie: cookie, 'X-CSRF-Token': token, 'X-Requested-With': 'XMLHttpRequest', Referer: BASE + '/ru/search', 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' } });
      if (res.ok) { const j = await res.json(); await sleep(DELAY); return j; }
      if (res.status === 400 || res.status === 403) await session();
      console.log('HTTP', res.status, search, yf, p);
    } catch (e) { console.log('error', e.message); }
    if (tries >= 6) throw new Error('giving up');
    await sleep(DELAY * 5 * (tries + 1));
  }
}

await session();
for (const [col, q] of QUERIES) for (let y = Y0; y <= Y1; y++) {
  const tag = `${col}-${y}`, done = join(out, tag + '.done');
  if (existsSync(done)) continue;
  for (let p = 1; ; p++) {
    const f = join(out, `${tag}-p${String(p).padStart(3, '0')}.json`);
    let j;
    if (existsSync(f)) j = JSON.parse(readFileSync(f, 'utf8'));
    else {
      j = await page(q, y, y, p);
      if (p === 1 && j.TotalHits > 1000) console.log('WARNING over 1000:', tag, j.TotalHits);
      writeFileSync(f, JSON.stringify({ TotalHits: j.TotalHits, MaxPage: j.MaxPage, content: j.content }));
    }
    if (p >= Math.min(j.MaxPage, 100) || !j.TotalHits) break;
  }
  writeFileSync(done, '');
  console.log(tag, 'done');
}
console.log('all done');
