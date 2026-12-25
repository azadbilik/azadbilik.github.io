# Kənd adları · Village-name endings

[azadbilik.org/atlas/adlar](https://azadbilik.org/atlas/adlar/): what the village names of the 1886 family lists end in, and where each ending is found.

It has no data of its own. The page reads the villages of [`../1886`](../1886/README.md) (`../1886/data/villages.geojson`, names as the book prints them) and the uezd outlines of `../1897`, and sorts each name in the browser.

## How a name is sorted

Everything is in `page.js`:

- `bare()` takes the name without what stands in brackets or after a comma, and without the words the book adds to tell two villages apart (1-е, верхній, коч., армянскіе…).
- `ENDINGS` lists the endings in order; the first rule that matches wins. The rules are written in the book's Russian spelling (Карадаглу, Али-кендъ, Хаджи-Курбан-оба).
- `NOT` keeps out names whose last word only looks like an ending: a person's name (Хаджи-Али, Хаджи-Хасанъ) or a word such as оглы or ханъ.

A name that matches no rule is drawn small and grey. The nine towns are left out.

## What to keep in mind

- The endings are found by spelling, not by etymology, so a group can hold names of different origin. «-an» is the clearest case, and its text says so.
- The short explanation of each ending is general; it is not a claim about any single village.
- Villages drawn as a ring are placed approximately (see the 1886 map's README).

`card.webp` and `card-dark.webp` are the page's map with the «-lı» ending shown, panel hidden, 1200 × 630 scaled to 800 × 420.
