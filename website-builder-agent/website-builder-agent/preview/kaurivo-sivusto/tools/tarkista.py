"""Julkaistavan kansion tarkistus, julkaise.sh ajaa. python3 tools/tarkista.py <dist> <ohjaukset.csv> <docs/kaurivo> <säilyvät kansiot...>
Virhe pysäyttää rakennuksen: seloste kesken, maininta esimerkeistä puuttuu tai toistuu, fontti puuttuu, sisäinen linkki tai viittaus poikki, säilytettävä kansio puuttuu tai sen tiedosto on muuttunut."""
import csv, functools, os, re, sys
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit

dist, ohjaukset, lahteet, vanhat = os.path.abspath(sys.argv[1]), sys.argv[2], sys.argv[3], sys.argv[4:]
SIVUT = ['index.html', 'palvelut.html', 'prosessi.html', 'hinnat.html', 'yhteys.html', 'tietosuoja.html', '404.html', 'demot/kuura.html', 'demot/siru.html', 'demot/sauma.html', 'sitemap.xml', 'robots.txt']
FONTIT = ['new-title-bold.woff2', 'satoshi-variable.woff2']
MAININTA, MERKINTA = 'Esimerkkiyritykset ovat kuvitteellisia ja kuvat havainnekuvia.', 'avainnekuva, kuvitteellinen yritys'  # maininta kerran kuvallisen sivun lopussa, merkintä vain alt-tekstissä
SALLITTU = {'demo-review/index.html': (b'action="https://formsubmit.co/hello.kaurivo@gmail.com"', b'action="https://formsubmit.co/hello@kaurivo.com"')}  # ainoa ero vanhoihin tiedostoihin
virheet = []
lue = functools.cache(lambda f: open(os.path.join(dist, f), encoding='utf-8', errors='replace').read())


class Sivu(HTMLParser):
    def __init__(self, teksti):
        super().__init__(); self.viitteet, self.tunnukset = [], set(); self.feed(teksti)

    def handle_starttag(self, tag, attrs):
        a = {k: v or '' for k, v in attrs}
        self.tunnukset |= {a.get('id'), a.get('name')}
        self.viitteet += [a[k] for k in ('href', 'src', 'data-src', 'poster', 'action') if a.get(k)]
        self.viitteet += [o.split()[0] for k in ('srcset', 'data-srcset') for o in a.get(k, '').split(',') if o.split()]
        if tag == 'meta' and a.get('property', a.get('name')) in ('og:image', 'og:url', 'twitter:image'): self.viitteet.append(a['content'])
        self.viitteet += css(a.get('style', ''))


css = lambda s: [u.strip('\'"') for u in re.findall(r'url\(\s*("[^"]*"|\'[^\']*\'|[^)]*?)\s*\)', s)]


def kohde(f, viite):
    """Tiedosto, johon viite osoittaa; '' jos ohjaus vie perille, None jos poikki, False jos ei sisäinen."""
    u = urlsplit(viite)
    if (u.scheme and u.scheme not in ('http', 'https')) or (u.netloc and u.netloc != 'kaurivo.com'): return False
    polku = unquote(u.path)
    if not polku and not u.netloc: return f
    osoite = os.path.normpath(os.path.join('/', os.path.dirname(f), polku or '/')) + ('/' if polku.endswith('/') else '')
    p = osoite.strip('/')
    for t in (p, os.path.join(p, 'index.html'), p + '.html'):  # kuten Render
        if os.path.isfile(os.path.join(dist, t)): return t
    for lahde, perilla in ohjaus.items():
        if lahde.endswith('*') and osoite.startswith(lahde[:-1]): return kohde(f, perilla[:-1] + osoite[len(lahde) - 1:])
    return '' if osoite in ohjaus else None


ohjaus = {r['Source']: r['Destination'] for r in csv.DictReader(open(ohjaukset, encoding='utf-8'))}
for f in ('render-harjoitus.yaml', 'render-julkaisu.yaml'):
    if dict(re.findall(r'source: (\S+)\n\s+destination: (\S+)', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', f), encoding='utf-8').read())) != ohjaus: virheet.append(f + ': ohjaukset eivät ole samat kuin taulukossa')
paluu = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'render-paluu.yaml'), encoding='utf-8').read()
for lahde, perilla in ohjaus.items():
    if os.path.isfile(f'{lahteet}{lahde}/index.html') and not lahde.endswith('/') and f'source: {lahde}\n        destination: {lahde}/index.html\n' not in paluu: virheet.append(f'render-paluu.yaml: {lahde} ei palaa vanhaan sivuun')
    if lahde.endswith('*'): continue
    if not os.path.isfile(dist + perilla): virheet.append(f'ohjaus {lahde} vie tyhjään: {perilla}')
    if kohde('index.html', lahde): virheet.append(f'ohjaus {lahde} ei toimi: osoitteessa on tiedosto')

