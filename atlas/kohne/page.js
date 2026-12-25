// Old Baku in photographs (/atlas/kohne/): photographs and postcards of the 1860s–1920s from Wikimedia
// Commons, each pinned to the place it shows. A photograph stands at its subject's coordinates (the
// landmark's Wikidata item), not where the photographer stood: nobody recorded that.
// data/photos.json: places [{ n: [az, ru, en], c: [lon, lat], q, p: [{ f, w, h, y, by, lic, t, u }] }].
(() => {
let dark = window.abTheme ? abTheme.dark() : matchMedia('(prefers-color-scheme: dark)').matches;
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const LANGS = ['az', 'ru', 'en'], LI = { az: 0, ru: 1, en: 2 };
const params = new URLSearchParams(location.search);
let lang = (() => { const q = params.get('lang'); if (LANGS.includes(q)) return q; try { const s = localStorage.getItem('lang'); if (LANGS.includes(s)) return s; } catch {} return 'az'; })();
const T = {
  az: { doc: 'Köhnə Bakı fotolarda: 1860–1920-ci illərin şəkilləri xəritədə · Azad Bilik', title: 'Köhnə Bakı fotolarda', sub: '1860–1920-ci illərin şəkilləri çəkildikləri yerdə',
    intro: (d) => `${d.photos} foto və açıqca, ${d.places} yer. Xəritədə dairəyə və ya siyahıda ada toxunun.`, places: 'Yerlər', back: '← Bütün yerlər', n: (n) => `${n} şəkil`,
    by: 'Müəllif (Commons-a görə)', unknown: 'müəllifi məlum deyil', caption: 'Commons-dakı izah', open: 'Commons-da aç', zoom: 'Böyüt', close: 'Bağla', prev: 'Əvvəlki', next: 'Növbəti', failed: 'Şəkillər yüklənmədi. Bir az sonra yenidən cəhd edin.',
    note: 'Şəkillər <a href="https://commons.wikimedia.org/wiki/Category:Baku_by_decade">Wikimedia Commons</a>-dandır; hər birinin altında lisenziyası və mənbə səhifəsi göstərilib. Şəkil çəkilən nöqtədə yox, göstərdiyi binanın və ya küçənin yerində durur (koordinatlar Wikidata-dandır): fotoqrafın harada dayandığını heç kim qeyd etməyib. İllər və izahlar Commons-da yazıldığı kimidir, biz onları yoxlamamışıq. 1905-ci ilin və 1918-ci ilin mart hadisələrindən sonrakı dağıntıların şəkilləri seçimə daxildir; ölənlərin şəkilləri daxil edilməyib.' },
  ru: { doc: 'Старый Баку на фотографиях: снимки 1860–1920-х годов на карте · Azad Bilik', title: 'Старый Баку на фотографиях', sub: 'Снимки 1860–1920-х годов там, где они сделаны',
    intro: (d) => `Фотографий и открыток — ${d.photos}, мест — ${d.places}. Нажмите на кружок на карте или на название в списке.`, places: 'Места', back: '← Все места', n: (n) => `снимков: ${n}`,
    by: 'Автор (по Викискладу)', unknown: 'автор неизвестен', caption: 'Подпись на Commons', open: 'Открыть на Commons', zoom: 'Увеличить', close: 'Закрыть', prev: 'Предыдущий', next: 'Следующий', failed: 'Снимки не загрузились. Попробуйте чуть позже.',
    note: 'Снимки взяты с <a href="https://commons.wikimedia.org/wiki/Category:Baku_by_decade">Викисклада</a>; под каждым указаны лицензия и страница-источник. Снимок стоит не там, откуда снимали, а на месте здания или улицы, которые он показывает (координаты из Викиданных): где стоял фотограф, никто не записал. Годы и подписи даны так, как на Викискладе, мы их не проверяли. Снимки 1905 года и разрушений после мартовских событий 1918 года в подборку включены; снимки погибших — нет.' },
  en: { doc: 'Old Baku in photographs: pictures of the 1860s–1920s on the map · Azad Bilik', title: 'Old Baku in photographs', sub: 'Pictures of the 1860s–1920s at the places they show',
    intro: (d) => `${d.photos} photographs and postcards at ${d.places} places. Press a circle on the map or a name in the list.`, places: 'Places', back: '← All places', n: (n) => `${n} picture${n === 1 ? '' : 's'}`,
    by: 'By (per Commons)', unknown: 'author unknown', caption: 'Caption on Commons', open: 'Open on Commons', zoom: 'Enlarge', close: 'Close', prev: 'Previous', next: 'Next', failed: 'The pictures did not load. Try again in a moment.',
    note: 'The pictures are from <a href="https://commons.wikimedia.org/wiki/Category:Baku_by_decade">Wikimedia Commons</a>; each has its licence and source page under it. A picture stands not where it was taken but at the building or street it shows (coordinates from Wikidata): nobody recorded where the photographer stood. Years and captions are as Commons gives them; we have not checked them. Pictures of 1905 and of the ruins left by the March Days of 1918 are included; pictures of the dead are not.' },
};
const t = (k) => T[lang][k];
const three = (s) => { const a = String(s).split('|'); return a[LI[lang]] ?? a[0]; };
let places = [], one = null, pins = [];

const map = new maplibregl.Map({
  container: 'map', style: `https://tiles.openfreemap.org/styles/${dark ? 'dark' : 'positron'}`,
  center: [49.838, 40.3685], zoom: 13.6, minZoom: 10, maxZoom: 17,
  attributionControl: { compact: true, customAttribution: '<a href="https://commons.wikimedia.org/">Wikimedia Commons</a> · <a href="https://www.wikidata.org/">Wikidata</a> · <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · <a href="https://openfreemap.org/">OpenFreeMap</a>' },
});
map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
const phone = () => matchMedia('(max-width: 48rem)').matches;
const pad = () => (phone() ? { top: 60, right: 30, left: 30, bottom: document.querySelector('.panel').offsetHeight + 30 } : { top: 60, right: 60, bottom: 60, left: 27 * 16 + 60 });
const tint = () => { for (const l of map.getStyle().layers) { if (l.type === 'background') map.setPaintProperty(l.id, 'background-color', css('--land')); if (l.type === 'fill' && /water|ocean|lake/.test(l.id)) map.setPaintProperty(l.id, 'fill-color', css('--water')); } };
map.on('style.load', tint);
addEventListener('themechange', (e) => { dark = e.detail === 'dark'; map.setStyle(`https://tiles.openfreemap.org/styles/${dark ? 'dark' : 'positron'}`); });

const years = (p) => { const ys = p.p.flatMap((x) => (x.y.match(/\d{4}/g) ?? []).map(Number)); return ys.length ? (Math.min(...ys) === Math.max(...ys) ? `${ys[0]}` : `${Math.min(...ys)}–${Math.max(...ys)}`) : ''; };
function side() {
  const el = document.getElementById('side');
  if (!places.length) return;
  if (one == null) {
    el.innerHTML = `<section class="places"><p class="intro">${t('intro')({ photos: places.reduce((a, p) => a + p.p.length, 0), places: places.length })}</p><h2>${t('places')}</h2><ul class="placelist">${places.map((p, i) => `<li><button type="button" data-p="${i}"><img src="img/${p.p[0].f}" alt="" loading="lazy" width="44" height="44"><span>${esc(p.n[LI[lang]])}<small>${years(p)}</small></span><span class="v">${p.p.length}</span></button></li>`).join('')}</ul></section>`;
  } else {
    const p = places[one];
    el.innerHTML = `<section class="place"><button type="button" class="back" data-back>${t('back')}</button><h3>${esc(p.n[LI[lang]])}</h3><h2>${t('n')(p.p.length)}</h2><ul class="shots">${p.p.map((x, k) => `<li><figure><button type="button" class="zoom" data-shot="${k}" aria-label="${t('zoom')}"><img src="img/${x.f}" width="${x.w}" height="${x.h}" alt="${esc(p.n[LI[lang]])}, ${esc(three(x.y))}" loading="lazy"></button><figcaption><b>${esc(three(x.y))}</b> · ${x.by ? `${t('by')}: ${esc(x.by)}` : t('unknown')}${x.t ? `<q>${t('caption')}: «${esc(x.t)}»</q>` : ''}<small>${esc(x.lic)} · <a href="${esc(x.u)}">Wikimedia Commons</a></small></figcaption></figure></li>`).join('')}</ul></section>`;
  }
  document.getElementById('note').innerHTML = t('note');
  document.getElementById('body').scrollTop = 0;
  pins.forEach((b, i) => { b.setAttribute('aria-pressed', i === one); b.setAttribute('aria-label', `${places[i].n[LI[lang]]}: ${t('n')(places[i].p.length)}`); });
}
function pick(i, fly = true) {
  one = i;
  const u = new URLSearchParams(location.search);
  if (one == null) u.delete('p'); else u.set('p', places[one].q);
  if (lang === 'az') u.delete('lang'); else u.set('lang', lang);
  history.replaceState(null, '', `${location.pathname}${u.size ? '?' + u : ''}`);
  side();
  if (fly && one != null) map.easeTo({ center: places[one].c, zoom: Math.max(map.getZoom(), places[one].c[0] > 49.86 || places[one].c[1] < 40.34 ? 13 : 15), padding: pad(), duration: 700 });
}
// A picture pressed opens large over the page; only the «Wikimedia Commons» link under it leaves the site
const box = document.createElement('dialog'); box.className = 'shot';
document.body.append(box);
let shot = 0;
function show(k) {
  const p = places[one]; if (!p) return;
  shot = (k + p.p.length) % p.p.length;
  const x = p.p[shot], many = p.p.length > 1;
  box.innerHTML = `<form method="dialog"><button class="x" aria-label="${t('close')}">×</button></form>${many ? `<button type="button" class="nav prev" data-step="-1" aria-label="${t('prev')}">‹</button><button type="button" class="nav next" data-step="1" aria-label="${t('next')}">›</button>` : ''}<figure><img src="img/${x.f}" width="${x.w}" height="${x.h}" alt="${esc(p.n[LI[lang]])}, ${esc(three(x.y))}"><figcaption><b>${esc(p.n[LI[lang]])}, ${esc(three(x.y))}</b>${many ? ` · ${shot + 1} / ${p.p.length}` : ''} · ${esc(x.lic)} · <a href="${esc(x.u)}">Wikimedia Commons</a></figcaption></figure>`;
  if (!box.open) box.showModal();
}
box.addEventListener('click', (e) => { const n = e.target.closest('[data-step]'); if (n) return show(shot + +n.dataset.step); if (e.target === box) box.close(); });
box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(shot - 1); if (e.key === 'ArrowRight') show(shot + 1); });
document.getElementById('side').addEventListener('click', (e) => {
  const z = e.target.closest('[data-shot]'); if (z) return show(+z.dataset.shot);
  const b = e.target.closest('[data-p]'); if (b) return pick(+b.dataset.p);
  if (e.target.closest('[data-back]')) pick(null);
});
function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('doc');
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  document.querySelectorAll('[data-keep-lang]').forEach((a) => { const u = new URL(a.getAttribute('href'), location.href); if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); a.href = u.pathname + u.search; });
  side();
}
document.querySelectorAll('[data-lang]').forEach((b) => { b.onclick = () => { lang = b.dataset.lang; try { localStorage.setItem('lang', lang); } catch {} applyLang(); pick(one, false); }; });
applyLang();
fetch('data/photos.json').then((r) => r.json()).then((d) => {
  places = d.places.sort((a, b) => b.p.length - a.p.length || a.n[2].localeCompare(b.n[2]));
  pins = places.map((p, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pin'; b.style.backgroundImage = `url(img/${p.p[0].f})`;
    if (p.p.length > 1) b.innerHTML = `<b>${p.p.length}</b>`;
    b.addEventListener('click', (e) => { e.stopPropagation(); pick(i); });
    new maplibregl.Marker({ element: b }).setLngLat(p.c).addTo(map);
    return b;
  });
  const q = params.get('p'), at = places.findIndex((p) => p.q === q);
  if (at >= 0) pick(at); else side();
}).catch(() => { document.getElementById('side').innerHTML = `<p class="intro">${t('failed')}</p>`; });
})();
