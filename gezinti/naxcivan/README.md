# Naxçıvan

[azadbilik.org/gezinti/naxcivan](https://azadbilik.org/gezinti/naxcivan/): 16 places in the old town and two walks.

Build with `node gezinti/scripts/build.mjs naxcivan`; how the data is made is in [../README.md](../README.md).

- **No outline:** no walls survive. The Old Fortress (Köhnəqala) is a place on the map.
- **Nuh peyğəmbər türbəsi:** the az and en articles disagree on its past. The az article says it was found in excavations at Köhnəqala; the en article says a medieval Armenian church stood here until 1953. The text gives both, with their sources.
- **Atabəylər Cümə məscidi:** demolished in the 20th century. It is on the map as a site, and its text says it no longer exists.
- **Naxçıvan xan sarayı:** Wikidata's point is wrong: it is the history museum's, 900 m north. Ours is OpenStreetMap's «Xan Sarayı» (node 2981269731), near Möminə Xatun, and is set by hand in `places.json`.
- **Came məscidi:** sources date it either to the 18th century (with a restoration in 1894) or to 1894 (its construction). The text gives both.
- **Routes:** `city.json` sets three things for the builder. `walkTrunk`: the main streets (Heydər Əliyev prospekti, Cəlil Məmmədquluzadə, İslam Səfərli) are tagged as trunk roads. `joinGap` (25 m): the garden paths round Möminə Xatun's tomb are not joined to the street outside on OpenStreetMap, 13 m away. `snap` (60 m): the lane nearest to Came məscidi ends 20 m short of the footpath that leads on. Without them four legs were straight lines and «Köhnəqala» came out as 1,720 m, not 2,430 m. Cümə məscidi → Came məscidi has no way on OpenStreetMap between the garden and the mosque's lane, so `walks.json` gives it two points by hand (`via`): the point on Heydər Əliyev prospekti beside the garden's east path (13 m from it), and the avenue's corner with the mosque's lane. The leg is 310 m. The step from the garden path to the avenue is assumed, not checked on the ground.
- **Left out:**
  - the history museum (Q12843155): its point is rounded to 39.2, 45.4;
  - the Kazım Qarabəkir Paşa mosque: 1.3 km east, with no photo;
  - the Bayraq Meydanı museum.
- **St Gevorg (Q94615349) and St Astvatsatsin (Q116980317):** shown as church sites, by the user's decision (2026-11-28). The texts say the en/ru articles report them destroyed (1997–2005 and by March 2005).
