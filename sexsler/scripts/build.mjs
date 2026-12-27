// Şəxslər (/sexsler/): one page per person who appears in at least two places on the site, saying
// where: the library, the literary map, the nəzirə network, the vocabulary ranking, the gallery, the
// music pages. Nothing is written about a person here that another page's data does not already
// hold; each fact links to the page it comes from. People are joined by their kitabxana.az slug
// and their Wikidata id. (musiqi/data/musicians.json gives musicians' names, years and roles only:
// it has no page of its own, so it is not a place.)
//
//   node sexsler/scripts/build.mjs          writes sexsler/data/people.json, sexsler/index.html and
//                                           sexsler/<slug>/index.html (and removes pages of people
//                                           who no longer qualify)
//   node sexsler/scripts/build.mjs --dry    only prints the counts
//
// Run it after any of its sources changes (below), then scripts/sitemap.mjs.
// Needs the sibling checkouts ../xerite and ../qalereya.
import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const here = new URL('../../', import.meta.url);
const J = async (p) => JSON.parse(await readFile(new URL(p, here), 'utf8'));
const DRY = process.argv.includes('--dry');

const [KX, MAP, NEZ, SOZ, GAL, CAT, MUS, REC, INS, LIN, COM, JAZ] = await Promise.all([
  J('../xerite/data/kitabxana-authors.json'), J('../xerite/data/authors.json'), J('sebeke/nezire/data/nezire.json'),
  J('soz/data/vocab.json'), J('../qalereya/data/gallery.json'), J('musiqi/data/catalog.json'), J('musiqi/data/musicians.json'),
  J('musiqi/data/recordings.json'), J('musiqi/data/instrumentalists.json'), J('musiqi/silsile/data/lineage.json'),
  J('musiqi/bestekarlar/data/composers.json'), J('musiqi/caz/data/jazz.json'),
]);

// ── People, merged ────────────────────────────────────────────────────────────────────────────
// A person is found by slug or by Wikidata id; a source that knows both ties the two together.
const people = [];
const bySlug = new Map(), byQid = new Map();
function person({ slug, qid }) {
  let p = (slug && bySlug.get(slug)) || (qid && byQid.get(qid));
  if (!p) { p = { slug: null, qid: null, n: {}, roles: new Set(), in: {} }; people.push(p); }
  if (slug && !p.slug) { p.slug = slug; bySlug.set(slug, p); }
  if (qid && !p.qid) { p.qid = qid; byQid.set(qid, p); }
  return p;
}
// Azerbaijani first; a person the sources name only in another language keeps that name
const name = (p, az, ru, en) => { p.n.az ||= az || en || ru; p.n.ru ||= ru || az || en; p.n.en ||= en || az || ru; };
const years = (p, b, d) => { p.born ??= b ?? undefined; p.died ??= d ?? undefined; };
// Wikipedia's catalogue order ("Бакиханов, Ахмед Мамедрза оглы") → as spoken
const spoken = (s) => { const m = s?.match(/^([^,]+), (.+)$/); return m ? `${m[2]} ${m[1]}` : s; };
const wiki = (p, w) => { if (!w) return; p.wiki ||= {}; if (typeof w === 'string') { const m = w.match(/^https:\/\/(az|ru|en)\.wikipedia\.org\/wiki\/(.+)$/); if (m) p.wiki[m[1]] ||= m[2]; } else for (const l of ['az', 'ru', 'en']) if (w[l]) p.wiki[l] ||= w[l]; };

const KX_ROLE = { POET: 'poet', WRITER: 'writer', PLAYWRIGHT: 'playwright', CRITIC: 'critic' };
for (const a of KX) {
  const p = person({ slug: a.slug, qid: a.wikidataId });
  name(p, a.nameAz, a.nameRu, a.nameEn); years(p, a.bornYear, a.diedYear);
  if (KX_ROLE[a.type]) p.roles.add(KX_ROLE[a.type]);
  p.in.kx = { works: a.works };
}
for (const a of MAP) {
  const p = person({ slug: a.slug, qid: a.wikidata });
  name(p, a.az, a.ru, a.en); years(p, a.born, a.died);
  if (a.birth || a.death) p.in.map = { birth: a.birth && pick(a.birth), death: a.death && pick(a.death) };
}
function pick(pl) { return { az: pl.az, ru: pl.ru || pl.az, en: pl.en || pl.az }; }

