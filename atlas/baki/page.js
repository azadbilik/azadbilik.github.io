(() => {
let dark = window.abTheme ? abTheme.dark() : matchMedia('(prefers-color-scheme: dark)').matches;
addEventListener('themechange', (e) => { dark = e.detail === 'dark'; });
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = () => matchMedia('(pointer: coarse)').matches;
const phone = () => matchMedia('(max-width: 48rem)').matches;
const LANGS = ['az', 'ru', 'en'];
let lang = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem('lang'); if (LANGS.includes(s)) return s; } catch {}
  return 'az';
})();
const L = (o) => o?.[lang] ?? o?.az;
const T = {
  az: { doc: 'Bakının köhnə xəritələri: şəhər necə böyüdü · Azad Bilik', title: 'Şəhərlər necə böyüdü', sub: 'Köhnə planlar bugünkü şəhərin üstündə', now: 'bu gün',
    lens: 'Böyüdücü', swipe: 'Pərdə', scratch: 'Qaşı', fade: 'Şəffaf', size: 'Ölçü', clear: 'Təmizlə', opacity: 'Şəffaflıq',
    hint: { lens: 'Siçanı xəritədə gəzdirin: şüşənin içində köhnə plan görünür.', lensTouch: 'Xəritəni barmaqla sürüşdürün: köhnə plan mərkəzdəki şüşədədir.', swipe: 'Xətti sağa-sola çəkin.', scratch: 'Bugünkü şəhəri qaşıyıb köhnəsini açın.', fade: 'Sürüşdürücü ilə iki xəritəni qarışdırın.' },
    fit: 'Yerləşdirmə', fitText: { plan: 'D və E vərəqlərinin çərçivəsindəki koordinatlara görə (geologiya xəritəsinin I və II hissələri ilə eyni), iki vərəq bir yerə yığılıb', relief: 'çərçivəsində yazılmış koordinatlara görə; Şıx burnu geologiya xəritəsi ilə 40 m daxilində üst-üstə düşür', strata: 'geologiya vərəqlərinin çərçivəsinə görə: bu vərəq I və II hissələrin çərçivəsidir, iki dəfə kiçik miqyasda (künc nişanı və eyni yüksəklik nöqtəsi)', sheets: 'hər vərəqin çərçivəsində yazılmış koordinatlara görə (üç vərəq bir yerə yığılıb); Şıx burnu 1899-cu il xəritəsi ilə 70 m daxilində üst-üstə düşür', grid: 'xəritənin öz dərəcə torunun hər dəqiqəsinə görə, kətana yapışdırılmış 24 hissənin hər biri ayrıca; Qız qalası, Suraxanı atəşgahı və Bibiheybətə görə yoxlanıb (1899-cu ilin ölçmə sistemi təxminən 200 m sürüşdürülüb)', tabriz27: 'Ərkə və Mehranrudun bütün yatağına görə (bazar yoxlama üçün düz yerinə düşür)', tabriz: 'Ərk, bazar və Mehranrud üzərindəki iki körpüyə görə', similarity: 'iki abidəyə görə (Qız qalası, Şirvanşahlar sarayı)', auto: 'küçələrin bugünkü küçələrlə avtomatik tutuşdurulması ilə', pinned: 'dönüşü və miqyası küçələrə görə, yeri Şah Abbas məscidinin meydanına görə', landmarks: 'üç yerə görə (Şah Abbas məscidi, Aleksandr Nevski kilsəsi, Xan bağı)', towers: 'sağ qalan iki dairəvi bürcə görə (indiki mayak və «Dairəvi qala» zindanı)', zaqfort: 'qalanın üç küncünə görə (bugünkü divarlar planın divarları ilə üst-üstə düşür)', derwall: 'hər iki divarın Narınqalaya birləşdiyi yerlərə və şimal divarının dənizə çatdığı ucuna görə; iki divar bütün uzunluğu boyunca düz düşür', siege: 'öz miqyas xəttinə görə (200 sajen = 97 piksel), şimal yuxarıda, bir nöqtə ilə — «Xan karvansarası» bugünkü karvansaranın yerində; bugünkü Gəncəçay planın çay sahili boyunca axır, Xan bağı iç qalanın yanına düşür', bakfort: '1898-ci il planı vasitəsilə: qala divarının küncləri və Qız qalası hər iki planda; bugünkü xəritədə İçərişəhərin divarı yoxdur. Divarın qərb tərəfi bugünkü İstiqlaliyyət küçəsinin döngəsinə düşür; vərəqin öz miqyas xətti 17% böyük deyir', genplan: '«Atlas»dakı təxminən 1830-cu il planı vasitəsilə: hər iki planda eyni nöqtələr (divarlar, Gəncə qapısı, bazar sıraları, qərb yarğanının ucu); kitabdakı surət iki səhifəlikdir və sol səhifə uzanıb, ona görə əyilə-əyilə yerləşdirilib', shufort: 'Gəncə qapısına və iki Gövhər ağa məscidinə görə; bugünkü yarğanlar planın yaylasının kənarı ilə üst-üstə düşür' }, acc: (m) => `dəqiqlik təxminən ${m} m`, source: 'Mənbə', places: 'Onda və indi',
    note: 'Planlar ictimai mülkiyyətdədir (Wikimedia Commons, Prezident kitabxanası, ABŞ Konqres Kitabxanası). Bugünkü xəritə: OpenStreetMap. Köhnə planların öz xətaları qalır.' },
  ru: { doc: 'Старые карты Баку: как рос город · Azad Bilik', title: 'Как росли города', sub: 'Старые планы поверх нынешнего города', now: 'сейчас',
    lens: 'Лупа', swipe: 'Шторка', scratch: 'Стереть', fade: 'Прозрачно', size: 'Размер', clear: 'Сбросить', opacity: 'Прозрачность',
    hint: { lens: 'Водите мышью по карте: в линзе — старый план.', lensTouch: 'Двигайте карту пальцем: старый план — в линзе посередине.', swipe: 'Тяните линию влево и вправо.', scratch: 'Сотрите нынешний город, чтобы открыть старый.', fade: 'Смешайте две карты ползунком.' },
    fit: 'Привязка', fitText: { plan: 'по координатам на рамке листов D и E (те же, что у частей I и II геологической карты), два листа сведены в один', relief: 'по координатам на рамке; мыс Шихов совпадает с геологической картой в пределах 40 м', strata: 'по рамке геологических листов: этот лист — рамка частей I и II в половинном масштабе (угловой знак и та же отметка высоты)', sheets: 'по координатам, подписанным на рамке каждого листа (три листа сведены в одно); мыс Шихов совпадает с картой 1899 г. в пределах 70 м', grid: 'по собственной градусной сетке карты, каждая минута, каждая из 24 наклеенных на холст частей отдельно; проверено по Девичьей башне, Сураханскому атешгаху и Биби-Эйбату (сдвиг системы съёмки 1899 г. около 200 м учтён)', tabriz27: 'по Арку и всему руслу Мехранруда (базар для проверки ложится точно на место)', tabriz: 'по Арку, базару и двум мостам через Мехранруд', similarity: 'по двум памятникам (Девичья башня, дворец Ширваншахов)', auto: 'автоматическим совмещением улиц с нынешними', pinned: 'поворот и масштаб — по улицам, место — по площади мечети Шах-Аббаса', landmarks: 'по трём ориентирам (мечеть Шах-Аббаса, церковь Александра Невского, Ханский сад)', towers: 'по двум уцелевшим круглым башням (нынешний маяк и тюрьма «Дайрави гала»)', zaqfort: 'по трём углам крепости (нынешние стены совпадают со стенами плана)', derwall: 'по местам, где обе стены примыкают к Нарын-кале, и по концу северной стены у моря; обе стены ложатся на всю длину', siege: 'по собственной линейке (200 саженей = 97 пикселей), север вверху, по одной точке — «Хан караван-сарай» на месте нынешнего караван-сарая; нынешний Гянджачай идёт вдоль берега реки на плане, Ханский сад ложится рядом с цитаделью', bakfort: 'через план 1898 г.: углы крепостной стены и Девичья башня на обоих планах; на нынешней карте стены Ичеришехер нет. Западная стена ложится на изгиб нынешней улицы Истиглалият; собственная линейка листа говорит на 17% крупнее', genplan: 'через план «Атласа» ок. 1830 г.: одни и те же точки на обоих планах (стены, Гянджинские ворота, ряды базара, конец западного обрыва); репродукция в книге — разворот, левая страница растянута, поэтому план изогнут по точкам', shufort: 'по Гянджинским воротам и двум мечетям Гевхар-аги; нынешние обрывы совпадают с краем плато на плане' }, acc: (m) => `точность около ${m} м`, source: 'Источник', places: 'Тогда и сейчас',
    note: 'Планы — общественное достояние (Wikimedia Commons, Президентская библиотека, Библиотека Конгресса США). Нынешняя карта: OpenStreetMap. Собственные ошибки старых планов остаются.' },
  en: { doc: 'Old maps of Baku: how the city grew · Azad Bilik', title: 'How the cities grew', sub: "Old plans over today's city", now: 'today',
    lens: 'Lens', swipe: 'Swipe', scratch: 'Scratch', fade: 'Fade', size: 'Size', clear: 'Clear', opacity: 'Opacity',
    hint: { lens: 'Move the mouse over the map: the old plan shows in the glass.', lensTouch: 'Drag the map with a finger: the old plan shows in the glass in the middle.', swipe: 'Drag the line left and right.', scratch: "Scratch today's city away to uncover the old one.", fade: 'Blend the two maps with the slider.' },
    fit: 'Placed', fitText: { plan: "by the coordinates on the frames of sheets D and E (the same as the geological map's parts I and II), the two sheets joined", relief: "by the coordinates on its frame; Cape Shikh agrees with the geological map to within 40 m", strata: "by the geological sheets' frame: this sheet is the frame of parts I and II at half their scale (its corner mark and the same spot height)", sheets: "by the coordinates printed on each sheet's frame (three sheets joined into one); Cape Shikh agrees with the 1899 map to within 70 m", grid: "by the map's own graticule, every minute, each of the 24 panels it was cut into for mounting on linen on its own; checked against the Maiden Tower, the Surakhany fire temple and Bibi-Heybat (the 1899 survey's shift of about 200 m corrected)", tabriz27: 'by the Ark and the whole course of the Mehranrud (the bazaar, as a check, falls right in place)', tabriz: 'by the Ark, the bazaar and two bridges over the Mehranrud', similarity: "by two landmarks (the Maiden Tower, the Shirvanshahs' palace)", auto: "by matching its streets to today's automatically", pinned: "rotation and scale by matching its streets, its place by the Shah Abbas mosque's square", landmarks: "by three landmarks (the Shah Abbas mosque, the Alexander Nevsky church, the Khan's garden)", towers: "by its two round towers that still stand (today's lighthouse and the «Dairəvi qala» prison)", zaqfort: "by the fortress's three corners (today's walls lie on the plan's)", derwall: "by where both walls meet the Naryn-Kala citadel and the north wall's end at the sea; both walls lie true along their whole length", siege: "by its own scale bar (200 sazhens = 97 pixels), north up, and one point: the «Khan caravanserai» on today's caravanserai; today's Ganjachay runs along the plan's river bank, and Xan bağı falls beside the citadel", bakfort: "through the plan of 1898: the corners of the fortress wall and the Maiden Tower on both plans, since today's map has no Old City wall. The west wall falls on the curve of today's Istiqlaliyyat street; the sheet's own scale bar says 17% larger", genplan: "through the atlas plan of c. 1830: the same points read on both (the walls, the Ganja gate, the bazaar rows, the end of the western cliff); the book's reproduction is a two-page spread with the left page stretched, so the plan is bent to fit the points", shufort: "by the Ganja gate and the two Govhar Agha mosques; today's cliffs follow the plan's plateau edge" }, acc: (m) => `accurate to about ${m} m`, source: 'Source', places: 'Then and now',
    note: "The plans are public domain (Wikimedia Commons, the Presidential Library, the Library of Congress). Today's map: OpenStreetMap. The old plans' own errors remain." },
};
const t = (k) => T[lang][k];
const PLANS = {
  '1806': { fit: 'similarity', acc: 40, center: [49.8355, 40.3665], zoom: 15.6,
    title: { az: 'Qala şəhəri, 1806', ru: 'Город-крепость, 1806', en: 'The walled town, 1806' },
    text: { az: 'Rusiya ordusunun Bakını aldığı il çəkilmiş plan: dənizə söykənən divarlar, içəridə Xan sarayı və Qız qalası, qapılardan çöldə bir neçə kənd və bağ. Şəhər hələ tamamilə divarların içindədir.', ru: 'План, снятый в год взятия Баку русскими войсками: стены у моря, внутри — Ханский дворец и Девичья башня, за воротами — несколько сёл и садов. Город ещё целиком в стенах.', en: "A plan drawn the year Russian troops took Baku: the walls against the sea, the Khan's palace and the Maiden Tower inside, a few villages and gardens outside the gates. The town is still entirely within its walls." } },
  '1894': { fit: 'auto', acc: 80, center: [49.862, 40.374], zoom: 13.6,
    title: { az: 'Neft şəhəri, 1894', ru: 'Нефтяной город, 1894', en: 'The oil town, 1894' },
    text: { az: 'Neft bumu Bakını divarlardan çıxarıb: qalanın şimalında düzbucaqlı məhəllələr, dəmir yolu, şərqdə isə neft zavodları ilə dolu Qara şəhər. Xətlə çəkilmiş plandır; yeri təxminidir.', ru: 'Нефтяной бум вывел Баку за стены: к северу от крепости — прямоугольные кварталы, железная дорога, на востоке — Чёрный город с заводами. План линейный; привязка приблизительна.', en: 'The oil boom has taken Baku beyond its walls: grid quarters north of the fortress, the railway, and in the east the Black City of refineries. A line drawing; its placing is approximate.' } },
  '1898': { fit: 'auto', acc: 30, center: [49.85, 40.374], zoom: 14,
    title: { az: 'Quberniya şəhəri, 1898–1900', ru: 'Губернский город, 1898–1900', en: 'The governorate town, 1898–1900' },
    text: { az: 'Polkovnik fon der Nonnenin planı: çəhrayı — tikilmiş məhəllələr, narıncı — planlaşdırılan. Nizami, Rəsul Rza küçələri və Parapet artıq bugünkü yerindədir.', ru: 'План полковника фон дер Нонне: розовым — застроенные кварталы, оранжевым — проектируемые. Улицы Низами, Расула Рзы и Парапет уже на своих местах.', en: "Colonel von der Nonne's plan: pink for built-up blocks, orange for planned ones. Nizami and Rasul Rza streets and the Parapet are already where they are now." } },
};
PLANS['baku-1830'] = { fit: 'bakfort', acc: 40, center: [49.8355, 40.3672], zoom: 15, label: '1830',
    title: { az: 'Bakı, təxminən 1830', ru: 'Баку, ок. 1830', en: 'Baku, c. 1830' },
    text: { az: '«Rusiya İmperiyasının qalalar atlası»ndan: dəniz divarın dibinə qədər gəlir, qalanın içi küçə-küçə, şimalda isə yeni Forştadt — düz küçəli ilk məhəllələr, qərbdə kazarmalar, şərqdə karantin. Şəhər hələ demək olar ki, divarların içindədir.', ru: 'Из «Атласа крепостей Российской империи»: море подходит к самой стене, внутри крепости — улочки, к северу — новый Форштадт с прямыми улицами, на западе — казармы, на востоке — карантин. Город ещё почти весь в стенах.', en: "From the «Atlas of the fortresses of the Russian Empire»: the sea comes up to the wall itself, lanes inside the fortress, and to the north the new Forshtadt, the first quarter with straight streets; barracks to the west, the quarantine to the east. The town is still almost all inside its walls." } };
