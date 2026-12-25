(() => {
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const LANGS = ['az', 'ru', 'en'];
const qs = new URLSearchParams(location.search);
let lang = (() => {
  const q = qs.get('lang'); if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem('lang'); if (LANGS.includes(s)) return s; } catch {}
  return 'az';
})();
const NF = { az: 'ru-RU', ru: 'ru-RU', en: 'en-GB' };
const nf = (v) => new Intl.NumberFormat(NF[lang]).format(v);
const dark = () => (window.abTheme ? abTheme.dark() : matchMedia('(prefers-color-scheme: dark)').matches);
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const hex = (h) => { const m = /#([0-9a-f]{6})/i.exec(h); const n = parseInt(m ? m[1] : '888888', 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const fmtDate = (d) => `${String(d % 100).padStart(2, '0')}.${String(Math.floor(d / 100) % 100).padStart(2, '0')}.${Math.floor(d / 10000)}`;
const link = (id) => `https://e-qanun.az/framework/${id}`;

// ---- text
const T = {
az: {
  title: 'Hüquqi aktlar şəbəkəsi', sub: 'Azərbaycanın hüquqi aktları: hansı akt hansını dəyişdirib, icra edir, ləğv edib',
  lede: (a, n, e) => `Ədliyyə Nazirliyinin reyestrində ${nf(a)} akt var. Bunlardan ${nf(n)} akt reyestrin özünün “Əlaqəli sənədlər” bölməsi ilə ${nf(e)} əlaqə ilə bağlıdır: dəyişiklik, icra, tətbiq, ləğv.`,
  netK: 'Şəbəkə', netH: 'Aktlar və aralarındakı əlaqələr',
  netP: 'Hər nöqtə bir aktdır, rəngi növünü, ölçüsü neçə dəfə dəyişdirildiyini göstərir. Xətt rəngi əlaqənin növünü göstərir. İlkin görünüşdə normativ nüvə var: Konstitusiya, məcəllələr, qanunlar, fərmanlar və Nazirlər Kabinetinin qərarları. Nöqtəyə toxunun, akt kartı açılsın.',
  smallL: 'Kiçik qrupları göstər', smallN: (n) => `Kiçik qruplar · ${n}`,
  scopeL: 'Əhatə', scopes: ['Normativ nüvə', 'Bütün aktlar'], statL: 'Status', stats: ['Hamısı', 'Qüvvədə olan', 'Ləğv olunmuş'],
  catsL: 'Aktın növü', kindsL: 'Əlaqənin növü', fromL: 'İldən', toL: 'ilədək', netL: 'Hüquqi aktların şəbəkəsi',
  cats: { const: 'Konstitusiya', code: 'Məcəllələr', law: 'Qanunlar', decree: 'Prezident fərmanları', order: 'Sərəncamlar', cabinet: 'Nazirlər Kabineti qərarları', court: 'Milli Məclis və məhkəmə qərarları', agency: 'Nazirlik və digər orqanlar' },
  kinds: ['dəyişdirir', 'icra edir', 'tətbiq edir / təsdiq edir', 'ləğv edir'],
  kindsFrom: ['dəyişdirir', 'icra edir', 'tətbiq / təsdiq edir', 'ləğv edir'],
  stNodes: 'akt', stLinks: 'əlaqə', stAmend: 'dəyişiklik', stYears: 'illər',
  gload: 'Şəbəkə yüklənir…', gsearch: 'Akt axtar…', gfit: 'Hamısını göstər', gpause: 'Dayandır', gresume: 'Davam et', gnone: 'Bu süzgəclə heç bir əlaqə yoxdur.',
  netHint: 'Status süzgəci seçilmiş statuslu aktları və onlarla bağlı digər aktları (solğun) göstərir. Xəttin istiqaməti: hərəkət edən aktdan hədəfə. Nöqtələrin yeri qüvvə modeli ilə hesablanır, mənası yalnız yaxınlıqdadır: çox əlaqəli aktlar mərkəzə yığılır.',
  tip: (n) => `${n} dəyişiklik`,
  findK: 'Axtarış', findH: 'Aktı tapın', findP: 'Başlığa və ya nömrəyə görə axtarın (reyestrdə əlaqəsi olan aktlar).', findPh: 'Məs.: Vergi Məcəlləsi',
  qWait: 'Başlıqlar yüklənir…', qNone: 'Heç nə tapılmadı.', qTop: 'Ən çox dəyişdirilən aktlar:', qFound: (n, s) => `${nf(n)} nəticə${n > s ? `, ilk ${s} göstərilir` : ''}.`,
  amended: 'Dəyişdirilib', times: (n) => `${nf(n)} dəfə`, never: 'dəyişdirilməyib', nr: 'Nömrə', dt: 'Qəbul tarixi', ty: 'Növ', stt: 'Status', inForce: 'Qüvvədədir', repealed: 'Ləğv olunub',
  amByYear: 'Dəyişikliklər illər üzrə', lastAm: 'Sonuncu dəyişiklik', open: 'e-qanun.az-da aç', close: 'Bağla', showAll: (n) => `Hamısını göstər (${nf(n)})`,
  rel: { amendedBy: 'Bunlar tərəfindən dəyişdirilib', amends: 'Bunları dəyişdirir', implements: 'Bunları icra edir', implementedBy: 'Bunlarla icra olunur', applies: 'Bunları tətbiq / təsdiq edir', appliedBy: 'Bunlarla tətbiq / təsdiq edilib', repeals: 'Bunları ləğv edir', repealedBy: 'Bunlarla ləğv edilib' },
  rankK: 'Reytinqlər', rankH: 'Ən çox dəyişdirilən və icra edilən aktlar', rankP: 'Bütün reyestr üzrə, süzgəclərdən asılı olmayaraq. Say: aktı dəyişdirən müxtəlif aktların sayı. Məcəllənin “təsdiq edilməsi haqqında” qanunu və köhnə redaksiyalar ayrıca akt kimi sayılır.',
  tabs: ['Ən çox dəyişdirilən', 'Bir ildə ən çox dəyişdirilən', 'Ən çox icra edilən qanunlar'], inYear: (y) => `${y}-ci il`,
  yearK: 'İllər', yearH: 'İllər üzrə yeni aktlar və dəyişikliklər', yearP: 'Qəbul ilinə görə, 1990-dan. Soldakı qrafik reyestrin bütün aktlarını sayır. Sağdakı qrafik yalnız əlaqələri məlum olan dəyişiklikləri sayır və dəyişdirilən aktın növünə görə bölünür.',
  capNew: 'Yeni aktlar', capAm: 'Dəyişikliklər (dəyişdirilən aktın növünə görə)',
  methodH: 'Metod və məhdudiyyətlər',
  method: (s) => `<ul>
<li>Mənbə: Azərbaycan Respublikası Ədliyyə Nazirliyi, Hüquqi Aktların Dövlət Reyestri (<a href="https://e-qanun.az/">e-qanun.az</a>), 25 dekabr 2026-da götürülüb. Hər akta səhifədən e-qanun.az-dakı rəsmi mətninə keçid verilir; mətnlər burada saxlanmır, başlıqlar rəsmi şəkildə, Azərbaycan dilində verilir.</li>
<li>Əlaqələr reyestrin “Əlaqəli sənədlər” bölməsindəndir: “Dəyişdirilib”, “İcra edilib”, “Tətbiq edilib”, “Təsdiq edilib”, “Ləğv edilib” və əks tərəfdəki oxşar qeydlər. İki tərəfdəki qeydlər birləşdirilib və təkrarlar silinib. Ədliyyə Nazirliyi bunu rəsmi hüquqi qiymətləndirmə kimi təqdim etmir; bu, saytın göstərdiyi əlaqələrin təsviridir.</li>
<li>Əhatə: ${nf(s.relCrawled)} aktın əlaqə siyahısı oxunub (${nf(s.relCrawledWithLinks)}-də ən azı bir əlaqə var). Hələ oxunmamış aktların əlaqələri yalnız digər tərəfdən görünə bilər, ona görə say və xronologiya yaxınlaşmadır; bu xüsusilə sərəncamlara aiddir.</li>
<li>Dəyişiklik sayı: aktı dəyişdirən müxtəlif aktların sayı. Bir akt eyni aktı bir dəfə sayılır, maddə sayı yox.</li>
<li>Dəyişikliyin ili dəyişdirən aktın qəbul ilidir, qüvvəyə minmə ili yox. Status reyestrin statusudur (“Qüvvədədir” / “Ləğv olunmuşdur”).</li>
<li>Yerləşmə qüvvə modeli ilə hesablanır: məsafənin hüquqi mənası yoxdur.</li>
<li>Reyestrdə “dəyişdirilib” əlaqələri 2008-dən başlayır: bundan əvvəlki dəyişikliklər əlaqə kimi göstərilmir, ona görə qrafiklərdə və reytinqlərdə 2008-dən əvvəl dəyişiklik yoxdur. Bu, dəyişikliyin olmaması demək deyil.</li>
<li>e-qanun.az-da robots.txt və yayımlanmış istifadə şərtləri yoxdur. Məlumat saytın ictimai API-sindən (api.e-qanun.az) oxunub; səhifə hər aktı mənbəyinə yönləndirir.</li>
<li>Bu səhifə hüquqi məsləhət deyil və rəsmi reyestri əvəz etmir; qüvvədə olan redaksiya üçün e-qanun.az-a baxın.</li></ul>`,
  foot: (b) => `Mənbə: Azərbaycan Respublikası Ədliyyə Nazirliyi, <a href="https://e-qanun.az/">Hüquqi Aktların Dövlət Reyestri (e-qanun.az)</a>, 2026-12-25-da götürülüb, ${b} tarixində işlənib; şəbəkə: <a href="https://www.sigmajs.org">sigma.js</a>, <a href="https://graphology.github.io">graphology</a> (MIT). Aktların başlıqları rəsmidir. Hub kodu və yığma skripti açıqdır.`,
},
ru: {
  title: 'Сеть правовых актов', sub: 'Правовые акты Азербайджана: какой акт изменяет, исполняет или отменяет какой',
  lede: (a, n, e) => `В реестре Министерства юстиции ${nf(a)} актов. Из них ${nf(n)} связаны ${nf(e)} связями по разделу самого реестра «Связанные документы»: изменение, исполнение, применение, отмена.`,
  netK: 'Сеть', netH: 'Акты и связи между ними',
  netP: 'Каждая точка — акт: цвет показывает вид, размер — сколько раз его изменяли. Цвет линии — вид связи. Сначала показано нормативное ядро: Конституция, кодексы, законы, указы и постановления Кабинета министров. Нажмите на точку, чтобы открыть карточку акта.',
  smallL: 'Показать малые группы', smallN: (n) => `Малые группы · ${n}`,
  scopeL: 'Охват', scopes: ['Нормативное ядро', 'Все акты'], statL: 'Статус', stats: ['Все', 'Действующие', 'Отменённые'],
  catsL: 'Вид акта', kindsL: 'Вид связи', fromL: 'С года', toL: 'по год', netL: 'Сеть правовых актов',
  cats: { const: 'Конституция', code: 'Кодексы', law: 'Законы', decree: 'Указы Президента', order: 'Распоряжения', cabinet: 'Постановления Кабинета министров', court: 'Решения парламента и судов', agency: 'Министерства и другие органы' },
  kinds: ['изменяет', 'исполняет', 'вводит в действие / утверждает', 'отменяет'],
  kindsFrom: ['изменяет', 'исполняет', 'вводит / утверждает', 'отменяет'],
  stNodes: 'актов', stLinks: 'связей', stAmend: 'изменений', stYears: 'годы',
  gload: 'Загрузка сети…', gsearch: 'Найти акт…', gfit: 'Показать всё', gpause: 'Остановить', gresume: 'Продолжить', gnone: 'С этим фильтром связей нет.',
  netHint: 'Фильтр статуса показывает акты с выбранным статусом и связанные с ними (блеклые). Направление связи: от действующего акта к тому, на который он действует. Положение точек рассчитано силовой моделью и значимо только как близость: акты с многими связями собираются в центре.',
  tip: (n) => `изменений: ${n}`,
  findK: 'Поиск', findH: 'Найти акт', findP: 'Ищите по названию или номеру (акты, имеющие связи в реестре).', findPh: 'Напр.: Налоговый кодекс',
  qWait: 'Названия загружаются…', qNone: 'Ничего не найдено.', qTop: 'Чаще всего изменяемые акты:', qFound: (n, s) => `Найдено: ${nf(n)}${n > s ? `, показаны первые ${s}` : ''}.`,
  amended: 'Изменён', times: (n) => `${nf(n)} раз`, never: 'не изменялся', nr: 'Номер', dt: 'Дата принятия', ty: 'Вид', stt: 'Статус', inForce: 'Действует', repealed: 'Утратил силу',
  amByYear: 'Изменения по годам', lastAm: 'Последнее изменение', open: 'Открыть на e-qanun.az', close: 'Закрыть', showAll: (n) => `Показать все (${nf(n)})`,
  rel: { amendedBy: 'Изменён актами', amends: 'Изменяет', implements: 'Исполняет', implementedBy: 'Исполняется актами', applies: 'Вводит в действие / утверждает', appliedBy: 'Введён в действие / утверждён актами', repeals: 'Отменяет', repealedBy: 'Отменён актами' },
  rankK: 'Рейтинги', rankH: 'Чаще всего изменяемые и исполняемые акты', rankP: 'По всему реестру, независимо от фильтров. Число — количество разных актов, изменивших данный. Закон «об утверждении» кодекса и прежние редакции считаются отдельными актами.',
  tabs: ['Чаще всего изменяемые', 'Больше всего изменений за год', 'Чаще всего исполняемые законы'], inYear: (y) => `${y} г.`,
  yearK: 'Годы', yearH: 'Новые акты и изменения по годам', yearP: 'По году принятия, с 1990 года. Левый график считает все акты реестра. Правый — только изменения с известными связями, по виду изменяемого акта.',
  capNew: 'Новые акты', capAm: 'Изменения (по виду изменяемого акта)',
  methodH: 'Метод и ограничения',
  method: (s) => `<ul>
<li>Источник: Министерство юстиции Азербайджанской Республики, Государственный реестр правовых актов (<a href="https://e-qanun.az/">e-qanun.az</a>), выгрузка 25 декабря 2026 года. Каждый акт ведёт на официальный текст на e-qanun.az; тексты здесь не хранятся, названия даны официальные, на азербайджанском.</li>
<li>Связи взяты из раздела «Связанные документы» реестра: «Изменён», «Исполнен», «Применён», «Утверждён», «Отменён» и обратные записи на другой стороне. Записи с обеих сторон объединены, повторы убраны. Министерство юстиции не выдаёт это за официальную правовую оценку; это описание связей, показанных на сайте.</li>
<li>Охват: прочитаны списки связей ${nf(s.relCrawled)} актов (у ${nf(s.relCrawledWithLinks)} есть хотя бы одна связь). Связи ещё не прочитанных актов могут быть видны только с другой стороны, поэтому счёт и хронология приблизительны; особенно это касается распоряжений.</li>
<li>Число изменений: количество разных актов, изменивших данный. Один акт считается один раз, статьи не считаются.</li>
<li>Год изменения — год принятия изменяющего акта, не вступления в силу. Статус — статус реестра («Qüvvədədir» / «Ləğv olunmuşdur»).</li>
<li>Положение точек задаёт силовая модель: расстояние юридического смысла не имеет.</li>
<li>Связи «изменён» в реестре начинаются с 2008 года: более ранние изменения связями не показаны, поэтому до 2008 года на графиках и в рейтингах изменений нет. Это не значит, что изменений не было.</li>
<li>У e-qanun.az нет robots.txt и опубликованных условий использования. Данные прочитаны из публичного API сайта (api.e-qanun.az); каждый акт ведёт к источнику.</li>
<li>Страница не является юридической консультацией и не заменяет официальный реестр; действующую редакцию смотрите на e-qanun.az.</li></ul>`,
  foot: (b) => `Источник: Министерство юстиции Азербайджанской Республики, <a href="https://e-qanun.az/">Государственный реестр правовых актов (e-qanun.az)</a>, выгрузка 2026-12-25, обработка ${b}; сеть: <a href="https://www.sigmajs.org">sigma.js</a>, <a href="https://graphology.github.io">graphology</a> (MIT). Названия актов официальные. Код хаба и скрипт сборки открыты.`,
},
en: {
  title: 'Network of legal acts', sub: "Azerbaijan's legal acts: which act amends, implements or repeals which",
  lede: (a, n, e) => `The Ministry of Justice register holds ${nf(a)} acts. ${nf(n)} of them are joined by ${nf(e)} ties from the register's own “Related documents” section: amendment, implementation, application, repeal.`,
  netK: 'Network', netH: 'Acts and the ties between them',
  netP: "Each dot is an act: colour shows its type, size how often it was amended. Line colour shows the kind of tie. The first view is the normative core: the Constitution, codes, laws, presidential decrees and Cabinet of Ministers decisions. Tap a dot to open the act's card.",
  smallL: 'Show small groups', smallN: (n) => `Small groups · ${n}`,
  scopeL: 'Scope', scopes: ['Normative core', 'All acts'], statL: 'Status', stats: ['All', 'In force', 'Repealed'],
  catsL: 'Type of act', kindsL: 'Kind of tie', fromL: 'From', toL: 'to', netL: 'Network of legal acts',
  cats: { const: 'Constitution', code: 'Codes', law: 'Laws', decree: 'Presidential decrees', order: 'Orders', cabinet: 'Cabinet of Ministers decisions', court: 'Parliament and court decisions', agency: 'Ministries and other bodies' },
  kinds: ['amends', 'implements', 'puts into effect / approves', 'repeals'],
  kindsFrom: ['amends', 'implements', 'puts into effect / approves', 'repeals'],
  stNodes: 'acts', stLinks: 'ties', stAmend: 'amendments', stYears: 'years',
  gload: 'Loading the network…', gsearch: 'Find an act…', gfit: 'Show all', gpause: 'Pause', gresume: 'Resume', gnone: 'No ties with this filter.',
  netHint: 'The status filter shows acts with the chosen status and the acts tied to them (faded). A tie points from the acting act to the act it acts on. Position comes from a force layout and means closeness only: acts with many ties gather in the middle.',
  tip: (n) => `${n} amendments`,
  findK: 'Search', findH: 'Find an act', findP: 'Search by title or number (acts that have ties in the register).', findPh: 'E.g. Tax Code',
  qWait: 'Loading titles…', qNone: 'Nothing found.', qTop: 'Most amended acts:', qFound: (n, s) => `${nf(n)} found${n > s ? `, first ${s} shown` : ''}.`,
  amended: 'Amended', times: (n) => `${nf(n)} times`, never: 'not amended', nr: 'Number', dt: 'Date accepted', ty: 'Type', stt: 'Status', inForce: 'In force', repealed: 'Repealed',
  amByYear: 'Amendments by year', lastAm: 'Last amendment', open: 'Open on e-qanun.az', close: 'Close', showAll: (n) => `Show all (${nf(n)})`,
  rel: { amendedBy: 'Amended by', amends: 'Amends', implements: 'Implements', implementedBy: 'Implemented by', applies: 'Puts into effect / approves', appliedBy: 'Put into effect / approved by', repeals: 'Repeals', repealedBy: 'Repealed by' },
  rankK: 'Rankings', rankH: 'Most amended and most implemented acts', rankP: 'Over the whole register, whatever the filters. The count is the number of distinct acts that amended it. A code’s “on approval” law and earlier redactions count as separate acts.',
  tabs: ['Most amended', 'Most amended in one year', 'Most implemented laws'], inYear: (y) => String(y),
  yearK: 'Years', yearH: 'New acts and amendments by year', yearP: 'By year of acceptance, from 1990. The left chart counts every act in the register. The right one counts only amendments with known ties, split by the type of the amended act.',
  capNew: 'New acts', capAm: 'Amendments (by type of the amended act)',
  methodH: 'Method and limits',
  method: (s) => `<ul>
<li>Source: Ministry of Justice of the Republic of Azerbaijan, State Register of Legal Acts (<a href="https://e-qanun.az/">e-qanun.az</a>), fetched 25 December 2026. Every act links to its official text on e-qanun.az; texts are not stored here, and titles are the official ones, in Azerbaijani.</li>
<li>Ties come from the register’s “Related documents” section: “Amended”, “Implemented”, “Applied”, “Approved”, “Repealed” and the matching entries on the other act. Entries from both sides are merged and duplicates dropped. The Ministry does not present this as an official legal assessment; it describes the ties the site shows.</li>
<li>Coverage: the relation lists of ${nf(s.relCrawled)} acts were read (${nf(s.relCrawledWithLinks)} have at least one tie). Ties of acts not yet read can only show from the other side, so counts and timelines are approximate; this matters most for presidential orders.</li>
<li>Amendment count: the number of distinct acts that amended an act. One act counts once, articles are not counted.</li>
<li>The year of an amendment is the year the amending act was accepted, not the year it took effect. Status is the register’s (“Qüvvədədir” / “Ləğv olunmuşdur”).</li>
<li>Position comes from a force layout: distance has no legal meaning.</li>
<li>The register’s “amended” ties begin in 2008: earlier amendments are not shown as ties, so charts and rankings have no amendments before 2008. That does not mean there were none.</li>
<li>e-qanun.az has no robots.txt and no published terms of use. The data was read from the site’s public API (api.e-qanun.az); every act links back to the source.</li>
<li>This page is not legal advice and does not replace the official register; for the redaction in force, see e-qanun.az.</li></ul>`,
  foot: (b) => `Source: Ministry of Justice of the Republic of Azerbaijan, <a href="https://e-qanun.az/">State Register of Legal Acts (e-qanun.az)</a>, fetched 2026-12-25, processed ${b}; network: <a href="https://www.sigmajs.org">sigma.js</a>, <a href="https://graphology.github.io">graphology</a> (MIT). Act titles are official. The hub's code and build script are open.`,
},
};
const t = (k) => T[lang][k];

// ---- state
let D = null, TT = null, ttPromise = null, vis = [], gReady = false;
const CORE = [0, 1, 2, 3, 5];
const S = { cats: new Set(CORE), st: 0, kinds: new Set([0, 1, 2, 3]), from: 0, to: 9999, rank: 0, sel: -1 };
let N = 0, TNC = [], CAT = null, DATE = null, ST = null, EDG = null, OUT = null, IN = null, AMD = null;
const KC = ['--ka', '--ki', '--kp', '--kr'];
const catCol = () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => css('--c' + i));
const kindCol = () => KC.map(css);
const yr = (i) => Math.floor(DATE[i] / 10000);

function prep() {
  const n = D.nodes; N = n.id.length; DATE = n.date; ST = n.st;
  TNC = D.types.map((x) => x[1]); CAT = new Uint8Array(N); for (let i = 0; i < N; i++) CAT[i] = TNC[n.tn[i]];
  EDG = D.edges; OUT = Array.from({ length: N }, () => []); IN = Array.from({ length: N }, () => []);
  const am = Array.from({ length: N }, () => new Set());
  for (let k = 0; k < EDG.length; k += 3) { const s = EDG[k], d = EDG[k + 1], c = EDG[k + 2]; OUT[s].push([d, c]); IN[d].push([s, c]); if (c === 0) am[d].add(s); }
  AMD = new Uint16Array(N); for (let i = 0; i < N; i++) AMD[i] = am[i].size;
  let lo = 9999; for (let i = 0; i < N; i++) lo = Math.min(lo, yr(i));
  S.from = lo; S.to = D.y1; D._lo = lo;
  for (const id of ['yfrom', 'yto']) { $(id).min = lo; $(id).max = D.y1; }
  $('yfrom').value = lo; $('yto').value = D.y1;
}

// ---- titles (lazy: 9 MB raw)
function loadTitles() {
  if (!ttPromise) ttPromise = fetch('data/titles.json').then((r) => r.json()).then((d) => { TT = d; buildIndex(); return d; });
  return ttPromise;
}
const titleOf = (i) => (TT ? TT.title[i] : D.rankTitles[i]?.[1] || '…');
const citOf = (i) => (TT ? TT.cit[i] : D.rankTitles[i]?.[0] || '');
const typeName = (i) => D.types[D.nodes.tn[i]][0];
const pretty = (s) => s.charAt(0) + s.slice(1).toLocaleLowerCase('az').replace(/(^|\s)(respublikası|azərbaycan)/g, (m, a, b) => a + b.charAt(0).toLocaleUpperCase('az') + b.slice(1));
const norm = (s) => s.toLowerCase().replace(/ə/g, 'e').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ç/g, 'c').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ё/g, 'е').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N} ]/gu, ' ');
let H = null;
function buildIndex() { H = TT.title.map((s, i) => norm(TT.cit[i] + ' ' + s)); if ($('q').value) search(); }

