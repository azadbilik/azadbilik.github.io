import { createGraph } from '/shared/graph.js';
(() => {
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = () => matchMedia('(max-width: 48rem)').matches;
const $ = (id) => document.getElementById(id);

const LANGS = ['az', 'ru', 'en'];
let lang = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem('lang'); if (LANGS.includes(s)) return s; } catch {}
  return 'az';
})();
const nf = (v) => {
  const s = new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'en-GB').format(v);
  return lang === 'az' ? s.replace(/[,.]/g, (c) => (c === ',' ? '\u202F' : ',')) : s;
};

const T = {
  az: {
    doc: 'Nəzirə şəbəkəsi: klassik şairlər kimə cavab yazıb · Azad Bilik', title: 'Nəzirə şəbəkəsi', sub: 'Kim kimin şeirinə cavab yazıb?', library: 'Kitabxana',
    lede: (p, k, a) => `Klassik şairlər bir-birinə şeirlə cavab verib: nəzirə, təxmis, cavab. kitabxana.az-dakı ${p} şeirdə bu izləri üç yolla axtardıq: başlıqda adı çəkilən şair, sözbəsöz gətirilən sətirlər, eyni rədif və qafiyə. Burada ${a} şair arasında ${k} əlaqə var. Sol tərəfdə köhnə şair, sağda ona cavab yazan.`,
    netH: 'Cavab şeirlərinin şəbəkəsi', poets: 'Şairlər', poems: 'Şeirlər',
    tA: 'Adı çəkilib və ya sətirləri gətirilib', tB: 'Eyni rədif və qafiyə: güclü', tC: 'Eyni rədif və qafiyə: zəif',
    era: ['XIV–XV əsr', 'XVI–XVII', 'XVIII', 'XIX', 'XX əsrin ilk yarısı', '1950-dən'],
    graphT: (m, n, e) => `${m === 'poets' ? 'Şairlər' : 'Şeirlər'}: ${n} düyün, ${e} əlaqə`,
    hint: 'Köhnə şairlər solda, sonrakılar sağda (doğum ilinə görə, təxmini). Düyünün üstünə gəlin: əlaqələri işıqlanır; toxunun: cavablar açılır. Ox cavab yazandan cavab verilənə gedir; qırıq xətt: şairlər eyni dövrdəndir, istiqamət bəlli deyil. Düyünün ölçüsü: neçə şair ona cavab yazıb. Təkərlə və ya iki barmaqla yaxınlaşdırın; düyünləri sürüşdürmək olar.',
    tipPoet: (n, a, b) => `${n ? `${n} şair cavab yazıb` : 'cavab alınmayıb'}${b ? ` · ${b} şairə cavab yazıb` : ''}`,
    tipPoem: (n) => (n ? `${n} şair cavab yazıb` : 'cavab alınmayıb'),
    open: 'kitabxana.az-da', pick: 'Şəbəkədə bir şair, şeir və ya xətt seçin.',
    answered: 'Ona cavab yazanlar', answers: 'Cavab yazdığı şairlər', answeredP: 'Bu şeirə cavab', answersP: 'Bu şeir cavab verir',
    nobody: 'Bu səviyyədə yoxdur.', pairsH: (n) => `${n} şeir əlaqəsi`,
    model: 'Əsas şeir (köhnə)', reply: 'Cavab şeiri', quoted: (n, of) => `Əsas şeirin ${of} sətrindən ${n}-i burada sözbəsöz gətirilib:`,
    mA: 'adı çəkilib', mQ: 'sətirlər gətirilib', mF: 'rədif və qafiyə', mFw: 'rədif və qafiyə (zəif)',
    nameNote: (h) => `Başlıq: <b>${esc(h)}</b>`,
    endNote: (m, r, c, sh, und) => `Eyni son: <b>${m}</b> hərf (rədif təxminən ${r}, qafiyə ${m - r}). Kitabxanada bu cür bitən ${c} şeir var${sh ? `, ${sh} qafiyə sözü ortaqdır` : ''}.${und ? ' Şairlər eyni dövrdəndir: istiqamət bəlli deyil.' : ''}`,
    namedOnly: 'Başlıqda adı çəkilib, hansı şeirə cavab olduğu tapılmayıb', namedFrom: (a, h) => `<b>${esc(a)}</b>: «${esc(h)}»`,
    rankH: 'Ən çox cavab alanlar', rankNote: (t) => `Sayılan: ${t}. Eyni dövrdən olan şairlər sayılmır. Sıralama seçilmiş dəlil növlərinə görə dəyişir.`,
    rPoets: 'Şairlər: neçə şair cavab yazıb', rPoems: 'Şeirlər: neçə şair cavab yazıb', rAns: 'Ən çox cavab yazanlar: neçə şairə',
    methodH: 'Necə tapılıb',
    method: (s) => `
<p>Mətnlər: kitabxana.az-da oxucunun gördüyü, orijinalı Azərbaycan dilində (latın əlifbası) olan ${nf(s.poems)} şeir. Fars dilindəki şeirlər, nəsr və tərcümələr daxil deyil. Hər şairin tarixi: doğum ili, yoxdursa ölüm ili − 55, yoxdursa şeirlərinin illərinin ortası − 25. Cavab yazan həmişə sonrakı şairdir; fərq 8 ildən azdırsa istiqamət bəlli sayılmır.</p>
<ol>
<li><b>Adı çəkilib.</b> Başlıqda (və ya şeirin altındakı kursiv qeyddə) «nəzirə, təxmis, təsdis, tərbi, beştətmə, bənzətmə, tətəbbö, cavab» sözü ilə bərabər başqa şairin adı və ya təxəllüsü. Şair tapılır; şeirin özü sətir və ya qafiyə üzrə uyğun gəlirsə, şeir də tapılır.</li>
<li><b>Sətirlər gətirilib.</b> Təxmis və müxəmməs özgə şeirin sətirlərini olduğu kimi saxlayır. Normallaşdırılmış (hərf kiçildilir, ə→e, ş→s və s.) ən azı 3 sözlük sətirlər müxtəlif şairlərin şeirlərində axtarılır; ən azı 3 ortaq sətir, əsas şeirin ən azı 30%-i. Eyni mətnin iki adda təkrarı (hər iki tərəfdə 60%-dən çox) və aşıq deyişmələri çıxarılır.</li>
<li><b>Eyni rədif və qafiyə.</b> İkibeytlik bənd quruluşlu şeirdə (qəzəl, qəsidə) hər ikinci sətrin sonunda ən azı 70% təkrarlanan sonluq tapılır. İki şairin şeirləri eyni 4+ hərflik sonluğu paylaşırsa, rədif (təkrarlanan söz) üstəgəl ən azı 2 qafiyə hərfi uyğun gəlirsə və sətirlərin hecaları ±2 daxilindədirsə, namizəd sayılır. Güclü: 9+ hərf və kitabxanada bu cür bitən ən çox 4 şeir, ya da 7+ hərf, ən çox 6 şeir və ≥2 ortaq qafiyə sözü. Zəif: 6+ hərf, ən çox 12 şeir.</li>
</ol>
<p>Əlyazma ilə yoxlama (mən özüm oxudum, müstəqil ikinci oxucu yoxdur):</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Üsul</th><th>Əlaqə</th><th>Yoxlanıb</th><th>Nəticə</th></tr></thead><tbody>
<tr><td>Adı çəkilib</td><td class="n">${s.nE}</td><td class="n">hamısı</td><td>Qayda əvvəl 20 başlıq tapdı, 3-ü səhv idi (ad cavab verilən şair deyil); ayrıca istisna kimi çıxarıldı, qalan ${s.nE} doğrudur.</td></tr>
<tr><td>Sətirlər gətirilib</td><td class="n">${s.nQ}</td><td class="n">hamısı</td><td>İlk keçiddə 17 əlaqə, ~7-si doğru. İstiqamət (tarixə görə), deyişmə və eyni mahnının variantlarına qaydalar əlavə edildikdən sonra ${s.nQ}/${s.nQ} doğru. Qaydalar həmin nümunə üzərində qurulub, ona görə bu müstəqil dəqiqlik deyil. Üsul çox az şey tapır: sətirlər çox vaxt bir qədər dəyişir.</td></tr>
<tr><td>Rədif və qafiyə: güclü</td><td class="n">${s.nB}</td><td class="n">40 təsadüfi</td><td>35 aydın nəzirə cütü (eyni rədif və qafiyə, eyni hecalar), 4 zəif (sonluq ortaqdır, ancaq çox yayılmış quruluşdur), 1 xəta (başlıq sətri bənd kimi oxunub). Yəni 88% aydın, 97% ən azı zəif doğru.</td></tr>
<tr><td>Rədif və qafiyə: zəif</td><td class="n">${s.nC}</td><td class="n">40 təsadüfi</td><td>6 aydın, 33 zəif (çox yayılmış rədif, qısa qafiyə), 1 təsadüf. Çoxu bəlkə təsadüfdür, ona görə varsayılan olaraq gizlədilib.</td></tr>
</tbody></table></div>
<p>Nə deməli deyil: eyni rədif və qafiyə şeirin cavab olduğunu <i>sübut etmir</i>, yalnız nəzirənin formal əlamətini göstərir (vəzn yoxlanmayıb, yalnız hecaların sayı). Bir neçə şeir eyni sonluğu paylaşanda hamısı bir-birinə bağlanır, halbuki əsl nümunə bunlardan yalnız biri ola bilər. Kitabxana klassik şairlərin hamısını əhatə etmir, buna görə «ən çox cavab alan» kitabxanadakı şeirlərə görədir.</p>
<p>Mənbələr və lisenziyalar: şeirlərin mətnləri kitabxana.az-dadır (hər mətnin mənbəyi orada göstərilib; burada yalnız başlıq və ilk iki sətir göstərilir). Cavab əlaqələri (<code>data/nezire.json</code>) CC0. Qrafik: sigma.js 3, graphology, ForceAtlas2 (MIT).</p>`,
    foot: (d) => `Məlumat CC0, mətnlər kitabxana.az-dadır. Tikilib: ${d}. Qayda və qurma əmri: <a href="https://github.com/azadbilik/azadbilik.github.io/tree/main/sebeke/nezire">README</a>.`,
  },
  ru: {
    doc: 'Сеть назире: кому отвечали классические поэты · Azad Bilik', title: 'Сеть назира', sub: 'Кто кому отвечал стихами', library: 'Китабхана',
    lede: (p, k, a) => `Классики отвечали друг другу стихами: назира, тахмис, ответ. В ${p} стихотворениях Китабханы мы искали эти следы тремя способами: имя поэта в заглавии, строки, дословно взятые из чужого стихотворения, одинаковые редиф и кафия. Здесь ${k} связей между ${a} поэтами. Слева старший поэт, справа тот, кто ему ответил.`,
    netH: 'Сеть ответных стихотворений', poets: 'Поэты', poems: 'Стихи',
    tA: 'Назван в заглавии или строки взяты', tB: 'Те же редиф и кафия: сильное', tC: 'Те же редиф и кафия: слабое',
    era: ['XIV–XV вв.', 'XVI–XVII', 'XVIII', 'XIX', 'первая половина XX', 'с 1950'],
    graphT: (m, n, e) => `${m === 'poets' ? 'Поэты' : 'Стихи'}: ${n} узлов, ${e} связей`,
    hint: 'Старшие поэты слева, поздние справа (по году рождения, приблизительно). Наведите на узел — подсветятся его связи; коснитесь — откроются ответы. Стрелка идёт от ответившего к тому, кому ответили; пунктир: поэты одного времени, направление неизвестно. Размер узла: сколько поэтов ему ответили. Колесо или два пальца — масштаб; узлы можно перетаскивать.',
    tipPoet: (n, a, b) => `${n ? `ответили: ${n}` : 'ответов нет'}${b ? ` · сам ответил ${b}` : ''}`,
    tipPoem: (n) => (n ? `ответили: ${n}` : 'ответов нет'),
    open: 'на kitabxana.az', pick: 'Выберите поэта, стихотворение или линию.',
    answered: 'Ему отвечали', answers: 'Кому он отвечал', answeredP: 'Ответы на это стихотворение', answersP: 'Это стихотворение отвечает на',
    nobody: 'На этом уровне никого.', pairsH: (n) => `Пар стихотворений: ${n}`,
    model: 'Образец (более ранний)', reply: 'Ответ', quoted: (n, of) => `Из ${of} строк образца здесь дословно ${n}:`,
    mA: 'назван', mQ: 'строки взяты', mF: 'редиф и кафия', mFw: 'редиф и кафия (слабо)',
    nameNote: (h) => `Заглавие: <b>${esc(h)}</b>`,
    endNote: (m, r, c, sh, und) => `Одинаковое окончание: <b>${m}</b> букв (редиф примерно ${r}, кафия ${m - r}). В библиотеке так оканчиваются ${c} стихотворений${sh ? `, общих рифмующихся слов: ${sh}` : ''}.${und ? ' Поэты одного времени: направление неизвестно.' : ''}`,
    namedOnly: 'Назван в заглавии, но на какое стихотворение ответ, не найдено', namedFrom: (a, h) => `<b>${esc(a)}</b>: «${esc(h)}»`,
    rankH: 'Кому отвечали чаще всего', rankNote: (t) => `Считается: ${t}. Поэты одного времени не считаются. Рейтинг меняется с выбранными видами доказательств.`,
    rPoets: 'Поэты: сколько поэтов ответили', rPoems: 'Стихи: сколько поэтов ответили', rAns: 'Кто отвечал чаще: скольким поэтам',
    methodH: 'Как найдено',
    method: (s) => `
<p>Тексты: ${nf(s.poems)} стихотворений на азербайджанском (латиница), которые читатель видит на kitabxana.az. Персидские стихи, проза и переводы не входят. Время поэта: год рождения, иначе год смерти − 55, иначе середина лет его стихов − 25. Отвечает всегда более поздний поэт; если разница меньше 8 лет, направление считается неизвестным.</p>
<ol>
<li><b>Назван.</b> В заглавии (или в курсивной пометке под ним) слово «назира, тахмис, тасдис, тарби, бештетме, бензетме, тетеббё, джаваб» и рядом имя или псевдоним другого поэта. Поэт находится; само стихотворение находится, если совпадают строки или рифма.</li>
<li><b>Строки взяты.</b> Тахмис и мухаммас хранят чужие строки дословно. Строки из 3+ слов (нормализованные: строчные, ə→e, ş→s и т. д.) ищутся в стихах разных поэтов: не менее 3 общих строк и не менее 30% образца. Один и тот же текст под двумя именами (более 60% с обеих сторон) и ашугские состязания отбрасываются.</li>
<li><b>Те же редиф и кафия.</b> В стихах из двустиший (газель, касыда) ищется окончание, общее для 70% и более чётных строк. Пара-кандидат: общее окончание не короче 4 букв, редиф (повторяющиеся слова) плюс не менее 2 букв кафии, число слогов в строке отличается не более чем на 2. Сильное: 9+ букв и так оканчиваются не более 4 стихотворений, либо 7+ букв, не более 6 стихотворений и 2 общих рифмующихся слова. Слабое: 6+ букв, не более 12 стихотворений.</li>
</ol>
<p>Проверка вручную (читал я сам, второго независимого читателя нет):</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Способ</th><th>Связей</th><th>Проверено</th><th>Итог</th></tr></thead><tbody>
<tr><td>Назван</td><td class="n">${s.nE}</td><td class="n">все</td><td>Правило сначала нашло 20 заглавий, 3 были ошибочными (имя не того, кому отвечают); они вынесены в исключения, остальные ${s.nE} верны.</td></tr>
<tr><td>Строки взяты</td><td class="n">${s.nQ}</td><td class="n">все</td><td>Сначала 17 связей, верных около 7. После правил (направление по датам, состязания, варианты одной песни) ${s.nQ} из ${s.nQ} верны. Правила подобраны на этой же выборке, поэтому это не независимая точность. Способ находит мало: строки часто слегка меняются.</td></tr>
<tr><td>Редиф и кафия: сильное</td><td class="n">${s.nB}</td><td class="n">40 случайных</td><td>35 ясных пар назира (те же редиф, кафия и слоги), 4 слабых (окончание общее, но оборот очень частый), 1 ошибка (заглавная строка прочитана как строфа). 88% ясных, 97% хотя бы слабых.</td></tr>
<tr><td>Редиф и кафия: слабое</td><td class="n">${s.nC}</td><td class="n">40 случайных</td><td>6 ясных, 33 слабых (частый редиф, короткая кафия), 1 совпадение. Многое, вероятно, случайно, поэтому по умолчанию скрыто.</td></tr>
</tbody></table></div>
<p>Что это не значит: одинаковые редиф и кафия <i>не доказывают</i>, что стихотворение ответ, а лишь формальный признак назира (размер не проверялся, только число слогов). Когда окончание есть у нескольких стихов, все они связаны друг с другом, хотя настоящий образец может быть один. Библиотека не охватывает всех классиков, поэтому «чаще всего отвечали» относится к стихам в ней.</p>
<p>Источники и лицензии: тексты стихов на kitabxana.az (источник каждого указан там; здесь только заглавие и первые две строки). Данные о связях (<code>data/nezire.json</code>) CC0. Граф: sigma.js 3, graphology, ForceAtlas2 (MIT).</p>`,
    foot: (d) => `Данные CC0, тексты на kitabxana.az. Собрано: ${d}. Правила и команда сборки: <a href="https://github.com/azadbilik/azadbilik.github.io/tree/main/sebeke/nezire">README</a>.`,
  },
  en: {
    doc: 'The nazira network: which poets answered whom · Azad Bilik', title: 'The answer-poem network', sub: 'Who answered whose poem', library: 'Kitabxana',
    lede: (p, k, a) => `Classical poets answered each other in verse: nazīra, takhmīs, replies. In the ${p} poems of the kitabxana.az library we looked for the traces three ways: a poet named in a title, lines quoted word for word, the same radif and qafiya. Here are ${k} links between ${a} poets. The older poet is on the left, the one who answered on the right.`,
    netH: 'The network of answer poems', poets: 'Poets', poems: 'Poems',
    tA: 'Named in a title or lines quoted', tB: 'Same radif and qafiya: strong', tC: 'Same radif and qafiya: weak',
    era: ['14th–15th c.', '16th–17th', '18th', '19th', 'early 20th', 'from 1950'],
    graphT: (m, n, e) => `${m === 'poets' ? 'Poets' : 'Poems'}: ${n} nodes, ${e} links`,
    hint: 'Older poets to the left, later ones to the right (by birth year, loosely). Hover a node to light up its links; click it to open the answers. Arrows run from the poet who answered to the poet answered; a dashed line: poets of one time, direction unknown. Node size: how many poets answered it. Wheel or pinch to zoom; drag a node to move it.',
    tipPoet: (n, a, b) => `${n ? `answered by ${n}` : 'no answers'}${b ? ` · answered ${b}` : ''}`,
    tipPoem: (n) => (n ? `answered by ${n} poets` : 'no answers'),
    open: 'on kitabxana.az', pick: 'Pick a poet, a poem or a line in the network.',
    answered: 'Answered by', answers: 'Answered', answeredP: 'Answers to this poem', answersP: 'This poem answers',
    nobody: 'Nobody at this level.', pairsH: (n) => `${n} poem pair${n === 1 ? '' : 's'}`,
    model: 'The model (older)', reply: 'The answer', quoted: (n, of) => `${n} of the model’s ${of} lines are quoted here word for word:`,
    mA: 'named', mQ: 'lines quoted', mF: 'radif and qafiya', mFw: 'radif and qafiya (weak)',
    nameNote: (h) => `Title: <b>${esc(h)}</b>`,
    endNote: (m, r, c, sh, und) => `Same ending: <b>${m}</b> letters (radif about ${r}, qafiya ${m - r}). ${c} poems in the library end this way${sh ? `; ${sh} rhyme words in common` : ''}.${und ? ' The poets are of one time: the direction is unknown.' : ''}`,
    namedOnly: 'Named in a title, but the poem it answers was not found', namedFrom: (a, h) => `<b>${esc(a)}</b>: “${esc(h)}”`,
    rankH: 'Most answered', rankNote: (t) => `Counted: ${t}. Poets of one time are not counted. The ranking follows the kinds of evidence switched on above.`,
    rPoets: 'Poets: how many poets answered', rPoems: 'Poems: how many poets answered', rAns: 'Who answered most: how many poets',
    methodH: 'How it was found',
    method: (s) => `
<p>Texts: the ${nf(s.poems)} poems readers can see on kitabxana.az whose original is Azerbaijani in the Latin script. Persian verse, prose and translations are left out. A poet’s date: the birth year, else death − 55, else the median year of their dated poems − 25. The later poet is the one who answers; within 8 years the direction counts as unknown.</p>
<ol>
<li><b>Named.</b> A title (or an italic note under it) with one of «nəzirə, təxmis, təsdis, tərbi, beştətmə, bənzətmə, tətəbbö, cavab» beside another poet’s name or pen name. That finds the poet; the poem itself is found when its lines or its rhyme match.</li>
<li><b>Lines quoted.</b> A təxmis or müxəmməs keeps another poem’s lines unchanged. Lines of 3+ words (normalised: lower case, ə→e, ş→s and so on) are looked up across poems of different poets: at least 3 shared lines, at least 30% of the model. The same text under two names (over 60% on both sides) and aşıq debates are dropped.</li>
<li><b>Same radif and qafiya.</b> In poems made of two-line stanzas (ghazal, qasida) the ending shared by 70% or more of the even lines is found. A candidate pair: a shared ending of 4+ letters, the radif (the repeated words) plus at least 2 letters of the qafiya, and syllables per line within ±2. Strong: 9+ letters and at most 4 poems end this way, or 7+ letters, at most 6 poems and 2 rhyme words in common. Weak: 6+ letters, at most 12 poems.</li>
</ol>
<p>Checked by hand (I read them myself; there is no independent second reader):</p>
<div class="scroll"><table class="tbl"><thead><tr><th>Method</th><th>Links</th><th>Checked</th><th>Result</th></tr></thead><tbody>
<tr><td>Named</td><td class="n">${s.nE}</td><td class="n">all</td><td>The rule first found 20 titles, 3 wrong (the name is not the poet answered); they are listed as exceptions, the other ${s.nE} are right.</td></tr>
<tr><td>Lines quoted</td><td class="n">${s.nQ}</td><td class="n">all</td><td>First pass: 17 links, about 7 right. After rules for direction (by date), debates and variants of one song: ${s.nQ} of ${s.nQ} right. The rules were tuned on this very sample, so it is not an independent precision. The method finds little: quoted lines are often changed a little.</td></tr>
<tr><td>Radif and qafiya: strong</td><td class="n">${s.nB}</td><td class="n">40 at random</td><td>35 clear nazīra pairs (same radif, qafiya and syllables), 4 weak (a shared ending, but a very common frame), 1 error (a heading line read as a stanza). 88% clear, 97% at least weak.</td></tr>
<tr><td>Radif and qafiya: weak</td><td class="n">${s.nC}</td><td class="n">40 at random</td><td>6 clear, 33 weak (a common radif, a short qafiya), 1 coincidence. Much of it is probably chance, so it is off by default.</td></tr>
</tbody></table></div>
<p>What this does not say: the same radif and qafiya do <i>not prove</i> that a poem is an answer; they show the formal mark of a nazīra (the metre is not checked, only the syllable count). When several poems share an ending they are all linked to each other, though the real model may be one. The library does not hold every classical poet, so «most answered» means among the poems in it.</p>
<p>Sources and licences: the poems’ texts are on kitabxana.az (each text’s source is given there; here only the title and the first two lines are shown). The links data (<code>data/nezire.json</code>) is CC0. Graph: sigma.js 3, graphology, ForceAtlas2 (MIT).</p>`,
    foot: (d) => `Data CC0, texts on kitabxana.az. Built: ${d}. Rules and rebuild command: <a href="https://github.com/azadbilik/azadbilik.github.io/tree/main/sebeke/nezire">README</a>.`,
  },
};
const t = (k) => T[lang][k];
const KX = () => `https://kitabxana.az${lang === 'az' ? '' : '/' + lang}`;
const nameOf = (p) => p[lang] || p.az;

