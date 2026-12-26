// Gəzinti walking maps: a city's data/places.json + data/walks.json + data/about.json (by hand)
// → its data/site.json (the page reads it). data/city.json gives the area to fetch streets in
// (bbox: s,w,n,e) and the OSM way drawn as the walls (outlineWay; optional).
//
//   node gezinti/scripts/build.mjs <city>            e.g. icerisheher, seki; uses the downloads cached in <city>/data/raw/
//   node gezinti/scripts/build.mjs <city> --refresh  downloads Wikidata, Wikipedia, Commons and OpenStreetMap again
//
// No dates of our own: Wikidata's inception years often disagree with the articles (rebuilds, rough
// centuries), so the article's opening carries the date.
// Per place: name from Wikidata, position from OpenStreetMap when an OSM feature carries the
// place's Wikidata id (Wikidata's own points are often rounded or shared by a whole complex), else
// Wikidata, else the place's own "at". Text: the opening of the Wikipedia article in each language.
// Photo: the place's own "img" (a Commons file name) if it has one, else the Wikidata image (P18),
// with author and licence from Commons. Walks follow the streets:
// the shortest way on OpenStreetMap's footways and streets between consecutive stops.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const CITY = process.argv.slice(2).find((a) => !a.startsWith('-'));
if (!CITY) throw new Error('usage: node gezinti/scripts/build.mjs <city> [--refresh]');
const ROOT = new URL(`../${CITY}/`, import.meta.url).pathname;
const RAW = ROOT + 'data/raw/';
const REFRESH = process.argv.includes('--refresh');
const UA = { 'User-Agent': 'azadbilik.org map builder (https://azadbilik.org)' };
const LANGS = ['az', 'ru', 'en'];