PLANS['ganja-1804'] = { fit: 'siege', acc: 80, center: [46.3575, 40.6785], zoom: 14, label: '1804',
    title: { az: 'Gəncə qalası, 1803–1804', ru: 'Гянджинская крепость, 1803–1804', en: 'The Ganja fortress, 1803–1804' },
    text: { az: '«Gəncə qalasının planı, 2 dekabr 1803 – 3 yanvar 1804 mühasirəsində»: bürcləri ilə xarici divar, ortada iç qala — Narınqala, şərqdə karvansara və bazar, hər tərəf bağlar, cənub-şərqdə Gəncəçay. Hücum günü rus qoşunlarının yerləri hərflərlə. Bobrovskinin «İrəvan alayının tarixi»ndən (1893), Commons-dakı 1000 piksellik surət, oxunsun deyə 4 dəfə böyüdülüb və xətləri təmizlənib (yeni təfsilat əlavə olunmayıb); təxminən 80 m dəqiqliklə.', ru: '«План крепости Гянджи, бывшей в блокаде со 2 декабря 1803 по 3 января 1804 года»: внешняя стена с башнями, посередине цитадель — Нарын-кале, к востоку караван-сарай и базар, вокруг сады, на юго-востоке Гянджачай. Буквами — расположение русских войск в день штурма. Из «Истории Эриванского полка» Бобровского (1893), копия с Commons в 1000 пикселей, для читаемости увеличена вчетверо и очищена (новых деталей не добавлено); точность около 80 м.', en: "«Plan of the fortress of Ganja, blockaded from 2 December 1803 to 3 January 1804»: the outer wall with its towers, the citadel, Narın-qala, in the middle, the caravanserai and bazaar to the east, gardens all round, the Ganjachay to the south-east. Letters mark the Russian troops on the day of the storm. From Bobrovsky's history of the Erivan regiment (1893), the 1000-pixel copy on Commons, enlarged four times and cleaned so it can be read (no detail added); good to about 80 m." } };
