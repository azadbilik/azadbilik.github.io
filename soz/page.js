(() => {
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = () => matchMedia('(max-width: 48rem)').matches;

const LANGS = ['az', 'ru', 'en'];
let lang = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem('lang'); if (LANGS.includes(s)) return s; } catch {}
  return 'az';
})();
// Azerbaijani groups thousands with a space (5 419); not every browser has its locale data
const nf = (v, d = 0) => {
  const s = new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'en-GB', { maximumFractionDigits: d, minimumFractionDigits: d }).format(v);
  return lang === 'az' ? s.replace(/[,.]/g, (c) => (c === ',' ? '\u202F' : ',')) : s;
};
const pct = (v) => `${nf(v * 100)}%`;
const T = {
  az: { doc: 'Şairlərin söz ehtiyatı: kim neçə söz işlədir · Azad Bilik', title: 'Söz ehtiyatı', sub: 'Şair neçə fərqli söz işlədir?', library: 'Kitabxana',
    lede: (n, r, p, r2, p2) => `Hər şairin şeirlərindən ilk ${n} söz götürülüb və bu sözlərin neçəsinin fərqli olduğu sayılıb. Kitabxana.az-da azərbaycanca şeiri olan ${p} şairdən ${r}-nin, farsca şeiri olan ${p2} şairdən ${r2}-nin bu qədər mətni var. Hər nöqtə bir şairdir.`,
    chartH: 'Şairlər fərqli sözlərin sayına görə', vSwarm: 'Fərqli sözlər', vLoan: 'Ərəb-fars sözləri',
    xAxis: (n) => `fərqli söz, ilk ${n} sözdə →`, yAxis: 'ərəb-fars sözlərinin payı (təxmini) →',
    chartAlt: (r, a, b) => `${r} şair fərqli sözlərin sayına görə: ən çox ${a}, ən az ${b}. Tam siyahı aşağıdadır.`,
    byBirth: 'doğum ilinə görə', tAz: 'Azərbaycanca', tFa: 'Farsca', apart: 'Hər dilin öz oxu var: iki dilin şairləri heç vaxt bir oxda göstərilmir. Farsca sözə azərbaycancadakından az şəkilçi qoşulur, ona görə rəqəmlər bir-biri ilə müqayisə olunmur.', hint: 'Nöqtənin üstünə gəlin və ya toxunun; tarixi dövrə görə süzün.',
    eras: { classical: 'Klassik', c19: 'XIX əsr', c20: 'XX əsr', modern: 'Müasir', folk: 'Xalq', unknown: 'Naməlum' },
    eraNote: { classical: '1760-dan əvvəl doğulanlar', c19: '1760–1869 doğulanlar', c20: '1870–1945 doğulanlar', modern: '1946-dan sonra doğulanlar', folk: 'xalq yaradıcılığı', unknown: '' },
    distinct: 'fərqli söz', rankOf: (k, n) => `${k} / ${n}`, place: 'yeri', loan: 'ərəb-fars sözləri', once: 'bir dəfə işlənən', own: 'Ancaq onda (başqa şairlərin nümunəsində yoxdur):',
    scanned: (p) => `nümunənin ${p}-i kitab skanından tanınıb və yoxlanılıb`, read: 'Kitabxanada oxu ↗', close: 'Bağla',
    gameH: 'Kimin söz ehtiyatı böyükdür?', gameQ: (tr) => `İki şair, ${tr}. Hansının ilk 10 000 sözündə daha çox fərqli söz var?`,
    pickLabel: (n) => `${n} seç`, right: 'Düzdür!', wrong: 'Yox.', more: (a, na, b, nb, d) => `${a}: ${na} fərqli söz, ${b}: ${nb} (fərq ${d}).`,
    streak: 'Ardıcıl düz cavab', best: 'Ən yaxşı', next: 'Növbəti cüt', words: 'söz',
    rankH: 'Sıralama', unrankedH: (n, c) => `${c} sözə çatmayan ${n} şair (sıralanmır)`,
    methodH: 'Necə sayılıb',
    method: (n, r, p, r2, p2) => `<p>Fikir The Pudding saytının <a href="https://pudding.cool/projects/vocabulary/">«The Largest Vocabulary in Hip Hop»</a> layihəsindən götürülüb: hər müəllifdən eyni sayda söz götürülür ki, çox yazan şair irəli düşməsin.</p>
<ol><li>Mətnlər kitabxana.az-ın bazasındandır: oxucuya açıq olan, <b>Azərbaycan dilində, latın qrafikasında yazılmış</b> şeirlər (nəsr, dram və tərcümələr daxil deyil). Klassiklərin mətnləri müasir əlifbaya çevrilmiş nəşrlərdəndir.</li>
<li>Markdown təmizlənir, mətn Azərbaycan qaydası ilə kiçik hərfə salınır (İ → i, I → ı), söz hərflərdən ibarətdir (ə, ğ, ı, ö, ü, ş, ç daxil), sözün içindəki apostrof saxlanılır («mə’na»), defis sözü ayırır.</li>
<li>Hər şairin əsərləri sabit sırayla (kitab, sonra kitabdakı yeri) düzülür və <b>ilk ${n} söz</b> götürülür. ${p} şairdən ${r}-nin bu qədər sözü var; qalanları siyahıda göstərilir, amma sıralanmır.</li>
<li>Bu ${n} sözün içində neçə <b>fərqli söz forması</b> olduğu sayılır. «Dərd», «dərdim», «dərdimdən» üç ayrı sözdür: kök yox, forma sayılır. Bu, şəkilçi ilə zəngin dildə rəqəmləri ingiliscədən xeyli yuxarı aparır.</li>
<li><b>Ərəb-fars sözləri</b> (təxmini): nümunədəki sözlərin neçə faizinin saytın lüğətində («Klassik Azərbaycan ədəbiyyatında işlənən ərəb və fars sözləri lüğəti», 2005) olduğu, söz olduğu kimi və ya adi şəkilçilər atılandan sonra. Lüğət klassik ədəbiyyat üçündür, ona görə «dəniz» kimi türk sözləri ora düşmür, amma bəzi ümumi alınmalar düşür, köhnə yazılışlar isə tapılmır.</li>
<li>«Ancaq onda» sözləri: sıralanan şairlərdən yalnız birinin nümunəsində olan, ən azı dörd hərfli sözlər, ən çox işləndiyi qaydada; şairin öz adı (təxəllüs: «Vaqifəm») çıxarılıb.</li>
<li><b>Farsca şeirlər</b> (Nizami, Xaqani, Saib, Füzulinin farsca divanı və b., mətnlər əsasən Ganjoor-dandır) eyni qayda ilə, amma ayrıca sayılır: ${p2} şairdən ${r2}-si sıralanır. Söz ərəb qrafikasının hərfləridir; iki cür yazılan hərflər birləşdirilir (ي → ی, ك → ک, ة → ه, أ إ آ → ا, ؤ → و), hərəkələr və tətvil atılır, ZWNJ sözü birləşdirir («می‌رود» bir sözdür). Farsca sözə azərbaycancadakından az şəkilçi qoşulur, ona görə rəqəmlər aşağıdır və iki dil müqayisə olunmur. Ərəb-fars sözləri ölçüsü farscaya tətbiq olunmur.</li></ol>
<p><b>Ehtiyatla oxuyun.</b> Mətnlərin çoxu kitab skanlarından tanınıb (OCR) və yoxlanılıb, amma tanınma səhvləri qalıbsa, hər biri «yeni söz» sayılır. Köhnə yazılışlar («mənüm», «niçe», «kıla») və bəzi mətnlərdə itən hərflər («gunəş», «urək») da fərqli sözləri artırır. Klassiklərin nümunəsi çox vaxt qəzəllərdən, müasirlərinki sərbəst şeirdən ibarətdir: janr da rəqəmə təsir edir. Fərq bir neçə yüz sözdürsə, sıralama dəqiq deyil.</p>`,
    foot: (d) => `Məlumat: kitabxana.az, ${d}. Hesablama skripti və məlumat faylı: <a href="data/vocab.json">vocab.json</a>. İstənilən məqsəd üçün sərbəstdir.` },
  ru: { doc: 'Словарный запас поэтов: кто сколько слов знал · Azad Bilik', title: 'Словарный запас', sub: 'Сколько разных слов у поэта?', library: 'Библиотека',
    lede: (n, r, p, r2, p2) => `Из стихов каждого поэта взяты первые ${n} слов и подсчитано, сколько среди них разных. На kitabxana.az столько текста набирается у ${r} из ${p} поэтов, писавших на азербайджанском, и у ${r2} из ${p2} — на персидском. Каждая точка — поэт.`,
    chartH: 'Поэты по числу разных слов', vSwarm: 'Разные слова', vLoan: 'Арабские и персидские',
    xAxis: (n) => `разных слов в первых ${n} →`, yAxis: 'доля арабских и персидских слов (примерно) →',
    chartAlt: (r, a, b) => `${r} поэтов по числу разных слов: больше всего у поэта ${a}, меньше всего у поэта ${b}. Полный список ниже.`,
    byBirth: 'по году рождения', tAz: 'На азербайджанском', tFa: 'На персидском', apart: 'У каждого языка своя шкала: поэты двух языков никогда не стоят на одной оси. Персидские слова присоединяют меньше аффиксов, чем азербайджанские, поэтому числа двух языков не сравнимы.', hint: 'Наведите на точку или нажмите; эпохи можно отключать.',
    eras: { classical: 'Классики', c19: 'XIX век', c20: 'XX век', modern: 'Современные', folk: 'Народное', unknown: 'Неизвестно' },
    eraNote: { classical: 'родились до 1760', c19: 'родились в 1760–1869', c20: 'родились в 1870–1945', modern: 'родились после 1945', folk: 'народное творчество', unknown: '' },
    distinct: 'разных слов', rankOf: (k, n) => `${k} из ${n}`, place: 'место', loan: 'арабские и персидские', once: 'встречаются один раз', own: 'Только у него (нет в выборках других поэтов):',
    scanned: (p) => `${p} выборки распознано со сканов книг и вычитано`, read: 'Читать в библиотеке ↗', close: 'Закрыть',
    gameH: 'У кого словарь больше?', gameQ: (tr) => `Два поэта, ${tr}. У кого в первых 10 000 слов больше разных?`,
    pickLabel: (n) => `Выбрать: ${n}`, right: 'Верно!', wrong: 'Нет.', more: (a, na, b, nb, d) => `${a}: ${na}, ${b}: ${nb} (разница ${d}).`,
    streak: 'Верных подряд', best: 'Лучший результат', next: 'Следующая пара', words: 'слов',
    rankH: 'Рейтинг', unrankedH: (n, c) => `${n} поэтов, у которых меньше ${c} слов (без места)`,
    methodH: 'Как считали',
    method: (n, r, p, r2, p2) => `<p>Идея взята у The Pudding, <a href="https://pudding.cool/projects/vocabulary/">«The Largest Vocabulary in Hip Hop»</a>: у каждого автора берётся одинаковое число слов, чтобы плодовитые не получали преимущества.</p>
<ol><li>Тексты — из базы kitabxana.az: открытые читателям стихи, <b>написанные по-азербайджански, в латинице</b> (без прозы, драмы и переводов). Классики — в изданиях, переведённых на современный алфавит.</li>
<li>Разметка Markdown убирается, текст переводится в нижний регистр по азербайджанским правилам (İ → i, I → ı); слово — это буквы (включая ə, ğ, ı, ö, ü, ş, ç) с апострофом внутри («mə’na»), дефис разделяет слова.</li>
<li>Произведения поэта выстраиваются в постоянном порядке (книга, затем место в ней), берутся <b>первые ${n} слов</b>. Столько набирается у ${r} из ${p} поэтов; остальные перечислены, но без места.</li>
<li>Считается число <b>разных словоформ</b>: «dərd», «dərdim», «dərdimdən» — три слова. Корни не сводятся, поэтому в агглютинативном языке числа заметно выше, чем в английском.</li>
<li><b>Арабские и персидские слова</b> (примерно): доля слов выборки, найденных в словаре сайта («Словарь арабских и персидских слов в классической азербайджанской литературе», 2005) как есть или после снятия обычных аффиксов. Словарь составлен для классики: тюркские слова в него не попадают, некоторые общие заимствования попадают, а старые написания не находятся.</li>
<li>«Только у него» — слова не короче четырёх букв, которые есть в выборке лишь одного из ранжированных поэтов, по частоте; имя поэта (тахаллус: «Vaqifəm») исключено.</li>
<li><b>Стихи на персидском</b> (Низами, Хагани, Саиб, персидский диван Физули и др., тексты в основном с Ganjoor) считаются так же, но отдельно: ранжированы ${r2} из ${p2} поэтов. Слово — буквы арабского письма; буквы, которые пишут двумя способами, сведены к одной (ي → ی, ك → ک, ة → ه, أ إ آ → ا, ؤ → و), огласовки и татвил убраны, ZWNJ соединяет слово («می‌رود» — одно слово). Персидские слова присоединяют меньше аффиксов, чем азербайджанские, поэтому числа ниже и языки не сравниваются. Доля арабских и персидских слов для персидского не считается.</li></ol>
<p><b>Читайте с оговорками.</b> Многие тексты распознаны со сканов (OCR) и вычитаны, но каждая оставшаяся ошибка считается «новым словом». Старые написания («mənüm», «niçe», «kıla») и потерянные в некоторых текстах буквы («gunəş», «urək») тоже прибавляют разные слова. У классиков выборка обычно состоит из газелей, у современных — из свободного стиха: жанр тоже влияет. Разница в пару сотен слов — не точное место.</p>`,
    foot: (d) => `Данные: kitabxana.az, ${d}. Файл данных: <a href="data/vocab.json">vocab.json</a>. Свободно для любых целей.` },
  en: { doc: 'Poets’ vocabulary: who uses the most words · Azad Bilik', title: "Poets' vocabulary", sub: 'How many different words does a poet use?', library: 'Library',
    lede: (n, r, p, r2, p2) => `We took the first ${n} words of each poet's verse and counted how many of them are different. On kitabxana.az, ${r} of ${p} poets with verse in Azerbaijani have that much text, and ${r2} of ${p2} with verse in Persian. Each dot is a poet.`,
    chartH: 'Poets by number of different words', vSwarm: 'Different words', vLoan: 'Arabic & Persian',
    xAxis: (n) => `different words in the first ${n} →`, yAxis: 'share of Arabic and Persian words (approx.) →',
    chartAlt: (r, a, b) => `${r} poets by number of different words: most, ${a}; fewest, ${b}. The full list is below.`,
    byBirth: 'by year of birth', tAz: 'In Azerbaijani', tFa: 'In Persian', apart: 'Each language has its own axis: the two are never plotted together. Persian words take fewer suffixes than Azerbaijani ones, so their numbers are not comparable.', hint: 'Hover or tap a dot; switch eras on and off.',
    eras: { classical: 'Classical', c19: '19th century', c20: '20th century', modern: 'Contemporary', folk: 'Folk', unknown: 'Unknown' },
    eraNote: { classical: 'born before 1760', c19: 'born 1760–1869', c20: 'born 1870–1945', modern: 'born after 1945', folk: 'folk poetry', unknown: '' },
    distinct: 'different words', rankOf: (k, n) => `${k} of ${n}`, place: 'rank', loan: 'Arabic & Persian', once: 'used only once', own: 'Only theirs (in no other poet’s sample):',
    scanned: (p) => `${p} of the sample read from book scans and proofread`, read: 'Read in the library ↗', close: 'Close',
    gameH: 'Who has the bigger vocabulary?', gameQ: (tr) => `Two poets, ${tr}. Whose first 10,000 words hold more different words?`,
    pickLabel: (n) => `Pick ${n}`, right: 'Right!', wrong: 'No.', more: (a, na, b, nb, d) => `${a}: ${na} different words; ${b}: ${nb} (${d} more).`,
    streak: 'Streak', best: 'Best', next: 'Next pair', words: 'words',
    rankH: 'Ranking', unrankedH: (n, c) => `${n} poets with fewer than ${c} words (not ranked)`,
    methodH: 'How it was counted',
    method: (n, r, p, r2, p2) => `<p>The idea is The Pudding's <a href="https://pudding.cool/projects/vocabulary/">“The Largest Vocabulary in Hip Hop”</a>: take the same number of words from every writer, so the prolific are not favoured.</p>
<ol><li>The texts are from the kitabxana.az database: verse open to readers, <b>written in Azerbaijani in the Latin script</b> (no prose, drama or translations). The classics are in editions transcribed into the modern alphabet.</li>
<li>Markdown is stripped, the text lower-cased by Azerbaijani rules (İ → i, I → ı); a word is a run of letters (ə, ğ, ı, ö, ü, ş, ç included) with any apostrophe inside it («mə’na»); a hyphen splits words.</li>
<li>Each poet's works are put in a fixed order (book, then place in the book) and the <b>first ${n} words</b> taken. ${r} of ${p} poets have that many; the rest are listed but not ranked.</li>
<li>We count the <b>different word forms</b> in those ${n}: «dərd», «dərdim», «dərdimdən» are three words. Nothing is reduced to its root, so in a language that stacks suffixes the numbers run far above English ones.</li>
<li><b>Arabic and Persian words</b> (approximate): the share of the sample found in the site's dictionary («Arabic and Persian words in classical Azerbaijani literature», 2005), as written or after common suffixes are taken off. The dictionary is made for the classics: Turkic words stay out, some everyday loans count, and old spellings are missed.</li>
<li>“Only theirs”: words of four letters or more found in only one ranked poet's sample, most used first; the poet's own name (the pen name in the last couplet, «Vaqifəm») left out.</li>
<li><b>Verse in Persian</b> (Nizami, Khaqani, Saib, Fuzuli's Persian divan and others, mostly from Ganjoor) is counted the same way but on its own: ${r2} of ${p2} poets are ranked. A word is a run of Arabic-script letters; letters typed two ways are made one (ي → ی, ك → ک, ة → ه, أ إ آ → ا, ؤ → و), short vowels and tatweel dropped, and a ZWNJ joins a word («می‌رود» is one). Persian words take fewer suffixes than Azerbaijani ones, so the numbers are lower and the two languages are not compared. The Arabic-and-Persian measure does not apply to Persian.</li></ol>
<p><b>Read with care.</b> Many texts were read from book scans (OCR) and proofread, but any slip left counts as a “new word”. Old spellings («mənüm», «niçe», «kıla») and letters lost in some texts («gunəş» for «günəş») add different words too. The classics' samples are mostly ghazals, the moderns' often free verse: form matters as well. A gap of a few hundred words is not a firm ranking.</p>`,
    foot: (d) => `Data: kitabxana.az, ${d}. Data file: <a href="data/vocab.json">vocab.json</a>. Free to use for anything.` },
};
const TT = {
  az: {
  timeH: 'Ərəb-fars sözləri əsrlər boyu', wordLink: 'Bir sözü əsrlər boyu izləyin: «eşq», «vətən», «azadlıq» nə vaxt çox işlənib →', bCent: 'Əsr', bHalf: 'Yarım əsr',
    timeHint: 'Nöqtə bir şairdir; qara xətt həmin dövrün şairlərinin sözlərinin birgə payıdır.',
    timeLede: (n, k) => `Eyni ölçü, indi zamana görə: ən azı ${n} şeir sözü olan ${k} şairin hər birinin nümunəsində lüğətdəki ərəb-fars sözlərinin payı, doğum ilinə görə düzülüb. Şeirlər tarixlənmir, ona görə şairin doğum ili yazdığı zamanı təxminən (bir nəsil qədər xətayla) göstərir. Azərbaycanca şeiri olan ən qədim şair XIV əsrdəndir; XIII əsr bu bazada yoxdur.`,
    tAxis: 'doğum ili →', tY: 'ərəb-fars sözlərinin payı (təxmini) →', tCent: (c) => `${c}-ci əsr`, tCentR: (c) => `${c}`,
    turkic: 'Ən türkcə', persian: 'Ən farsca-ərəbcə',
    tInfo: (nm, y, p, n, ap) => `<b>${nm}</b> · ${y}${ap ? ' (təxmini)' : ''} · ${p} · ${n} söz`,
    tBin: (l, p, k, w) => `<b>${l}</b>: ${p}, ${k} şair, ${w} söz`,
    tNote: 'Nöqtələr: doğum ili bəllidirsə tam, yalnız əsri bəllidirsə solğun və kəsik xəttlə (əsrin ortasında). Qara xətt: nöqtələri yox, bütün sözləri birlikdə sayır. Üç şairdən az olan dövrün işarəsi kəsikdir. Lüğət klassik ədəbiyyat üçündür: köhnə yazılışlı mətnlərdə (Qazi Bürhanəddin, Kişvəri) pay aşağı çıxır. Siyahılar ən azı 5 000 sözü olan şairlərdəndir.',
  },
  ru: {
  timeH: 'Арабские и персидские слова сквозь века', wordLink: 'Проследите одно слово сквозь века: когда чаще писали «eşq», «vətən», «azadlıq» →', bCent: 'Век', bHalf: 'Полвека',
    timeHint: 'Точка — поэт; чёрная линия — общая доля слов всех поэтов периода.',
    timeLede: (n, k) => `Та же мера, но по времени: доля арабских и персидских слов из словаря в выборке каждого из ${k} поэтов, у которых не меньше ${n} слов стихов, по году рождения. Стихи не датированы, поэтому год рождения лишь приблизительно (с ошибкой на поколение) указывает время, когда писал поэт. Самый ранний поэт со стихами на азербайджанском родился в XIV веке; XIII века в этой базе нет.`,
    tAxis: 'год рождения →', tY: 'доля арабских и персидских слов (примерно) →', tCent: (c) => `${c} в.`, tCentR: (c) => `${c}`,
    turkic: 'Самые тюркские', persian: 'Самые персидско-арабские',
    tInfo: (nm, y, p, n, ap) => `<b>${nm}</b> · ${y}${ap ? ' (примерно)' : ''} · ${p} · ${n} слов`,
    tBin: (l, p, k, w) => `<b>${l}</b>: ${p}, поэтов ${k}, слов ${w}`,
    tNote: 'Точки: яркие, если известен год рождения; бледные с пунктиром, если известен только век (они стоят в середине века). Чёрная линия считает все слова вместе, а не точки. Отметка периода, где меньше трёх поэтов, пунктирная. Словарь составлен для классики: у текстов со старыми написаниями (Гази Бурханеддин, Кишвари) доля занижена. В списках — поэты не менее чем с 5 000 слов.',
  },
  en: {
  timeH: 'Arabic and Persian words over the centuries', wordLink: 'Follow one word through the centuries: when «eşq», «vətən», «azadlıq» were used most →', bCent: 'Century', bHalf: 'Half-century',
    timeHint: 'A dot is a poet; the black line is the pooled share of all the period’s poets’ words.',
    timeLede: (n, k) => `The same measure, now against time: the share of dictionary words of Arabic and Persian origin in the sample of each of ${k} poets with at least ${n} words of verse, placed by year of birth. Verse is not dated, so the birth year only roughly stands for when the poet wrote (off by about a generation). The earliest poet with Azerbaijani verse here was born in the 14th century; there is no 13th century in this database.`,
    tAxis: 'year of birth →', tY: 'share of Arabic and Persian words (approx.) →', tCent: (c) => `${c}th c.`, tCentR: (c) => `${c}`,
    turkic: 'Most Turkic', persian: 'Most Persianate',
    tInfo: (nm, y, p, n, ap) => `<b>${nm}</b> · ${y}${ap ? ' (approx.)' : ''} · ${p} · ${n} words`,
    tBin: (l, p, k, w) => `<b>${l}</b>: ${p}, ${k} poets, ${w} words`,
    tNote: 'Dots: solid when the year of birth is known; pale with a dashed edge when only the century is (placed mid-century). The black line pools all words, not the dots. A marker for a period with fewer than three poets is dashed. The dictionary is made for the classics: texts in old spellings (Qazi Bürhanəddin, Kişvəri) come out low. The lists are poets with at least 5,000 words.',
  }
};
for (const k of LANGS) Object.assign(T[k], TT[k]);
const t = (k) => T[lang][k];
const L = (a) => a[lang] || a.az;
const KX = () => `https://kitabxana.az${lang === 'az' ? '' : '/' + lang}`;
const ERAS = ['classical', 'c19', 'c20', 'modern', 'folk', 'unknown'];
const years = (a) => a.born || a.died ? `${a.born ?? '?'}–${a.died ?? ''}` : '';