// Nəzirə: the links the page shows by default (tiers A and B) and the poems that name whom they answer
{
  const poetOf = (i) => NEZ.poets[NEZ.poems[i].p];
  const pairs = new Map(); // "later>earlier" → count
  const add = (x, y) => { // x and y are poets; the later one answered the earlier
    if (x === y) return;
    const [late, early] = (x.date ?? x.born ?? 0) >= (y.date ?? y.born ?? 0) ? [x, y] : [y, x];
    const k = `${late.slug}>${early.slug}`; pairs.set(k, (pairs.get(k) ?? 0) + 1);
  };
  for (const l of NEZ.links) if (l.tier !== 'C') add(poetOf(l.a), poetOf(l.b));
  for (const n of NEZ.named) if (n.to != null && NEZ.poets[n.to]) add(poetOf(n.a), NEZ.poets[n.to]);
  for (const po of NEZ.poets) { const p = person({ slug: po.slug }); name(p, po.az, po.ru, po.en); years(p, po.born, po.died); }
  for (const [k, n] of pairs) {
    const [late, early] = k.split('>');
    ((bySlug.get(late).in.nez ||= { to: [], from: [] }).to).push({ slug: early, n });
    ((bySlug.get(early).in.nez ||= { to: [], from: [] }).from).push({ slug: late, n });
  }
}

// Söz ehtiyatı: place among the ranked poets of each track
for (const [track, t] of Object.entries(SOZ.tracks)) {
  const ranked = t.authors.filter((a) => a.ranked).sort((a, b) => b.distinct - a.distinct);
  ranked.forEach((a, i) => {
    const p = person({ slug: a.slug }); name(p, a.az, a.ru, a.en); years(p, a.born, a.died);
    (p.in.soz ||= []).push({ track, distinct: a.distinct, rank: i + 1, of: ranked.length, n: t.n });
  });
}

// Qalereya: miniatures per poem of this poet
{
  const poems = new Map(GAL.poems.map((po) => [po.slug, po]));
  const count = new Map();
  for (const it of GAL.items) { if (!it.author || !it.poem) continue; const k = `${it.author}|${it.poem}`; count.set(k, (count.get(k) ?? 0) + 1); }
  for (const [k, n] of count) {
    const [slug, poem] = k.split('|'); const po = poems.get(poem); if (!po || !bySlug.has(slug)) continue;
    (bySlug.get(slug).in.gal ||= []).push({ poem, az: po.az, ru: po.ru || po.az, en: po.en || po.az, n });
  }
  for (const p of people) p.in.gal?.sort((a, b) => b.n - a.n);
}