const json = async (f) => JSON.parse(await readFile(f, 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function cached(name, get) {
  const f = RAW + name;
  if (!REFRESH && existsSync(f)) return json(f);
  const v = await get();
  await writeFile(f, JSON.stringify(v));
  return v;
}
async function fetchJSON(url, opts = {}) {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(url, { ...opts, headers: { ...UA, ...opts.headers } });
    if (r.ok) return r.json();
    if (r.status === 404) return null;
    console.warn(`  ${r.status} ${url.slice(0, 90)}… retrying`);
    await sleep(2000 * 2 ** i);
  }
  throw new Error('gave up: ' + url);
}
const overpass = (q) => fetchJSON('https://overpass-api.de/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: q }) });

await mkdir(RAW, { recursive: true });
const { bbox: BBOX, outlineWay: OUTLINE_WAY, walkTrunk: WALK_TRUNK, joinGap: JOIN_GAP, snap: SNAP } = await json(ROOT + 'data/city.json');
const places = await json(ROOT + 'data/places.json');
const walks = await json(ROOT + 'data/walks.json');
// our own short texts (by hand, from the articles), for the walks' stops first; where a place has
// one, the card shows it instead of the Wikipedia opening
const about = existsSync(ROOT + 'data/about.json') ? await json(ROOT + 'data/about.json') : {};
for (const id of Object.keys(about)) if (!places.some((p) => p.id === id)) throw new Error('about.json: no place ' + id);
const qids = places.map((p) => p.qid);

// ---- Wikidata
const wd = await cached('wikidata.json', async () => {
  const q = `SELECT ?i ?c ?img ?inc ?prec ?lab ?ll ?art WHERE { VALUES ?i { ${qids.map((q) => 'wd:' + q).join(' ')} }
    OPTIONAL { ?i wdt:P625 ?c } OPTIONAL { ?i wdt:P18 ?img }
    OPTIONAL { ?i p:P571/psv:P571 [ wikibase:timeValue ?inc; wikibase:timePrecision ?prec ] }
    OPTIONAL { ?i rdfs:label ?lab FILTER(lang(?lab) IN ("az","ru","en")) BIND(lang(?lab) AS ?ll) }
    OPTIONAL { ?art schema:about ?i; schema:isPartOf ?w FILTER(?w IN (<https://az.wikipedia.org/>, <https://ru.wikipedia.org/>, <https://en.wikipedia.org/>)) } }`;
  return (await fetchJSON('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q))).results.bindings;
});
const W = {};
for (const b of wd) {
  const q = b.i.value.split('/').pop();
  const w = (W[q] ??= { name: {}, wiki: {}, img: null, c: null, inc: null });
  if (b.lab) w.name[b.ll.value] = b.lab.value;
  if (b.c && !w.c) w.c = b.c.value.match(/Point\(([-\d.]+) ([-\d.]+)\)/).slice(1).map(Number);
  if (b.img && !w.img) w.img = decodeURIComponent(b.img.value.split('/').pop());
  if (b.inc && !w.inc) w.inc = { y: parseInt(b.inc.value.replace(/^\+?(-?\d+).*/, '$1'), 10), p: +b.prec.value };
  if (b.art) {
    const u = new URL(b.art.value);
    w.wiki[u.hostname.slice(0, 2)] = decodeURIComponent(u.pathname.replace('/wiki/', ''));
  }
}

// ---- Wikipedia: the article's opening, two sentences or so
const wiki = await cached('wikipedia.json', async () => {
  const out = {};
  for (const q of qids) for (const l of LANGS) {
    const t = W[q]?.wiki[l];
    if (!t) continue;
    const s = await fetchJSON(`https://${l}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t)}`);
    if (s?.extract) out[`${q}/${l}`] = { title: s.titles?.normalized ?? t, extract: s.extract };
    await sleep(100);
  }
  return out;
});
function opening(text, max = 340) {
  const parts = text.replace(/\s*\([^()]*\)/g, '').replace(/\s+/g, ' ').trim().match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g) ?? [text];
  let out = '';
  for (const p of parts) {
    if (out && (out + p).length > max) break;
    out += p;
  }
  return out.trim();
}

// ---- Commons: a 640px picture, its author and licence
const imgOf = (p) => p.img ?? W[p.qid]?.img;
const files = [...new Set(places.map(imgOf).filter(Boolean))];
const commons = await cached('commons.json', async () => {
  const out = {};
  for (let i = 0; i < files.length; i += 40) {
    const titles = files.slice(i, i + 40).map((f) => 'File:' + f).join('|');
    const r = await fetchJSON(`https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=640&titles=${encodeURIComponent(titles)}`);
    const norm = Object.fromEntries((r.query.normalized ?? []).map((n) => [n.to, n.from]));
    for (const p of Object.values(r.query.pages)) {
      const ii = p.imageinfo?.[0];
      if (!ii) continue;
      const m = ii.extmetadata ?? {};
      const strip = (s) => (s ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      out[(norm[p.title] ?? p.title).replace(/^File:/, '')] = {
        thumb: ii.thumburl, w: ii.thumbwidth, h: ii.thumbheight, page: ii.descriptionurl,
        artist: strip(m.Artist?.value).slice(0, 80), license: strip(m.LicenseShortName?.value),
      };
    }
  }
  return out;
});

// ---- OpenStreetMap: positions, the walls, the streets
const osmPlaces = await cached('osm-wikidata.json', () => overpass(`[out:json][timeout:90];nwr["wikidata"](${BBOX});out tags center;`));
const osmAt = {};
for (const e of osmPlaces.elements) {
  const c = e.center ?? e;
  if (c.lat && !osmAt[e.tags.wikidata]) osmAt[e.tags.wikidata] = [c.lon, c.lat];
}
const osm = await cached('osm.json', () => overpass(`[out:json][timeout:90];(way["highway"](${BBOX});${OUTLINE_WAY ? `way(${OUTLINE_WAY});` : ''});out tags geom;`));
const outline = OUTLINE_WAY ? osm.elements.find((e) => e.id === OUTLINE_WAY).geometry.map((p) => [+p.lon.toFixed(6), +p.lat.toFixed(6)]) : null;

const R = 6371008.8, rad = Math.PI / 180;
const dist = (a, b) => {
  const x = (b[0] - a[0]) * rad * Math.cos(((a[1] + b[1]) / 2) * rad), y = (b[1] - a[1]) * rad;
  return Math.hypot(x, y) * R;
};
// a town's main street can be tagged trunk: city.json "walkTrunk" lets the walks use it
const NO_WALK = /^(motorway|trunk|raceway|construction|proposed)/;
const nodes = new Map(); // "lon,lat" → { p, edges: [[key, m]] }
for (const e of osm.elements) {
  const h = e.tags?.highway;
  if (!h || (NO_WALK.test(h) && !(WALK_TRUNK && h === 'trunk')) || e.tags.foot === 'no' || e.tags.access === 'private') continue;
  const pts = e.geometry.map((p) => [p.lon, p.lat]);
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], ka = a.join(), kb = b.join(), m = dist(a, b);
    (nodes.get(ka) ?? nodes.set(ka, { p: a, edges: [] }).get(ka)).edges.push([kb, m]);
    (nodes.get(kb) ?? nodes.set(kb, { p: b, edges: [] }).get(kb)).edges.push([ka, m]);
  }
}
// OSM sometimes draws a park's paths without joining them to the street outside (Naxçıvan: the
// garden round Möminə Xatun's tomb, 13 m from the street), and no walk can leave them. city.json
// "joinGap" (metres): a group of ways cut off from the rest is joined to the nearest point of
// another group when the gap is no wider than that.
if (JOIN_GAP) {
  const comp = new Map();
  let n = 0;
  for (const k of nodes.keys()) {
    if (comp.has(k)) continue;
    n++;
    const todo = [k];
    comp.set(k, n);
    while (todo.length) for (const [v] of nodes.get(todo.pop()).edges) if (!comp.has(v)) { comp.set(v, n); todo.push(v); }
  }
  const size = new Map();
  for (const c of comp.values()) size.set(c, (size.get(c) ?? 0) + 1);
  const main = [...size].sort((a, b) => b[1] - a[1])[0][0];
  const joined = [];
  for (const [c] of [...size].sort((a, b) => b[1] - a[1])) {
    if (c === main) continue;
    let best = null, bm = Infinity;
    for (const [ka, na] of nodes) {
      if (comp.get(ka) !== c) continue;
      for (const [kb, nb] of nodes) { if (comp.get(kb) === c) continue; const m = dist(na.p, nb.p); if (m < bm) { bm = m; best = [ka, kb]; } }
    }
    if (bm > JOIN_GAP) continue;
    nodes.get(best[0]).edges.push([best[1], bm]);
    nodes.get(best[1]).edges.push([best[0], bm]);
    joined.push(`${size.get(c)} points over ${Math.round(bm)} m`);
  }
  if (joined.length) console.log(`joined cut-off ways: ${joined.join(', ')}`);
}
const nearest = (p) => {
  let best = null, bm = Infinity;
  for (const [k, n] of nodes) { const m = dist(p, n.p); if (m < bm) { bm = m; best = k; } }
  return bm < 80 ? best : null;
};
function route(a, b) {
  const ka = nearest(a), kb = nearest(b);
  if (!ka || !kb) return [a, b];
  const d = new Map([[ka, 0]]), prev = new Map(), done = new Set();
  // the graph is a few thousand nodes: a plain scan for the next node is quick enough
  const open = new Set([ka]);
  while (open.size) {
    let k = null, km = Infinity;
    for (const o of open) if (d.get(o) < km) { km = d.get(o); k = o; }
    open.delete(k);
    if (k === kb) break;
    done.add(k);
    for (const [n, m] of nodes.get(k).edges) {
      if (done.has(n)) continue;
      const nd = km + m;
      if (nd < (d.get(n) ?? Infinity)) { d.set(n, nd); prev.set(n, k); open.add(n); }
    }
  }
  if (!d.has(kb)) return [a, b];
  const path = [];
  for (let k = kb; k; k = prev.get(k)) path.unshift(nodes.get(k).p);
  return [a, ...path, b];
}

// The street nearest to a stop is not always the one that leads on: a lane ends in a yard 20 m
// from a footpath OSM doesn't join it to (Naxçıvan: Came məscidi). city.json "snap" (metres): when
// the way from the nearest points comes out as a long way round, any street point within that
// distance of each stop may start or end the leg, counting the steps to and from it.
function routeNear(a, b, r) {
  const d = new Map(), prev = new Map(), done = new Set(), open = new Set(), end = new Map();
  for (const [k, n] of nodes) {
    const ma = dist(a, n.p), mb = dist(b, n.p);
    if (ma <= r) { d.set(k, ma); open.add(k); }
    if (mb <= r) end.set(k, mb);
  }
  let best = null, bm = Infinity;
  while (open.size) {
    let k = null, km = Infinity;
    for (const o of open) if (d.get(o) < km) { km = d.get(o); k = o; }
    open.delete(k);
    if (km >= bm) break;
    done.add(k);
    if (end.has(k) && km + end.get(k) < bm) { bm = km + end.get(k); best = k; }
    for (const [n, m] of nodes.get(k).edges) {
      if (done.has(n)) continue;
      const nd = km + m;
      if (nd < (d.get(n) ?? Infinity)) { d.set(n, nd); prev.set(n, k); open.add(n); }
    }
  }
  if (!best) return [a, b];
  const path = [];
  for (let k = best; k; k = prev.get(k)) path.unshift(nodes.get(k).p);
  return [a, ...path, b];
}

// ---- Put it together
const missing = [];
const out = places.map((p) => {
  const w = W[p.qid] ?? { name: {}, wiki: {} };
  const at = p.at ?? osmAt[p.qid] ?? w.c;
  if (!at) missing.push(p.id);
  const text = {}, title = {};
  for (const l of LANGS) {
    const s = wiki[`${p.qid}/${l}`];
    if (s) { text[l] = opening(s.extract); title[l] = s.title; }
  }
  const file = imgOf(p);
  if (p.img && !commons[p.img]) throw new Error(`no Commons data for ${p.img}: remove data/raw/commons.json and build again`);
  const img = file && commons[file] ? { file, ...commons[file] } : null;
  return {
    id: p.id, qid: p.qid, kind: p.kind,
    at: at.map((v) => +v.toFixed(6)),
    // Wikidata labels carry their disambiguation: «Cümə məscidi (Köhnə Bakı)»
    name: Object.fromEntries(Object.entries({ ...w.name, ...p.name }).map(([l, n]) => [l, n.replace(/\s*\([^)]*\)\s*$/, '')])),
    text, wiki: title, img,
    ...(about[p.id] ? { about: about[p.id] } : {}),
  };
});
if (missing.length) throw new Error('no position: ' + missing.join(', '));
const byId = Object.fromEntries(out.map((p) => [p.id, p]));
const walksOut = walks.map((w) => {
  for (const s of w.stops) if (!byId[s]) throw new Error(`walk ${w.id}: no place ${s}`);
  const path = [];
  for (let i = 1; i < w.stops.length; i++) {
    // "direct": a walk inside one complex (the palace courts) whose paths OSM doesn't hold; stop to stop
    const a = byId[w.stops[i - 1]].at, b = byId[w.stops[i]].at;
    // "via": points set by hand for a leg OSM has no way for, keyed "from>to" (Naxçıvan: out of the
    // garden and along the avenue to Came məscidi). The way to the first point follows the streets,
    // the rest is drawn as given, point to point.
    const via = w.via?.[`${w.stops[i - 1]}>${w.stops[i]}`];
    if (via) {
      let first = route(a, via[0]);
      if (first.slice(1).reduce((s, p, j) => s + dist(first[j], p), 0) > 2.5 * dist(a, via[0])) first = [a, via[0]];
      const seg = [...first, ...via.slice(1), b];
      path.push(...(i === 1 ? seg : seg.slice(1)));
      continue;
    }
    let seg = w.direct ? [a, b] : route(a, b);
    // OSM sometimes lacks the lane between two neighbours, and the shortest street way goes round
    // the block and back: past two and a half times the straight line, take the straight line instead
    const lenOf = (g) => g.slice(1).reduce((s, p, i) => s + dist(g[i], p), 0);
    const long = (g) => g.length === 2 || (lenOf(g) > 2.5 * dist(a, b) && dist(a, b) < 400);
    if (SNAP && !w.direct && long(seg)) seg = routeNear(a, b, SNAP);
    const len = lenOf(seg);
    if (len > 2.5 * dist(a, b) && dist(a, b) < 400) seg = [a, b];
    path.push(...(i === 1 ? seg : seg.slice(1)));
  }
  const m = path.slice(1).reduce((s, p, i) => s + dist(path[i], p), 0);
  const { via: _via, ...rest } = w;
  return { ...rest, path: path.map((p) => p.map((v) => +v.toFixed(6))), m: Math.round(m / 10) * 10 };
});

await writeFile(ROOT + 'data/site.json', JSON.stringify({ outline, places: out, walks: walksOut }));
const noText = out.filter((p) => !Object.keys(p.text).length).map((p) => p.id);
console.log(`${out.length} places (${out.filter((p) => p.img).length} with a photo; no Wikipedia text: ${noText.join(', ') || 'none'})`);
for (const w of walksOut) console.log(`walk ${w.id}: ${w.stops.length} stops, ${w.m} m`);