let source = null, track = 'az', data = null, ranked = [], view = 'swarm', shown = new Set(ERAS), pinned = null, hover = null, pos = new Map(), first = true;
const svg = document.getElementById('chart'), card = document.getElementById('card'), wrap = document.getElementById('chart-wrap');
const NS = 'http://www.w3.org/2000/svg';
const el = (name, attrs = {}, parent = svg) => { const e = document.createElementNS(NS, name); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); parent.appendChild(e); return e; };

// Layout: a beeswarm on one axis, or a scatter of different words against the loan share
function layout() {
  const W = Math.max(280, wrap.clientWidth), small = W < 560;
  const r = small ? 5 : 8, m = { l: view === 'loan' ? (small ? 30 : 40) : 18, r: 18, t: 22, b: 34 };
  const vals = ranked.map((a) => a.distinct);
  const lo = Math.floor(Math.min(...vals) / 250) * 250, hi = Math.ceil(Math.max(...vals) / 250) * 250;
  const x = (v) => m.l + (v - lo) / (hi - lo) * (W - m.l - m.r);
  const out = new Map();
  let H;
  if (view === 'swarm') {
    // Each dot as near the axis as it can sit without touching the ones already placed
    const placed = [];
    const gap = 2 * r + 1;
    for (const a of [...ranked].sort((p, q) => p.distinct - q.distinct)) {
      const cx = x(a.distinct);
      let cy = 0;
      for (let k = 0; ; k++) {
        cy = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * gap * .87;
        if (!placed.some((p) => (p.x - cx) ** 2 + (p.y - cy) ** 2 < gap * gap)) break;
      }
      placed.push({ x: cx, y: cy, a });
    }
    const ext = Math.max(...placed.map((p) => Math.abs(p.y))) + r + 18;
    H = m.t + 2 * ext + m.b;
    for (const p of placed) out.set(p.a.slug, { x: p.x, y: m.t + ext + p.y });
  } else {
    H = small ? 380 : 460;
    const top = Math.ceil(Math.max(...ranked.map((a) => a.loan)) * 10) / 10;
    const y = (v) => H - m.b - v / top * (H - m.t - m.b);
    for (const a of ranked) out.set(a.slug, { x: x(a.distinct), y: y(a.loan) });
    out.yTicks = Array.from({ length: Math.round(top * 10) + 1 }, (_, i) => i / 10).map((v) => ({ v, y: y(v) }));
  }
  const step = small ? 500 : 250;
  out.xTicks = []; for (let v = lo; v <= hi; v += step) out.xTicks.push({ v, x: x(v) });
  Object.assign(out, { W, H, r, m, small });
  return out;
}