// Music. The listening room (catalogue + the free recordings), the musicians' map, the lineages,
// the composers and their stage works, jazz.
const ROLE = { ashik: 'ashik', ashiq: 'ashik', khanende: 'khanende', tar: 'tar', kamancha: 'kamancha' };
for (const a of CAT.artists) {
  const p = person({ qid: a.q }); name(p, a.az, a.ru || a.az, a.en || a.az); years(p, a.b, a.d);
  for (const g of a.g) if (ROLE[g]) p.roles.add(ROLE[g]);
  p.in.listen = { tracks: a.t?.length ?? 0, videos: a.v?.length ?? 0, free: 0, genres: a.g };
}
for (const r of REC) {
  const q = r.performer?.qid; if (!q) continue;
  const p = person({ qid: q }); name(p, r.performer.az, r.performer.ru, r.performer.en);
  (p.in.listen ||= { tracks: 0, videos: 0, free: 0, genres: [] }).free++;
}
for (const m of [...MUS, ...INS]) {
  const p = person({ qid: m.qid }); name(p, m.az, m.ru || m.az, m.en || m.az); years(p, m.born, m.died); wiki(p, m.wiki);
  for (const r of m.roles ?? []) if (ROLE[r]) p.roles.add(ROLE[r]);
}
function lineage(src, key) {
  for (const m of src.people) {
    const p = person({ qid: m.qid, slug: m.kitabxana }); name(p, m.az, spoken(m.ru) || m.az, m.en || m.az); years(p, m.born, m.died); wiki(p, m.wiki);
    for (const r of m.roles ?? []) if (ROLE[r]) p.roles.add(ROLE[r]);
  }
  for (const l of src.links) {
    if (l.kind && l.kind !== 'teacher') continue;
    const t = byQid.get(l.t), s = byQid.get(l.s); if (!t || !s) continue;
    ((t.in[key] ||= { teachers: [], students: [] }).students).push(s);
    ((s.in[key] ||= { teachers: [], students: [] }).teachers).push(t);
  }
}
lineage(LIN, 'lin');
lineage(COM, 'com');
lineage(JAZ, 'jazz');
for (const m of COM.people) byQid.get(m.qid).in.com ||= { teachers: [], students: [] };
for (const m of JAZ.people) byQid.get(m.qid).in.jazz ||= { teachers: [], students: [] };
// A role is what the data shows the person doing: a composer has a stage work, a jazz musician is filed under jazz first
for (const w of COM.works) for (const q of w.composers ?? []) byQid.get(q)?.roles.add('composer');
for (const a of CAT.artists) { if (a.g[0] === 'jazz') byQid.get(a.q).roles.add('jazz'); if (a.g.includes('classic')) byQid.get(a.q).roles.add('composer'); }
// Stage works: the composer's own, and for a writer the works made from their book or to their libretto
for (const w of COM.works) {
  const work = { az: w.az, ru: w.ru || w.az, en: w.en || w.az, year: w.year, type: w.type };
  for (const q of w.composers ?? []) { const p = byQid.get(q); if (p) ((p.in.com ||= { teachers: [], students: [] }).works ||= []).push(work); }
  const writers = new Set();
  for (const l of w.librettists ?? []) { const p = byQid.get(l.qid); if (p && !(w.composers ?? []).includes(l.qid)) writers.add(p); }
  for (const k of w.kx ?? []) if (k.kind === 'source') { const slug = [...bySlug.keys()].filter((s) => k.path.startsWith(`collections/${s}-`)).sort((a, b) => b.length - a.length)[0]; if (slug) writers.add(bySlug.get(slug)); }
  for (const p of writers) (p.in.stage ||= []).push({ ...work, by: (w.composers ?? []).map((q) => byQid.get(q)).filter(Boolean) });
}

// ── Who gets a page ───────────────────────────────────────────────────────────────────────────
// At least two places. The three lineage pages count once each; a lineage entry with no teacher,
// student or work is not a place by itself.
const PLACES = ['kx', 'map', 'nez', 'soz', 'gal', 'listen', 'lin', 'com', 'jazz', 'stage'];
const has = (p, k) => {
  const v = p.in[k]; if (!v) return false;
  if (k === 'lin' || k === 'jazz') return v.teachers.length + v.students.length > 0;
  if (k === 'listen') return v.tracks + v.videos + v.free > 0;
  return true;
};
for (const p of people) p.places = PLACES.filter((k) => has(p, k));
const fold = (s) => s.toLocaleLowerCase('tr').replace(/ə/g, 'e').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const paged = people.filter((p) => p.places.length >= 2 && p.n.az);
const taken = new Set(paged.map((p) => p.slug).filter(Boolean));
for (const p of paged) {
  if (p.slug) { p.id = p.slug; continue; }
  let id = fold(p.n.az); if (!id || taken.has(id)) id = `${id}-${p.qid.toLowerCase()}`;
  taken.add(id); p.id = id;
}
paged.sort((a, b) => a.n.az.localeCompare(b.n.az, 'az'));

const byPlace = Object.fromEntries(PLACES.map((k) => [k, paged.filter((p) => p.places.includes(k)).length]));
console.log(`people known: ${people.length}; with a page (2+ places): ${paged.length}`);
console.log(Object.entries(byPlace).map(([k, n]) => `${k} ${n}`).join(' · '));
console.log('by number of places:', [2, 3, 4, 5, 6, 7].map((n) => `${n}: ${paged.filter((p) => p.places.length === n).length}`).join(', '));
if (DRY) process.exit(0);

