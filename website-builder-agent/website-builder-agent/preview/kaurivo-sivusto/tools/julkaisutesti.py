"""Julkaistun sivuston tarkistuslista: vertaa osoitetta paikalliseen dist/-kansioon ja ohjaustaulukkoon. Vain hakuja, lomakkeita ei lähetetä.
Rakenna ensin sama versio: RENDER=true KAURIVO_OSOITE=... bash julkaise.sh
python3 tools/julkaisutesti.py https://kaurivo.com             oikea sivusto: noindex ei saa olla päällä
python3 tools/julkaisutesti.py https://….onrender.com harjoitus   harjoitus: noindex pitää olla kaikkialla
Renderin verkko pakkaa osan kuvista uudelleen (otsake cf-polished): niiden sisältöä ei verrata."""
import csv, os, re, sys
from concurrent.futures import ThreadPoolExecutor
from urllib import error, parse, request

S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); DIST = os.path.join(S, 'dist')
JUURI, NOINDEX = sys.argv[1].rstrip('/'), 'noindex' if sys.argv[2:] == ['harjoitus'] else None
TYYPIT = {'html': 'text/html', 'css': 'text/css', 'js': 'javascript', 'svg': 'image/svg+xml', 'webp': 'image/webp', 'jpg': 'image/jpeg', 'png': 'image/png', 'woff2': 'font/woff2', 'xml': 'xml', 'txt': 'text/plain'}
virheet = []


class EiSeuraa(request.HTTPRedirectHandler):
    def redirect_request(self, *a): return None


avaaja = request.build_opener(EiSeuraa)


def hae(polku, pakkaus='identity', juuri=JUURI):
    for yritys in range(3):
        try:
            with avaaja.open(request.Request(juuri + parse.quote(polku), headers={'Accept-Encoding': pakkaus}), timeout=30) as r: return r.status, r.headers, r.read()
        except error.HTTPError as e: return e.code, e.headers, e.read()
        except OSError as e: syy = e
    return 0, {}, str(syy).encode()


def aja(nimi, tapaukset, tarkista):
    """tarkista(tapaus) palauttaa vian tai tyhjän."""
    with ThreadPoolExecutor(8) as t: viat = [v for v in t.map(tarkista, tapaukset) if v]
    print('FAIL' if viat else 'PASS', nimi, f'({len(tapaukset)})', *(['\n   ' + '\n   '.join(viat[:12])] if viat else [])); virheet.extend(viat)


lue = lambda f: open(os.path.join(DIST, f), 'rb').read()
tiedostot = sorted(os.path.relpath(os.path.join(d, x), DIST) for d, _, fs in os.walk(DIST) for x in fs)
osoitteet = [('/' + f, f) for f in tiedostot] + [('/' + f[:-10], f) for f in tiedostot if f.endswith('index.html')]
SIVUT = [f for f in tiedostot if '/' not in f and f.endswith('.html') and f not in ('index.html', '404.html')]


def sama(t):
    polku, f = t; koodi, h, d = hae(polku); paate = f.rsplit('.', 1)[-1]
    if koodi != 200: return f'{polku}: {koodi}' + (' (ei vielä levinnyt Renderin verkkoon: aja uudelleen 5 minuutin päästä)' if h.get('X-Render-Routing') == 'static-no-asset' else '')
    if h.get('X-Robots-Tag') != NOINDEX: return f'{polku}: X-Robots-Tag on {h.get("X-Robots-Tag")}'
    if TYYPIT.get(paate, '') not in h.get('Content-Type', ''): return f'{polku}: tyyppi {h.get("Content-Type")}'
    if d != lue(f) and not h.get('cf-polished'): return f'{polku}: sisältö eroaa' if f != 'tietosuoja.html' or b'Luonnos' in d else print('KATSO ITSE', polku, 'eroaa: postiosoite?')


def ohjaus(t):
    lahde, perilla = t; koodi, h, _ = hae(lahde); minne = (h.get('Location') or '').removeprefix(JUURI)
    if (koodi, minne) != (301, perilla): return f'{lahde}: {koodi} {minne or "ei ohjausta"}, piti olla 301 {perilla}'
    if (k := hae(perilla)[0]) != 200: return f'{lahde} -> {perilla}: {k}'


def puuttuu(polku):
    koodi, _, d = hae(polku)
    if koodi == 200: return f'{polku}: 200 (edellisen version jäänne: Render → Manual Deploy → Clear build cache & deploy)'
    return f'{polku}: {koodi}{"" if d == lue("404.html") else ", ei oma 404-sivu"}' if koodi != 404 or d != lue('404.html') else None


def pakattu(f):
    p = hae('/' + f, 'br, gzip')[1].get('Content-Encoding')
    return None if p in ('br', 'gzip') else f'/{f}: pakkaamatta ({p})'


taulukko = [(r['Source'], r['Destination']) for r in csv.DictReader(open(os.path.join(S, 'ohjaukset.csv'), encoding='utf-8'))]
tahti = [(s[:-1], d[:-1]) for s, d in taulukko if s.endswith('*')]
vanhat = sorted({u for f in tiedostot if f.endswith('.html') for s, _ in tahti for u in re.findall(r'(?:href|src)="(' + s + r'[^"#?]+)"', lue(f).decode('utf-8', 'replace'))})
aja('tiedostot 200, sama sisältö, tyyppi ja ' + (NOINDEX or 'ei noindexiä'), osoitteet, sama)
aja('sivut ilman .html-päätettä', [(f'/{f[:-5]}{k}', f) for f in SIVUT for k in ('', '/')], sama)
aja('ohjaukset 301 ja perillä 200', [t for t in taulukko if not t[0].endswith('*')] + [(u, d + u[len(s):]) for u in vanhat for s, d in tahti if u.startswith(s)], ohjaus)
aja('puuttuvat osoitteet: 404 ja oma sivu', ['/ei-ole', '/ei/ole/', '/ei-ole.html', '/README.md', '/qa_offline.py', '/backend/schema.sql', '/demos/'], puuttuu)
aja('tekstitiedostot pakattuina', [f for f in tiedostot if f.endswith(('.html', '.css', '.js', '.svg')) and os.path.getsize(os.path.join(DIST, f)) > 1500], pakattu)
aja('http ohjaa https-osoitteeseen', ['/', '/hinnat.html'], lambda p: None if (r := hae(p, juuri=JUURI.replace('https:', 'http:', 1)))[0] in (301, 302, 307, 308) and r[1].get('Location') == JUURI + p else f'{p}: {r[0]} {r[1].get("Location")}')
sys.exit(f'{len(virheet)} vikaa' if virheet else None)
