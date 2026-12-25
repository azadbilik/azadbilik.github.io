// Builds shared/search.json, the index behind the search on every page of azadbilik.org (shared/hub.js):
// the sections and maps, and the people and places they hold, each pointing at its spot on its page
// (an author on the literary map, a musician on the music page, a district on the population map …).
// Reads this checkout and its siblings ../xerite and ../qalereya.
//
//   node scripts/search-index.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const here = new URL('../', import.meta.url);
const sib = (repo) => new URL(`../${repo}/`, here);
const json = async (base, path) => JSON.parse(await readFile(new URL(path, base), 'utf8'));
const html = (path) => readFile(new URL(path, here), 'utf8');
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const three = (h) => ['az', 'ru', 'en'].map((l) => strip(h.match(new RegExp(`<span data-l="${l}">(.*?)</span>`, 's'))?.[1] ?? ''));

// Pages: the cards of the two indexes (their names in three languages), then the rest by hand.
// d: where the page's data can be downloaded (the open-data repository, else the page's own folder)
const DATA = 'https://github.com/azadbilik/data/tree/main/';
const SITE = 'https://github.com/azadbilik/azadbilik.github.io/tree/main/';
const pages = [];
for (const idx of ['xeriteler/index.html', 'atlas/index.html', 'gezinti/index.html']) {
  for (const m of (await html(idx)).matchAll(/<li class="map">\s*<a href="([^"]+)"[^>]*>.*?<h3>(.*?)<\/h3>\s*<p>(.*?)<\/p>/gs))
    pages.push({ u: m[1], n: three(m[2]), s: three(m[3]).map((x) => x.split(/[:.;]/)[0]) });
}
const add = (u, n, s) => { if (!pages.some((p) => p.u === u)) pages.push({ u, n, s }); };
add('/', ['Azad Bilik', 'Azad Bilik', 'Azad Bilik'], ['Ana səhifə', 'Главная', 'Home']);
add('https://kitabxana.az', ['Kitabxana', 'Библиотека', 'Library'], ['Azərbaycan ədəbiyyatının onlayn kitabxanası', 'Онлайн-библиотека азербайджанской литературы', 'An online library of Azerbaijani literature']);
add('/qalereya/', ['Qalereya', 'Галерея', 'Gallery'], ['Nizami və Füzulinin poemalarına miniatürlər', 'Миниатюры к поэмам Низами и Физули', 'Miniatures for the poems of Nizami and Fuzuli']);
add('/qalereya/tarix/', ['İncəsənət', 'Искусство', 'Art'], ['Azərbaycan incəsənəti, qədimdən bu günədək', 'Искусство Азербайджана с древности до наших дней', 'Azerbaijani art from antiquity to today']);
add('/xeriteler/', ['Ədəbi xəritələr', 'Литературные карты', 'Literary maps'], ['Şairlərin yerləri, poemaların yolları', 'Места поэтов, пути поэм', 'Where poets lived, where poems travel']);
add('/gezinti/', ['Gəzinti', 'Прогулки', 'Walks'], ['Tarixi yerlərdə gəzintilər', 'Прогулки по историческим местам', 'Walks through historic places']);
add('/atlas/', ['Atlas', 'Атлас', 'Atlas'], ['Tarixi Azərbaycan rəqəmlərdə və xəritələrdə', 'Исторический Азербайджан в цифрах и картах', 'Historical Azerbaijan in numbers and maps']);
add('/atlas/serhedler/hekaye/', ['Sərhədlər necə dəyişdi', 'Как менялись границы', 'How the borders moved'], ['Hekayə, 1800–1991', 'История, 1800–1991', 'A story, 1800–1991']);
add('/musiqi/', ['Musiqi', 'Музыка', 'Music'], ['Dövr, janr və məktəb üzrə: muğam, aşıq, klassika, Sovet estradası, caz', 'По эпохам, жанрам и школам: мугам, ашуги, классика, советская эстрада, джаз', 'By period, genre and school: mugham, ashiq, classical, Soviet estrada, jazz']);
add('/sebeke/', ['Şəbəkələr', 'Сети', 'Networks'], ['Kim kimə bağlıdır: şairlər, alimlər, insanlar, məhsullar', 'Кто с кем связан: поэты, учёные, люди, товары', 'Who connects to whom: poets, scientists, people, products']);
add('/xalca/', ['Xalçalar', 'Ковры', 'Carpets'], ['Səkkiz məktəb: Quba, Şirvan, Bakı, Gəncə, Qazax, Qarabağ, Naxçıvan, Təbriz', 'Восемь школ: Губа, Ширван, Баку, Гянджа, Газах, Карабах, Нахчыван, Тебриз', 'Eight schools: Quba, Şirvan, Baku, Gəncə, Qazax, Karabakh, Naxçıvan, Tabriz']);
add('/musiqi/qarabag/', ['Qarabağ xanəndələri', 'Карабахские ханенде', 'The singers of Karabakh'], ['24 səs, ilk qrammofon valından bu günə', '24 голоса, от первой пластинки до наших дней', '24 voices, from the first gramophone record to today']);
add('/musiqi/silsile/', ['Silsilə', 'Школы', 'Lineages'], ['Xanəndələr, tarzənlər, aşıqlar: ustaddan şagirdə', 'Ханенде, таристы, ашуги: от учителя к ученику', 'Khanendes, tar players, ashiqs: from master to student']);
add('/musiqi/bestekarlar/', ['Bəstəkarlar', 'Композиторы', 'Composers'], ['Operalar, baletlər, simfoniyalar: Hacıbəylidən bu günə', 'Оперы, балеты, симфонии: от Гаджибекова до наших дней', 'Operas, ballets, symphonies: from Hajibeyov to today']);
add('/musiqi/caz/', ['Caz', 'Джаз', 'Jazz'], ['Muğamdan cazadək: kim kimlə çalıb', 'От мугама к джазу: кто с кем играл', 'From mugham to jazz: who played with whom']);
add('/musiqi/estrada/', ['Estrada', 'Эстрада', 'Estrada'], ['Sovet dövrünün müğənniləri', 'Певцы советской эпохи', 'Singers of the Soviet era']);
add('/qalereya/rassamlar/', ['Rəssamlar şəbəkəsi', 'Сеть художников', 'Painters’ network'], ['Miniatürləri kim kiminlə, kimin üçün və harada çəkib', 'Кто с кем, для кого и где писал миниатюры', 'Who painted the miniatures with whom, for whom and where']);
add('/arxiv/', ['Arxiv', 'Архив', 'Archive'], ['Plakatlar, xəritələr, əlyazmalar, kitablar', 'Плакаты, карты, рукописи, книги', 'Posters, maps, manuscripts, books']);
add('/qalereya/reng/', ['Miniatürlər rənginə görə', 'Миниатюры по цвету', 'Miniatures by colour'], ['780 miniatür rənglərinin oxşarlığına görə bir lövhədə', '780 миниатюр на одной стене по сходству цвета', '780 miniatures on one wall, by the likeness of their colours']);
add('/qalereya/ketan/', ['Bütün miniatürlər bir kətanda', 'Все миниатюры на одном полотне', 'All the miniatures on one canvas'], ['780 miniatür illərə, rəngə və poemalara görə; istənilən şəklə qədər yaxınlaşdırılır', '780 миниатюр по годам, цвету и поэмам; можно приблизить любую', '780 miniatures by year, colour or poem, zoomable down to one picture']);
add('/qalereya/yaxindan/mekteb/', ['Leyli və Məcnun məktəbdə: yaxından', 'Лейли и Меджнун в школе: вблизи', 'Layla and Majnun at school: up close'], ['Bir miniatür addım-addım: Herat, 1524–1525', 'Одна миниатюра шаг за шагом: Герат, 1524–1525', 'One miniature step by step: Herat, 1524–25']);
add('/arxiv/metbuat/', ['Mətbuat zaman xəttində', 'Печать на ленте времени', 'The press on a timeline'], ['Qəzet və jurnallar il-il, dil və əlifba üzrə', 'Газеты и журналы по годам, по языку и алфавиту', 'Newspapers and journals year by year, by language and script']);
add('/sexsler/', ['Şəxslər', 'Персоналии', 'People'], ['Bir şəxs haqqında saytda olan hər şey bir səhifədə', 'Всё, что есть на сайте об одном человеке', 'Everything the site holds about one person']);
add('/sexsler/zaman/', ['Kim kimin müasiri idi', 'Кто чей современник', 'Who lived when'], ['Şairlərin, yazıçıların, musiqiçilərin ömürləri zaman xəttində', 'Жизни поэтов, писателей и музыкантов на ленте времени', 'The lifetimes of poets, writers and musicians on a timeline']);
add('/axin/', ['Axın', 'Лента', 'Stream'], ['Günün kartları: şeir, səs, miniatür, arxiv', 'Карточки дня: стихи, записи, миниатюры, архив', 'Today’s cards: verse, sound, miniatures, archive']);
add('/yenilikler/', ['Yeniliklər', 'Что нового', 'What’s new'], ['Yeni səhifələr və arxiv sənədləri, gün-gün', 'Новые страницы и материалы архива, день за днём', 'New pages and archive items, day by day']);
add('/soz/zaman/', ['Söz əsrlər boyu', 'Слово сквозь века', 'A word through the centuries'], ['Bir söz ədəbiyyatda nə vaxt çox işlənib', 'Когда слово было в ходу в литературе', 'When literature used a word most']);
add('/soz/', ['Söz ehtiyatı', 'Словарь поэтов', 'Poets’ vocabulary'], ['Şair neçə söz işlədir?', 'Сколько слов у поэта?', 'How many words does a poet use?']);
add('/sebeke/elm/', ['Elm şəbəkəsi', 'Сеть науки', 'Science network'], ['Azərbaycan elmi kimlərlə birgə yazır?', 'С кем в соавторстве пишет наука Азербайджана?', 'Who Azerbaijani science writes with']);
add('/sebeke/ixrac/', ['İxrac məhsul fəzası', 'Пространство экспорта', 'Export product space'], ['Azərbaycan nə satır, nəyi satmağa yaxındır?', 'Что Азербайджан продаёт и что мог бы', 'What Azerbaijan sells, and what it is close to selling']);
add('/sebeke/qanunlar/', ['Hüquqi aktlar şəbəkəsi', 'Сеть правовых актов', 'Network of legal acts'], ['Hansı akt hansını dəyişir, icra edir, ləğv edir', 'Какой акт какой изменяет, исполняет, отменяет', 'Which act amends, implements or repeals which']);
add('/bagisla/', ['Mətn bağışla', 'Подарите текст', 'Donate your writing'], ['Öz yazdığınızı açıq Azərbaycan dili korpusuna verin', 'Отдайте свой текст в открытый корпус азербайджанского языка', 'Give your own writing to an open corpus of Azerbaijani']);
add('/herfler/', ['Hərfləri qaytar', 'Вернуть буквы', 'Put the letters back'], ['ə ı ö ü ş ç ğ hərfləri olmadan yazılmış mətnə hərfləri qaytarır', 'Возвращает буквы ə ı ö ü ş ç ğ в текст, набранный без них', 'Puts ə ı ö ü ş ç ğ back into text typed without them']);
add('/orfoqrafiya/', ['Orfoqrafiya lüğəti', 'Орфографический словарь', 'Spelling dictionary'], ['LibreOffice, Firefox, Thunderbird və Linux üçün Azərbaycan dilinin orfoqrafiya lüğəti', 'Словарь проверки орфографии азербайджанского языка для LibreOffice, Firefox, Thunderbird и Linux', 'An Azerbaijani spell-checking dictionary for LibreOffice, Firefox, Thunderbird and Linux']);
add('/haqqinda/', ['Layihə haqqında', 'О проекте', 'About'], ['Azad Bilik nədir, kimlərə təşəkkür edirik', 'Что такое Azad Bilik и кого мы благодарим', 'What Azad Bilik is, and whom we thank']);
add('https://github.com/azadbilik/data', ['Açıq məlumat', 'Открытые данные', 'Open data'], ['CSV, CC0, Zenodo-da DOI ilə', 'CSV, CC0, DOI на Zenodo', 'CSV, CC0, with a DOI on Zenodo']);
const dataOf = {
  '/atlas/ehali/': DATA + 'atlas/population', '/atlas/icmalar/': DATA + 'atlas/communities', '/atlas/xalqlar/': DATA + 'atlas/peoples',
  '/atlas/1897/': DATA + 'atlas/languages-1897', '/atlas/rayonlar/': DATA + 'atlas/soviet-raions',
  '/xerite/': DATA + 'culture/kitabxana', '/qalereya/': DATA + 'culture/qalereya', '/qalereya/emalatxana/': DATA + 'culture/qalereya',
};
for (const p of pages) {
  if (dataOf[p.u]) p.d = dataOf[p.u];
  else if (p.u.startsWith('/atlas/') || p.u.startsWith('/sebeke/') || p.u.startsWith('/xeriteler/') || p.u.startsWith('/gezinti/') || p.u === '/musiqi/' || p.u === '/soz/') {
    // the page's data folder where it has one, else the page's own folder (its route or story file lives there)
    const dir = p.u.slice(1);
    p.d = SITE + (existsSync(new URL(dir + 'data', here)) ? dir + 'data' : dir);
  }
}

