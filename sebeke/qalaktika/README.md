# Ədəbiyyat qalaktikası · The literature galaxy

[azadbilik.org/sebeke/qalaktika](https://azadbilik.org/sebeke/qalaktika/): every work readers can see on kitabxana.az (published works of published authors) as one point, placed by how its text reads: neighbours read alike. Colour by century, author, genre or language; a time slider that lights up works written up to a year; search by author or title; click a point for its first lines, a link to the work, and its ten nearest works.

| File | What |
|---|---|
| `index.html` | The page (az, ru, en); points drawn with [cosmos.gl](https://github.com/cosmosgl/graph) 3.6.0 (MIT, from jsDelivr), fixed positions, no simulation |
| `data/galaxy.json` | What a point is, as columns: slug, title, author, year (+ whether it is an estimate), genre/form, original language, word count; the authors' names |
| `data/pos.bin` | Position of each work: two little-endian `uint16` (x, y) per work, in the order of `galaxy.json` |
| `data/knn.bin`, `data/sims.bin` | The 10 nearest works of each work (`uint16` indexes; `uint32` once there are more than 65,536 works) and their cosine similarity (`uint8`, divided by 255) |
| `data/knnx.bin`, `data/simsx.bin` | The same, counting only works by other authors |
| `data/lines-<k>.json` | First lines of the works, 5,000 per file; the page fetches the one it needs when a card opens |
| `scripts/export.sh` | Reads the library database (read only) into `works.jsonl` outside the repository |
| `scripts/embed.py` | Embeds every work with BAAI/bge-m3 on the Mac's GPU (MPS) |
| `scripts/build.py` | UMAP, nearest neighbours, the files in `data/` |
| `scripts/compare-models.py` | The check used to choose the model (below) |
| `og.png` | Share card, a screenshot of the page |

## Rebuilding

```bash
KITABXANA_REPO=~/irs-az scripts/export.sh                 # needs psql and a local copy of the kitabxana database
uv venv --python 3.12 ~/.local/share/azadbilik-embed/venv
uv pip install --python ~/.local/share/azadbilik-embed/venv/bin/python torch sentence-transformers umap-learn numpy scikit-learn pynndescent
~/.local/share/azadbilik-embed/venv/bin/python scripts/embed.py      # about an hour on an M-series Mac
~/.local/share/azadbilik-embed/venv/bin/python scripts/build.py      # UMAP, a few minutes
```

When the library has only grown, export into a new folder and take over the embeddings of the texts that have not changed: `EMBED_DIR=<new> scripts/export.sh`, then `EMBED_DIR=<new> PREV_DIR=<old> … scripts/embed.py` and `EMBED_DIR=<new> … scripts/build.py`. The neighbour files hold 16-bit indexes up to 65,536 works and 32-bit ones beyond that: `build.py` switches by itself, and the page and the library's `similar` script tell which by the file's size.

The connection string comes from `DATABASE_URL`, or else from `$KITABXANA_REPO/apps/api/.env`, read at run time; it is never written anywhere. The embeddings (`emb-bge-m3.npy`, 71,596 × 1,024) stay in `~/.local/share/azadbilik-embed/` (`EMBED_DIR`), outside git.

## Method

1. **Works.** Every published work of a published author (the rule of `VISIBLE_WORK` in the library's `works.service.ts`): verse, prose, plays, essays, letters, memoirs, in Azerbaijani (Latin, Arabic and Cyrillic script), Persian, Russian, German, Turkish, Arabic, Old Armenian and Old Turkic. A work with no text of its own (a translation-only work: a work whose original is not in the library) is embedded by its default published translation.
2. **Text.** Markdown marks are stripped. A text of up to 2,400 characters is embedded whole (its first 1,600 characters); a longer one as the mean of three chunks of 1,600 characters taken at 0%, 40% and 75% of the text, so a novel is judged by more than its first page. 1,600 characters is roughly 400–500 tokens, under the model's 512-token window set here.
3. **Embedding.** [BAAI/bge-m3](https://huggingface.co/BAAI/bge-m3) (MIT; 568M parameters, 1,024 dimensions, multilingual), unit-normalised, in half precision.
4. **Map.** UMAP (`metric=cosine`, `random_state=42`) to two dimensions; coordinates fitted into a 16-bit square (the 0.05% farthest points are clipped to the edge). A small island that lands far from everything else (Ahmet Ağaoğlu's Turkish articles, 69 works, in the 2027-01-01 build) is moved in to just outside the main mass, its shape kept, so that it does not shrink the rest; the map is turned so that its long side lies across the screen.
5. **Nearest works.** The ten nearest by cosine similarity in the full 1,024-dimensional space, not in the 2-D map, so they are not distorted by the projection. Works with the same author are not excluded.
6. **Time.** A work's own year where the library has one (about 11% of works); otherwise its author's birth year + 30, marked `approx` on the card and in the data (`e = 1`). Works with neither (about 16%, the folk literature among them) show only when the slider is at «all». Centuries are by that year; a Persian poet of the 13th century and an Azerbaijani one of the 20th share nothing but the axis.
7. **Colours.** Century: before 1200, then one per century. Author: the twelve with most works, the rest grey. Genre: ghazal, masnavi, rubai, qasida, qoşma, gəraylı, bayatı, free verse, other verse, prose, play, and essay, letter and memoir together (with philosophy). A poem's form is the library's `form` where it has one; otherwise, for 13,442 poems, the form read from the poem's shape by `scripts/classify-forms.py` (line count, stanzas, which lines rhyme, syllables per line; list in `scripts/forms-inferred.csv`). The library's form list has no qoşma, gəraylı or bayatı, so those three come only from the shape. The rules find again 86–94% of the ghazals and 84–93% of the rubais the library labels, and send the rest to other verse rather than to a wrong form. A Persian four-line poem rhyming AA xA is taken as a rubai (except in Saib's «pərakəndə» section, where such pieces are ghazal fragments): only the metre would settle it. Language: the work's original language, which for a translation-only work is the original's, not the text shown.

## Model check

Two candidates, both on 300 Persian poems paired with their default Azerbaijani translation and 800 Azerbaijani poems of 20 poets (40 each), texts cut at 256 tokens (`scripts/compare-models.py`):

| Model | Persian poem → its Azerbaijani translation, top-1 of 300 | 5 nearest poems by the same poet, of 800 |
|---|---|---|
| BAAI/bge-m3 | 82.3% | 32.7% |
| intfloat/multilingual-e5-large | 82.7% | 34.5% |

A tie within the noise (chance is 0.3% and 5%). bge-m3 was kept: it takes longer texts, so the long works are read from three chunks of up to 512 tokens.

## What the map shows

- Two continents, **Persian verse** (20,200 works: Saib Tabrizi, Khaqani, Awhadi…) and **Azerbaijani**, with almost nothing between them: 96% of a work's ten nearest are in its own language.
- The Persian continent is arranged by century and by form (ghazals, masnavis and quatrains in their own regions); the Azerbaijani one has 20th-century verse (Soviet and modern) as its large mass, with 19th-century and older verse along one side and the prose (novels, plays, stories) at one end. Which way up the map comes out changes from build to build (only Persian on the left is fixed).
- **Islands:** Qazi Burhan al-Din's 1,454 ghazals (14th century, Old Anatolian Turkic spelling, `güneş toğısar`) sit alone, far from the other Azerbaijani verse; so do Sam Mirza's Persian prose tazkira, Zeyn al-Abedin Maraghei's prose, Chingiz Abdullayev's Russian detective stories, and Süleyman Rəhimov's prose (a spelling of its own).
- Of a work's ten nearest, 29% are by the same author, 58% have the same genre/form (73% before the forms read from shape split the large «other verse» group, 2026-12-21), and 72% (of dated works) are of the same century.

## Caveats

- Similarity is of text as typed: Persian originals with an Azerbaijani translation sit near each other, but old spellings, OCR slips and the library's transliterations also pull works together (or apart).
- Poems by one poet cluster, partly through shared subject and form, partly through shared spelling. The map shows what the model reads as alike, not literary influence.
- Only the first and a few later pages of a long work are read.
- Approximate: all years from an author's birth year; the genre of verse without a `form`, read from its shape (about 25,600 poems still fit no form and stay «other verse»; modern Azerbaijani rhymed couplets and quatrains in syllabic metre are among them on purpose).
- Close in the 2-D map is not a promise: UMAP keeps only about 3% of a work's exact ten nearest within its own ten nearest on the page, and about 9% within the nearest fifty. The nearest-works list is computed in the full space and is the reliable one.
- Neighbour counts above come from the data in this folder at the date of the build (2027-01-01, 71,596 works).

## Size

Over the wire (gzip): `galaxy.json` 1.05 MB and `pos.bin` 0.23 MB to draw the map; `knn.bin` + `knnx.bin` + both `sims` ≈ 2.6 MB when a work is first selected; one `lines-<k>.json` ≈ 0.2 MB per card. cosmos.gl is 0.2 MB from jsDelivr.

Data CC0; the texts stay on kitabxana.az.
