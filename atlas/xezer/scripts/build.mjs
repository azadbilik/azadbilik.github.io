// Builds data/level.json for «Xəzərin səviyyəsi» (/atlas/xezer/): the level of the Caspian Sea since 1992
// as radar altimeters measure it from orbit (TOPEX/Poseidon, Jason-1, -2, -3, Sentinel-6A), one reading
// about every ten days.
//
// Source: NASA's Global Water Monitor (G-REALM), lake 000270, https://earth.gsfc.nasa.gov/gwm/lake/270
// The file's column 15 is taken: the height in metres above mean sea level (EGM2008 geoid).
// Readings without a height (the file's 9999.99) are left out.
//
//   node atlas/xezer/scripts/build.mjs            (downloads the series; run it again to bring the page up to date)
//   node atlas/xezer/scripts/build.mjs file.txt   (reads a copy already downloaded)
import { readFile, writeFile } from 'node:fs/promises';

const URL_ = 'https://earth.gsfc.nasa.gov/gwm/timeseries/lake000270.10d.2.txt';
const text = process.argv[2] ? await readFile(process.argv[2], 'utf8')
  : await fetch(URL_, { headers: { 'User-Agent': 'Mozilla/5.0' } }).then((r) => { if (!r.ok) throw new Error(`${r.status} ${URL_}`); return r.text(); });

const points = [];
for (const line of text.split('\n')) {
  const c = line.trim().split(/\s+/);
  if (c.length !== 16 || !/^\d{8}$/.test(c[2])) continue;
  const h = +c[14];
  if (h > 9000) continue;
  points.push([`${c[2].slice(0, 4)}-${c[2].slice(4, 6)}-${c[2].slice(6)}`, h]);
}
if (points.length < 1000) throw new Error(`Only ${points.length} readings: has the file's layout changed?`);
// A year's mean, for the years with readings in at least ten of its twelve months
const byYear = new Map();
for (const [d, h] of points) { const y = +d.slice(0, 4); if (!byYear.has(y)) byYear.set(y, []); byYear.get(y).push([d, h]); }
const years = [...byYear].filter(([, v]) => new Set(v.map(([d]) => d.slice(5, 7))).size >= 10)
  .map(([y, v]) => [y, +(v.reduce((a, [, h]) => a + h, 0) / v.length).toFixed(2), v.length]);
const top = points.reduce((a, p) => (p[1] > a[1] ? p : a)), low = points.reduce((a, p) => (p[1] < a[1] ? p : a));
await writeFile(new URL('../data/level.json', import.meta.url), JSON.stringify({
  source: 'NASA Global Water Monitor (G-REALM), lake 000270 Caspian Sea', url: 'https://earth.gsfc.nasa.gov/gwm/lake/270', file: URL_,
  version: text.match(/^(\S+)\s+: Data Processing Version ID/m)?.[1] ?? null, datum: 'metres above mean sea level, EGM2008 geoid',
  fetched: new Date().toISOString().slice(0, 10), points, years, top, low,
}));
console.log(`${points.length} readings, ${points[0][0]} to ${points.at(-1)[0]}; highest ${top[1]} m on ${top[0]}, lowest ${low[1]} m on ${low[0]}; ${years.length} full years, ${years[0][0]}: ${years[0][1]} … ${years.at(-1)[0]}: ${years.at(-1)[1]}`);