// ── Pages ─────────────────────────────────────────────────────────────────────────────────────
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const L3 = (az, ru, en, tag = 'span') => `<${tag} data-l="az">${az}</${tag}><${tag} data-l="ru">${ru}</${tag}><${tag} data-l="en">${en}</${tag}>`;
const N3 = (o, tag) => L3(esc(o.az), esc(o.ru || o.az), esc(o.en || o.az), tag);
const num = (n) => new Intl.NumberFormat('ru-RU').format(n).replace(/\u00a0/g, '\u202f');
// A missing death year is left open only for someone who may be alive
const life = (p) => (p.born || p.died ? `${p.born ?? '?'}–${p.died ?? (p.born && p.born < 1925 ? '?' : '')}` : '');
const ROLES = {
  poet: ['şair', 'поэт', 'poet'], writer: ['yazıçı', 'писатель', 'writer'], playwright: ['dramaturq', 'драматург', 'playwright'], critic: ['tənqidçi', 'критик', 'critic'],
  composer: ['bəstəkar', 'композитор', 'composer'], khanende: ['xanəndə', 'ханенде', 'mugham singer'], ashik: ['aşıq', 'ашуг', 'ashik'],
  tar: ['tarzən', 'тарист', 'tar player'], kamancha: ['kamançaçı', 'кеманчист', 'kamancha player'], jazz: ['caz musiqiçisi', 'джазовый музыкант', 'jazz musician'],
};
const TYPE = { opera: ['opera', 'опера', 'opera'], ballet: ['balet', 'балет', 'ballet'], musical: ['musiqili komediya', 'музыкальная комедия', 'musical comedy'], orchestral: ['orkestr əsəri', 'оркестровое сочинение', 'orchestral work'] };
const roleLine = (p) => { const r = [...p.roles].map((k) => ROLES[k]).filter(Boolean); return r.length ? L3(r.map((x) => x[0]).join(', '), r.map((x) => x[1]).join(', '), r.map((x) => x[2]).join(', ')) : ''; };
const idOf = new Map(paged.map((p) => [p, p.id]));
// A person named on a page: a link when they have a page of their own
const who = (p) => (idOf.has(p) ? `<a href="/sexsler/${p.id}/" data-keep-lang>${N3(p.n)}</a>` : N3(p.n));
const list = (ps) => ps.filter((p) => p.n.az).map(who).join(', ');
const uniq = (ps) => [...new Set(ps)];
const card = (id, title, body, href, go, ext = false) =>
  `<section class="fact" id="${id}"><h2>${L3(...title)}</h2>${body}<p class="go"><a href="${href}"${ext ? ' data-kx-path' : ' data-keep-lang'}>${L3(...go)} <span aria-hidden="true">${ext ? '↗' : '→'}</span></a></p></section>`;