PLANS['ganja-1873'] = { fit: 'landmarks', acc: 30, center: [46.357, 40.679], zoom: 14.2, label: '1873',
    title: { az: 'Yelizavetpol (Gəncə), 1873', ru: 'Елисаветполь (Гянджа), 1873', en: 'Elisabethpol (Ganja), 1873' },
    text: { az: 'Yeni quberniya şəhərinin layihə planı (1872-də təsdiq edilib): Gəncəçayın hər iki sahilində məhəllələr. Şah Abbas məscidi və bazar ətrafında sıx köhnə şəhər, onun qərbində və cənub-qərbində salınacaq düzbucaqlı məhəllələr, yaşıl — Xan bağı. Rusiya Dövlət Tarix Arxivindəki əl ilə çəkilmiş plan.', ru: 'Проект планировки нового губернского города (утверждён в 1872 г.): кварталы по обоим берегам Гянджачая. Плотный старый город вокруг мечети Шах-Аббаса и базара, к западу и юго-западу — намеченные прямоугольные кварталы, зелёным — Ханский сад. Рукописный план из РГИА.', en: "The layout planned for the new governorate town (approved in 1872): quarters on both banks of the Ganjachay. The dense old town around the Shah Abbas mosque and the bazaar, grid quarters to be laid out west and south-west of it, the Khan's garden in green. A hand-drawn plan in the Russian State Historical Archive." } };
PLANS['tabriz-1880'] = { fit: 'tabriz', acc: 60, center: [46.2935, 38.0795], zoom: 13.6, label: '1880',
    title: { az: 'Təbriz, 1880', ru: 'Тебриз, 1880', en: 'Tabriz, 1880' },
    text: { az: 'Vəliəhd Müzəffərəddin Mirzə üçün Təbrizdə çap olunmuş şəhər xəritəsi (20 iyul 1880): məhəllələr böyük nəstəliq hərflərlə, ortada bazar, onun cənub-qərbində Ərk və qorxana, şimalında Mehranrud. Yeri Ərk, bazar və çayın iki körpüsü ilə tapılıb; təxminən 60 m dəqiqliklə.', ru: 'Карта города, отпечатанная в Тебризе для наследника престола Мозаффар-эд-Дина (20 июля 1880 г.): кварталы подписаны крупным насталиком, в середине — базар, к юго-западу от него — Арк с арсеналом, к северу — Мехранруд. Привязана по Арку, базару и двум мостам через реку, с точностью около 60 м.', en: 'A map of the city printed in Tabriz for Crown Prince Mozaffar al-Din (20 July 1880): the quarters named in large nastaliq, the bazaar in the middle, the Ark and its arsenal to its south-west, the Mehranrud to its north. Placed by the Ark, the bazaar and two bridges over the river, to about 60 m.' } };
PLANS['tabriz-1827'] = { fit: 'tabriz27', acc: 50, center: [46.2925, 38.0785], zoom: 14.6, label: '1827',
    title: { az: 'Təbriz qalası, 1827', ru: 'Тавриз в стенах, 1827', en: 'Walled Tabriz, 1827' },
    text: { az: 'Rus qoşunlarının Təbrizi aldığı il çəkilmiş plan: divarlar və bürclər, şimalda Mehranrud, ortada bazarın karvansaraları, cənub divarının çölündə Ərk qalası. Qaralmış sahələr bağlardır.', ru: 'План, снятый в год взятия Тавриза русскими войсками: стены с башнями, на севере — Мехранруд, в середине — караван-сараи базара, за южной стеной — цитадель Арк. Тёмным — сады.', en: 'Drawn the year Russian troops took Tabriz: the walls and towers, the Mehranrud along the north, the caravanserais of the bazaar in the middle, the Ark citadel outside the south wall. The dark areas are gardens.' } };
