// Village-name endings (/atlas/adlar/): the villages of the 1886 family lists (../1886/data/villages.geojson),
// each sorted by what its printed name ends in. ENDINGS holds the rules, in order: the first that
// matches wins. Names are as the 1886 book prints them, in the Russian spelling of its time, so the
// rules are written in that spelling (Карадаглу, Али-кендъ, Хаджи-Курбан-оба).
(() => {
let dark = window.abTheme ? abTheme.dark() : matchMedia('(prefers-color-scheme: dark)').matches;
addEventListener('themechange', (e) => { dark = e.detail === 'dark'; setTimeout(() => { try { paint(); } catch {} }); });
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const LANGS = ['az', 'ru', 'en'];
let lang = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem('lang'); if (LANGS.includes(s)) return s; } catch {}
  return 'az';
})();
const LI = { az: 0, ru: 1, en: 2 };

// id, rule on the bare name, the ending as written today, what it says (az, ru, en)
const ENDINGS = [
  ['li', /(лу|лы|ли|ло|лю)$/, '-lı, -li, -lu, -lü', ['Mənsubluq bildirir: çox vaxt bir tayfanın, nəslin və ya yerin adından düzəlir (Qaradağlı, Muğanlı).', 'Значит принадлежность: чаще всего образовано от имени племени, рода или места (Карадаглы, Муганлы).', 'Marks belonging: most often built on the name of a tribe, a clan or a place (Qaradağlı, Muğanlı).']],
  ['lar', /(ляр|лар)$/, '-lar, -lər', ['Cəm şəkilçisi: bir nəslin və ya peşənin adamları (Bəylər, Seyidlər).', 'Множественное число: люди одного рода или занятия (Бегляр, Сеидляр).', 'The plural: the people of one family or calling (Bəylər, Seyidlər).']],
  ['kend', /кенд[ыи]?$/, '-kənd', ['«Kənd» sözünün özü: çox vaxt bir şəxsin adı ilə (Əlikənd, Hacıkənd).', 'Само слово «кенд», селение: часто с именем человека (Аликенд, Гаджикенд).', 'The word «kənd», village, itself: often after a person’s name (Əlikənd, Hacıkənd).']],
  ['oba', /оба$/, '-oba', ['«Oba»: köçərilərin düşərgəsi, sonra kiçik yaşayış yeri.', '«Оба»: стоянка кочевников, позже небольшое селение.', '«Oba»: a nomads’ camp, later a small settlement.']],
  ['qislaq', /(кишлаг\S?|кышлаг\S?|кишлак\S?|ятаг\S?|бина)$/, '-qışlaq, -yataq, -binə', ['Heyvandarlıq sözləri: qışlaq qış otlağıdır, yataq sürünün gecələdiyi yerdir, binə isə çoban düşərgəsidir.', 'Слова скотоводов: кышлак — зимнее пастбище, ятаг — место ночёвки стада, бина — пастушья стоянка.', 'Herders’ words: a qışlaq is a winter pasture, a yataq the place where a flock spends the night, a binə a shepherds’ camp.']],
  ['land', /(булаг|булах|дара|дере|тапа|тепе|даг|чай|кала|гел|гель)$/, '-bulaq, -dərə, -təpə, -dağ, -çay, -göl, -qala', ['Yer sözləri: bulaq, dərə, təpə, dağ, çay, göl, qala.', 'Слова о местности: родник, ущелье, холм, гора, река, озеро, крепость.', 'Words for the land: spring, valley, hill, mountain, river, lake, fortress.']],
  ['abad', /абад$/, '-abad', ['Fars dilindən: abad edilmiş, məskunlaşmış yer; çox vaxt qurucusunun adı ilə.', 'Из персидского: обжитое, благоустроенное место; часто с именем основателя.', 'From Persian: a settled, cultivated place; often after its founder’s name.']],
  ['vend', /(венд|ванд|бенд)$/, '-vənd', ['İran dillərindən gələn sonluq; çox vaxt tayfa və nəsil adlarında.', 'Окончание из иранских языков; чаще всего в названиях племён и родов.', 'An ending from the Iranian languages; most often in the names of tribes and clans.']],
  ['an', /ан$/, '-an', ['Bu sonluğun bir mənşəyi yoxdur: müxtəlif dillərdən gələn adlar burada bir yerdədir. Xəritə yalnız onların harada olduğunu göstərir.', 'У этого окончания нет одного происхождения: здесь вместе названия из разных языков. Карта показывает только, где они.', 'This ending has no single origin: names from several languages are together here. The map shows only where they are.']],
  ['ru', /(овка|евка)$/, '-ovka, -yevka', ['Rus dilində kənd adları: XIX əsrdə köçürülənlərin kəndləri.', 'Русские названия сёл: селения переселенцев XIX века.', 'Russian village names: the villages of nineteenth-century settlers.']],
  ['hy', /(шен|керт|ванк)$/, '-şen, -kert, -vank', ['Erməni dilində: «şen» kənd, «kert» tikilmiş, «vank» monastır deməkdir.', 'Из армянского: «шен» — селение, «керт» — построенный, «ванк» — монастырь.', 'From Armenian: «shen» is a village, «kert» built, «vank» a monastery.']],
  ['de', /(дорф|фельд)$/, '-dorf, -feld', ['Alman koloniyaları: «Dorf» kənd, «Feld» tarla deməkdir.', 'Немецкие колонии: «дорф» — деревня, «фельд» — поле.', 'The German colonies: «Dorf» is a village, «Feld» a field.']],
];
const T = {
  az: { doc: 'Kənd adlarının sonluqları: -lı, -kənd, -oba, -abad xəritədə · Azad Bilik', title: 'Kənd adlarının sonluqları', sub: '1886-cı ilin kənd adları nə ilə bitir',
    list: 'Sonluqlar', villages: 'kənd', where: 'Qəzalar üzrə payı', ex: 'Məsələn, kitabda yazıldığı kimi:', of: (n, d) => `${d} kənddən ${n}`,
    rest: 'başqa adlar', ring: 'yeri təxminidir', today: 'bu gün', none: (n) => `Qalan ${n} qəzada belə ad yoxdur.`,
    note: (n, m) => `Adlar «Zaqafqaziya əhalisi haqqında statistik məlumatlar toplusu»ndandır (Tiflis, 1893): 1886-cı il ailə siyahılarındakı ${n} kənd, Bakı və Yelizavetpol quberniyaları və Borçalı qəzası. Adlar kitabdakı kimi, o dövrün rus yazısı ilə verilir; sonluqlar da bu yazıya görə tapılıb, ona görə səhvlər ola bilər. ${m} kəndin adı bu sonluqların heç biri ilə bitmir. Halqa ilə çəkilən kəndlərin yeri təxminidir: icmasının ortasında göstərilib. Sonluqların izahı qısa və ümumidir, hər adın öz tarixi var.` },
  ru: { doc: 'Окончания названий селений: -лы, -кенд, -оба, -абад на карте · Azad Bilik', title: 'Окончания названий селений', sub: 'Чем кончаются названия селений 1886 года',
    list: 'Окончания', villages: 'селений', where: 'Доля по уездам', ex: 'Например, как напечатано в книге:', of: (n, d) => `${n} из ${d} селений`,
    rest: 'другие названия', ring: 'место приблизительное', today: 'сегодня', none: (n) => `В остальных уездах (${n}) таких названий нет.`,
    note: (n, m) => `Названия взяты из «Свода статистических данных о населении Закавказского края» (Тифлис, 1893): ${n} селений посемейных списков 1886 г., Бакинская и Елисаветпольская губернии и Борчалинский уезд. Они приведены как в книге, в русском написании того времени; по нему же определены окончания, поэтому возможны ошибки. Названия ${m} селений не кончаются ни одним из этих окончаний. Селения, показанные кольцом, размещены приблизительно: в середине своего сельского общества. Объяснения окончаний краткие и общие, у каждого названия своя история.` },
  en: { doc: 'Village-name endings: -lı, -kənd, -oba, -abad on the map · Azad Bilik', title: 'Village-name endings', sub: 'What the village names of 1886 end in',
    list: 'Endings', villages: 'villages', where: 'Share by uezd', ex: 'For example, as the book prints them:', of: (n, d) => `${n} of ${d} villages`,
    rest: 'other names', ring: 'approximate place', today: 'today', none: (n) => `No such names in the other ${n} uezds.`,
    note: (n, m) => `The names are from the «Svod of statistics on the population of Transcaucasia» (Tiflis, 1893): the ${n} villages of the 1886 family lists, in the Baku and Elisabethpol governorates and Borchali uezd. They are given as the book prints them, in the Russian spelling of its time; the endings were found in that spelling too, so there may be mistakes. The names of ${m} villages end in none of these. Villages drawn as a ring are placed approximately, in the middle of their rural society. The explanations are short and general: every name has its own history.` },
};
const t = (k) => T[lang][k];
const nf = () => new Intl.NumberFormat('ru-RU');
const pct = (n, d) => { const v = n / d * 100; return `${v > 0 && v < 10 ? v.toFixed(1) : Math.round(v)}%`; };
// The bare name: without what stands in brackets or after a comma, and without the words the book adds to tell two villages apart
const bare = (n) => n.replace(/\(.*?\)/g, '').toLowerCase().replace(/ъ/g, '').replace(/ѣ/g, 'е').replace(/і/g, 'и').split(',')[0].trim()
  .replace(/(\s+(\d-[ейя]|коч\.?|сел\.?|больш\S+|мал\S+|верхн\S+|нижн\S+|средн\S+|стар\S+|нов\S+|армянск\S+|татарск\S+|русск\S+))+$/, '').trim();
