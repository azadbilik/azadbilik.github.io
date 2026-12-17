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
const T = {
  az: { doc: 'Azərbaycan xanlıqları: xəritə, təx. 1800 · Azad Bilik', title: 'Xanlıqlar', sub: 'Azərbaycan xanlıqları, təxminən 1800', u1897: '1897-ci ilin qəzaları', scan: 'Tomkeyevin xəritəsi (1901)', today: 'Bugünkü rayon sərhədləri',
    caveat: 'Arazın şimalındakı doqquz xanlığın sərhədləri V. İ. Tomkeyevin 1801–1813-cü illərin sərhədlərini göstərən xəritəsindən (Tiflis, 1901) köçürülüb: bir neçə kilometrə qədər dəqiqliklə. İlisu, Qazax və Borçalı 1897-ci il qəzaları ilə, Cavad və Arazın cənubundakılar yalnız paytaxtları ilə göstərilir.',
    north: 'Arazın şimalında', south: 'Arazın cənubunda və Dərbənd', annexed: (y) => `Rusiyaya keçib: ${y}`, capital: 'Paytaxtı', drawn: 'Necə çəkilib', from1897: (u) => `1897-ci ilin qəzaları: ${u}`, fromTomkeev: 'Tomkeyevin xəritəsindən (1901), 1801–1813-cü illərin sərhədləri', back: '← Bütün xanlıqlar', wiki: 'Vikipediya', legendArea: 'xanlıq', legendCap: 'paytaxt', legend1897: '1897-ci il qəzaları', legendToday: 'bugünkü rayonlar', southNote: 'Qacar İranının tərkibində qalıb; sərhədləri çəkilməyib.',
    note: 'Sərhədlər: <a href="https://commons.wikimedia.org/wiki/File:%D0%9A%D0%B0%D1%80%D1%82%D0%B0_%D0%9A%D0%B0%D0%B2%D0%BA%D0%B0%D0%B7%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D0%BA%D1%80%D0%B0%D1%8F_(1801-1813)..jpg" target="_blank" rel="noopener">«Карта Кавказского края с обозначением границ 1801–1813 г.»</a> (Qafqaz hərbi dairəsi qərargahının hərbi-tarixi şöbəsi, polkovnik-leytenant V. İ. Tomkeyev, Tiflis 1901; ictimai mülkiyyət). Xəritəni 14 şəhərə görə yerə oturdub sərhəd xətlərini Azad Bilik izləyib (şəhərlərdə orta xəta ~2,6 km); Kür və Araz OpenStreetMap-dən. Qəzalar və sahil: RISTAT (Kessler və Markeviç), CC0. Paytaxtlar: Wikidata.' },
  ru: { doc: 'Азербайджанские ханства: карта, ок. 1800 г. · Azad Bilik', title: 'Ханства', sub: 'Азербайджанские ханства около 1800 г.', u1897: 'Уезды 1897 г.', scan: 'Карта Томкеева (1901)', today: 'Границы нынешних районов',
    caveat: 'Границы девяти ханств к северу от Аракса перенесены с карты В. И. Томкеева, показывающей границы 1801–1813 гг. (Тифлис, 1901), с точностью до нескольких километров. Илису, Казах и Борчалы показаны уездами 1897 г., Джават и ханства к югу от Аракса — только столицами.',
    north: 'К северу от Аракса', south: 'К югу от Аракса и Дербент', annexed: (y) => `Отошло России: ${y}`, capital: 'Столица', drawn: 'Как нарисовано', from1897: (u) => `Уезды 1897 г.: ${u}`, fromTomkeev: 'По карте Томкеева (1901), границы 1801–1813 гг.', back: '← Все ханства', wiki: 'Википедия', legendArea: 'ханство', legendCap: 'столица', legend1897: 'уезды 1897 г.', legendToday: 'нынешние районы', southNote: 'Остались в составе Каджарского Ирана; границы не нарисованы.',
    note: 'Границы: <a href="https://commons.wikimedia.org/wiki/File:%D0%9A%D0%B0%D1%80%D1%82%D0%B0_%D0%9A%D0%B0%D0%B2%D0%BA%D0%B0%D0%B7%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D0%BA%D1%80%D0%B0%D1%8F_(1801-1813)..jpg" target="_blank" rel="noopener">«Карта Кавказского края с обозначением границ 1801–1813 г.»</a> (Военно-исторический отдел штаба Кавказского военного округа, подполковник В. И. Томкеев, Тифлис 1901; общественное достояние). Карту привязал по 14 городам и линии границ провёл Azad Bilik (средняя ошибка по городам ~2,6 км); Кура и Аракс — OpenStreetMap. Уезды и берег: RISTAT (Кесслер и Маркевич), CC0. Столицы: Викиданные.' },
  en: { doc: 'Khanates of Azerbaijan: a map, c. 1800 · Azad Bilik', title: 'Khanates', sub: 'The khanates of Azerbaijan, c. 1800', u1897: 'The 1897 uezds', scan: "Tomkeev's map (1901)", today: "Today's district borders",
    caveat: "The borders of the nine khanates north of the Araz are traced from V. I. Tomkeev's map of the borders of 1801–1813 (Tiflis, 1901), true to within a few kilometres. Ilisu, Qazax and Borchali are drawn as their 1897 uezds; Javad and the khanates south of the Araz by their capitals only.",
    north: 'North of the Araz', south: 'South of the Araz, and Derbent', annexed: (y) => `Passed to Russia: ${y}`, capital: 'Capital', drawn: 'How it is drawn', from1897: (u) => `The 1897 uezds: ${u}`, fromTomkeev: "Tomkeev's map (1901), the borders of 1801–1813", back: '← All khanates', wiki: 'Wikipedia', legendArea: 'khanate', legendCap: 'capital', legend1897: '1897 uezds', legendToday: "today's districts", southNote: 'Stayed within Qajar Iran; borders not drawn.',
    note: 'Borders: <a href="https://commons.wikimedia.org/wiki/File:%D0%9A%D0%B0%D1%80%D1%82%D0%B0_%D0%9A%D0%B0%D0%B2%D0%BA%D0%B0%D0%B7%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D0%BA%D1%80%D0%B0%D1%8F_(1801-1813)..jpg" target="_blank" rel="noopener">«Map of the Caucasus Region with its borders of 1801–1813»</a> (Military-Historical Section of the Caucasus Military District staff, Lt-Col. V. I. Tomkeev, Tiflis 1901; public domain). Placed on the earth by 14 towns and its border lines followed by Azad Bilik (towns ~2.6 km off on average); the Kura and the Araz from OpenStreetMap. Uezds and the coast: RISTAT (Kessler and Markevich), CC0. Capitals: Wikidata.' },
};
const t = (k) => T[lang][k];
const L = (p) => p[lang] ?? p.az;
let areas = [], caps = [], geo = null, selected = null, show1897 = false, showToday = false, U1897 = {}, scan = 0;
const params = new URLSearchParams(location.search);
const BOUNDS = [[43.3, 37.2], [50.4, 42.3]];

