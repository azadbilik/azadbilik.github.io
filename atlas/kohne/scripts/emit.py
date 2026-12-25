# Writes atlas/kohne/data/photos.json and atlas/kohne/img/*.webp from the downloaded selection.
import json, os, re, subprocess, sys
OUT = sys.argv[1]
P = json.load(open("places.json")); S = json.load(open("sel.json"))
NAMES = {  # az, ru, en: as Wikidata gives them, corrected where its label was a poor one
 "Maiden Tower (Baku)": ["Qız qalası", "Девичья башня", "Maiden Tower"],
 "Neftchiler Avenue": ["Sahil küçəsi (Neftçilər prospekti)", "Набережная (проспект Нефтяников)", "The seafront (Neftchilar Avenue)"],
 "Governor's House (Baku)": ["Qubernator evi və bulvar", "Губернаторский дом и бульвар", "The Governor's House and the boulevard"],
 "Palace of the Shirvanshahs": ["Şirvanşahlar sarayı", "Дворец Ширваншахов", "Palace of the Shirvanshahs"],
 "Istiglaliyyat Street": ["İstiqlaliyyət küçəsi", "Улица Истиглалият", "Istiglaliyyat Street"],
 "Azerbaijan State Philharmonic Hall": ["Filarmoniya (keçmiş İctimai Məclis)", "Филармония (бывшее Общественное собрание)", "The Philharmonic Hall (the former Public Assembly)"],
 "Sabir Garden": ["Sabir bağı", "Сквер имени Сабира", "Sabir Garden"],
 "İsmailiyye palace": ["İsmailiyyə sarayı", "Здание Исмаилия", "The Ismailiyya building"],
 "Alexander Nevsky Cathedral, Baku": ["Aleksandr Nevski kafedralı (1936-cı ildə sökülüb)", "Александро-Невский собор (снесён в 1936 году)", "Alexander Nevsky Cathedral (pulled down in 1936)"],
 "Church of the Blessed Virgin Mary's Immaculate Conception (1912-1938)": ["Müqəddəs Bakirə Məryəmin kosteli (1938-ci ildə sökülüb)", "Костёл Пресвятой Девы Марии (снесён в 1938 году)", "Church of the Immaculate Conception (pulled down in 1938)"],
 "Lutheran Church in Baku": ["Alman lüteran kilsəsi", "Лютеранская церковь Спасителя", "The Lutheran Church of the Saviour"],
 "Shamakhy Gate of Baku Fortress": ["Qoşa qala qapıları", "Шемахинские ворота", "The Shamakhi Gate (Paired Fortress Gates)"],
 "Building of Baku City Executive Power": ["Bakı Şəhər Duması (indiki İcra Hakimiyyəti)", "Городская дума (ныне Исполнительная власть города)", "The City Duma (today the city's Executive Authority)"],
 "Palace of Seyid Mirbabayev": ["Seyid Mirbabayevin sarayı", "Дворец Сеида Мирбабаева", "Palace of Seyid Mirbabayev"],
 "Palace of Zeynalabdin Taghiyev": ["Hacı Zeynalabdin Tağıyevin sarayı", "Дворец Зейналабдина Тагиева", "Palace of Zeynalabdin Taghiyev"],
 "Baku Puppet Theatre": ["Kukla Teatrı (keçmiş «Fenomen» kinoteatrı)", "Театр кукол (бывший кинотеатр «Феномен»)", "The Puppet Theatre (the former Phenomenon cinema)"],
 "House of Hajinsky": ["İsa bəy Hacınskinin evi", "Дом Иса-бека Гаджинского", "Isa bey Hajinski's house"],
 "Fountains Square, Baku": ["Fəvvarələr meydanı (Parapet)", "Площадь Фонтанов (Парапет)", "Fountains Square (the Parapet)"],
 "Khagani Garden": ["Xaqani bağı (Molokan bağı)", "Сад имени Хагани (Молоканский сад)", "Khagani Garden (the Molokan Garden)"],
 "Sahil Park": ["Sahil bağı", "Сад Сахиль", "Sahil Garden"],
 "28 May Street": ["28 May küçəsi (Telefon küçəsi)", "Улица 28 Мая (Телефонная)", "28 May Street (Telefonnaya)"],
 "Nizami Street, Baku": ["Nizami küçəsi (Torqovaya)", "Улица Низами (Торговая)", "Nizami Street (Torgovaya)"],
 "Taza Pir Mosque": ["Təzəpir məscidi", "Мечеть Тезепир", "Taza Pir Mosque"],
 "Black City (Baku)": ["Qara şəhər", "Чёрный город", "The Black City"],
 "Building on Aziz Aliyev Street 11": ["Haşımovun gəlir evi (Əziz Əliyev küçəsi, 11)", "Доходный дом Ашумова (улица Азиза Алиева, 11)", "Hashimov's revenue house (11 Aziz Aliyev Street)"],
 "Islamiyya Caravanserai": ["«İslamiyyə» mehmanxanası (Hacı Mustafa Rəsulovun mülkü)", "Гостиница «Исламие» (дом Гаджи Мустафы Расулова)", "The Islamiyya hotel (Haji Mustafa Rasulov's house)"],
 "Bibiheybət": ["Bibiheybət", "Биби-Эйбат", "Bibiheybət"],
}
YEAR = {0: "1898", 1: "1905", 2: "1890", 4: "1860-cı illər|1860-е|1860s", 5: "1898", 6: "1876", 7: "1903", 8: "1918–1920", 9: "1898", 10: "1900-cü illər|1900-е|1900s", 11: "1905",
 12: "1900–1913", 13: "1927", 14: "1890", 15: "XX əsrin əvvəli|начало XX века|early 1900s", 16: "1919", 17: "1919", 18: "1896", 19: "1901", 20: "1919", 21: "1900-cü illər|1900-е|1900s", 22: "1910-cu illər|1910-е|1910s",
 23: "1925", 24: "1924", 25: "1920-ci illər|1920-е|1920s", 26: "1920-ci illər|1920-е|1920s", 27: "1899", 28: "1898", 29: "1898", 30: "1911", 31: "1916", 32: "1914", 33: "1900", 34: "1906", 35: "1890–1891", 36: "1890",
 37: "1910", 38: "1918", 39: "1905", 40: "1918–1920", 41: "1905", 42: "1912", 43: "≈1910", 44: "1920-ci illər|1920-е|1920s", 45: "1920-ci illər|1920-е|1920s", 46: "1915", 47: "1920-ci illər|1920-е|1920s", 48: "1915", 49: "1910",
 50: "1913", 51: "1914", 52: "1919", 53: "1910", 54: "1880-ci illər|1880-е|1880s", 55: "1927", 56: "1903",
 57: "1920-ci illər|1920-е|1920s", 58: "1918–1920", 60: "1920", 61: "1918", 63: "1918–1920", 65: "1918", 66: "1905", 68: "1905"}