// ---- data
let D, poets, poems, plinks, named;
const ERA = [[1500, 'var(--k14)'], [1700, 'var(--k16)'], [1800, 'var(--k18)'], [1900, 'var(--k19)'], [1950, 'var(--k20)'], [9999, 'var(--k21)']];
const eraOf = (d) => ERA.findIndex(([lim]) => (d ?? 1870) < lim);
const colour = (d) => ERA[eraOf(d)][1];

let mode = 'poets';
const tiers = { A: true, B: true, C: false };
let sel = null;          // { k: 'poet'|'poem'|'edge', id }
let built = null;        // the drawn graph

function prepare(d) {
  D = d; poets = d.poets; poems = d.poems; named = d.named;
  plinks = d.links.map((l, i) => ({ ...l, i, pa: poems[l.a].p, pb: poems[l.b].p, und: l.k.f?.und && !l.k.q && !l.k.e ? 1 : 0 }));
}
const active = () => plinks.filter((l) => tiers[l.tier]);
const tierName = (l) => (l.tier === 'C' ? 'mFw' : 'mF');

// Poet-level edges, from the answering poet to the poet answered, over the given tiers
function poetEdges(on = tiers) {
  const m = new Map();
  const add = (a, b, kind, extra) => {
    const key = `${a}>${b}`;
    const e = m.get(key) ?? m.set(key, { id: key, from: a, to: b, source: a, target: b, links: [], named: [], und: true, tiers: new Set() }).get(key);
    if (kind === 'l') { e.links.push(extra); e.tiers.add(extra.tier); if (!extra.und) e.und = false; }
    else { e.named.push(extra); e.tiers.add('A'); if (!extra.und) e.und = false; }
  };
  for (const l of plinks) if (on[l.tier]) add(l.pa, l.pb, 'l', l);
  if (on.A) for (const n of named) { const pa = poems[n.a].p; if (n.rev) add(n.to, pa, 'n', n); else add(pa, n.to, 'n', n); }
  return [...m.values()];
}
const ALL = { A: true, B: true, C: true };
const edgeKey = (e) => `${e.from}>${e.to}`;
const shownTiers = (e) => [...e.tiers].some((k) => tiers[k]);
const isWeak = (e) => e.tiers.size === 1 && e.tiers.has('C');
let poets_of = (x) => x;