function draw() {
  if (!data) return;
  const g = layout();
  pos = g;
  svg.setAttribute('viewBox', `0 0 ${g.W} ${g.H}`);
  svg.setAttribute('aria-label', t('chartAlt')(ranked.length, L(ranked[0]), L(ranked[ranked.length - 1])));
  // Axes are redrawn; the dots are kept, so they glide to their new places
  svg.querySelectorAll('.axis, .lab, .lead, .ring').forEach((n) => n.remove());
  const ax = el('g', { class: 'axis' });
  svg.insertBefore(ax, svg.firstChild);
  const base = g.H - g.m.b;
  el('line', { x1: g.m.l, x2: g.W - g.m.r, y1: base, y2: base }, ax);
  for (const k of g.xTicks) {
    el('line', { x1: k.x, x2: k.x, y1: base, y2: base + 4 }, ax);
    const tx = el('text', { x: k.x, y: base + 16, 'text-anchor': 'middle' }, ax); tx.textContent = nf(k.v);
  }
  const xt = el('text', { class: 'axis-title', x: g.W - g.m.r, y: g.H - 2, 'text-anchor': 'end' }, ax); xt.textContent = t('xAxis')(nf(data.n));
  if (view === 'loan') {
    for (const k of g.yTicks) {
      if (k.v) el('line', { class: 'grid', x1: g.m.l, x2: g.W - g.m.r, y1: k.y, y2: k.y }, ax);
      const ty = el('text', { x: g.m.l - 6, y: k.y + 4, 'text-anchor': 'end' }, ax); ty.textContent = `${Math.round(k.v * 100)}%`;
    }
    const yt = el('text', { class: 'axis-title', x: g.m.l, y: 10 }, ax); yt.textContent = t('yAxis');
  }
  for (const [i, a] of ranked.entries()) {
    let c = svg.querySelector(`circle[data-slug="${CSS.escape(a.slug)}"]`);
    const p = g.get(a.slug);
    if (!c) {
      c = el('circle', { class: 'dot', 'data-slug': a.slug, cx: 0, cy: 0 });
      c.style.setProperty('--c', `var(--c-${a.era})`);
      // Born on the axis' left end, then sent off to their places one after another
      c.style.transition = 'none';
      c.style.transform = still() ? `translate(${p.x}px, ${p.y}px)` : `translate(${g.m.l}px, ${g.H / 2}px)`;
    }
    c.setAttribute('r', g.r);
    c.style.transitionDelay = first && !still() ? `${(ranked.length - i) * 14}ms` : '0ms';
    c.classList.toggle('off', !shown.has(a.era));
    c.classList.toggle('on', pinned === a);
    c.dataset.x = p.x; c.dataset.y = p.y;
  }
  requestAnimationFrame(() => requestAnimationFrame(() => {
    for (const c of svg.querySelectorAll('circle.dot')) { c.style.transition = ''; c.style.transform = `translate(${c.dataset.x}px, ${c.dataset.y}px)`; }
    first = false;
  }));
  // Names: the ends of the scale, and whoever is picked
  const vis = ranked.filter((a) => shown.has(a.era));
  const named = new Set([vis[0], vis[vis.length - 1]]);
  if (view === 'loan' && vis.length) { const byLoan = [...vis].sort((p, q) => q.loan - p.loan); named.add(byLoan[0]); named.add(byLoan[byLoan.length - 1]); }
  if (pinned) named.add(pinned);
  for (const a of named) {
    if (!a) continue;
    const p = g.get(a.slug);
    const right = p.x > g.W * .6;
    const lx = p.x + (right ? g.r + 2 : -g.r - 2), anchor = right ? 'end' : 'start';
    const lab = el('text', { class: 'lab', x: lx, y: p.y - g.r - 4, 'text-anchor': anchor });
    lab.textContent = L(a);
    // Above the dot, and higher still while the name would cover a neighbour; a thin line leads back
    const w = lab.getComputedTextLength(), x0 = right ? lx - w : lx, x1 = right ? lx : lx + w;
    let y = p.y - g.r - 4;
    for (let k = 0; k < 40; k++) {
      const hit = ranked.some((b) => b !== a && shown.has(b.era) && (() => { const q = g.get(b.slug); return q.x + g.r > x0 - 2 && q.x - g.r < x1 + 2 && q.y + g.r > y - 11 && q.y - g.r < y + 3; })());
      if (!hit) break;
      y -= 4;
    }
    y = Math.max(11, y);
    lab.setAttribute('y', y);
    let lead = null;
    if (y < p.y - g.r - 6) lead = el('line', { class: 'lead', x1: p.x, y1: p.y - g.r, x2: p.x, y2: y + 2 });
    if (first && !still()) for (const n of [lab, lead]) if (n) { n.style.opacity = 0; setTimeout(() => { n.style.opacity = 1; }, 1300); }
  }
  if (pinned || hover) ring(hover || pinned);
}
function ring(a) {
  svg.querySelectorAll('.ring').forEach((n) => n.remove());
  if (!a) return;
  const p = pos.get(a.slug);
  el('circle', { class: 'ring', cx: p.x, cy: p.y, r: pos.r + 4 });
}