for f in SIVUT:
    if not os.path.isfile(os.path.join(dist, f)): virheet.append(f'sivu puuttuu: {f}'); continue
    if f.endswith('.html'):
        s = lue(f); loppu = re.sub(r'<[^>]+>', '', s[s.rfind('<footer'):s.rfind('</footer>')]).strip()
        if s.count(MAININTA) != ('<img' in s) or loppu.endswith(MAININTA) != ('<img' in s): virheet.append(f'{f}: maininta esimerkeistä ei ole kerran sivun lopussa')
        if MERKINTA in re.sub(r'alt="[^"]*"', '', s): virheet.append(f'{f}: vanha havainnekuvamerkintä näkyvissä')
for k in vanhat:
    if not os.path.isdir(os.path.join(dist, k)): virheet.append(f'säilytettävä kansio puuttuu: {k}')
for k in ('admin', 'demo-review', 'feedback', 'thanks'):
    if not os.path.isfile(os.path.join(dist, k, 'index.html')): virheet.append(f'säilytettävä sivu puuttuu: {k}/index.html')
for k in ('demos', 'owner-previews', 'lab'):
    for d in sorted(os.listdir(os.path.join(dist, k))) if os.path.isdir(os.path.join(dist, k)) else []:
        if d != '_shared' and not os.path.isfile(os.path.join(dist, k, d, 'index.html')): virheet.append(f'säilytettävä sivu puuttuu: {k}/{d}/index.html')

def tiedostot(juuri):
    return {os.path.relpath(os.path.join(d, x), juuri): os.path.join(d, x) for k in vanhat for d, _, fs in os.walk(os.path.join(juuri, k)) for x in fs}


alku, nyt = tiedostot(lahteet), tiedostot(dist)
virheet += [f'vanhoissa kansioissa puuttuva tai ylimääräinen tiedosto: {f}' for f in alku.keys() ^ nyt.keys()]
for f in alku.keys() & nyt.keys():
    if open(alku[f], 'rb').read().replace(*SALLITTU.get(f, (b'\0\0', b'\0\0'))) != open(nyt[f], 'rb').read(): virheet.append(f'vanha tiedosto muuttunut: {f}')

fontit = sorted(set(FONTIT) | set(os.listdir(os.path.join(dist, 'fonts')) if os.path.isdir(os.path.join(dist, 'fonts')) else []))
for f in fontit:
    p = os.path.join(dist, 'fonts', f)
    if not os.path.isfile(p): virheet.append(f'fontti puuttuu: {f}')
    elif f.endswith(('.woff', '.woff2')) and open(p, 'rb').read(4) != (b'wOF2' if f.endswith('2') else b'wOFF'): virheet.append(f'fontti ei ole fonttitiedosto: {f}')

n = 0
for d, _, fs in os.walk(dist):
    for x in fs:
        f = os.path.relpath(os.path.join(d, x), dist); vanha = f.split('/')[0] in vanhat
        if x.endswith('.html'):
            s = Sivu(lue(f)); viitteet = s.viitteet + css(' '.join(re.findall(r'<style.*?</style>', lue(f), re.S)))
            if not vanha:
                viitteet += re.findall(r'"(\.?/vendor/[^"]+)"', lue(f))
                virheet += [f'{f}: teksti on kesken: {t}' for t in ('Luonnos', '[Omistaja') if t in lue(f)]
        elif x.endswith('.css'): viitteet = css(lue(f))
        elif x.endswith('.js') and not vanha: viitteet = re.findall(r'''(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]''', lue(f))
        elif f == 'sitemap.xml': viitteet = re.findall(r'<loc>([^<]+)</loc>', lue(f))
        else: continue
        for v in viitteet:
            t = kohde(f, v)
            if t is False: continue
            n += 1; ankkuri = urlsplit(v).fragment
            if t is None: virheet.append(f'{f}: linkki poikki: {v}')
            elif t.endswith('.html') and ankkuri and not vanha and ankkuri not in Sivu(lue(t)).tunnukset: virheet.append(f'{f}: kohtaa ei ole: {v}')

if virheet: sys.exit('JULKAISU PYSÄYTETTY, dist ei kelpaa:\n  ' + '\n  '.join(sorted(set(virheet))))
print(f'Tarkistettu: {n} sisäistä viittausta, {len(fontit)} fonttikansion tiedostoa, {len(ohjaus)} ohjausta, {len(nyt)} säilytettyä tiedostoa ({len(SALLITTU)} sallittu ero).')
