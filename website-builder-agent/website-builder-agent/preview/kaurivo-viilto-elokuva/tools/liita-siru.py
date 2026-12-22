# Sirun demon kaappaus kuvan C näytölle perspektiivimuunnoksella. python3 liita-siru.py <C> <kaappaus 4:5> <ulos.png>
# Kulmat (sivun TL, TR, BR, BL C:n 1248 × 832 -koordinaateissa): reunaviivat sovitettu kerman ja mustan kehyksen rajaan, hajonta ≤ 0,2 px.
# Perspektiivistä laskettu näytön kuvasuhde on noin 4:5, joten kaappauksen pitää olla 4:5; muuten sisältö venyy.
import sys, numpy as np
from PIL import Image, ImageDraw
C, SHOT, OUT = sys.argv[1:4]
K, S = 2, 2  # tulos 2x-koossa, piirto vielä 2x tarkempana reunojen ja tekstin pehmennykseen
Q = np.array([(663.6, 161.1), (1142.3, 296.0), (629.4, 615.2), (111.9, 399.4)])
Q = Q + (Q - Q.mean(0)) / np.linalg.norm(Q - Q.mean(0), axis=1)[:, None] * 1.2  # hieman yli, ettei vanhaa näyttöä jää reunaan
c = Image.open(C).convert('RGB'); W, H = c.size; big = c.resize((W * K, H * K), Image.LANCZOS)
shot = Image.open(SHOT).convert('RGB'); sw, sh = shot.size
assert .78 < sw / sh < .82, f'kaappauksen pitää olla 4:5, nyt {sw}x{sh}'
A, b = [], []
for (x, y), (u, v) in zip(Q * K * S, [(0, 0), (sw, 0), (sw, sh), (0, sh)]):
    A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; b += [u, v]
co = tuple(np.linalg.solve(np.array(A, float), np.array(b, float)))
page = Image.new('L', shot.size, 0); ImageDraw.Draw(page).rounded_rectangle((0, 0, sw - 1, sh - 1), radius=sw * .014, fill=255)
size = (W * K * S, H * K * S)
warp = lambda im: im.transform(size, Image.PERSPECTIVE, co, Image.BICUBIC).resize(big.size, Image.LANCZOS)
mk = np.asarray(warp(page), float)[..., None] / 255
w = np.asarray(shot.transform(size, Image.PERSPECTIVE, co, Image.BICUBIC), float)
# reunan ulkopuolella muunnos on musta: jaetaan peitolla, jottei reunaan tule tummaa viivaa
full = Image.new('L', shot.size, 255); cov = np.asarray(warp(full), float)[..., None] / 255
w = np.asarray(Image.fromarray(w.astype('uint8')).resize(big.size, Image.LANCZOS), float) / np.maximum(cov, .25)
# sävy: uuden sivun paperi samaan kermaan kuin alkuperäisen näytön paperi (valo on siinä tasainen, vaihtelu alle 1 %)
o = np.asarray(big, float); sel = mk[..., 0] > .99
gain = np.percentile(o[sel], 95, axis=0) / np.percentile(w[sel], 95, axis=0); w = np.clip(w * gain, 0, 255)
res = Image.fromarray(np.clip(o * (1 - mk) + w * mk, 0, 255).astype('uint8')); res.save(OUT)
# itsetarkistus: näytön ulkopuoli (kehys, reunavalo, tausta) on täsmälleen alkuperäinen
out = mk[..., 0] == 0; assert (np.asarray(res)[out] == np.asarray(big)[out]).all()
print('ok', res.size, 'sävykerroin', gain.round(3))
