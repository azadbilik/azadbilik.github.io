(() => {
'use strict';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const $ = (id) => document.getElementById(id);
const sum = (a, i0 = 0, i1 = a.length - 1) => { let s = 0; for (let i = i0; i <= i1; i++) s += a[i]; return s; };
const LANGS = ['az', 'ru', 'en'];
let lang = (() => { const q = new URLSearchParams(location.search).get('lang'); if (LANGS.includes(q)) return q; try { const s = localStorage.getItem('lang'); if (LANGS.includes(s)) return s; } catch {} return 'az'; })();
const nf = (v, d = 0) => { const s = new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'en-GB', { maximumFractionDigits: d, minimumFractionDigits: d }).format(v); return lang === 'az' ? s.replace(/[,.]/g, (c) => (c === ',' ? ' ' : ',')) : s; };
const pc = (v, d = 0) => nf(v * 100, d) + '%';
const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[əƏ]/g, 'e').replace(/ı/g, 'i').replace(/ß/g, 'ss');

const T = {
az: { doc: 'Azərbaycan elmi: əməkdaşlıq şəbəkəsi · Azad Bilik', title: 'Elm şəbəkəsi', sub: 'Azərbaycan elmi kimlərlə birgə yazır?', years: 'İllər', tAll: 'Bütün işlər', tSmall: '≤ 20 müəllif',
  nCountries: 'Ölkələr', nInst: 'Təşkilatlar', nPeople: 'Tədqiqatçılar', nFields: 'Sahələr', nData: 'Məlumat', all: 'Hamısı',
  dom: ['Fiziki elmlər', 'Həyat elmləri', 'İctimai elmlər', 'Sağlamlıq elmləri'],
  lede: (d) => `OpenAlex-də (CC0) müəlliflərindən ən azı biri Azərbaycandakı təşkilatla əlaqələndirilmiş ${d.works} iş. Bu səhifə həmin işlərin kimlərlə birgə yazıldığını göstərir: ölkələr, təşkilatlar, tədqiqatçılar, sahələr. Rəqəmlər OpenAlex-in avtomatik oxuduğu məlumata əsaslanır və qiymətləndirmə deyil, təsvirdir; “Məlumat” bölməsində məhdudiyyətlər var.`,
  tiles: ['iş seçilmiş illərdə', 'xarici həmmüəllifi olan', 'böyük əməkdaşlıq (100+ müəllif)', 'Azərbaycan təşkilatı', 'tədqiqatçı şəbəkədə'],
  cH: 'Hansı ölkələrlə birgə yazırıq', cWhat: 'İşin müəlliflərindən birinin təşkilatı həmin ölkədə göstərilibsə, iş o ölkə ilə birgə sayılır. Bir iş bir neçə ölkəyə sayıla bilər. 2026 hələ bitməyib.',
  vH: 'İllik iş sayı', vOnly: 'yalnız Azərbaycan təşkilatları', vIntl: 'ən azı bir xarici ölkə', vBig: 'o cümlədən 100+ müəllifli',
  pH: 'Tərəfdaş ölkələr', mShare: 'Azərbaycan işlərinin payı', mCount: 'İş sayı', addC: 'Ölkə əlavə et', rH: 'Seçilmiş illərdə', rNote: (n) => `Siyahı: ${n} ölkədən ən çoxu; bir ölkəni vurun, qrafikə əlavə olunsun.`,
  cNote: (d) => `“≤ 20 müəllif” seçimi böyük fizika əməkdaşlıqlarını (yüzlərlə müəllif) çıxarır; onlar Almaniya, ABŞ, İsveçrə kimi ölkələrin payını xeyli artırır. 1991-dən əvvəl ${d.pre1991} iş var (indiki Azərbaycan təşkilatlarından); onların tərəfdaşları əsasən ${d.pre1991Partners}.`,
  iH: 'Təşkilatlar şəbəkəsi', iWhat: 'Düyün: təşkilat. Ölçü: seçilmiş illərdə iş sayı. Xətt: birgə yazılmış işlərin sayı. Dolu dairə Azərbaycan təşkilatıdır, boş halqa xarici tərəfdaş. Qrafik yalnız 100-dən az müəllifli işlərdən qurulub.',
  colorBy: 'Rəng', byDomain: 'istiqamət (4)', byField: 'sahə', minJoint: 'Ən azı birgə iş', showForeign: 'Xarici tərəfdaşları göstər', iHint: 'Sürüşdür, böyüt, düyünə vur.',
  iNote: (a, f, e) => `${a} Azərbaycan təşkilatı (ən azı 25 iş) və birgə işləri ən çox olan ${f} xarici təşkilat; ${e} əlaqə.`,
  works: 'iş', worksIn: 'seçilmiş illərdə iş', withForeign: 'xarici həmmüəllifi olan', topFields: 'Əsas sahələr', topPartners: 'Ən çox birgə iş', foreignCountries: 'Ölkə', inOA: 'OpenAlex-də aç', joint: 'birgə iş', close: 'Bağla', type: 'Növ',
  pplH: 'Tədqiqatçı şəbəkəsi', pwhat: (d) => `${d.n} tədqiqatçı (Azərbaycan təşkilatı göstərilən ən azı ${d.min} işi və şəbəkədə ən azı bir həmmüəllifi olanlar), ${d.links} həmmüəlliflik əlaqəsi. Əlaqə: ≤ ${d.cap} müəllifli ortaq işlər. Yalnız Azərbaycan təşkilatları ilə əlaqələndirilmiş müəlliflər göstərilir; xarici həmmüəlliflər yoxdur. Adlar OpenAlex-dən götürülüb və eyni adlı insanlar qarışa bilər.`,
  smallL: 'Kiçik qrupları göstər', smallN: (n) => `Kiçik qruplar · ${n}`,
  search: 'Axtar', searchPh: 'Ada görə axtar…', field: 'Sahə', anyField: 'Bütün sahələr', pHint: 'Böyüt, sürüşdür, nöqtəyə vur.', active: 'seçilmiş illərdə aktiv', noGl: 'Bu şəbəkə WebGL2 tələb edir; brauzeriniz onu dəstəkləmir.', loading: 'Yüklənir…',
  pcard: { works: 'iş', years: 'illər', inst: 'Əsas təşkilat', field: 'Əsas sahə', coauth: 'Həmmüəllif (şəbəkədə)', cites: (c, n) => `İstinad: ${c} (${n} işə)`, top: 'Ən çox istinad olunan işləri', by: (n) => `Kim istinad edir: ${n} iş`, self: (n) => `${n} — özü`, az: (n) => `${n} — Azərbaycandan`, byC: 'Ölkələr', byI: 'Təşkilatlar', byA: 'Müəlliflər', noBy: 'Kimin istinad etdiyi yalnız ən çox istinad olunan 300 tədqiqatçı üçün göstərilir.', multi: 'Bir neçə işinə istinad edən iş bir neçə dəfə sayıla bilər.', untitled: '(adsız)' },
  pNote: 'Şəbəkənin düzülüşü avtomatikdir: yaxın nöqtələr tez-tez birgə yazanlardır. Rəng əsas sahəni göstərir.',
  fH: 'Sahələr', fWhat: 'OpenAlex hər işə bir əsas mövzu verir; mövzular 26 sahəyə və 4 istiqamətə bölünür. Burada: sahədə neçə iş var və onların neçə faizində ən azı bir xarici ölkənin təşkilatı göstərilib. Aşağı pay bu sahədə işlərin əsasən yalnız Azərbaycan təşkilatları ilə yazıldığı deməkdir; bu keyfiyyət ölçüsü deyil.',
  fx: 'iş sayı (log)', fy: 'xarici həmmüəllifi olan işlərin payı', th: ['Sahə', 'İş', 'Xarici ilə', 'Pay', 'Ən çox tərəfdaş'], fSub: 'Alt sahələr', fPartners: 'Tərəfdaşlar',
  dH: 'Nəşr yerləri və məlumatın məhdudiyyətləri', dWhat: 'OpenAlex hər nəşr yerini (jurnal, konfrans) bir sıra açıq siyahılarla (CWTS Core, DOAJ, MEDLINE, ERIH PLUS və ölkə siyahıları) uyğunlaşdırır. Aşağıdakı xətt: işin çıxdığı nəşr yeri bu siyahıların heç birində olmayan işlərin payı. Bu “yırtıcı jurnal” siyahısı deyil: siyahıda olmamaq tək başına nəticə vermir.',
  vNone: 'heç bir siyahıda olmayan nəşr yeri', vCore: 'CWTS Core nəşr yeri', vDoaj: 'DOAJ-da', vNoSrc: 'nəşr yeri göstərilməyib',
  topSrc: 'Son üç ilin ən çox işi olan nəşr yerləri', thS: ['Nəşr yeri', 'Naşir', 'İş', 'Siyahılar'], listed: 'siyahılarda', unlisted: 'heç birində',
  cavH: 'Nəyi nəzərə almaq lazımdır',
  cav: (d) => [
    `Təşkilatlar OpenAlex-in müəllif adının yanındakı mətni avtomatik tanımasıdır. Səhv tanıma, eyni təşkilatın bir neçə yazılışı, institutun universitet və ya Akademiyanın altında birləşməsi və ya ayrılması rəqəmləri dəyişə bilər. Məsələn, Fizika İnstitutu OpenAlex-də iki qeyd kimi görünür; burada bir düyündə birləşdirilib, digər oxşar təkrarlar birləşdirilməyib.`,
    `Müəlliflər: OpenAlex eyni adlı insanları qarışdıra və bir insanı bir neçə qeyd kimi saxlaya bilər. Azərbaycan və rus adlarının çevrilməsi bunu artırır. Tədqiqatçı şəbəkəsi buna görə təxmini mənzərədir, fərdi hesabat deyil.`,
    `OpenAlex 2024–2026-cı illərdə Azərbaycan təşkilatları ilə əlaqələndirilmiş işlərin sayında kəskin artım göstərir (${d.growth}). Bunun nə qədəri real nəşr artımı, nə qədəri OpenAlex-in əhatəsinin və təşkilat tanımasının genişlənməsidir, bu məlumatdan ayırmaq olmur. Son üç ilin işlərinin ${d.top15} aşağıdakı 15 nəşr yerində çıxıb (siyahıda Zenodo yüklənmələri, kitab seriyaları və konfrans topluları da var).`,
    `${d.big} iş (${d.bigp}) 100 və daha çox müəllifli böyük əməkdaşlıqlardandır (əsasən yüksək enerji fizikası; OpenAlex siyahıda yalnız ilk 100 müəllifi saxlayır, ona görə ${d.outside} işdə Azərbaycan təşkilatı siyahıdan kənarda qalıb və yalnız ümumi saya düşür). Bir Azərbaycan müəllifi olan belə iş də Azərbaycan işi sayılır. “≤ 20 müəllif” seçimi bunu çıxarır.`,
    `1991-dən əvvəlki işlər indiki Azərbaycan təşkilatlarından sayılır; o dövrdə xarici tərəfdaş ölkə kodu SSRİ-nin hissəsi kimi OpenAlex-də Rusiya və ya digər indiki ölkələr kimi görünə bilər.`,
    `Ölkələr yalnız təşkilatın ölkəsidir: müəllifin vətəndaşlığı və ya doğulduğu yer yox. Əməkdaşlıq bir müəllifin iki təşkilatda göstərilməsindən də yarana bilər.`,
    `Hər nəşr yeri siyahısı fərqli meyarla qurulub və dəyişir. Açıq lisenziyalı “yırtıcı jurnal” siyahısı istifadə edilmir.`,
    `İstinad sayları OpenAlex-dəndir və yalnız OpenAlex-in tanıdığı işləri sayır; Google Scholar-dan az, Scopus-dan fərqli ola bilər. Sahələr arasında istinad adəti çox fərqlidir. Burada sıralama yoxdur: say yalnız tədqiqatçının kartında, 25-dək müəllifli işləri üzrə göstərilir.`,
  ],
  foot: (g, n) => `Məlumat: <a href="https://openalex.org">OpenAlex</a> (CC0), ${g} tarixində alınıb, ${n} iş. Təşkilat-il cədvəli: <a href="data/institution-years.csv">institution-years.csv</a>. Mənbələr, üsul və yenidən qurma: <a href="https://github.com/azadbilik/azadbilik.github.io/tree/main/sebeke/elm">README</a>. Azad Bilik: açıq, CC0.` },
ru: { doc: 'Наука Азербайджана: сеть соавторства · Azad Bilik', title: 'Сеть науки', sub: 'С кем пишет азербайджанская наука?', years: 'Годы', tAll: 'Все работы', tSmall: '≤ 20 авторов',
  nCountries: 'Страны', nInst: 'Организации', nPeople: 'Исследователи', nFields: 'Области', nData: 'Данные', all: 'Все',
  dom: ['Физические науки', 'Науки о жизни', 'Общественные науки', 'Науки о здоровье'],
  lede: (d) => `${d.works} работ в OpenAlex (CC0), у которых хотя бы один автор связан с организацией в Азербайджане. Страница показывает, с кем эти работы написаны: страны, организации, исследователи, области. Цифры опираются на автоматический разбор OpenAlex и описывают, а не оценивают; ограничения описаны в разделе «Данные».`,
  tiles: ['работ за выбранные годы', 'с зарубежным соавтором', 'большие коллаборации (100+ авторов)', 'организации Азербайджана', 'исследователей в сети'],
  cH: 'С какими странами мы пишем', cWhat: 'Работа считается совместной со страной, если организация хотя бы одного автора указана в этой стране. Одна работа может считаться для нескольких стран. 2026 год ещё не закончился.',
  vH: 'Работ в год', vOnly: 'только организации Азербайджана', vIntl: 'есть хотя бы одна зарубежная страна', vBig: 'из них 100+ авторов',
  pH: 'Страны-партнёры', mShare: 'Доля работ Азербайджана', mCount: 'Число работ', addC: 'Добавить страну', rH: 'За выбранные годы', rNote: (n) => `Список: крупнейшие из ${n} стран; нажмите на страну, чтобы добавить её на график.`,
  cNote: (d) => `Вариант «≤ 20 авторов» убирает большие физические коллаборации (сотни авторов): они заметно увеличивают долю таких стран, как Германия, США, Швейцария. До 1991 года в данных ${d.pre1991} работ (от нынешних организаций Азербайджана); партнёры в основном: ${d.pre1991Partners}.`,
  iH: 'Сеть организаций', iWhat: 'Узел: организация. Размер: число работ за выбранные годы. Линия: число совместных работ. Заполненный круг: организация Азербайджана, кольцо: зарубежный партнёр. Граф строится только по работам с числом авторов меньше 100.',
  colorBy: 'Цвет', byDomain: 'направление (4)', byField: 'область', minJoint: 'Совместных работ не менее', showForeign: 'Показывать зарубежных партнёров', iHint: 'Перетащите, приблизьте, нажмите на узел.',
  iNote: (a, f, e) => `${a} организаций Азербайджана (не менее 25 работ) и ${f} зарубежных с наибольшим числом совместных работ; ${e} связей.`,
  works: 'работ', worksIn: 'работ за выбранные годы', withForeign: 'с зарубежным соавтором', topFields: 'Основные области', topPartners: 'Больше всего совместных работ', foreignCountries: 'Страна', inOA: 'Открыть в OpenAlex', joint: 'совм. работ', close: 'Закрыть', type: 'Тип',
  pplH: 'Сеть исследователей', pwhat: (d) => `${d.n} исследователей (не менее ${d.min} работ с организацией Азербайджана и хотя бы один соавтор в сети), ${d.links} связей соавторства. Связь: общая работа с ≤ ${d.cap} авторами. Показаны только авторы, связанные с организациями Азербайджана; зарубежных соавторов нет. Имена взяты из OpenAlex; однофамильцы могут быть смешаны.`,
  smallL: 'Показать малые группы', smallN: (n) => `Малые группы · ${n}`,
  search: 'Поиск', searchPh: 'Поиск по имени…', field: 'Область', anyField: 'Все области', pHint: 'Приближайте, перетаскивайте, нажимайте на точку.', active: 'активен в выбранные годы', noGl: 'Для этой сети нужен WebGL2; ваш браузер его не поддерживает.', loading: 'Загрузка…',
  pcard: { works: 'работ', years: 'годы', inst: 'Основная организация', field: 'Основная область', coauth: 'Соавторы (в сети)', cites: (c, n) => `Цитирований: ${c} (на ${n} работ)`, top: 'Самые цитируемые работы', by: (n) => `Кто цитирует: ${n} работ`, self: (n) => `${n} — сам автор`, az: (n) => `${n} — из Азербайджана`, byC: 'Страны', byI: 'Организации', byA: 'Авторы', noBy: 'Кто цитирует, показано только для 300 самых цитируемых исследователей.', multi: 'Работа, цитирующая несколько его работ, может быть учтена несколько раз.', untitled: '(без названия)' },
  pNote: 'Расположение вычисляется автоматически: близкие точки часто пишут вместе. Цвет показывает основную область.',
  fH: 'Области', fWhat: 'OpenAlex присваивает каждой работе одну основную тему; темы сгруппированы в 26 областей и 4 направления. Здесь: сколько работ в области и в скольких из них указана организация хотя бы одной зарубежной страны. Низкая доля означает, что работы области в основном написаны только с организациями Азербайджана; это не оценка качества.',
  fx: 'число работ (лог.)', fy: 'доля работ с зарубежным соавтором', th: ['Область', 'Работ', 'С зарубежными', 'Доля', 'Главные партнёры'], fSub: 'Подобласти', fPartners: 'Партнёры',
  dH: 'Где печатаются и ограничения данных', dWhat: 'OpenAlex сопоставляет каждое издание (журнал, конференцию) с рядом открытых списков (CWTS Core, DOAJ, MEDLINE, ERIH PLUS и национальные списки). Линия показывает долю работ, вышедших в изданиях, которых нет ни в одном из этих списков. Это не список «хищнических журналов»: отсутствие в списках само по себе ничего не доказывает.',
  vNone: 'издание не в одном из списков', vCore: 'издание из CWTS Core', vDoaj: 'в DOAJ', vNoSrc: 'издание не указано',
  topSrc: 'Издания с наибольшим числом работ за последние три года', thS: ['Издание', 'Издатель', 'Работ', 'Списки'], listed: 'в списках', unlisted: 'ни в одном',
  cavH: 'Что учитывать',
  cav: (d) => [
    `Организации определяет автоматически OpenAlex по тексту рядом с именем автора. Ошибки разбора, разные написания одной организации, слияние и разделение институтов с университетом или Академией могут менять цифры. Например, Институт физики в OpenAlex значится двумя записями; здесь они объединены в один узел, другие похожие дубликаты не объединялись.`,
    `Авторы: OpenAlex может смешать однофамильцев и разделить одного человека на несколько записей; транслитерация азербайджанских и русских имён усиливает это. Поэтому сеть исследователей приблизительна и не служит персональным отчётом.`,
    `В 2024–2026 годах OpenAlex показывает резкий рост числа работ, связанных с организациями Азербайджана (${d.growth}). Отделить реальный рост публикаций от расширения охвата OpenAlex и распознавания организаций по этим данным нельзя. ${d.top15} работ последних трёх лет вышли в 15 изданиях из таблицы ниже (среди них загрузки в Zenodo, книжные серии, сборники конференций).`,
    `${d.big} работ (${d.bigp}) принадлежат большим коллаборациям (100 и более авторов, в основном физика высоких энергий; OpenAlex хранит в списке только первых 100 авторов, поэтому в ${d.outside} работах организация Азербайджана осталась за пределами списка и учтена только в общем числе). Работа с одним автором из Азербайджана тоже считается работой Азербайджана. Вариант «≤ 20 авторов» их убирает.`,
    `Работы до 1991 года отнесены к нынешним организациям Азербайджана; зарубежные партнёры того времени в OpenAlex могут значиться как Россия или другие нынешние страны.`,
    `Страна: только страна организации, не гражданство и не место рождения. Сотрудничество может возникнуть и из того, что один автор указал две организации.`,
    `Каждый список изданий составлен по своим критериям и меняется. Открытый «список хищнических журналов» не используется.`,
    `Число цитирований — из OpenAlex и учитывает только работы, известные OpenAlex; оно может быть меньше, чем в Google Scholar, и отличаться от Scopus. Обычаи цитирования сильно различаются между областями. Рейтинга здесь нет: число показано только в карточке исследователя, по работам до 25 авторов.`,
  ],
  foot: (g, n) => `Данные: <a href="https://openalex.org">OpenAlex</a> (CC0), получены ${g}, ${n} работ. Таблица «организация-год»: <a href="data/institution-years.csv">institution-years.csv</a>. Источники, метод, пересборка: <a href="https://github.com/azadbilik/azadbilik.github.io/tree/main/sebeke/elm">README</a>. Azad Bilik: открыто, CC0.` },
en: { doc: 'Science in Azerbaijan: the collaboration network · Azad Bilik', title: 'Science network', sub: 'Who does Azerbaijani research co-author with?', years: 'Years', tAll: 'All works', tSmall: '≤ 20 authors',
  nCountries: 'Countries', nInst: 'Institutions', nPeople: 'Researchers', nFields: 'Fields', nData: 'Data', all: 'All',
  dom: ['Physical Sciences', 'Life Sciences', 'Social Sciences', 'Health Sciences'],
  lede: (d) => `${d.works} works in OpenAlex (CC0) with at least one author linked to an institution in Azerbaijan. This page shows who they are written with: countries, institutions, researchers, fields. The figures rest on OpenAlex's automatic parsing and describe rather than judge; the Data section lists the limits.`,
  tiles: ['works in the chosen years', 'with a foreign co-author', 'large collaborations (100+ authors)', 'Azerbaijani institutions', 'researchers in the network'],
  cH: 'Which countries Azerbaijan co-authors with', cWhat: "A work counts for a country when at least one author's institution is listed there. One work can count for several countries. 2026 is not over yet.",
  vH: 'Works per year', vOnly: 'Azerbaijani institutions only', vIntl: 'at least one foreign country', vBig: 'of which 100+ authors',
  pH: 'Partner countries', mShare: "Share of Azerbaijan's works", mCount: 'Number of works', addC: 'Add a country', rH: 'In the chosen years', rNote: (n) => `The list: the largest of ${n} countries; click one to add it to the chart.`,
  cNote: (d) => `The “≤ 20 authors” option removes the large physics collaborations (hundreds of authors); they raise the share of countries like Germany, the US and Switzerland a lot. Before 1991 the data holds ${d.pre1991} works (from today's Azerbaijani institutions); their partners were mostly ${d.pre1991Partners}.`,
  iH: 'Institutions network', iWhat: 'Node: an institution. Size: works in the chosen years. Line: works written together. A filled circle is an Azerbaijani institution, a ring a foreign partner. The graph is built only from works with fewer than 100 authors.',
  colorBy: 'Colour', byDomain: 'domain (4)', byField: 'field', minJoint: 'At least joint works', showForeign: 'Show foreign partners', iHint: 'Drag, zoom, click a node.',
  iNote: (a, f, e) => `${a} Azerbaijani institutions (at least 25 works) and the ${f} foreign institutions with the most joint works; ${e} links.`,
  works: 'works', worksIn: 'works in the chosen years', withForeign: 'with a foreign co-author', topFields: 'Main fields', topPartners: 'Most joint works', foreignCountries: 'Country', inOA: 'Open in OpenAlex', joint: 'joint works', close: 'Close', type: 'Type',
  pplH: 'Researcher network', pwhat: (d) => `${d.n} researchers (at least ${d.min} works with an Azerbaijani institution and at least one co-author in the network), ${d.links} co-authorship links. A link: a shared work with ≤ ${d.cap} authors. Only authors linked to Azerbaijani institutions are shown; foreign co-authors are not. Names come from OpenAlex; people with the same name may be merged.`,
  smallL: 'Show small groups', smallN: (n) => `Small groups · ${n}`,
  search: 'Search', searchPh: 'Search by name…', field: 'Field', anyField: 'All fields', pHint: 'Zoom, drag, click a point.', active: 'active in the chosen years', noGl: 'This network needs WebGL2, which your browser does not support.', loading: 'Loading…',
  pcard: { works: 'works', years: 'years', inst: 'Main institution', field: 'Main field', coauth: 'Co-authors (in network)', cites: (c, n) => `Cited ${c === '1' ? 'once' : c + ' times'} (${n} ${n === '1' ? 'work' : 'works'})`, top: 'Most cited works', by: (n) => `Who cites: ${n} works`, self: (n) => `${n} by the researcher themself`, az: (n) => `${n} from Azerbaijan`, byC: 'Countries', byI: 'Institutions', byA: 'Authors', noBy: 'Who cites is shown for the 300 most cited researchers only.', multi: 'A work citing several of their works can be counted more than once.', untitled: '(untitled)' },
  pNote: 'The layout is automatic: points that sit close are people who often write together. Colour is the main field.',
  fH: 'Fields', fWhat: 'OpenAlex gives each work one primary topic; topics group into 26 fields and 4 domains. Here: how many works a field has and in how many of them an institution of at least one foreign country is listed. A low share means the field’s works are mostly written with Azerbaijani institutions only; it is not a quality measure.',
  fx: 'works (log)', fy: 'share of works with a foreign co-author', th: ['Field', 'Works', 'With foreign', 'Share', 'Main partners'], fSub: 'Subfields', fPartners: 'Partners',
  dH: 'Where it is published, and the limits of the data', dWhat: "OpenAlex matches each venue (journal, conference) against open lists (CWTS Core, DOAJ, MEDLINE, ERIH PLUS and national lists). The line shows the share of works whose venue is on none of them. It is not a list of “predatory journals”: absence from the lists proves nothing by itself.",
  vNone: 'venue on none of the lists', vCore: 'CWTS Core venue', vDoaj: 'in DOAJ', vNoSrc: 'no venue given',
  topSrc: 'Venues with the most works in the last three years', thS: ['Venue', 'Publisher', 'Works', 'Lists'], listed: 'listed', unlisted: 'none',
  cavH: 'What to keep in mind',
  cav: (d) => [
    `Institutions are OpenAlex's automatic reading of the text next to an author's name. Misreadings, several spellings of one institution, and institutes merged into or split from a university or the Academy can all move the numbers. For example, the Institute of Physics appears in OpenAlex as two records; they are merged into one node here, other similar duplicates are not.`,
    `Authors: OpenAlex can merge people who share a name and split one person into several records; transliteration of Azerbaijani and Russian names makes it worse. The researcher network is therefore a rough picture, not an individual's record.`,
    `OpenAlex shows a sharp rise in works linked to Azerbaijani institutions in 2024–2026 (${d.growth}). This data cannot separate real growth in publishing from OpenAlex's wider coverage and better institution matching. ${d.top15} of the last three years' works appear in the 15 venues of the table below (they include Zenodo uploads, book series and conference proceedings).`,
    `${d.big} works (${d.bigp}) come from large collaborations (100 or more authors, mostly high-energy physics; OpenAlex keeps only the first 100 authors in its list, so in ${d.outside} works the Azerbaijani institution falls outside it and counts only in the overall totals). A work with a single Azerbaijani author counts as an Azerbaijani work. The “≤ 20 authors” option removes them.`,
    `Works before 1991 are attributed to today's Azerbaijani institutions; foreign partners of that time may show in OpenAlex as Russia or other present-day countries.`,
    `Country means the institution's country only, not citizenship or birthplace. A tie can also arise from one author listing two institutions.`,
    `Each venue list has its own criteria and changes over time. No openly licensed “predatory journal” list is used.`,
    `Citation counts come from OpenAlex and count only works OpenAlex knows; they can be lower than Google Scholar's and differ from Scopus's. Citation habits differ widely between fields. There is no ranking here: the count is shown only on a researcher's card, for their works with at most 25 authors.`,
  ],
  foot: (g, n) => `Data: <a href="https://openalex.org">OpenAlex</a> (CC0), retrieved ${g}, ${n} works. Institution-by-year table: <a href="data/institution-years.csv">institution-years.csv</a>. Sources, method and rebuild: <a href="https://github.com/azadbilik/azadbilik.github.io/tree/main/sebeke/elm">README</a>. Azad Bilik: open, CC0.` },
};
const t = (k) => T[lang][k] ?? T.en[k];

