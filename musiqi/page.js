(() => {
const LANGS = ['az', 'ru', 'en'];
let lang = LANGS.includes(document.documentElement.lang) ? document.documentElement.lang : 'az';
const T = {
  az: { doc: 'Azərbaycan musiqisi: muğam, aşıq, estrada, caz · Azad Bilik', tree: 'Ağac', treeTitle: 'Musiqi ağacı', treeSub: 'Janrlar haradan gəlir, kim kimdən öyrənib', tradition: 'Ənənə', lane_trad: 'Xalq və ənənə', lane_classic: 'Klassik', lane_popular: 'Estrada və pop', lane_jazz: 'Caz', fromL: 'Haradan:', intoL: 'Nəyə keçdi:', openGenre: 'Hamısı', sourcesL: 'Mənbə', abroad: 'xaricdə', textLink: 'Bu əlaqə Vikipediya cümləsinə əsaslanır', lineageH: 'Ustad və şagirdlər', lineageNote: 'Kim kimdən öyrənib: Wikidata və Vikipediya cümlələri (Silsilə, Bəstəkarlar, Caz). Qırıq xətt və * — Vikipediya cümləsi; adı keçidli olanların səhifəsi var.', treeNote: 'Bir janra basın: haradan gəldiyi və nəyə keçdiyi işıqlanır, aşağıda musiqiçiləri, əsərləri və ustad–şagird xətləri. Tarixlər əsərlərin premyeralarından (Wikidata) və göstərilən Vikipediya məqalələrindəndir; qırıq xətt — kənardan gələn təsir.', dastgahs: 'Muğam dəstgahları', dastgahsSub: 'Yeddi əsas dəstgah və onların şöbələri', dastgah: 'Muğam dəstgahı', sobeler: 'Şöbələr', sobeN: (n) => `${n} şöbə`, sobeNote: 'Şöbələr dəstgahdakı sırası ilə. Yazısı olanlar rəqəmlə, olmayanlar qırıq xətlə; birinə basanda yalnız onun yazıları qalır.', noneYet: 'Bu şöbənin hələ yazısı yoxdur.', mNote: 'Şöbələr musiqi xəritəsindəki kimi (Vikipediya). Yazılar kataloqdan: adı dəstgahı, yalnız ona aid şöbəni və ya ona aid zərbi muğamı çəkənlər; iki dəstgahda olan şöbə (Vilayəti, Üşşaq…) adına görə ayrılmır, yeddidən kənar dəstgahlar (Orta Mahur, Mahur-Hindi) da.', pages: 'Səhifələr', lineage: 'Silsilə', karabakh: 'Qarabağ xanəndələri', karabakhSub: '24 səs, üç nəsil', composers: 'Bəstəkarlar', jazzP: 'Caz', estradaP: 'Estrada', home: 'Əsas', search: 'Axtar', browse: 'Bölmələr', periods: 'Dövrlər', genres: 'Janrlar', schools: 'Məktəblər', works: 'Opera, balet, simfoniya', worksShort: 'Əsərlər', free: 'Azad yazılar · tam',
    p_early: 'İlk yazılar', p_soviet: 'Sovet dövrü', p_indep: 'Müstəqillik', pd_early: '1900–1920, qrammofon', pd_soviet: '1920–1991', pd_indep: '1991-dən',
    g_mugham: 'Muğam', g_instr: 'Tar və kamança', g_ashiq: 'Aşıq', g_classic: 'Klassika', g_estrada: 'Estrada', g_pop: 'Pop', g_jazz: 'Caz',
    gd_mugham: 'Xanəndələr', gd_instr: 'Ustad ifaçılar', gd_ashiq: 'Saz və dastan', gd_classic: 'Bəstəkarlar', gd_estrada: 'Mahnı və müğənnilər', gd_pop: 'Müasir', gd_jazz: 'Muğam-caz və sonrası',
    school: 'Məktəb', schoolOf: (n) => `${n} məktəbi`, schoolSub: (n) => `Ustad və şagirdləri · ${n}`, artist: 'Musiqiçi', work: (t) => ({ opera: 'Opera', ballet: 'Balet', musical: 'Musiqili komediya', orchestral: 'Simfonik əsər' })[t] ?? 'Əsər',
    collection: 'Toplu', popular: 'Dinlə', albums: 'Albomlar', albumsNote: 'Apple Music kataloqundan. İl nəşrin ilidir (çox vaxt köhnə yazının yenidən buraxılışı), yazıldığı il deyil.', artists: 'Musiqiçilər', alsoIn: 'Bu musiqiçi həm də', teachers: 'Məktəb',
    play: 'Çal', pause: 'Dayandır', prev: 'Əvvəlki', next: 'Növbəti', vol: 'Səs', seek: 'Yer', title: 'Ad', album: 'Albom', dur: 'Müddət', all: 'Hamısı', showAll: 'Hamısını göstər',
    hello: 'Azərbaycan musiqisi', helloSub: 'Dövr, janr və məktəb üzrə: qrammofon valından Sovet estradasına, muğamdan caza.', quick: 'Tez keçid',
    searchPh: 'Musiqiçi, əsər, mahnı…', noHits: 'Heç nə tapılmadı.', hitsA: 'Musiqiçilər', hitsW: 'Əsərlər', hitsT: 'Mahnılar',
    pv: 'Apple Music · 30 san.', pvLong: '30 saniyəlik fraqment, Apple Music-dən', fullFree: 'Tam · azad', onApple: 'Apple Music-də dinlə', onCommons: 'Commons-da', freeMark: 'azad',
    tracks: (n) => `${n} yazı`, people: (n) => `${n} musiqiçi`, by: 'ifa', composer: 'Bəstəkar', perf: 'İfaçılar', yrs: (b, d) => b ? `${b}–${d ?? ''}` : '',
    err: 'Yüklənmədi, növbətiyə keçirəm', videos: 'Videolar · YouTube', noEmbed: 'Videoya baxmaq olmur (sahibi icazə vermir), növbətiyə keçirəm', song: 'Mahnı', bigger: 'Böyüt', closeV: 'Videonu bağla', video: 'Video', songVideo: 'Mahnı və ya video', playVideo: 'Videonu çal', videosNote: 'Yalnız rəsmi kanallardan: AzTV, Mədəniyyət TV, İctimai TV və Radio, Opera və Balet Teatrı, Filarmoniya, Musiqili Teatr, Musiqi Mədəniyyəti Muzeyi, Azərbaycanfilm, Qosteleradiofond (Sovet televiziya və radio arxivi), musiqiçilərin öz rəsmi kanalları və YouTube-un «Topic» kanalları. Burada çalınır (youtube-nocookie.com).', onYT: 'YouTube-da', page: 'Musiqi səhifələrində',
    aboutH: 'Necə yığılıb', about: 'Səs: Apple Music-in 30 saniyəlik fraqmentləri birbaşa Apple-dan gəlir və hər biri Apple Music-dəki yazıya aparır; heç nə saxlanmır. «Tam · azad» yazılar ictimai mülkiyyətdədir (Wikimedia Commons) və tam çalınır. Musiqiçilər: xanəndə, tarzən və aşıq siyahısı, <a href="bestekarlar/">Bəstəkarlar</a>, <a href="caz/">Caz</a>, <a href="estrada/">Estrada</a> (Wikidata). Dövr: musiqiçinin 18 yaşından ölümünə qədər çalışdığı illər. Məktəb: <a href="silsile/">Silsilə</a> və bəstəkarların ustad–şagird əlaqələri. Əsərlər: Apple Music-də əsərin adı və bəstəkarın soyadı ilə axtarılıb.',
    gaps: 'Nə yoxdur: Sovet dövrü yazılarının çoxu (Melodiya) Apple Music-də ya yoxdur, ya da ifaçının adı ilə deyil, orkestr və ya toplu adı ilə yerləşdirilib. Bülbül, Cabbar Qaryağdıoğlu, Qaya kvarteti, Dövlət Estrada Orkestri üçün kataloqda etibarlı uyğunluq tapılmadı; Bülbülün və Qaryağdıoğlunun azad qrammofon yazıları burada tam çalınır. Sovet dövrü yazılarının və opera tamaşalarının bir hissəsi rəsmi YouTube kanallarındadır (Qosteleradiofond, AzTV, Opera və Balet Teatrı…): onlar musiqiçinin və əsərin səhifəsində «Videolar» altındadır. Başqalarının yüklədikləri burada yoxdur.' },
  ru: { doc: 'Азербайджанская музыка: мугам, ашуги, эстрада, джаз · Azad Bilik', tree: 'Древо', treeTitle: 'Древо музыки', treeSub: 'Откуда пришли жанры, кто у кого учился', tradition: 'Традиция', lane_trad: 'Народное и традиция', lane_classic: 'Классика', lane_popular: 'Эстрада и поп', lane_jazz: 'Джаз', fromL: 'Откуда:', intoL: 'Во что перешло:', openGenre: 'Всё', sourcesL: 'Источник', abroad: 'за рубежом', textLink: 'Эта связь основана на фразе из Википедии', lineageH: 'Учителя и ученики', lineageNote: 'Кто у кого учился: Wikidata и фразы Википедии (Силсиле, Композиторы, Джаз). Пунктир и * — фраза Википедии; у имён-ссылок есть страница.', treeNote: 'Нажмите на жанр: подсветится, откуда он пришёл и во что перешёл, ниже — музыканты, сочинения и линии «учитель — ученик». Даты — по премьерам сочинений (Wikidata) и указанным статьям Википедии; пунктир — влияние извне.', dastgahs: 'Дастгяхи мугама', dastgahsSub: 'Семь основных дастгяхов и их шёбе', dastgah: 'Дастгях мугама', sobeler: 'Шёбе', sobeN: (n) => `шёбе: ${n}`, sobeNote: 'Шёбе в порядке исполнения. С записями — с числом, без записей — пунктиром; нажатие оставляет только записи этого шёбе.', noneYet: 'Записей этого шёбе пока нет.', mNote: 'Шёбе — как на музыкальной карте (Википедия). Записи из каталога: те, что в названии называют дастгях, шёбе только этого дастгяха или его зерби-мугам; шёбе, общие для двух дастгяхов (Вилаяти, Ушшаг…), по названию не распределяются, как и дастгяхи вне семи (Орта Махур, Махур-Хинди).', pages: 'Страницы', lineage: 'Силсиле', karabakh: 'Карабахские ханенде', karabakhSub: '24 голоса, три поколения', composers: 'Композиторы', jazzP: 'Джаз', estradaP: 'Эстрада', home: 'Главная', search: 'Поиск', browse: 'Разделы', periods: 'Эпохи', genres: 'Жанры', schools: 'Школы', works: 'Опера, балет, симфония', worksShort: 'Сочинения', free: 'Свободные записи · целиком',
    p_early: 'Первые записи', p_soviet: 'Советская эпоха', p_indep: 'Независимость', pd_early: '1900–1920, граммофон', pd_soviet: '1920–1991', pd_indep: 'с 1991',
    g_mugham: 'Мугам', g_instr: 'Тар и кяманча', g_ashiq: 'Ашуги', g_classic: 'Классика', g_estrada: 'Эстрада', g_pop: 'Поп', g_jazz: 'Джаз',
    gd_mugham: 'Ханенде', gd_instr: 'Мастера-исполнители', gd_ashiq: 'Саз и дастан', gd_classic: 'Композиторы', gd_estrada: 'Песни и певцы', gd_pop: 'Современное', gd_jazz: 'Джаз-мугам и после',
    school: 'Школа', schoolOf: (n) => `Школа: ${n}`, schoolSub: (n) => `Мастер и ученики · ${n}`, artist: 'Музыкант', work: (t) => ({ opera: 'Опера', ballet: 'Балет', musical: 'Музыкальная комедия', orchestral: 'Симфоническое сочинение' })[t] ?? 'Сочинение',
    collection: 'Подборка', popular: 'Слушать', albums: 'Альбомы', albumsNote: 'Из каталога Apple Music. Год — год издания (часто переиздание старой записи), а не год записи.', artists: 'Музыканты', alsoIn: 'Также', teachers: 'Школа',
    play: 'Играть', pause: 'Пауза', prev: 'Назад', next: 'Дальше', vol: 'Громкость', seek: 'Позиция', title: 'Название', album: 'Альбом', dur: 'Длит.', all: 'Все', showAll: 'Показать все',
    hello: 'Азербайджанская музыка', helloSub: 'По эпохам, жанрам и школам: от граммофонных пластинок до советской эстрады, от мугама до джаза.', quick: 'Быстрый переход',
    searchPh: 'Музыкант, сочинение, песня…', noHits: 'Ничего не найдено.', hitsA: 'Музыканты', hitsW: 'Сочинения', hitsT: 'Песни',
    pv: 'Apple Music · 30 с', pvLong: '30-секундный фрагмент из Apple Music', fullFree: 'Целиком · свободно', onApple: 'Слушать в Apple Music', onCommons: 'На Commons', freeMark: 'свободно',
    tracks: (n) => `записей: ${n}`, people: (n) => `музыкантов: ${n}`, by: 'исп.', composer: 'Композитор', perf: 'Исполнители', yrs: (b, d) => b ? `${b}–${d ?? ''}` : '',
    err: 'Не загрузилось, переключаю дальше', videos: 'Видео · YouTube', noEmbed: 'Видео нельзя встроить (запрет владельца), переключаю дальше', song: 'Песня', bigger: 'Крупнее', closeV: 'Закрыть видео', video: 'Видео', songVideo: 'Песня или видео', playVideo: 'Смотреть видео', videosNote: 'Только официальные каналы: АзТВ, «Медениййет», Общественное ТВ и радио, Театр оперы и балета, Филармония, Музыкальный театр, Музей музыкальной культуры, «Азербайджанфильм», Гостелерадиофонд (архив советского ТВ и радио), официальные каналы самих музыкантов и каналы YouTube «Topic». Играет здесь (youtube-nocookie.com).', onYT: 'На YouTube', page: 'На страницах музыки',
    aboutH: 'Как собрано', about: 'Звук: 30-секундные фрагменты Apple Music идут напрямую от Apple, каждый ведёт к записи в Apple Music; ничего не хранится. «Целиком · свободно» — записи в общественном достоянии (Wikimedia Commons), играют полностью. Музыканты: список ханенде, таристов и ашугов, <a href="bestekarlar/">Композиторы</a>, <a href="caz/">Джаз</a>, <a href="estrada/">Эстрада</a> (Wikidata). Эпоха: годы работы музыканта, с 18 лет до смерти. Школа: <a href="silsile/">Силсиле</a> и связи учитель–ученик композиторов. Сочинения: поиск в Apple Music по названию и фамилии композитора.',
    gaps: 'Чего нет: большая часть советских записей («Мелодия») в Apple Music отсутствует или лежит под именем оркестра или сборника, а не исполнителя. Для Бюльбюля, Джаббара Карягдыоглы, квартета «Гая», Госэстрадного оркестра надёжного совпадения в каталоге не найдено; свободные граммофонные записи Бюльбюля и Карягдыоглы здесь играют целиком. Часть советских записей и оперных спектаклей есть на официальных каналах YouTube (Гостелерадиофонд, АзТВ, Театр оперы и балета…): они на страницах музыканта и сочинения в разделе «Видео». Загрузки частных лиц сюда не попадают.' },
  en: { doc: 'Azerbaijani music: mugham, ashiq, estrada, jazz · Azad Bilik', tree: 'Tree', treeTitle: 'Music tree', treeSub: 'Where the genres came from, who learned from whom', tradition: 'Tradition', lane_trad: 'Folk and tradition', lane_classic: 'Classical', lane_popular: 'Estrada and pop', lane_jazz: 'Jazz', fromL: 'From:', intoL: 'Led to:', openGenre: 'All of it', sourcesL: 'Source', abroad: 'abroad', textLink: 'This link rests on a sentence in Wikipedia', lineageH: 'Masters and students', lineageNote: 'Who learned from whom: Wikidata and Wikipedia sentences (Lineages, Composers, Jazz). Dashed and * — a Wikipedia sentence; linked names have a page.', treeNote: 'Pick a genre: what it came from and what it led to light up; below, its musicians, works and master–student lines. Dates are from the works’ premieres (Wikidata) and the Wikipedia articles cited; dashed: an influence from outside.', dastgahs: 'Mugham dastgahs', dastgahsSub: 'The seven main dastgahs and their şöbələr (sections)', dastgah: 'Mugham dastgah', sobeler: 'Şöbələr (sections)', sobeN: (n) => `${n} şöbə`, sobeNote: 'The şöbələr in the order they are played. Those with recordings carry a number, those without are dashed; pick one to keep only its recordings.', noneYet: 'No recording of this şöbə yet.', mNote: 'Şöbələr as on the music map (Wikipedia). Recordings from the catalogue whose title names the dastgah, a şöbə only it has, or its zərbi mugham; a şöbə shared by two dastgahs (Vilayəti, Üşşaq…) is not sorted by name, nor are dastgahs outside the seven (Orta Mahur, Mahur-Hindi).', pages: 'Pages', lineage: 'Lineages', karabakh: 'The singers of Karabakh', karabakhSub: '24 voices, three generations', composers: 'Composers', jazzP: 'Jazz', estradaP: 'Estrada', home: 'Home', search: 'Search', browse: 'Browse', periods: 'Periods', genres: 'Genres', schools: 'Schools', works: 'Opera, ballet, symphony', worksShort: 'Works', free: 'Free recordings · full length',
    p_early: 'First recordings', p_soviet: 'Soviet era', p_indep: 'Independence', pd_early: '1900–1920, gramophone', pd_soviet: '1920–1991', pd_indep: 'since 1991',
    g_mugham: 'Mugham', g_instr: 'Tar and kamancha', g_ashiq: 'Ashiq', g_classic: 'Classical', g_estrada: 'Estrada', g_pop: 'Pop', g_jazz: 'Jazz',
    gd_mugham: 'Khanende singers', gd_instr: 'Master players', gd_ashiq: 'Saz and dastan', gd_classic: 'Composers', gd_estrada: 'Songs and singers', gd_pop: 'Contemporary', gd_jazz: 'Jazz-mugham and after',
    school: 'School', schoolOf: (n) => `${n}'s school`, schoolSub: (n) => `A master and their students · ${n}`, artist: 'Musician', work: (t) => ({ opera: 'Opera', ballet: 'Ballet', musical: 'Musical comedy', orchestral: 'Symphonic work' })[t] ?? 'Work',
    collection: 'Collection', popular: 'Listen', albums: 'Albums', albumsNote: 'From the Apple Music catalogue. The year is the edition’s (often a reissue of an older recording), not the year it was recorded.', artists: 'Musicians', alsoIn: 'Also in', teachers: 'School',
    play: 'Play', pause: 'Pause', prev: 'Previous', next: 'Next', vol: 'Volume', seek: 'Position', title: 'Title', album: 'Album', dur: 'Length', all: 'All', showAll: 'Show all',
    hello: 'Azerbaijani music', helloSub: 'By period, genre and school: from gramophone discs to Soviet estrada, from mugham to jazz.', quick: 'Jump to',
    searchPh: 'Musician, work, song…', noHits: 'Nothing found.', hitsA: 'Musicians', hitsW: 'Works', hitsT: 'Songs',
    pv: 'Apple Music · 30 s', pvLong: '30-second preview from Apple Music', fullFree: 'Full · free', onApple: 'Listen on Apple Music', onCommons: 'On Commons', freeMark: 'free',
    tracks: (n) => `${n} recording${n === 1 ? '' : 's'}`, people: (n) => `${n} musician${n === 1 ? '' : 's'}`, by: 'by', composer: 'Composer', perf: 'Performers', yrs: (b, d) => b ? `${b}–${d ?? ''}` : '',
    err: 'Did not load, skipping to the next', videos: 'Videos · YouTube', noEmbed: 'This video can’t be played here (its owner doesn’t allow it), skipping', song: 'Song', bigger: 'Larger', closeV: 'Close the video', video: 'Video', songVideo: 'Song or video', playVideo: 'Play the video', videosNote: 'Official channels only: AzTV, Mədəniyyət TV, İctimai TV and Radio, the Opera and Ballet Theatre, the Philharmonic, the Musical Theatre, the Museum of Musical Culture, Azərbaycanfilm, Gosteleradiofond (the Soviet TV and radio archive), the musicians’ own official channels and YouTube’s «Topic» channels. They play here (youtube-nocookie.com).', onYT: 'On YouTube', page: 'On the music pages',
    aboutH: 'How it is made', about: 'Sound: Apple Music’s 30-second previews stream straight from Apple and each links to the recording on Apple Music; nothing is stored. «Full · free» recordings are public domain (Wikimedia Commons) and play in full. Musicians: the list of khanendes, tar players and ashiqs, <a href="bestekarlar/">Composers</a>, <a href="caz/">Jazz</a>, <a href="estrada/">Estrada</a> (Wikidata). Period: the years a musician worked, from 18 to death. School: <a href="silsile/">Silsilə</a> and the composers’ teacher–student links. Works: searched on Apple Music by title and the composer’s surname.',
    gaps: 'What is missing: most Soviet-era recordings (Melodiya) are either not on Apple Music or filed under an orchestra or an anthology, not the performer. No reliable catalogue match was found for Bulbul, Jabbar Garyaghdioglu, the Gaya quartet or the State Estrada Orchestra; Bulbul’s and Garyaghdioglu’s free gramophone recordings play here in full. Part of the Soviet-era recordings and opera productions are on official YouTube channels (Gosteleradiofond, AzTV, the Opera and Ballet Theatre…): they are under «Videos» on the musician’s and the work’s page. Other people’s uploads are not included.' },
};
const t = (k, ...a) => { const v = T[lang][k] ?? T.az[k]; return typeof v === 'function' ? v(...a) : v; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const X = (s) => typeof s !== 'string' ? s : s.replace(/^~a\//, 'https://audio-ssl.itunes.apple.com/itunes-assets/').replace(/^~i(\d)\//, 'https://is$1-ssl.mzstatic.com/image/thumb/').replace(/^~m\//, 'https://music.apple.com/').replace(/^~u\//, 'https://upload.wikimedia.org/wikipedia/commons/').replace(/^~c\//, 'https://commons.wikimedia.org/wiki/');
const fold = (s) => String(s ?? '').toLowerCase().replace(/ı/g, 'i').replace(/ə/g, 'e').normalize('NFD').replace(/[̀-ͯ]/g, '');
// search tolerant of spelling: Cyrillic to Latin, vowels dropped, b/p, d/t, k/q/g, c/j/ç, x/h one each («alekperzade» finds Ələkbərzadə,
// «gambarov» Qəmbərov); used for queries of 4 letters or more, beside the plain match
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'j', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 's', ч: 'ç', ш: 'ş', щ: 'ş', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'u', я: 'a' };
const loose = (s) => fold(String(s ?? '').toLowerCase().replace(/[а-яё]/g, (c) => CYR[c] ?? c)).replace(/sh/g, 'ş').replace(/ch/g, 'ç').replace(/kh|gh/g, 'h')
  .replace(/[^a-zşçğ]/g, '').replace(/[aeiouyw]/g, '').replace(/p/g, 'b').replace(/t/g, 'd').replace(/[kgğ]/g, 'q').replace(/[jç]/g, 'c').replace(/x/g, 'h').replace(/[sş]/g, 's').replace(/(.)\1+/g, '$1');
const fmt = (s) => { s = Math.max(0, Math.round(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`; };
const I = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3 2 11h3v9h5v-6h4v6h5v-9h3z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  tree: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="6" cy="5" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="12" r="2.2"/><path d="M6 7.2v9.6M6 12h4c3 0 3-0 5.8 0"/></svg>',
  browse: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/></svg>',
};

// ---- data
let D, byQ = new Map(), wByQ = new Map(), sByK = new Map();
const nm = (o) => o?.[lang] || o?.az || o?.en || o?.ru || '';
const HUE = { early: 40, soviet: 15, indep: 215, mugham: 28, instr: 55, ashiq: 120, classic: 285, estrada: 345, pop: 320, jazz: 195, works: 255, free: 150 };
const hueOf = (k) => HUE[k] ?? ([...String(k)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7));
const art = (i, s = 300) => { const a = D.albums[i]; return a?.[3] ? X(a[3]).replace(/\{s\}/g, s) : ''; };
const aImg = (a, s = 300) => a.img ? `${X(a.img)}?width=${s}` : (a.art >= 0 ? art(a.art, s) : '');
const trTitle = (tr) => typeof tr[0] === 'object' ? nm(tr[0]) : tr[0];
const initials = (s) => (String(s).match(/\p{L}/u)?.[0] ?? '♪').toUpperCase();
const ph = (label, h) => `<div class="ph" style="--h:${h}">${esc(initials(label))}</div>`;

// ---- collections
const COLL = {
  period: (k) => ({ h: hueOf(k), kind: t('periods'), title: t('p_' + k), sub: t('pd_' + k), artists: D.artists.filter((a) => a.p.includes(k)).sort((x, y) => (x.b ?? 9999) - (y.b ?? 9999)) }),
  genre: (k) => ({ h: hueOf(k), kind: t('genres'), title: t('g_' + k), sub: t('gd_' + k), artists: D.artists.filter((a) => a.g.includes(k)).sort((x, y) => (x.g[0] === k ? 0 : 1) - (y.g[0] === k ? 0 : 1) || (x.b ?? 9999) - (y.b ?? 9999)) }),
  school: (k) => { const s = sByK.get(k); if (!s) return null; const m = s.m.map((q) => byQ.get(q)).filter(Boolean); return { h: hueOf(k), kind: t('school'), title: t('schoolOf', nm(s.n)), sub: t('schoolSub', t('people', m.length)), artists: m }; },
  free: () => ({ h: hueOf('free'), kind: t('collection'), title: t('free'), sub: t('p_early'), artists: D.artists.filter((a) => a.t.some((x) => x[6] === 1)), onlyFree: true }),
};
const collTracks = (c) => {
  // every musician's first recording, then everyone's second, so a long collection still reaches its last names
  if (c.onlyFree) return c.artists.flatMap((a) => a.t.filter((x) => x[6] === 1).map((x) => ({ x, a }))).slice(0, 200);
  const out = [];
  for (const round of [0, 1]) for (const a of c.artists) if (a.t[round]) out.push({ x: a.t[round], a });
  return out.slice(0, 150);
};

// ---- player: a queue item is either a recording { x, a | w } (Apple preview or a free file, in <audio>) or a video { vid, a | w }
// (YouTube, official channels, in the embedded player: youtube-nocookie.com, loaded only when a video is first played)
const au = document.getElementById('au'), P = { q: [], i: -1 };
const owner = (it) => it.a ?? it.w ?? it.m;
const ownerHref = (it) => it.a ? `#/a/${it.a.q}` : it.w ? `#/w/${it.w.q}` : `#/m/${it.m.id}`;
const cur = () => P.q[P.i];
const isV = (it) => !!it?.vid;
const playQueue = (q, i = 0) => { if (!q.length) return; P.q = q; P.i = i; load(); };
// YouTube iframe API
let ytP = null, ytReady = null, ytTick = null;
const vbox = document.getElementById('vbox');
const ensureYT = () => ytReady ??= new Promise((res) => {
  const make = () => { ytP = new YT.Player('yt', { host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%', playerVars: { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 },
    events: { onReady: () => { ytP.setVolume(+vol.value); res(ytP); }, onStateChange: onYT, onError: onYTErr } }); };
  if (window.YT?.Player) return make();
  window.onYouTubeIframeAPIReady = make;
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
});
const showBox = (on) => { vbox.hidden = !on; document.body.classList.toggle('has-video', on); };
const load = async () => {
  const it = cur(); if (!it) return;
  if (isV(it)) {
    au.pause(); au.removeAttribute('src'); showBox(true); drawNow(); mark();
    const p = await ensureYT(); if (cur() !== it) return;
    p.loadVideoById(it.vid[0]);
  } else {
    if (ytP?.pauseVideo) ytP.pauseVideo(); showBox(false);
    au.src = X(it.x[3]); au.play().catch(() => {});
    drawNow(); mark();
  }
  if ('mediaSession' in navigator) {
    const im = isV(it) ? `https://i.ytimg.com/vi/${it.vid[0]}/hqdefault.jpg` : (it.x[2] >= 0 ? art(it.x[2], 300) : (it.a ? aImg(it.a, 300) : ''));
    navigator.mediaSession.metadata = new MediaMetadata({ title: isV(it) ? it.vid[1] : trTitle(it.x), artist: it.a ? nm(it.a) : isV(it) ? it.vid[2] : it.x[1], album: it.w ? nm(it.w) : '', artwork: im ? [{ src: im, sizes: '300x300' }] : [] });
  }
};
const playing = () => isV(cur()) ? ytP?.getPlayerState?.() === 1 : !au.paused;
const setIcon = () => { const on = playing(); bPlay.innerHTML = on ? I.pause : I.play; bPlay.setAttribute('aria-label', on ? t('pause') : t('play')); mark(); };
const next = (d = 1) => { if (!P.q.length) return; const j = P.i + d; if (j < 0) { isV(cur()) ? ytP?.seekTo(0, true) : (au.currentTime = 0); return; } if (j >= P.q.length) { isV(cur()) ? ytP?.pauseVideo() : au.pause(); return; } P.i = j; load(); };
const toggle = () => { const it = cur(); if (!it) return; if (isV(it)) { if (!ytP?.getPlayerState) return; if (ytP.getPlayerState() === 1) ytP.pauseVideo(); else { showBox(true); ytP.playVideo(); } } else if (au.paused) au.play().catch(() => {}); else au.pause(); };
const onYT = (e) => {
  if (e.data === 0) return next(1); // ended
  setIcon();
  clearInterval(ytTick);
  if (e.data === 1) ytTick = setInterval(() => { if (!isV(cur())) return clearInterval(ytTick); progress(ytP.getCurrentTime(), ytP.getDuration()); }, 400);
};
// 101/150: the owner does not allow embedding; 100: removed. Say so, keep the link, go on
const onYTErr = () => { const i = P.i; document.getElementById('src').insertAdjacentHTML('afterbegin', `<span style="color:var(--bad,#a33)">${esc(t('noEmbed'))}</span><br>`); setTimeout(() => { if (P.i === i) next(1); }, 1800); };
// a recording and a video of the same song: switch between them in place, as YouTube Music's Song / Video
const twin = (it) => {
  if (!it) return null;
  if (isV(it)) return it.song ?? null;
  const o = owner(it); const v = vidOf(o, it.x); return v ? { vid: v, a: it.a, w: it.w, song: it } : null;
};
const swap = () => { const tw = twin(cur()); if (!tw) return; P.q = P.q.slice(); P.q[P.i] = tw; load(); };
const drawNow = () => {
  const it = cur(), el = document.getElementById('np'), src = document.getElementById('src');
  document.getElementById('player').classList.toggle('idle', !it);
  if (!it) { el.innerHTML = ''; src.innerHTML = ''; return; }
  const o = owner(it), href = ownerHref(it);
  const title = isV(it) ? it.vid[1] : trTitle(it.x);
  const im = isV(it) ? `https://i.ytimg.com/vi/${it.vid[0]}/default.jpg` : (it.x[2] >= 0 ? art(it.x[2], 120) : (it.a ? aImg(it.a, 120) : ''));
  const by = it.a ? nm(it.a) : `${isV(it) ? it.vid[2] : it.x[1]} · ${nm(it.w ?? it.m)}`;
  el.innerHTML = `${im ? `<img src="${esc(im)}" alt="" loading="lazy"${isV(it) ? ' class="v"' : ''}>` : ph(nm(o), hueOf(o.q))}<div><b title="${esc(title)}">${esc(title)}</b><a class="by" href="${href}">${esc(by)}</a></div>`;
  const tw = twin(it);
  const sw = tw ? `<span class="sv" role="group" aria-label="${esc(t('songVideo'))}"><button type="button" data-swap aria-pressed="${!isV(it)}">${esc(t('song'))}</button><button type="button" data-swap aria-pressed="${isV(it)}">${esc(t('video'))}</button></span>` : '';
  src.innerHTML = sw + (isV(it)
    ? `<span class="mark">${esc(it.vid[2])}</span><br><a href="https://www.youtube.com/watch?v=${esc(it.vid[0])}" rel="noopener">${esc(t('onYT'))} ↗</a>`
    : it.x[6] === 1
      ? `<span class="mark">${esc(t('fullFree'))}</span><br><a href="${esc(X(it.x[4]))}" rel="noopener">${esc(t('onCommons'))} ↗</a>`
      : `<span class="mark">${esc(t('pv'))}</span><br><a href="${esc(X(it.x[4]))}" rel="noopener">${esc(t('onApple'))} ↗</a>`);
  document.getElementById('vt').textContent = isV(it) ? `${it.vid[1]} · ${it.vid[2]}` : '';
  document.getElementById('t-cur').textContent = '0:00'; document.getElementById('t-dur').textContent = isV(it) ? fmt(it.vid[3]) : '0:30'; setRange(seek, 0); seek.value = 0;
};
const setRange = (el, v) => { el.style.setProperty('--v', (v * 100).toFixed(2) + '%'); };
const seek = document.getElementById('seek'), vol = document.getElementById('vol'), bPlay = document.getElementById('b-play');
const progress = (c, d) => { d = d || 30; if (!seek.matches(':active')) { seek.value = Math.round(c / d * 1000); setRange(seek, c / d); } document.getElementById('t-cur').textContent = fmt(c); document.getElementById('t-dur').textContent = fmt(d); };
au.addEventListener('timeupdate', () => { if (!isV(cur())) progress(au.currentTime, au.duration); });
au.addEventListener('ended', () => next(1));
au.addEventListener('play', setIcon);
au.addEventListener('pause', setIcon);
au.addEventListener('error', () => { if (!au.getAttribute('src') || isV(cur())) return; const i = P.i; document.getElementById('src').insertAdjacentHTML('afterbegin', `<span style="color:var(--bad,#a33)">${esc(t('err'))}</span><br>`); setTimeout(() => { if (P.i === i) next(1); }, 1200); });
seek.addEventListener('input', () => { const f = seek.value / 1000; setRange(seek, f); if (isV(cur())) ytP?.seekTo(f * (ytP.getDuration() || cur().vid[3]), true); else au.currentTime = f * (au.duration || 30); });
vol.addEventListener('input', () => { au.volume = vol.value / 100; ytP?.setVolume?.(+vol.value); setRange(vol, au.volume); try { localStorage.setItem('mq-vol', vol.value); } catch {} });
try { const v = localStorage.getItem('mq-vol'); if (v != null) vol.value = v; } catch {}
au.volume = vol.value / 100; setRange(vol, au.volume); setRange(seek, 0);
bPlay.onclick = toggle; document.getElementById('b-next').onclick = () => next(1);
document.getElementById('b-prev').onclick = () => { const c = isV(cur()) ? ytP?.getCurrentTime?.() ?? 0 : au.currentTime; if (c > 3) isV(cur()) ? ytP.seekTo(0, true) : (au.currentTime = 0); else next(-1); };
document.getElementById('v-size').onclick = () => { const big = vbox.classList.toggle('big'); document.getElementById('v-size').setAttribute('aria-pressed', big); };
document.getElementById('v-close').onclick = () => { ytP?.pauseVideo?.(); showBox(false); };
document.addEventListener('click', (e) => { if (e.target.closest('[data-swap]') && e.target.closest('[data-swap]').getAttribute('aria-pressed') === 'false') swap(); });
if ('mediaSession' in navigator) { navigator.mediaSession.setActionHandler('nexttrack', () => next(1)); navigator.mediaSession.setActionHandler('previoustrack', () => next(-1)); navigator.mediaSession.setActionHandler('play', toggle); navigator.mediaSession.setActionHandler('pause', toggle); }
document.addEventListener('keydown', (e) => { if (e.code === 'Space' && !e.target.closest('input, textarea, button, a, [contenteditable], [role="button"]')) { e.preventDefault(); toggle(); } if (e.key === 'Escape' && vbox.classList.contains('big')) document.getElementById('v-size').click(); });
// the playing row or video glows wherever it is listed
const mark = () => {
  const it = cur(), on0 = playing();
  document.querySelectorAll('.tr[data-src]').forEach((r) => { const on = it && !isV(it) && r.dataset.src === it.x[3]; r.classList.toggle('on', !!on); const n = r.querySelector('.n span'); if (n) n.textContent = on && on0 ? '♪' : r.dataset.n; });
  document.querySelectorAll('.vc[data-vid]').forEach((c) => c.classList.toggle('on', !!(it && isV(it) && c.dataset.vid === it.vid[0])));
};
// a recording's video: an official video of the same musician whose title carries the recording's title
const VMAP = new Map();
const vidOf = (o, x) => {
  if (!o?.v?.length || !x || o.s) return null; // a dəstgah (o.s: its şöbələr) holds video refs, not videos
  const k = o.q + '|' + x[3]; if (VMAP.has(k)) return VMAP.get(k);
  const tt = fold(trTitle(x)).replace(/\(.*?\)|\[.*?\]|["«»“”]/g, ' ').replace(/\s+-\s+.*$/, '').replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim();
  const v = tt.length >= 4 ? o.v.find((v) => fold(v[1]).replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').includes(tt)) ?? null : null;
  VMAP.set(k, v); return v;
};

// ---- pieces
const card = (o) => `<div class="card${o.round ? ' round' : ''}"><a href="${o.href}" style="position:absolute;inset:0" aria-label="${esc(o.title)}"></a><div class="im">${o.img ? `<img src="${esc(o.img)}" alt="" loading="lazy">` : ph(o.title, o.h)}</div><b>${esc(o.title)}</b><span>${esc(o.sub ?? '')}</span>${o.play ? `<button class="pb" type="button" data-play="${esc(o.play)}" aria-label="${esc(t('play'))}: ${esc(o.title)}">${I.play}</button>` : ''}</div>`;
const aSub = (a) => [t('g_' + a.g[0]), t('yrs', a.b, a.d)].filter(Boolean).join(' · ');
const aCard = (a) => card({ href: `#/a/${a.q}`, title: nm(a), sub: aSub(a), img: aImg(a, 300) || vthumb(a), h: hueOf(a.q), round: true, play: a.t.length || a.v?.length ? `a:${a.q}` : '' });
const wCard = (w) => card({ href: `#/w/${w.q}`, title: nm(w), sub: `${t('work', w.ty)} · ${w.y} · ${w.c.map((q) => nm(byQ.get(q) ?? {})).filter(Boolean).join(', ')}`, img: w.t.length ? art(w.t[0][2], 300) : vthumb(w), h: hueOf(w.q), play: `w:${w.q}` });
const cCard = (kind, k, c) => card({ href: `#/c/${kind}/${k}`, title: c.title, sub: c.sub, img: '', h: c.h, play: `c:${kind}/${k}` });
const sCard = (s) => { const m = byQ.get(s.k) ?? byQ.get(s.m[0]); return card({ href: `#/c/school/${s.k}`, title: t('schoolOf', nm(s.n)), sub: t('people', s.m.length), img: m ? aImg(m, 300) : '', h: hueOf(s.k), play: `c:school/${s.k}` }); };
const shelf = (title, more, items) => items.length ? `<h2 class="sh"><span>${esc(title)}</span>${more ? `<a href="${more}">${esc(t('showAll'))}</a>` : ''}</h2><div class="shelf">${items.join('')}</div>` : '';
// videos as playable cards; items = [{ vid, a | w }]; withOwner names the musician or work under each (on a mugham page)
const vidsI = (items, withOwner) => {
  if (!items?.length) return '';
  LISTS.push(items); const li = LISTS.length - 1;
  return `<h2 class="sh">${esc(t('videos'))}</h2><div class="vgrid" data-tl="${li}">${items.map(({ vid: v, a, w }, i) => `<div class="vc" role="button" tabindex="0" data-i="${i}" data-vid="${esc(v[0])}" aria-label="${esc(t('playVideo'))}: ${esc(v[1])}"><div class="th"><img src="https://i.ytimg.com/vi/${esc(v[0])}/mqdefault.jpg" alt="" loading="lazy"><span class="pl">${I.play}</span><em>${fmt(v[3])}</em></div><b>${esc(v[1])}</b><span>${withOwner ? `${esc(nm(a ?? w))} · ` : ''}${esc(v[2])} · <a class="yl" href="https://www.youtube.com/watch?v=${esc(v[0])}" rel="noopener">YouTube ↗</a></span></div>`).join('')}</div><p class="note">${esc(t('videosNote'))}</p>`;
};
// a musician's or a work's own videos (artists have genres, works do not)
const vids = (vs, o) => vidsI(vs?.map((v) => ({ vid: v, ...(o.g ? { a: o } : { w: o }) })));
const vthumb = (o) => o.v?.length ? `https://i.ytimg.com/vi/${o.v[0][0]}/mqdefault.jpg` : '';
// a track list; items = [{x, a?, w?}]; ctx decides the second column (album, or the work, or the musician)
const tracklist = (items, ctx = {}) => {
  const rows = items.map((it, i) => {
    const x = it.x, im = x[2] >= 0 ? art(x[2], 120) : (it.a ? aImg(it.a, 120) : '');
    const sub = ctx.showArtist && owner(it) ? (it.m ? esc(x[1]) : `<a href="${ownerHref(it)}">${esc(it.a ? nm(it.a) : `${x[1]} · ${nm(it.w)}`)}</a>`) : esc(x[1] && (!it.a || ctx.showBy) ? x[1] : '');
    const albumName = x[2] >= 0 ? D.albums[x[2]][0] : (x[7] ?? '');
    const third = ctx.third === 'artist' && owner(it) && !it.m ? `<a href="${ownerHref(it)}">${esc(nm(owner(it)))}</a>` : (x[2] >= 0 && D.albums[x[2]][2] ? `<a href="${esc(X(D.albums[x[2]][2]))}" rel="noopener">${esc(albumName)}</a>` : esc(albumName));
    return `<li class="tr" tabindex="0" role="button" data-i="${i}" data-n="${i + 1}" data-src="${esc(x[3])}" aria-label="${esc(t('play'))}: ${esc(trTitle(x))}"><div class="n"><span>${i + 1}</span>${I.play}</div><div class="ti">${im ? `<img src="${esc(im)}" alt="" loading="lazy">` : ph(trTitle(x), hueOf(owner(it)?.q ?? 'x'))}<div><b>${x[6] === 1 ? `<span class="free">${esc(t('freeMark'))}</span>` : ''}${esc(trTitle(x))}${vidOf(owner(it), x) ? `<button class="tv" type="button" data-tv="${i}" aria-label="${esc(t('playVideo'))}">▶ ${esc(t('video'))}</button>` : ''}</b><span>${sub}</span></div></div><div class="al">${third}</div><div class="du">${x[5] ? fmt(x[5]) : ''}</div></li>`;
  }).join('');
  return `<ol class="tl" data-tl>${rows}</ol>`;
};
let LISTS = []; // the current view's track lists, so a click can play from row i onward
const tl = (items, ctx) => { LISTS.push(items); return tracklist(items, ctx).replace('data-tl', `data-tl="${LISTS.length - 1}"`); };

// ---- views
const V = document.getElementById('view');
// ---- the tree (#/tree?g=…): genres on a time axis, arrows from what each came from; the chosen genre's musicians, works and
// teacher → student lines below
const LANES = ['trad', 'classic', 'popular', 'jazz'], LHUE = { trad: 28, classic: 285, popular: 345, jazz: 195 };
const gNodes = () => D.tree.genres;
const gById = (id) => gNodes().find((n) => n.id === id);
const pName = (q) => { const a = byQ.get(q); if (a) return nm(a); const p = D.tree.people[q]; return p ? (p[{ az: 0, ru: 1, en: 2 }[lang]] || p[0]) : q; };
const pYears = (q) => { const a = byQ.get(q); const p = D.tree.people[q]; const b = a?.b ?? p?.[3], d = a?.d ?? p?.[4]; return b ? `${b}–${d ?? ''}` : ''; };
const pGenres = (q) => byQ.get(q)?.g ?? D.tree.people[q]?.[5] ?? [];
const gMembers = (n) => {
  if (n.people) return n.people.map((q) => byQ.get(q)).filter(Boolean);
  const gs = [].concat(n.genre ?? []); if (!gs.length) return n.id === 'records' || n.id === 'folk' ? D.artists.filter((a) => a.t.some((x) => x[6] === 1)) : [];
  return D.artists.filter((a) => a.g.some((g) => gs.includes(g))).sort((x, y) => (x.b ?? 9999) - (y.b ?? 9999));
};
const treeSvg = (sel) => {
  const X0 = 236, X1 = 1040, Y0 = 1896, Y1 = 2000, W = 1100; // every genre starts before 1970: the axis ends at 2000 to give the century room
  const xOf = (y) => y == null ? 24 : X0 + (y - Y0) / (Y1 - Y0) * (X1 - X0);
  const PH = 42, GAP = 10, LANE_PAD = 26;
  const pill = (n) => Math.max(nm(n.name).length, nm(n.when).length * 0.82) * 7.4 + 26;
  // sub-rows inside each lane so pills never overlap
  const pos = {}; let y = 34; const bands = [];
  for (const L of LANES) {
    const ns = gNodes().filter((n) => n.lane === L).sort((a, b) => xOf(a.year) - xOf(b.year)), ends = [];
    for (const n of ns) { const x = xOf(n.year), w = pill(n); let r = ends.findIndex((e) => e + 14 <= x); if (r < 0) { r = ends.length; ends.push(0); } ends[r] = x + w; pos[n.id] = { x, w, r }; }
    const rows = Math.max(1, ends.length), h = LANE_PAD + rows * (PH + GAP) + 6;
    for (const n of ns) pos[n.id].y = y + LANE_PAD + pos[n.id].r * (PH + GAP);
    bands.push({ L, y, h }); y += h;
  }
  const H = y + 8;
  const near = new Set(sel ? [sel, ...(gById(sel)?.from ?? []), ...gNodes().filter((n) => n.from?.includes(sel)).map((n) => n.id)] : []);
  const ticks = []; for (let yr = 1900; yr <= 2000; yr += 10) ticks.push(`<line x1="${xOf(yr)}" x2="${xOf(yr)}" y1="22" y2="${H}" class="gt-grid"/>${yr % 20 ? '' : `<text x="${xOf(yr)}" y="16" class="gt-tick">${yr}</text>`}`);
  const edges = gNodes().flatMap((n) => (n.from ?? []).map((f) => {
    const a = pos[f], b = pos[n.id]; if (!a || !b) return '';
    const x1 = a.x + a.w, y1 = a.y + PH / 2, x2 = b.x, y2 = b.y + PH / 2;
    const back = x2 < x1 + 10; // a child that starts left of the parent's end (both in the tradition column): leave from the bottom
    const d = back ? `M${a.x + a.w / 2} ${a.y + PH} C${a.x + a.w / 2} ${y2}, ${x2 - 30} ${y2}, ${x2} ${y2}` : `M${x1} ${y1} C${x2 - Math.max(40, (x2 - x1) * 0.3)} ${y1}, ${x2 - Math.max(40, (x2 - x1) * 0.3)} ${y2}, ${x2} ${y2}`; // level, turning near the target
    const on = sel && (n.id === sel || f === sel);
    return `<path d="${d}" class="gt-edge${gById(f)?.root ? ' root' : ''}${on ? ' on' : ''}${sel && !on ? ' dim' : ''}" marker-end="url(#gt-arrow${on ? '-on' : ''})"/>`;
  })).join('');
  const nodes = gNodes().map((n) => {
    const p = pos[n.id], h = LHUE[n.lane], on = n.id === sel, dim = sel && !near.has(n.id);
    return `<a href="#/tree?g=${n.id}" class="gt-node${on ? ' on' : ''}${dim ? ' dim' : ''}${n.root ? ' root' : ''}" style="--h:${h}" aria-label="${esc(nm(n.name))} · ${esc(nm(n.when))}"><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${PH}" rx="10"/><text x="${p.x + 13}" y="${p.y + 18}" class="gt-name">${esc(nm(n.name))}</text><text x="${p.x + 13}" y="${p.y + 33}" class="gt-when">${esc(nm(n.when))}</text></a>`;
  }).join('');
  const lanes = bands.map((b, i) => `<rect x="0" y="${b.y}" width="${W}" height="${b.h}" class="gt-band${i % 2 ? ' alt' : ''}"/><text x="8" y="${b.y + 16}" class="gt-lane">${esc(t('lane_' + b.L))}</text>`).join('');
  return `<svg class="gtree" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(t('treeTitle'))}"><defs><marker id="gt-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="gt-ah"/></marker><marker id="gt-arrow-on" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="gt-ah on"/></marker></defs>
    ${lanes}<rect x="0" y="22" width="${X0 - 14}" height="${H - 22}" class="gt-trad"/><text x="${(X0 - 14) / 2}" y="16" class="gt-tick" text-anchor="middle">${esc(t('tradition'))}</text>${ticks.join('')}${edges}${nodes}</svg>`;
};
// teacher → student lines among the genre's people, as nested lists; a master with no teacher among them heads a line
const lineageOf = (n) => {
  const gs = n.people ? null : [].concat(n.genre ?? []); if (!gs?.length && !n.people) return '';
  const inG = (q) => n.people ? n.people.includes(q) : pGenres(q).some((g) => gs.includes(g)) || (D.tree.people[q]?.[6] && n.lane === 'classic');
  // a genre made of named people (jazz-mugham, ethno-jazz) also shows who taught them, whatever the teacher's own genre
  const L = D.tree.links.filter(([a, b]) => inG(b) && (inG(a) || D.tree.people[a]?.[6] || n.people));
  if (!L.length) return '';
  const kids = new Map(), hasT = new Set(); for (const [a, b, s] of L) { (kids.get(a) ?? kids.set(a, []).get(a)).push([b, s]); hasT.add(b); }
  const roots = [...kids.keys()].filter((q) => !hasT.has(q)).sort((a, b) => count(b) - count(a));
  function count(q, seen = new Set()) { let c = 0; for (const [s] of kids.get(q) ?? []) if (!seen.has(s)) { seen.add(s); c += 1 + count(s, seen); } return c; }
  const item = (q, s, seen) => {
    const a = byQ.get(q), abroad = D.tree.people[q]?.[6];
    const nmH = a ? `<a href="#/a/${q}">${esc(pName(q))}</a>` : `<span>${esc(pName(q))}</span>`;
    const sub = (kids.get(q) ?? []).filter(([c]) => !seen.has(c)).sort((x, y) => count(y[0]) - count(x[0]));
    sub.forEach(([c]) => seen.add(c));
    return `<li${s ? ' class="tx"' : ''}><span class="lt-p">${nmH}<small>${esc(pYears(q))}${abroad ? ' · ' + esc(t('abroad')) : ''}</small>${s ? `<em title="${esc(t('textLink'))}">*</em>` : ''}</span>${sub.length ? `<ul>${sub.map(([c, cs]) => item(c, cs, seen)).join('')}</ul>` : ''}</li>`;
  };
  const seen = new Set(roots);
  return `<h2 class="sh">${esc(t('lineageH'))}</h2><div class="ltree"><ul>${roots.map((q) => item(q, 0, seen)).join('')}</ul></div><p class="note">${esc(t('lineageNote'))}</p>`;
};

// ---- mughams: refs [owner, index, şöbə, isWork] into the musicians' (or works') recordings and videos
const mOwner = (r) => r[3] ? { w: wByQ.get(r[0]) } : { a: byQ.get(r[0]) };
// the same recording or video can come in through a musician and a work (Amirov's Şur): listed once
const once = (k) => { const seen = new Set(); return (it) => { const v = k(it); if (!v || seen.has(v)) return false; seen.add(v); return true; }; };
// the catalogue's own recordings first, then x: [owner or '', track, şöbə] from the album search (no owner: a performer outside the catalogue,
// shown under the dəstgah itself). Each item carries its şöbə for the chips.
const mItems = (m, sobe) => [
  ...m.t.map((r) => { const o = mOwner(r); return { x: (o.a ?? o.w)?.t[r[1]], ...o, sobe: r[2] }; }),
  ...(m.x ?? []).map((r) => ({ x: r[1], ...(r[0] && byQ.get(r[0]) ? { a: byQ.get(r[0]) } : { m }), sobe: r[2] })),
].filter((it) => !sobe || it.sobe === sobe).filter(once((it) => it.x?.[3]));
const mVids = (m, sobe) => m.v.filter((r) => !sobe || r[2] === sobe).map((r) => { const o = mOwner(r); return { vid: (o.a ?? o.w)?.v?.[r[1]], ...o, sobe: r[2] }; }).filter(once((it) => it.vid?.[0]));
const mHue = (m) => 20 + D.mughams.indexOf(m) * 47;
const mCard = (m) => card({ href: `#/m/${m.id}`, title: nm(m.n), sub: nm(m.ch) || t('sobeN', m.s.length), img: '', h: mHue(m), play: m.t.length || m.v.length ? `m:${m.id}` : '' });
const views = {
  home() {
    const quick = [['period', 'soviet'], ['genre', 'classic'], ['genre', 'mugham'], ['genre', 'estrada'], ['genre', 'jazz'], ['period', 'early']];
    const q = quick.map(([kind, k]) => { const c = COLL[kind](k); return `<a class="qt" href="#/c/${kind}/${k}" style="--h:${c.h}"><i>${esc(initials(c.title))}</i><span>${esc(c.title)}<small>${esc(c.sub)}</small></span></a>`; });
    q.unshift(`<a class="qt" href="#/tree" style="--h:150"><i>${I.tree}</i><span>${esc(t('treeTitle'))}<small>${esc(t('treeSub'))}</small></span></a>`);
    q.push(`<a class="qt" href="#/works" style="--h:${hueOf('works')}"><i>♫</i><span>${esc(t('works'))}<small>${esc(t('tracks', D.works.reduce((s, w) => s + w.t.length, 0)))}</small></span></a>`);
    if (D.artists.some((a) => a.t.some((x) => x[6] === 1))) q.push(`<a class="qt" href="#/c/free/all" style="--h:${hueOf('free')}"><i>✦</i><span>${esc(t('free'))}<small>Commons</small></span></a>`);
    const by = (k, f) => D.artists.filter(f).map(aCard);
    return `<div class="hero" style="--h:${hueOf('soviet')}"><div><div class="kind">${esc(t('popular'))}</div><h1>${esc(t('hello'))}</h1><div class="meta">${esc(t('helloSub'))}</div></div></div>
      <div class="pad"><div class="quick">${q.join('')}</div>
      ${shelf(t('p_soviet'), '#/c/period/soviet', COLL.period('soviet').artists.slice(0, 24).map(aCard))}
      ${shelf(t('works'), '#/works', D.works.slice(0, 20).map(wCard))}
      ${shelf(t('dastgahs'), '#/mughams', D.mughams.map(mCard))}
      ${shelf(t('g_mugham'), '#/c/genre/mugham', COLL.genre('mugham').artists.slice(0, 20).map(aCard))}
      ${shelf(t('g_estrada'), '#/c/genre/estrada', COLL.genre('estrada').artists.map(aCard))}
      ${shelf(t('schools'), '#/browse', D.schools.map(sCard))}
      ${shelf(t('g_jazz'), '#/c/genre/jazz', COLL.genre('jazz').artists.slice(0, 20).map(aCard))}
      ${shelf(t('g_classic'), '#/c/genre/classic', COLL.genre('classic').artists.map(aCard))}
      ${shelf(t('free'), '#/c/free/all', COLL.free().artists.map(aCard))}
      ${shelf(t('p_indep'), '#/c/period/indep', COLL.period('indep').artists.slice().reverse().slice(0, 20).map(aCard))}
      <div class="about"><h2>${esc(t('aboutH'))}</h2><p class="note">${t('about')}</p><p class="note">${esc(t('gaps'))}</p></div></div>`;
  },
  browse() {
    const tile = (href, title, sub, h) => `<a class="tile" href="${href}" style="--h:${h}">${esc(title)}<small>${esc(sub)}</small></a>`;
    const P3 = ['early', 'soviet', 'indep'].map((k) => { const c = COLL.period(k); return tile(`#/c/period/${k}`, c.title, `${c.sub} · ${t('people', c.artists.length)}`, c.h); });
    const G = ['mugham', 'instr', 'ashiq', 'classic', 'estrada', 'pop', 'jazz'].map((k) => { const c = COLL.genre(k); return c.artists.length ? tile(`#/c/genre/${k}`, c.title, `${c.sub} · ${t('people', c.artists.length)}`, c.h) : ''; });
    const S = D.schools.map((s) => tile(`#/c/school/${s.k}`, t('schoolOf', nm(s.n)), t('people', s.m.length), hueOf(s.k)));
    return `<div class="pad"><h2 class="sh">${esc(t('periods'))}</h2><div class="tiles">${P3.join('')}</div>
      <h2 class="sh">${esc(t('genres'))}</h2><div class="tiles">${G.join('')}${tile('#/works', t('works'), t('tracks', D.works.reduce((s, w) => s + w.t.length, 0)), hueOf('works'))}${tile('#/c/free/all', t('free'), 'Commons', hueOf('free'))}</div>
      <h2 class="sh">${esc(t('dastgahs'))}</h2><div class="tiles">${D.mughams.map((m) => tile(`#/m/${m.id}`, nm(m.n), [nm(m.ch), t('sobeN', m.s.length)].filter(Boolean).join(' · '), mHue(m))).join('')}</div>
      <h2 class="sh">${esc(t('schools'))}</h2><div class="tiles">${S.join('')}</div>
      <h2 class="sh">${esc(t('pages'))}</h2><div class="tiles">${tile('#/tree', t('treeTitle'), t('treeSub'), 150)}${tile('silsile/', t('lineage'), t('schools'), 25)}${tile('qarabag/', t('karabakh'), t('karabakhSub'), 5)}${tile('bestekarlar/', t('composers'), t('works'), 285)}${tile('caz/', t('jazzP'), '', 195)}${tile('estrada/', t('estradaP'), t('p_soviet'), 345)}</div></div>`;
  },
  tree(g) {
    const sel = gById(g) ? g : 'mugham', n = gById(sel), mem = gMembers(n), kids = gNodes().filter((x) => x.from?.includes(sel));
    const chips = (ids) => ids.map((id) => gById(id)).filter(Boolean).map((x) => `<a class="chip" href="#/tree?g=${x.id}">${esc(nm(x.name))}</a>`).join('');
    const ws = (n.works ?? []).map((q) => wByQ.get(q)).filter(Boolean);
    const playKey = n.people ? '' : [].concat(n.genre ?? [])[0] ? `c:genre/${[].concat(n.genre)[0]}` : n.link === '#/c/free/all' ? 'c:free/all' : '';
    return `<div class="hero" style="--h:${hueOf('mugham')}"><div><div class="kind">${esc(t('tree'))}</div><h1>${esc(t('treeTitle'))}</h1><div class="meta">${esc(t('treeSub'))}</div></div></div>
      <div class="pad"><div class="gt-wrap">${treeSvg(sel)}</div><p class="note">${esc(t('treeNote'))}</p>
      <section class="gt-detail" style="--h:${LHUE[n.lane]}" aria-live="polite">
        <div class="gt-dh"><div><div class="kind">${esc(t('lane_' + n.lane))} · ${esc(nm(n.when))}</div><h2>${esc(nm(n.name))}</h2></div>
        <div class="actions" style="padding:0">${playKey ? `<button class="bigplay" type="button" data-play="${playKey}" aria-label="${esc(t('play'))}">${I.play}</button>` : ''}${n.link || [].concat(n.genre ?? [])[0] ? `<a class="out" href="${n.link ?? `#/c/genre/${[].concat(n.genre)[0]}`}">${esc(t('openGenre'))} →</a>` : ''}</div></div>
        <p class="gt-text">${esc(nm(n.text))}</p>
        <p class="note">${esc(t('sourcesL'))}: ${(n.src ?? []).map((u) => `<a href="${esc(u)}" rel="noopener">${esc(decodeURIComponent(u.replace(/^https:\/\/(www\.)?/, '').replace(/\/wiki\//, ' · ')))}</a>`).join(', ')}</p>
        ${n.from?.length ? `<div class="gt-rel"><b>${esc(t('fromL'))}</b> <span class="chips">${chips(n.from)}</span></div>` : ''}
        ${kids.length ? `<div class="gt-rel"><b>${esc(t('intoL'))}</b> <span class="chips">${chips(kids.map((x) => x.id))}</span></div>` : ''}
      </section>
      ${ws.length ? `<h2 class="sh">${esc(t('worksShort'))}</h2><div class="shelf">${ws.map(wCard).join('')}</div>` : ''}
      ${mem.length ? shelf(t('artists'), n.link ?? ([].concat(n.genre ?? [])[0] ? `#/c/genre/${[].concat(n.genre)[0]}` : ''), mem.slice(0, 24).map(aCard)) : ''}
      ${lineageOf(n)}</div>`;
  },
  mughams() {
    return `<div class="hero" style="--h:${hueOf('mugham')}"><div><div class="kind">${esc(t('g_mugham'))}</div><h1>${esc(t('dastgahs'))}</h1><div class="meta">${esc(t('dastgahsSub'))}</div></div></div>
      <div class="pad"><div class="grid">${D.mughams.map(mCard).join('')}</div><p class="note" style="margin-top:1.5rem">${esc(t('mNote'))}</p></div>`;
  },
  m(id, sobe) {
    const m = D.mughams.find((x) => x.id === id); if (!m) return views.mughams();
    const all = mItems(m), allV = mVids(m), counts = {}; for (const it of [...all, ...allV]) if (it.sobe) counts[it.sobe] = (counts[it.sobe] ?? 0) + 1;
    const items = mItems(m, sobe), vs = mVids(m, sobe);
    const chip = (label, s, n) => `<a class="chip${(sobe ?? '') === s ? ' on' : ''}${s && n === 0 ? ' off' : ''}" href="#/m/${id}${s ? '?s=' + encodeURIComponent(s) : ''}">${esc(label)}${n ? ` <small>${n}</small>` : ''}</a>`;
    return `<div class="hero" style="--h:${mHue(m)}"><div><div class="kind">${esc(t('dastgah'))}</div><h1>${esc(nm(m.n))}</h1><div class="meta">${esc([nm(m.ch), t('sobeN', m.s.length), t('tracks', all.length + allV.length)].filter(Boolean).join(' · '))}</div></div></div>
      ${items.length || vs.length ? `<div class="actions"><button class="bigplay" type="button" data-play="m:${id}${sobe ? '?' + encodeURIComponent(sobe) : ''}" aria-label="${esc(t('play'))}">${I.play}</button></div>` : ''}
      <div class="pad"><h2 class="sh">${esc(t('sobeler'))}</h2><div class="chips sobe">${chip(t('all'), '', 0)}${m.s.map((x) => chip(x, x, counts[x] ?? 0)).join('')}${Object.keys(counts).filter((k) => !m.s.includes(k)).map((k) => chip(k, k, counts[k])).join('')}</div>
      <p class="note">${esc(t('sobeNote'))}</p>
      ${items.length ? `<h2 class="sh">${esc(t('popular'))}</h2>${tl(items, { showArtist: true, third: 'artist' })}` : ''}
      ${vidsI(vs, true)}
      ${!items.length && !vs.length ? `<p class="empty">${esc(t('noneYet'))}</p>` : ''}
      <p class="note" style="margin-top:1.5rem">${esc(t('mNote'))}</p></div>`;
  },
  works() {
        return `<div class="hero" style="--h:${hueOf('works')}"><div><div class="kind">${esc(t('collection'))}</div><h1>${esc(t('works'))}</h1><div class="meta">${esc(t('tracks', D.works.reduce((s, w) => s + w.t.length, 0)))} · 1908–2022</div></div></div>
      <div class="actions"><button class="bigplay" type="button" data-play="works" aria-label="${esc(t('play'))}">${I.play}</button></div>
      <div class="pad"><div class="grid">${D.works.map(wCard).join('')}</div></div>`;
  },
  c(kind, k) {
    const c = COLL[kind]?.(k); if (!c) return views.home();
    const items = collTracks(c);
    return `<div class="hero" style="--h:${c.h}"><div><div class="kind">${esc(c.kind)}</div><h1>${esc(c.title)}</h1><div class="meta">${esc(c.sub)} · ${esc(t('people', c.artists.length))} · ${esc(t('tracks', items.length))}</div></div></div>
      <div class="actions"><button class="bigplay" type="button" data-play="c:${kind}/${k}" aria-label="${esc(t('play'))}">${I.play}</button></div>
      <div class="pad">${tl(items, { third: 'artist', showBy: false })}
      <h2 class="sh">${esc(t('artists'))}</h2><div class="grid">${c.artists.map(aCard).join('')}</div></div>`;
  },
  a(q) {
    const a = byQ.get(q); if (!a) return views.home();
    const im = aImg(a, 500) || (a.v?.length ? `https://i.ytimg.com/vi/${a.v[0][0]}/hqdefault.jpg` : ''), items = a.t.map((x) => ({ x, a }));
    const outs = [a.am ? `<a class="out" href="${esc(X(a.am))}" rel="noopener">Apple Music ↗</a>` : '', a.sp ? `<a class="out" href="https://open.spotify.com/artist/${esc(a.sp)}" rel="noopener">Spotify ↗</a>` : '', a.yt ? `<a class="out" href="${esc(a.yt)}" rel="noopener">YouTube ↗</a>` : ''].join('');
    const chips = [...a.p.map((k) => `<a class="chip" href="#/c/period/${k}">${esc(t('p_' + k))}</a>`), ...a.g.map((k) => `<a class="chip" href="#/c/genre/${k}">${esc(t('g_' + k))}</a>`), ...a.s.map((k) => `<a class="chip" href="#/c/school/${k}">${esc(t('schoolOf', nm(sByK.get(k).n)))}</a>`)].join('');
    const wk = D.works.filter((w) => w.c.includes(q));
    const al = a.al.map((i) => D.albums[i]).filter(Boolean).reverse();
    return `<div class="hero" style="--h:${hueOf(q)}">${im ? `<img class="cover round" src="${esc(im)}" alt="">` : `<div class="cover round">${ph(nm(a), hueOf(q))}</div>`}<div><div class="kind">${esc(t('artist'))}</div><h1>${esc(nm(a))}</h1><div class="meta">${esc([t('yrs', a.b, a.d), ...a.g.map((k) => t('g_' + k))].filter(Boolean).join(' · '))}</div></div></div>
      <div class="actions">${items.length || a.v?.length ? `<button class="bigplay" type="button" data-play="a:${q}" aria-label="${esc(t('play'))}">${I.play}</button>` : ''}${outs}</div>
      <div class="pad"><div class="chips">${chips}</div>
      ${items.length ? `<h2 class="sh">${esc(t('popular'))}</h2>${tl(items, { showBy: true })}${a.note ? `<p class="note"><b>${esc(nm(a.note))}</b></p>` : ''}` : ''}
      ${vids(a.v, a)}
      ${wk.length ? `<h2 class="sh">${esc(t('worksShort'))}</h2><div class="shelf">${wk.map(wCard).join('')}</div>` : ''}
      ${al.length ? `<h2 class="sh">${esc(t('albums'))}</h2><div class="grid">${al.map((x) => `<div class="card alb"><a href="${esc(X(x[2]))}" rel="noopener" style="position:absolute;inset:0" aria-label="${esc(x[0])} · Apple Music"></a><div class="im">${x[3] ? `<img src="${esc(X(x[3]).replace(/\{s\}/g, 300))}" alt="" loading="lazy">` : ph(x[0], hueOf(x[0]))}</div><b>${esc(x[0])}</b><span>${esc(x[1])} · Apple Music ↗</span></div>`).join('')}</div><p class="note">${esc(t('albumsNote'))}</p>` : ''}
      ${a.s.map((k) => { const s = sByK.get(k); return `<h2 class="sh"><span>${esc(t('schoolOf', nm(s.n)))}</span><a href="#/c/school/${k}">${esc(t('showAll'))}</a></h2><div class="shelf">${s.m.filter((x) => x !== q).map((x) => byQ.get(x)).filter(Boolean).map(aCard).join('')}</div>`; }).join('')}
      <p class="note" style="margin-top:2rem">${esc(t('pvLong'))}.</p></div>`;
  },
  w(q) {
    const w = wByQ.get(q); if (!w) return views.works();
    const items = w.t.map((x) => ({ x, w })), cs = w.c.map((c) => byQ.get(c)).filter(Boolean);
    const im = w.t.length ? art(w.t[0][2], 500) : '';
    return `<div class="hero" style="--h:${hueOf(q)}">${im ? `<img class="cover" src="${esc(im)}" alt="">` : ''}<div><div class="kind">${esc(t('work', w.ty))} · ${w.y}</div><h1>${esc(nm(w))}</h1><div class="meta">${cs.map((c) => `<a class="chip" href="#/a/${c.q}">${esc(nm(c))}</a>`).join(' ')} ${items.length ? esc(t('tracks', items.length)) : ''}</div></div></div>
      ${items.length || w.v?.length ? `<div class="actions"><button class="bigplay" type="button" data-play="w:${q}" aria-label="${esc(t('play'))}">${I.play}</button></div>` : ''}
      <div class="pad">${items.length ? `${tl(items, { showBy: true })}<p class="note">${esc(t('pvLong'))}. ${esc(t('albumsNote'))}</p>` : ''}
      ${vids(w.v, w)}
      ${cs.length ? `<h2 class="sh">${esc(t('composer'))}</h2><div class="shelf">${cs.map(aCard).join('')}</div>` : ''}</div>`;
  },
  search(q0 = '') {
    return `<div class="sbox"><label>${I.search}<span class="sr">${esc(t('search'))}</span><input id="sq" type="search" autocomplete="off" placeholder="${esc(t('searchPh'))}" value="${esc(q0)}"></label></div><div class="pad" id="hits">${hits(q0)}</div>`;
  },
};
const hits = (q) => {
  const f = fold(q).trim();
  if (!f) return views.browse().replace(/^<div class="pad">/, '<div>');
  const lq = f.replace(/\s+/g, '').length >= 4 ? loose(q) : '';
  const m = (s) => fold(s).includes(f) || (lq.length >= 3 && loose(s).includes(lq));
  const A = D.artists.filter((a) => [a.az, a.ru, a.en].some(m));
  const W = D.works.filter((w) => [w.az, w.ru, w.en].some(m));
  const TR = []; for (const a of D.artists) for (const x of a.t) if (m(trTitle(x)) && TR.length < 30) TR.push({ x, a });
  for (const w of D.works) for (const x of w.t) if (m(x[0]) && TR.length < 40) TR.push({ x, w });
  LISTS = [];
  if (!A.length && !W.length && !TR.length) return `<p class="empty">${esc(t('noHits'))}</p>`;
  return `${A.length ? `<h2 class="sh">${esc(t('hitsA'))}</h2><div class="grid">${A.map(aCard).join('')}</div>` : ''}${W.length ? `<h2 class="sh">${esc(t('hitsW'))}</h2><div class="grid">${W.map(wCard).join('')}</div>` : ''}${TR.length ? `<h2 class="sh">${esc(t('hitsT'))}</h2>${tl(TR, { showArtist: true, third: 'artist' })}` : ''}`;
};

// ---- what a play button plays
const queueOf = (key) => {
  if (key === 'works') return D.works.filter((w) => w.t.length).map((w) => ({ x: w.t[0], w }));
  const [k, v] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)];
  if (k === 'a') { const a = byQ.get(v); return !a ? [] : a.t.length ? a.t.map((x) => ({ x, a })) : (a.v ?? []).map((vid) => ({ vid, a })); }
  if (k === 'w') { const w = wByQ.get(v); return !w ? [] : w.t.length ? w.t.map((x) => ({ x, w })) : (w.v ?? []).map((vid) => ({ vid, w })); }
  if (k === 'm') { const [id, so] = v.split('?'); const m = D.mughams.find((x) => x.id === id); if (!m) return []; const s0 = so ? decodeURIComponent(so) : undefined; const it = mItems(m, s0); return it.length ? it : mVids(m, s0); }
  if (k === 'c') { const [kind, kk] = v.split('/'); const c = COLL[kind]?.(kk); return c ? collTracks(c) : []; }
  return [];
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-play]');
  if (b) { e.preventDefault(); const q = queueOf(b.dataset.play); const k0 = (it) => it ? (it.vid ? it.vid[0] : it.x[3]) : ''; const same = P.q.length && q.length && k0(P.q[0]) === k0(q[0]) && P.q.length === q.length; if (same) toggle(); else playQueue(q, 0); return; }
  const tvb = e.target.closest('[data-tv]');
  if (tvb) { e.stopPropagation(); const list = LISTS[+tvb.closest('[data-tl]').dataset.tl], it = list[+tvb.dataset.tv]; const v = vidOf(owner(it), it.x); const q = list.map((x) => x); q[+tvb.dataset.tv] = { vid: v, a: it.a, w: it.w, song: it }; playQueue(q, +tvb.dataset.tv); return; }
  const vc = e.target.closest('.vc[data-i]');
  if (vc && !e.target.closest('a')) { const list = LISTS[+vc.closest('[data-tl]').dataset.tl], i = +vc.dataset.i; if (P.q === list && P.i === i) toggle(); else playQueue(list, i); return; }
  const r = e.target.closest('.tr[data-i]');
  if (r && !e.target.closest('a')) { const list = LISTS[+r.closest('[data-tl]').dataset.tl]; const i = +r.dataset.i; if (P.q === list && P.i === i) toggle(); else playQueue(list, i); }
});
document.addEventListener('keydown', (e) => { const r = e.target.closest?.('.tr[data-i], .vc[data-i]'); if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); r.click(); } });

// ---- navigation
const side = () => {
  const here = (location.hash || '#/').split('?')[0];
  const a = (href, label, icon) => `<a href="${href}"${here === href ? ' aria-current="page"' : ''}>${icon}${esc(label)}</a>`;
  const sw = (href, label, h, sub) => `<a href="${href}"${here === href ? ' aria-current="page"' : ''}><span class="sw" style="background:linear-gradient(135deg,oklch(58% .14 ${h}),oklch(40% .1 ${h + 40}))">${esc(initials(label))}</span><span class="sub">${esc(label)}</span></a>`;
  const pg = (href, label) => `<a href="${href}" class="sub" style="font-weight:500">${esc(label)}</a>`;
  document.getElementById('side').innerHTML = `<div class="box">${a('#/', t('home'), I.home)}${a('#/search', t('search'), I.search)}${a('#/browse', t('browse'), I.browse)}${a('#/tree', t('tree'), I.tree)}</div>
    <div class="box"><h3>${esc(t('periods'))}</h3>${['early', 'soviet', 'indep'].map((k) => sw(`#/c/period/${k}`, t('p_' + k), hueOf(k))).join('')}
    <h3>${esc(t('genres'))}</h3>${['mugham', 'instr', 'ashiq', 'classic', 'estrada', 'jazz'].map((k) => sw(`#/c/genre/${k}`, t('g_' + k), hueOf(k))).join('')}${sw('#/works', t('worksShort'), hueOf('works'))}${sw('#/c/free/all', t('free'), hueOf('free'))}
    <h3>${esc(t('dastgahs'))}</h3>${D.mughams.map((m) => sw(`#/m/${m.id}`, nm(m.n), mHue(m))).join('')}
    <h3>${esc(t('schools'))}</h3>${D.schools.map((s) => sw(`#/c/school/${s.k}`, nm(s.n), hueOf(s.k))).join('')}
    <h3>${esc(t('pages'))}</h3>${pg('silsile/', t('lineage'))}${pg('qarabag/', t('karabakh'))}${pg('bestekarlar/', t('composers'))}${pg('caz/', t('jazzP'))}${pg('estrada/', t('estradaP'))}</div>`;
  const tab = (href, label, icon, on) => `<a href="${href}"${on ? ' aria-current="page"' : ''}>${icon}${esc(label)}</a>`;
  document.getElementById('tabs').innerHTML = tab('#/', t('home'), I.home, here === '#/' || here === '#') + tab('#/search', t('search'), I.search, here.startsWith('#/search')) + tab('#/browse', t('browse'), I.browse, here.startsWith('#/browse') || here.startsWith('#/c/') || here.startsWith('#/works'));
};
let lastHash = null;
const route = (keepScroll) => {
  LISTS = [];
  const h = (location.hash || '#/').slice(2).split('?')[0], parts = h.split('/').map(decodeURIComponent);
  const sq = new URLSearchParams((location.hash.split('?')[1] ?? '')).get('q') ?? '';
  let html;
  if (parts[0] === 'a') html = views.a(parts[1]);
  else if (parts[0] === 'w') html = views.w(parts[1]);
  else if (parts[0] === 'c') html = views.c(parts[1], parts[2]);
  else if (parts[0] === 'works') html = views.works();
  else if (parts[0] === 'mughams') html = views.mughams();
  else if (parts[0] === 'tree') html = views.tree(new URLSearchParams(location.hash.split('?')[1] ?? '').get('g'));
  else if (parts[0] === 'm') html = views.m(parts[1], new URLSearchParams(location.hash.split('?')[1] ?? '').get('s') ?? undefined);
  else if (parts[0] === 'browse') html = views.browse();
  else if (parts[0] === 'search') html = views.search(sq);
  else html = views.home();
  V.innerHTML = html; side(); mark();
  const nmView = parts[0] === 'a' ? nm(byQ.get(parts[1])) : parts[0] === 'w' ? nm(wByQ.get(parts[1])) : parts[0] === 'm' ? nm(D.mughams.find((x) => x.id === parts[1])?.n) : parts[0] === 'tree' ? t('treeTitle') : '';
  document.title = nmView ? `${nmView} · ${t('doc')}` : t('doc');
  if (!keepScroll && lastHash !== location.hash && lastHash?.split('?')[0] !== location.hash.split('?')[0]) { window.scrollTo(0, 0); }
  lastHash = location.hash;
  const sqi = document.getElementById('sq');
  if (sqi) {
    if (!keepScroll) sqi.focus();
    sqi.addEventListener('input', () => { document.getElementById('hits').innerHTML = hits(sqi.value); mark(); history.replaceState(null, '', '#/search' + (sqi.value ? '?q=' + encodeURIComponent(sqi.value) : '')); lastHash = location.hash; });
  }
};
addEventListener('hashchange', () => route(false));

// ---- language: the header's buttons re-label the page in place
const applyLang = () => {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  ['prev', 'next', 'seek', 'vol'].forEach((k) => document.getElementById(k === 'seek' || k === 'vol' ? k : 'b-' + k).setAttribute('aria-label', t(k)));
  bPlay.setAttribute('aria-label', au.paused ? t('play') : t('pause')); document.getElementById('v-size').setAttribute('aria-label', t('bigger')); document.getElementById('v-close').setAttribute('aria-label', t('closeV'));
  if (D) { route(true); drawNow(); }
};
document.querySelectorAll('.hub-header [data-lang]').forEach((b) => b.addEventListener('click', () => {
  lang = b.dataset.lang; try { localStorage.setItem('lang', lang); } catch {}
  const u = new URL(location.href); if (lang === 'az') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); history.replaceState(null, '', u);
  applyLang();
}));
bPlay.innerHTML = I.play; applyLang();

// links to the old /musiqi/ page: ?person= opens the musician when they have a page (below, once the catalogue is in); ?r= and the rest are dropped
{ const u = new URL(location.href); if (u.searchParams.has('r')) { u.searchParams.delete('r'); history.replaceState(null, '', u.pathname + u.search + u.hash); } }
fetch('data/catalog.json').then((r) => r.json()).then((d) => {
  D = d;
  D.artists.forEach((a) => byQ.set(a.q, a));
  D.mughams.forEach((m) => Object.assign(m, { q: m.id, az: m.n.az, ru: m.n.ru, en: m.n.en }));
  { const u = new URL(location.href), q = u.searchParams.get('person');
    if (q) { u.searchParams.delete('person'); if (!byQ.has(q)) { history.replaceState(null, '', u.pathname + u.search + u.hash); } else history.replaceState(null, '', u.pathname + u.search + `#/a/${q}`); } } D.works.forEach((w) => wByQ.set(w.q, w)); D.schools.forEach((s) => sByK.set(s.k, s));
  route(true);
}).catch(() => { V.innerHTML = `<p class="loading">catalog.json?</p>`; });
})();