PLANS['absheron-1899'] = { fit: 'grid', acc: 150, center: [50.02, 40.44], zoom: 10.8, label: '1899',
    title: { az: 'Abşeron yarımadası, 1899', ru: 'Апшеронский полуостров, 1899', en: 'The Absheron peninsula, 1899' },
    text: { az: 'Bakı Dövlət Əmlakı İdarəsinin torpaqölçəni Dmitriyevin xəritəsi (1:42 000): məhkəmə ölçməsinə görə torpaq sərhədləri, dövlətin, mübahisəli və xüsusi neftli torpaqlar sahə nömrələri ilə, qaz çıxışları, kəndlər, bağlar, duz gölləri, dəmir yolları. Bakı, Balaxanı, Suraxanı, Bibiheybət mədənləri yarımadanın hər yerində.', ru: 'Карта землемера Бакинского управления государственными имуществами Дмитриева (1:42 000): границы по судебному межеванию, казённые, спорные и частные нефтеносные земли с номерами участков, выходы газа, селения, сады, солёные озёра, железные дороги. Промыслы Балаханов, Сураханов, Биби-Эйбата по всему полуострову.', en: "Surveyor Dmitriev's map for the Baku office of state properties (1:42,000): land boundaries by the court survey, state, disputed and private oil lands with their plot numbers, gas seeps, villages, gardens, salt lakes and railways. The oil fields of Balakhany, Surakhany and Bibi-Heybat across the peninsula." } };
PLANS['bibiheybat-1912'] = { fit: 'sheets', acc: 70, center: [49.829, 40.331], zoom: 14.2, label: { az: '1912 geol.', ru: '1912 геол.', en: '1912 geol.' },
    title: { az: 'Bibiheybət neft yatağının geologiyası, 1912', ru: 'Геология Биби-Эйбатского промысла, 1912', en: 'The geology of the Bibi-Heybat oil field, 1912' },
    text: { az: 'Geologiya Komitəsi üçün D. V. Qolubyatnikovun Bibiheybət xəritəsi (1:4200, çapı 1914): laylar rənglərlə, buruqlar, neft sahələri nömrələri ilə, dəniz sahələri, körpülər. Ortada Bibiheybət antiklinalının qövsü — neftli layların tağı; dənizdəki nömrəli sahələr sonradan doldurulan buxtadır. Üç vərəq (I–III) bir yerə yığılıb.', ru: 'Карта Биби-Эйбата Д. В. Голубятникова для Геологического комитета (1:4200, издана в 1914 г.): пласты красками, буровые, нефтяные участки с номерами, морские участки, пристани. Посередине — дуга Биби-Эйбатской антиклинали, свод нефтеносных пластов; номерные участки в море — бухта, засыпанная позже. Три листа (I–III) сведены в один.', en: "D. V. Golubyatnikov's map of Bibi-Heybat for the Geological Committee (1:4,200, published 1914): the strata in colour, wells, oil plots by number, sea plots, piers. In the middle, the arc of the Bibi-Heybat anticline, the dome of the oil-bearing strata; the numbered plots in the sea are the bay that was filled in later. Its three sheets (I–III) are joined into one." } };
PLANS['bibiheybat-strata-1912'] = { fit: 'strata', acc: 70, center: [49.829, 40.338], zoom: 14.4, label: { az: '1912 lay', ru: '1912 пласт', en: '1912 strata' },
    title: { az: 'Bibiheybətin neftli layları, 1912', ru: 'Нефтяной пласт Биби-Эйбата, 1912', en: 'The oil strata under Bibi-Heybat, 1912' },
    text: { az: 'Qolubyatnikovun «lay xəritəsi» (1:8400): neftli layın yerin altında hansı dərinlikdə yatdığını rənglərlə göstərir — qəhvəyi 100 sajen (təxminən 213 m), yaşıl 270 sajenə (təxminən 576 m) qədər. Tağ Bibiheybət buxtasının altındadır: neftin ən çox çıxdığı yer, buxtanın sonra niyə doldurulduğunun səbəbi.', ru: '«Пластовая карта» Голубятникова (1:8400): на какой глубине под землёй лежит нефтеносный пласт — от 100 саженей (около 213 м, коричневым) до 270 (около 576 м, зелёным). Свод пласта уходит под Биби-Эйбатскую бухту: там больше всего нефти, оттого бухту и засыпали.', en: "Golubyatnikov's «strata map» (1:8,400): how deep the oil-bearing stratum lies underground, from 100 sazhens (about 213 m, brown) to 270 (about 576 m, green). The dome of the stratum runs under the Bibi-Heybat bay: the richest oil, which is why the bay was later filled in." } };
PLANS['bibiheybat-relief-1912'] = { fit: 'relief', acc: 70, center: [49.827, 40.331], zoom: 13.9, label: { az: '1912 relyef', ru: '1912 рельеф', en: '1912 relief' },
    title: { az: 'Bibiheybətin relyefi, 1912', ru: 'Рельеф Биби-Эйбата, 1912', en: 'The relief of Bibi-Heybat, 1912' },
    text: { az: 'Qolubyatnikovun hipsometrik xəritəsi (1:16 800): hündürlüklər sajenlə, rənglərlə — 0 Qara dəniz səviyyəsidir, Xəzərin səviyyəsi −12,21 sajen (təxminən −26 m), ən yüksək yerlər 88 sajenə (təxminən 188 m) qədər. Neft yatağı dənizə doğru açılan çökəkdədir; Bayıl burnu və Şıx burnu onu qucaqlayır.', ru: 'Гипсометрическая карта Голубятникова (1:16 800): высоты в саженях, по цветам — 0 это уровень Чёрного моря, уровень Каспия −12,21 сажени (около −26 м), высшие точки до 88 саженей (около 188 м). Промысел лежит в котловине, открытой к морю, между мысами Баилов и Шихов.', en: "Golubyatnikov's hypsometric map (1:16,800): heights in sazhens, by colour, 0 being the Black Sea's level, the Caspian's −12.21 sazhens (about −26 m), the highest ground up to 88 sazhens (about 188 m). The oil field lies in a hollow open to the sea, between the Bailov and Shikh capes." } };
PLANS['bibiheybat-plan-1912'] = { fit: 'plan', acc: 70, center: [49.832, 40.338], zoom: 14.6, label: { az: '1912 mədən', ru: '1912 промысел', en: '1912 field' },
    title: { az: 'Bibiheybət mədəni, 1912', ru: 'Биби-Эйбатский промысел, 1912', en: 'The Bibi-Heybat oil field, 1912' },
    text: { az: 'Qolubyatnikovun mədən planı (1:4200): nömrəli neft sahələri, buruqlar, binalar, neftli layın yeraltı horizontalları (yaşıl xətlər), dənizdə gələcək sahələrin şəbəkəsi və firmaların körpüləri — Nobel qardaşları, Xəzər-Qara dəniz cəmiyyəti, Mantaşov, Şibayev, Kalantarov, «Oleum», «Şıxovo». Buxta hələ doldurulmayıb.', ru: 'План промысла Голубятникова (1:4200): нефтяные участки с номерами, буровые, постройки, подземные горизонтали нефтеносного пласта (зелёные линии), сетка будущих участков в море и пристани фирм — Товарищества братьев Нобель, Каспийско-Черноморского общества, Манташева, Шибаева, Калантарова, «Олеума», «Шихово». Бухта ещё не засыпана.', en: "Golubyatnikov's plan of the field (1:4,200): oil plots by number, wells, buildings, the underground contours of the oil-bearing stratum (green lines), the grid of future plots in the sea, and the companies' piers: the Nobel Brothers, the Caspian-Black Sea Society, Mantashev, Shibaev, Kalantarov, «Oleum», «Shikhovo». The bay is not yet filled in." } };
