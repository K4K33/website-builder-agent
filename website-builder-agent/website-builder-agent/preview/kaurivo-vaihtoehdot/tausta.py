"""Taustapinnat vaihtoehtoihin: kalkittu seinä, johon valo osuu viistosti. Laskettu, ei generoitu kuva. python3 tausta.py"""
import numpy as np
from PIL import Image
rng = np.random.default_rng(7); W, H = 1600, 1000
def kohina(s):
    a = rng.normal(size=(H // s + 3, W // s + 3)); im = Image.fromarray(a.astype('f4')).resize(((W // s + 3) * s, (H // s + 3) * s), Image.BICUBIC); return np.asarray(im)[:H, :W]
def sumea(a, r):
    k = np.exp(-.5 * (np.arange(-int(3 * r) - 1, int(3 * r) + 2) / r) ** 2); k /= k.sum(); p = len(k) // 2; a = np.pad(a, p, mode='edge')
    a = np.apply_along_axis(np.convolve, 0, a, k, 'valid'); return np.apply_along_axis(np.convolve, 1, a, k, 'valid')
kork = 9 * kohina(220) + 4 * kohina(90) + 1.5 * kohina(38) + .5 * kohina(16) + .12 * kohina(7)
gy, gx = np.gradient(sumea(kork, 1.2))
y, x = np.mgrid[0:H, 0:W]; x = x / W; y = y / H
def talleta(Y, n, savy):
    lin = np.clip(Y, 0, 1)[..., None] * np.array(savy); s = np.where(lin <= .0031308, lin * 12.92, 1.055 * lin ** (1 / 2.4) - .055) * 255
    Image.fromarray(np.clip(s + rng.normal(size=(H, W, 1)) * .7, 0, 255).astype('u1')).save(n, quality=80, method=6)
def viisto(lx, ly, voima, k):  # pistevalo kuvan ulkopuolella: vaimenee etäisyyden mukaan, pinnan muodot näkyvät viistossa valossa
    dx, dy = (lx - x) * 1.6, ly - y; r = np.hypot(dx, dy); return voima / (.35 + r * r * k) * np.clip(1 - (gx * dx + gy * dy) / r * 1.5, .3, 1.9)
Y0 = .0031
talleta(Y0 + viisto(-.18, -.25, .042, 2.2), 'yo-1.webp', (.93, .98, 1.14))   # valo vasemmalta ylhäältä
talleta(Y0 + viisto(1.2, .75, .042, 2.2), 'yo-2.webp', (.93, .98, 1.14))     # valo oikealta alhaalta
# Aamu: sama seinä päivänvalossa, ikkunan ruudut lankeavat seinälle viistosti
u = x * 1.6 - .50 - (y - .1) * .42; v = y + (x * 1.6 - .5) * .16
ikk = np.zeros((H, W))
for a in (0, .30, .60):
    for b in (-.1, .33): ikk[(u > a) & (u < a + .265) & (v > b) & (v < b + .39)] = 1
ikk = .55 * sumea(ikk, 9) + .45 * sumea(ikk, 26)
talleta((.75 + .16 * ikk * (1.05 - .35 * y)) * np.clip(1 + (gx - gy) * .16, .9, 1.1) - .07 * y, 'aamu.webp', (1.0, 1.005, 1.012))
