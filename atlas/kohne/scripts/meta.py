import json, time, urllib.parse, urllib.request, re, collections
UA = "commons-probe/1.0 (static site research)"
API = "https://commons.wikimedia.org/w/api.php"
def get(**p):
    p.update(format="json", formatversion="2")
    for i in range(5):
        try:
            req = urllib.request.Request(API, data=urllib.parse.urlencode(p).encode(), headers={"User-Agent": UA})
            d = json.load(urllib.request.urlopen(req, timeout=90)); time.sleep(3); return d
        except Exception as e: time.sleep(30)
    raise SystemExit("gave up")
files = json.load(open("files.json"))["files"]
titles = sorted(files); out = {}
strip = lambda s: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s or "")).strip()
for i in range(0, len(titles), 40):
    chunk = titles[i:i+40]
    d = get(action="query", titles="|".join(chunk), prop="imageinfo|categories", iiprop="extmetadata|size|mime|url", iiurlwidth="640", cllimit="500", clshow="!hidden")
    cont = d.get("continue")
    pages = {p["title"]: p for p in d["query"]["pages"]}
    while cont:
        d2 = get(action="query", titles="|".join(chunk), prop="categories", cllimit="500", clshow="!hidden", **cont)
        for p in d2["query"]["pages"]:
            pages[p["title"]].setdefault("categories", []).extend(p.get("categories", []))
        cont = d2.get("continue")
    for t, p in pages.items():
        ii = (p.get("imageinfo") or [{}])[0]; em = ii.get("extmetadata", {})
        g = lambda k: strip(em.get(k, {}).get("value", ""))
        out[t] = dict(lic=g("LicenseShortName"), date=g("DateTimeOriginal"), artist=g("Artist")[:120], desc=g("ImageDescription")[:300], credit=g("Credit")[:120],
                      w=ii.get("width"), h=ii.get("height"), mime=ii.get("mime"), thumb=ii.get("thumburl"), page=ii.get("descriptionurl"),
                      cats=[c["title"][9:] for c in p.get("categories", [])], from_=files[t])
json.dump(out, open("meta.json", "w"), ensure_ascii=False, indent=0)
print(len(out), collections.Counter(v["lic"] for v in out.values()).most_common(12))
print(collections.Counter(v["mime"] for v in out.values()).most_common(6))
cc = collections.Counter(c for v in out.values() for c in v["cats"])
print(cc.most_common(90))
