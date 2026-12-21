# Verse form from the shape of a poem: line count, stanzas, rhyme scheme and (Azerbaijani) syllable count.
# Rules, not a model, so every label can be explained. Usage: python3 classify.py poems.jsonl out.csv
import json, re, sys, csv
from collections import Counter

AZ_V = set('aıoueəiöüâîû')
FA_STRIP = re.compile('[\u064b-\u065f\u0670\u200c\u200d\u0640]')   # harakat, ZWNJ, tatweel


def norm_line(s, fa):
    s = s.strip().lower()
    if fa:
        s = FA_STRIP.sub('', s).replace('ي', 'ی').replace('ك', 'ک').replace('ة', 'ه').replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا')
    s = re.sub(r'[^\w]', '', s)            # letters only, spaces dropped: the rhyme may cross a word boundary
    return re.sub(r'\d', '', s)


def suffix(a, b):
    n = 0
    while n < min(len(a), len(b)) and a[-1 - n] == b[-1 - n]: n += 1
    return n


def rhyme(a, b):
    return suffix(a, b) >= 2


def syllables(s):
    return sum(ch in AZ_V for ch in s.lower())


def parse(txt):
    lines, stanzas, cur = [], [], []
    for raw in txt.replace('\r', '').split('\n'):
        t = raw.strip().strip('–-—').strip()
        if not t or t in ('***', '* * *'):
            if cur: stanzas.append(cur); cur = []
            continue
        if re.fullmatch(r'[\d\W_]+', t): continue    # numbers, ornaments
        lines.append(t); cur.append(t)
    if cur: stanzas.append(cur)
    return lines, stanzas


def frac(xs):
    xs = list(xs)
    return sum(xs) / len(xs) if xs else 0.0


def classify(txt, lang):
    fa = lang in ('FA', 'AR', 'AZ_ARABIC')
    lines, stanzas = parse(txt)
    n = len(lines)
    L = [norm_line(x, fa) for x in lines]
    if n < 2: return 'too short', {}
    f: dict[str, float] = {'lines': n, 'stanzas': len(stanzas)}
    # monorhyme (ghazal, qasida): every second line on one rhyme, the odd lines free; line 1 rhymes too
    even = [L[i] for i in range(1, n, 2)]
    head = L[1]
    f['mono'] = frac(rhyme(x, head) for x in even[1:])
    f['odd'] = frac(rhyme(L[i], head) for i in range(2, n, 2))
    f['open'] = rhyme(L[0], L[1])
    # couplets each on their own rhyme (masnavi)
    pairs = [(L[i], L[i + 1]) for i in range(0, n - 1, 2)]
    f['couplet'] = frac(rhyme(a, b) for a, b in pairs)
    f['across'] = frac(rhyme(pairs[i][1], pairs[i + 1][1]) for i in range(len(pairs) - 1))
    sizes = Counter(len(s) for s in stanzas)
    f['quatrains'] = sizes.get(4, 0) / max(len(stanzas), 1)
    if not fa:
        syl = [syllables(x) for x in lines]
        f['syl'] = Counter(syl).most_common(1)[0][0]
        f['syl_share'] = Counter(syl).most_common(1)[0][1] / n
    # --- decisions, most specific first
    if n == 4 and rhyme(L[0], L[1]) and rhyme(L[1], L[3]):
        # two couplets set apart are a ghazal fragment (Saib's «pərakəndə»), not a rubai, which is one block
        if len(stanzas) == 2 and not fa: return 'fragment', f
        if not fa and f.get('syl') == 7 and f['syl_share'] >= 0.75: return 'bayati', f
        return 'rubai', f
    if n % 2 == 0 and n >= 6 and f['open'] and f['mono'] >= 0.8 and f['odd'] <= 0.4:
        return ('qasida' if n > 40 else 'ghazal'), f
    if n >= 8 and f['couplet'] >= 0.85 and f['across'] <= 0.4:
        return 'masnavi', f
    if not fa and len(stanzas) >= 3 and f['quatrains'] >= 0.9:
        q = [[norm_line(x, fa) for x in s] for s in stanzas if len(s) == 4]
        tail = q[0][3]
        folk = rhyme(q[0][1], q[0][3]) and frac(rhyme(s[3], tail) for s in q[1:]) >= 0.8 and frac(rhyme(s[0], s[1]) and rhyme(s[1], s[2]) for s in q[1:]) >= 0.7
        if folk and f['syl_share'] >= 0.7:
            if f['syl'] == 11: return 'qosma', f
            if f['syl'] == 8: return 'gerayli', f
        if folk: return 'qosma-like', f
        return 'quatrains', f
    if not fa and f['syl_share'] < 0.35 and f['couplet'] < 0.3 and frac(rhyme(L[i], L[i + 2]) for i in range(n - 2)) < 0.25:
        return 'free verse', f
    return 'other', f


if __name__ == '__main__':
    src, out = sys.argv[1], sys.argv[2]
    rows = []
    for line in open(src):
        r = json.loads(line)
        lab, f = classify(r['txt'], r['l'])
        # aruz forms by shape only count for the classical poets; a modern Azerbaijani poet's rhymed couplets
        # or four-line poem in syllabic metre is not a masnavi or a rubai
        # Persian divans are flat, so layout can't tell a rubai from a two-couplet ghazal fragment; Saib's
        # «pərakəndə» section is the one place where four-line AABA pieces are fragments
        if lab == 'rubai' and 'perakende' in r['slug']: lab = 'fragment'
        if r['l'] == 'AZ_LATIN' and (r.get('b') or 0) >= 1880 and lab in ('masnavi', 'rubai'):
            lab = {'masnavi': 'couplets', 'rubai': 'quatrain'}[lab]
        rows.append(dict(slug=r['slug'], author=r['a'], lang=r['l'], form=r['f'] or '', predicted=lab, lines=f.get('lines', 0)))
    with open(out, 'w', newline='') as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
    # check against the forms the library has
    for lang in ('AZ_LATIN', 'FA'):
        print('==', lang)
        for form in ('GHAZAL', 'RUBAI', 'MASNAVI', 'QASIDA', 'MURABBA'):
            got = Counter(x['predicted'] for x in rows if x['lang'] == lang and x['form'] == form)
            tot = sum(got.values())
            if tot: print(f'{form:8} {tot:6}  ' + ', '.join(f'{k} {100 * v / tot:.0f}%' for k, v in got.most_common(5)))
        un = Counter(x['predicted'] for x in rows if x['lang'] == lang and not x['form'])
        print('no form', sum(un.values()), dict(un.most_common()))