DROP = {3, 36, 43, 59, 62, 64, 67, 69, 70}   # 36 is the same photograph as 35, 43 as 42, 62 as 61, 64 as 65, 67 as 66; 59 is nearly 60; 69 is a whole newspaper page around 68; 70 shows a body in an open coffin;   # «Baku in 1870»: a postcard with tram lines, so not 1870
def short(d):
    d = re.sub(r"\s*This is a photo of a monument in Azerbaijan identified by the ID.*", "", d).strip()
    if len(d) <= 200: return d
    cut = d[:200]; end = max(cut.rfind(". "), cut.rfind("! "))
    return cut[:end + 1] if end > 60 else cut[:cut.rfind(" ")] + "…"
MOVE = {37: "Building on Aziz Aliyev Street 11"}   # filed on Commons under this house; the picture shows it, not the City Duma
clean = lambda a: re.sub(r"^\s*\((.*)\)$", r"\1", re.sub(r"(Unknown author){2}|(Unknown){2}", "", a).strip())
os.makedirs(f"{OUT}/img", exist_ok=True); os.makedirs(f"{OUT}/data", exist_ok=True)
places, missing = {}, []
for s in S:
    n = s["n"]; src = f"img/{n:02d}.jpg"
    if n in DROP: continue
    if not os.path.exists(src) or os.path.getsize(src) == 0: missing.append(n); continue
    slug = re.sub(r"[^a-z0-9]+", "-", s["page"].rsplit("File:", 1)[-1].lower())[:6]
    name = f"{n:02d}.webp"
    subprocess.run(["cwebp", "-quiet", "-q", "78", "-resize", "960" if s["w"] > 960 else "0", "0", src, "-o", f"{OUT}/img/{name}"], check=True)
    wh = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", src], capture_output=True, text=True).stdout
    w, h = [int(x) for x in re.findall(r": (\d+)", wh)]
    if w > 960: h = round(h * 960 / w); w = 960
    by = clean(s["artist"])
    by = re.sub(r"^Published by ", "", by)
    if re.search(r"умер|Not named|^\[1\]|^Unknown$", by): by = ""
    k = MOVE.get(n, s["place"]); pl = places.setdefault(k, dict(n=NAMES[k], c=[P[k]["coord"][1], P[k]["coord"][0]], q=P[k]["qid"], p=[]))
    pl["p"].append(dict(f=name, w=w, h=h, y=YEAR[n], by=by, lic=s["lic"], t=short(s["desc"]), u=s["page"]))
json.dump(dict(source="Wikimedia Commons", built=__import__("datetime").date.today().isoformat(), places=list(places.values())), open(f"{OUT}/data/photos.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(len(places), "places", sum(len(p["p"]) for p in places.values()), "photos; missing", missing)