PLANS['shusha-1830'] = { fit: 'shufort', acc: 30, center: [46.751, 39.759], zoom: 14.6, label: '1830',
    title: { az: 'Şuşa, təxminən 1830', ru: 'Шуша, ок. 1830', en: 'Shusha, c. 1830' },
    text: { az: '«Rusiya İmperiyasının qalalar atlası»ndan: yaylanın şimalında divar Gəncə (Yelisavetpol) qapısı ilə, qərbdə İrəvan qapısı, çəhrayı — evlər və bağlı həyətlər, ortada bazar sıraları və Gövhər ağa məscidi, cənubda və şərqdə sıldırım yarğanlar.', ru: 'Из «Атласа крепостей Российской империи»: на севере плато — стена с Елисаветпольскими (Гянджинскими) воротами, на западе — Эриванские ворота, розовым — дома с дворами, в середине — торговые ряды и мечеть Гевхар-аги, на юге и востоке — обрывы.', en: 'From the «Atlas of the fortresses of the Russian Empire»: the wall across the north of the plateau with the Elisavetpol (Ganja) gate, the Erivan gate in the west, houses and walled yards in pink, the bazaar rows and the Govhar Agha mosque in the middle, cliffs to the south and east.' } };
PLANS['shusha-genplan'] = { fit: 'genplan', acc: 60, center: [46.7525, 39.7615], zoom: 15, label: { az: 'XIX əsr', ru: 'XIX в.', en: '19th c.' },
    title: { az: 'Şuşa qalasının baş planı, XIX əsr', ru: 'Генеральный план Шушинской крепости, XIX в.', en: 'General plan of the Shusha fortress, 19th c.' },
    text: { az: '«Şuşa qalasının, içindəki şəhərin göstərilməsi ilə baş planı»: hər ev, hər bağ, küçələr və döngələr, şimalda bürcləri nömrələnmiş divar. 1830-cu il planından xeyli təfsilatlıdır: evlər tək-tək çəkilib, bazarın düz sıraları ortadadır. İli bilinmir; əsli Rusiya Dövlət Hərbi Tarix Arxivindədir, burada 1988-ci il kitabındakı surətdən.', ru: '«Генеральный план Шушинской крепости с означением имеющагося внутри оной города»: каждый дом и сад, улицы и тупики, на севере — стена с нумерованными бастионами. Подробнее плана 1830 г.: дома нарисованы по одному, посередине — прямые ряды базара. Год неизвестен; подлинник в РГВИА, здесь — по репродукции в книге 1988 г.', en: "«General plan of the Shusha fortress, showing the town within it»: every house and garden, the streets and blind alleys, and to the north the wall with its numbered bastions. More detailed than the plan of 1830: the houses are drawn one by one, with the straight bazaar rows in the middle. The year is unknown; the original is in the Russian State Military History Archive, shown here from its reproduction in a 1988 book." } };
PLANS['lankaran-1830'] = { fit: 'towers', acc: 40, center: [48.8545, 38.7545], zoom: 15, label: '1830',
    title: { az: 'Lənkəran qalası, təxminən 1830', ru: 'Ленкоранская крепость, ок. 1830', en: 'The Lankaran fortress, c. 1830' },
    text: { az: 'Dəniz kənarında, Lənkəran çayının mənsəbində düzbucaqlı qala: içəridə məhəllələr, iki küncündə dairəvi bürclər. Şimal bürcü bu gün mayakdır, cənub bürcü «Dairəvi qala» adlanan zindan. Xəzər o vaxt indikindən yüksək idi: sahil içəridə idi.', ru: 'Квадратная крепость у моря, в устье Ленкоранки: внутри кварталы, по углам две круглые башни. Северная башня — нынешний маяк, южная — тюрьма «Дайрави гала». Каспий тогда стоял выше: берег был ближе.', en: 'A square fortress on the sea at the mouth of the Lankaran river: quarters inside, a round tower at two corners. The northern tower is now the lighthouse, the southern the prison called «Dairəvi qala». The Caspian stood higher then: the shore was further in.' } };
PLANS['zaqatala-1830'] = { fit: 'zaqfort', acc: 30, center: [46.6495, 41.6365], zoom: 15, label: '1830',
    title: { az: 'Yeni Zaqatala qalası, təxminən 1830', ru: 'Новые Закаталы, ок. 1830', en: 'The New Zaqatala fortress, c. 1830' },
    text: { az: '1830-da yenicə tikilmiş üçbucaq qala: iki dərənin arasında, cənubunda forştat (qala qarşısı qəsəbə), şimalda meşəli yamaclar. Qalanın divarları bu gün də planın divarları ilə üst-üstə düşür.', ru: 'Только что построенная треугольная крепость: между двумя оврагами, к югу — форштадт, к северу — лесистые склоны. Стены крепости и сегодня совпадают со стенами на плане.', en: 'The triangular fortress just built in 1830: between two ravines, the forshtadt (the settlement outside it) to the south, wooded slopes to the north. Its walls still lie where the plan draws them.' } };
PLANS['derbent-1830'] = { fit: 'derwall', acc: 30, center: [48.288, 42.0575], zoom: 13.8, label: '1830',
    title: { az: 'Dərbənd, təxminən 1830', ru: 'Дербент, ок. 1830', en: 'Derbent, c. 1830' },
    text: { az: 'Narınqaladan dənizə enən iki divar arasında şəhər: yuxarıda sıx köhnə şəhər, aşağıda düzbucaqlı yeni məhəllələr, ən aşağıda Dubarı bağları və Böyük Pyotrun 1722-ci il istehkamının xarabaları. Dəniz o vaxt divarların ucuna qədər gəlirdi.', ru: 'Город между двумя стенами, спускающимися от Нарын-калы к морю: вверху плотный старый город, ниже — прямоугольные новые кварталы, внизу — сады Дубары и развалины укрепления Петра I (1722). Море тогда доходило до концов стен.', en: 'The town between the two walls running from the Naryn-Kala citadel down to the sea: the dense old town above, new grid quarters below, then the Dubary gardens and the ruins of Peter the Great\'s fort of 1722. The sea then came up to the walls\' ends.' } };
const CITIES = { baki: { name: { az: 'Bakı', ru: 'Баку', en: 'Baku' }, plans: ['1806', 'baku-1830', '1894', '1898', 'absheron-1899', 'bibiheybat-relief-1912', 'bibiheybat-strata-1912', 'bibiheybat-1912', 'bibiheybat-plan-1912'],
    groups: [{ name: { az: 'Şəhər necə böyüdü', ru: 'Как рос город', en: 'How the city grew' }, plans: ['1806', 'baku-1830', '1894', '1898'] },
      { name: { az: 'Neft, torpaq, relyef', ru: 'Нефть, земля, рельеф', en: 'Oil, land, relief' }, plans: ['absheron-1899', 'bibiheybat-relief-1912', 'bibiheybat-strata-1912', 'bibiheybat-1912', 'bibiheybat-plan-1912'] }] }, ganja: { name: { az: 'Gəncə', ru: 'Гянджа', en: 'Ganja' }, plans: ['ganja-1804', 'ganja-1873'] }, tabriz: { name: { az: 'Təbriz', ru: 'Тебриз', en: 'Tabriz' }, plans: ['tabriz-1827', 'tabriz-1880'] }, shusha: { name: { az: 'Şuşa', ru: 'Шуша', en: 'Shusha' }, plans: ['shusha-1830', 'shusha-genplan'] }, lankaran: { name: { az: 'Lənkəran', ru: 'Ленкорань', en: 'Lankaran' }, plans: ['lankaran-1830'] }, zaqatala: { name: { az: 'Zaqatala', ru: 'Закатала', en: 'Zaqatala' }, plans: ['zaqatala-1830'] }, derbent: { name: { az: 'Dərbənd', ru: 'Дербент', en: 'Derbent' }, plans: ['derbent-1830'] } };
