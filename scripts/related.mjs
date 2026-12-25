// Writes each page's links to the pages it belongs with ("See also"), between <!--related--> and
// <!--/related--> in its HTML: in the file, not by a script, so that a crawler follows them too. RELATED
// below is picked by hand; the names and the line under each come from shared/search.json, so run
// scripts/search-index.mjs first after renaming a page. On a page of text the links are a list above the
// footer, under a map or a graph a line at the foot of its panel that opens. Styles: .related in
// shared/core.css; shared/hub.js keeps the links in the reader's language.
//
//   node scripts/related.mjs        after editing RELATED, or adding or renaming a page
import { readFile, writeFile } from 'node:fs/promises';

const here = new URL('../', import.meta.url);
const RELATED = {
  '/atlas/1886/': ['/atlas/adlar/', '/atlas/1897/', '/atlas/xanliqlar/', '/atlas/ehali/', '/atlas/yollar/'],
  '/atlas/adlar/': ['/atlas/1886/', '/atlas/xalqlar/', '/atlas/1897/', '/atlas/xanliqlar/'],
  '/atlas/1897/': ['/atlas/1886/', '/atlas/xalqlar/', '/atlas/icmalar/', '/atlas/ehali/'],
  '/atlas/baki/': ['/atlas/kohne/', '/gezinti/icerisheher/', '/gezinti/gence/', '/atlas/isiqlar/', '/arxiv/'],
  '/atlas/ehali/': ['/atlas/isiqlar/', '/atlas/1897/', '/atlas/icmalar/', '/atlas/rayonlar/'],
  '/atlas/hovze/': ['/atlas/xezer/', '/atlas/yollar/', '/atlas/isiqlar/', '/atlas/rayonlar/', '/gezinti/lahic/'],
  '/atlas/icmalar/': ['/atlas/xalqlar/', '/atlas/1897/', '/atlas/serhedler/hekaye/', '/atlas/ehali/'],
  '/atlas/isiqlar/': ['/atlas/ehali/', '/atlas/baki/', '/atlas/hovze/', '/sebeke/ixrac/'],
  '/atlas/rayonlar/': ['/atlas/serhedler/', '/atlas/serhedler/hekaye/', '/atlas/1886/', '/atlas/ehali/'],
  '/atlas/serhedler/': ['/atlas/serhedler/hekaye/', '/atlas/xanliqlar/', '/atlas/rayonlar/', '/arxiv/'],
  '/atlas/serhedler/hekaye/': ['/atlas/serhedler/', '/atlas/xanliqlar/', '/atlas/rayonlar/', '/atlas/icmalar/'],
  '/atlas/xalqlar/': ['/atlas/1897/', '/atlas/icmalar/', '/atlas/1886/', '/atlas/adlar/', '/xalca/'],
  '/atlas/xanliqlar/': ['/atlas/yollar/', '/atlas/serhedler/hekaye/', '/gezinti/seki/', '/gezinti/naxcivan/', '/atlas/1886/'],
  '/atlas/kohne/': ['/atlas/baki/', '/gezinti/icerisheher/', '/atlas/kulek/', '/arxiv/'],
  '/atlas/kulek/': ['/atlas/xezer/', '/atlas/baki/', '/atlas/hovze/', '/gezinti/icerisheher/'],
  '/atlas/xezer/': ['/atlas/kulek/', '/atlas/hovze/', '/atlas/isiqlar/', '/atlas/baki/'],
  '/atlas/yollar/': ['/atlas/xanliqlar/', '/atlas/hovze/', '/gezinti/seki/', '/xeriteler/iskender/'],
  '/gezinti/gence/': ['/atlas/baki/', '/xeriteler/xosrov-sirin/', '/gezinti/samaxi/', '/gezinti/naxcivan/', '/xalca/'],
  '/gezinti/icerisheher/': ['/atlas/baki/', '/gezinti/samaxi/', '/gezinti/gence/', '/qalereya/tarix/'],
  '/gezinti/lahic/': ['/gezinti/samaxi/', '/gezinti/seki/', '/atlas/yollar/', '/qalereya/tarix/'],
  '/gezinti/naxcivan/': ['/atlas/xanliqlar/', '/gezinti/gence/', '/gezinti/icerisheher/', '/xalca/'],
  '/gezinti/samaxi/': ['/gezinti/lahic/', '/gezinti/icerisheher/', '/xerite/', '/atlas/xanliqlar/'],
  '/gezinti/seki/': ['/atlas/xanliqlar/', '/atlas/yollar/', '/gezinti/lahic/', '/gezinti/naxcivan/'],
  '/xeriteler/iskender/': ['/xeriteler/yeddi-gozel/', '/xeriteler/xosrov-sirin/', '/qalereya/emalatxana/', '/atlas/yollar/'],
  '/xeriteler/xosrov-sirin/': ['/xeriteler/yeddi-gozel/', '/xeriteler/iskender/', '/qalereya/emalatxana/', '/gezinti/gence/'],
  '/xeriteler/yeddi-gozel/': ['/xeriteler/xosrov-sirin/', '/xeriteler/iskender/', '/qalereya/rassamlar/', '/xerite/'],
  '/musiqi/bestekarlar/': ['/musiqi/caz/', '/musiqi/estrada/', '/musiqi/qarabag/', '/musiqi/silsile/'],
  '/musiqi/caz/': ['/musiqi/estrada/', '/musiqi/bestekarlar/', '/musiqi/silsile/', '/musiqi/qarabag/'],
  '/musiqi/estrada/': ['/musiqi/caz/', '/musiqi/bestekarlar/', '/musiqi/qarabag/', '/arxiv/'],
  '/musiqi/qarabag/': ['/musiqi/silsile/', '/musiqi/estrada/', '/musiqi/bestekarlar/', '/xalca/'],
  '/musiqi/silsile/': ['/musiqi/qarabag/', '/musiqi/bestekarlar/', '/musiqi/caz/', '/sebeke/nezire/'],
  '/sebeke/elm/': ['/sebeke/insanlar/', '/sebeke/ixrac/', '/sebeke/qanunlar/'],
  '/sebeke/insanlar/': ['/xerite/', '/sebeke/elm/', '/sebeke/nezire/', '/qalereya/rassamlar/'],
  '/sebeke/ixrac/': ['/sebeke/elm/', '/sebeke/qanunlar/', '/atlas/isiqlar/'],
  '/sebeke/nezire/': ['/sebeke/qalaktika/', '/soz/', '/xerite/', '/musiqi/silsile/'],
  '/sebeke/qalaktika/': ['/sebeke/nezire/', '/soz/', '/xerite/', '/xeriteler/yeddi-gozel/'],
  '/sebeke/qanunlar/': ['/sebeke/ixrac/', '/sebeke/elm/', '/atlas/rayonlar/'],
  '/soz/': ['/soz/zaman/', '/sebeke/qalaktika/', '/sebeke/nezire/', '/xerite/', '/sebeke/insanlar/'],
  '/soz/zaman/': ['/soz/', '/sexsler/zaman/', '/arxiv/metbuat/', '/sebeke/qalaktika/'],
  '/xalca/': ['/qalereya/tarix/', '/atlas/xalqlar/', '/gezinti/naxcivan/', '/musiqi/qarabag/'],
  '/arxiv/': ['/arxiv/metbuat/', '/atlas/baki/', '/atlas/serhedler/', '/qalereya/tarix/'],
  '/arxiv/metbuat/': ['/arxiv/', '/atlas/serhedler/hekaye/', '/soz/'],
  '/herfler/': ['/orfoqrafiya/', '/bagisla/'],
  '/orfoqrafiya/': ['/herfler/', '/bagisla/'],
  '/bagisla/': ['/herfler/', '/orfoqrafiya/'],
};
const H = ['Bununla əlaqəli', 'По теме', 'See also'];