function facts(p) {
  const out = [];
  const x = p.in;
  if (x.kx) out.push(card('kitabxana', ['Kitabxana', 'Библиотека', 'Library'],
    `<p class="big">${L3(`${num(x.kx.works)} əsər`, `${num(x.kx.works)} ${plural(x.kx.works, 'произведение', 'произведения', 'произведений')}`, `${num(x.kx.works)} work${x.kx.works === 1 ? '' : 's'}`)}</p><p>${L3('Mətnləri kitabxana.az-da oxuyun.', 'Тексты можно читать на kitabxana.az.', 'Read the texts at kitabxana.az.')}</p>`,
    `https://kitabxana.az/authors/${p.slug}`, ['Kitabxanada aç', 'Открыть в библиотеке', 'Open in the library'], true));
  if (x.map) {
    const rows = [x.map.birth && [['Doğulub', 'Место рождения', 'Born'], x.map.birth], x.map.death && [['Vəfat edib', 'Место смерти', 'Died'], x.map.death]].filter(Boolean);
    out.push(card('xerite', ['Ədəbiyyat xəritəsi', 'Литературная карта', 'Literary map'],
      `<dl>${rows.map(([k, v]) => `<div><dt>${L3(...k)}</dt><dd>${N3(v)}</dd></div>`).join('')}</dl>`,
      `/xerite/?author=${p.slug}`, ['Xəritədə göstər', 'Показать на карте', 'Show on the map']));
  }
  if (x.nez) {
    const to = x.nez.to.map((l) => bySlug.get(l.slug)), from = x.nez.from.map((l) => bySlug.get(l.slug));
    out.push(card('nezire', ['Nəzirə şəbəkəsi', 'Сеть назире', 'Nazira network'],
      `<dl>${to.length ? `<div><dt>${L3('Cavab yazıb', 'Назире на стихи', 'Answered poems by')}</dt><dd>${list(to)}</dd></div>` : ''}${from.length ? `<div><dt>${L3('Cavab yazıblar', 'Назире от', 'Answered by')}</dt><dd>${list(from)}</dd></div>` : ''}</dl>`,
      `/sebeke/nezire/?poet=${p.slug}`, ['Şəbəkədə göstər', 'Показать в сети', 'Show in the network']));
  }
  if (x.soz) {
    const T = { az: ['azərbaycanca', 'на азербайджанском', 'in Azerbaijani'], fa: ['farsca', 'на персидском', 'in Persian'] };
    out.push(card('soz', ['Söz ehtiyatı', 'Словарь', 'Vocabulary'],
      x.soz.map((s) => `<p class="big">${L3(`${num(s.distinct)} fərqli söz`, `${num(s.distinct)} разных слов`, `${num(s.distinct)} different words`)}</p><p>${L3(
        `Şeirlərinin ilk ${num(s.n)} sözündə (${T[s.track][0]}): ${s.of} şair arasında ${s.rank}-ci yer.`,
        `В первых ${num(s.n)} словах стихов (${T[s.track][1]}): ${s.rank}-е место среди ${s.of} поэтов.`,
        `In the first ${num(s.n)} words of the verse (${T[s.track][2]}): place ${s.rank} of ${s.of} poets.`)}</p>`).join(''),
      '/soz/', ['Müqayisəyə bax', 'Смотреть сравнение', 'See the comparison']));
  }
  if (x.gal) {
    const total = x.gal.reduce((a, g) => a + g.n, 0);
    out.push(card('qalereya', ['Miniatürlər', 'Миниатюры', 'Miniatures'],
      `<p class="big">${L3(`${num(total)} miniatür`, `${num(total)} ${plural(total, 'миниатюра', 'миниатюры', 'миниатюр')}`, `${num(total)} miniature${total === 1 ? '' : 's'}`)}</p><ul class="plain">${x.gal.map((g) => `<li><a href="/qalereya/?p=${g.poem}" data-keep-lang>${N3(g)}</a> <span class="n">${num(g.n)}</span></li>`).join('')}</ul>`,
      '/qalereya/', ['Qalereyanı aç', 'Открыть галерею', 'Open the gallery']));
  }
  if (has(p, 'listen')) {
    const parts = { az: [], ru: [], en: [] };
    if (x.listen.tracks) { parts.az.push(`${x.listen.tracks} yazı`); parts.ru.push(`${x.listen.tracks} ${plural(x.listen.tracks, 'запись', 'записи', 'записей')}`); parts.en.push(`${x.listen.tracks} recording${x.listen.tracks === 1 ? '' : 's'}`); }
    if (x.listen.videos) { parts.az.push(`${x.listen.videos} video`); parts.ru.push(`${x.listen.videos} видео`); parts.en.push(`${x.listen.videos} video${x.listen.videos === 1 ? '' : 's'}`); }
    if (x.listen.free) { parts.az.push(`${x.listen.free} azad yazı (tam)`); parts.ru.push(`${x.listen.free} ${plural(x.listen.free, 'свободная запись', 'свободные записи', 'свободных записей')} (целиком)`); parts.en.push(`${x.listen.free} free recording${x.listen.free === 1 ? '' : 's'} (in full)`); }
    out.push(card('dinle', ['Dinlə', 'Слушать', 'Listen'], `<p class="big">${L3(parts.az.join(' · '), parts.ru.join(' · '), parts.en.join(' · '))}</p>`,
      `/musiqi/#/a/${p.qid}`, ['Musiqi otağında aç', 'Открыть в музыкальной комнате', 'Open in the listening room']));
  }
  const school = (k, id, title, href, go) => {
    const v = x[k]; if (!v) return;
    const t = uniq(v.teachers).filter((q) => q.n.az), s = uniq(v.students).filter((q) => q.n.az), w = (v.works ?? []).slice().sort((a, b) => (a.year ?? 0) - (b.year ?? 0));
    if (!t.length && !s.length && !w.length) return;
    out.push(card(id, title,
      `<dl>${t.length ? `<div><dt>${L3('Ustadları', 'Учителя', 'Teachers')}</dt><dd>${list(t)}</dd></div>` : ''}${s.length ? `<div><dt>${L3('Şagirdləri', 'Ученики', 'Students')}</dt><dd>${list(s)}</dd></div>` : ''}</dl>` +
      (w.length ? `<ul class="plain">${w.map((o) => `<li>${N3(o)} <span class="n">${L3(...TYPE[o.type])}${o.year ? `, ${o.year}` : ''}</span></li>`).join('')}</ul>` : ''), href, go));
  };
  school('lin', 'silsile', ['Ustad–şagird silsiləsi', 'Учителя и ученики', 'Master–student lineage'], '/musiqi/silsile/', ['Silsiləyə bax', 'Смотреть линии', 'See the lineages']);
  school('com', 'bestekarlar', ['Bəstəkarlar', 'Композиторы', 'Composers'], '/musiqi/bestekarlar/', ['Bəstəkarlar səhifəsini aç', 'Открыть страницу композиторов', 'Open the composers page']);
  school('jazz', 'caz', ['Caz', 'Джаз', 'Jazz'], '/musiqi/caz/', ['Caz səhifəsini aç', 'Открыть страницу джаза', 'Open the jazz page']);
  if (x.stage) out.push(card('sehne', ['Kitabdan səhnəyə', 'Из книги на сцену', 'From book to stage'],
    `<ul class="plain">${x.stage.slice().sort((a, b) => (a.year ?? 0) - (b.year ?? 0)).map((o) => `<li>${N3(o)} <span class="n">${L3(...TYPE[o.type])}${o.year ? `, ${o.year}` : ''}${o.by.length ? ` · ${list(o.by)}` : ''}</span></li>`).join('')}</ul>`,
    '/musiqi/bestekarlar/', ['Səhnə əsərlərinə bax', 'Смотреть сценические произведения', 'See the stage works']));
  return out;
}
function plural(n, one, few, many) { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many; }

