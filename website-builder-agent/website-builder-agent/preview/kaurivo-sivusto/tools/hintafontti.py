"""Hintojen fontti: Familjen Grotesk Bold (OFL 1.1), vain hinnoissa tarvittavat merkit → fonts/hinta-bold.woff.
Muodot luetaan selaimen PDF-tulosteesta (Type 3 -merkit ovat fontin omat käyrät), joten fonttityökaluja ei tarvitse asentaa.
  node tools/hintafontti.js /tmp/f.pdf && python3 tools/hintafontti.py /tmp/f.pdf"""
import re, struct, sys, zlib
d = open(sys.argv[1], 'rb').read(); EM = 1200; g = []
for m in re.finditer(rb'\d+ 0 obj\s*(.*?)endobj', d, re.S):
    s = re.search(rb'stream\r?\n(.*?)\r?\nendstream', m[1], re.S)
    if s: t = zlib.decompress(s[1]) if b'Flate' in m[1].split(b'stream')[0] else s[1]; g += [t.decode('latin1')] if re.match(rb'[\d.]+ 0 [-\d. ]*d[01]', t) else []
def muoto(t):
    w = round(float(t.split()[0])); aa, a, st = [], [], []; p = None
    for k in re.findall(r'-?[\d.]+|[a-z]+\d?', t):
        if re.match(r'-?[\d.]', k): st.append(float(k)); continue
        if k == 'm': a = [(st[0], -st[1], 1)]; p = (st[0], -st[1])
        elif k == 'l': p = (st[0], -st[1]); a.append((*p, 1))
        elif k == 'c': # selain on nostanut neliöllisen käyrän kuutiolliseksi: ohjauspiste saadaan takaisin tarkasti
            q = (st[4], -st[5]); a += [((3 * (st[0] + st[2]) - p[0] - q[0]) / 4, (-3 * (st[1] + st[3]) - p[1] - q[1]) / 4, 0), (*q, 1)]; p = q
        elif k == 're': x, y, W, h = st; aa.append([(round(X), round(-Y), 1) for X, Y in ((x, y), (x, y + h), (x + W, y + h), (x + W, y))][::1 if h < 0 else -1])
        elif k == 'h':
            a = [(round(x), round(y), o) for x, y, o in a]
            if a[0][:2] == a[-1][:2]: a.pop()
            aa.append(a)
        st = []
    return w, aa
g = [muoto(t) for t in g]; num = [x for x in g if x[0] == 680 and x[1]]; assert len(num) == 10
def yksi(ehto): r = [x for x in g if ehto(x)]; assert len(r) == 1, r; return r[0]
xs = lambda x: [q[0] for c in x[1] for q in c]
muut = {'k': yksi(lambda x: x[0] == 660), 'v': yksi(lambda x: x[0] == 620), '/': yksi(lambda x: x[0] == 420 and x[1]), '€': yksi(lambda x: x[0] == 790), '–': yksi(lambda x: x[0] == 720 and len(x[1]) == 1 and len(x[1][0]) == 4), '-': yksi(lambda x: x[0] == 360), ' ': (240, [])}
gl = [(600, [])]; cm = {}
for c, x in list(zip('0123456789', num)) + list(muut.items()): cm[ord(c)] = len(gl); gl.append(x)
cm[0x2012] = cm[ord('–')]; cm[0xa0] = cm[32]; cm[0x202f] = cm[32]; cm[0x2060] = 0
def glyf(x):
    if not x[1]: return b''
    p = [q for c in x[1] for q in c]; X = [q[0] for q in p]; Y = [q[1] for q in p]; o = struct.pack('>hhhhh', len(x[1]), min(X), min(Y), max(X), max(Y)); e = -1
    for c in x[1]: e += len(c); o += struct.pack('>H', e)
    o += b'\0\0' + bytes(q[2] for q in p)
    for V in (X, Y): o += b''.join(struct.pack('>h', a - b) for a, b in zip(V, [0] + V))
    return o + b'\0' * (-len(o) % 4)