const YEARS = Object.values(CITIES).flatMap((c) => c.plans);
const defaultPlan = (c) => (CITIES[c].groups?.[0].plans ?? CITIES[c].plans).at(-1);
const cityOf = (y) => Object.keys(CITIES).find((c) => CITIES[c].plans.includes(y));
const lab = (y) => { const l = PLANS[y].label ?? y; return typeof l === 'object' ? l[lang] : l; };
// places to start from: each flies there, picks its plan and opens the lens on it
const POIS = [
  { year: '1806', at: [49.83727, 40.36615], z: 16.4, name: { az: 'Qız qalası', ru: 'Девичья башня', en: 'The Maiden Tower' },
    text: { az: '1806-da sahildə idi; dəniz indi bulvarın o tayındadır.', ru: 'В 1806 г. стояла у самой воды; теперь море — за бульваром.', en: 'In 1806 it stood at the water; the sea is now beyond the boulevard.' } },
  { year: '1898', at: [49.8368, 40.3709], z: 16.2, name: { az: 'Parapet', ru: 'Парапет', en: 'The Parapet' },
    text: { az: 'Qala divarlarının önündəki meydan, bu gün Fəvvarələr meydanı.', ru: 'Площадь перед крепостной стеной, сегодня — площадь Фонтанов.', en: 'The square before the fortress walls, today Fountains Square.' } },
  { year: '1898', at: [49.8440, 40.3666], z: 16, name: { az: 'Köhnə sahil', ru: 'Старый берег', en: 'The old shore' },
    text: { az: 'Dəniz buraya qədər gəlirdi; bulvar 1909-dan doldurulmuş sahildə salınıb.', ru: 'Море доходило досюда; бульвар разбит с 1909 г. на отвоёванном берегу.', en: 'The sea came up to here; the boulevard was laid out from 1909 on reclaimed shore.' } },
  { year: '1898', at: [49.8490, 40.3790], z: 16.3, name: { az: 'Vağzal', ru: 'Вокзал', en: 'The station' },
    text: { az: 'Tiflis dəmir yolu Bakıya 1883-də çatdı; şəhər vağzala doğru böyüdü.', ru: 'Тифлисская железная дорога дошла до Баку в 1883 г.; город рос навстречу вокзалу.', en: 'The Tiflis railway reached Baku in 1883; the town grew out towards the station.' } },
  { year: 'ganja-1873', at: [46.35887, 40.67752], z: 16.6, name: { az: 'Şah Abbas məscidi', ru: 'Мечеть Шах-Аббаса', en: 'The Shah Abbas mosque' },
    text: { az: 'Köhnə Gəncənin mərkəzi: planda məscid həyəti ilə (13), yanında bazar sıraları.', ru: 'Сердце старой Гянджи: на плане мечеть с двором (13), рядом — торговые ряды.', en: "Old Ganja's heart: on the plan the mosque with its courtyard (13), the bazaar rows beside it." } },
  { year: 'ganja-1873', at: [46.35646, 40.67928], z: 16.8, name: { az: 'Aleksandr Nevski kilsəsi', ru: 'Церковь Александра Невского', en: 'The Alexander Nevsky church' },
    text: { az: 'Planda «A» hərfi ilə kilsə üçün ayrılmış meydan; kilsə 1887-də elə burada tikildi.', ru: 'На плане — площадь под церковь, отмеченная буквой «А»; церковь построили здесь в 1887 г.', en: 'The plan sets aside a square for a church, marked «A»; the church was built right here in 1887.' } },
  { year: 'ganja-1873', at: [46.35403, 40.6762], z: 16.4, name: { az: 'Xan bağı', ru: 'Ханский сад', en: "The Khan's garden" },
    text: { az: 'Planda yaşıl rənglə çəkilmiş bağ bu gün də parkdır.', ru: 'Сад, закрашенный на плане зелёным, — и сегодня парк.', en: 'The garden painted green on the plan is still a park today.' } },
  { year: 'tabriz-1880', at: [46.28887, 38.07245], z: 16.4, name: { az: 'Ərk (Əlişah qalası)', ru: 'Арк (Арк-и Алишах)', en: 'The Ark of Alishah' },
    text: { az: 'Planda divarlı qorxana və sərbazxana: XIV əsr Ərkinin ətrafı Qacarlar dövründə arsenal idi.', ru: 'На плане — обнесённые стеной арсенал и казармы: в каджарское время вокруг Арка XIV века был арсенал.', en: 'On the plan a walled arsenal and barracks: under the Qajars the 14th-century Ark stood inside the arsenal.' } },
  { year: 'tabriz-1880', at: [46.2930, 38.0810], z: 16.2, name: { az: 'Təbriz bazarı', ru: 'Тебризский базар', en: 'The Tabriz bazaar' },
    text: { az: 'Çaydan cənubda karvansaralar və timçələr: planda göyümtül rənglə, bu gün də yerindədir.', ru: 'К югу от реки — караван-сараи и тимче, на плане подкрашены голубым; базар и сегодня на месте.', en: 'Caravanserais and timchehs south of the river, washed blue on the plan; the bazaar is still there.' } },
  { year: '1894', at: [49.8820, 40.3800], z: 15, name: { az: 'Qara şəhər', ru: 'Чёрный город', en: 'The Black City' },
    text: { az: '1870-lərdə neft zavodları şəhərdən buraya köçürüldü; tüstüsündən adını aldı.', ru: 'В 1870-х нефтяные заводы вывели сюда из города; название — от копоти.', en: 'In the 1870s the refineries were moved out here from the town; it was named for the soot.' } },
  { year: 'shusha-1830', at: [46.75032, 39.7659], z: 16.6, name: { az: 'Gəncə qapısı', ru: 'Гянджинские ворота', en: 'The Ganja gate' },
    text: { az: 'Planda «Yelisavetpol qapısı»: şimal divarında Gəncəyə gedən yolun qapısı, bu gün bərpa olunub.', ru: 'На плане — «Елисаветпольские ворота»: ворота северной стены на дорогу в Гянджу, ныне восстановлены.', en: 'The plan\'s «Elisavetpol gate»: the north wall\'s gate on the road to Ganja, restored today.' } },
  { year: 'lankaran-1830', at: [48.85534, 38.75943], z: 17, name: { az: 'Mayak', ru: 'Маяк', en: 'The lighthouse' },
    text: { az: 'Qalanın şimal küncündəki dairəvi bürc: üstündə mayak qurulub.', ru: 'Круглая башня северного угла крепости: на ней поставлен маяк.', en: 'The round tower at the fortress\'s northern corner: the lighthouse was built on it.' } },
  { year: 'derbent-1830', at: [48.2745, 42.0530], z: 16.4, name: { az: 'Narınqala', ru: 'Нарын-кала', en: 'Naryn-Kala' },
    text: { az: 'Divarların başladığı qala: planda «Zamok Narın-kala».', ru: 'Цитадель, от которой идут стены: на плане «Замок Нарын-кала».', en: 'The citadel the walls start from: «Castle Naryn-Kala» on the plan.' } },
];
const params = new URLSearchParams(location.search);
let year = YEARS.includes(params.get('y')) ? params.get('y') : '1898';
let city = cityOf(year);
let mode = ['lens', 'swipe', 'scratch', 'fade'].includes(params.get('m')) ? params.get('m') : 'lens';
let split = .5, fade = .85, R = 150, lensAt = null, lensOut = false, meta = {}, poi = -1;

