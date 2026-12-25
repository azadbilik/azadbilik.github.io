# Arxiv · Archive

Old posters, maps, manuscripts and books about Azerbaijan, at azadbilik.org/arxiv. Every scan here is out of copyright, except the covers of «Azərbaycan» 1945–46 and «Şərq qadını» 1923–38 and the first pages of the Soviet-era newspapers (below), and each names the library or archive that holds it, its call number and a link back.

## Sources
- **НЭБ «Книжные памятники»** (kp.rusneb.ru, Russian State Library and National Library of Russia):
  - the 1920s Baku posters;
  - pre-1917 Baku advertising;
  - the Baku islands (1847) and Baku governorate maps;
  - «Дербенд-наме» (1816);
  - Shah Sultan Husayn's decree (1721).
  - The reader's own page list (`/api/v1/materials/<slug>/pages/`) gives each page at 1600 px.
- **Presidential Library** (prlib.ru), mostly holding files of the Russian State Historical Archive (RGIA):
  - the 1872 plan of Elisavetpol (RGIA 1293/166/2);
  - Kondratenko's ethnographic maps (1293/167/28);
  - maps of the Caucasus region, 1864–1869;
  - the Black City plan.
  - Its viewer serves IIPImage tiles. Whole pages come from `&WID=…&CVT=jpeg`, up to about 1700 px.
- **National Library of Azerbaijan** (millikitabxana.az): «Molla Nəsrəddin», the pre-1920 periodicals joined and uploaded to the Internet Archive (`azadbilik-<title>-<years>`), «Şərq qadını» 1923–38 and «Azərbaycan» 1945–46.
  - «Azərbaycan» was a monthly in Arabic script for readers in Iran: 15 issues, August 1945 to November–December 1946. It names no place or publisher, so the cards give none.
  - It is not out of copyright: `"rights": "cover"` shows the cover, the contents and a link to the library's scan. Do not add its pages.
  - «Şərq qadını» (1923–1938, 177 issues held) is not out of copyright either: one `"rights": "cover"` card per year with the cover of the year's first issue and a link to the library's list for that year, no contents. Do not upload it to the Internet Archive. Covers are in `~/kitabxana-scans/dovri-arxiv/serq-qadini-<year>/p0001.jpg`.
  - Newspapers: the pre-Soviet titles (1879 to 27 April 1920, «Каспій» and the other Russian-language ones included) are joined by title and year and uploaded to the Internet Archive like the journals. The library's dates are sometimes wrong; issues found misfiled were moved by their printed date. Its "Azərbaycan, 7 October 1916" scan is a modern issue and is left out.
  - Soviet-era newspapers («Kommunist», «Бакинский рабочий» and 23 more, 1920–1945) are not out of copyright: one `"rights": "cover"` card per title with the first page of the earliest issue held and a link to the library. Do not upload them to the Internet Archive.
  - Soviet-era journals (36 titles, 1920–1940) get the same one cover card per title, linked to the library's list for that title and year. «Azəri türk» (1928) is among them but is an émigré journal from Istanbul, kept as a cover card because its rights are unclear.
  - `contents` was typed from the scans into Latin script. Known authors have their usual names (حسین مهدی is Mehdi Hüseyn). Other initials are a reading: ا can be A, Ə or İ, and ع Ə or A.
- **Internet Archive** (collection russian-online-libraries): the «Акты» of the Caucasus Archaeographic Commission and 25 years of the «Кавказский календарь» (for 1846–1872, 1886, 1892, 1905, 1906, 1911). Cards only (`"ia": "<their item id>"`): the books open in the Archive's reader. The card picture is the title page, kept in `~/kitabxana-scans/kavkaz-kalendar/<item id>/p0001.jpg`.
- The two Russian sites answer only from some networks. Over-fast reading gets throttled, at about 250 pages in a row on RusNEB.

## Build
Scans live outside the repo, in `~/kitabxana-scans` (`SCANS=` to change). `data/catalogue.json` is edited by hand: titles in az/ru/en, date, place, language, holder, call number, source URL.

    python3 scripts/build.py [id …]     # Pillow + numpy

It writes `img/<id>/<n>.webp` (2000 px) and `t.webp`, and `data/items.json`. After adding items, rebuild the site search with `node scripts/search-index.mjs`.

## Timeline
`metbuat/` draws the periodicals (`"c": "dovri"`) of `data/items.json` year by year, with no build of its own: rows are grouped by the id without its years, and the years come from the id and, where the note lists them (`1928: 4, 1929: 23`), from the note. A new publication under an old name goes into `NEW` in the page's script.

## Large items
The large items are marked `"ia": true` and get only a card here: the Nizami «Khamsa» lithographs (Tehran 1845, 1848), the «Shahnameh» (Tabriz 1858), the «Tazkira» (1594), the 1886 «Свод» and the 1897/1926 census volumes. Their pages go to the Internet Archive, uploaded with the owner's OK for each batch, and the cards will then embed its reader.