// ---- the graph (shared/graph.js): every tier is laid out once, the checkboxes only hide
const stage = $('stage');
let G = null, ans = new Map(), by = new Map();
const posCache = {};
// the old centuries squeezed: nearly all the answering is later (1330 → 0, 1700 → .3, 2000 → 1)
const yearX = (d) => (d == null ? null : d < 1700 ? 0.3 * (d - 1330) / 370 : 0.3 + 0.7 * (d - 1700) / 300);
function counts() {
  ans = new Map(); by = new Map();
  for (const e of built.edges) {
    if (e.und || !shownTiers(e)) continue;
    (ans.get(e.to) ?? ans.set(e.to, new Set()).get(e.to)).add(poets_of(e.from));
    (by.get(e.from) ?? by.set(e.from, new Set()).get(e.from)).add(poets_of(e.to));
  }
}
const lab = (n) => (n.kind === 'poet' ? nameOf(poets[n.id]) : poems[n.id].t.replace(/^Qəzəl:\s*/, ''));
const nodeSize = (n) => (mode === 'poets' ? 3.8 + 2.6 * Math.sqrt(ans.get(n.id)?.size ?? 0) : 2.6 + 2.6 * Math.sqrt(ans.get(n.id)?.size ?? 0));
function build() {
  if (G) { posCache[G.mode] = G.positions(); G.destroy(); G = null; }
  let nodes, edges;
  if (mode === 'poets') {
    poets_of = (x) => x;
    edges = poetEdges(ALL);
    const ids = new Set(edges.flatMap((e) => [e.from, e.to]));
    nodes = [...ids].map((id) => ({ id, date: poets[id].date, kind: 'poet' }));
  } else {
    poets_of = (x) => poems[x].p;
    edges = plinks.map((l) => ({ id: `${l.a}>${l.b}`, from: l.a, to: l.b, source: l.a, target: l.b, link: l, und: l.und, tiers: new Set([l.tier]) }));
    const ids = new Set(edges.flatMap((e) => [e.from, e.to]));
    nodes = [...ids].map((id) => ({ id, date: poets[poems[id].p].date, kind: 'poem', poet: poems[id].p }));
  }
  built = { nodes, edges, byId: new Map(nodes.map((n) => [n.id, n])), byKey: new Map(edges.map((e) => [e.id, e])) };
  counts();
  const m = mode;
  G = createGraph(stage, {
    nodes, edges,
    label: lab, size: nodeSize, searchText: (n) => { const po = poets[n.kind === 'poet' ? n.id : n.poet]; return [po.az, po.ru, po.en].join(' '); }, color: (n) => colour(n.date), hollow: (n) => n.date == null,
    dashed: (e) => e.und, weak: isWeak, weight: (e) => (isWeak(e) ? 0.3 : 1 + 0.25 * Math.min(4, (e.links?.length ?? 1) - 1)),
    seedX: (n) => yearX(n.date ?? 1870), seedSpread: 2.4, positions: posCache[m],
    labelSize: 12, edgeAlpha: 0.3, curve: 0.16, stretch: m === 'poems' ? 2.2 : 1.5,
    tooltip: (n) => `<div class="tt"><b>${esc(lab(n))}</b><span>${mode === 'poets' ? esc(t('tipPoet')(ans.get(n.id)?.size ?? 0, 0, by.get(n.id)?.size ?? 0)) : `${esc(nameOf(poets[n.poet]))} · ${esc(t('tipPoem')(ans.get(n.id)?.size ?? 0))}`}</span></div>`,
    edgeTooltip: (e) => `<div class="tt"><b>${esc(lab(built.byId.get(e.from)))} → ${esc(lab(built.byId.get(e.to)))}</b></div>`,
    panel: $('detail'),
    onSelect: (f) => { sel = f ? (f.type === 'edge' ? { k: 'edge', id: f.id } : { k: mode === 'poets' ? 'poet' : 'poem', id: +f.id }) : null; renderDetail(); },
  });
  G.mode = m;
  filter();
  $('g-t').textContent = t('graphT')(mode, nodes.length, edges.length);
}
function filter() {
  if (!G) return;
  counts();
  G.setFilter(null, shownTiers);
  G.relabel();
  const vis = built.nodes.filter((n) => G.isVisible(n.id)).length, ne = built.edges.filter(shownTiers).length;
  $('g-t').textContent = t('graphT')(mode, vis, ne);
}
// a selection made from outside the graph (rankings, the card's lists)
function select(s) {
  if (!s) { G?.clear(); return; }
  if (s.k === 'edge') G.focusEdge(s.id); else G.focus(s.id);
}