const HEAD = (title, desc, path, extra = '') => `<!doctype html>
<html lang="az">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script src="/shared/theme.js"></script>
<title>${esc(title)} · Azad Bilik</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#F4EFE6" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#14100D" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="canonical" href="https://azadbilik.org${path}">
<meta property="og:title" content="${esc(title)} · Azad Bilik">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="https://azadbilik.org/og.png">
<link rel="stylesheet" href="/fonts/fonts.css">
<link rel="stylesheet" href="/shared/core.css">
<link rel="stylesheet" href="/shared/hub.css">
<link rel="stylesheet" href="/sexsler/person.css">
<script>(() => { const L = ['az', 'ru', 'en']; let l = new URLSearchParams(location.search).get('lang'); if (!L.includes(l)) { try { l = localStorage.getItem('lang'); } catch {} } if (L.includes(l)) document.documentElement.lang = l; })();</script>
${extra}</head>
<body>
<header class="hub-header"></header><script src="/shared/header.js"></script>
`;
const FOOT = `<script src="/sexsler/person.js"></script>
</body>
</html>
`;
const GENERATED = '<!-- Written by sexsler/scripts/build.mjs from the other pages\' data: do not edit, run the script. -->\n';

function page(p) {
  const f = facts(p);
  const where = { az: [], ru: [], en: [] };
  const NAMES = { kx: ['kitabxana', 'библиотека', 'library'], map: ['ədəbiyyat xəritəsi', 'литературная карта', 'literary map'], nez: ['nəzirə şəbəkəsi', 'сеть назире', 'nazira network'], soz: ['söz ehtiyatı', 'словарь', 'vocabulary'], gal: ['miniatürlər', 'миниатюры', 'miniatures'], listen: ['musiqi', 'музыка', 'music'], lin: ['ustad–şagird silsiləsi', 'учителя и ученики', 'lineage'], com: ['bəstəkarlar', 'композиторы', 'composers'], jazz: ['caz', 'джаз', 'jazz'], stage: ['səhnə əsərləri', 'сценические произведения', 'stage works'] };
  for (const k of p.places) { where.az.push(NAMES[k][0]); where.ru.push(NAMES[k][1]); where.en.push(NAMES[k][2]); }
  const r = [...p.roles].map((k) => ROLES[k]).filter(Boolean);
  const titles = { az: `${p.n.az}${life(p) ? ` (${life(p)})` : ''}`, ru: `${p.n.ru || p.n.az}${life(p) ? ` (${life(p)})` : ''}`, en: `${p.n.en || p.n.az}${life(p) ? ` (${life(p)})` : ''}` };
  const descs = {
    az: `${p.n.az}${r.length ? `, ${r.map((y) => y[0]).join(', ')}` : ''}: Azad Bilik-də haqqında olan hər şey bir səhifədə — ${where.az.join(', ')}.`,
    ru: `${p.n.ru || p.n.az}${r.length ? `, ${r.map((y) => y[1]).join(', ')}` : ''}: всё об этом человеке на Azad Bilik на одной странице — ${where.ru.join(', ')}.`,
    en: `${p.n.en || p.n.az}${r.length ? `, ${r.map((y) => y[2]).join(', ')}` : ''}: everything Azad Bilik holds, on one page — ${where.en.join(', ')}.`,
  };
  const links = [];
  for (const l of ['az', 'ru', 'en']) if (p.wiki?.[l]) links.push(`<a href="https://${l}.wikipedia.org/wiki/${encodeURI(p.wiki[l])}">Wikipedia (${l})</a>`);
  if (p.qid) links.push(`<a href="https://www.wikidata.org/wiki/${p.qid}">Wikidata ${p.qid}</a>`);
  const meta = [life(p), roleLine(p)].filter(Boolean).join(' · ');
  return HEAD(titles.az, descs.az, `/sexsler/${p.id}/`, `<script>window.PAGE = ${JSON.stringify({ t: titles, d: descs }).replace(/</g, '\\u003c')};</script>\n`) + GENERATED +
`<main class="person">
  <p class="crumb"><a href="/sexsler/" data-keep-lang>${L3('Şəxslər', 'Персоналии', 'People')}</a></p>
  <h1>${N3(p.n)}</h1>
  ${meta ? `<p class="meta">${meta}</p>` : ''}
  <div class="facts">
${f.map((s) => '    ' + s).join('\n')}
  </div>
  ${links.length ? `<p class="out">${L3('Başqa yerdə', 'В других источниках', 'Elsewhere')}: ${links.join(' · ')}</p>` : ''}
</main>
` + FOOT;
}

