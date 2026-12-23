# Şəxslər (/sexsler/)

One page per person who appears in at least two places on the site: what each section holds about
them, each fact linked to the page it comes from. No biography is written here and nothing is
fetched: the pages only restate the other sections' data.

Everything under `sexsler/<slug>/`, `sexsler/index.html` and `sexsler/data/people.json` is written
by the build. Do not edit those files; change the source data or the script and run it again.

```sh
node sexsler/scripts/build.mjs --dry   # counts only
node sexsler/scripts/build.mjs         # writes the pages, removes pages of people who no longer qualify
node scripts/search-index.mjs          # the search leads to a person's page when there is one
node scripts/sitemap.mjs               # after the new pages are committed (it dates pages by their commit)
```

## Sources

| Place on a page | Read from | Joined by |
|---|---|---|
| Kitabxana | `../xerite/data/kitabxana-authors.json` (the library's published authors) | slug, Wikidata id |
| Ədəbiyyat xəritəsi | `../xerite/data/authors.json` | slug |
| Nəzirə şəbəkəsi | `sebeke/nezire/data/nezire.json`: tiers A and B and the poems that name whom they answer, as the page shows by default; the later poet is the one who answered | slug |
| Söz ehtiyatı | `soz/data/vocab.json`, ranked poets of each track | slug |
| Miniatürlər | `../qalereya/data/gallery.json` | slug |
| Dinlə | `musiqi/data/catalog.json`, `musiqi/data/recordings.json` | Wikidata id |
| Ustad–şagird, Bəstəkarlar, Caz | `musiqi/silsile/data/lineage.json`, `musiqi/bestekarlar/data/composers.json`, `musiqi/caz/data/jazz.json` (`t` taught `s`) | Wikidata id |
| Kitabdan səhnəyə | stage works in `composers.json` whose source text or libretto is the writer's | slug, Wikidata id |

`musiqi/data/musicians.json` and `instrumentalists.json` give names, years and roles only: the
musicians' map they were made for is gone, so they are not a place.

## Rules

- A page needs two places. A lineage entry with no teacher or student, or a catalogue entry with
  nothing to play, does not count.
- The address is the library's slug when the person has one, otherwise their Azerbaijani name in
  plain letters (with the Wikidata id added if two people would share it).
- A role (şair, bəstəkar, xanəndə …) is only what the data shows: the library's author type, a
  musician's listed role, a stage work for a composer, jazz as the first genre in the catalogue.
- A missing death year is left open (`1957–`) only for someone born from 1925 on; otherwise `?`.
- No portraits yet: the images the music pages use are hotlinked from Commons without a credit line
  per picture, which a page about one person should carry.