// ---- evidence
function tail(line, m) {            // the last m letters of a line, as written
  let i = line.length, n = 0;
  while (i > 0 && n < m) { i--; if (/\p{L}/u.test(line[i])) n++; }
  return i;
}
const hl = (line, m) => { const i = tail(line, m); return `${esc(line.slice(0, i))}<mark>${esc(line.slice(i))}</mark>`; };
const clean = (s) => s.replace(/[“”«»"]/g, '').trim();
const kx = (slug) => `${KX()}/works/${slug}`;
const kxa = (slug) => `${KX()}/authors/${slug}`;

function side(h, p, body) {
  const po = poets[p.p];
  return `<div class="side"><h4>${esc(h)}</h4><div class="ti"><a href="${kx(p.slug)}" target="_blank" rel="noopener">${esc(p.t.replace(/^Qəzəl:\s*/, ''))}</a></div><div class="by"><a href="${kxa(po.slug)}" target="_blank" rel="noopener">${esc(nameOf(po))}</a>${po.born ? ` · ${po.born}${po.died ? `–${po.died}` : ''}` : ''}</div>${body}</div>`;
}
function pairHtml(l) {
  const A = poems[l.a], B = poems[l.b];
  const chips = [];
  if (l.k.e) chips.push(`<span class="chip A">${esc(t('mA'))}</span>`);
  if (l.k.q) chips.push(`<span class="chip A">${esc(t('mQ'))}</span>`);
  if (l.k.f) chips.push(`<span class="chip ${l.tier === 'B' ? 'B' : ''}">${esc(t(l.tier === 'C' ? 'mFw' : 'mF'))}</span>`);
  const f = l.k.f;
  const matla = (p) => `<div class="vs">${p.m.map((x) => `<div>${f ? hl(clean(x), f.m) : esc(clean(x))}</div>`).join('')}</div>`;
  let note = '';
  if (l.k.e) note += `<p class="nt">${t('nameNote')(l.k.e.head)}</p>`;
  if (l.k.q) note += `<p class="nt">${esc(t('quoted')(l.k.q.n, l.k.q.of))}</p><div class="vs">${l.k.q.ev.map((x) => `<div>${esc(clean(x))}</div>`).join('')}</div>`;
  if (f) note += `<p class="nt">${t('endNote')(f.m, f.r, f.c, f.sh, f.und)}</p>`;
  return `<div class="pair"><div class="chips">${chips.join('')}</div><div class="two">${side(t('model'), B, matla(B))}${side(t('reply'), A, matla(A))}</div>${note}</div>`;
}

// ---- detail panel
function renderDetail() {
  const el = $('detail');
  if (!sel) { el.innerHTML = ''; return; }
  const edges = built.edges.filter(shownTiers);
  const row = (label, sub, n, on, k, id) => `<li><button type="button" data-k="${k}" data-id="${esc(id)}" class="${on ? 'on' : ''}"><span>${label}${sub ? ` <small>${sub}</small>` : ''}</span><small>${n}</small></button></li>`;
  if (sel.k === 'edge') {
    const e = built.byKey.get(sel.id);
    if (!e) { el.innerHTML = ''; return; }
    el.innerHTML = edgeDetail(e);
    return;
  }
  if (sel.k === 'poet') {
    const p = poets[sel.id];
    const inE = edges.filter((e) => e.to === sel.id), outE = edges.filter((e) => e.from === sel.id);
    const list = (es, side2) => es.length ? `<ul>${es.map((e) => { const o = poets[side2 === 'from' ? e.from : e.to]; const n = e.links.length + e.named.length; return row(esc(nameOf(o)), e.und ? '≈' : '', n, false, 'edge', edgeKey(e)); }).join('')}</ul>` : `<p class="none">${esc(t('nobody'))}</p>`;
    el.innerHTML = `<div class="dh"><div><b>${esc(nameOf(p))}</b><span class="yrs">${p.born ? `${p.born}${p.died ? `–${p.died}` : ''}` : ''}</span></div><a href="${kxa(p.slug)}" target="_blank" rel="noopener">${esc(t('open'))} →</a></div>
      <div class="cols"><div><h3>${esc(t('answered'))} (${inE.length})</h3>${list(inE, 'from')}</div><div><h3>${esc(t('answers'))} (${outE.length})</h3>${list(outE, 'to')}</div></div>`;
    return;
  }
  // a poem
  const p = poems[sel.id], po = poets[p.p];
  const inE = edges.filter((e) => e.to === sel.id), outE = edges.filter((e) => e.from === sel.id);
  const list = (es, side2) => es.length ? `<ul>${es.map((e) => { const o = poems[side2 === 'from' ? e.from : e.to]; return row(`${esc(o.t.replace(/^Qəzəl:\s*/, '').slice(0, 60))}`, esc(nameOf(poets[o.p])), '', false, 'edge', edgeKey(e)); }).join('')}</ul>` : `<p class="none">${esc(t('nobody'))}</p>`;
  el.innerHTML = `<div class="dh"><div><b>${esc(p.t.replace(/^Qəzəl:\s*/, ''))}</b><span class="yrs">${esc(nameOf(po))}</span></div><a href="${kx(p.slug)}" target="_blank" rel="noopener">${esc(t('open'))} →</a></div>
    <div class="cols"><div><h3>${esc(t('answeredP'))} (${inE.length})</h3>${list(inE, 'from')}</div><div><h3>${esc(t('answersP'))} (${outE.length})</h3>${list(outE, 'to')}</div></div>`;
}
function edgeDetail(e) {
  const a = built.byId.get(e.from), b = built.byId.get(e.to);
  if (mode === 'poems') return `<div class="ev">${pairHtml(e.link)}</div>`;
  const links = e.links.filter((l) => tiers[l.tier]), n = links.length;
  const named1 = e.named.map((x) => `<p class="nt">${t('namedFrom')(nameOf(poets[poems[x.a].p]), x.head)}</p>`).join('');
  return `<div class="dh"><div><b>${esc(lab(a))} → ${esc(lab(b))}</b></div></div>
    ${n ? `<p class="hint">${esc(t('pairsH')(n))}</p>` : ''}
    <div class="ev">${links.sort((x, y) => x.tier.localeCompare(y.tier)).map(pairHtml).join('')}${e.named.length && tiers.A ? `<div class="pair"><div class="chips"><span class="chip A">${esc(t('mA'))}</span></div>${n ? '' : `<p class="nt" style="margin-top:0">${esc(t('namedOnly'))}</p>`}${named1}</div>` : ''}</div>`;
}
$('detail').addEventListener('click', (ev) => {
  const b = ev.target.closest('button[data-k]'); if (!b) return;
  if (b.dataset.k === 'edge') {
    // an edge of the other level opens in the current one
    select({ k: 'edge', id: b.dataset.id });
  }
});

// ---- ranking
function rank() {
  const edges = (mode === 'poets' ? poetEdges() : null);
  const pe = edges ?? poetEdges();
  const ans = new Map(), by = new Map();
  for (const e of pe) { if (e.und) continue; (ans.get(e.to) ?? ans.set(e.to, new Set()).get(e.to)).add(e.from); (by.get(e.from) ?? by.set(e.from, new Set()).get(e.from)).add(e.to); }
  const poemAns = new Map();
  for (const l of active()) { if (l.und) continue; (poemAns.get(l.b) ?? poemAns.set(l.b, new Set()).get(l.b)).add(l.pa); }
  const top = (m, k) => [...m].sort((x, y) => y[1].size - x[1].size || String(x[0]).localeCompare(String(y[0]))).slice(0, k);
  const pr = (id, n, k, sub) => `<li><button type="button" data-rk="${k}" data-id="${id}"><span><i style="--c:${colour(poets[k === 'poem' ? poems[id].p : id].date)}"></i>${esc(k === 'poem' ? poems[id].t.replace(/^Qəzəl:\s*/, '') : nameOf(poets[id]))}${sub ? `<em>${esc(sub)}</em>` : ''}</span><small>${n}</small></button></li>`;
  $('r1').innerHTML = top(ans, 10).map(([id, s]) => pr(id, s.size, 'poet')).join('');
  $('r2').innerHTML = top(poemAns, 10).map(([id, s]) => pr(id, s.size, 'poem', nameOf(poets[poems[id].p]))).join('');
  $('r3').innerHTML = top(by, 10).map(([id, s]) => pr(id, s.size, 'poet')).join('');
}
for (const id of ['r1', 'r2', 'r3']) $(id).addEventListener('click', (ev) => {
  const b = ev.target.closest('button[data-rk]'); if (!b) return;
  const k = b.dataset.rk, v = +b.dataset.id;
  const changed = setMode(k === 'poem' ? 'poems' : 'poets');
  stage.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' });
  if (changed) G.ready.then(() => select({ k, id: v })); else select({ k, id: v });
});

// ---- controls
function controls() {
  document.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === mode));
  $('tiers').innerHTML = ['A', 'B', 'C'].map((k) => `<label><input type="checkbox" data-tier="${k}"${tiers[k] ? ' checked' : ''}>${esc(t('t' + k))}</label>`).join('');
  $('legend').innerHTML = t('era').map((e, i) => `<span><i style="--c:${ERA[i][1]}"></i>${esc(e)}</span>`).join('');
  $('hint').textContent = t('hint');
}
$('tiers').addEventListener('change', (ev) => {
  const k = ev.target.dataset.tier; if (!k) return;
  tiers[k] = ev.target.checked;
  if (!Object.values(tiers).some(Boolean)) { tiers.A = true; controls(); }
  if (!D) return;
  filter(); lists(); renderDetail();
});
function setMode(m) {
  if (m === mode) return false;
  mode = m; sel = null; controls();
  if (D) { build(); lists(); renderDetail(); }
  return true;
}
document.querySelectorAll('[data-mode]').forEach((b) => b.onclick = () => { setMode(b.dataset.mode); });

