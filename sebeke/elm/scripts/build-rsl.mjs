// data/raw-rsl/ (fetch-rsl.mjs) -> data/rsl.json: dissertations and avtoreferats published in Baku up to 1991, from the
// Russian State Library catalogue. Kept: author, title, degree, branch of science, specialty code, institution, year and
// the RSL record ids. An avtoreferat and the dissertation it summarises (same author and title) become one item.
//   node scripts/build-rsl.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const raw = join(root, 'data', 'raw-rsl');
const un = (s) => s.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const ITEM = /js-item-authorinfo" data-id="(\d+)">([\s\S]*?)<\/b>[\s\S]*?js-item-maininfo" data-id="\d+">([\s\S]*?)<\/span>/g;
// Two catalogue styles: modern «Title : автореферат дис. ... кандидата химических наук : 02.00.03 / Institution. - Баку, 1975»
// and older «Title [Текст] : Автореферат дис. на соискание учен. степ. канд. хим. наук / A. B. Author ; Institution. - Баку : Publisher, 1949».
const BRANCH = [['физ', 'физико-математических'], ['тех', 'технических'], ['фил', null], ['био', 'биологических'], ['хим', 'химических'], ['ист', 'исторических'],
  ['эк', 'экономических'], ['геол', 'геолого-минералогических'], ['геог', 'географических'], ['с.-х', 'сельскохозяйственных'], ['сел', 'сельскохозяйственных'], ['пед', 'педагогических'],
  ['юр', 'юридических'], ['вет', 'ветеринарных'], ['мед', 'медицинских'], ['иск', 'искусствоведения'], ['арх', 'архитектуры'], ['фарм', 'фармацевтических'], ['псих', 'психологических'], ['соц', 'социологических'], ['пол', 'политических']];
