// Builds zaman/data/ for «Söz əsrlər boyu» (/soz/zaman/): how often each word form is used in the
// library's Azerbaijani texts, period by period.
//
// Reads the kitabxana.az library database (local PostgreSQL), as build.mjs does: the connection
// string comes from DATABASE_URL, or else from <repo>/apps/api/.env, and is written nowhere.
// Only counts leave the database: no text.
//
//   KITABXANA_REPO=~/irs-az node scripts/words.mjs      (needs psql on the PATH)
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';

const MIN = 5;                // a form is kept when the library has it at least this many times
const PARTS = 16;             // the texts are read in this many goes
const out = new URL('../zaman/data/', import.meta.url);
const repo = process.env.KITABXANA_REPO ?? join(homedir(), 'irs-az');

let url = process.env.DATABASE_URL;
if (!url) {
  const env = await readFile(join(repo, 'apps/api/.env'), 'utf8');
  url = env.match(/^DATABASE_URL\s*=\s*"?([^"\n]+)"?/m)?.[1];
}
if (!url) throw new Error('No DATABASE_URL');
url = url.replace(/[?&]schema=[^&]*/, '');   // Prisma's parameter, unknown to psql
const sql = (q) => execFileSync('psql', [url, '-At', '-v', 'ON_ERROR_STOP=1', '-c', q], { encoding: 'utf8', maxBuffer: 1 << 30 })
  .split('\n').filter(Boolean).map((l) => JSON.parse(l));

// The periods: a century each up to the eighteenth, half a century after it
const PERIODS = [
  { id: 'xiv', from: 0, to: 1399 }, { id: 'xv', from: 1400, to: 1499 }, { id: 'xvi', from: 1500, to: 1599 },
  { id: 'xvii', from: 1600, to: 1699 }, { id: 'xviii', from: 1700, to: 1799 }, { id: 'xix1', from: 1800, to: 1849 },
  { id: 'xix2', from: 1850, to: 1899 }, { id: 'xx1', from: 1900, to: 1949 }, { id: 'xx2', from: 1950, to: 9999 },
];
// An author with no years is placed by the library's century, when it names one period of ours
const BY_CENTURY = { 'XIII əsr': 0, 'XIII-XIV əsr': 0, 'XIV əsr': 0, 'XV əsr': 1, 'XVI əsr': 2, 'XVII əsr': 3, 'XVIII əsr': 4 };
// When a text was written: the work's own year if the library has one within the author's life
// (an edition's year is not taken), or else the middle of the author's life
function periodOf({ year, born, died, century }) {
  let y = null;
  if (year && (!born || year >= born + 10) && (!died || year <= died + 1)) y = year;
  else if (born && died) y = Math.round((born + died) / 2);
  else if (born) y = born + 35;
  else if (died) y = died - 20;
  if (y != null) return PERIODS.findIndex((p) => y >= p.from && y <= p.to);
  return BY_CENTURY[century] ?? -1;
}

// The same reading of a text as build.mjs
const plain = (md) => md
  .replace(/^\[\^[^\]]+\]:.*$/gm, '')
  .replace(/\[\^[^\]]+\]/g, '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/^\s{0,3}(#{1,6}|>|[-*+]\s|\d+\.\s)/gm, ' ')
  .replace(/[*_~`]+/g, ' ');
const LET = 'a-zçəğıöşüâîûäëïéè';
const WORD = new RegExp(`[${LET}]+(?:’[${LET}]+)*`, 'g');
const tokens = (md) => plain(md).normalize('NFC').toLocaleLowerCase('az').replace(/[ʼ'`ʻ‘′]/g, '’').match(WORD) ?? [];
// One key for the spellings of one form: «mə’na» and «məna», «kâr» and «kar»
const key = (w) => w.replace(/’/g, '').replace(/[âä]/g, 'a').replace(/[îï]/g, 'i').replace(/û/g, 'u').replace(/[éèë]/g, 'e');

const VISIBLE = `w.status = 'PUBLISHED' AND a.status = 'PUBLISHED' AND w."originalLang" = 'AZ_LATIN' AND w.body <> ''`;
const counts = new Map();
const totals = PERIODS.map(() => 0), works = PERIODS.map(() => 0), authors = PERIODS.map(() => new Set());
const left = { works: 0, words: 0, folk: 0, folkWords: 0 };
for (let part = 0; part < PARTS; part++) {
  const rows = sql(`SELECT row_to_json(x) FROM (
    SELECT w.body, w.year, a.id AS a, a."bornYear" AS born, a."diedYear" AS died, a.period AS century, a.type
    FROM "Work" w JOIN "Author" a ON a.id = w."authorId"
    WHERE ${VISIBLE} AND abs(hashtext(w.slug)) % ${PARTS} = ${part}) x`);
  for (const r of rows) {
    const words = tokens(r.body);
    const p = r.type === 'FOLK' || r.century === 'Xalq yaradıcılığı' ? -2 : periodOf(r);
    if (p === -2) { left.folk++; left.folkWords += words.length; continue; }
    if (p < 0) { left.works++; left.words += words.length; continue; }
    works[p]++; authors[p].add(r.a); totals[p] += words.length;
    for (const w of words) {
      const k = key(w);
      let c = counts.get(k);
      if (!c) counts.set(k, c = new Uint32Array(PERIODS.length));
      c[p]++;
    }
  }
  process.stdout.write(`\r${part + 1}/${PARTS} · ${counts.size} forms`);
}
console.log();

// One file for each first two letters; a line is the form, a tab, and its count in each period (nothing for none)
const shards = new Map();
let kept = 0;
for (const [w, c] of counts) {
  if (c.reduce((a, b) => a + b, 0) < MIN) continue;
  kept++;
  const s = [...w].slice(0, 2).join('');
  if (!shards.has(s)) shards.set(s, []);
  shards.get(s).push(`${w}\t${[...c].map((n) => n || '').join(',')}`);
}
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
let bytes = 0, biggest = ['', 0];
for (const [s, lines] of shards) {
  const text = lines.sort().join('\n');
  bytes += Buffer.byteLength(text);
  if (text.length > biggest[1]) biggest = [s, text.length];
  // file names in plain letters: the two letters' code points
  await writeFile(new URL(`${[...s].map((ch) => ch.codePointAt(0).toString(16)).join('-')}.txt`, out), text);
}
await writeFile(new URL('meta.json', out), JSON.stringify({
  built: new Date().toISOString().slice(0, 10), min: MIN,
  periods: PERIODS.map((p, i) => ({ id: p.id, from: p.from || null, to: p.to === 9999 ? null : p.to, words: totals[i], works: works[i], authors: authors[i].size })),
  forms: kept, left,
}, null, 1));
console.log(`${kept} of ${counts.size} forms in ${shards.size} files, ${(bytes / 1e6).toFixed(1)} MB; biggest ${biggest[0]} ${(biggest[1] / 1e3).toFixed(0)} KB`);
console.log(PERIODS.map((p, i) => `${p.id} ${totals[i]}`).join(' · '), '· left out', JSON.stringify(left));
