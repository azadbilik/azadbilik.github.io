// Şəxslər: the language of a generated page. The texts are all in the HTML (data-l); this sets
// <html lang>, the title and description (window.PAGE), keeps links in the chosen language, and on
// the index filters the list as the reader types.
(() => {
  const root = document.documentElement;
  const P = window.PAGE || { t: {}, d: {} };
  const PH = { az: 'Ad axtar…', ru: 'Поиск по имени…', en: 'Search by name…' };
  function apply(l) {
    root.lang = l;
    if (P.t[l]) document.title = `${P.t[l]} · Azad Bilik`;
    const m = document.querySelector('meta[name="description"]'); if (m && P.d[l]) m.content = P.d[l];
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === l));
    document.querySelectorAll('main [data-keep-lang]').forEach((a) => { const u = new URL(a.getAttribute('href'), location.href); if (l === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', l); a.href = u.pathname + u.search + u.hash; });
    document.querySelectorAll('main [data-kx-path]').forEach((a) => { a.href = a.href.replace(/^https:\/\/kitabxana\.az(\/(ru|en))?\//, `https://kitabxana.az/${l === 'az' ? '' : l + '/'}`); });
    const f = document.getElementById('find'); if (f) f.placeholder = PH[l];
  }
  apply(['ru', 'en'].includes(root.lang) ? root.lang : 'az');
  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
    const l = b.dataset.lang;
    try { localStorage.setItem('lang', l); } catch {}
    const u = new URL(location.href);
    if (l === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', l);
    history.replaceState(null, '', u);
    apply(l);
  }));
  const find = document.getElementById('find');
  if (find) {
    const fold = (s) => s.toLocaleLowerCase('tr').replace(/ə/g, 'e').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const rows = [...document.querySelectorAll('.people li')].map((li) => [li, fold(li.textContent)]);
    find.addEventListener('input', () => { const q = fold(find.value.trim()); for (const [li, t] of rows) li.hidden = !!q && !t.includes(q); });
  }
})();
