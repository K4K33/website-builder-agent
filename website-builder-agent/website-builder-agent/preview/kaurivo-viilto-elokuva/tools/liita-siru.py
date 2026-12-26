# Sirun demon kaappaus kuvan C tyhjälle näytölle. python3 liita-siru.py <C> <kaappaus 4:5> <ulos.png>
# Kulmat (sivun TL, TR, BR, BL C:n 1248 × 832 -koordinaateissa): reunaviivat sovitettu kerman ja mustan kehyksen rajaan, hajonta ≤ 0,2 px.
# Tulos on C:n alkuperäisessä koossa: kuvaa C ei suurenneta, vain demo piirretään tarkempana ja pienennetään.
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
C, SHOT, OUT = sys.argv[1:4]
S = 4  # demon piirtotarkkuus reunojen ja tekstin pehmennykseen
Q = np.array([(664.2, 160.4), (1143.7, 295.6), (628.5, 614.4), (112.6, 399.3)])
Q = Q + (Q - Q.mean(0)) / np.linalg.norm(Q - Q.mean(0), axis=1)[:, None] * 1.2  # hieman yli, ettei kermaa jää reunaan
c = Image.open(C).convert('RGB'); W, H = c.size; assert (W, H) == (1248, 832), c.size
shot = Image.open(SHOT).convert('RGB'); sw, sh = shot.size
assert .78 < sw / sh < .82, f'kaappauksen pitää olla 4:5, nyt {sw}x{sh}'
lin = lambda v: np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
srgb = lambda v: np.where(v <= .0031308, v * 12.92, 1.055 * np.clip(v, 0, 1) ** (1 / 2.4) - .055)
arr = lambda im: np.asarray(im, float) / 255
A, b = [], []
for (x, y), (u, v) in zip(Q * S, [(0, 0), (sw, 0), (sw, sh), (0, sh)]):
    A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; b += [u, v]
co = tuple(np.linalg.solve(np.array(A, float), np.array(b, float)))
warp = lambda im: arr(im.transform((W * S, H * S), Image.PERSPECTIVE, co, Image.BICUBIC).resize((W, H), Image.LANCZOS))
page = Image.new('L', shot.size, 0); ImageDraw.Draw(page).rounded_rectangle((0, 0, sw - 1, sh - 1), radius=sw * .014, fill=255)
mk = warp(page)[..., None]
cov = warp(Image.new('L', shot.size, 255))[..., None]  # reunan ulkopuolella muunnos on musta: jaetaan peitolla
w = lin(np.clip(warp(shot) / np.maximum(cov, .25), 0, 1))
o = arr(c); sel = mk[..., 0] > .99
# heijastus = C:n näytön valo, joka ylittää heijastamattoman kerman; lisätään demon päälle valona kuten oikeassa lasissa
soft = arr(c.filter(ImageFilter.GaussianBlur(3))); base = np.percentile(lin(soft)[sel], 25, axis=0)
refl = np.clip(lin(soft) - base, 0, None).mean(2, keepdims=True); top = np.percentile(refl[sel], 99)
# sävy: kerma korvautuu demon valkoisella; valkoinen himmenee sen verran, että heijastus erottuu ja kirkkain kohta on demon valkoinen
white = lin(np.array(shot.getpixel((sw // 40, sh // 2)), float) / 255)
res = srgb(w * (1 - top / white.max()) + refl)
out = np.round(np.clip(o * (1 - mk) + res * mk, 0, 1) * 255).astype('uint8'); Image.fromarray(out).save(OUT)
# itsetarkistus: näytön ulkopuoli on täsmälleen alkuperäinen, eikä valkoinen ole enää kermaa
assert (out[mk[..., 0] == 0] == np.asarray(c)[mk[..., 0] == 0]).all()
p = out[sel][out[sel].min(1) > 225].astype(int); assert (p.max(1) - p.min(1)).mean() < 5, 'valkoinen on yhä kermaa'
print('ok', out.shape, 'heijastus', round(float(top), 3), 'valkoinen', np.percentile(out[sel], [90, 99], axis=0).round().tolist())