function showCard(a, anchor = true) {
  if (!a) { card.hidden = true; return; }
  const rank = ranked.indexOf(a) + 1;
  card.innerHTML = `<button type="button" class="x" aria-label="${esc(t('close'))}">×</button>
    <div class="nm">${esc(L(a))}</div><div class="yrs">${esc(years(a))}${years(a) ? ' · ' : ''}${esc(t('eras')[a.era])}</div>
    <div class="big">${nf(a.distinct)}<small>${esc(t('distinct'))}</small></div>
    <dl><dt>${esc(t('place'))}</dt><dd>${t('rankOf')(rank, ranked.length)}</dd>
    ${a.loan != null ? `<dt>${esc(t('loan'))}</dt><dd>${pct(a.loan)}</dd>` : ''}
    <dt>${esc(t('once'))}</dt><dd>${nf(a.once)}</dd></dl>
    ${a.own.length ? `<div class="own"><span>${esc(t('own'))}</span><em ${track === 'fa' ? 'lang="fa" dir="rtl"' : 'lang="az"'}>${a.own.map(esc).join(track === 'fa' ? '، ' : ', ')}</em></div>` : ''}
    ${a.scanned >= .5 ? `<div class="src">${esc(t('scanned')(pct(a.scanned)))}</div>` : ''}
    <a class="kx" href="${KX()}/authors/${encodeURIComponent(a.slug)}">${esc(t('read'))}</a>`;
  card.querySelector('.x').onclick = () => select(null);
  card.hidden = false;
  if (phone() || !anchor) { card.style.left = card.style.top = ''; return; }
  const p = pos.get(a.slug), scale = svg.getBoundingClientRect().width / pos.W;
  const cw = card.offsetWidth, ch = card.offsetHeight, W = wrap.clientWidth;
  let left = p.x * scale + 16, top = p.y * scale - ch / 2;
  if (left + cw > W) left = p.x * scale - cw - 16;
  top = Math.max(-8, Math.min(top, svg.getBoundingClientRect().height - ch + 8));
  card.style.left = `${Math.max(0, left)}px`; card.style.top = `${top}px`;
}