const style = `https://tiles.openfreemap.org/styles/${dark ? 'dark' : 'positron'}`;
const map = new maplibregl.Map({ container: 'map', style, center: [49.85, 40.373], zoom: 13.6, minZoom: 11, maxZoom: 18.5,
  attributionControl: { compact: true, customAttribution: 'Plans: Wikimedia Commons, Presidential Library (PD) · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>' } });
const old = new maplibregl.Map({ container: 'old', style, center: map.getCenter(), zoom: map.getZoom(), maxZoom: 18.5, interactive: false, attributionControl: false, fadeDuration: 0 });
map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
// the camera leaves room for the panel; both maps share the padding, so they stay in step
const panelEl = document.getElementById('panel');
const pad = () => phone() ? { top: 20, right: 0, left: 0, bottom: panelEl.offsetHeight } : { top: 0, right: 0, bottom: 0, left: panelEl.classList.contains('min') ? 0 : panelEl.offsetWidth + 16 };
function setPad() { const p = pad(); map.setPadding(p); old.setPadding(p); }
const sync = () => old.jumpTo({ center: map.getCenter(), zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch(), padding: map.getPadding() });
map.on('move', () => { sync(); if (mode === 'lens' && coarse()) centreLens(); });
const labelExpr = () => ['coalesce', ['get', `name:${lang}`], ['get', lang === 'ru' ? 'name' : 'name:latin'], ['get', 'name']];
for (const m of [map, old]) m.on('style.load', () => { for (const l of m.getStyle().layers) if (l.type === 'symbol' && l.layout?.['text-field']) m.setLayoutProperty(l.id, 'text-field', labelExpr()); });
map.on('load', () => { setPad(); sync(); });
old.on('load', async () => {
  meta = await fetch('data/plans.json', { cache: 'no-cache' })   /* revalidate: it names the tiles' version */.then((r) => r.json());
  const first = old.getStyle().layers.find((l) => l.type === 'symbol')?.id;
  for (const y of YEARS) {
    // sharp tiles at the scan's own resolution (scripts/tiles.py); the single warped image if there are none
    const m = meta[y];
    if (m.tiles) old.addSource(`p${y}`, { type: 'raster', tiles: [location.origin + location.pathname.replace(/[^/]*$/, '') + m.tiles]   /* not new URL(): it would escape the {z}/{x}/{y} */, tileSize: 256, minzoom: m.minzoom, maxzoom: m.maxzoom, bounds: m.bounds });
    else old.addSource(`p${y}`, { type: 'image', url: `data/plan-${y}.webp`, coordinates: m.coordinates });
    old.addLayer({ id: `p${y}`, type: 'raster', source: `p${y}`, paint: { 'raster-opacity': 0, 'raster-opacity-transition': { duration: still() ? 0 : 400 }, 'raster-fade-duration': 0 } }, first);
  }
  for (const l of old.getStyle().layers) if (l.type === 'symbol') old.setLayoutProperty(l.id, 'visibility', 'none');
  apply(true, true);
});

