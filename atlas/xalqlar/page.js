(() => {
let dark = window.abTheme ? abTheme.dark() : matchMedia('(prefers-color-scheme: dark)').matches;
  addEventListener('themechange', (e) => { dark = e.detail === 'dark'; }); addEventListener('themechange', () => setTimeout(() => { try { drawLegend(); } catch {} }));
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const LANGS = ['az', 'ru', 'en'];
let lang = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem('lang'); if (LANGS.includes(s)) return s; } catch {}
  return 'az';
})();
const LI = { az: 0, ru: 1, en: 2 };
const nf = () => new Intl.NumberFormat({ az: 'ru-RU', ru: 'ru-RU', en: 'en-GB' }[lang]);
const T = {
  az: { doc: 'Azərbaycanın xalqları və dilləri: xəritə · Azad Bilik', title: 'Xalqlar və dillər', sub: 'Azərbaycanın xalqları rayonlar üzrə', peoples: 'Xalqlar', all: 'hamısı', dot: (n) => `1 nöqtə = ${n} nəfər`, azerbaijanis: 'Azərbaycanlılar',
    language: 'Dil', family: 'Ailə', status: 'UNESCO', scripts: 'Əlifba', unesco: ['', 'təhlükəsiz', 'həssas', 'təhlükə altında', 'ciddi təhlükə altında', 'kritik təhlükə altında', 'ölü'],
    inRep: 'Respublikada', where: 'Ən çox yaşadığı rayonlar', back: '← Bütün xalqlar', people: 'Xalq', count: 'Sayı', share: 'Payı', total: (n) => `${n} nəfər`, notCounted: 'bu siyahıyaalmada rayon üzrə sayılmayıb', nodata: 'bu siyahıyaalmada rəqəm yoxdur', click: 'Rayona basın: tərkibi',
    tip: (n, p) => `${n} · ${p}`, others: 'digərləri',
    note: 'Rəqəmlər rəsmi siyahıyaalmalardandır (1979, 1999, 2009, 2019), hər rayon üzrə. Hər nöqtə 200 nəfərdir və rayonun yaşayış məntəqələri arasında təsadüfi qoyulub (GeoNames): rayonun hansı kəndində kimin yaşadığını siyahıyaalma demir. Xınalıqlılar, buduqlular, qrızlar, udinlər və Qırmızı Qəsəbənin yəhudiləri öz kəndlərində göstərilir. Sovet siyahıyaalmalarında talışların çoxu azərbaycanlı kimi yazılıb; qrızlar, buduqlular, xınalıqlılar yalnız 2009-dan ayrıca sayılır; ingiloylar 2019-a qədər gürcülərlə birdir. Dillərin vəziyyəti UNESCO-nun şkalası ilə, Wikidata-dan.' },
  ru: { doc: 'Народы и языки Азербайджана: карта · Azad Bilik', title: 'Народы и языки', sub: 'Народы Азербайджана по районам', peoples: 'Народы', all: 'все', dot: (n) => `1 точка = ${n} чел.`, azerbaijanis: 'Азербайджанцы',
    language: 'Язык', family: 'Семья', status: 'ЮНЕСКО', scripts: 'Письменность', unesco: ['', 'вне опасности', 'уязвимый', 'под угрозой', 'в серьёзной опасности', 'в критическом состоянии', 'вымерший'],
    inRep: 'В республике', where: 'Районы, где их больше всего', back: '← Все народы', people: 'Народ', count: 'Число', share: 'Доля', total: (n) => `${n} чел.`, notCounted: 'в эту перепись по районам не учитывались', nodata: 'нет цифр в эту перепись', click: 'Нажмите на район: состав',
    tip: (n, p) => `${n} · ${p}`, others: 'прочие',
    note: 'Цифры — официальные переписи (1979, 1999, 2009, 2019) по районам. Каждая точка — 200 человек, размещена случайно среди населённых пунктов района (GeoNames): в каком селе кто живёт, перепись не сообщает. Хиналугцы, будухи, крызы, удины и евреи Красной Слободы показаны в своих сёлах. В советских переписях большинство талышей записаны азербайджанцами; крызы, будухи, хиналугцы учитываются отдельно лишь с 2009 г.; ингилойцы до 2019 г. — вместе с грузинами. Положение языков — по шкале ЮНЕСКО, из Викиданных.' },
  en: { doc: 'Peoples and languages of Azerbaijan: a map · Azad Bilik', title: 'Peoples and languages', sub: 'The peoples of Azerbaijan, district by district', peoples: 'Peoples', all: 'all', dot: (n) => `1 dot = ${n} people`, azerbaijanis: 'Azerbaijanis',
    language: 'Language', family: 'Family', status: 'UNESCO', scripts: 'Script', unesco: ['', 'safe', 'vulnerable', 'definitely endangered', 'severely endangered', 'critically endangered', 'extinct'],
    inRep: 'In the Republic', where: 'Where most live', back: '← All peoples', people: 'People', count: 'Number', share: 'Share', total: (n) => `${n} people`, notCounted: 'not counted by district at this census', nodata: 'no figure at this census', click: 'Click a district for its makeup',
    tip: (n, p) => `${n} · ${p}`, others: 'others',
    note: "The figures are the official censuses (1979, 1999, 2009, 2019), district by district. Each dot is 200 people, placed at random among the district's settlements (GeoNames): the census does not say who lives in which village. Khinalug, Budukh, Kryz, Udi and the Jews of Qırmızı Qəsəbə are shown in their own villages. Soviet censuses recorded most Talysh as Azerbaijanis; Kryz, Budukh and Khinalug are counted separately only from 2009; Ingiloys are counted with Georgians until 2019. Languages' status is UNESCO's scale, from Wikidata." },
};
const t = (k) => T[lang][k];
const L = (p) => p[lang] ?? p.az;
const ROUNDS = ['1979', '1999', '2009', '2019'];
const COLORS = { Lezgins: '#1F6F8B', Talysh: '#3E8E41', Avars: '#8C5A2B', Tsakhurs: '#C4901E', Udi: '#7A3E8E', Tats: '#2E9D8B', Kryz: '#D2573A', Budukh: '#B0306A', Khinalug: '#5B4BA0', Khaput: '#E07B5A', Kurds: '#7FA02A', Georgians: '#A23B3B', Ingiloys: '#D07070', 'Jews (incl. Mountain Jews)': '#3B5BD2', Jews: '#3B5BD2', 'Mountain Jews': '#6F86E0', Russians: '#56708A', Ukrainians: '#8FB0C8', Tatars: '#A8963A', 'Turks (Meskhetian)': '#C4632F', Armenians: '#8A6A5A' };
let AZ_COLOR = dark ? '#7D746A' : '#A99F92';
addEventListener('themechange', () => { AZ_COLOR = dark ? '#7D746A' : '#A99F92'; });
const color = (p) => p === 'Azerbaijanis' ? AZ_COLOR : COLORS[p] ?? '#999';
let info = {}, units = [], geoData = null, round = 3, people = null, selected = null, hovered = null, playing = null, dots = {};
const params = new URLSearchParams(location.search);
if (ROUNDS.includes(params.get('y'))) round = ROUNDS.indexOf(params.get('y'));
if (params.get('p')) people = params.get('p');
const NAMES = { Jews: ['Yəhudilər', 'Евреи', 'Jews'] };
const pname = (p) => p === 'Azerbaijanis' ? t('azerbaijanis') : info[p]?.[lang] ?? NAMES[p]?.[LI[lang]] ?? p;
const yr = () => ROUNDS[round];
// Wikidata names scripts in English: the common ones in the reader's language
const SCRIPT = { 'Cyrillic script': ['Kiril', 'Кириллица'], 'Latin script': ['Latın', 'Латиница'], 'Arabic script': ['Ərəb', 'Арабское письмо'], 'Arabic alphabet': ['Ərəb əlifbası', 'Арабский алфавит'],
  'Georgian scripts': ['Gürcü yazısı', 'Грузинское письмо'], 'Mkhedruli': ['Mxedruli', 'Мхедрули'], 'Asomtavruli': ['Asomtavruli', 'Асомтаврули'], 'Armenian alphabet': ['Erməni əlifbası', 'Армянский алфавит'],
  'Turkish alphabet': ['Türk əlifbası', 'Турецкий алфавит'], 'Avar alphabet': ['Avar əlifbası', 'Аварский алфавит'], 'Tat alphabet': ['Tat əlifbası', 'Татский алфавит'] };