// ---------------------------------------------------------------- state
let D = null, A = null, Y0 = 1970, Y1 = 2026;
const S = { from: 1991, to: 2026, small: false, metric: 'share', sel: new Set(['TR', 'RU', 'IR', 'US', 'DE', 'GB', 'CN']), icolor: 'domain', iminw: 5, iforeign: true, pcolor: 'domain', pfield: -1 };
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const domCol = () => [css('--d0'), css('--d1'), css('--d2'), css('--d3')];
const FIELD_PAL_L = ['#2F6F96', '#4F8A2B', '#C07A0C', '#B2384A', '#7A5C8E', '#2A9D8F', '#D1603D', '#6B705C', '#C9A227', '#3D5A80', '#A44A7C'];
const FIELD_PAL_D = ['#6FB3CC', '#A9BC6A', '#E0A64A', '#E8828C', '#B596C9', '#5FC4B8', '#EE8F6C', '#A5A58D', '#E5C65A', '#7FA3D0', '#D985B3'];
const isDark = () => window.abTheme ? window.abTheme.dark() : matchMedia('(prefers-color-scheme: dark)').matches;
let fieldRank = [], fieldColorIdx = new Map();
const fieldCol = (fi) => { if (fi < 0 || fi === 255) return css('--muted'); const k = fieldColorIdx.get(fi); const pal = isDark() ? FIELD_PAL_D : FIELD_PAL_L; return k === undefined ? css('--muted') : pal[k]; };
const colorFor = (mode, fi) => (fi < 0 || fi === 255) ? css('--muted') : mode === 'domain' ? domCol()[D.fields[fi].domain] : fieldCol(fi);
const fname = (f) => f.name;
const cname = (c) => (c.name[lang] || c.name.en);
const regionName = (code) => { try { return new Intl.DisplayNames([lang === 'az' ? 'az' : lang], { type: 'region' }).of(code) || code; } catch { return code; } };
const iy = (y) => y - Y0;
const rng = (a) => sum(a, S.from - Y0, S.to - Y0);
const hex2rgba = (h, a = 1) => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = h; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255, a]; };
const rgbOf = (h) => { const c = hex2rgba(h); return [Math.round(c[0] * 255), Math.round(c[1] * 255), Math.round(c[2] * 255)]; };

