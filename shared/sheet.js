// The map pages' panel as a bottom sheet on a phone, loaded by shared/hub.js on any page that has a
// .panel. The panel keeps its place and its markup; this adds a grab handle and three heights:
// peek (the heading only, the map has the screen), half (as before, 55% of the screen) and full.
// Drag the handle or the heading, or tap the handle (peek ⇄ half, full → half). The map's own
// buttons ride on the panel's top edge (--ab-h). If the reader taps the map while the panel is
// at peek and the panel's content changes, it rises to half, so what they picked is in view.
// Without this script the panel is as story-map.css leaves it: half, fixed.
(() => {
  const root = document.documentElement;
  const mq = matchMedia('(max-width: 48rem)');
  const LABEL = { az: 'Paneli böyüt və ya kiçilt', ru: 'Развернуть или свернуть панель', en: 'Expand or collapse the panel' };
  const HALF = '55svh', FULL = 'calc(100svh - 2.5rem)';
  let panel, head, grab, stop = 'half', mapTap = 0;

  const css = document.createElement('style');
  css.textContent = `
  .ab-grab { display: none; }
  @media (max-width: 48rem) {
    html.ab-sheet .panel { max-height: var(--ab-max, ${HALF}); transition: max-height .28s cubic-bezier(.2, .8, .2, 1); }
    html.ab-sheet.ab-drag .panel { transition: none; }
    html.ab-sheet .ab-grab { display: block; flex: none; position: relative; width: 100%; height: 1.5rem; margin: 0 0 -.6rem; padding: 0; border: 0; background: none; cursor: grab; touch-action: none; }
    html.ab-sheet .ab-grab::before { content: ''; position: absolute; left: 50%; top: .5rem; width: 2.25rem; height: .25rem; margin-left: -1.125rem; border-radius: 2px; background: var(--muted, #888); opacity: .45; }
    html.ab-sheet .panel > .head { touch-action: none; }
    html.ab-sheet .maplibregl-ctrl-bottom-right, html.ab-sheet .maplibregl-ctrl-bottom-left { bottom: var(--ab-h, ${HALF}); }
  }
  @media (prefers-reduced-motion: reduce) { html.ab-sheet .panel { transition: none; } }`;

  const vh = () => window.visualViewport?.height ?? innerHeight;
  const peekPx = () => Math.round(head ? head.offsetTop + head.offsetHeight : 88);
  const px = (s) => s === 'peek' ? peekPx() : s === 'half' ? vh() * .55 : vh() - 40;
  const set = (s) => {
    stop = s;
    root.style.setProperty('--ab-max', s === 'peek' ? `${peekPx()}px` : s === 'half' ? HALF : FULL);
    root.dataset.sheet = s;
  };

  function init() {
    panel = [...document.querySelectorAll('.panel')].find((p) => getComputedStyle(p).position === 'fixed');
    if (!panel || panel.querySelector('.ab-grab')) return;
    head = panel.querySelector(':scope > .head');
    document.head.appendChild(css);
    grab = document.createElement('button');
    grab.type = 'button';
    grab.className = 'ab-grab';
    const label = () => grab.setAttribute('aria-label', LABEL[root.lang] ?? LABEL.az);
    label();
    new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['lang'] });
    panel.prepend(grab);
    root.classList.add('ab-sheet');
    set('half');

    // The map's buttons sit on the panel's top edge, but never above the half height
    const ride = () => root.style.setProperty('--ab-h', `${Math.min(panel.offsetHeight, vh() * .55)}px`);
    new ResizeObserver(ride).observe(panel);
    ride();

    let start = null, moved = false;
    const down = (e) => {
      if (!mq.matches || (e.pointerType === 'mouse' && e.button !== 0)) return;
      if (e.target !== grab && e.target.closest('a, button, input, select, textarea, label, summary')) return;
      start = { y: e.clientY, h: panel.offsetHeight, id: e.pointerId, el: e.currentTarget };
      moved = false;
    };
    const move = (e) => {
      if (!start || e.pointerId !== start.id) return;
      const dy = e.clientY - start.y;
      if (!moved && Math.abs(dy) < 6) return;
      if (!moved) { moved = true; root.classList.add('ab-drag'); try { start.el.setPointerCapture(start.id); } catch {} }
      root.style.setProperty('--ab-max', `${Math.max(peekPx(), Math.min(vh() - 40, start.h - dy))}px`);
    };
    const up = (e) => {
      if (!start || e.pointerId !== start.id) return;
      const dy = e.clientY - start.y, s = start;
      start = null;
      if (!moved) return;
      root.classList.remove('ab-drag');
      const h = Math.max(peekPx(), Math.min(vh() - 40, s.h - dy));
      const stops = ['peek', 'half', 'full'];
      const next = dy < -40 ? stops.find((x) => px(x) >= h - 1) ?? 'full'
        : dy > 40 ? [...stops].reverse().find((x) => px(x) <= h + 1) ?? 'peek'
        : stops.reduce((a, b) => Math.abs(px(b) - h) < Math.abs(px(a) - h) ? b : a);
      set(next);
    };
    for (const el of [grab, head].filter(Boolean)) {
      el.addEventListener('pointerdown', down);
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    }
    // A tap on the handle (or Enter on it); a drag that ends on it is not a tap
    grab.addEventListener('click', () => { if (moved) { moved = false; return; } set(stop === 'half' ? 'peek' : 'half'); });

    // Picked something on the map while the panel was down: bring it up
    document.addEventListener('pointerup', (e) => { if (e.target.closest?.('.maplibregl-map, #map')) mapTap = performance.now(); }, true);
    new MutationObserver(() => { if (mq.matches && stop === 'peek' && performance.now() - mapTap < 900) { mapTap = 0; set('half'); } })
      .observe(panel, { childList: true, subtree: true, characterData: true });
    // The heading can change height (language, a longer title): keep peek exact
    if (head) new ResizeObserver(() => { if (stop === 'peek') set('peek'); }).observe(head);
  }

  const go = () => { if (mq.matches) init(); };
  mq.addEventListener('change', go);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