function index() {
  const GROUPS = [
    ['lit', ['Şairlər və yazıçılar', 'Поэты и писатели', 'Poets and writers'], (p) => ['poet', 'writer', 'playwright', 'critic'].some((r) => p.roles.has(r)) || p.in.kx],
    ['mus', ['Musiqiçilər', 'Музыканты', 'Musicians'], () => true],
  ];
  const seen = new Set();
  const sections = GROUPS.map(([id, title, test]) => {
    const ps = paged.filter((p) => !seen.has(p) && test(p)); ps.forEach((p) => seen.add(p));
    return `  <section id="${id}"><h2>${L3(...title)} <span class="n">${ps.length}</span></h2>\n  <ul class="people">\n${ps.map((p) =>
      `    <li><a href="/sexsler/${p.id}/" data-keep-lang>${N3(p.n, 'b')}<small>${[life(p), roleLine(p)].filter(Boolean).join(' · ')}</small></a></li>`).join('\n')}\n  </ul></section>`;
  });
  const t = { az: 'Şəxslər: şairlər, yazıçılar, musiqiçilər', ru: 'Персоналии: поэты, писатели, музыканты', en: 'People: poets, writers, musicians' };
  const d = {
    az: `Azad Bilik-in bir neçə bölməsində rast gəlinən ${paged.length} şəxs: hər biri üçün kitabxana, xəritə, nəzirə, miniatür və musiqi bir səhifədə.`,
    ru: `${paged.length} человек, которые встречаются в нескольких разделах Azad Bilik: библиотека, карта, назире, миниатюры и музыка на одной странице.`,
    en: `${paged.length} people who appear in several sections of Azad Bilik: library, map, nazira, miniatures and music on one page each.`,
  };
  return HEAD(t.az, d.az, '/sexsler/', `<script>window.PAGE = ${JSON.stringify({ t, d })};</script>\n`) + GENERATED +
`<main class="person index">
  <h1>${L3('Şəxslər', 'Персоналии', 'People')}</h1>
  <p class="lede">${L3(
    `Saytın ən azı iki bölməsində rast gəlinən ${paged.length} şəxs. Hər səhifə həmin şəxs haqqında saytda olanları bir yerə yığır və mənbə səhifəsinə aparır.`,
    `${paged.length} человек, которые встречаются хотя бы в двух разделах сайта. Каждая страница собирает то, что есть о человеке на сайте, и ведёт к исходной странице.`,
    `${paged.length} people who appear in at least two sections of the site. Each page gathers what the site holds about one person and links to where it comes from.`)}</p>
  <p class="more"><a href="/sexsler/zaman/" data-keep-lang>${L3('Kim kimin müasiri idi: ömürlər zaman xəttində →', 'Кто чей современник: жизни на ленте времени →', 'Who lived when: lifetimes on a timeline →')}</a></p>
  <p class="find"><input type="search" id="find" class="ui-input" autocomplete="off" aria-label="Axtar · Поиск · Search"></p>
${sections.join('\n')}
</main>
` + FOOT;
}