const { pages } = JSON.parse(await readFile(new URL('shared/search.json', here), 'utf8'));
const pageOf = new Map(pages.map((p) => [p.u, p]));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const three = (a) => ['az', 'ru', 'en'].map((l, i) => `<span data-l="${l}">${esc(a[i] || a[0])}</span>`).join('');
// Only the first clause of a page's description; "1886 г" gets back the full stop the index cut it at
const short = (s) => s.split(/;| — /)[0].trim().replace(/(\d\s?гг?)$/, '$1.');

const into = new Map();
for (const [path, links] of Object.entries(RELATED)) {
  const file = new URL(`.${path}index.html`, here);
  const old = await readFile(file, 'utf8');
  const html = old.replace(/[ \t]*<!--related-->[\s\S]*?<!--\/related-->\n/g, '');
  const items = links.map((u) => {
    const p = pageOf.get(u);
    if (!p || u === path) throw new Error(`${path}: ${u} is not in shared/search.json (or is the page itself)`);
    into.set(u, (into.get(u) ?? 0) + 1);
    return `<li><a href="${u}"><b>${three(p.n)}</b><small>${three(p.s.map(short))}</small></a></li>`;
  }).join('\n    ');
  const list = `<nav class="related"><div class="related-h">${three(H)}</div><ul>\n    ${items}\n  </ul></nav>`;
  const fold = `<details class="related"><summary>${three(H)}</summary><ul>\n    ${items}\n  </ul></details>`;
  // Where it goes: the foot of a map's panel; the end of the galaxy's; before the footer; after the text
  const spots = path === '/sebeke/qalaktika/' ? [[/(?=  <\/div>\n<\/aside>)/, fold]]
    : path === '/atlas/serhedler/hekaye/' ? [[/(?<=<\/main>\n)/, list]]
    : [[/(?=^<\/aside>)/m, fold], [/(?=^  <footer)/m, list], [/(?=^<\/main>)/m, list]];
  const [re, block] = spots.find(([r]) => r.test(html)) ?? [];
  if (!re) throw new Error(`${path}: no place for the links`);
  const next = html.replace(re, () => `  <!--related-->${block}<!--/related-->\n`);
  if (next !== old) await writeFile(file, next);
}
const few = [...pageOf.keys()].filter((u) => /^\/[a-z]+\/[a-z0-9]/.test(u) && (into.get(u) ?? 0) < 2);
console.log(`${Object.keys(RELATED).length} pages, ${[...into.values()].reduce((a, b) => a + b, 0)} links${few.length ? `; linked from fewer than two: ${few.join(' ')}` : ''}`);