function stats() {
  const by = { A: 0, B: 0, C: 0 }; plinks.forEach((l) => by[l.tier]++);
  const nE = named.length + plinks.filter((l) => l.k.e).length;
  return { poems: D.stats.poems, nE, nQ: plinks.filter((l) => l.k.q).length, nB: by.B, nC: by.C };
}
function lists() {
  const s = stats();
  const pe = poetEdges();
  const poetsIn = new Set(pe.flatMap((e) => [e.from, e.to])).size;
  $('lede').textContent = t('lede')(nf(D.stats.poems), nf(pe.length), nf(poetsIn));
  $('method').innerHTML = t('method')(s);
  $('foot').innerHTML = t('foot')(D.built);
  const act = ['A', 'B', 'C'].filter((k) => tiers[k]).map((k) => t('t' + k).toLowerCase());
  $('rankNote').textContent = t('rankNote')(act.join('; '));
  rank();
}

function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('doc');
  document.querySelectorAll('[data-i18n]').forEach((e) => e.textContent = t(e.dataset.i18n));
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  document.querySelectorAll('[data-keep-lang]').forEach((a) => { const u = new URL(a.getAttribute('href'), location.href); if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); a.href = u.pathname + u.search; });
  controls();
  if (!D || !G) return;
  G.setStrings(); G.relabel(); filter(); lists(); renderDetail();
}
document.querySelectorAll('[data-lang]').forEach((b) => b.onclick = () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('lang', lang); } catch {}
  const u = new URL(location.href);
  if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang);
  history.replaceState(null, '', u);
  applyLang();
});

applyLang();
fetch('data/nezire.json').then((r) => r.json()).then((d) => {
  prepare(d);
  const q = new URLSearchParams(location.search);
  if (q.get('mode') === 'poems') mode = 'poems';
  if (q.get('weak') === '1') tiers.C = true;
  controls(); build(); lists();
  const want = q.get('poet');
  if (want) { const i = poets.findIndex((p) => p.slug === want); if (i >= 0 && mode === 'poets') G.ready.then(() => select({ k: 'poet', id: i })); }
  applyLang();
});
})();
