import json, time, urllib.request, urllib.parse, os, re, subprocess, sys
UA = "commons-probe/1.0 (static site research)"
SEL = [  # (start of the file's title, place)
 ("Bakou tour de la vierge nov 1898", "Maiden Tower (Baku)"), ("Giz Qalasi.jpg", "Maiden Tower (Baku)"), ("Баку. Гавань. Фотопленки Поля Надара (1890) - 19", "Maiden Tower (Baku)"),
 ("Baku in 1870", "Maiden Tower (Baku)"), ("Baku, 1861.jpg", "Maiden Tower (Baku)"),
 ("Баку. Александровская набережная.Фотограф", "Neftchiler Avenue"), ("Александровская набережная в Баку", "Neftchiler Avenue"), ("Баку. Александровская набережная и императорская", "Neftchiler Avenue"),
 ("Neftchiler Avenue 1918-1920", "Neftchiler Avenue"), ("Baku 1898.jpg", "Neftchiler Avenue"), ("Baku-boulevard", "Governor's House (Baku)"), ("Дом генерал-губернатора", "Governor's House (Baku)"),
 ("1-Вид-на-дворец-Ширваншахов", "Palace of the Shirvanshahs"), ("Palace of the Shirvan shahs, 1927", "Palace of the Shirvanshahs"), ("Баку. Дворец Ширваншахов. Фотопленки", "Palace of the Shirvanshahs"),
 ("Baku realni school", "Istiglaliyyat Street"), ("Parade of the Army of Azerbaijan in Baku in 1919", "Istiglaliyyat Street"), ("İstiqlaliyyətin birinci ildönümünü", "Istiglaliyyat Street"),
 ("Верблюды на Николаевской площади", "Istiglaliyyat Street"), ("Баку Николаевская улица", "Istiglaliyyat Street"), ("Photographie, Parlement de la république", "Istiglaliyyat Street"),
 ("Baku Club.jpg", "Azerbaijan State Philharmonic Hall"), ("The Club, Baku (Money", "Azerbaijan State Philharmonic Hall"),
 ("Sabir Garden 1925", "Sabir Garden"), ("Sabir Garden 1924", "Sabir Garden"), ("Баку в 1920-е годы. Памятник поэту Сабиру", "Sabir Garden"),
 ("Баку в 1920-е годы. Исмаилийе", "İsmailiyye palace"),
 ("Alexander Nevsky Cathedral Baku 1899", "Alexander Nevsky Cathedral, Baku"), ("Баку. Александро-Невский Собор", "Alexander Nevsky Cathedral, Baku"), ("Баку. Вид с севера.Фото", "Alexander Nevsky Cathedral, Baku"),
 ("Church of the Blessed Virgin Mary's Immaculate Conception under c", "Church of the Blessed Virgin Mary's Immaculate Conception (1912-1938)"), ("Church of the Blessed Virgin Mary's Immaculate Conception 2", "Church of the Blessed Virgin Mary's Immaculate Conception (1912-1938)"),
 ("Почтамтский сад у католической", "Church of the Blessed Virgin Mary's Immaculate Conception (1912-1938)"),
 ("Lutheran Church in Baku old photo", "Lutheran Church in Baku"), ("Lutheran Church in Baku postcard", "Lutheran Church in Baku"),
 ("City gate 1890-1891", "Shamakhy Gate of Baku Fortress"), ("Баку. Думская площадь, Шемахинские", "Shamakhy Gate of Baku Fortress"),
 ("Bakou, l'Hôtel de ville", "Building of Baku City Executive Power"), ("View of the Hotel de Ville at Baku", "Building of Baku City Executive Power"),
 ("Seyid Mirbabayevin evi 1905", "Palace of Seyid Mirbabayev"), ("Building of the Government of the Azerbaijan Democratic Republic", "Palace of Seyid Mirbabayev"),
 ("Tagiyev's house", "Palace of Zeynalabdin Taghiyev"),
 ("Baku. Phenomen cinema", "Baku Puppet Theatre"), ("Müasir Kukla Teatrının binası", "Baku Puppet Theatre"),
 ("Баку в 1920-е годы. Дом Гаджинского", "House of Hajinsky"), ("Баку в 1920-е годы. Парапет", "Fountains Square, Baku"),
 ("Молоканский сад 1915", "Khagani Garden"), ("Баку в 1920-е годы. Сквер 26 бакинских комиссаров, здание", "Sahil Park"),
 ("Bo6 1915a", "28 May Street"), ("Ул. Телефонная после дождя", "28 May Street"),
 ("Nizami-20-1913", "Nizami Street, Baku"), ("Opera theater in Baku-1914", "Nizami Street, Baku"),
 ("Ramadan prayers at the Teze Pir", "Taza Pir Mosque"),
 ("Баку. Черный город.jpg", "Black City (Baku)"), ("Нефтеперегонный завод Нобелей", "Black City (Baku)"),
 ("Olie, SFA022809179", "Bibiheybət"), ("1903 Baku Oil Wells", "Bibiheybət"),
 # the ruins of March 1918, added on the owner's decision (2026-12-25)
 ("2 march days 1918", "İsmailiyye palace"), ("Interior view of the building of the Ismailiyya Palace", "İsmailiyye palace"), ("İsmailiyyə sarayı mart soyqırımından sonra", "İsmailiyye palace"),
 ("İsmailiyyə sarayının Şərq fasadı", "İsmailiyye palace"), ("The eastern side of the Shah Mosque Minaret 1918", "Palace of the Shirvanshahs"), ("Şah məscidi 1918-ci il", "Palace of the Shirvanshahs"),
 ("Damaged minarets of the Taza Pir", "Taza Pir Mosque"), ("March days Islamiyyeh caravanserai", "Islamiyya Caravanserai"), ("The ruins of the Islamie Hotel", "Islamiyya Caravanserai"),
 # the photographs of 1905, added on the owner's decision (2026-12-25): only those whose place is known
 ("After Baku clashes - 1905", "Fountains Square, Baku"), ("Парапет 1905", "Fountains Square, Baku"), ("Fire oil field Baku Bibi-eibat 1905", "Bibiheybət"),
 ("1905 Fire Oil Field Baku Bibi-eibat", "Bibiheybət"), ("After Baku clashes, funeral of a victim", "Upland cemetery in Baku"),
]
m = json.load(open("meta.json")); os.makedirs("img", exist_ok=True)
out = []
for i, (start, place) in enumerate(SEL):
    hit = [t for t in m if t[5:].startswith(start)]
    if len(hit) != 1: print("!!", start, len(hit)); continue
    t = hit[0]; v = m[t]
    th = v["thumb"]
    base = th.split("?")[0]                      # the service answers a 640px request with the original's address
    url = base.replace("/commons/", "/commons/thumb/", 1) + "/960px-" + base.rsplit("/", 1)[1] if v["w"] > 960 else base
    f = f"img/{i:02d}.jpg"
    if not os.path.exists(f):
        for k in range(4):
            try:
                req = urllib.request.Request(url, headers={"User-Agent": UA})
                data = urllib.request.urlopen(req, timeout=90).read()
                open(f, "wb").write(data); print("ok", i, flush=True); break
            except Exception as e:
                wait = int((getattr(e, "headers", None) or {}).get("retry-after") or 120)
                print("wait", i, wait, str(e)[:60], flush=True); time.sleep(min(wait, 660) + 5)
        time.sleep(25)
    out.append(dict(n=i, title=t, place=place, **{k: v[k] for k in ("lic", "date", "artist", "desc", "credit", "w", "h", "page")}))
json.dump(out, open("sel.json", "w"), ensure_ascii=False, indent=1)
print(len(out), "of", len(SEL), "; files:", len(os.listdir("img")))