function select(a) {
  pinned = a; hover = null;
  draw(); showCard(a);
  document.querySelectorAll('.rank button').forEach((b) => b.classList.toggle('on', a && b.dataset.slug === a.slug));
}

// The nearest dot within reach of the pointer, so small dots are easy to hit on a phone
function nearest(e) {
  const rect = svg.getBoundingClientRect(), s = pos.W / rect.width;
  const px = (e.clientX - rect.left) * s, py = (e.clientY - rect.top) * s;
  let best = null, bd = (e.pointerType === 'touch' ? 22 : 14) * s;
  for (const a of ranked) {
    if (!shown.has(a.era)) continue;
    const p = pos.get(a.slug), d = Math.hypot(p.x - px, p.y - py);
    if (d < bd) { bd = d; best = a; }
  }
  return best;
}
svg.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  const a = nearest(e);
  svg.style.cursor = a ? 'pointer' : '';
  if (a === hover) return;
  hover = a;
  ring(a || pinned);
  showCard(a || pinned);
});
svg.addEventListener('pointerleave', () => { hover = null; ring(pinned); showCard(pinned); });
svg.addEventListener('click', (e) => { const a = nearest(e); select(a && a !== pinned ? a : null); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pinned) select(null); });

function controls() {
  document.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === view));
  document.querySelectorAll('[data-track]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.track === track));
  // The loanword measure is Arabic and Persian words in Azerbaijani: it has no meaning for Persian
  document.getElementById('views').hidden = track === 'fa';
  document.getElementById('eras').innerHTML = ERAS.filter((e) => ranked.some((a) => a.era === e)).map((e) =>
    `<button type="button" data-era="${e}" aria-pressed="${shown.has(e)}" title="${esc(t('eraNote')[e])}" style="--c:var(--c-${e})"><i></i>${esc(t('eras')[e])}</button>`).join('');
  document.querySelectorAll('[data-era]').forEach((b) => b.onclick = () => {
    const e = b.dataset.era;
    // All on and one clicked: just that one. Otherwise toggle; none left means all again
    if (shown.size === ERAS.length) shown = new Set([e]);
    else if (shown.has(e)) shown.delete(e); else shown.add(e);
    if (!ranked.some((a) => shown.has(a.era))) shown = new Set(ERAS);
    if (pinned && !shown.has(pinned.era)) { pinned = null; showCard(null); }
    controls(); draw();
  });
}
document.querySelectorAll('[data-view]').forEach((b) => b.onclick = () => { view = b.dataset.view; controls(); draw(); if (pinned) showCard(pinned); });
// A track is its own chart: the dots of the other language go, the new ones fly in, the game draws from it
function setTrack(k) {
  track = k;
  if (track === 'fa') view = 'swarm';
  data = { ...source.tracks[track], built: source.built };
  ranked = data.authors.filter((a) => a.ranked);
  shown = new Set(ERAS); pinned = null; hover = null; showCard(null);
  svg.querySelectorAll('circle.dot').forEach((c) => c.remove());
  first = true;
  pair = null;
  applyLang();
  newPair();
}
document.querySelectorAll('[data-track]').forEach((b) => b.onclick = () => { if (b.dataset.track !== track) setTrack(b.dataset.track); });
const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const counts = () => [source.tracks.az.ranked, source.tracks.az.poets, source.tracks.fa.ranked, source.tracks.fa.poets];

