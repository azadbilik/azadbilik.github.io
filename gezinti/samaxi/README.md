# Şamaxı

[azadbilik.org/gezinti/samaxi](https://azadbilik.org/gezinti/samaxi/): 10 places in and above the town, and two walks.

Build with `node gezinti/scripts/build.mjs samaxi`; how the data is made is in [../README.md](../README.md).

The 1667, 1859 and 1902 earthquakes left little of Shirvan's old capital, so this map is small.

- **No outline:** no walls survive.
- **Names set by hand:** five places whose Wikidata labels are long («…qəbirüstü abidəsi», «Yeddigünbəz türbələr kompleksi»).
- **Three graves with no article:** Seyid Əzim's grave, the Şaxəndan mausoleum and Sabir's grave. They are on the map with our own text; the facts about the mausoleum come from the Şaxəndan cemetery's article.
- **Left out:**
  - Q12849466 «Shamakhi Fortress»: its point is in Baku, and its picture is a 1583 Ottoman miniature.
  - The history museum: its only point is the city's centroid.
  - District sites 5–15 km out (Kələxana türbələri, Pirsaat Baba, Pir Mərdəkan): they could make a later route by car.
- **İmamzadə türbəsi:** placed by hand. The Wikidata and Wikipedia point is 800 m west, among houses; OpenStreetMap and satellite images show the shrine north of the Friday mosque.
- **Sabir's house-museum:** taken down in 2017 to be rebuilt; its staff were active in November 2025, but no report of a reopening was found (December 2026).
- **Yeddi Gümbəz:** sources give three or four surviving tombs, so the text gives no number.
- **The Gülüstan walk** starts at the Şaxəndan mausoleum and is a 5.9 km hike along OSM roads and tracks.
- **Main road:** Bəhyəddin Mirzəyev street is tagged as a trunk road. `walkTrunk` in `city.json` lets the routes follow it; without it three legs were straight lines and the walks came out too short.
