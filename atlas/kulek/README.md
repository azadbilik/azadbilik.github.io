# Bakının küləkləri (`/atlas/kulek/`)

Where Baku's wind blows from and how hard: a wind rose of every hour of 1996–2025 (sixteen directions, five
speed classes), one small rose per month to switch by (`?m=1…12`), a bar chart of windy days per year, and a
line with the wind right now.

- `index.html`: the page and its script. Every figure in the text (shares from the north and the south, share of
  strong-wind hours, the yearly mean of windy days) is computed from `data/wind.json`.
- `data/wind.json`: `months[month][direction][class]` hour counts, `years` (`[year, mean speed, windy days]`),
  `edges` (the speed classes' bounds in m/s), `strong` (11 m/s: a windy day has at least one such hour), `cell`.
- `scripts/build.mjs`: asks Open-Meteo for the hourly series and writes `data/wind.json`:
  `node atlas/kulek/scripts/build.mjs`. To add a year, raise `TO`; the card on `/atlas/` («262 992 saat ·
  1996–2025») is written by hand.
- `card.webp`, `card-dark.webp`: the pictures on the atlas index.

## Source and its limits

Open-Meteo's historical weather API (<https://open-meteo.com/en/docs/historical-weather-api>) serving ERA5, the
reanalysis of ECMWF / Copernicus (CC BY 4.0): a weather model's reconstruction on a grid about 25 km wide, not a
station's record. The grid point used is 40.50° N, 49.75° E. Wind at ten metres, hourly mean, Baku time.

`models=era5` is asked for by name. Left to choose, the service joins ERA5 to a finer model from 2017 on, and the
join shows as a false drop in wind speed (a yearly mean of about 6 m/s falling to 4.6).

«From the north» counts NNW, N and NNE; «from the south» SSE, S and SSW. Xəzri and gilavar are told apart by
direction alone.

The «now» line is the one thing fetched from another site while the page is open (Open-Meteo's forecast API, from
the reader's browser). The page is whole without it.