const items = [];
// Someone with a page of their own (/sexsler/, built by sexsler/scripts/build.mjs) is listed once, and leads there
const PEOPLE = existsSync(new URL('sexsler/data/people.json', here)) ? await json(here, 'sexsler/data/people.json') : [];
const personOf = new Map(PEOPLE.flatMap((p) => [[p.slug, p.id], [p.qid, p.id]]).filter(([k]) => k));
const met = new Set();
const push = (k, n, s, u, who) => {
  const id = personOf.get(who);
  if (id) { if (met.has(id)) return; met.add(id); u = `/sexsler/${id}/`; }
  items.push({ k, n, s, u });
};
const years = (a, b) => (a || b ? `${a ?? '?'}–${b ?? ''}` : '');

// Authors on the literary map
for (const a of await json(sib('xerite'), 'data/authors.json'))
  push('author', [a.az, a.ru, a.en], [a.birth?.az, a.birth?.ru, a.birth?.en].map((pl) => [years(a.born, a.died), pl].filter(Boolean).join(' · ')), `/xerite/?author=${a.slug}`, a.slug);
// Musicians: those with a page in the player link there; the others of the music list (khanendes, tar players, ashiqs without a
// recording) link to their Wikipedia article, since the old map page is gone
const CAT = await json(here, 'musiqi/data/catalog.json'), playable = new Map(CAT.artists.map((a) => [a.q, a]));
const listed = new Set();
for (const m of await json(here, 'musiqi/data/musicians.json')) {
  const u = playable.has(m.qid) ? `/musiqi/#/a/${m.qid}` : m.wiki; if (!u) continue; listed.add(m.qid);
  push('musician', [m.az, m.ru ?? m.az, m.en ?? m.az], [m.place?.az, m.place?.ru, m.place?.en].map((pl) => [years(m.born, m.died), pl].filter(Boolean).join(' · ')), u, m.qid);
}
// …and the player's composers, jazz and estrada musicians, who are not on that list
for (const a of CAT.artists) if (!listed.has(a.q)) push('musician', [a.az, a.ru || a.az, a.en || a.az], [years(a.b, a.d), years(a.b, a.d), years(a.b, a.d)], `/musiqi/#/a/${a.q}`, a.q);
// Poets of the answer-poem network (who also have a page there)
for (const p of (await json(here, 'sebeke/nezire/data/nezire.json')).poets)
  push('poet', [p.az, p.ru, p.en], [years(p.born, p.died)] .concat([years(p.born, p.died), years(p.born, p.died)]), `/sebeke/nezire/?poet=${p.slug}`, p.slug);