const map = new maplibregl.Map({
  container: 'map', style: `https://tiles.openfreemap.org/styles/${dark ? 'dark' : 'positron'}`,
  bounds: BOUNDS, minZoom: 4.5, maxZoom: 10,
  attributionControl: { compact: true, customAttribution: 'Tomkeev 1901 (PD) · <a href="https://ristat.org/">RISTAT</a> · OpenStreetMap · Wikidata · <a href="https://www.geoboundaries.org">geoBoundaries</a>' },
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
map.on('load', async () => {
  const [g, u, now, names] = await Promise.all(['data/khanates.geojson', '../1897/data/units.geojson', '../ehali/data/units.geojson', '../1897/data/names.json'].map((f) => fetch(f).then((r) => r.json())));
  geo = g; U1897 = names.units;
  g.features.forEach((f, k) => { f.id = k; });
  areas = g.features.filter((f) => f.properties.kind === 'area').map((f) => ({ ...f.properties, fid: f.id }));
  caps = g.features.filter((f) => f.properties.kind === 'capital').map((f) => ({ ...f.properties, fid: f.id }));
  map.fitBounds(BOUNDS, { padding: pad(), duration: 0 });
  document.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
  const firstSymbol = map.getStyle().layers.find((l) => l.type === 'symbol')?.id;
  const ink = css('--ink');
  map.addSource('k', { type: 'geojson', data: g });
  map.addSource('u1897', { type: 'geojson', data: u });
  map.addSource('today', { type: 'geojson', data: now });
  const isArea = ['==', ['get', 'kind'], 'area'];
  // Same colour inside a khanate; a dashed edge: a border copied from a small-scale map
  // the source map itself, warped onto the web map (scripts/trace/warp.py), under the khanates
  const sc = await fetch('data/tomkeev-1901.json').then((r) => r.json());
  map.addSource('scan', { type: 'image', url: 'data/tomkeev-1901.webp', coordinates: sc.coordinates });
  map.addLayer({ id: 'scan', type: 'raster', source: 'scan', paint: { 'raster-opacity': 0, 'raster-opacity-transition': { duration: 0 } } }, firstSymbol);
  map.addLayer({ id: 'k-fill', type: 'fill', source: 'k', filter: isArea, paint: { 'fill-color': ['get', 'color'], 'fill-opacity': ['case', ['boolean', ['feature-state', 'sel'], false], .7, ['boolean', ['feature-state', 'hover'], false], .6, .45], 'fill-outline-color': ['get', 'color'] } }, firstSymbol);
  map.addLayer({ id: 'k-edge', type: 'line', source: 'k', filter: isArea, paint: { 'line-color': ['get', 'color'], 'line-width': 1.2, 'line-dasharray': [3, 2], 'line-opacity': .9 } }, firstSymbol);
  map.addLayer({ id: 'u1897', type: 'line', source: 'u1897', layout: { visibility: 'none' }, paint: { 'line-color': ink, 'line-width': .7, 'line-opacity': .45, 'line-dasharray': [1, 2] } }, firstSymbol);
  map.addLayer({ id: 'today', type: 'line', source: 'today', layout: { visibility: 'none' }, paint: { 'line-color': ink, 'line-width': .8, 'line-opacity': .55 } }, firstSymbol);
  map.addLayer({ id: 'k-sel', type: 'line', source: 'k', filter: isArea, paint: { 'line-color': ink, 'line-width': ['case', ['boolean', ['feature-state', 'sel'], false], 2, 0] } }, firstSymbol);
  map.addLayer({ id: 'caps', type: 'circle', source: 'k', filter: ['==', ['get', 'kind'], 'capital'], paint: { 'circle-radius': 4, 'circle-color': ['case', ['get', 'south'], css('--paper'), ink], 'circle-stroke-color': ink, 'circle-stroke-width': 1.5 } });
  map.addLayer({ id: 'cap-names', type: 'symbol', source: 'k', filter: ['==', ['get', 'kind'], 'capital'], layout: { 'text-field': ['get', lang], 'text-font': ['Noto Sans Regular'], 'text-size': 12, 'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': .7, 'text-justify': 'auto', 'text-max-width': 9 },
    paint: { 'text-color': ink, 'text-halo-color': css('--paper'), 'text-halo-width': 1.6 } });
  let hovered = null;
  map.on('mousemove', 'k-fill', (e) => {
    map.getCanvas().style.cursor = 'pointer';
    const f = e.features[0];
    if (hovered !== f.id) { if (hovered != null) map.setFeatureState({ source: 'k', id: hovered }, { hover: false }); hovered = f.id; map.setFeatureState({ source: 'k', id: hovered }, { hover: true }); }
    tip.setLngLat(e.lngLat).setHTML(`<strong>${esc(f.properties[lang])}</strong>${f.properties.annexed ? ` · ${t('annexed')(f.properties.annexed)}` : ''}`).addTo(map);
  });
  map.on('mouseleave', 'k-fill', () => { map.getCanvas().style.cursor = ''; tip.remove(); if (hovered != null) map.setFeatureState({ source: 'k', id: hovered }, { hover: false }); hovered = null; });
  map.on('click', 'k-fill', (e) => select(e.features[0].properties.id));
  map.on('click', 'caps', (e) => select(e.features[0].properties.id));
  map.on('mouseenter', 'caps', () => { map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseleave', 'caps', () => { map.getCanvas().style.cursor = ''; });
  if (params.get('k')) select(params.get('k'), true);
  else draw();
});
function bboxOf(f) { let b = [180, 90, -180, -90]; const g = f.geometry; const pts = g.type === 'Point' ? [g.coordinates] : g.coordinates.flatMap((p) => p[0]); for (const [x, y] of pts) b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; return [[b[0], b[1]], [b[2], b[3]]]; }
function select(id, fly = true) {
  for (const a of areas) map.setFeatureState({ source: 'k', id: a.fid }, { sel: a.id === id });
  selected = id;
  if (id && fly) {
    const a = areas.find((x) => x.id === id), c = caps.find((x) => x.id === id);
    if (a) map.fitBounds(bboxOf(geo.features[a.fid]), { padding: pad(), maxZoom: 8.5, duration: still() ? 0 : 700 });
    else if (c) map.flyTo({ center: geo.features[c.fid].geometry.coordinates, zoom: 7.5, duration: still() ? 0 : 700 });
  }
  draw();
  document.getElementById('body').scrollTop = 0;
}
function drawLegend() {
  document.getElementById('legend').innerHTML = `<div class="row"><span class="sw"></span>${t('legendArea')}</div><div class="row"><span class="pt"></span>${t('legendCap')}</div>`
    + (show1897 ? `<div class="row"><span class="ln"></span>${t('legend1897')}</div>` : '') + (showToday ? `<div class="row"><span class="ln" style="border-top-style:solid"></span>${t('legendToday')}</div>` : '');
}
function drawSide() {
  const el = document.getElementById('side');
  if (selected) {
    const a = areas.find((x) => x.id === selected), c = caps.find((x) => x.id === selected);
    const k = a ?? c;
    const wiki = k.wikidata ? `https://www.wikidata.org/wiki/Special:GoToLinkedPage/${lang}wiki/${k.wikidata}` : null;
    const parse = (v) => v == null ? null : typeof v === 'string' ? JSON.parse(v) : v;
    const note = parse(k.note), capName = parse(k.capitalName);
    const uz = a?.uezds ? (typeof a.uezds === 'string' ? JSON.parse(a.uezds) : a.uezds) : null;
    el.innerHTML = `<button type="button" class="back" id="back">${t('back')}</button><div class="card">
      <h2>${a ? `<i style="background:${a.color}"></i>` : ''}${esc(L(k))}</h2>
      ${capName ? `<p><span class="k">${t('capital')}:</span> ${esc(capName[LI[lang]])}</p>` : ''}
      ${k.annexed ? `<p><span class="k">${t('annexed')(k.annexed)}</span></p>` : ''}
      ${note ? `<p>${esc(note[LI[lang]])}</p>` : `<p class="k">${t('southNote')}</p>`}
      ${a ? `<p><span class="k">${t('drawn')}:</span> ${a.from === 'tomkeev-1901' ? esc(t('fromTomkeev')) : esc(t('from1897')(uz.map((x) => U1897[x]?.[LI[lang]] ?? x).join(', ')))}</p>` : ''}
      ${wiki ? `<p><a href="${wiki}" target="_blank" rel="noopener">${t('wiki')} ↗</a></p>` : ''}
    </div><p class="note">${t('note')}</p>`;
    el.querySelector('#back').onclick = () => select(null);
    return;
  }
  const north = [...areas, ...caps.filter((c) => !c.south && !areas.some((a) => a.id === c.id))].sort((x, y) => (x.annexed ?? 9999) - (y.annexed ?? 9999));
  const south = caps.filter((c) => c.south);
  el.innerHTML = `<p class="caveat">${t('caveat')}</p>
    <h2 class="sec">${t('north')}</h2><ul class="klist">${north.map((a) => `<li><button type="button" data-k="${a.id}"><i style="background:${a.color}"></i><span>${esc(L(a))}</span><span class="v">${a.annexed ?? ''}</span></button></li>`).join('')}</ul>
    <h2 class="sec">${t('south')}</h2><ul class="klist">${south.map((c) => `<li><button type="button" data-k="${c.id}"><i class="pt"></i><span>${esc(L(c))}</span><span class="v">${c.annexed ?? ''}</span></button></li>`).join('')}</ul>
    <p class="note">${t('note')}</p>`;
  el.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => select(b.dataset.k));
}
function keepUrl() {
  const q = new URLSearchParams();
  if (lang !== 'az') q.set('lang', lang);
  if (selected) q.set('k', selected);
  history.replaceState(null, '', `${location.pathname}${q.size ? '?' + q : ''}`);
}
function draw() { drawLegend(); if (!areas.length) return; drawSide(); keepUrl(); }
document.getElementById('scan').oninput = (e) => {
  scan = +e.target.value / 100;
  if (!map.getLayer('scan')) return;
  map.setPaintProperty('scan', 'raster-opacity', scan);
  map.setPaintProperty('k-fill', 'fill-opacity', scan ? ['*', ['case', ['boolean', ['feature-state', 'sel'], false], .7, ['boolean', ['feature-state', 'hover'], false], .6, .45], 1 - scan * .85] : ['case', ['boolean', ['feature-state', 'sel'], false], .7, ['boolean', ['feature-state', 'hover'], false], .6, .45]);
};
document.getElementById('u1897').onchange = (e) => { show1897 = e.target.checked; map.setLayoutProperty('u1897', 'visibility', show1897 ? 'visible' : 'none'); drawLegend(); };
document.getElementById('today').onchange = (e) => { showToday = e.target.checked; map.setLayoutProperty('today', 'visibility', showToday ? 'visible' : 'none'); drawLegend(); };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && selected) select(null); });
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
  if (map.getLayer('cap-names')) map.setLayoutProperty('cap-names', 'text-field', ['get', lang]);
  if (map.getStyle()) for (const l of map.getStyle().layers) if (l.type === 'symbol' && l.layout?.['text-field'] && l.id !== 'cap-names') map.setLayoutProperty(l.id, 'text-field', labelExpr());
});
})();