// ---- controls
function seg(el, labels, cur, on) {
  el.innerHTML = labels.map((l, i) => `<button type="button" data-i="${i}" aria-pressed="${i === cur}">${esc(l)}</button>`).join('');
  el.querySelectorAll('button').forEach((b) => (b.onclick = () => on(+b.dataset.i)));
}
function controls() {
  const sameCats = (a) => a.length === S.cats.size && a.every((c) => S.cats.has(c));
  seg($('scope'), t('scopes'), sameCats(CORE) ? 0 : sameCats([0, 1, 2, 3, 4, 5, 6, 7]) ? 1 : -1, (i) => { S.cats = new Set(i === 0 ? CORE : [0, 1, 2, 3, 4, 5, 6, 7]); controls(); rebuild(); });
  seg($('stat'), t('stats'), S.st, (i) => { S.st = i; controls(); rebuild(); });
  const cc = catCol(), kc = kindCol();
  $('cats').innerHTML = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<button type="button" class="chip" data-c="${i}" aria-pressed="${S.cats.has(i)}"><i style="--c:${cc[i]}"></i>${esc(t('cats')[D.cats[i]])}</button>`).join('');
  $('cats').querySelectorAll('button').forEach((b) => (b.onclick = () => { const c = +b.dataset.c; S.cats.has(c) ? S.cats.delete(c) : S.cats.add(c); controls(); rebuild(); }));
  $('kinds').innerHTML = [0, 1, 2, 3].map((i) => `<button type="button" class="chip" data-k="${i}" aria-pressed="${S.kinds.has(i)}"><i class="ln" style="--c:${kc[i]}"></i>${esc(t('kinds')[i])}</button>`).join('');
  $('kinds').querySelectorAll('button').forEach((b) => (b.onclick = () => { const k = +b.dataset.k; S.kinds.has(k) ? S.kinds.delete(k) : S.kinds.add(k); controls(); rebuild(); }));
  $('yfromo').textContent = S.from; $('ytoo').textContent = S.to;
}
$('yfrom').oninput = () => { S.from = Math.min(+$('yfrom').value, S.to); $('yfrom').value = S.from; $('yfromo').textContent = S.from; rebuildSoon(); };
$('yto').oninput = () => { S.to = Math.max(+$('yto').value, S.from); $('yto').value = S.to; $('ytoo').textContent = S.to; rebuildSoon(); };
let rt = 0; const rebuildSoon = () => { clearTimeout(rt); rt = setTimeout(rebuild, 120); };

// ---- the network (shared/graph.js: sigma.js over graphology). Laid out at build time (scripts/layout.mjs):
// the positions come with the data, and every filter here only hides and shows, it never moves an act.
let G = null, LB = {}, SMALL = null, smallOn = false, groups = 0, block = null;
const shortTitle = (s) => s.replace(/\s+/g, ' ').trim().replace(/^Azərbaycan Respublikasının\s+|^Azərbaycan Respublikası\s+/u, '')
  .replace(/\s*\(QÜVVƏDƏN DÜŞÜB\)\s*$/u, ', köhnə').replace(/["“”„]/g, '«').replace(/«([^«]*)«/g, '«$1»');
const stOk = (i) => ST[i] === (S.st === 1 ? 1 : 0);
const nodeOk0 = (i) => { const y = yr(i); return S.cats.has(CAT[i]) && y >= S.from && y <= S.to; };
// the acts tied to no act of the main network are packed in a block beside it, off by default
const nodeOk = (i) => nodeOk0(i) && (smallOn || !SMALL?.[i]);
const edgeOk = (s, d, c) => S.kinds.has(c) && (S.st === 0 || stOk(s) || stOk(d));
function visible() {
  // what the filters leave: the counts above the graph (the graph applies the same filters itself)
  const ok = new Uint8Array(N); for (let i = 0; i < N; i++) ok[i] = nodeOk(i) ? 1 : 0;
  const has = new Uint8Array(N), L = [];
  for (let k = 0; k < EDG.length; k += 3) { const s = EDG[k], d = EDG[k + 1], c = EDG[k + 2]; if (ok[s] && ok[d] && edgeOk(s, d, c)) { has[s] = has[d] = 1; L.push(s, d, c); } }
  vis = []; for (let i = 0; i < N; i++) if (has[i]) vis.push(i);
  return { L };
}
let cur = null;
const amCount = () => { let a = 0; for (let k = 2; k < cur.L.length; k += 3) if (cur.L[k] === 0) a++; return a; };
function rebuild() {
  if (!D) return;
  cur = visible(); statsOnly();
  $('gload').textContent = vis.length ? '' : t('gnone'); $('gload').hidden = !!vis.length;
  if (!G) { makeGraph(); return; }
  G.setFilter((n) => nodeOk(n.id), (e) => edgeOk(e.source, e.target, e.c));
  paint();
}
const actLabel = (i) => (TT ? shortTitle(TT.title[i]) : LB[i] ?? '');
const actColor = (i) => (S.st === 0 || stOk(i) ? `var(--c${CAT[i]})` : `color-mix(in srgb, var(--c${CAT[i]}) 30%, var(--paper))`);
async function makeGraph() {
  gReady = true;
  const [{ createGraph }, pb, lb] = await Promise.all([import('/shared/graph.js'), fetch('data/pos.bin').then((r) => r.arrayBuffer()), fetch('data/labels.json').then((r) => r.json())]);
  LB = lb; const q = new Int16Array(pb, 0, 2 * N), positions = {}; SMALL = new Uint8Array(pb, 4 * N, N);
  groups = smallGroups();
  const zk = Math.min(1, Math.max(0.6, $('cg').clientWidth / 1000));   // a phone's stage: smaller nodes
  for (let i = 0; i < N; i++) positions[i] = { x: q[2 * i], y: -q[2 * i + 1] };
  const nodes = Array.from({ length: N }, (_, i) => ({ id: i }));
  const edges = []; for (let k = 0; k < EDG.length; k += 3) edges.push({ id: 'k' + k / 3, source: EDG[k], target: EDG[k + 1], c: EDG[k + 2] });
  G = createGraph($('cg'), {
    nodes, edges, positions,
    label: (n) => actLabel(n.id), color: (n) => actColor(n.id), size: (n) => (1.3 + Math.min(Math.sqrt(AMD[n.id]) * 0.7, 11)) * zk,
    edgeColor: (e) => `var(${KC[e.c]})`, edgeAlpha: 0.2, lodEdgeWidth: 0.5, reshape: true, stretch: 1.7, fill: true,
    notes: () => (smallOn ? blockNote() : []), revealable: (n) => !smallOn && SMALL[n.id] && nodeOk0(n.id), onReveal: () => setSmall(true), curve: 0.12, labelSize: 11,
    strings: { search: t('gsearch') },
    tooltip: (n) => tipHtml(n.id), panel: $('gcard'),
    onSelect: (f) => {
      if (f?.type === 'node') show(+f.id, 'gcard', true);
      else if (!f) { $('gcard').innerHTML = ''; delete $('gcard').dataset.a; S.sel = -1; try { const u = new URL(location.href); u.searchParams.delete('a'); history.replaceState(null, '', u); } catch {} }
    },
  });
  G.setFilter((n) => nodeOk(n.id), (e) => edgeOk(e.source, e.target, e.c));
  window.__graph = G;
  // the full titles (9 MB) replace the short labels once they are in
  loadTitles().then(() => G.relabel());
  await G.ready;
  const a = +qs.get('a'); if (a) { const i = D.nodes.id.indexOf(a); if (i >= 0 && G.isVisible(i)) G.focus(i); }
  paint();
}
function smallGroups() {
  const up = Int32Array.from({ length: N }, (_, i) => i), find = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let k = 0; k < EDG.length; k += 3) if (SMALL[EDG[k]]) { const a = find(EDG[k]), b = find(EDG[k + 1]); if (a !== b) up[a] = b; }
  let n = 0; for (let i = 0; i < N; i++) if (SMALL[i] && find(i) === i) n++; return n;
}
function blockNote() {
  if (!block) { let x0 = Infinity, y1 = -Infinity; G.graph.forEachNode((id, a) => { if (SMALL[+id]) { x0 = Math.min(x0, a.x); y1 = Math.max(y1, a.y); } }); block = { x: x0, y: y1 }; }
  const k = G.renderer.viewportToGraph({ x: 0, y: 0 }).y - G.renderer.viewportToGraph({ x: 0, y: 14 }).y;
  return [{ x: block.x, y: block.y + k, text: t('smallN')(nf(groups)) }];
}
function setSmall(on) { smallOn = on; $('smallsw').checked = on; rebuild(); G?.refit(); }
$('smallsw').onchange = (e) => setSmall(e.target.checked);
function paint() {
  if (!D) return;
  G?.relabel();
  const lk = kindCol(), cs = catCol();
  $('lgd').innerHTML = [...S.cats].sort().map((c) => `<span><i style="--c:${cs[c]}"></i>${esc(t('cats')[D.cats[c]])}</span>`).join('') + [0, 1, 2, 3].filter((k) => S.kinds.has(k)).map((k) => `<span><i class="ln" style="--c:${lk[k]}"></i>${esc(t('kindsFrom')[k])}</span>`).join('');
}
const tipHtml = (i) => `<b>${esc(TT ? titleOf(i).slice(0, 140) : LB[i] ?? pretty(typeName(i)))}</b><br><span class="muted">${esc(t('cats')[D.cats[CAT[i]]])} · ${fmtDate(DATE[i])} · ${esc(t('tip')(nf(AMD[i])))}</span>`;

// ---- the card
const spark = (years) => {
  const ys = Object.keys(years).map(Number).sort((a, b) => a - b); if (!ys.length) return '';
  const a = ys[0], b = ys[ys.length - 1], n = b - a + 1, mx = Math.max(...Object.values(years)), W = 300, Hh = 44, bw = W / Math.max(n, 12);
  let g = ''; for (let y = a; y <= b; y++) { const v = years[y] || 0, h = v ? Math.max(2, (Hh - 4) * v / mx) : 0; g += `<rect x="${(y - a) * bw + 0.5}" y="${Hh - h}" width="${Math.max(bw - 1, 1)}" height="${h}" fill="var(--ink)"><title>${y}: ${v}</title></rect>`; }
  return `<svg class="spark" viewBox="0 0 ${W} ${Hh + 12}" role="img" aria-label="${esc(t('amByYear'))}">${g}<text x="0" y="${Hh + 10}">${a}</text><text x="${Math.min(n, 12) * bw}" y="${Hh + 10}" text-anchor="end">${b}</text></svg>`;
};
function relList(i, title, items, open) {
  if (!items.length) return '';
  items = [...new Set(items)].sort((a, b) => DATE[b] - DATE[a]);
  const row = (j) => `<li><button type="button" data-a="${j}">${esc(titleOf(j))}</button> <span class="d">${citOf(j) ? '№ ' + esc(citOf(j)) + ' · ' : ''}${fmtDate(DATE[j])}</span></li>`;
  const cut = 6, rest = items.length - cut;
  return `<h4>${esc(title)} (${nf(items.length)})</h4><ul>${items.slice(0, cut).map(row).join('')}${rest > 0 ? `<span hidden data-rest>${items.slice(cut).map(row).join('')}</span>` : ''}</ul>${rest > 0 ? `<button type="button" class="more" data-more>${esc(t('showAll')(items.length))}</button>` : ''}`;
}
function show(i, target, noscroll) {
  S.sel = i; const el = $(target); el.dataset.a = i;
  const draw = () => {
    const c = CAT[i], cc = catCol(), years = {}; let last = -1;
    const by = (k, dir) => (dir ? IN[i] : OUT[i]).filter((x) => x[1] === k).map((x) => x[0]);
    const am = by(0, true); for (const j of new Set(am)) { years[yr(j)] = (years[yr(j)] || 0) + 1; if (last < 0 || DATE[j] > DATE[last]) last = j; }
    const R = t('rel');
    el.innerHTML = `<div class="card"><button type="button" class="x" data-x aria-label="${esc(t('close'))}">×</button>
      <h3>${esc(titleOf(i))}</h3>
      <dl><dt>${esc(t('ty'))}</dt><dd><span class="tag"><i style="--c:${cc[c]}"></i>${esc(t('cats')[D.cats[c]])}</span> <span class="muted">· ${esc(pretty(typeName(i)))}</span></dd>
      ${citOf(i) ? `<dt>${esc(t('nr'))}</dt><dd>${esc(citOf(i))}</dd>` : ''}<dt>${esc(t('dt'))}</dt><dd>${fmtDate(DATE[i])}</dd>
      <dt>${esc(t('stt'))}</dt><dd><span class="badge ${ST[i] ? 'ok' : 'off'}">${esc(ST[i] ? t('inForce') : t('repealed'))}</span></dd>
      <dt>${esc(t('amended'))}</dt><dd>${AMD[i] ? esc(t('times')(AMD[i])) : esc(t('never'))}${last >= 0 ? `<br><span class="muted">${esc(t('lastAm'))}: ${fmtDate(DATE[last])}</span>` : ''}</dd></dl>
      ${AMD[i] > 1 ? spark(years) : ''}
      <a class="src" href="${link(D.nodes.id[i])}" target="_blank" rel="noopener">${esc(t('open'))} ↗</a>
      ${relList(i, R.implements, by(1, false)) + relList(i, R.implementedBy, by(1, true)) + relList(i, R.applies, by(2, false)) + relList(i, R.appliedBy, by(2, true)) + relList(i, R.repeals, by(3, false)) + relList(i, R.repealedBy, by(3, true)) + relList(i, R.amendedBy, am) + relList(i, R.amends, by(0, false))}
    </div>`;
    el.querySelector('[data-x]').onclick = () => { el.innerHTML = ''; S.sel = -1; try { const u = new URL(location.href); u.searchParams.delete('a'); history.replaceState(null, '', u); } catch {} };
    el.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => show(+b.dataset.a, target)));
    el.querySelectorAll('[data-more]').forEach((b) => (b.onclick = () => { b.previousElementSibling.querySelector('[data-rest]').hidden = false; b.remove(); }));
  };
  draw();
  if (!TT) loadTitles().then(() => { if (+el.dataset.a === i && el.firstChild) draw(); });
  try { const u = new URL(location.href); u.searchParams.set('a', D.nodes.id[i]); history.replaceState(null, '', u); } catch {}
  if (!noscroll) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  if (G && target === 'gcard' && G.selected()?.id !== String(i) && G.isVisible(i)) G.focus(i);
}

// ---- search
function rowHtml(i, cnt) {
  const cc = catCol();
  return `<li><button type="button" data-a="${i}"><i style="--c:${cc[CAT[i]]}"></i><span class="tt">${esc(titleOf(i))}</span><span class="nn">${cnt ?? ''}</span><span class="mt">${esc(t('cats')[D.cats[CAT[i]]])}${citOf(i) ? ' · № ' + esc(citOf(i)) : ''} · ${fmtDate(DATE[i])}${ST[i] ? '' : ' · ' + esc(t('repealed'))}</span></button></li>`;
}
function search() {
  const q = norm($('q').value).trim().split(/\s+/).filter(Boolean), el = $('results'), SHOW = 30;
  if (!q.length) { $('qhint').textContent = t('qTop'); el.innerHTML = D.rank.mostAmended.slice(0, 12).map(([i, n]) => rowHtml(i, nf(n))).join(''); bind(el); return; }
  if (!H) { $('qhint').textContent = t('qWait'); el.innerHTML = ''; loadTitles(); return; }
  const m = []; for (let i = 0; i < N; i++) { const h = H[i]; if (q.every((w) => h.includes(w))) m.push(i); }
  m.sort((a, b) => AMD[b] - AMD[a] || DATE[b] - DATE[a]);
  $('qhint').textContent = m.length ? t('qFound')(m.length, SHOW) : t('qNone');
  el.innerHTML = m.slice(0, SHOW).map((i) => rowHtml(i, AMD[i] ? nf(AMD[i]) : '')).join(''); bind(el);
}
function bind(el) { el.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => { el.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); b.classList.add('on'); show(+b.dataset.a, el.id === 'rank' ? 'rcard' : 'scard', el.id === 'rank'); })); }
$('q').addEventListener('input', search);
$('q').addEventListener('focus', loadTitles, { once: true });

// ---- rankings
function ranking() {
  seg($('rtabs'), t('tabs'), S.rank, (i) => { S.rank = i; ranking(); });
  const R = [D.rank.mostAmended, D.rank.inOneYear, D.rank.mostImplemented][S.rank], cc = catCol();
  $('rank').innerHTML = R.map(([i, n, y]) => `<li><button type="button" data-a="${i}"><span></span><span class="tt">${esc(titleOf(i))}</span><span class="nn">${nf(n)}${y ? ' · ' + esc(t('inYear')(y)) : ''}</span><span class="mt">${esc(t('cats')[D.cats[CAT[i]]])} · ${fmtDate(DATE[i])}${ST[i] ? '' : ' · ' + esc(t('repealed'))}</span></button></li>`).join('');
  bind($('rank'));
  const s = D.stats; $('rankP').textContent = t('rankP');
}

// ---- yearly charts
function stacked(svg, series) {
  const W = 640, Hh = 230, L = 38, B = 22, y0 = D.y0, n = series[0].length, bw = (W - L) / n;
  const tot = series[0].map((_, k) => series.reduce((a, s) => a + s[k], 0)), mx = Math.max(...tot);
  const step = mx > 3000 ? 1000 : mx > 1500 ? 500 : mx > 600 ? 200 : mx > 300 ? 100 : mx > 120 ? 50 : 20, base = Hh - B;
  let g = ''; for (let v = 0; v <= mx; v += step) { const y = base - (base - 6) * v / mx; g += `<g class="axis"><line x1="${L}" x2="${W}" y1="${y}" y2="${y}"/><text x="${L - 4}" y="${y + 3}" text-anchor="end">${nf(v)}</text></g>`; }
  for (let k = 0; k < n; k++) {
    let acc = 0;
    series.forEach((s, c) => { const h = (base - 6) * s[k] / mx; if (h > 0) g += `<rect x="${L + k * bw + 0.4}" y="${base - acc - h}" width="${Math.max(bw - 0.8, 1)}" height="${h}" style="fill:var(--c${c})"><title>${y0 + k} · ${esc(t('cats')[D.cats[c]])}: ${nf(s[k])}</title></rect>`; acc += h; });
    if ((y0 + k) % 5 === 0) g += `<text class="axis" x="${L + k * bw + bw / 2}" y="${Hh - 6}" text-anchor="middle" style="font:.6875rem var(--sans);fill:var(--muted)">${y0 + k}</text>`;
  }
  svg.setAttribute('viewBox', `0 0 ${W} ${Hh}`); svg.innerHTML = g;
}
function years() {
  $('capNew').textContent = t('capNew'); $('capAm').textContent = t('capAm');
  stacked($('chNew'), D.newByYear); stacked($('chAm'), D.amendByYear);
  $('chNew').setAttribute('aria-label', t('capNew')); $('chAm').setAttribute('aria-label', t('capAm'));
  const cc = catCol(); $('ylgd').innerHTML = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => `<span><i style="--c:${cc[c]}"></i>${esc(t('cats')[D.cats[c]])}</span>`).join('');
}

// ---- language
function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((e) => (e.textContent = t(e.dataset.i18n)));
  document.querySelectorAll('[data-i18n-label]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.i18nLabel)));
  document.querySelectorAll('[data-i18n-ph]').forEach((e) => e.setAttribute('placeholder', t(e.dataset.i18nPh)));
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  document.title = { az: 'Hüquqi aktlar şəbəkəsi', ru: 'Сеть правовых актов', en: 'Network of legal acts' }[lang] + ' · Azad Bilik';
  document.querySelectorAll('a[data-keep-lang]').forEach((a) => { const u = new URL(a.getAttribute('href'), location.origin); if (lang !== 'az') u.searchParams.set('lang', lang); a.href = u.pathname + u.search; });
  if (!D) return;
  const s = D.stats;
  $('lede').textContent = t('lede')(s.actsInRegister, s.nodes, s.edges); $('method').innerHTML = t('method')(s); $('foot').innerHTML = t('foot')(D.built);
  G?.setStrings({ search: t('gsearch') });
  controls(); ranking(); years(); search();
  if (cur) { paint(); statsOnly(); }
  $('netHint').textContent = t('netHint');
  for (const id of ['gcard', 'scard', 'rcard']) { const e = $(id); if (e.dataset.a && e.firstChild) show(+e.dataset.a, id, true); }
}
function statsOnly() { const nl = cur.L.length / 3; $('stats').innerHTML = [[vis.length, t('stNodes')], [nl, t('stLinks')], [amCount(), t('stAmend')], [`${S.from}–${S.to}`, t('stYears')]].map(([v, l]) => `<div><b>${typeof v === 'number' ? nf(v) : v}</b><span>${esc(l)}</span></div>`).join(''); }
document.querySelectorAll('[data-lang]').forEach((b) => (b.onclick = () => {
  lang = b.dataset.lang; try { localStorage.setItem('lang', lang); } catch {}
  const u = new URL(location.href); if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); history.replaceState(null, '', u);
  applyLang();
}));
addEventListener('themechange', () => setTimeout(() => { try { controls(); paint(); years(); search(); } catch {} }));
applyLang();
$('gload').textContent = t('gload');

fetch('data/qanunlar.json').then((r) => r.json()).then((d) => {
  D = d; prep(); applyLang();
  const go = () => { if (!gReady) rebuild(); };
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { go(); io.disconnect(); } }, { rootMargin: '300px' }); io.observe($('cg')); } else go();
  if ('requestIdleCallback' in window) requestIdleCallback(() => loadTitles(), { timeout: 4000 }); else setTimeout(loadTitles, 2500);
  window.__q = { D, S };
}).catch((e) => { console.error(e); $('lede').textContent = 'Error: ' + e.message; });
})();