// totals under the "teams" switch
const tAll = () => S.small ? D.totals.small : D.totals.all;
const tIntl = () => S.small ? D.totals.smallIntl : D.totals.intl;
const cVals = (c) => S.small ? c.small : c.all;

// ---------------------------------------------------------------- tooltip helper
function showTip(el, html, ev, host) {
  el.innerHTML = html; el.hidden = false;
  const r = host.getBoundingClientRect();
  let x = ev.clientX - r.left + 14, y = ev.clientY - r.top + 12;
  if (x + el.offsetWidth > r.width - 4) x = ev.clientX - r.left - el.offsetWidth - 14;
  if (y + el.offsetHeight > r.height - 4) y = Math.max(4, r.height - el.offsetHeight - 4);
  el.style.left = Math.max(4, x) + 'px'; el.style.top = Math.max(4, y) + 'px';
}

// ---------------------------------------------------------------- generic svg line/bar charts
function chartFrame(svg, h, yMax, yFmt, opts = {}) {
  const w = Math.max(280, svg.parentNode.clientWidth), m = { l: opts.yTitle ? 46 : 40, r: 10, t: 8, b: 22 };
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const x = d3.scaleLinear([Y0 + (opts.x0 ?? 0), Y1], [m.l, w - m.r]);
  const y = d3.scaleLinear([0, yMax], [h - m.b, m.t]).nice();
  const xs = opts.bars ? d3.scaleBand(d3.range(x.domain()[0], Y1 + 1), [m.l, w - m.r]).paddingInner(.15) : null;
  let g = '';
  for (const v of y.ticks(4)) g += `<line class="grid" x1="${m.l}" x2="${w - m.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${m.l - 6}" y="${y(v) + 3}" text-anchor="end">${yFmt(v)}</text>`;
  const step = w < 520 ? 10 : 5, x0 = x.domain()[0];
  for (let yr = Math.ceil(x0 / step) * step; yr <= Y1; yr += step) g += `<text x="${opts.bars ? xs(yr) + xs.bandwidth() / 2 : x(yr)}" y="${h - 5}" text-anchor="middle">${yr}</text>`;
  return { w, h, m, x, y, xs, g };
}
function hoverYear(svg, tip, fr, content) {
  const host = svg.parentNode;
  const move = (ev) => {
    const r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * fr.w / r.width;
    const yr = Math.max(fr.x.domain()[0], Math.min(Y1, Math.round(fr.x.invert(px))));
    const cx = fr.xs ? fr.xs(yr) + fr.xs.bandwidth() / 2 : fr.x(yr);
    let cross = svg.querySelector('.cross'); if (!cross) { cross = document.createElementNS('http://www.w3.org/2000/svg', 'line'); cross.setAttribute('class', 'cross'); svg.appendChild(cross); }
    cross.setAttribute('x1', cx); cross.setAttribute('x2', cx); cross.setAttribute('y1', fr.m.t); cross.setAttribute('y2', fr.h - fr.m.b);
    showTip(tip, content(yr), ev, host);
  };
  svg.onpointermove = move; svg.onpointerdown = move;
  svg.onpointerleave = () => { tip.hidden = true; const c = svg.querySelector('.cross'); if (c) c.remove(); };
}