const scriptName = (n) => lang === 'en' ? n : SCRIPT[n]?.[lang === 'az' ? 0 : 1] ?? n;

const BOUNDS = [[44.7, 38.3], [50.4, 41.95]];
const map = new maplibregl.Map({
  container: 'map', style: `https://tiles.openfreemap.org/styles/${dark ? 'dark' : 'positron'}`,
  bounds: BOUNDS, minZoom: 5, maxZoom: 12,
  attributionControl: { compact: true, customAttribution: '<a href="https://www.geoboundaries.org">geoBoundaries</a> · azstat (pop-stat.mashke.org) · ethno-kavkaz.narod.ru · <a href="https://www.geonames.org">GeoNames</a> · Wikidata' },
});
map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
const tip = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 8 });
const phone = () => matchMedia('(max-width: 48rem)').matches;
const pad = () => phone() ? { top: 60, right: 16, left: 16, bottom: document.querySelector('.panel').offsetHeight + 16 } : { top: 32, right: 32, bottom: 32, left: 27 * 16 + 32 };
const labelExpr = () => ['coalesce', ['get', `name:${lang}`], ['get', lang === 'ru' ? 'name' : 'name:latin'], ['get', 'name']];
map.on('style.load', () => {
  for (const l of map.getStyle().layers) {
    if (l.type === 'background') map.setPaintProperty(l.id, 'background-color', css('--land'));
    if (l.type === 'fill' && /water|ocean|lake/.test(l.id)) map.setPaintProperty(l.id, 'fill-color', css('--water'));
    if (l.type === 'symbol' && l.layout?.['text-field']) map.setLayoutProperty(l.id, 'text-field', labelExpr());
  }
});
async function loadDots(y) {
  if (!dots[y]) {
    const d = await fetch(`data/dots-${y}.json`).then((r) => r.json());
    const features = [];
    for (let i = 0; i < d.pts.length; i += 3) features.push({ type: 'Feature', properties: { p: d.peoples[d.pts[i + 2]] }, geometry: { type: 'Point', coordinates: [d.pts[i] / 1e4, d.pts[i + 1] / 1e4] } });
    dots[y] = { per: d.per, peoples: d.peoples, geo: { type: 'FeatureCollection', features } };
  }
  return dots[y];
}
map.on('load', async () => {
  const [geo, pi] = await Promise.all(['units.geojson', 'peoples.out.json'].map((f) => fetch(`data/${f}`).then((r) => r.json())));
  info = pi; geoData = geo;
  geo.features.forEach((f, k) => { f.id = k; });
  units = geo.features.map((f) => ({ ...f.properties, fid: f.id }));
  if (params.get('d')) { const u = units.find((x) => x.key === params.get('d')); if (u) selected = u.fid; }
  map.fitBounds(BOUNDS, { padding: pad(), duration: 0 });
  document.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
  const firstSymbol = map.getStyle().layers.find((l) => l.type === 'symbol')?.id;
  map.addSource('units', { type: 'geojson', data: geo });
  map.addLayer({ id: 'units', type: 'fill', source: 'units', paint: { 'fill-color': css('--ink'), 'fill-opacity': ['case', ['boolean', ['feature-state', 'sel'], false], .06, ['boolean', ['feature-state', 'hover'], false], .04, 0] } }, firstSymbol);
  map.addLayer({ id: 'units-line', type: 'line', source: 'units', paint: {
    'line-color': css('--ink'), 'line-opacity': ['case', ['boolean', ['feature-state', 'sel'], false], .8, ['boolean', ['feature-state', 'hover'], false], .5, .14],
    'line-width': ['case', ['boolean', ['feature-state', 'sel'], false], 1.6, .6],
  } }, firstSymbol);
  map.addSource('dots', { type: 'geojson', data: (await loadDots(yr())).geo });
  map.addLayer({ id: 'dots', type: 'circle', source: 'dots', paint: dotPaint() }, firstSymbol);
  setPaint();
  map.on('mousemove', 'units', (e) => {
    map.getCanvas().style.cursor = 'pointer';
    const u = units[e.features[0].id];
    if (hovered !== u.fid) { if (hovered != null) map.setFeatureState({ source: 'units', id: hovered }, { hover: false }); hovered = u.fid; map.setFeatureState({ source: 'units', id: hovered }, { hover: true }); }
    const c = u.census[yr()];
    let html = `<strong>${esc(L(u))}</strong>`;
    if (!c) html += ` · ${t('nodata')}`;
    else if (people && people !== 'Azerbaijanis') { const n = c[people]; html += n != null ? ` · ${esc(pname(people))}: ${nf().format(n)} (${pct(n, c.total)})` : ` · ${t('nodata')}`; }
    else html += ' · ' + top(c).slice(0, 3).map(([p, n]) => `${esc(pname(p))} ${pct(n, c.total)}`).join(', ');
    tip.setLngLat(e.lngLat).setHTML(html).addTo(map);
  });
  map.on('mouseleave', 'units', () => { map.getCanvas().style.cursor = ''; tip.remove(); if (hovered != null) map.setFeatureState({ source: 'units', id: hovered }, { hover: false }); hovered = null; });
  map.on('click', 'units', (e) => selectDistrict(e.features[0].id, false));
  if (selected != null) map.setFeatureState({ source: 'units', id: selected }, { sel: true });
  draw();
});
// Azerbaijanis small and muted, so the minorities read; the chosen people stands out, the rest fade
function dotPaint() {
  const isAz = ['==', ['get', 'p'], 'Azerbaijanis'];
  // One zoom interpolation at the top (MapLibre allows no other); each stop picks the size by people
  const byZoom = (size) => ['interpolate', ['linear'], ['zoom'], 6, size(1), 9, size(1.8), 12, size(2.7)];
  const r = (az, other) => byZoom((k) => ['case', isAz, az * k * .8, other * k]);
  const colorExpr = ['match', ['get', 'p'], ...Object.entries(COLORS).flat(), 'Azerbaijanis', AZ_COLOR, '#999'];
  if (!people) return { 'circle-color': colorExpr, 'circle-radius': r(1, 1.6), 'circle-opacity': ['case', isAz, .6, .95], 'circle-stroke-width': 0 };
  const chosen = ['==', ['get', 'p'], people];
  return { 'circle-color': ['case', chosen, color(people), AZ_COLOR], 'circle-radius': byZoom((k) => ['case', chosen, 2.2 * k, isAz, .7 * k, .8 * k]), 'circle-opacity': ['case', chosen, 1, .25], 'circle-stroke-width': 0 };
}
function setPaint() { if (!map.getLayer('dots')) return; for (const [k, v] of Object.entries(dotPaint())) map.setPaintProperty('dots', k, v); map.setLayoutProperty('dots', 'circle-sort-key', people ? ['case', ['==', ['get', 'p'], people], 1, 0] : ['case', ['==', ['get', 'p'], 'Azerbaijanis'], 0, 1]); }
const pct = (n, d) => { if (!d) return '—'; const v = n / d * 100; return v >= 10 ? `${Math.round(v)}%` : v >= 1 ? `${v.toFixed(1)}%` : v > 0 ? `${v.toFixed(2)}%` : '0%'; };
const top = (c) => Object.entries(c).filter(([k, n]) => k !== 'total' && k !== 'Other' && n > 0).sort((a, b) => b[1] - a[1]);
const repCount = (p, y = yr()) => p === 'Azerbaijanis' ? info._azerbaijanis?.[y] : (info[p]?.totals?.[y] ?? (p === 'Jews' || p === 'Mountain Jews' ? sumDistricts(p, y) : undefined));
const sumDistricts = (p, y) => units.reduce((s, u) => s + (u.census[y]?.[p] ?? 0), 0);
async function setRound(r) {
  round = r;
  const d = await loadDots(yr());
  if (round !== r) return;
  map.getSource('dots')?.setData(d.geo);
  draw();
}
function drawControls() {
  const rs = document.getElementById('rounds');
  rs.innerHTML = ROUNDS.map((y, i) => `<button type="button" data-r="${i}" aria-pressed="${i === round}">${y}</button>`).join('');
  rs.querySelectorAll('button').forEach((b) => b.onclick = () => { if (playing) togglePlay(); setRound(+b.dataset.r); });
  document.getElementById('play').textContent = playing ? '❚❚' : '▶';
}
function togglePlay() {
  if (playing) { clearInterval(playing); playing = null; drawControls(); return; }
  if (round >= ROUNDS.length - 1) setRound(0);
  playing = setInterval(() => { if (round >= ROUNDS.length - 1) { clearInterval(playing); playing = null; drawControls(); return; } setRound(round + 1); }, still() ? 2500 : 1600);
  drawControls();
}
function drawLegend() {
  const per = dots[yr()]?.per ?? 200;
  document.getElementById('legend').innerHTML = `<div class="row"><span class="dot" style="background:${css('--ink')}"></span>${t('dot')(per)}</div>
    <div class="row"><span class="dot" style="background:${AZ_COLOR}"></span>${t('azerbaijanis')}</div>
    <div class="row k">${t('click')}</div>`;
}
function spark(p) {
  const tot = p === 'Azerbaijanis' ? info._azerbaijanis ?? {} : info[p]?.totals ?? {};
  const pts = Object.entries(tot).map(([y, n]) => [+y, n]).filter(([, n]) => n != null).sort((a, b) => a[0] - b[0]);
  if (pts.length < 2) return '';
  const W = 320, H = 72, min = Math.min(...pts.map((x) => x[1])), max = Math.max(...pts.map((x) => x[1]));
  // The axis starts near the lowest figure, not at zero, so a change shows
  const lo = Math.max(0, min - (max - min) * .25), span = max - lo || 1;
  const X = (y) => 10 + (y - pts[0][0]) / (pts.at(-1)[0] - pts[0][0] || 1) * (W - 20), Y = (v) => H - 16 - (v - lo) / span * (H - 26);
  const c = color(p);
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline points="${pts.map(([y, n]) => `${X(y)},${Y(n)}`).join(' ')}" fill="none" stroke="${c}" stroke-width="1.75"/>${pts.map(([y, n]) => `<circle cx="${X(y)}" cy="${Y(n)}" r="2.4" fill="${c}"><title>${y}: ${nf().format(n)}</title></circle><text x="${X(y)}" y="${H - 2}" text-anchor="middle">${y}</text>`).join('')}<text x="${X(pts.at(-1)[0])}" y="${Y(pts.at(-1)[1]) - 6}" text-anchor="end">${nf().format(pts.at(-1)[1])}</text></svg>`;
}
function card(p) {
  const x = info[p] ?? {}, lg = x.language ?? {};
  const n = repCount(p), all = info._republic?.[yr()];
  return `<div class="card"><h2><i style="background:${color(p)}"></i>${esc(pname(p))}</h2>
    ${n != null ? `<p><span class="k">${t('inRep')} (${yr()}):</span> <span class="big">${nf().format(n)}</span>${all ? ` <span class="k">· ${pct(n, all)}</span>` : ''}</p>` : `<p class="k">${t('notCounted')}</p>`}
    ${x.langName ? `<p><span class="k">${t('language')}:</span> ${lg.wiki ? `<a href="${esc(lg.wiki)}" target="_blank" rel="noopener">${esc(x.langName[LI[lang]])}</a>` : esc(x.langName[LI[lang]])}</p>` : ''}
    ${x.family?.name ? `<p><span class="k">${t('family')}:</span> ${esc(x.family.name[LI[lang]])}</p>` : ''}
    ${lg.unesco ? `<p><span class="k">${t('status')}:</span> <span class="badge u${lg.unesco}">${t('unesco')[lg.unesco]}</span></p>` : ''}
    ${lg.scripts?.length ? `<p><span class="k">${t('scripts')}:</span> ${esc(lg.scripts.map(scriptName).join(', '))}</p>` : ''}
    ${spark(p)}</div>`;
}
function drawSide() {
  const el = document.getElementById('side');
  const y = yr();
  if (selected != null) {
    const u = units[selected], c = u.census[y];
    const rows = c ? top(c) : [];
    const rest = c ? c.total - rows.reduce((s, [, n]) => s + n, 0) : 0;
    el.innerHTML = `<section class="district"><button type="button" class="back" id="back">${t('back')}</button>
      <h2>${esc(L(u))}</h2><p class="where">${y}${c ? ` · ${t('total')(nf().format(c.total))}` : ` · ${t('nodata')}`}</p>
      ${c ? `<div class="bar" aria-hidden="true">${rows.map(([p, n]) => `<span style="flex:${n};background:${color(p)}" title="${esc(pname(p))}"></span>`).join('')}</div>
      <table><thead><tr><th>${t('people')}</th><th>${t('count')}</th><th>${t('share')}</th></tr></thead><tbody>
      ${rows.map(([p, n]) => `<tr><td><i style="background:${color(p)}"></i><button type="button" data-p="${esc(p)}">${esc(pname(p))}</button></td><td>${nf().format(n)}</td><td>${pct(n, c.total)}</td></tr>`).join('')}
      ${rest > 0 ? `<tr><td><i style="background:var(--rule)"></i>${t('others')}</td><td>${nf().format(rest)}</td><td>${pct(rest, c.total)}</td></tr>` : ''}</tbody></table>` : ''}
      <p class="note">${t('note')}</p></section>`;
    el.querySelector('#back').onclick = () => selectDistrict(null);
    el.querySelectorAll('[data-p]').forEach((b) => b.onclick = () => { selectDistrict(null, false); setPeople(b.dataset.p); });
    return;
  }
  const list = (dots[y]?.peoples ?? []).filter((p) => p !== 'Other').map((p) => [p, repCount(p) ?? sumDistricts(p, y)]).sort((a, b) => b[1] - a[1]);
  const ranked = people ? units.map((u) => ({ u, n: u.census[y]?.[people] ?? 0, total: u.census[y]?.total })).filter((z) => z.n > 0).sort((a, b) => b.n - a.n).slice(0, 8) : [];
  el.innerHTML = (people ? card(people) + (ranked.length ? `<section class="rank"><h2 class="sec">${t('where')} · ${y}</h2><ol>${ranked.map((z, i) => `<li><button type="button" data-u="${z.u.fid}"><span class="v">${i + 1}</span><span>${esc(L(z.u))}</span><span class="v">${nf().format(z.n)} · ${pct(z.n, z.total)}</span></button></li>`).join('')}</ol></section>` : '') : '')
    + `<section><h2 class="sec"><span>${t('peoples')} · ${y}</span>${people ? `<button type="button" id="all">${t('all')}</button>` : ''}</h2><ul class="peoplelist">${list.map(([p, n]) => `<li><button type="button" data-p="${esc(p)}" aria-pressed="${p === people}" class="${people && p !== people ? 'off' : ''}"><i style="background:${color(p)}"></i><span>${esc(pname(p))}</span><span class="v">${n != null ? nf().format(n) : '—'}</span></button></li>`).join('')}</ul></section>
    <p class="note">${t('note')}</p>`;
  el.querySelector('#all')?.addEventListener('click', () => setPeople(null));
  el.querySelectorAll('[data-p]').forEach((b) => b.onclick = () => setPeople(b.dataset.p === people ? null : b.dataset.p));
  el.querySelectorAll('[data-u]').forEach((b) => b.onclick = () => selectDistrict(+b.dataset.u));
}
function setPeople(p) { people = p; setPaint(); draw(); document.getElementById('body').scrollTop = 0; }
function selectDistrict(fid, fly = true) {
  if (selected != null) map.setFeatureState({ source: 'units', id: selected }, { sel: false });
  selected = fid;
  if (fid != null) {
    map.setFeatureState({ source: 'units', id: fid }, { sel: true });
    map.fitBounds(bbox(geoData.features[fid].geometry), { padding: pad(), maxZoom: 9.5, duration: still() ? 0 : 700 });
  }
  draw();
  document.getElementById('body').scrollTop = 0;
}
function bbox(g) { let b = [180, 90, -180, -90]; for (const poly of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) for (const [x, y] of poly[0]) b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; return [[b[0], b[1]], [b[2], b[3]]]; }
function keepUrl() {
  const q = new URLSearchParams();
  if (lang !== 'az') q.set('lang', lang);
  if (people) q.set('p', people);
  if (round !== 3) q.set('y', yr());
  if (selected != null) q.set('d', units[selected].key);
  history.replaceState(null, '', `${location.pathname}${q.size ? '?' + q : ''}`);
}
function draw() { drawControls(); if (!units.length) return; drawLegend(); drawSide(); keepUrl(); }
document.getElementById('play').onclick = togglePlay;
document.addEventListener('keydown', (e) => {
  if (e.target.closest('input, select, textarea')) return;
  if (e.key === 'ArrowRight' && round < ROUNDS.length - 1) setRound(round + 1);
  if (e.key === 'ArrowLeft' && round > 0) setRound(round - 1);
  if (e.key === 'Escape') { if (selected != null) selectDistrict(null); else if (people) setPeople(null); }
});
function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('doc');
  document.querySelectorAll('[data-i18n]').forEach((el) => el.textContent = t(el.dataset.i18n));
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  document.querySelectorAll('[data-keep-lang]').forEach((a) => { const u = new URL(a.getAttribute('href'), location.href); if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); a.href = u.pathname + u.search; });
}
applyLang();
draw();
document.querySelectorAll('[data-lang]').forEach((b) => b.onclick = () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('lang', lang); } catch {}
  applyLang(); draw();
  if (map.getStyle()) for (const l of map.getStyle().layers) if (l.type === 'symbol' && l.layout?.['text-field']) map.setLayoutProperty(l.id, 'text-field', labelExpr());
});
})();
