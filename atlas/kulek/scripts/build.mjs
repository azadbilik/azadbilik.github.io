// Builds data/wind.json for «Bakının küləkləri» (/atlas/kulek/): where Baku's wind blows from and how hard,
// hour by hour over thirty years, counted by month, by sixteen compass directions and by speed class.
//
// Source: Open-Meteo's historical weather API (https://open-meteo.com/en/docs/historical-weather-api), which
// serves the ERA5 reanalysis of ECMWF / Copernicus (CC BY 4.0). It is a weather model's reconstruction on a
// grid, not a weather station's record: the cell nearest to the point asked for (40.41 N, 49.87 E) is used.
// Wind at ten metres above the ground, metres a second, hours in Baku time.
// models=era5 is asked for by name: left to choose, the service joins ERA5 to a finer model from 2017 on,
// and the join shows as a false drop in wind speed (a yearly mean of about 6 m/s falling to 4.6).
//
//   node atlas/kulek/scripts/build.mjs        (asks for the years FROM–TO five at a time; about a minute)
import { writeFile } from 'node:fs/promises';

const FROM = 1996, TO = 2025, LAT = 40.41, LON = 49.87;
const EDGES = [2, 5, 8, 11];          // speed classes in m/s: under 2, 2–5, 5–8, 8–11, 11 and over
const STRONG = 11;                    // a "windy day" has at least one hour at or over this
const cls = (v) => { let i = 0; while (i < EDGES.length && v >= EDGES[i]) i++; return i; };
const months = Array.from({ length: 12 }, () => Array.from({ length: 16 }, () => Array(EDGES.length + 1).fill(0)));
const years = [];
let hours = 0, place = null;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

for (let y = FROM; y <= TO; y += 5) {
  const end = Math.min(TO, y + 4);
  const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${LAT}&longitude=${LON}&start_date=${y}-01-01&end_date=${end}-12-31&hourly=wind_speed_10m,wind_direction_10m&wind_speed_unit=ms&timezone=Asia%2FBaku&models=era5`;
  let d;
  for (let tries = 0; ; tries++) {
    const r = await fetch(url);
    if (r.ok) { d = await r.json(); break; }
    if (tries > 3) throw new Error(`${r.status} for ${y}–${end}: ${(await r.text()).slice(0, 200)}`);
    await pause(20000);
  }
  place ??= [d.latitude, d.longitude, d.elevation];
  const { time, wind_speed_10m: v, wind_direction_10m: dir } = d.hourly;
  const per = new Map();
  for (let i = 0; i < time.length; i++) {
    if (v[i] == null || dir[i] == null) continue;
    const yr = +time[i].slice(0, 4), mo = +time[i].slice(5, 7) - 1, day = time[i].slice(0, 10);
    months[mo][Math.round(dir[i] / 22.5) % 16][cls(v[i])]++;
    if (!per.has(yr)) per.set(yr, { sum: 0, n: 0, days: new Set(), north: 0, south: 0 });
    const p = per.get(yr); p.sum += v[i]; p.n++; hours++;
    if (v[i] >= STRONG) p.days.add(day);
  }
  for (const [yr, p] of per) years.push([yr, +(p.sum / p.n).toFixed(2), p.days.size]);
  console.log(`${y}–${end}: ${time.length} hours`);
  await pause(1500);
}
await writeFile(new URL('../data/wind.json', import.meta.url), JSON.stringify({
  source: 'Open-Meteo historical weather API, ERA5 reanalysis (ECMWF / Copernicus)', url: 'https://open-meteo.com/en/docs/historical-weather-api',
  asked: [LAT, LON], cell: place, from: FROM, to: TO, edges: EDGES, strong: STRONG, hours, months, years, built: new Date().toISOString().slice(0, 10),
}));
const dirs = Array(16).fill(0); let calm = 0, strong = 0;
for (const m of months) m.forEach((c, i) => { dirs[i] += c.reduce((a, b) => a + b, 0); calm += c[0]; strong += c[4]; });
console.log(`${hours} hours, cell ${place}; by direction % ${dirs.map((n) => (100 * n / hours).toFixed(1)).join(' ')}; under ${EDGES[0]} m/s ${(100 * calm / hours).toFixed(1)}%, ${STRONG}+ m/s ${(100 * strong / hours).toFixed(1)}%`);
console.log(years.map(([y, v, n]) => `${y}:${v}/${n}`).join(' '));