function drawVolume() {
  const svg = $('volume'), tip = $('tip-volume');
  const tot = tAll(), intl = tIntl(), h = window.innerWidth < 600 ? 200 : 260;
  const x0 = 20; // 1990
  const fr = chartFrame(svg, h, d3.max(tot.slice(x0)), (v) => nf(v), { bars: true, x0 });
  let s = fr.g;
  const yrs = d3.range(Y0 + x0, Y1 + 1);
  const cOnly = css('--second'), cIntl = css('--accent');
  for (const yr of yrs) {
    const i = iy(yr), on = yr >= S.from && yr <= S.to, bw = fr.xs.bandwidth(), bx = fr.xs(yr);
    const a = tot[i] - intl[i], b = intl[i];
    s += `<g opacity="${on ? 1 : .25}"><rect x="${bx}" width="${bw}" y="${fr.y(a)}" height="${fr.y(0) - fr.y(a)}" fill="${cOnly}"/><rect x="${bx}" width="${bw}" y="${fr.y(a + b)}" height="${fr.y(a) - fr.y(a + b)}" fill="${cIntl}"/></g>`;
  }
  svg.innerHTML = s;
  hoverYear(svg, tip, fr, (yr) => { const i = iy(yr); return `<b>${yr}${yr === Y1 ? ' *' : ''}</b><div class="row"><span><i style="background:${cIntl}"></i>${t('vIntl')}</span><span>${nf(intl[i])}</span></div><div class="row"><span><i style="background:${cOnly}"></i>${t('vOnly')}</span><span>${nf(tot[i] - intl[i])}</span></div><div class="row"><span>${t('vBig')}</span><span>${nf(D.totals.big[i])}</span></div>`; });
  $('vlegend').innerHTML = `<span><i style="--c:${cOnly}"></i>${t('vOnly')}</span><span><i style="--c:${cIntl}"></i>${t('vIntl')}</span>`;
}

const cPalette = () => isDark() ? ['#6FB3CC', '#E8828C', '#A9BC6A', '#E0A64A', '#B596C9', '#5FC4B8', '#EE8F6C', '#7FA3D0', '#E5C65A', '#D985B3', '#A5A58D', '#8FD16E', '#CDA56A', '#9AA5E0']
  : ['#1F5C73', '#A81E28', '#5B6B2E', '#C07A0C', '#7A5C8E', '#2A9D8F', '#D1603D', '#3D5A80', '#8A6A3B', '#A44A7C', '#6B705C', '#3E8E3E', '#8A4B2E', '#4C5BA8'];
function cColor(code) { const i = D.countries.findIndex((c) => c.code === code); return cPalette()[i % 14]; }

function drawPartners() {
  const svg = $('partners'), tip = $('tip-partners'), totA = tAll(), h = window.innerWidth < 600 ? 240 : 320;
  const sel = D.countries.filter((c) => S.sel.has(c.code));
  const val = (c, i) => S.metric === 'share' ? (totA[i] ? cVals(c)[i] / totA[i] : 0) : cVals(c)[i];
  const x0 = 20;
  const yMax = Math.max(0.01, d3.max(sel, (c) => d3.max(d3.range(x0, Y1 - Y0 + 1), (i) => val(c, i))) || 1);
  const fr = chartFrame(svg, h, yMax, (v) => S.metric === 'share' ? pc(v) : nf(v), { x0 });
  let s = fr.g;
  const line = d3.line().x((i) => fr.x(Y0 + i)).y((i) => fr.y(val_)).curve(d3.curveMonotoneX);
  for (const c of sel) {
    const pts = d3.range(x0, Y1 - Y0 + 1).map((i) => `${i === x0 ? 'M' : 'L'}${fr.x(Y0 + i).toFixed(1)},${fr.y(val(c, i)).toFixed(1)}`).join('');
    s += `<path class="ln" d="${pts}" stroke="${cColor(c.code)}"/>`;
  }
  s += `<rect x="${fr.x(S.from)}" width="${Math.max(0, fr.x(S.to) - fr.x(S.from))}" y="${fr.m.t}" height="${h - fr.m.b - fr.m.t}" fill="var(--ink)" opacity=".05" pointer-events="none"/>`;
  svg.innerHTML = s;
  hoverYear(svg, tip, fr, (yr) => { const i = iy(yr); return `<b>${yr}${yr === Y1 ? ' *' : ''}</b>` + [...sel].sort((a, b) => val(b, i) - val(a, i)).map((c) => `<div class="row"><span><i style="background:${cColor(c.code)}"></i>${esc(cname(c))}</span><span>${S.metric === 'share' ? pc(val(c, i), 1) : nf(val(c, i))}</span></div>`).join(''); });
}

function drawCountryList() {
  const top = D.countries.map((c) => ({ c, v: rng(cVals(c)) })).sort((a, b) => b.v - a.v);
  const max = top[0]?.v || 1, totIntl = rng(tIntl());
  $('crank').innerHTML = top.slice(0, 18).map(({ c, v }) => `<li><button type="button" data-c="${c.code}" aria-pressed="${S.sel.has(c.code)}" style="--c:${cColor(c.code)}"><span class="nm">${esc(cname(c))}</span><span class="bt"><i style="width:${(100 * v / max).toFixed(1)}%"></i></span><span class="v">${nf(v)}</span></button></li>`).join('');
  $('crank').querySelectorAll('button').forEach((b) => b.onclick = () => { toggleCountry(b.dataset.c); });
  $('cchips').innerHTML = D.countries.slice(0, 0).map(() => '').join('');
  const chips = [...S.sel].map((code) => D.countries.find((c) => c.code === code)).filter(Boolean);
  $('cchips').innerHTML = chips.map((c) => `<button type="button" aria-pressed="true" data-c="${c.code}" style="--c:${cColor(c.code)}"><i></i>${esc(cname(c))}</button>`).join('');
  $('cchips').querySelectorAll('button').forEach((b) => b.onclick = () => toggleCountry(b.dataset.c));
  const sel = $('addc'); const cur = sel.value;
  sel.innerHTML = `<option value="">…</option>` + D.countries.filter((c) => !S.sel.has(c.code)).map((c) => `<option value="${c.code}">${esc(cname(c))}</option>`).join('');
  sel.value = ''; void cur;
}
function toggleCountry(code) { if (S.sel.has(code)) S.sel.delete(code); else S.sel.add(code); drawCountryList(); drawPartners(); }

// ---------------------------------------------------------------- tiles
function drawTiles() {
  const all = rng(tAll()), intl = rng(tIntl()), big = rng(D.totals.big);
  const nA = D.institutions.filter((r) => r.cc === 'AZ' && rng(r.w) > 0).length;
  const vals = [nf(all), all ? pc(intl / all) : '–', all ? pc(big / rng(D.totals.all)) : '–', nf(nA), nf(A.n)];
  $('tiles').innerHTML = vals.map((v, i) => `<div class="tile"><b>${v}</b><span>${t('tiles')[i]}</span></div>`).join('');
  if (S.small) $('tiles').children[2].querySelector('b').textContent = pc(big / (rng(D.totals.all) || 1));
}

// ---------------------------------------------------------------- the two networks (shared/graph.js: sigma.js over graphology)
// Both are laid out at build time (scripts/layout.mjs, ForceAtlas2): the page passes the positions and shows them settled.
// The year slider, the minimum and the field only hide and show (setFilter), they never move a node.
let GX = null; const gx = () => (GX ??= import('/shared/graph.js'));
const posFrom = (q, n) => { const p = {}; for (let i = 0; i < n; i++) p[i] = { x: q[2 * i], y: -q[2 * i + 1] }; return p; };
const gstrings = () => ({ search: t('searchPh') });
// a phone's stage is narrow: its nodes are drawn smaller (down to 60 %)
const zk = (el) => Math.min(1, Math.max(0.6, el.clientWidth / 1000));

