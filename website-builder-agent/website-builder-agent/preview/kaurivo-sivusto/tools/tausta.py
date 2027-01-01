"""Hieno rae liukuvärin päälle (site.css .seina). python3 tools/tausta.py"""
import os
import numpy as np
from PIL import Image
IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img'); rng = np.random.default_rng(7)
# Rae: 0–3 sävyä valoa pikseliin, kukin väri erikseen. Hajottaa liukumien sävyrajat, kun kuva venyy isolle ruudulle.
r = np.clip(np.round(rng.normal(size=(64, 64, 3)) + 1.5), 0, 3) @ [16, 4, 1]; im = Image.fromarray(r.astype('u1'), 'P'); im.putpalette([v * 85 for i in range(64) for v in (i >> 4, i >> 2 & 3, i & 3)]); im.save(f'{IMG}/rae.png', optimize=True, transparency=bytes([3] * 64))