function list() {
  document.getElementById('rank').innerHTML = ranked.map((a, i) => `<li><button type="button" data-slug="${esc(a.slug)}" style="--c:var(--c-${a.era})"><span class="k">${i + 1}</span><span class="who"><i aria-hidden="true"></i><span>${esc(L(a))}</span></span><span class="v">${nf(a.distinct)}</span></button></li>`).join('');
  document.querySelectorAll('.rank button').forEach((b) => b.onclick = () => {
    const a = ranked.find((x) => x.slug === b.dataset.slug);
    if (!shown.has(a.era)) { shown = new Set(ERAS); controls(); }
    select(a);
    wrap.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'center' });
  });
  const rest = data.authors.filter((a) => !a.ranked && a.words >= 1000);
  const tiny = data.authors.filter((a) => !a.ranked && a.words < 1000).length;
  document.getElementById('unrankedH').textContent = t('unrankedH')(data.poets - data.ranked, nf(data.n));
  document.getElementById('unranked').innerHTML = rest.map((a) => `<a href="${KX()}/authors/${encodeURIComponent(a.slug)}">${esc(L(a))}</a> <small>${nf(a.words)}</small>`).join(' · ')
    + (tiny ? ` · <span>+ ${nf(tiny)} (&lt; ${nf(1000)})</span>` : '');
}