// A name whose last word is a person's name or a word that only looks like an ending is not counted:
// Хаджи-Али is not a «-li» name, nor Молла-Али-оглы, and Али-ханъ and Хаджи-Хасанъ are not «-an» names
const NOT = { li: /(^|[-\s])(али|алы|вели|кули|кулу|гули|оглы|оглу|огли)$/, an: /((^|[-\s])(хан|гасан|хасан|оглан|султан|солтан|сулейман|курбан|рамазан|осман|мардан|джан))$/ };
const endingOf = (n) => { const b = bare(n); return (ENDINGS.find(([id, re]) => re.test(b) && !NOT[id]?.test(b)) ?? ['other'])[0]; };

const params = new URLSearchParams(location.search);
let one = ENDINGS.some(([id]) => id === params.get('e')) ? params.get('e') : 'li', feats = [], uezds = null, counts = {}, total = 0;
const BOUNDS = [[44.7, 38.3], [50.5, 41.95]];

const map = new maplibregl.Map({
  container: 'map', style: `https://tiles.openfreemap.org/styles/${dark ? 'dark' : 'positron'}`,
  bounds: BOUNDS, minZoom: 5, maxZoom: 12,
  attributionControl: { compact: true, customAttribution: '«Свод… 1886 г.» (Tiflis 1893) · <a href="https://www.geonames.org/">GeoNames</a> · <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · <a href="https://www.wikidata.org/">Wikidata</a> · <a href="https://ristat.org/">RISTAT</a>' },
});
map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
const tip = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 8 });
const phone = () => matchMedia('(max-width: 48rem)').matches;
const pad = () => phone() ? { top: 60, right: 16, left: 16, bottom: document.querySelector('.panel').offsetHeight + 16 } : { top: 32, right: 32, bottom: 32, left: 27 * 16 + 32 };
map.on('style.load', () => {
  for (const l of map.getStyle().layers) {
    if (l.type === 'background') map.setPaintProperty(l.id, 'background-color', css('--land'));
    if (l.type === 'fill' && /water|ocean|lake/.test(l.id)) map.setPaintProperty(l.id, 'fill-color', css('--water'));
    if (l.type === 'symbol' && /^(label_(other|village|town|city|city_capital|state)|airport|highway-shield|road_shield|place_(other|suburb|village|town|city|city_large|state))$/.test(l.id)) map.setLayoutProperty(l.id, 'visibility', 'none');   // today's names would mislead
  }
});
map.on('load', async () => {
  const [geo, units] = await Promise.all(['../1886/data/villages.geojson', '../1897/data/units.geojson'].map((f) => fetch(f).then((r) => r.json())));
  // villages only: the nine towns are not in the lists' village tables
  geo.features = geo.features.filter((f) => !f.properties.town && f.properties.u);
  geo.features.forEach((f, i) => { f.id = i; f.properties.e = endingOf(f.properties.n); counts[f.properties.e] = (counts[f.properties.e] || 0) + 1; });
  feats = geo.features; total = feats.length;
  const keys = new Set(feats.map((f) => f.properties.u));
  uezds = units.features.filter((f) => keys.has(f.properties.key));
  map.fitBounds(BOUNDS, { padding: pad(), duration: 0 });
  document.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
  const firstSymbol = map.getStyle().layers.find((l) => l.type === 'symbol')?.id;
  map.addSource('uezds', { type: 'geojson', data: { type: 'FeatureCollection', features: uezds } });
  map.addSource('v', { type: 'geojson', data: geo });
  map.addLayer({ id: 'uezds', type: 'line', source: 'uezds', paint: { 'line-color': css('--ink'), 'line-width': .8, 'line-opacity': .35 } }, firstSymbol);
  map.addLayer({ id: 'rest', type: 'circle', source: 'v', paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 1.3, 9, 2.4, 12, 4], 'circle-color': css('--muted'), 'circle-opacity': ['case', ['has', 'a'], .2, .45] } });
  map.addLayer({ id: 'v', type: 'circle', source: 'v', paint: {
    'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 2.6, 9, 4.5, 12, 7],
    'circle-color': css('--accent'), 'circle-opacity': ['case', ['has', 'a'], 0, .9],
    'circle-stroke-color': ['case', ['has', 'a'], css('--accent'), css('--paper')], 'circle-stroke-width': ['case', ['has', 'a'], 1.4, .5],
  } });
  for (const id of ['v', 'rest']) {
    map.on('mousemove', id, (e) => {
      const p = e.features[0].properties, U = uezds.find((f) => f.properties.key === p.u)?.properties;
      map.getCanvas().style.cursor = 'default';
      tip.setLngLat(e.lngLat).setHTML(`<strong>${esc(p.n)}</strong>${p.today ? ` · ${t('today')} ${esc(p.today)}` : ''}${U ? `<br>${esc(U[lang])}` : ''}`).addTo(map);
    });
    map.on('mouseleave', id, () => { map.getCanvas().style.cursor = ''; tip.remove(); });
  }
  draw();
});