// ---- the four ways to look
const oldEl = document.getElementById('old'), lensEl = document.getElementById('lens'), dv = document.getElementById('divider');
const scratch = document.createElement('canvas'), sctx = scratch.getContext('2d');
function sizeScratch() { scratch.width = Math.ceil(innerWidth / 3); scratch.height = Math.ceil(innerHeight / 3); }
sizeScratch();
function centreLens() { const p = map.getPadding(); lensAt = [p.left + (innerWidth - p.left - p.right) / 2, p.top + (innerHeight - p.top - p.bottom) / 2]; draw2(); }
function draw2() {
  // what of the old map shows
  oldEl.style.webkitMaskImage = oldEl.style.maskImage = 'none';
  lensEl.style.display = 'none'; dv.classList.remove('on');
  if (mode === 'lens' && lensOut) oldEl.style.clipPath = 'circle(0px)';
  else if (mode === 'lens') {
    if (!lensAt) centreLens();
    const [x, y] = lensAt;
    oldEl.style.clipPath = `circle(${R}px at ${x}px ${y}px)`;
    Object.assign(lensEl.style, { display: 'block', left: `${x - R}px`, top: `${y - R}px`, width: `${2 * R}px`, height: `${2 * R}px` });
    document.getElementById('lens-tag').textContent = lab(year);
  } else if (mode === 'swipe') {
    const x = Math.round(split * innerWidth);
    oldEl.style.clipPath = `inset(0 ${innerWidth - x}px 0 0)`; dv.style.left = `${x}px`; dv.classList.add('on');
    dv.setAttribute('aria-valuenow', Math.round(split * 100));
    document.getElementById('yl').textContent = lab(year); document.getElementById('yr').textContent = t('now');
  } else if (mode === 'scratch') {
    oldEl.style.clipPath = 'none';
    const url = `url(${scratch.toDataURL()})`; oldEl.style.webkitMaskImage = oldEl.style.maskImage = url;
  } else oldEl.style.clipPath = 'none';
}
// lens follows the mouse; on a touch screen it stays in the middle and the map moves under it
map.getContainer().addEventListener('pointermove', (e) => { if (mode === 'lens' && e.pointerType === 'mouse') { lensAt = [e.clientX, e.clientY]; lensOut = false; requestAnimationFrame(draw2); } });
// the mouse leaves the map (onto the panel or out of the window): the lens goes with it
map.getContainer().addEventListener('pointerleave', (e) => { if (mode === 'lens' && e.pointerType === 'mouse') { lensOut = true; requestAnimationFrame(draw2); } });
map.getContainer().addEventListener('wheel', (e) => { if (mode === 'lens' && e.shiftKey) { e.preventDefault(); e.stopPropagation(); R = Math.max(60, Math.min(360, R - Math.sign(e.deltaY) * 15)); draw2(); drawTool(); } }, { capture: true, passive: false });
// scratch: paint where the pointer drags (the map does not pan meanwhile)
let painting = false, scheduled = false;
function paint(e) {
  sctx.fillStyle = '#000'; sctx.beginPath(); sctx.arc(e.clientX / 3, e.clientY / 3, 16, 0, Math.PI * 2); sctx.fill();
  if (!scheduled) { scheduled = true; requestAnimationFrame(() => { scheduled = false; draw2(); }); }
}
map.getContainer().addEventListener('pointerdown', (e) => { if (mode !== 'scratch') return; painting = true; map.dragPan.disable(); paint(e); });
addEventListener('pointermove', (e) => { if (painting) paint(e); });
addEventListener('pointerup', () => { if (painting) { painting = false; map.dragPan.enable(); } });
// swipe: drag anywhere on the line, or arrow keys
let dragging = false;
dv.addEventListener('pointerdown', (e) => { dragging = true; dv.setPointerCapture(e.pointerId); });
dv.addEventListener('pointermove', (e) => { if (!dragging) return; split = Math.min(.98, Math.max(.02, e.clientX / innerWidth)); draw2(); });
dv.addEventListener('pointerup', () => { dragging = false; });
dv.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') split = Math.max(.02, split - .03); else if (e.key === 'ArrowRight') split = Math.min(.98, split + .03); else return; e.preventDefault(); draw2(); });
addEventListener('resize', () => { sizeScratch(); setPad(); if (mode === 'lens' && coarse()) centreLens(); draw2(); });
// the line slides once when the swipe opens, to show it moves
function peek() {
  const p = map.getPadding(), mid = (p.left + (innerWidth - p.left) / 2) / innerWidth;
  if (still()) { split = mid; return draw2(); }
  const t0 = performance.now(), from = mid - .12;
  const step = (now) => { const k = Math.min(1, (now - t0) / 1100); split = from + (mid - from) * (1 - Math.cos(k * Math.PI * 2.5) * (1 - k)); draw2(); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

function apply(fly = false, first = false) {
  city = cityOf(year);
  for (const y of YEARS) if (old.getLayer(`p${y}`)) old.setPaintProperty(`p${y}`, 'raster-opacity', y === year ? (mode === 'fade' ? fade : 1) : 0);
  if (fly) map.flyTo({ center: PLANS[year].center, zoom: PLANS[year].zoom, duration: still() || first ? 0 : 1400, essential: true });
  draw2(); draw();
}
function setMode(m) {
  mode = m;
  if (m === 'scratch') sctx.clearRect(0, 0, scratch.width, scratch.height);
  if (m === 'lens' && coarse()) centreLens();
  apply();
  if (m === 'swipe') peek();
}
function drawTool() {
  const el = document.getElementById('tool-row');
  if (mode === 'lens') el.innerHTML = `<span>${t('size')}</span><input type="range" id="tool" min="60" max="360" value="${R}"><span></span>`;
  else if (mode === 'fade') el.innerHTML = `<span>${t('now')}</span><input type="range" id="tool" min="0" max="100" value="${Math.round(fade * 100)}"><span>${lab(year)}</span>`;
  else if (mode === 'scratch') el.innerHTML = `<span></span><span></span><button type="button" id="clear">${t('clear')}</button>`;
  else el.innerHTML = '';
  const r = document.getElementById('tool');
  if (r) r.oninput = (e) => { if (mode === 'lens') R = +e.target.value; else { fade = +e.target.value / 100; apply(); } draw2(); };
  document.getElementById('clear')?.addEventListener('click', () => { sctx.clearRect(0, 0, scratch.width, scratch.height); draw2(); });
  document.getElementById('hint').textContent = t('hint')[mode === 'lens' && coarse() ? 'lensTouch' : mode];
}
function draw() {
  document.getElementById('cities').innerHTML = Object.entries(CITIES).map(([k, c]) => `<button type="button" data-c="${k}" aria-pressed="${k === city}">${esc(L(c.name))}</button>`).join('');
  document.querySelectorAll('#cities button').forEach((b) => b.onclick = () => { city = b.dataset.c; year = defaultPlan(city); poi = -1; apply(true); });
  const groups = CITIES[city].groups ?? [], gi = groups.findIndex((g) => g.plans.includes(year)), shown = groups[gi]?.plans ?? CITIES[city].plans;
  document.getElementById('groups').style.gridTemplateColumns = `repeat(${groups.length}, 1fr)`;
  document.getElementById('groups').innerHTML = groups.map((g, i) => `<button type="button" data-g="${i}" aria-pressed="${i === gi}">${esc(L(g.name))}</button>`).join('');
  document.querySelectorAll('#groups button').forEach((b) => b.onclick = () => { const g = groups[+b.dataset.g]; if (g.plans.includes(year)) return; year = g.plans.at(-1); poi = -1; apply(true); });
  document.getElementById('years').style.gridTemplateColumns = `repeat(${shown.length}, 1fr)`;
  document.getElementById('years').innerHTML = shown.map((y) => `<button type="button" data-y="${y}" aria-pressed="${y === year}">${lab(y)}</button>`).join('');
  document.querySelectorAll('#years button').forEach((b) => b.onclick = () => { year = b.dataset.y; poi = -1; apply(true); });
  const ICON = { lens: '◎', swipe: '⇆', scratch: '✎', fade: '◐' };
  document.getElementById('modes').innerHTML = ['lens', 'swipe', 'scratch', 'fade'].map((m) => `<button type="button" data-m="${m}" aria-pressed="${m === mode}"><i aria-hidden="true">${ICON[m]}</i>${t(m)}</button>`).join('');
  document.querySelectorAll('#modes button').forEach((b) => b.onclick = () => setMode(b.dataset.m));
  drawTool();
  const p = PLANS[year], m = meta[year];
  document.getElementById('side').innerHTML = `<div class="about"><h2>${esc(L(p.title))}</h2><p>${esc(L(p.text))}</p>
      ${m ? `<p class="k">${t('fit')}: ${esc(t('fitText')[p.fit])}, ${esc(t('acc')(p.acc))}. ${t('source')}: <a href="${m.source}" target="_blank" rel="noopener">${/loc\.gov/.test(m.source) ? (lang === 'en' ? 'Library of Congress' : lang === 'ru' ? 'Библиотека Конгресса' : 'Konqres Kitabxanası') : /prlib/.test(m.source) ? (lang === 'en' ? 'Presidential Library (RGIA)' : lang === 'ru' ? 'Президентская библиотека (РГИА)' : 'Prezident kitabxanası (RGIA)') : 'Wikimedia Commons'} ↗</a></p>` : ''}</div>
    <h2 class="sec">${t('places')}</h2><ul class="pois">${POIS.map((q, i) => cityOf(q.year) !== city ? '' : `<li><button type="button" data-p="${i}" aria-current="${i === poi}"><span class="y">${lab(q.year)}</span><span><b>${esc(L(q.name))}</b><small>${esc(L(q.text))}</small></span></button></li>`).join('')}</ul>
    <p class="note">${t('note')}</p>`;
  document.querySelectorAll('[data-p]').forEach((b) => b.onclick = () => goPoi(+b.dataset.p));
  const q = new URLSearchParams(); if (lang !== 'az') q.set('lang', lang); if (year !== '1898') q.set('y', year); if (mode !== 'lens') q.set('m', mode);
  history.replaceState(null, '', `${location.pathname}${q.size ? '?' + q : ''}`);
}
function goPoi(i) {
  const q = POIS[i]; poi = i; year = q.year; city = cityOf(year);
  if (mode !== 'lens' && mode !== 'swipe') mode = 'lens';
  apply();
  map.flyTo({ center: q.at, zoom: q.z, duration: still() ? 0 : 1600, essential: true });
  // the lens opens on the place when the flight lands
  map.once('moveend', () => { if (mode === 'lens') { const pt = map.project(q.at); lensAt = [pt.x, pt.y]; lensOut = false; draw2(); } else { split = map.project(q.at).x / innerWidth; draw2(); } });
}
document.getElementById('fold').onclick = () => {
  const min = panelEl.classList.toggle('min');
  document.getElementById('fold').textContent = min ? '›' : '‹';
  document.getElementById('fold').setAttribute('aria-expanded', !min);
  setPad(); if (mode === 'lens' && coarse()) centreLens();
};
function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('doc');
  document.querySelectorAll('[data-i18n]').forEach((el) => el.textContent = t(el.dataset.i18n));
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  document.querySelectorAll('[data-keep-lang]').forEach((a) => { const u = new URL(a.getAttribute('href'), location.href); if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); a.href = u.pathname + u.search; });
}
applyLang(); draw();
document.querySelectorAll('[data-lang]').forEach((b) => b.onclick = () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('lang', lang); } catch {}
  applyLang(); draw(); draw2();
  if (map.getStyle()) for (const l of map.getStyle().layers) if (l.type === 'symbol' && l.layout?.['text-field']) map.setLayoutProperty(l.id, 'text-field', labelExpr());
});
})();
