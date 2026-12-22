# Kuvajonon kehykset AVIF + WebP -muotoon. python3 kehykset.py <liitos C .png>. Ei suurenna: suurin leveys on alkuperäinen 1248 px.
# Hyväksytyt rajat (22.12.2026): puhelimen jono ≤ 180 kt, työpöytä 1x ≤ 400 kt, 2x ≤ 900 kt.
# shortcut: 2x-näytölle ei ole omaa kokoa, koska kuvat ovat 1248 px; lisää leveys tähän ja srcsetiin, kun leveämpiä kuvia tulee.
import sys, os
from PIL import Image
D = 'img/elokuva/'
SRC = {'a': D + 'alkuperaiset/a.webp', 'b': D + 'alkuperaiset/b.webp', 'c-siru': sys.argv[1], 'juliste-siru': sys.argv[1]}  # juliste = sama kuva kevyempänä, koska se on ensilatauksessa
Q = {'avif': dict(a=48, b=62, **{'c-siru': 66, 'juliste-siru': 42}), 'webp': dict(a=62, b=78, **{'c-siru': 80, 'juliste-siru': 28})}
kt = {}
for n, src in SRC.items():
    im = Image.open(src).convert('RGB'); assert im.size == (1248, 832), im.size
    for w in (800, 1248):
        f = im if w == 1248 else im.resize((800, 533), Image.LANCZOS)
        for ext in Q:
            p = f'{D}{n}-{w}.{ext}'; f.save(p, quality=Q[ext][n], **({'speed': 2, 'subsampling': '4:4:4'} if ext == 'avif' else {'method': 6}))
            if n != 'juliste-siru': kt[w, ext] = kt.get((w, ext), 0) + os.path.getsize(p) / 1024
            print(p, round(os.path.getsize(p) / 1024), 'kt')
print({f'{w} {e}': round(v) for (w, e), v in kt.items()})
assert max(kt.values()) <= 180, 'jono ylittää puhelimen rajan 180 kt'  # tiukin raja: puhelin voi saada kumman tahansa leveyden