// ---- institutions
const I = { g: null, nodes: [], links: [], W: null, sel: null, ready: false };
function initInstitutions() {
  I.nodes = D.institutions.map((r, i) => ({ id: i, i, r, az: r.cc === 'AZ' }));
  I.links = D.edges.map(([a, b, y], k) => ({ id: 'e' + k, source: a, target: b, y, tot: sum(y), v: 0 }));
  instStats();
  return gx().then(({ createGraph }) => {
    I.g = createGraph($('istage'), {
      nodes: I.nodes, edges: I.links, positions: posFrom(D.ipos, I.nodes.length),
      label: (n) => n.r.name, color: instColor, hollow: (n) => !n.az, size: (n) => instRad(n, I.W[n.i]) * zk($('istage')),
      edgeColor: () => 'var(--muted)', edgeWidth: (l) => Math.min(3, 0.5 + Math.round(Math.sqrt(l.v) * 2) / 10), edgeAlpha: 0.22,
      arrows: false, curve: 0.1, edgeClick: false, keepIsolated: true, labelSize: 11.5, reshape: true, stretch: 1.4, fill: true, strings: gstrings(),
      tooltip: (n) => tipInst(n), panel: $('icard'),
      onSelect: (f) => { I.sel = f?.type === 'node' ? I.nodes[+f.id] : null; cardInst(I.sel); },
    });
    I.ready = true; drawInst();
    return I.g.ready;
  });
}
function instStats() {
  // works per node in range; foreign nodes sized by joint works with Azerbaijani nodes
  const w = new Float64Array(I.nodes.length);
  I.nodes.forEach((n) => { if (n.az) w[n.i] = rng(n.r.w); });
  I.links.forEach((l) => { l.v = rng(l.y); const a = I.nodes[l.source], b = I.nodes[l.target]; if (!a.az) w[a.i] += l.v; if (!b.az) w[b.i] += l.v; });
  I.W = w; return w;
}
function instColor(n) { return n.az ? colorFor(S.icolor, n.r.f[0]?.[0] ?? -1) : css('--muted'); }
const instRad = (n, w) => (n.az ? 2.5 : 2) + Math.min(20, Math.sqrt(w) * 0.2);
const instOn = (n) => (n.az ? I.W[n.i] > 0 : S.iforeign && I.W[n.i] >= S.iminw);
function drawInst() {
  if (!I.ready) return;
  instStats();
  I.g.setFilter(instOn, (l) => l.v >= S.iminw && (S.iforeign || (I.nodes[l.source].az && I.nodes[l.target].az)));
  I.g.relabel();
}
function tipInst(n) {
  const fc = n.az ? `<div class="row"><span>${t('withForeign')}</span><span>${nf(rng(n.r.fw))}</span></div>` : '';
  return `<div class="gt"><b>${esc(n.r.name)}</b><div class="row"><span>${n.az ? t('worksIn') : t('joint')}</span><span>${nf(I.W[n.i])}</span></div>${fc}</div>`;
}
function spark(arr, from, to, color) {
  const w = 280, h = 48, a = arr.slice(20), max = Math.max(1, d3.max(a)), bw = w / a.length;
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${a.map((v, i) => { const yr = 1990 + i; return `<rect x="${(i * bw + .5).toFixed(1)}" width="${(bw - 1).toFixed(1)}" y="${(h - h * v / max).toFixed(1)}" height="${(h * v / max).toFixed(1)}" fill="${color}" opacity="${yr >= from && yr <= to ? 1 : .3}"/>`; }).join('')}</svg>`;
}
function cardInst(n) {
  const el = $('icard'); if (!n) { el.innerHTML = ''; return; }
  const parts = [];
  I.links.forEach((l) => { if (l.v > 0 && (l.source === n.i || l.target === n.i)) { const o = I.nodes[l.source === n.i ? l.target : l.source]; parts.push([o, l.v]); } });
  parts.sort((a, b) => b[1] - a[1]);
  const flds = n.az ? n.r.f.map(([fi]) => D.fields[fi].name).join(', ') : '';
  el.innerHTML = `<h4>${esc(n.r.name)}</h4><p>${n.az ? esc(regionName('AZ')) : esc(regionName(n.r.cc))} · ${esc(n.r.type ?? '')}</p>`
    + (n.az ? spark(n.r.w, S.from, S.to, instColor(n)) + `<p>${nf(rng(n.r.w))} ${t('worksIn')} · ${nf(rng(n.r.fw))} ${t('withForeign')}</p>${flds ? `<p>${t('topFields')}: ${esc(flds)}</p>` : ''}` : '')
    + `<p style="margin-top:.6rem">${t('topPartners')}</p><ul>${parts.slice(0, 8).map(([o, v]) => `<li><span><button type="button" class="lk" data-i="${o.i}">${esc(o.r.name)}</button>${o.az ? '' : ' (' + esc(o.r.cc) + ')'}</span><span>${nf(v)}</span></li>`).join('')}</ul>`
    + `<p><a href="https://openalex.org/institutions/${n.r.id}" rel="noopener">${t('inOA')} ↗</a></p>`;
  el.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => I.g.focus(+b.dataset.i)));
}
function legendFor(el, mode) {
  if (mode === 'domain') el.innerHTML = t('dom').map((d, i) => `<span><i style="--c:${domCol()[i]}"></i>${esc(d)}</span>`).join('');
  else el.innerHTML = fieldRank.slice(0, 11).map(([fi]) => `<span><i style="--c:${fieldCol(fi)}"></i>${esc(D.fields[fi].name)}</span>`).join('') + `<span><i style="--c:${css('--muted')}"></i>…</span>`;
}

// ---- researchers
const P = { g: null, ready: false, sel: -1, N: 0, small: null, smallOn: false, groups: 0, block: null };
async function initPeople() {
  const [nb, lb, mb, pb] = await Promise.all(['authors-nodes.bin', 'authors-links.bin', 'authors-linkmeta.bin', 'authors-pos.bin'].map((f) => fetch('data/' + f).then((r) => r.arrayBuffer())));
  const N = A.n; P.N = N;
  P.w = new Uint16Array(nb, 0, N); P.inst = new Uint16Array(nb, 2 * N, N); P.first = new Uint8Array(nb, 4 * N, N); P.last = new Uint8Array(nb, 5 * N, N); P.field = new Uint8Array(nb, 6 * N, N);
  P.links = new Uint32Array(lb); P.lw = new Uint8Array(mb).filter((_, i) => i % 2 === 0); P.ly = new Uint8Array(mb).filter((_, i) => i % 2 === 1);
  const M = P.links.length / 2; P.M = M; P.small = new Uint8Array(pb, 4 * N, N);
  { // the researchers in small groups, tied to no one of the main network: a block beside it, off by default
    const up = Int32Array.from({ length: N }, (_, i) => i), find = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
    for (let k = 0; k < M; k++) if (P.small[P.links[2 * k]]) { const a = find(P.links[2 * k]), b = find(P.links[2 * k + 1]); if (a !== b) up[a] = b; }
    for (let i = 0; i < N; i++) if (P.small[i] && find(i) === i) P.groups++;
  }
  const nodes = Array.from({ length: N }, (_, i) => ({ id: i }));
  const edges = Array.from({ length: M }, (_, k) => ({ id: 'l' + k, k, source: P.links[2 * k], target: P.links[2 * k + 1] }));
  const { createGraph } = await gx();
  P.g = createGraph($('pstage'), {
    nodes, edges, positions: posFrom(new Int16Array(pb, 0, 2 * N), N), fill: true,
    notes: () => (P.smallOn ? peopleNote() : []), revealable: (n) => !P.smallOn && P.small[n.id] && personOn0(n.id), onReveal: () => setPeopleSmall(true),
    label: (n) => A.names[n.id], color: (n) => colorFor(S.pcolor, P.field[n.id] === 255 ? -1 : P.field[n.id]),
    size: (n) => (1.4 + Math.min(9, Math.sqrt(P.w[n.id]) * 0.42)) * zk($('pstage')),
    edgeAlpha: 0.2, lodEdgeWidth: 0.5, reshape: true, stretch: 1.7, arrows: false, curve: 0.1, keepIsolated: true, labelSize: 11, strings: gstrings(),
    tooltip: (n) => tipPeople(n.id), panel: $('pcard'),
    onSelect: (f) => { P.sel = f?.type === 'node' ? +f.id : -1; cardPerson(P.sel); },
  });
  P.ready = true; paintPeople(false);
  await P.g.ready;
}
const personOn0 = (i) => (P.first[i] + 1950) <= S.to && (P.last[i] + 1950) >= S.from && (S.pfield < 0 || P.field[i] === S.pfield);
const personOn = (i) => personOn0(i) && (P.smallOn || !P.small[i]);
function peopleNote() {
  if (!P.block) { let x0 = Infinity, y1 = -Infinity; P.g.graph.forEachNode((id, a) => { if (P.small[+id]) { x0 = Math.min(x0, a.x); y1 = Math.max(y1, a.y); } }); P.block = { x: x0, y: y1 }; }
  const r = P.g.renderer, k = r.viewportToGraph({ x: 0, y: 0 }).y - r.viewportToGraph({ x: 0, y: 14 }).y;
  return [{ x: P.block.x, y: P.block.y + k, text: t('smallN')(nf(P.groups)) }];
}
function setPeopleSmall(on) { P.smallOn = on; $('psmall').checked = on; paintPeople(false); P.g?.refit(); }
$('psmall').onchange = (e) => setPeopleSmall(e.target.checked);
function paintPeople(recolor) {
  if (!P.ready) return;
  P.g.setFilter((n) => personOn(n.id), (e) => (P.ly[e.k] + 1950) <= S.to);
  if (recolor) P.g.relabel();
  let active = 0; for (let i = 0; i < P.N; i++) if (personOn0(i)) active++;
  $('pcount').textContent = `${nf(active)} / ${nf(P.N)} ${t('active')}`;
}
let paintTimer; const paintPeopleSoon = () => { clearTimeout(paintTimer); paintTimer = setTimeout(() => paintPeople(false), 80); };
function personInfo(i) {
  const inst = P.inst[i] === 65535 ? '' : D.institutions[P.inst[i]].name, fi = P.field[i] === 255 ? '' : D.fields[P.field[i]].name;
  return { inst, fi };
}
function tipPeople(i) { const { inst, fi } = personInfo(i); return `<div class="gt"><b>${esc(A.names[i])}</b><div>${esc(inst)}</div><div class="muted">${esc(fi)} · ${P.w[i]} ${t('pcard').works} · ${P.first[i] + 1950}–${P.last[i] + 1950}</div></div>`; }
function cardPerson(i) {
  const el = $('pcard');
  if (i < 0) { el.innerHTML = ''; return; }
  const { inst, fi } = personInfo(i), c = t('pcard'), co = [];
  P.g.graph.forEachEdge(String(i), (key, a, s2, t2) => co.push([+(s2 === String(i) ? t2 : s2), P.lw[+key.slice(1)]]));
  co.sort((a, b) => b[1] - a[1] || P.w[b[0]] - P.w[a[0]]);
  el.innerHTML = `<h4>${esc(A.names[i])}</h4><p>${esc(inst)}</p><p>${c.field}: ${esc(fi)}<br>${nf(P.w[i])} ${c.works} · ${c.years}: ${P.first[i] + 1950}–${P.last[i] + 1950}</p><p style="margin-top:.6rem">${c.coauth}: ${co.length}</p><ul>${co.slice(0, 10).map(([j, w]) => `<li><span><button type="button" class="lk" data-j="${j}">${esc(A.names[j])}</button></span><span>${w}</span></li>`).join('')}</ul>`;
  el.querySelectorAll('[data-j]').forEach((b) => (b.onclick = () => P.g.focus(+b.dataset.j)));
  const box = document.createElement('div'); el.append(box);
  citesOf(i).then((e) => { if (e && box.isConnected) { box.innerHTML = citesHtml(e); box.querySelectorAll('[data-j]').forEach((b) => (b.onclick = () => P.g.focus(+b.dataset.j))); } });
}
// citations: shards of researchers (data/cites/<n>.json), fetched when a card opens
const citeShards = new Map();
function citesOf(i) {
  const sz = D.authorsMeta.shard, k = Math.floor(i / sz);
  if (!sz) return Promise.resolve(null);
  if (!citeShards.has(k)) citeShards.set(k, fetch(`data/cites/${k}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null));
  return citeShards.get(k).then((s) => s?.[i % sz] ?? null);
}
let regionNames; const ccName = (cc) => { try { if (regionNames?.l !== lang) regionNames = { l: lang, d: new Intl.DisplayNames([lang], { type: 'region' }) }; return regionNames.d.of(cc); } catch { return cc; } };
function citesHtml(e) {
  const c = t('pcard');
  if (!e.c) return '';
  const li = (name, n, j = -1) => `<li><span>${j >= 0 ? `<button type="button" class="lk" data-j="${j}">${esc(name)}</button>` : esc(name)}</span><span>${nf(n)}</span></li>`;
  let h = `<p style="margin-top:.6rem">${c.cites(nf(e.c), nf(e.n))}</p><p>${c.top}</p><ul class="works">${e.top.map(([ti, y, n, id]) => `<li><span><a href="https://openalex.org/${id}" target="_blank" rel="noopener">${esc(ti || c.untitled)}</a> <span class="muted">${y}</span></span><span>${nf(n)}</span></li>`).join('')}</ul>`;
  if (!e.by) return h + `<p class="muted">${c.noBy}</p>`;
  const b = e.by;
  h += `<p style="margin-top:.6rem">${c.by(nf(b.n))}</p><p>${c.az(nf(b.az))} · ${c.self(nf(b.self))}</p>`;
  h += `<p>${c.byC}</p><ul>${b.countries.map(([cc, n]) => li(ccName(cc), n)).join('')}</ul>`;
  h += `<p>${c.byI}</p><ul>${b.insts.map(([nm, n]) => li(nm, n)).join('')}</ul>`;
  h += `<p>${c.byA}</p><ul>${b.authors.map(([nm, n, j]) => li(nm, n, j)).join('')}</ul>`;
  if (b.multi) h += `<p class="muted">${c.multi}</p>`;
  return h;
}