const out = new URL('sexsler/', here);
// Old addresses: the library changed a person's slug (two entries of one poet merged), so their page
// here moved. The old address keeps a small page that sends the reader on; it is out of the sitemap (noindex).
const MOVED = { 'mirze-sadiq-piran': 'mirze-sadiq-imanxan-oglu' };
const keep = new Set(paged.map((p) => p.id));
for (const [from, to] of Object.entries(MOVED)) {
  const t = paged.find((p) => p.id === to);
  if (!t || keep.has(from)) throw new Error(`moved page ${from} → ${to}: no such page, or the old address is in use again`);
  keep.add(from);
  await mkdir(new URL(`${from}/`, out), { recursive: true });
  await writeFile(new URL(`${from}/index.html`, out), `<!doctype html>
<html lang="az">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.n.az)} · Azad Bilik</title>
<link rel="canonical" href="https://azadbilik.org/sexsler/${to}/">
<meta name="robots" content="noindex">
<script>location.replace('/sexsler/${to}/' + location.search + location.hash);</script>
<meta http-equiv="refresh" content="0; url=/sexsler/${to}/">
</head>
<body><p><a href="/sexsler/${to}/">${esc(t.n.az)} →</a></p></body>
</html>
`);
}
for (const d of await readdir(out, { withFileTypes: true })) {
  if (d.isDirectory() && !['scripts', 'data', 'zaman'].includes(d.name) && !keep.has(d.name) && existsSync(new URL(`${d.name}/index.html`, out))) await rm(new URL(`${d.name}/`, out), { recursive: true });
}
for (const p of paged) { await mkdir(new URL(`${p.id}/`, out), { recursive: true }); await writeFile(new URL(`${p.id}/index.html`, out), page(p)); }
await writeFile(new URL('index.html', out), index());
await mkdir(new URL('data/', out), { recursive: true });
await writeFile(new URL('data/people.json', out), JSON.stringify(paged.map((p) => ({ id: p.id, qid: p.qid ?? undefined, slug: p.slug ?? undefined, az: p.n.az, ru: p.n.ru || p.n.az, en: p.n.en || p.n.az, born: p.born, died: p.died, roles: [...p.roles], places: p.places })), null, 0).replace(/\},\{/g, '},\n{') + '\n');
console.log(`wrote ${paged.length} pages, sexsler/index.html, sexsler/data/people.json`);
