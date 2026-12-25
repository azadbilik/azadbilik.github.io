(() => {
const L = ['az', 'ru', 'en'];
let lang = document.documentElement.lang;
if (!L.includes(lang)) lang = 'az';
const T = {
  az: { doc: 'Arxiv: köhnə plakatlar, xəritələr, əlyazmalar · Azad Bilik', title: 'Arxiv', all: 'Hamısı', tl: 'Qəzet və jurnallar zaman xəttində →',
    sub: 'Azərbaycanla bağlı köhnə plakatlar, xəritələr, əlyazmalar və kitablar: ictimai mülkiyyətdəki skanlar, hər biri saxlandığı kitabxana və arxivlə.',
    about1: 'Skanların hamısı müəllif hüququ bitmiş materiallardır. 1945–1946-cı illərin «Azərbaycan» məcmuəsi və 1923–1938-ci illərin «Şərq qadını» jurnalı istisnadır: onların yalnız üz qabıqları (birincinin mündəricatı da) burada, nömrələrin özü Milli Kitabxananın saytındadır. Hər skan onu saxlayan kitabxananın və ya arxivin adı və şifri ilə verilir; mənbəyə keçid aşağıdadır. Skanları mənbəni göstərməklə istifadə edin.',
    about2: 'Böyük kitablar (Nizaminin «Xəmsə»si, Firdovsinin «Şahnamə»si, 1886-cı il siyahıları) və «Molla Nəsrəddin»in illik cildləri elə burada, Internet Archive-in oxu pəncərəsində açılır. «Internet Archive-də tezliklə» yazılmış kartlarda hələlik mənbəyə keçid var.',
    pages: (n) => `${n} səh.`, ia: 'Internet Archive-də tezliklə', iaOn: 'Internet Archive', date: 'Tarix', place: 'Yer', lng: 'Dil', holder: 'Saxlanılır', cipher: 'Şifr', open: 'Mənbədə bax', via: 'skan', pd: 'İctimai mülkiyyət', cover: 'Müəllif hüququ bitməyib: burada yalnız üz qabığı və mündəricat var', issue: 'Nömrəni Milli Kitabxanada oxu', coverOnly: 'Müəllif hüququ bitməyib: burada yalnız üz qabığı var', issues: 'Nömrələri Milli Kitabxanada oxu', toc: 'Mündəricat', tocNote: 'Ərəb əlifbasından çevrilib. Adların baş hərfləri orada ikimənalıdır (ا həm A, həm Ə, həm İ ola bilər).', close: 'Bağla', prev: 'Əvvəlki', next: 'Növbəti', loading: 'Yüklənir…', of: 'səhifə' },
  ru: { doc: 'Архив: старые плакаты, карты, рукописи · Azad Bilik', title: 'Архив', all: 'Все', tl: 'Газеты и журналы на ленте времени →',
    sub: 'Старые плакаты, карты, рукописи и книги об Азербайджане: сканы общественного достояния, у каждого — библиотека или архив, где он хранится.',
    about1: 'Все сканы — материалы, вышедшие из-под авторского права. Исключения — журнал «Азербайджан» 1945–1946 годов и журнал «Шарг гадыны» 1923–1938 годов: здесь только их обложки (у первого и содержание), сами номера — на сайте Национальной библиотеки. У каждого скана указаны хранящая его библиотека или архив и шифр; ссылка на источник — в карточке. Используйте сканы со ссылкой на источник.',
    about2: 'Большие книги («Хамсе» Низами, «Шахнаме» Фирдоуси, свод 1886 года) и годовые тома «Молла Насреддин» открываются прямо здесь, в окне чтения Internet Archive. В карточках с пометкой «Скоро в Internet Archive» пока ссылка на источник.',
    pages: (n) => `${n} с.`, ia: 'Скоро в Internet Archive', iaOn: 'Internet Archive', date: 'Дата', place: 'Место', lng: 'Язык', holder: 'Хранение', cipher: 'Шифр', open: 'Смотреть в источнике', via: 'скан', pd: 'Общественное достояние', cover: 'Авторское право не истекло: здесь только обложка и содержание', issue: 'Читать номер в Национальной библиотеке', coverOnly: 'Авторское право не истекло: здесь только обложка', issues: 'Читать номера в Национальной библиотеке', toc: 'Содержание (на азербайджанском)', tocNote: 'Передано с арабского письма. Инициалы в нём неоднозначны (ا может быть A, Ə или İ).', close: 'Закрыть', prev: 'Назад', next: 'Вперёд', loading: 'Загрузка…', of: 'страница' },
  en: { doc: 'Archive: old posters, maps and manuscripts · Azad Bilik', title: 'Archive', all: 'All', tl: 'Newspapers and journals on a timeline →',
    sub: 'Old posters, maps, manuscripts and books about Azerbaijan: public-domain scans, each credited to the library or archive that holds it.',
    about1: 'The scans are of material out of copyright. The exceptions are the magazine «Azerbaijan» of 1945–1946 and the magazine «Şərq qadını» of 1923–1938: only their covers (and the contents of the first) are here, and the issues themselves are on the National Library’s site. Every scan names the library or archive that holds it and its call number, with a link to the source. Please credit the source when you reuse a scan.',
    about2: "The big books (Nizami's «Khamsa», Ferdowsi's «Shahnameh», the 1886 tables) and the yearly volumes of «Molla Nasreddin» open right here, in the Internet Archive's reader. Cards marked «Coming to the Internet Archive» link to the source for now.",
    pages: (n) => `${n} pp.`, ia: 'Coming to the Internet Archive', iaOn: 'Internet Archive', date: 'Date', place: 'Place', lng: 'Language', holder: 'Held by', cipher: 'Call no.', open: 'View at the source', via: 'scan', pd: 'Public domain', cover: 'Still in copyright: only the cover and the contents are here', issue: 'Read the issue at the National Library', coverOnly: 'Still in copyright: only the cover is here', issues: 'Read the issues at the National Library', toc: 'Contents (in Azerbaijani)', tocNote: 'Transcribed from Arabic script, where initials are ambiguous (ا can be A, Ə or İ).', close: 'Close', prev: 'Previous', next: 'Next', loading: 'Loading…', of: 'page' },
};
const LANGS = {
  ru: { az: 'rus', ru: 'русский', en: 'Russian' }, fa: { az: 'fars', ru: 'персидский', en: 'Persian' }, az: { az: 'Azərbaycan', ru: 'азербайджанский', en: 'Azerbaijani' },
  'az (ərəb əlifbası)': { az: 'Azərbaycan (ərəb əlifbası)', ru: 'азербайджанский (арабское письмо)', en: 'Azerbaijani (Arabic script)' },
  'az (latın əlifbası)': { az: 'Azərbaycan (latın əlifbası)', ru: 'азербайджанский (латиница)', en: 'Azerbaijani (Latin script)' },
};
const t = (k) => T[lang][k];
const loc = (v) => v == null ? '' : typeof v === 'string' ? v : (v[lang] ?? v.az ?? '');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const KX = () => lang === 'az' ? 'https://kitabxana.az' : `https://kitabxana.az/${lang}`;
let data, col = new URLSearchParams(location.search).get('c') || 'all';

const meta = (it) => [loc(it.date), loc(it.place)].filter(Boolean).join(' · ');
const holderLine = (it) => { const h = data.holders[it.holder]; let s = h ? loc(h) : ''; if (it.via && data.holders[it.via]) s += ` · ${t('via')}: ${loc(data.holders[it.via])}`; return s; };
const langLine = (it) => (it.lang || '').split(', ').map((x) => LANGS[x] ? LANGS[x][lang] : x).join(', ');

function info(it, i, n) {
  const rows = [[t('date'), loc(it.date)], [t('place'), loc(it.place)], [t('lng'), langLine(it)], [t('holder'), holderLine(it)], [t('cipher'), it.cipher]].filter((r) => r[1]);
  return `<h2>${esc(it[lang] || it.az)}</h2>` +
    (lang !== 'ru' && it.ru ? `<p class="m">${esc(it.ru)}</p>` : '') +
    (it.note ? `<p>${esc(loc(it.note))}</p>` : '') +
    `<dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` +
    `<p class="src"><a href="${esc(it.url)}" target="_blank" rel="noopener">${t(it.rights === 'cover' ? (it.contents ? 'issue' : 'issues') : 'open')} ↗</a>` +
    (it.also ? `<a href="${esc(it.also.href)}">${esc(loc(it.also))} →</a>` : '') + `</p>` +
    `<p class="m">${t(it.rights === 'cover' ? (it.contents ? 'cover' : 'coverOnly') : 'pd')}</p>` +
    (it.contents ? `<h3>${t('toc')}</h3><ul class="toc" lang="az">${it.contents.map(([title, by, p]) => `<li><span>${esc(title)}${by ? `<small>${esc(by)}</small>` : ''}</span><b>${esc(p)}</b></li>`).join('')}</ul><p class="m">${t('tocNote')}</p>` : '');
}

const iab = document.querySelector('dialog.iab');
iab.querySelector('#iab-x').onclick = () => iab.close();
iab.addEventListener('close', () => { iab.querySelector('iframe').src = 'about:blank'; const q = new URLSearchParams(location.search); q.delete('i'); history.replaceState(null, '', q.size ? `?${q}` : location.pathname); });
function openBook(it) {
  const q = new URLSearchParams(location.search); q.set('i', it.id); history.replaceState(null, '', `?${q}`);
  iab.querySelector('h2').textContent = it[lang] || it.az;
  Object.assign(iab.querySelector('#iab-src'), { href: it.url, textContent: `${loc(data.holders[it.holder])} ↗` });
  iab.querySelector('#iab-ia').href = `https://archive.org/details/${encodeURIComponent(it.ia)}`;
  iab.querySelector('#iab-x').textContent = t('close');
  iab.querySelector('iframe').src = `https://archive.org/embed/${encodeURIComponent(it.ia)}`;
  iab.showModal();
}

function openItem(it, page = 0) {
  if (typeof it.ia === 'string') { openBook(it); return; }
  if (!it.n) { window.open(it.url, '_blank', 'noopener'); return; }
  const list = Array.from({ length: it.n }, (_, k) => ({ it, k }));
  const q = new URLSearchParams(location.search); q.set('i', it.id); history.replaceState(null, '', `?${q}`);
  AzadViewer.open(list, Math.min(page, it.n - 1), {
    src: (x) => x.k === 0 ? `img/${it.id}/t.webp` : `img/${it.id}/${x.k + 1}.webp`,
    full: (x) => `img/${it.id}/${x.k + 1}.webp`,
    alt: () => it[lang] || it.az,
    info: (x, i, n) => info(it, i, n),
    labels: { close: t('close'), prev: t('prev'), next: t('next'), loading: t('loading') },
    onclose: () => { const q = new URLSearchParams(location.search); q.delete('i'); history.replaceState(null, '', q.size ? `?${q}` : location.pathname); },
  });
}

function draw() {
  const items = data.items;
  const count = (c) => items.filter((x) => x.c === c).length;
  document.getElementById('chips').innerHTML = [['all', t('all'), items.length]].concat(data.collections.map((c) => [c.id, c[lang], count(c.id)]))
    .map(([id, name, n]) => `<button type="button" data-c="${id}" aria-pressed="${col === id}">${esc(name)}<small>${n}</small></button>`).join('');
  document.getElementById('cols').innerHTML = data.collections.filter((c) => col === 'all' || c.id === col).map((c) =>
    `<section class="col" aria-labelledby="h-${c.id}"><h2 id="h-${c.id}">${esc(c[lang])}</h2><div class="grid">` +
    items.filter((x) => x.c === c.id).map((it) =>
      `<button type="button" class="card" data-id="${it.id}"><span class="pic${it.ratio > 1.15 ? ' wide' : ''}"><img src="img/${it.id}/t.webp" alt="" loading="lazy" decoding="async">` +
      (it.n > 1 ? `<span class="n">${t('pages')(it.n)}</span>` : '') + (typeof it.ia === 'string' ? `<span class="ia on">${t('iaOn')} · ${t('pages')(it.total)}</span>` : it.ia ? `<span class="ia">${t('ia')}</span>` : '') +
      `</span><h3>${esc(it[lang] || it.az)}</h3><span class="m">${esc(meta(it))}<br>${esc(loc(data.holders[it.holder]))}</span></button>`).join('') +
    `</div></section>`).join('');
}

function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('doc');
  document.querySelectorAll('[data-i18n]').forEach((el) => { const v = t(el.dataset.i18n); if (typeof v === 'string') el.textContent = v; });
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  document.querySelectorAll('[data-keep-lang]').forEach((a) => { const u = new URL(a.getAttribute('href'), location.href); if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); a.href = u.pathname + u.search; });
  document.getElementById('kx').href = KX();
  if (data) draw();
}
document.querySelectorAll('[data-lang]').forEach((b) => b.onclick = () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('lang', lang); } catch {}
  const q = new URLSearchParams(location.search); if (lang === 'az') q.delete('lang'); else q.set('lang', lang); history.replaceState(null, '', q.size ? `?${q}` : location.pathname);
  applyLang();
});
document.getElementById('chips').onclick = (e) => {
  const b = e.target.closest('[data-c]'); if (!b) return;
  col = b.dataset.c;
  const q = new URLSearchParams(location.search); if (col === 'all') q.delete('c'); else q.set('c', col); history.replaceState(null, '', q.size ? `?${q}` : location.pathname);
  draw();
};
document.getElementById('cols').onclick = (e) => {
  const b = e.target.closest('.card'); if (!b) return;
  openItem(data.items.find((x) => x.id === b.dataset.id));
};
applyLang();
fetch('data/items.json').then((r) => r.json()).then((d) => {
  data = d; draw();
  const want = new URLSearchParams(location.search).get('i');
  const it = want && data.items.find((x) => x.id === want);
  if (it) openItem(it, (+new URLSearchParams(location.search).get('p') || 1) - 1);
});
})();
