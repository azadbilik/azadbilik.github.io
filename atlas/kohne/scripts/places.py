import json, time, urllib.parse, urllib.request
UA = "commons-probe/1.0 (static site research)"
def get(api, **p):
    p.update(format="json", formatversion="2")
    for i in range(5):
        try:
            req = urllib.request.Request(api, data=urllib.parse.urlencode(p).encode(), headers={"User-Agent": UA})
            d = json.load(urllib.request.urlopen(req, timeout=90)); time.sleep(3); return d
        except Exception as e: time.sleep(30)
    raise SystemExit("gave up")
CATS = ["Historical images of Maiden Tower, Baku","Maiden Tower (Baku)","Istiglaliyyat Street","İsmailiyye palace","Alexander Nevsky Cathedral, Baku","Church of the Blessed Virgin Mary's Immaculate Conception (1912-1938)","Historical images of Sabir Garden","Sabir Garden","Historical images of Shirvanshahs Palace Mosque","Palace of the Shirvanshahs","Governor's House (Baku)","Historical images of Muhammad Mosque, Baku","Muhammad Mosque (Baku)","Fountains Square, Baku","Azerbaijan State Philharmonic Hall","Baku Puppet Theatre","Lutheran Church in Baku","House of Hajinsky","Historical images of Juma Mosque, Baku","Juma Mosque (Baku)","Historical images of the Palace of Zeynalabdin Taghiyev","Palace of Zeynalabdin Taghiyev","Historical images of Taza Pir Mosque","Taza Pir Mosque","Shamakhy Gate of Baku Fortress","Bibiheybət","Black City (Baku)","Neftchiler Avenue","Port of Baku","Bilajari railway station","Islamiyya Caravanserai","Palace of Seyid Mirbabayev","Monolith (building)","Nizami Street, Baku","28 May Street","Upland cemetery in Baku","Empress Alexandra Russian Muslim Boarding School for Girls","Building of Baku City Executive Power","Church of the Holy Virgin (Baku)","Khagani Garden","Sahil Park","Building of the Union of Composers of Azerbaijan","Monument to Mirza Alakbar Sabir (1922)","Naval Aviation Officer's School in Baku","Baku State University","Mahammad Amin Rasulzade street","Building on Aziz Aliyev Street 11","Baku railway station","Ateshgah of Baku","Women's Club named after Ali Bayramov","Parliament of Azerbaijan Democratic Republic"]
q = {}
for i in range(0, len(CATS), 40):
    d = get("https://commons.wikimedia.org/w/api.php", action="query", titles="|".join("Category:"+c for c in CATS[i:i+40]), prop="pageprops", ppprop="wikibase_item")
    q.update({p["title"][9:]: p.get("pageprops", {}).get("wikibase_item") for p in d["query"]["pages"]})
ids = [v for v in q.values() if v]
ent = {}
for i in range(0, len(ids), 40):
    ent.update(get("https://www.wikidata.org/w/api.php", action="wbgetentities", ids="|".join(ids[i:i+40]), props="claims|labels|sitelinks", languages="az|ru|en")["entities"])
def val(e, p):
    try: return e["claims"][p][0]["mainsnak"]["datavalue"]["value"]
    except Exception: return None
main = {k: (val(e, "P301") or {}).get("id") for k, e in ent.items()}
more = [v for v in main.values() if v and v not in ent]
for i in range(0, len(more), 40):
    ent.update(get("https://www.wikidata.org/w/api.php", action="wbgetentities", ids="|".join(more[i:i+40]), props="claims|labels|sitelinks", languages="az|ru|en")["entities"])
out = {}
for c in CATS:
    qid = q.get(c); topic = main.get(qid) or qid
    e = ent.get(topic) if topic else None
    co = val(e, "P625") if e else None
    out[c] = dict(qid=topic, coord=[round(co["latitude"], 5), round(co["longitude"], 5)] if co else None,
                  labels={l: e["labels"].get(l, {}).get("value") for l in ("az", "ru", "en")} if e else None,
                  azwiki=(e.get("sitelinks", {}).get("azwiki", {}) or {}).get("title") if e else None)
    print(c, "->", out[c])
json.dump(out, open("places.json", "w"), ensure_ascii=False, indent=1)
