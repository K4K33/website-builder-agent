# Sirun demon kaappaus kuvan C näytölle perspektiivimuunnoksella. python3 liita.py <C> <kaappaus> <ulos-kansio>
# Kulmat (C:n koordinaatit 1248 × 832, sivun TL, TR, BR, BL) mitattu näytön kermanvärisen alueen ääripisteistä.
import sys, numpy as np
from PIL import Image, ImageFilter, ImageDraw
C, SHOT, OUT = sys.argv[1:4]
K = 2  # työskentely 2x:ssä, jotta näytön sisältö on terävä
QUAD = np.array([(659, 164), (1139, 296), (628, 629), (115, 399)], float) * K
c = Image.open(C).convert('RGB'); W, H = c.size; big = c.resize((W * K, H * K), Image.LANCZOS)
shot = Image.open(SHOT).convert('RGB'); sw, sh = shot.size
def coeffs(dst, src):  # kertoimet, jotka vievät ulostulon pisteen lähteen pisteeseen
    A, b = [], []
    for (x, y), (u, v) in zip(dst, src):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; b += [u, v]
    return np.linalg.solve(np.array(A, float), np.array(b, float))
src = [(0, 0), (sw, 0), (sw, sh), (0, sh)]
co = coeffs(QUAD, src)
# itsetarkistus: kulmat osuvat kaappauksen kulmiin
for (x, y), (u, v) in zip(QUAD, src):
    d = co[6] * x + co[7] * y + 1; assert abs((co[0] * x + co[1] * y + co[2]) / d - u) < 1e-3 and abs((co[3] * x + co[4] * y + co[5]) / d - v) < 1e-3
warp = shot.transform(big.size, Image.PERSPECTIVE, tuple(co), Image.BICUBIC)
# maski: nelikulmio 4x-ylinäytteistettynä, kulmat pyöristetty avauksella kuten näytön omat kulmat
S = 4; m = Image.new('L', (big.width * S, big.height * S), 0)
ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in QUAD], fill=255)
m = m.resize(big.size, Image.LANCZOS).filter(ImageFilter.MinFilter(11)).filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(0.8))
# valaistus: alkuperäisen näytön kirkkauden matala taajuus (ikkunavalo, varjostus) kerrotaan uuteen sisältöön
L = np.asarray(big.convert('L'), float); mk = np.asarray(m, float) / 255
lum = Image.fromarray(np.clip(L * mk + (1 - mk) * (L * mk).sum() / mk.sum(), 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(60 * K))
sh_ = np.asarray(lum, float); sh_ = np.clip(sh_ / sh_[mk > .5].mean(), .82, 1.08) ** .7
o = np.asarray(big, float); sel = mk > .9
w = np.asarray(warp, float)
gain = np.percentile(o[sel], 95, axis=0) / np.maximum(np.percentile(w[sel], 95, axis=0), 1)
w = w * gain * sh_[..., None]
out = np.asarray(big, float) * (1 - mk[..., None]) + w * mk[..., None]
res = Image.fromarray(np.clip(out, 0, 255).astype('uint8'))
tag = sys.argv[4] if len(sys.argv) > 4 else ''
res.save(f'{OUT}/c-siru{tag}-2496.png'); res.resize((W, H), Image.LANCZOS).save(f'{OUT}/c-siru{tag}-1248.png')
print('ok', res.size, 'sävykerroin', gain.round(3))
