# Xəzərin səviyyəsi (`/atlas/xezer/`)

The level of the Caspian Sea since 1992: every satellite reading (about one in ten days) as a thin line, the
yearly mean as a heavy one, and a table of the yearly means.

- `index.html`: the page; its script draws the chart from `data/level.json` and fills the lede's figures
  (highest reading, latest reading, fall of the yearly mean, rate over the last ten years) from the data, so
  nothing in the text has to be edited when the data is renewed.
- `data/level.json`: `points` (`[date, metres]`), `years` (`[year, mean, readings]`, only years with readings in
  at least ten months), `top`, `low`, `fetched`.
- `scripts/build.mjs`: downloads NASA's series and writes `data/level.json`. Run it to bring the page up to date:
  `node atlas/xezer/scripts/build.mjs`. The card's «1 317 ölçü · 1992–2026» on `/atlas/` is written by hand.
- `card.webp`, `card-dark.webp`: the pictures on the atlas index.

## Source

NASA Global Water Monitor (G-REALM), lake 000270: <https://earth.gsfc.nasa.gov/gwm/lake/270>. Radar altimetry
from TOPEX/Poseidon, Jason-1, Jason-2, Jason-3 and Sentinel-6A along one track across the sea. The page takes
the file's column 15, metres above mean sea level on the EGM2008 geoid.

These heights are not in the Baltic height system that the Caspian states use, and differ from gauge figures by
about half a metre (2020: −27.59 m here, −28.07 m at Makhachkala). The page says so and asks the reader to
compare the change, not the absolute figures.

The instrumental record goes back to 1837, but no open copy of that series was found (EDMED lists it as
academic use only), which is why the page starts in 1992.