// The game: two poets, the reader picks; a streak kept for this visit only
let pair = null, answered = false, streak = 0, best = 0;
function newPair() {
  let a, b;
  do { a = ranked[Math.floor(Math.random() * ranked.length)]; b = ranked[Math.floor(Math.random() * ranked.length)]; }
  while (a === b || Math.abs(a.distinct - b.distinct) < 60 || (pair && (pair.includes(a) || pair.includes(b))));
  pair = [a, b]; answered = false;
  document.getElementById('verdict').textContent = '';
  renderPair();
  document.getElementById('next').hidden = true;
}
function renderPair() {
  const top = Math.max(...ranked.map((a) => a.distinct));
  document.getElementById('pair').innerHTML = pair.map((a, i) => `<button type="button" class="pick" data-i="${i}" aria-label="${esc(t('pickLabel')(L(a)))}"><span class="nm">${esc(L(a))}</span><span class="yrs">${esc([years(a), t('eras')[a.era]].filter(Boolean).join(' · '))}</span><span class="meter" aria-hidden="true"><b data-w="${(a.distinct / top * 100).toFixed(1)}"></b></span><span class="n"></span></button>`).join('');
  document.querySelectorAll('.pick').forEach((b) => b.onclick = () => answer(+b.dataset.i));
  if (answered) reveal(answered.choice, false);
}
function answer(i) {
  if (answered) return;
  answered = { choice: i };
  const [a, b] = pair, win = a.distinct > b.distinct ? 0 : 1, ok = i === win;
  streak = ok ? streak + 1 : 0; best = Math.max(best, streak);
  answered.ok = ok;
  reveal(i, true);
  const w = pair[win], l = pair[1 - win];
  document.getElementById('verdict').textContent = `${ok ? t('right') : t('wrong')} ${t('more')(L(w), nf(w.distinct), L(l), nf(l.distinct), nf(w.distinct - l.distinct))}`;
  const s = document.getElementById('streak');
  s.textContent = streak; document.getElementById('best').textContent = best;
  if (ok) { s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); }
  const next = document.getElementById('next');
  next.hidden = false; next.focus();
}
function reveal(i, animate) {
  const win = pair[0].distinct > pair[1].distinct ? 0 : 1;
  document.querySelectorAll('.pick').forEach((b, k) => {
    b.disabled = true;
    b.classList.add(k === win ? 'win' : 'lose');
    if (k === i) b.classList.add('chosen');
    b.querySelector('.n').textContent = `${nf(pair[k].distinct)} ${t('distinct')}`;
    const bar = b.querySelector('.meter b');
    if (!animate) bar.style.transition = 'none';
    requestAnimationFrame(() => { bar.style.width = `${bar.dataset.w}%`; });
  });
}
document.getElementById('next').onclick = () => { newPair(); document.querySelector('.pick')?.focus(); };