// ---------------------------------------------------------------- fields
let fSort = 'w';
function fieldRows() {
  return D.fields.map((f, i) => { const w = S.small ? sum(f.sm, S.from - Y0, S.to - Y0) : rng(f.w), n = S.small ? sum(f.smIntl, S.from - Y0, S.to - Y0) : rng(f.intl); return { i, f, w, n, p: w ? n / w : 0 }; }).filter((r) => r.w > 0);
}
function drawFields() {
  const rows = fieldRows(), svg = $('fscatter'), tip = $('tip-fields'), w = Math.max(300, svg.parentNode.clientWidth), h = w < 600 ? 300 : 380, m = { l: 46, r: 14, t: 10, b: 36 };
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const x = d3.scaleLog([Math.max(1, d3.min(rows, (r) => r.w) * .8), d3.max(rows, (r) => r.w) * 1.2], [m.l, w - m.r]), y = d3.scaleLinear([0, 1], [h - m.b, m.t]);
  let s = '';
  for (const v of [0, .25, .5, .75, 1]) s += `<line class="grid" x1="${m.l}" x2="${w - m.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${m.l - 6}" y="${y(v) + 3}" text-anchor="end">${pc(v)}</text>`;
  for (const v of x.ticks(5)) if (Number.isInteger(Math.log10(v)) || [2, 5].includes(v / 10 ** Math.floor(Math.log10(v)))) s += `<text x="${x(v)}" y="${h - 18}" text-anchor="middle">${nf(v)}</text>`;
  s += `<text x="${(m.l + w - m.r) / 2}" y="${h - 3}" text-anchor="middle">${t('fx')}</text><text transform="translate(11 ${(m.t + h - m.b) / 2}) rotate(-90)" text-anchor="middle">${t('fy')}</text>`;
  const dc = domCol();
  for (const r of rows) s += `<circle data-i="${r.i}" cx="${x(r.w)}" cy="${y(r.p)}" r="${5 + (r.i === selField ? 2 : 0)}" fill="${dc[r.f.domain]}" stroke="${r.i === selField ? css('--ink') : css('--paper')}" stroke-width="${r.i === selField ? 2 : 1}" opacity=".9" style="cursor:pointer"/>`;
  svg.innerHTML = s;
  svg.querySelectorAll('circle').forEach((c) => { const r = rows.find((q) => q.i === +c.dataset.i); c.onpointermove = (ev) => showTip(tip, `<b>${esc(r.f.name)}</b><div class="row"><span>${t('works')}</span><span>${nf(r.w)}</span></div><div class="row"><span>${t('withForeign')}</span><span>${pc(r.p)}</span></div>`, ev, svg.parentNode); c.onpointerleave = () => tip.hidden = true; c.onclick = () => { selField = r.i; drawFields(); }; });
  $('flegend').innerHTML = t('dom').map((d, i) => `<span><i style="--c:${dc[i]}"></i>${esc(d)}</span>`).join('');
  // table
  const sorted = [...rows].sort((a, b) => fSort === 'p' ? b.p - a.p : b.w - a.w); const th = t('th');
  const topP = (f) => f.partners.slice(0, 3).map(([c]) => { return regionName(c); }).join(', ');
  $('ftable').innerHTML = `<thead><tr><th>${th[0]}</th><th class="n"><button type="button" data-s="w" ${fSort === 'w' ? 'aria-sort="descending"' : ''}>${th[1]}</button></th><th class="n">${th[2]}</th><th class="n"><button type="button" data-s="p" ${fSort === 'p' ? 'aria-sort="descending"' : ''}>${th[3]}</button></th><th>${th[4]}</th></tr></thead><tbody>${sorted.map((r) => `<tr data-i="${r.i}" tabindex="0" aria-selected="${r.i === selField}"><td><i style="--c:${dc[r.f.domain]}"></i>${esc(r.f.name)}</td><td class="n">${nf(r.w)}</td><td class="n">${nf(r.n)}</td><td class="n">${pc(r.p)}</td><td>${esc(topP(r.f))}</td></tr>`).join('')}</tbody>`;
  $('ftable').querySelectorAll('th button').forEach((b) => b.onclick = () => { fSort = b.dataset.s; drawFields(); });
  $('ftable').querySelectorAll('tbody tr').forEach((tr) => { tr.onclick = () => { selField = +tr.dataset.i; drawFields(); }; tr.onkeydown = (e) => { if (e.key === 'Enter') { selField = +tr.dataset.i; drawFields(); } }; });
  const fd = $('fdetail');
  if (selField >= 0 && rows.find((r) => r.i === selField)) { const f = D.fields[selField]; fd.innerHTML = `<h3>${esc(f.name)}</h3><p class="note">${t('fSub')}: ${esc(f.sub.map(([n, c]) => `${n} (${nf(c)})`).join(' · '))}<br>${t('fPartners')}: ${esc(f.partners.map(([c, n]) => { return `${regionName(c)} (${nf(n)})`; }).join(' · '))}</p>`; } else fd.innerHTML = '';
}
let selField = -1;

// ---------------------------------------------------------------- venues
function drawVenues() {
  const svg = $('venues'), tip = $('tip-venues'), V = D.venues, h = window.innerWidth < 600 ? 200 : 260, x0 = 25;
  const share = (a) => a.map((v, i) => D.totals.all[i] ? v / D.totals.all[i] : 0);
  const ser = [{ k: 'vNone', a: share(V.none), c: css('--accent') }, { k: 'vCore', a: share(V.core), c: css('--second') }, { k: 'vDoaj', a: share(V.doaj), c: css('--d1') }, { k: 'vNoSrc', a: share(V.nosource), c: css('--muted') }];
  const fr = chartFrame(svg, h, 1, (v) => pc(v), { x0 });
  let s = fr.g;
  for (const q of ser) s += `<path class="ln" stroke="${q.c}" d="${d3.range(x0, Y1 - Y0 + 1).map((i) => `${i === x0 ? 'M' : 'L'}${fr.x(Y0 + i).toFixed(1)},${fr.y(q.a[i]).toFixed(1)}`).join('')}"/>`;
  s += `<rect x="${fr.x(Math.max(S.from, Y0 + x0))}" width="${Math.max(0, fr.x(S.to) - fr.x(Math.max(S.from, Y0 + x0)))}" y="${fr.m.t}" height="${h - fr.m.b - fr.m.t}" fill="var(--ink)" opacity=".05" pointer-events="none"/>`;
  svg.innerHTML = s;
  hoverYear(svg, tip, fr, (yr) => { const i = iy(yr); return `<b>${yr}${yr === Y1 ? ' *' : ''}</b>` + ser.map((q) => `<div class="row"><span><i style="background:${q.c}"></i>${t(q.k)}</span><span>${pc(q.a[i], 1)}</span></div>`).join('') + `<div class="row"><span>${t('works')}</span><span>${nf(D.totals.all[i])}</span></div>`; });
  $('venlegend').innerHTML = ser.map((q) => `<span><i style="--c:${q.c}"></i>${t(q.k)}</span>`).join('');
  const th = t('thS');
  $('srctable').innerHTML = `<thead><tr><th>${th[0]}</th><th>${th[1]}</th><th class="n">${th[2]}</th><th>${th[3]}</th></tr></thead><tbody>${V.recentTop.map((r) => `<tr style="cursor:default"><td>${esc(r.name)}</td><td>${esc(r.host ?? '')}</td><td class="n">${nf(r.n)}</td><td>${[r.core ? 'CWTS Core' : '', r.doaj ? 'DOAJ' : '', r.listed ? `${r.listed} ${t('listed')}` : ''].filter(Boolean).join(', ') || t('unlisted')}</td></tr>`).join('')}</tbody>`;
}