function paint() {
  if (!map.getLayer('v')) return;
  map.setFilter('v', ['==', ['get', 'e'], one]);
  map.setFilter('rest', ['!=', ['get', 'e'], one]);
  map.setPaintProperty('v', 'circle-color', css('--accent'));
  map.setPaintProperty('v', 'circle-stroke-color', ['case', ['has', 'a'], css('--accent'), css('--paper')]);
  map.setPaintProperty('rest', 'circle-color', css('--muted'));
  map.setPaintProperty('uezds', 'line-color', css('--ink'));
}
function drawSide() {
  const E = ENDINGS.find(([id]) => id === one);
  const mine = feats.filter((f) => f.properties.e === one);
  // examples: every n-th name of the group, so they come from all over the lists
  const ex = [...new Set(mine.map((f) => f.properties.n.replace(/\s*\(.*?\)/g, '').replace(/,.*$/, '')))].filter((_, i, a) => i % Math.max(1, Math.floor(a.length / 6)) === 0).slice(0, 6);
  const rows = uezds.map((u) => { const all = feats.filter((f) => f.properties.u === u.properties.key); return { name: u.properties[lang], n: all.filter((f) => f.properties.e === one).length, d: all.length }; })
    .sort((a, b) => b.n / b.d - a.n / a.d || a.name.localeCompare(b.name, lang));
  const top = Math.max(...rows.map((r) => r.n / r.d), .0001);
  document.getElementById('side').innerHTML =
    `<section class="endings"><h2>${t('list')}</h2><ul class="grouplist">${ENDINGS.filter(([id]) => counts[id]).map(([id, , label]) =>
      `<li><button type="button" data-e="${id}" aria-pressed="${id === one}"><span>${esc(label)}${id === one ? `<small>${esc(E[3][LI[lang]])}</small>` : ''}</span><span class="v">${nf().format(counts[id])} · ${pct(counts[id], total)}</span></button></li>`).join('')}</ul></section>` +
    `<section class="one"><p class="ex">${t('ex')} ${esc(ex.join(', '))}.</p>` +
    `<h3>${t('where')}</h3><ul class="shares">${rows.filter((r) => r.n).map((r) => `<li><span>${esc(r.name)}</span><span class="v">${pct(r.n, r.d)} · ${t('of')(r.n, r.d)}</span><i><b style="width:${(r.n / r.d / top * 100).toFixed(1)}%"></b></i></li>`).join('')}</ul>${rows.some((r) => !r.n) ? `<p class="ex">${t('none')(rows.filter((r) => !r.n).length)}</p>` : ''}</section>`;
  document.getElementById('note').textContent = t('note')(nf().format(total), nf().format(counts.other || 0));
}
function drawLegend() {
  const E = ENDINGS.find(([id]) => id === one);
  document.getElementById('legend').innerHTML = `<div><span class="dot"></span>${esc(E[2])}</div><div><span class="ring"></span>${t('ring')}</div><div><span class="dot rest"></span>${t('rest')}</div>`;
}
function keepUrl() {
  const u = new URLSearchParams(location.search);
  if (one === 'li') u.delete('e'); else u.set('e', one);
  if (lang === 'az') u.delete('lang'); else u.set('lang', lang);
  history.replaceState(null, '', `${location.pathname}${u.size ? '?' + u : ''}`);
}
function draw() { if (!feats.length) return; drawSide(); drawLegend(); paint(); keepUrl(); }
function applyKeep() { document.querySelectorAll('[data-keep-lang]').forEach((a) => { const u = new URL(a.getAttribute('href'), location.href); if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); a.href = u.pathname + u.search; }); }
function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('doc');
  document.querySelectorAll('[data-i18n]').forEach((el) => el.textContent = t(el.dataset.i18n));
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  applyKeep();
}
applyLang();
document.getElementById('side').onclick = (e) => { const b = e.target.closest('[data-e]'); if (!b) return; one = b.dataset.e; draw(); };
document.querySelectorAll('[data-lang]').forEach((b) => b.onclick = () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('lang', lang); } catch {}
  applyLang(); draw();
});
})();