// The archive's items (posters, maps, manuscripts, books)
for (const it of (await json(here, 'arxiv/data/items.json')).items)
  push('doc', [it.az, it.ru, it.en], [it.date, it.date, it.date].map((d) => (typeof d === 'object' ? d?.az : d) ?? ''), `/arxiv/?i=${it.id}`);
// Districts and shahrestans on the population map
for (const f of (await json(here, 'atlas/ehali/data/units.geojson')).features) {
  const u = f.properties;
  push('place', [u.az, u.ru, u.en], u.country === 'az' ? ['Azərbaycan Respublikası', 'Азербайджанская Республика', 'Republic of Azerbaijan'] : ['İran Azərbaycanı', 'Иранский Азербайджан', 'Iranian Azerbaijan'], `/atlas/ehali/?u=${encodeURIComponent(u.key)}`);
}
// Rivers and khanates
for (const f of (await json(here, 'atlas/hovze/data/rivers.geojson')).features) {
  const r = f.properties;
  push('river', [r.az, r.ru, r.en], [`${r.length} km`, `${r.length} км`, `${r.length} km`], `/atlas/hovze/?r=${r.id}`);
}
const kh = await json(here, 'atlas/xanliqlar/data/khanates.json');
for (const k of kh.khanates) push('khanate', k.names, k.annexed ? [`${k.annexed}-cü ildə Rusiyaya keçib`, `к России в ${k.annexed}`, `to Russia in ${k.annexed}`] : ['', '', ''], `/atlas/xanliqlar/?k=${k.id}`);
// Scenes of the gallery's poems
for (const p of (await json(sib('qalereya'), 'data/gallery.json')).poems)
  for (const s of p.scenes ?? []) push('scene', [s.az, s.ru ?? s.az, s.en ?? s.az], [p.az, p.ru, p.en], `/qalereya/?p=${p.slug}#s-${s.id}`);

const out = { built: new Date().toISOString().slice(0, 10), pages, items };
await writeFile(new URL('shared/search.json', here), JSON.stringify(out));
const by = {}; for (const i of items) by[i.k] = (by[i.k] ?? 0) + 1;
console.log(pages.length, 'pages', by, (JSON.stringify(out).length / 1024).toFixed(0) + ' KB');
