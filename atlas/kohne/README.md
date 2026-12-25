# Köhnə Bakı fotolarda (`/atlas/kohne/`)

Photographs and postcards of Baku from the 1860s to the 1920s, each pinned on the map to the place it shows.
Press a pin or a name: the panel lists that place's pictures with year, author, the caption Commons gives, the
licence and a link to the file's page. Pressing a picture opens it large in a `<dialog>` (arrow keys or the
side buttons move through the place's pictures); only the «Wikimedia Commons» link leaves the site. `?p=<Wikidata id>` opens a place.

- `index.html`, `page.js`: the page. Pins are round thumbnails (`maplibregl.Marker`), the panel is `story-map.css`.
- `data/photos.json`: `places: [{ n: [az, ru, en], c: [lon, lat], q, p: [{ f, w, h, y, by, lic, t, u }] }]`.
  `y` is the year as shown (`az|ru|en` when it is words), `t` the Commons caption (cut at a sentence end past
  200 characters), `u` the file's page on Commons.
- `img/NN.webp`: the pictures, at most 960 px wide.
- `scripts/`: how the set was made (run in this order; they pause between requests, and Commons still answered
  «too many requests» more than once: ask for its standard 960 px thumbnails, never the originals of large files).
  1. `collect.py`: the files in Commons' «Baku in the 1860s … 1920s» and «Baku in the 19th century» categories,
     two levels down (657 files).
  2. `meta.py`: licence, date, author, description and categories of each.
  3. `places.py`: for each landmark category, its Wikidata item (through the category's main topic), names and
     coordinates. The Maiden Tower and the Ismailiyya building had no such link and were found by a name search
     on Wikidata (Q842822, Q4189918) and added to `places.json` by hand.
  4. `pick.py`: the hand-made selection (start of the file's title → place) and the download.
  5. `emit.py`: names of the places, the year shown for each picture, `data/photos.json` and `img/`.

## Rules of the selection

- Only files whose Commons page gives a free licence or the public domain; the licence stands under each picture.
- A picture stands at its subject's coordinates from Wikidata, not where the photographer stood. Streets get
  the one point Wikidata gives the street.
- Years and captions are Commons' own and were not checked against other sources. One file was left out because
  its date could not be right («Baku in 1870» shows tram lines), one because it repeats another, and one was
  moved from the City Duma to the house it shows (11 Aziz Aliyev Street), where Commons files it.
- Left out on purpose: portraits, group photographs and pictures of the dead. Two pictures of 1905 whose place
  is known (the Parapet after the clashes, the Bibiheybət oil-field fire from The Graphic) were added on the
  owner's decision on 2026-12-25; the 1905 pictures on Commons with no place in their description or categories
  cannot be pinned. The ruins of March 1918 (the
  Ismailiyya, the Shah mosque's minaret, Təzəpir, the Islamiyya hotel) were added on the owner's decision on
  2026-12-25: six pictures, after three repeats were dropped.
- Not placed: the Juma and Muhammad mosques (no Wikidata item found for their categories), the girls' school
  (Wikidata's coordinates look wrong), the port (Wikidata's point is today's port at Ələt).
