# Places a plan by a few hand-read landmarks that still stand (data/gcps.json "landmarks":
# name -> [x, y, lat, lon]): a similarity (rotation, one scale, shift) fitted by least squares; with
# "mPerPx" given (read off the plan's own scale bar) only rotation and shift are fitted, so two
# landmarks suffice and the rest check it. The fit is written out as a grid of anchors ("points",
# what warp.py and tiles.py read) plus "fit" (rotation, metres per pixel, origin).
#   python scripts/landmarks.py <key>      (numpy)
import json, math, sys
from pathlib import Path
import numpy as np

DATA = Path(__file__).resolve().parents[1] / 'data'
G = json.load(open(DATA / 'gcps.json'))
key = sys.argv[1]; plan = G[key]
L = plan['landmarks']; names = list(L)
P = np.array([L[k][:2] for k in names], float); LL = np.array([L[k][2:4] for k in names], float)
la0, lo0 = LL.mean(0); kx, ky = 111320 * math.cos(math.radians(la0)), 110540
E = np.c_[(LL[:, 1] - lo0) * kx, (LL[:, 0] - la0) * ky]            # metres east, north
U = np.c_[P[:, 0], -P[:, 1]]                                          # plan pixels, y up
z, w = U[:, 0] + 1j * U[:, 1], E[:, 0] + 1j * E[:, 1]
zc, wc = z - z.mean(), w - w.mean()
k = (np.conj(zc) @ wc) / (np.conj(zc) @ zc)                          # w = k z + b
if plan.get('mPerPx'): k = plan['mPerPx'] * k / abs(k)
b = w.mean() - k * z.mean()
res = np.abs(k * z + b - w)
s, rot = abs(k), math.degrees(math.atan2(k.imag, k.real))
print(f'{key}: {s:.3f} m/px, rotation {rot:.2f}°; residuals ' + ', '.join(f'{n} {r:.0f} m' for n, r in zip(names, res)))
def to_ll(x, y):
    q = k * (x - 1j * y) + b
    return la0 + q.imag / ky, lo0 + q.real / kx
x0, y0, x1, y1 = plan['crop']
pts = {}
for gx in np.linspace(x0, x1, 4):
    for gy in np.linspace(y0, y1, 4):
        la, lo = to_ll(gx, gy); pts[f'g{int(gx)}-{int(gy)}'] = [int(gx), int(gy), round(la, 6), round(lo, 6)]
plan['points'] = pts
c = [to_ll(x, y) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
plan['bbox'] = [round(min(q[1] for q in c), 5), round(max(q[1] for q in c), 5), round(min(q[0] for q in c), 5), round(max(q[0] for q in c), 5)]   # W, E, S, N for warp.py
plan['fit'] = {'rotation': round(rot, 3), 'mPerPx': round(s, 4), 'k': [k.real, k.imag], 'b': [b.real, b.imag], 'll0': [la0, lo0], 'residualsM': {n: round(float(r)) for n, r in zip(names, res)}}
json.dump(G, open(DATA / 'gcps.json', 'w'), ensure_ascii=False, indent=1)
