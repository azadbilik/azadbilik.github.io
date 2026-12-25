import json, time, urllib.parse, urllib.request, sys
UA = "commons-probe/1.0 (static site research)"
API = "https://commons.wikimedia.org/w/api.php"
def get(**p):
    p.update(format="json", formatversion="2")
    for i in range(5):
        try:
            req = urllib.request.Request(API + "?" + urllib.parse.urlencode(p), headers={"User-Agent": UA})
            d = json.load(urllib.request.urlopen(req, timeout=60)); time.sleep(2.5); return d
        except Exception as e:
            time.sleep(30)
    raise SystemExit("gave up")
roots = ["Baku in the 1860s","Baku in the 1870s","Baku in the 1880s","Baku in the 1890s","Baku in the 1900s","Baku in the 1910s","Baku in the 1920s","Baku in the 19th century"]
seen, files, queue = set(), {}, [(r, 0) for r in roots]
while queue:
    cat, depth = queue.pop(0)
    if cat in seen: continue
    seen.add(cat)
    cont = {}
    while True:
        d = get(action="query", list="categorymembers", cmtitle="Category:" + cat, cmlimit="500", cmtype="file|subcat", **cont)
        for m in d["query"]["categorymembers"]:
            if m["ns"] == 14 and depth < 2: queue.append((m["title"][9:], depth + 1))
            elif m["ns"] == 6: files.setdefault(m["title"], []).append(cat)
        if "continue" not in d: break
        cont = d["continue"]
    print(cat, depth, len(files), file=sys.stderr)
json.dump({"cats": sorted(seen), "files": files}, open("files.json", "w"), ensure_ascii=False)
print(len(seen), "categories", len(files), "files")
