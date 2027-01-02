"""Pilkkoo naytto.js:n kaappauksen viideksi 1024 x 2048 -laataksi. python3 tools/laatat.py <siru.png> <img-kansio> [laatu]"""
import sys, os
from PIL import Image
src, out, q = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 80
im = Image.open(src).convert('RGB').resize((1024, 10240), Image.LANCZOS)
tot = 0
for i in range(5):
    f = f'{out}/siru-{i}.webp'; im.crop((0, i * 2048, 1024, (i + 1) * 2048)).save(f, quality=q, method=6)
    tot += os.path.getsize(f); print(f, os.path.getsize(f))
print('yhteensä', tot)
