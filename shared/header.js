// The hub's header, written once (/shared/header.js). A page puts, as the first thing in <body>:
//   <header class="hub-header"></header><script src="/shared/header.js"></script>
// and this fills it at once, before the page's own scripts run, so they find the language buttons
// (.langs [data-lang]), the section links ([data-keep-lang]) and #kx as before. Styles: hub.css.
// The sections are grouped: an entry of NAV is a link, or a group whose fifth item lists its links.
// A group opens as a menu on a wide screen; on a phone the whole nav is one menu behind a button,
// with every group laid open. The page's own section gets aria-current (the longest matching path,
// so /qalereya/tarix/ marks İncəsənət tarixi, not Qalereya) and its group is marked too.
// To add, rename or move a section, edit NAV here: every page follows.
(() => {
  const NAV = [
    ['https://kitabxana.az', 'Kitabxana', 'Библиотека', 'Library'],
    [null, 'Sənət', 'Искусство', 'Art', [
      ['/qalereya/', 'Qalereya', 'Галерея', 'Gallery'],
      ['/qalereya/tarix/', 'İncəsənət tarixi', 'История искусства', 'History of art'],
      ['/xalca/', 'Xalçalar', 'Ковры', 'Carpets'],
    ]],
    [null, 'Xəritələr', 'Карты', 'Maps', [
      ['/xeriteler/', 'Ədəbi xəritələr', 'Литературные карты', 'Literary maps'],
      ['/atlas/', 'Atlas', 'Атлас', 'Atlas'],
      ['/gezinti/', 'Gəzinti', 'Прогулки', 'Walks'],
    ]],
    ['/musiqi/', 'Musiqi', 'Музыка', 'Music'],
    [null, 'Şəbəkələr', 'Сети', 'Networks', [
      ['/sebeke/', 'Şəbəkələr', 'Сети', 'Networks'],
      ['/soz/', 'Söz ehtiyatı', 'Словарь поэтов', 'Poets’ vocabulary'],
      ['/sexsler/', 'Şəxslər', 'Персоналии', 'People'],
    ]],
    ['/arxiv/', 'Arxiv', 'Архив', 'Archive'],
    [null, 'Alətlər', 'Инструменты', 'Tools', [
      ['/herfler/', 'Hərfləri qaytar', 'Вернуть буквы', 'Restore letters'],
      ['/orfoqrafiya/', 'Orfoqrafiya lüğəti', 'Проверка орфографии', 'Spell-checker'],
      ['/bagisla/', 'Mətn bağışla', 'Подарить текст', 'Donate a text'],
    ]],
  ];
  const MENU = { az: 'Bölmələr', ru: 'Разделы', en: 'Sections' };
  const el = document.currentScript?.previousElementSibling;
  const h = el?.matches?.('header.hub-header') ? el : document.querySelector('header.hub-header');
  if (!h) return;
  const lang = ['ru', 'en'].includes(document.documentElement.lang) ? document.documentElement.lang : 'az';
  const KX = NAV[0][0];
  const here = NAV.flatMap((s) => s[4] ? s[4].map((c) => c[0]) : [s[0]])
    .filter((u) => u.startsWith('/') && location.pathname.startsWith(u)).sort((a, b) => b.length - a.length)[0];
  const href = (u) => !u.startsWith('/') ? (u + (lang === 'az' ? '' : `/${lang}`)) : (u + (lang === 'az' ? '' : `?lang=${lang}`));
  const names = (s) => `<span data-l="az">${s[1]}</span><span data-l="ru">${s[2]}</span><span data-l="en">${s[3]}</span>`;
  const link = (s) => s[0].startsWith('/')
    ? `<a href="${href(s[0])}" data-keep-lang${s[0] === here ? ' aria-current="page"' : ''}>${names(s)}</a>`
    : `<a href="${href(s[0])}" id="kx">${names(s)}</a>`;
  const CHEVRON = '<svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4"/></svg>';
  const group = (s, i) =>
    `<div class="grp${s[4].some((c) => c[0] === here) ? ' here' : ''}"><button type="button" aria-expanded="false" aria-controls="hub-g${i}">${names(s)}${CHEVRON}</button>` +
    `<div class="menu" id="hub-g${i}">${s[4].map(link).join('')}</div></div>`;
  h.setAttribute('aria-label', 'Azad Bilik');
  h.innerHTML =
    `<a class="brand" href="${href('/')}" data-keep-lang><svg viewBox="0 0 512 512" aria-hidden="true"><g class="star"><rect x="126" y="126" width="260" height="260"/><polygon points="256,72 440,256 256,440 72,256"/></g><polygon class="gem" points="256,196 316,256 256,316 196,256"/></svg><span>Azad Bilik</span></a>` +
    `<nav id="hub-nav" aria-label="Azad Bilik">${NAV.map((s, i) => s[4] ? group(s, i) : link(s)).join('')}</nav>` +
    `<span class="langs" role="group" aria-label="Dil · Язык · Language"><button type="button" data-lang="az">AZ</button><button type="button" data-lang="ru">RU</button><button type="button" data-lang="en">EN</button></span>` +
    `<button type="button" class="menu-btn" aria-expanded="false" aria-controls="hub-nav" aria-label="${MENU[lang]}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h14M3 10h14M3 14h14"/></svg></button>`;
  h.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  // A language switch: the page re-labels itself; the header keeps its own links in that language too
  // (Kitabxana goes to kitabxana.az/<lang>), whether or not the page does
  h.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
    const l = b.dataset.lang;
    h.querySelector('#kx').href = KX + (l === 'az' ? '' : `/${l}`);
    h.querySelector('.menu-btn').setAttribute('aria-label', MENU[l]);
    h.querySelectorAll('[data-keep-lang]').forEach((a) => { const u = new URL(a.getAttribute('href'), location.href); if (l === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', l); a.href = u.pathname + u.search; });
  }));

  // Menus. One group open at a time; Escape, a click elsewhere or leaving with Tab closes it.
  // On a phone the groups lie open inside the one menu, so their buttons do nothing there.
  const phone = matchMedia('(max-width: 62rem)');
  const btn = h.querySelector('.menu-btn');
  const groups = [...h.querySelectorAll('.grp')];
  const shut = (but) => groups.forEach((g) => { if (g !== but) { g.removeAttribute('data-open'); g.firstElementChild.setAttribute('aria-expanded', 'false'); } });
  const menu = (on) => { h.toggleAttribute('data-menu', on); btn.setAttribute('aria-expanded', on); };
  groups.forEach((g) => g.firstElementChild.addEventListener('click', () => {
    if (phone.matches) return;
    shut(g);
    g.firstElementChild.setAttribute('aria-expanded', g.toggleAttribute('data-open'));
  }));
  btn.addEventListener('click', () => menu(!h.hasAttribute('data-menu')));
  document.addEventListener('click', (e) => { if (!e.target.closest?.('header.hub-header .grp')) shut(); if (!h.contains(e.target)) menu(false); });
  h.addEventListener('focusout', (e) => { if (!e.relatedTarget) return; if (!e.relatedTarget.closest?.('.grp[data-open]')) shut(); if (!h.contains(e.relatedTarget)) menu(false); });
  h.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = h.querySelector('.grp[data-open]');
    if (open) { shut(); open.firstElementChild.focus(); } else if (h.hasAttribute('data-menu')) { menu(false); btn.focus(); }
  });
  phone.addEventListener('change', () => { shut(); menu(false); });
})();