// ---------------------------------------------------------------- chrome: language, years, presets
function setRange(a, b, from) {
  S.from = Math.min(a, b); S.to = Math.max(a, b);
  $('r-from').value = S.from; $('r-to').value = S.to; $('o-from').textContent = S.from; $('o-to').textContent = S.to;
  const lo = +$('r-from').min, hi = +$('r-from').max; $('fill').style.left = (100 * (S.from - lo) / (hi - lo)) + '%'; $('fill').style.right = (100 - 100 * (S.to - lo) / (hi - lo)) + '%';
  document.querySelectorAll('#presets button').forEach((b2) => b2.setAttribute('aria-pressed', +b2.dataset.a === S.from && +b2.dataset.b === S.to));
  void from;
}
function refresh(light) {
  drawTiles(); drawVolume(); drawPartners(); drawCountryList(); drawInst(); if (I.sel) cardInst(I.sel); drawFields(); drawVenues();
  if (!light) paintPeopleSoon(); else paintPeopleSoon();
  document.querySelectorAll('#teams button').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.v === 'small') === S.small));
  document.querySelectorAll('#metric button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === S.metric));
}
function words() {
  const d = D, big = sum(d.totals.big), all = sum(d.totals.all);
  const g = (y) => sum(d.totals.all, iy(y), iy(y));
  return { works: nf(d.works), pre1991: nf(d.pre1991), pre1991Partners: d.pre1991Partners.slice(0, 4).map(([c]) => { const cc = d.countries.find((q) => q.code === c); return cc ? cname(cc) : c; }).join(', ') || '–',
    growth: `${nf(g(2022))} → ${nf(g(2023))} → ${nf(g(2024))} → ${nf(g(2025))} → ${nf(g(2026))}`, big: nf(big), bigp: pc(big / all, 1), outside: nf(d.outside), top15: pc(d.venues.topShare) };
}
function applyLang() {
  document.documentElement.lang = lang; document.title = t('doc'); drawSov();
  document.querySelectorAll('[data-i18n]').forEach((e) => { const v = t(e.dataset.i18n); if (typeof v === 'string') e.textContent = v; });
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  document.querySelectorAll('[data-keep-lang]').forEach((a) => { const u = new URL(a.getAttribute('href'), location.href); if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); a.href = u.pathname + u.search; });
  document.querySelectorAll('#presets button').forEach((b) => { b.textContent = b.dataset.a === '1970' && b.dataset.b === '2026' ? t('all') : b.dataset.label; });
  if (!D) return;
  const w = words();
  $('lede').textContent = t('lede')(w);
  $('cnote').textContent = t('cNote')(w) + ' ' + t('rNote')(D.countries.length + D.countriesRest);
  $('inote').textContent = t('iNote')(D.azCount, D.institutions.length - D.azCount, D.edges.length);
  $('pwhat').textContent = t('pplH') && t('pwhat')({ n: nf(A.n), links: nf(A.links), min: A.minWorks, cap: A.cap });
  $('pnote').textContent = t('pNote');
  $('caveats').innerHTML = t('cav')(w).map((x) => `<li>${esc(x)}</li>`).join('');
  $('foot').innerHTML = `<p>${t('foot')(D.generated, nf(D.works))}</p>`;
  const pf = $('pfield'), cur = pf.value; pf.innerHTML = `<option value="-1">${t('anyField')}</option>` + fieldRank.map(([fi]) => `<option value="${fi}">${esc(D.fields[fi].name)}</option>`).join(''); pf.value = cur || '-1';
  legendFor($('ilegend'), S.icolor); legendFor($('plegend'), S.pcolor);
  I.g?.setStrings(gstrings()); P.g?.setStrings(gstrings());
  refresh(); if (P.sel >= 0) cardPerson(P.sel);
}
function buildPresets() {
  const defs = [['1991', '2026', '1991–'], ['1991', '1999', '1990s'], ['2000', '2009', '2000s'], ['2010', '2019', '2010s'], ['2020', '2026', '2020–'], ['1970', '2026', '']];
  $('presets').innerHTML = defs.map(([a, b, l]) => `<button type="button" data-a="${a}" data-b="${b}" data-label="${l}">${l}</button>`).join('');
  $('presets').querySelectorAll('button').forEach((b) => b.onclick = () => { setRange(+b.dataset.a, +b.dataset.b); refresh(); });
}

document.querySelectorAll('[data-lang]').forEach((b) => b.onclick = () => { lang = b.dataset.lang; try { localStorage.setItem('lang', lang); } catch {} const u = new URL(location.href); if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); history.replaceState(null, '', u); applyLang(); });
for (const id of ['r-from', 'r-to']) $(id).addEventListener('input', () => {
  let a = +$('r-from').value, b = +$('r-to').value; if (id === 'r-from' && a > b) b = a; if (id === 'r-to' && b < a) a = b; setRange(a, b); refresh(true);
});
document.querySelectorAll('#teams button').forEach((b) => b.onclick = () => { S.small = b.dataset.v === 'small'; refresh(); });
document.querySelectorAll('#metric button').forEach((b) => b.onclick = () => { S.metric = b.dataset.v; refresh(); });
$('addc').onchange = (e) => { if (e.target.value) { S.sel.add(e.target.value); drawCountryList(); drawPartners(); } };
$('icolor').onchange = (e) => { S.icolor = e.target.value; legendFor($('ilegend'), S.icolor); drawInst(); if (I.sel) cardInst(I.sel); };
$('iminw').onchange = (e) => { S.iminw = +e.target.value; drawInst(); if (I.sel) cardInst(I.sel); };
$('iforeign').onchange = (e) => { S.iforeign = e.target.checked; drawInst(); };
$('pcolor').onchange = (e) => { S.pcolor = e.target.value; legendFor($('plegend'), S.pcolor); paintPeople(true); };
$('pfield').onchange = (e) => { S.pfield = +e.target.value; paintPeople(false); };
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { drawSov(); if (!D) return; drawVolume(); drawPartners(); drawFields(); drawVenues(); }, 120); });
addEventListener('themechange', () => { drawSov(); if (D) { legendFor($('ilegend'), S.icolor); legendFor($('plegend'), S.pcolor); refresh(); paintPeople(true); } });
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (D) setTimeout(() => { legendFor($('ilegend'), S.icolor); legendFor($('plegend'), S.pcolor); refresh(); }, 50); });

// ---------------------------------------------------------------- before 1991: dissertations published in Baku (RSL catalogue)
const SV = {
  az: { jump: '1991-ə qədər', place: 'Nəşr yeri', inAz: 'Azərbaycanda', outAz: 'Azərbaycandan kənarda', h: '1991-ə qədər: dissertasiyalar', what: (n, p, d) => `Rusiya Dövlət Kitabxanasının kataloqunda 1991-ə qədər ${n} dissertasiya və avtoreferat (${p} müəllif, ${d} doktorluq): Bakıda, Gəncədə, Sumqayıtda nəşr olunanlar və Moskva, Leninqrad, Tbilisi və başqa şəhərlərdə azərbaycanlı ata adı (oğlu / qızı) və ya Azərbaycan adı keçənlər. OpenAlex bu illəri demək olar ki, görmür. Adla axtarın (latın və ya kiril).`,
    field: 'Elm sahəsi', all: 'Hamısı', q: 'Ad və ya mövzu…', cand: 'namizədlik', doc: 'doktorluq', shown: (n, m) => `${n} nəticə${m > n ? ` (ilk ${n} göstərilir, cəmi ${m})` : ''}`, hint: 'Ad yazın: məsələn, Sultanov, Əliyeva, Гулиев.',
    autoref: 'avtoreferat', disser: 'dissertasiya', note: 'Mənbə: Rusiya Dövlət Kitabxanasının açıq kataloqu (search.rsl.ru), 1930–1991; yalnız biblioqrafik məlumat. Bakıdan kənarda ata adı yazılmayan azərbaycanlılar düşə bilər; Türkmən və Qırğız alimləri (onlarda da oğlu / qızı var) Azərbaycan adı keçmirsə çıxarılıb. Avtoreferat və onun dissertasiyası bir sətirdir. 1976-dan sonrakı kəskin eniş kataloqun əhatəsindən də, 1975-ci il dissertasiya şuraları islahatından da ola bilər; bu məlumat bunu ayırd etmir. ' },
  ru: { jump: 'До 1991', place: 'Место издания', inAz: 'в Азербайджане', outAz: 'вне Азербайджана', h: 'До 1991 года: диссертации', what: (n, p, d) => `${n} диссертаций и авторефератов до 1991 года из каталога Российской государственной библиотеки (${p} авторов, ${d} докторских): изданные в Баку, Кировабаде, Сумгаите, а также в Москве, Ленинграде, Тбилиси и других городах, если в записи есть азербайджанское отчество (оглы / кызы) или упомянут Азербайджан. OpenAlex эти годы почти не видит. Ищите по имени (латиницей или кириллицей).`,
    field: 'Отрасль науки', all: 'Все', q: 'Имя или тема…', cand: 'кандидатская', doc: 'докторская', shown: (n, m) => `${n} результатов${m > n ? ` (показаны первые ${n} из ${m})` : ''}`, hint: 'Введите имя: например, Султанов, Алиева, Guliyev.',
    autoref: 'автореферат', disser: 'диссертация', note: 'Источник: открытый каталог Российской государственной библиотеки (search.rsl.ru), 1930–1991; только библиографические данные. Вне Баку могут не попасть азербайджанцы, у которых в записи нет отчества с «оглы / кызы»; туркменские и киргизские учёные (у них тоже «оглы / кызы») исключены, если в записи нет Азербайджана. Автореферат и его диссертация — одна строка. Резкий спад после 1975 года может быть связан и с полнотой каталога, и с реформой диссертационных советов 1975 года; по этим данным это не различить. ' },
  en: { jump: 'Before 1991', place: 'Published', inAz: 'in Azerbaijan', outAz: 'outside Azerbaijan', h: 'Before 1991: dissertations', what: (n, p, d) => `${n} dissertations and avtoreferats (author's abstracts) up to 1991 in the Russian State Library's catalogue (${p} authors, ${d} doctoral): those published in Baku, Ganja (Kirovabad) and Sumgait, and those published in Moscow, Leningrad, Tbilisi and elsewhere whose record has an Azerbaijani patronymic (oglu / qizi) or names Azerbaijan. OpenAlex barely sees these years. Search by name (Latin or Cyrillic).`,
    field: 'Branch of science', all: 'All', q: 'Name or topic…', cand: 'candidate', doc: 'doctoral', shown: (n, m) => `${n} ${n === '1' ? 'result' : 'results'}${m > n ? ` (first ${n} of ${m} shown)` : ''}`, hint: 'Type a name: e.g. Sultanov, Aliyeva, Гулиев.',
    autoref: 'avtoreferat', disser: 'dissertation', note: 'Source: the Russian State Library’s open catalogue (search.rsl.ru), 1930–1991; bibliographic facts only. Outside Azerbaijan, Azerbaijanis whose record has no «оглы / кызы» patronymic can be missed; Turkmen and Kyrgyz scholars (who also use it) are left out unless the record names Azerbaijan. An avtoreferat and its dissertation are one line. The sharp drop after 1975 may come from the catalogue’s coverage or from the 1975 reform of dissertation councils; this data cannot tell which. ' },
};
const BR = { 'технических': ['texnika', 'технические', 'engineering'], 'физико-математических': ['fizika-riyaziyyat', 'физико-математические', 'physics and mathematics'], 'филологических': ['filologiya', 'филологические', 'philology'],
  'биологических': ['biologiya', 'биологические', 'biology'], 'химических': ['kimya', 'химические', 'chemistry'], 'медицинских': ['tibb', 'медицинские', 'medicine'], 'геолого-минералогических': ['geologiya-mineralogiya', 'геолого-минералогические', 'geology and mineralogy'],
  'исторических': ['tarix', 'исторические', 'history'], 'экономических': ['iqtisadiyyat', 'экономические', 'economics'], 'сельскохозяйственных': ['kənd təsərrüfatı', 'сельскохозяйственные', 'agriculture'], 'педагогических': ['pedaqogika', 'педагогические', 'education'],
  'философских': ['fəlsəfə', 'философские', 'philosophy'], 'географических': ['coğrafiya', 'географические', 'geography'], 'искусствоведения': ['sənətşünaslıq', 'искусствоведение', 'art history'], 'юридических': ['hüquq', 'юридические', 'law'],
  'ветеринарных': ['baytarlıq', 'ветеринарные', 'veterinary'], 'архитектуры': ['memarlıq', 'архитектура', 'architecture'], 'фармацевтических': ['əczaçılıq', 'фармацевтические', 'pharmacy'], 'психологических': ['psixologiya', 'психологические', 'psychology'], other: ['digər', 'другое', 'other'] };