// Over time: every poet with a sample of 2,000+ words on the year of birth, and the period's pooled share as a line
let binW = 100, tPinned = null;
const tsvg = document.getElementById('tchart'), tinfo = document.getElementById('tinfo');
const ordinal = (c) => lang === 'en' ? c + (c % 10 === 1 && c !== 11 ? 'st' : c % 10 === 2 && c !== 12 ? 'nd' : c % 10 === 3 && c !== 13 ? 'rd' : 'th') : c;
const binLabel = (lo) => binW === 100 ? (lang === 'en' ? `${ordinal(lo / 100 + 1)} c.` : lang === 'ru' ? `${lo / 100 + 1} в.` : `${lo / 100 + 1}-ci əsr`) : `${lo}–${lo + 49}`;
const tel = (name, attrs, parent = tsvg) => el(name, attrs, parent);
function drawTime() {
  const sec = document.getElementById('time');
  const pts = (source?.tracks.az.time ?? []);
  sec.hidden = !pts.length;
  if (!pts.length) return;
  const nT = 2000;
  document.getElementById('time-lede').textContent = t('timeLede')(nf(nT), pts.length);
  document.getElementById('time-note').textContent = t('tNote');
  document.querySelectorAll('[data-bin]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.bin === binW));
  const W = Math.max(280, tsvg.parentNode.clientWidth), small = W < 560, H = small ? 340 : 420;
  const m = { l: small ? 34 : 44, r: 14, t: 24, b: 38 };
  const lo = Math.floor((Math.min(...pts.map((p) => p.year)) - 10) / 50) * 50, hi = 2000;
  const x = (v) => m.l + (v - lo) / (hi - lo) * (W - m.l - m.r);
  const top = Math.ceil(Math.max(...pts.map((p) => p.loan)) * 10) / 10;
  const y = (v) => H - m.b - v / top * (H - m.t - m.b);
  tsvg.replaceChildren();
  tsvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  tsvg.setAttribute('aria-label', t('timeH'));
  const ax = tel('g', { class: 'axis' });
  for (let v = 0; v <= top + 1e-9; v += .1) {
    tel('line', { class: v ? 'grid' : '', x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }, ax);
    tel('text', { x: m.l - 6, y: y(v) + 4, 'text-anchor': 'end' }, ax).textContent = `${Math.round(v * 100)}%`;
  }
  for (let v = Math.ceil(lo / (small ? 200 : 100)) * (small ? 200 : 100); v <= hi; v += small ? 200 : 100) {
    tel('line', { x1: x(v), x2: x(v), y1: H - m.b, y2: H - m.b + 4 }, ax);
    tel('text', { x: x(v), y: H - m.b + 16, 'text-anchor': 'middle' }, ax).textContent = v;
  }
  tel('text', { class: 'axis-title', x: W - m.r, y: H - 2, 'text-anchor': 'end' }, ax).textContent = t('tAxis');
  tel('text', { class: 'axis-title', x: m.l, y: 10 }, ax).textContent = t('tY');
  // Pooled share by period: all words of the period's poets together
  const bins = new Map();
  for (const p of pts) {
    const b = Math.floor(p.year / binW) * binW;
    const r = bins.get(b) ?? { lo: b, hits: 0, n: 0, k: 0 };
    r.hits += p.loan * p.n; r.n += p.n; r.k++;
    bins.set(b, r);
  }
  const line = [...bins.values()].sort((a, b) => a.lo - b.lo).map((b) => ({ ...b, cx: x(b.lo + binW / 2), cy: y(b.hits / b.n), v: b.hits / b.n }));
  tel('polyline', { class: 'pool', points: line.map((b) => `${b.cx},${b.cy}`).join(' ') });
  const rad = small ? 3.5 : 5;
  for (const p of pts) {
    const c = tel('circle', { class: `dot${p.approx ? ' approx' : ''}${tPinned === p ? ' on' : ''}`, cx: x(p.year), cy: y(p.loan), r: rad, 'data-slug': p.slug });
    c.style.setProperty('--c', `var(--c-${p.era})`);
    c.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') info(p); });
    c.addEventListener('click', () => { tPinned = tPinned === p ? null : p; info(tPinned); drawTime(); });
  }
  for (const b of line) {
    const g = tel('circle', { class: `poolp${b.k < 3 ? ' thin' : ''}`, cx: b.cx, cy: b.cy, r: small ? 4 : 5 });
    g.addEventListener('pointerenter', () => { tinfo.innerHTML = t('tBin')(binLabel(b.lo), pct(b.v), b.k, nf(b.n)); });
    g.addEventListener('click', () => { tinfo.innerHTML = t('tBin')(binLabel(b.lo), pct(b.v), b.k, nf(b.n)); });
    if (binW === 100 || !small) tel('text', { class: 'poolt', x: b.cx, y: b.cy - 9, 'text-anchor': 'middle' }, tsvg).textContent = pct(b.v);
  }
  if (tPinned) info(tPinned); else if (!tinfo.innerHTML) tinfo.textContent = '';
  // The ends of the scale: poets with a sample of 5,000 words or more
  const solid = pts.filter((p) => p.n >= 5000).sort((a, b) => a.loan - b.loan);
  const li = (p) => `<li><span><i class="dotc" style="--c:var(--c-${p.era})"></i><a href="${KX()}/authors/${encodeURIComponent(p.slug)}">${esc(L(p))}</a> <small>${p.year}${p.approx ? '?' : ''}</small></span><span class="v">${pct(p.loan)}</span></li>`;
  document.getElementById('turkic').innerHTML = solid.slice(0, 10).map(li).join('');
  document.getElementById('persian').innerHTML = solid.slice(-10).reverse().map(li).join('');
}
function info(p) { tinfo.innerHTML = p ? t('tInfo')(esc(L(p)), p.year, pct(p.loan), nf(p.n), p.approx) : ''; }
document.querySelectorAll('[data-bin]').forEach((b) => b.onclick = () => { binW = +b.dataset.bin; drawTime(); });
tsvg.addEventListener('pointerleave', () => info(tPinned));

function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('doc');
  document.querySelectorAll('[data-i18n]:not([data-fn])').forEach((e) => e.textContent = t(e.dataset.i18n));
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  document.querySelectorAll('[data-keep-lang]').forEach((a) => { const u = new URL(a.getAttribute('href'), location.href); if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); a.href = u.pathname + u.search; });
  if (!data) return;
  document.getElementById('lede').textContent = t('lede')(nf(data.n), ...counts());
  document.getElementById('method').innerHTML = t('method')(nf(data.n), ...counts());
  document.getElementById('foot').innerHTML = t('foot')(data.built);
  document.querySelector('[data-i18n="gameQ"]').textContent = t('gameQ')(lc(t(track === 'fa' ? 'tFa' : 'tAz')));
  controls(); list(); draw(); drawTime();
  if (pinned) showCard(pinned);
  if (pair) {
    renderPair();
    if (answered) { const win = pair[0].distinct > pair[1].distinct ? 0 : 1, w = pair[win], l = pair[1 - win];
      document.getElementById('verdict').textContent = `${answered.ok ? t('right') : t('wrong')} ${t('more')(L(w), nf(w.distinct), L(l), nf(l.distinct), nf(w.distinct - l.distinct))}`; }
  }
}
document.querySelectorAll('[data-lang]').forEach((b) => b.onclick = () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('lang', lang); } catch {}
  const u = new URL(location.href);
  if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang);
  history.replaceState(null, '', u);
  applyLang();
});

let resizeTimer;
addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { draw(); drawTime(); if (pinned) showCard(pinned); }, 120); });

applyLang();
fetch('data/vocab.json').then((r) => r.json()).then((d) => {
  source = d;
  setTrack('az');
});
})();