const KNOWN = new Set(BRANCH.map(([, v]) => v).filter(Boolean).concat(['филологических', 'философских']));
const branchOf = (b) => {
  b = b.toLowerCase().replace(/[[\]]/g, '').trim();
  if (b.startsWith('филол')) return 'филологических'; if (b.startsWith('филос')) return 'философских';
  for (const [k, v] of BRANCH) if (v && b.startsWith(k)) return v;
  const w = [...KNOWN].find((v) => b.includes(v)) ?? [...KNOWN].find((v) => b.split(/[\s.]+/).some((x) => x.length > 2 && v.startsWith(x)));
  return w ?? 'other';
};
const PERSON = /^(?:[А-ЯЁ]\.\s*){1,2}[А-ЯЁ][а-яё-]+$|^[А-ЯЁ][а-яё-]+,?\s+(?:[А-ЯЁ]\.\s*){1,2}$|^[А-ЯЁ][а-яё-]+\s+[А-ЯЁ][а-яё-]+$/;
function parse(main) {
  if (!/автореф|дис/i.test(main)) return null;
  // place of publication: «. - Баку, 1975», «. - Серпухов, 1984», «. - Москва : Изд-во, 1960», «. - [Баку]»
  const pl = /\.\s*-\s*\[?([А-ЯЁ][а-яё]+(?:[- ][А-ЯЁ]?[а-яё]+)?)\]?\s*(?::[^,]*)?,\s*\[?1[89]\d\d/.exec(main);
  const deg = /(кандидата|канд\.?|доктора|д-ра|докт\.?)\s+(.+?)\s+наук|(кандидата|канд\.?|доктора|д-ра|докт\.?)\s+(искусствоведения|архитектуры)/i.exec(main); if (!deg) return null;
  const tm = /^(.*?)\s*(?:\[[^\]]*\]\s*)?:\s*(?:тезисы\s*)?(?:\[?автореф|автореф|дис)/i.exec(main);
  const vak = /наук\s*(?:\([^)]*\)\s*)?:\s*(\d{2}\.\d{2}\.\d{2}(?:\s*,\s*\d{2}\.\d{2}\.\d{2})*)/.exec(main);
  let inst = '';
  const im = /\/\s*([^/]*?)\s*\.?\s*-\s*\[?[А-ЯЁ][а-яё]+(?:[- ][А-ЯЁ]?[а-яё]+)?\]?\s*(?::[^,]*)?,\s*\[?1[89]\d\d/.exec(main);
  if (im) { let x = im[1]; if (x.includes(';')) x = x.slice(x.lastIndexOf(';') + 1); x = x.trim().replace(/\.$/, ''); if (!PERSON.test(x)) inst = x; }
  return { title: (tm ? tm[1] : main.split(' : ')[0]).trim(), deg: /^д/i.test(deg[1] ?? deg[3]) ? 'd' : 'c', branch: branchOf(deg[2] ?? deg[4]), vak: vak ? vak[1].replace(/\s+/g, '') : '', inst, place: pl ? pl[1] : '' };
}

const byKey = new Map();
let pages = 0, rows = 0, unparsed = 0, dropped = 0;
const PLACE_FIX = { 'Кировобад': 'Кировабад', 'Нахичевань': 'Нахичевань', 'Ленинграде': 'Ленинград', 'Москве': 'Москва' };
const CENTRAL = /^(Ашхабад|Фрунзе|Ташкент|Алма-Ата|Душанбе|Самарканд|Казань|Уфа|Нукус|Чарджоу|Ош)$/;
const bad = [];
for (const f of readdirSync(raw).filter((f) => f.endsWith('.json')).sort()) {
  const type = f.includes('autoref') ? 'a' : 'd', outside = f.startsWith('x'), fileYear = +/-(\d{4})-p/.exec(f)[1]; // the query's own year slice
  const { content } = JSON.parse(readFileSync(join(raw, f), 'utf8'));
  pages++;
  for (const m of content.matchAll(ITEM)) {
    rows++;
    const rid = m[1], author = un(m[2]).replace(/\.$/, '').replace(/\s*,\s*/, ' '), main = un(m[3]);
    const p = parse(main);
    if (!p) { unparsed++; if (bad.length < 15) bad.push(main.slice(0, 200)); continue; }
    const { title, deg, branch, vak, inst } = p, year = fileYear, place = PLACE_FIX[p.place] ?? (p.place || (outside ? '' : 'Баку'));
    // outside Baku, оглы / кызы alone also catch Turkmen and Kyrgyz scholars: keep those only if the record names Azerbaijan
    if (outside && !/азерб|азССР|баку|нахичеван|кировабад|сумгаит|шуш[аи]|ленкоран|шеки|нуха|гянджа/i.test(author + ' ' + main)) {
      if (CENTRAL.test(place) || /туркм|киргиз|кыргыз|узбек|казах|таджик|татар|башкир/i.test(main)) { dropped++; continue; }
    }
    // one work, two records: an avtoreferat often has initials («Султанов Р. Г»), the dissertation the full name
    const nm = author.replace(/\s*\(.*?\)/g, '').split(/\s+/), sur = nm[0], ini = (nm[1] ?? '').slice(0, 1);
    const key = (sur + ini + '|' + title.toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]/gi, '').slice(0, 40) + '|' + deg).toLowerCase();
    let it = byKey.get(key);
    if (!it) byKey.set(key, it = { author, title, deg, branch, vak, inst, year, place, a: null, d: null });
    it[type] ??= rid;
    if (author.replace(/[^А-ЯЁа-яё]/g, '').length > it.author.replace(/[^А-ЯЁа-яё]/g, '').length) it.author = author;
    if (year < it.year) it.year = year; if (!it.inst && inst) it.inst = inst; if (!it.vak && vak) it.vak = vak;
  }
}
const items = [...byKey.values()].sort((x, y) => x.year - y.year || x.author.localeCompare(y.author, 'ru'));
const people = new Set(items.map((x) => x.author));
console.log({ pages, rows, unparsed, dropped, items: items.length, people: people.size, doctors: items.filter((x) => x.deg === 'd').length });
if (bad.length) console.log('unparsed samples:\n' + bad.join('\n'));
const vocab = (k) => { const m = new Map(); for (const x of items) m.set(x[k], (m.get(x[k]) ?? 0) + 1); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
const branches = vocab('branch'), insts = vocab('inst'), places = vocab('place');
console.log('places', places.slice(0, 15));
console.log('branches', branches.slice(0, 15)); console.log('institutions', insts.length, insts.slice(0, 15));
const bi = new Map(branches.map(([b], i) => [b, i])), ii = new Map(insts.map(([s], i) => [s, i])), pi = new Map(places.map(([s], i) => [s, i]));
writeFileSync(join(root, 'data', 'rsl.json'), JSON.stringify({
  built: new Date().toISOString().slice(0, 10), source: 'search.rsl.ru', branches: branches.map(([b, n]) => [b, n]), insts: insts.map(([s, n]) => [s, n]), places: places.map(([s, n]) => [s, n]),
  // [author, title, degree c|d, branch idx, specialty code, institution idx, year, avtoreferat record id, dissertation record id, place idx]
  items: items.map((x) => [x.author, x.title, x.deg, bi.get(x.branch), x.vak, ii.get(x.inst), x.year, x.a ?? '', x.d ?? '', pi.get(x.place)]),
}));