const sv = (k) => SV[lang][k] ?? SV.en[k];
const brName = (b) => (BR[b] ?? [b, b, b])[['az', 'ru', 'en'].indexOf(lang)];
// loose Latin skeleton so «Sultanov», «Cəfərov», «Джафаров» and «Zahida»/«Захида» meet
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
const LAT = { ə: 'a', ä: 'a', ü: 'u', ö: 'o', ı: 'i', ş: 'sh', ç: 'ch', ğ: 'g', x: 'h', c: 'dzh', j: 'zh', q: 'g', w: 'v' };
const skel = (s) => s.toLowerCase().replace(/kh/g, 'h').split('').map((ch) => CYR[ch] ?? LAT[ch] ?? ch).join('').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
// vowels differ most between Azerbaijani and Russian spellings (Gültəkin / Гюльтекин): match on consonants too
const cons = (s) => s.replace(/[aeiouy]/g, '').replace(/(.)\1+/g, '$1');
const SOV = { d: null, loading: null, branch: -1, place: '', q: '' };
const AZ_PLACES = new Set(['Баку', 'Кировабад', 'Гянджа', 'Сумгаит', 'Нахичевань', 'Шуша', 'Шеки', 'Нуха', 'Ленкорань', 'Куба', 'Мингечаур', 'Степанакерт', 'Ханкенди', 'Агдам', 'Евлах']);
const placeOk = (x) => { const pl = SOV.d.places[x[9]]?.[0] ?? ''; return !SOV.place || (SOV.place === 'az' ? AZ_PLACES.has(pl) : SOV.place === 'out' ? !AZ_PLACES.has(pl) : pl === SOV.place); };
function loadSov() {
  SOV.loading ??= fetch('data/rsl.json').then((r) => r.json()).then((d) => { SOV.d = d; d.sk = d.items.map((x) => skel(x[0] + ' ' + x[1])); d.ck = d.sk.map((x) => x.split(' ').map(cons).join(' ')); drawSov(); });
  return SOV.loading;
}
function drawSov() {
  $('sJump').textContent = sv('jump'); $('sH').textContent = sv('h'); $('sFieldL').textContent = sv('field'); $('sq').placeholder = sv('q'); $('snote').textContent = sv('note');
  const d = SOV.d; if (!d) return;
  const people = new Set(d.items.map((x) => x[0])).size, docs = d.items.filter((x) => x[2] === 'd').length;
  $('sWhat').textContent = sv('what')(nf(d.items.length), nf(people), nf(docs));
  $('sPlaceL').textContent = sv('place');
  const sp = $('splace'); sp.innerHTML = `<option value="">${esc(sv('all'))}</option><option value="az">${esc(sv('inAz'))}</option><option value="out">${esc(sv('outAz'))}</option>` + d.places.filter(([p2, n]) => p2 && n >= 20).map(([p2, n]) => `<option value="${esc(p2)}">${esc(p2)} (${nf(n)})</option>`).join(''); sp.value = SOV.place;
  const sel = $('sbranch'); sel.innerHTML = `<option value="-1">${esc(sv('all'))}</option>` + d.branches.map(([b, n], i) => `<option value="${i}">${esc(brName(b))} (${nf(n)})</option>`).join(''); sel.value = SOV.branch;
  // yearly bars, candidate and doctoral stacked
  const yrs = d3.range(1930, 1992), cand = new Map(), doc = new Map();
  for (const x of d.items) if ((SOV.branch < 0 || x[3] === SOV.branch) && placeOk(x)) (x[2] === 'd' ? doc : cand).set(x[6], ((x[2] === 'd' ? doc : cand).get(x[6]) ?? 0) + 1);
  const svg = $('schart'), w = Math.max(280, svg.parentNode.clientWidth), h = window.innerWidth < 600 ? 180 : 220, m = { l: 40, r: 10, t: 8, b: 22 };
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const xs = d3.scaleBand(yrs, [m.l, w - m.r]).paddingInner(.15), y = d3.scaleLinear([0, d3.max(yrs, (yr) => (cand.get(yr) ?? 0) + (doc.get(yr) ?? 0)) || 1], [h - m.b, m.t]).nice();
  const cC = css('--second'), cD = css('--accent');
  let g = '';
  for (const v of y.ticks(4)) g += `<line class="grid" x1="${m.l}" x2="${w - m.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${m.l - 6}" y="${y(v) + 3}" text-anchor="end">${nf(v)}</text>`;
  for (let yr = 1930; yr <= 1990; yr += w < 520 ? 20 : 10) g += `<text x="${xs(yr) + xs.bandwidth() / 2}" y="${h - 5}" text-anchor="middle">${yr}</text>`;
  for (const yr of yrs) { const a = cand.get(yr) ?? 0, b = doc.get(yr) ?? 0, bx = xs(yr), bw = xs.bandwidth(); g += `<rect x="${bx}" width="${bw}" y="${y(a)}" height="${y(0) - y(a)}" fill="${cC}"/><rect x="${bx}" width="${bw}" y="${y(a + b)}" height="${y(a) - y(a + b)}" fill="${cD}"/>`; }
  svg.innerHTML = g;
  const tip = $('tip-sov');
  svg.onpointermove = svg.onpointerdown = (ev) => { const r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * w / r.width, i = Math.max(0, Math.min(yrs.length - 1, Math.floor((px - m.l) / xs.step()))), yr = yrs[i];
    showTip(tip, `<b>${yr}</b><div class="row"><span><i style="background:${cC}"></i>${sv('cand')}</span><span>${nf(cand.get(yr) ?? 0)}</span></div><div class="row"><span><i style="background:${cD}"></i>${sv('doc')}</span><span>${nf(doc.get(yr) ?? 0)}</span></div>`, ev, svg.parentNode); };
  svg.onpointerleave = () => { tip.hidden = true; };
  $('slegend').innerHTML = `<span><i style="--c:${cC}"></i>${sv('cand')}</span><span><i style="--c:${cD}"></i>${sv('doc')}</span>`;
  listSov();
}
function listSov() {
  const d = SOV.d, q = skel(SOV.q), out = $('slist');
  if (q.length < 3) { out.innerHTML = ''; $('scount').textContent = sv('hint'); return; }
  const words = q.split(' ').map((wd) => [wd, cons(wd)]), hit = [];
  // exact spellings first, then whole-word ones in the name, then consonant-only matches
  const nameSk = (i) => d.sk[i].slice(0, skel(d.items[i][0]).length);
  d.items.forEach((x, i) => {
    if (!((SOV.branch < 0 || x[3] === SOV.branch) && placeOk(x))) return;
    let sc = 0;
    for (const [wd, cw] of words) { if (d.sk[i].includes(wd)) sc += 2 + (new RegExp(`(^| )${wd}`).test(nameSk(i)) ? 1 : 0); else if (cw.length >= 3 && d.ck[i].includes(cw)) sc += 1; else return; }
    hit.push([sc, x]);
  });
  hit.sort((p1, p2) => p2[0] - p1[0] || p1[1][6] - p2[1][6]); hit.forEach((h2, k) => (hit[k] = h2[1]));
  const MAX = 150;
  $('scount').textContent = sv('shown')(nf(Math.min(MAX, hit.length)), hit.length);
  const rec = (id, k) => id ? `<a href="https://search.rsl.ru/ru/record/${id}" target="_blank" rel="noopener">${sv(k)}</a>` : '';
  out.innerHTML = hit.slice(0, MAX).map((x) => `<li><div class="nm">${esc(x[0])} <span class="muted">${esc(d.places[x[9]]?.[0] || '')} ${x[6]}</span></div><div class="ti">${esc(x[1])}</div><div class="mt">${x[2] === 'd' ? sv('doc') : sv('cand')} · ${esc(brName(d.branches[x[3]][0]))}${x[4] ? ' · ' + esc(x[4]) : ''}${d.insts[x[5]][0] ? ' · ' + esc(d.insts[x[5]][0]) : ''} · ${[rec(x[7], 'autoref'), rec(x[8], 'disser')].filter(Boolean).join(', ')}</div></li>`).join('');
}
$('sbranch').onchange = (e) => { SOV.branch = +e.target.value; drawSov(); };
$('splace').onchange = (e) => { SOV.place = e.target.value; drawSov(); };
{ let tm; $('sq').oninput = (e) => { clearTimeout(tm); tm = setTimeout(() => { SOV.q = e.target.value; if (SOV.d) listSov(); else loadSov(); }, 150); }; }
if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { loadSov(); io.disconnect(); } }, { rootMargin: '400px' }); io.observe($('sovet')); } else loadSov();

// ---------------------------------------------------------------- boot
(async () => {
  buildPresets();
  const [d, a] = await Promise.all([fetch('data/elm.json').then((r) => r.json()), fetch('data/authors.json').then((r) => r.json())]);
  D = d; A = a; [Y0, Y1] = D.years;
  for (const id of ['r-from', 'r-to']) { $(id).min = Y0; $(id).max = Y1; }
  const q = new URLSearchParams(location.search);
  const f = +q.get('from') || 1991, to = +q.get('to') || Y1; setRange(Math.max(Y0, f), Math.min(Y1, to));
  if (q.get('teams') === 'small') S.small = true;
  fieldRank = D.fields.map((f2, i) => [i, sum(f2.w)]).sort((x, y) => y[1] - x[1]); fieldRank.slice(0, 11).forEach(([fi], k) => fieldColorIdx.set(fi, k));
  applyLang();
  const fail = (id) => (e) => { console.error(e); $(id).innerHTML = `<div class="nogl">${esc(String(e.message || e))}</div>`; };
  initInstitutions().catch(fail('istage'));
  // the researchers' network (12,000 people) is built when it comes near the screen
  const go = () => { if (!P.started) { P.started = true; initPeople().catch(fail('pstage')); } };
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { go(); io.disconnect(); } }, { rootMargin: '600px' }); io.observe($('pstage')); } else go();
  window.__elm = { S, D, I, P, ready: true };
})();
})();