G = [glyf(x) for x in gl]; loca = [0]
for x in G: loca.append(loca[-1] + len(x))
n = len(gl); allx = [xs(x) for x in gl if x[1]]; AS, DE = 1230, -270
merkit = sorted(cm); seg = [(c, c, (cm[c] - c) & 0xffff) for c in merkit if cm[c]] + [(0xffff, 0xffff, 1)]; sc = len(seg); r = 2 ** (len(bin(sc)) - 3)
cmap4 = struct.pack('>HHHH', sc * 2, r * 2, r.bit_length() - 1, sc * 2 - r * 2) + b''.join(struct.pack('>H', s[1]) for s in seg) + b'\0\0' + b''.join(struct.pack('>H', s[0]) for s in seg) + b''.join(struct.pack('>H', s[2]) for s in seg) + b'\0\0' * sc
cmap4 = struct.pack('>HHH', 4, len(cmap4) + 6, 0) + cmap4
nimet = {0: 'Copyright 2021 The Familjen Grotesk Project Authors (https://github.com/Familjen-Sthlm/Familjen-Grotesk)', 1: 'Kaurivo Hinta', 2: 'Bold', 3: 'KaurivoHinta-Bold', 4: 'Kaurivo Hinta Bold', 5: 'Version 1.0', 6: 'KaurivoHinta-Bold', 13: 'SIL Open Font License 1.1. Osajoukko fontista Familjen Grotesk.', 14: 'https://openfontlicense.org'}
rec, data = b'', b''
for i, s in nimet.items(): b = s.encode('utf-16-be'); rec += struct.pack('>HHHHHH', 3, 1, 0x409, i, len(b), len(data)); data += b
T = {b'OS/2': struct.pack('>HhHHHhhhhhhhhhhh10sIIII4sHHHhhhHHII', 3, 600, 700, 5, 0, 700, 700, 0, 140, 700, 700, 0, 480, 60, 300, 0, b'\0' * 10, 0x21, 0, 0, 0, b'KAUR', 0x20, 32, 0x20ac, AS, DE, 0, AS, -DE, 1, 0) + struct.pack('>hhHHH', 600, 780, 0, 32, 1),
     b'cmap': struct.pack('>HHHHI', 0, 1, 3, 1, 12) + cmap4, b'glyf': b''.join(G), b'loca': b''.join(struct.pack('>I', x) for x in loca),
     b'head': struct.pack('>IIIIHHqqhhhhHHhhh', 0x10000, 0x10000, 0, 0x5F0F3CF5, 3, EM, 0, 0, min(map(min, allx)), -200, max(map(max, allx)), 800, 1, 8, 2, 1, 0),
     b'hhea': struct.pack('>IhhhHhhhhhh8xhH', 0x10000, AS, DE, 0, max(x[0] for x in gl), 0, 0, 800, 1, 0, 0, 0, n), b'hmtx': b''.join(struct.pack('>Hh', x[0], min(xs(x)) if x[1] else 0) for x in gl),
     b'maxp': struct.pack('>IHHHHHHHHHHHHHH', 0x10000, n, max(sum(map(len, x[1])) for x in gl), max(len(x[1]) for x in gl), 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0), b'name': struct.pack('>HHH', 0, len(nimet), 6 + len(rec)) + rec + data, b'post': struct.pack('>IIhhIIIII', 0x30000, 0, -100, 60, 0, 0, 0, 0, 0)}
summa = lambda b: sum(struct.unpack('>%dI' % ((len(b) + 3) // 4), b + b'\0' * (-len(b) % 4))) & 0xffffffff
def sfnt(T):
    k = len(T); r = 2 ** (k.bit_length() - 1); h = struct.pack('>IHHHH', 0x10000, k, r * 16, r.bit_length() - 1, k * 16 - r * 16); off = 12 + 16 * k; b = b''
    for t in sorted(T): h += t + struct.pack('>III', summa(T[t]), off + len(b), len(T[t])); b += T[t] + b'\0' * (-len(T[t]) % 4)
    return h + b
T[b'head'] = T[b'head'][:8] + struct.pack('>I', (0xB1B0AFBA - summa(sfnt(T))) & 0xffffffff) + T[b'head'][12:]
off = 44 + 20 * len(T); h, b = b'', b''
for t in sorted(T):
    z = zlib.compress(T[t], 9); z = z if len(z) < len(T[t]) else T[t]; cs = summa(T[t] if t != b'head' else T[t][:8] + b'\0\0\0\0' + T[t][12:]); h += t + struct.pack('>IIII', off + len(b), len(z), len(T[t]), cs); b += z + b'\0' * (-len(z) % 4)
open('fonts/hinta-bold.woff', 'wb').write(struct.pack('>IIIHHIHHIIIII', 0x774F4646, 0x10000, off + len(b), len(T), 0, len(sfnt(T)), 1, 0, 0, 0, 0, 0, 0) + h + b); print('hinta-bold.woff', off + len(b), 'tavua', n, 'merkkiä')
