"""Taustapinnat: kalkittu seinä, johon valo osuu viistosti, ja hieno rae sen päälle. Laskettu, ei generoitu kuva. python3 tools/tausta.py
AVIF on 10-bittinen, koska 8-bittinen pakkaus tekee tummista sävyistä neliöitä, ja sen väri on sama koko kuvassa, koska vaihtuva väri jättäisi väriläikkiä. WebP on varalla vanhoille selaimille. -pysty: sama seinä puhelimen rajauksella."""
import os, subprocess
import numpy as np
from PIL import Image
IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img'); rng = np.random.default_rng(7); K = 2; W, H = 1600 * K, 1000 * K  # K: tarkkuus; pinnan muodot pysyvät samoina
def kohina(s):
    s *= K; a = rng.normal(size=(H // s + 3, W // s + 3)); im = Image.fromarray(a.astype('f4')).resize(((W // s + 3) * s, (H // s + 3) * s), Image.BICUBIC); return np.asarray(im)[:H, :W]
def sumea(a, r):
    k = np.exp(-.5 * (np.arange(-int(3 * r) - 1, int(3 * r) + 2) / r) ** 2); k /= k.sum(); p = len(k) // 2; a = np.pad(a, p, mode='edge')
    a = np.apply_along_axis(np.convolve, 0, a, k, 'valid'); return np.apply_along_axis(np.convolve, 1, a, k, 'valid')
kork = 9 * kohina(220) + 4 * kohina(90) + 1.5 * kohina(38) + .5 * kohina(16) + .12 * kohina(7)
gy, gx = np.gradient(sumea(kork, 1.2 * K) * K)
y, x = np.mgrid[0:H, 0:W]; x = x / W; y = y / H
def avif(s, n):  # s: harmaat sävyt 0–1. Väri on hento sininen vakio (U +1, V −1).
    h, w = s.shape; d = [np.round(s * 1023)] + [np.full((h // 2, w // 2), c) for c in (516, 508)]; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p10le', '-s', f'{w}x{h}', '-color_range', 'pc', '-i', '-', '-colorspace', 'bt709', '-color_primaries', 'bt709',
        '-color_trc', 'iec61966-2-1', '-color_range', 'pc', '-c:v', 'libaom-av1', '-still-picture', '1', '-crf', '14', '-cpu-used', '3', n], input=b''.join(c.astype('<u2').tobytes() for c in d), check=True)
def talleta(Y, n):
    lin = np.clip(Y, 0, 1); s = np.where(lin <= .0031308, lin * 12.92, 1.055 * lin ** (1 / 2.4) - .055); a = W // 2 - 375 * K
    avif(s, f'{IMG}/{n}.avif'); avif(s[:, a:W - a], f'{IMG}/{n}-pysty.avif')
    Image.fromarray(np.clip(s[..., None] * 255 + [-1.6, .3, 1.9] + .5, 0, 255).astype('u1')).resize((1600, 1000), Image.LANCZOS).save(f'{IMG}/{n}.webp', quality=92, method=6)
def viisto(lx, ly, voima, k):  # pistevalo kuvan ulkopuolella: vaimenee etäisyyden mukaan, pinnan muodot näkyvät viistossa valossa
    dx, dy = (lx - x) * 1.6, ly - y; r = np.hypot(dx, dy); return voima / (.35 + r * r * k) * np.clip(1 - (gx * dx + gy * dy) / r * 1.5, .3, 1.9)
Y0 = .0031
talleta(Y0 + viisto(-.18, -.25, .042, 2.2), 'yo-1')   # valo vasemmalta ylhäältä
talleta(Y0 + viisto(1.2, .75, .042, 2.2), 'yo-2')     # valo oikealta alhaalta
# Rae: 0–3 sävyä valoa pikseliin, kukin väri erikseen. Hajottaa liukumien sävyrajat, kun kuva venyy isolle ruudulle.
r = np.clip(np.round(rng.normal(size=(64, 64, 3)) + 1.5), 0, 3) @ [16, 4, 1]; im = Image.fromarray(r.astype('u1'), 'P'); im.putpalette([v * 85 for i in range(64) for v in (i >> 4, i >> 2 & 3, i & 3)]); im.save(f'{IMG}/rae.png', optimize=True, transparency=bytes([3] * 64))
