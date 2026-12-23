# Elokuvakokeilu (kopio Viisto viilto -sivustosta, vain etusivun hero vaihdettu). Aja: python3 gen.py (kansiossa preview/kaurivo-viilto-elokuva)
# Tekstit ja faktat K14:stä (preview/kaurivo-claude). Ei keksittyjä lukuja, referenssejä eikä ihmisiä.
import json, html, re

NAV = [('palvelut.html', 'Palvelut'), ('prosessi.html', 'Työprosessi'), ('hinnat.html', 'Hinnat'), ('yhteys.html', 'Yhteys')]
SANA = open('parts/sanamerkki.svg').read()
K = '<svg viewBox="28 22 428 300" aria-hidden="true" focusable="false"><path d="M106 27H211V107L106 216Z"/><path class="br" d="M30 314L324 24L454 25Z"/><path d="M208 222L293 170L452 319H296Z"/></svg>'
LABEL = '<figcaption class="mark" data-allow-small>Havainnekuva, kuvitteellinen yritys</figcaption>'
DEMO = 'demot/'


def nav(cur):
    a = ''.join(f'<a href="{h}"{" aria-current=\"page\"" if h == cur else ""}>{t}</a>' for h, t in NAV)
    # Yhteyssivulla lomake on jo ensimmäisessä näkymässä: toinen kehotus samaan paikkaan olisi turha.
    return a + ('' if cur == 'yhteys.html' else '<a class="btn" href="yhteys.html">Pyydä demo</a>')


def faq(qs, need='Kävijä kysyy nämä ennen kuin pyytää demoa; vastaus sivulla säästää yhteydenoton.'):
    items = ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in qs)
    ld = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in qs]}
    return f'''<section class="sec faq-sec" id="ukk" data-section="S11" data-need="{html.escape(need)}" aria-labelledby="h-ukk">
  <h2 class="t3 rise" data-depicts="teksti: osion teksti tulee esiin kerran" id="h-ukk">Usein kysyttyä.</h2>
  <div class="faq">{items}</div>
</section>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>'''


def corner_pad(src):
    """Jos vino kulmaleikkaus (vasen ylä / oikea ala) osuisi kuvan sisältöön, palauta reunan väri reunukseksi."""
    from PIL import Image, ImageStat
    im = Image.open('img/' + src).convert('RGB'); w, h = im.size; cw, chh = int(w * .1), int(w * .1 * 52 / 64)
    g = im.convert('L')
    busy = max(ImageStat.Stat(g.crop(b)).stddev[0] for b in [(0, 0, cw, chh), (w - cw, h - chh, w, h)])
    if busy < 15:
        return ''
    edge = [im.getpixel((x, y)) for x in range(0, w, 8) for y in (1, h - 2)] + [im.getpixel((x, y)) for y in range(0, h, 8) for x in (1, w - 2)]
    med = [sorted(c[i] for c in edge)[len(edge) // 2] for i in range(3)]
    return ' style="--pad-bg:#%02x%02x%02x"' % tuple(med)


# 2m: demokuvat näyttökoon mukaan. Kaappaukset (CSS-leveys): m 390, s 580, d 800; demon pienin teksti 18 px.
# Paikka 'leveä' ≈ 48 vw ja 'kapea' ≈ 35 vw (≥ 900 px), alle 900 px kuva on koko palstan levyinen.
# Lähde valitaan niin, että näyttö/kaappaus ≈ 0,85–1,3, jolloin teksti näkyy ≥ 14 px:n kokoisena.
CAPS = {'ahven-alku': {'m': (780, 1096), 's': (1160, 1196), 'd': (1600, 1380)},
        'ahven-jalki': {'m': (780, 794), 's': (1160, 1038), 'd': (1400, 1186)},  # d 700: 800:lla asettelu on kollaasi
        'kuura-ruoka': {'m': (780, 1060), 's': (1160, 1062), 'd': (1600, 848)}}
SLOTS = {'leveä': [(767, 'm'), (899, 'd'), (1049, 'm'), (1429, 's'), (None, 'd')],
         'kapea': [(767, 'm'), (899, 'd'), (1439, 'm'), (None, 's')]}


def shot(src, w, h, alt, cls='', slot=None):
    # siru-vanha: kulma osuu vain harmaaseen reunaan ja kehyksen viivaan, ei tekstiin
    # valokuvassa ei ole tekstiä, jota kulma leikkaisi
    if slot:
        base = src; caps = CAPS[src]
        pick = [(mx, k if k in caps else 's') for mx, k in SLOTS[slot]]
        srcs = ''.join(f'<source media="(max-width: {mx}px)" srcset="img/{src}-{k}.webp" width="{caps[k][0]}" height="{caps[k][1]}">' for mx, k in pick[:-1])
        k = pick[-1][1]; src, (w, h) = f'{src}-{k}.webp', caps[k]
    pad = '' if src.startswith(('siru-vanha', 'kuura-ikkunapoyta')) else corner_pad(src)
    img = f'<img src="img/{src}" width="{w}" height="{h}" alt="{html.escape(alt)}" loading="lazy" decoding="async">'
    if slot:
        img = f'<picture>{srcs}{img}</picture>'
        cls = f'{cls} cap-{base}-{slot}'.strip()
    return f'<figure class="shot {cls}{" pad" if pad else ""}"{pad} data-depicts="kuva: {html.escape(alt)}">{img}{LABEL}</figure>'


def cap_css():
    # Leveys pysyy 100 % (ei siirtymää ennen latausta); max-width = 70svh × kulloisenkin lähteen leveys/korkeus.
    out = []
    for base, caps in CAPS.items():
        for slot, rules in SLOTS.items():
            lo = 0
            for mx, k in rules:
                k = k if k in caps else 's'; r = round(caps[k][0] / caps[k][1], 4)
                q = ' and '.join(x for x in (f'(min-width: {lo}px)' if lo else '', f'(max-width: {mx}px)' if mx else '') if x)
                rule = f'.cap-{base}-{slot}{{--r:{r}}}'
                out.append(f'@media {q}{{{rule}}}' if q else rule)
                lo = (mx or 0) + 1
    return '<style>' + ''.join(out) + '</style>'


def page(fn, title, desc, main, cur=None, extra_head='', early_head='', scripts='<script src="site.js" defer></script>', landed=True, bone=False):
    out = f'''<!doctype html>
<html lang="fi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">{early_head}
<link rel="preload" href="fonts/new-title-bold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css">
<script>document.documentElement.classList.add('js')</script>{cap_css()}{extra_head}
</head>
<body>
<a class="skip" href="#sisalto">Siirry sisältöön</a>
<header role="banner" class="bar{' landed' if landed else ''}{' on-bone' if bone else ''}" id="bar">
  <a class="logo" data-logo href="index.html" aria-label="Kaurivo, etusivu">{K}{SANA}</a>
  <nav class="nav" aria-label="Päävalikko">{nav(cur)}</nav>
  <button class="burger" type="button" aria-expanded="false" aria-controls="valikko"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><line x1="3" y1="8" x2="21" y2="8"/><line x1="3" y1="16" x2="21" y2="16"/></svg>Valikko</button>
  <a class="burger nojs-menu" href="#alavalikko"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><line x1="3" y1="8" x2="21" y2="8"/><line x1="3" y1="16" x2="21" y2="16"/></svg>Valikko</a>
</header>
<nav class="sheet" id="valikko" aria-label="Valikko" hidden>{nav(cur)}</nav>
<main id="sisalto">
{main}
</main>
<footer class="foot">
  <nav aria-label="Alatunniste" id="alavalikko"><a href="index.html">Etusivu</a>{''.join(f'<a href="{h}">{t}</a>' for h, t in NAV)}<a href="tietosuoja.html">Tietosuoja</a></nav>
  <p>Kaurivo on suomalainen itsenäinen verkkosivustudio. Sivujen esimerkkiyritykset ovat kuvitteellisia, ja niiden kuvat ovat havainnekuvia.</p>
</footer>
{scripts}
</body>
</html>
'''
    # Lopetus: koboltti viilto osion vasemmasta alakulmasta Pyydä demo -painikkeeseen (site.js laskee pisteet, piirtyy kerran).
    out = re.sub(r'(<section class="sec end"[^>]*>)', r'\1\n  <svg class="cut endcut" aria-hidden="true" focusable="false"><line pathLength="1"/></svg>', out)
    # Vaiheiden numerot 1–4: nouseva viiva luetaan muuten ylhäältä alas väärin päin.
    for i, k in enumerate(['kartoitus', 'demo', 'toteutus', 'julkaisu'], 1):
        out = re.sub(rf'(<li><a href="(?:prosessi\.html)?#{k}">)', rf'\1<span class="n" aria-hidden="true">{i}</span>', out)
    open(fn, 'w').write(out)


def phero(kind, tone, inner, attrs=''):
    # Jokaisella alasivulla oma ensimmäinen näkymä sivun omasta tehtävästä (riippumaton arvio 2j: viisi samaa diagonaaliheroa).
    return f'''<section class="phero {tone} {kind}" id="alku" data-hero="{kind}" aria-labelledby="h-alku"{attrs}>
{inner}
</section>'''


# ---------------- etusivu ----------------
INDEX_HERO = open('parts/index-hero.html').read()
page('index.html', 'Kaurivo – näe uusi sivusi ennen kuin päätät',
     'Kaurivo tekee yrityksellesi ilmaisen demon omista palveluistasi, väreistäsi ja kuvistasi. Näet uuden sivun ennen kuin päätät.',
     INDEX_HERO + f'''
<section class="sec split" id="mita" aria-labelledby="h-mita">
  <div class="txt">
    <h2 class="t2 rise" data-depicts="teksti: osion teksti tulee esiin kerran" id="h-mita">Sivulle tulee se, mitä asiakkaasi tekevät.</h2>
    <p class="lead rise" data-depicts="teksti: osion teksti tulee esiin kerran" style="--i:1">Jokaiseen demoon tulee yksi asiakkaidesi oma toiminto, jota voit kokeilla.</p>
    <ul class="can rise-list" data-depicts="teksti: osion teksti tulee esiin kerran">
      <li><a href="{DEMO}kuura.html#varaus">Pöytävaraus</a></li><li><a href="{DEMO}siru.html#ajanvaraus">Ajanvaraus</a></li><li><a href="{DEMO}ahven.html#tarjous">Tarjouspyyntö</a></li><li><a href="{DEMO}ahven.html">Ennen ja jälkeen</a></li><li><a href="palvelut.html#laajempi">Laajempi sivusto</a></li><li><a href="palvelut.html#uudistus">Vanhan sivun uudistus</a></li><li><a href="palvelut.html#yllapito">Ylläpito</a></li>
    </ul>
  </div>
  {shot('ahven-jalki', 0, 0, 'Ennen ja jälkeen -toiminto kuvitteellisen remonttiyrityksen demossa: kylpyhuoneen työ vaihe vaiheelta', slot='leveä')}
</section>
<div class="loppu">
<section class="sec steps-sec" id="ensin" aria-labelledby="h-ensin">
  <h2 class="t2 rise" data-depicts="teksti: osion teksti tulee esiin kerran" id="h-ensin">Demo ensin. Tarjous vasta sen jälkeen.</h2>
  <p class="lead rise" data-depicts="teksti: osion teksti tulee esiin kerran" style="--i:1">Demo on maksuton eikä sido sinua mihinkään. Kiinteän tarjouksen saat, kun olet nähnyt demon.</p>
  <div class="stepline mini" data-stepline data-depicts="teksti: työn vaiheiden nimet kartoituksesta julkaisuun" aria-label="Työn vaiheet">
    <svg class="cut" aria-hidden="true" focusable="false"><line pathLength="1"/></svg>
    <ol><li><a href="prosessi.html#kartoitus">Kartoitus</a></li><li><a href="prosessi.html#demo">Demo</a></li><li><a href="prosessi.html#toteutus">Tarjous</a></li><li><a href="prosessi.html#julkaisu">Julkaisu</a></li></ol>
  </div>
  <p class="rise" data-depicts="teksti: osion teksti tulee esiin kerran"><a class="go" href="prosessi.html">Näin työ etenee</a></p>
</section>
<section class="sec end" id="aloita" aria-labelledby="h-aloita">
  <h2 class="t2 rise" data-depicts="teksti: osion teksti tulee esiin kerran" id="h-aloita">Pyydä oma demo.</h2>
  <p class="lead rise" data-depicts="teksti: osion teksti tulee esiin kerran" style="--i:1">Kolme tärkeintä palveluasi riittää alkuun.</p>
  <p class="rise" data-depicts="teksti: osion teksti tulee esiin kerran" style="--i:2"><a class="btn" href="yhteys.html">Pyydä demo</a></p>
</section>
</div>''',
     early_head='''
<script>
// Elokuva: liike (ensikuva A) vai juliste C päätetään kerran ennen kuin kuvaa haetaan; esilataus vain valitulle kuvalle. Heikko laite ei hae kuvaa A.
// Ydinmäärä ratkaisee vain, kun selain kertoo myös muistin: Safari ilmoittaa iPhonessa aina 2 ydintä, vaikka laite on nopea.
(() => { const d = document.documentElement, n = navigator, c = n.connection || {};
  const s = matchMedia('(prefers-reduced-motion: reduce)').matches || (n.deviceMemory && n.deviceMemory <= 4) || (n.deviceMemory && n.hardwareConcurrency <= 4) || c.saveData || !('IntersectionObserver' in window);
  if (s) d.classList.add('static');
  // ladattu: leipätekstin fontti ja pysäytyskuvaversion seuraava kuva haetaan vasta ensinäkymän jälkeen; samalla käynnillä ne ovat jo välimuistissa.
  const go = () => d.classList.add('ladattu');
  try { if (sessionStorage.ladattu) go(); } catch {}
  addEventListener('load', () => { go(); try { sessionStorage.ladattu = 1; } catch {} });
  const l = document.createElement('link'); l.rel = 'preload'; l.as = 'image'; l.fetchPriority = 'high'; l.type = 'image/avif'; // ilman AVIF-tukea selain ohittaa esilatauksen ja hakee WebP:n heron picture-elementistä
  l.imageSizes = s ? '(max-aspect-ratio: 11/10) 100vw, 64vw' : '(max-aspect-ratio: 11/10) 124vw, 64vw';
  l.imageSrcset = [800, 1248].map(w => `img/elokuva/${s ? 'juliste-siru' : 'a'}-${w}.avif ${w}w`).join();
  document.head.append(l); })();
</script>''',
     extra_head='\n<style>.js:not(.ladattu){--body:system-ui,sans-serif}.js.static:not(.ladattu) .shot img{display:none}.js.static:not(.ladattu) .shot picture{display:block;aspect-ratio:var(--r);max-width:calc(70svh * var(--r))}</style>\n<meta name="claude:search" content="Kaurivon oma sivusto, elokuvakokeilu: vierittäessä suljettu lasilevy avautuu kerroksiksi ja kokoutuu kuvitteellisen kampaamon uudeksi sivuksi. Alasivuilla palvelut, työprosessi, hinnat ja yhteydenotto.">',
     scripts='<script src="site.js" defer></script>\n<script src="elokuva.js" defer></script>')

# ---------------- palvelut ----------------
page('palvelut.html', 'Palvelut – Kaurivo', 'Kaurivo suunnittelee, kirjoittaa ja rakentaa pienen yrityksen sivut sen omista palveluista: yrityssivu, laajempi sivusto, uudistus ja ylläpito.',
     phero('hakemisto', 'night', '''  <div class="ph-t">
    <h1 class="t1" id="h-alku">Sivu, joka kertoo, mitä teet.</h1>
    <p class="lead">Suunnittelemme, kirjoitamme ja rakennamme pienen yrityksen sivut sen omista palveluista.</p>
  </div>
  <ul class="svc" aria-label="Palvelut tällä sivulla">
    <li><a href="#yrityssivu">Yrityssivu</a></li><li><a href="#laajempi">Laajempi sivusto</a></li><li><a href="#uudistus">Vanhan sivun uudistus</a></li><li><a href="#yllapito">Ylläpito</a></li>
  </ul>''') + f'''
<section class="sec cmp-sec" id="vertailu" aria-labelledby="h-vertailu">
  <h2 class="t2 rise" data-depicts="teksti: osion teksti tulee esiin kerran" id="h-vertailu">Mikä näistä sopii sinulle?</h2>
  {shot('ahven-alku', 0, 0, 'Yrityssivun etusivu kuvitteellisen remonttiyrityksen demossa: kylpyhuone ennen ja jälkeen, nimi ja Pyydä tarjous -painike', slot='leveä')}
  <ul class="cmp rise-list" data-depicts="teksti: osion teksti tulee esiin kerran">
    <li id="yrityssivu"><h3 class="nm">Yrityssivu</h3><p>Etusivu, palvelut ja yhteystiedot.</p></li>
    <li id="laajempi"><h3 class="nm">Laajempi sivusto</h3><p>4–8 sivua, työnäytteet ja tarjouspyyntö tai ajanvaraus.</p></li>
    <li id="uudistus"><h3 class="nm">Vanhan sivun uudistus</h3><p>Nimi ja värit säilyvät, muu uudistuu.</p></li>
    <li id="yllapito"><h3 class="nm">Ylläpito</h3><p>Muutokset, kun palvelut, hinnat tai aukioloajat muuttuvat.</p></li>
  </ul>
</section>
<section class="sec mid" id="toiminnot" aria-labelledby="h-toiminnot">
  <h2 class="t2 rise" data-depicts="teksti: osion teksti tulee esiin kerran" id="h-toiminnot">Jokaiseen demoon yksi oma toiminto.</h2>
  <p class="lead rise" data-depicts="teksti: osion teksti tulee esiin kerran" style="--i:1">Ravintolalle pöytävaraus, kampaamolle ajanvaraus, remonttiyritykselle tarjouspyyntö ja ennen ja jälkeen <span style="white-space:nowrap">-vertailu</span>.</p>
  <p class="acts rise" data-depicts="teksti: osion teksti tulee esiin kerran" style="--i:2"><a class="go" href="{DEMO}kuura.html#varaus">Kokeile pöytävarausta</a> <a class="btn" href="yhteys.html">Pyydä demo</a></p>
</section>
''' + faq([
    ('Mikä ero on yrityssivulla ja laajemmalla sivustolla?', 'Yrityssivussa on etusivu, palvelut ja yhteystiedot. Laajemmassa sivustossa on neljästä kahdeksaan sivua, työnäytteet ja esimerkiksi tarjouspyyntö tai ajanvaraus.'),
    ('Säilyvätkö nimi ja värit, jos uudistatte vanhan sivun?', 'Säilyvät. Uudistuksessa nimi ja värit pysyvät, ja kaikki muu tehdään uudelleen.'),
    ('Mitä ylläpito tarkoittaa?', 'Muutamme sivua, kun palvelusi, hintasi tai aukioloaikasi muuttuvat.'),
], need='Palveluvalinta herättää kysymyksiä sivujen määrästä, uudistuksesta ja ylläpidosta ennen demopyyntöä.'), cur='palvelut.html')

# ---------------- työprosessi ----------------
page('prosessi.html', 'Työprosessi – Kaurivo', 'Demo ensin, päätös sitten. Kartoitus, maksuton demo, kirjallinen kiinteä tarjous ja julkaisu omissa nimissäsi olevaan verkkotunnukseen.',
     phero('aikajana', 'bone', '''  <div class="ph-t">
    <h1 class="t1" id="h-alku">Demo ensin. Päätös sitten.</h1>
    <p class="lead">Demo on ilmainen, ja kirjallinen tarjous tulee vasta sen jälkeen.</p>
  </div>
  <div class="tl" data-stepline data-xp-line data-depicts="eteneminen: työn vaiheet kartoituksesta julkaisuun" aria-label="Työn vaiheet">
    <svg class="cut" aria-hidden="true" focusable="false"><line class="xp-fill" pathLength="1"/></svg>
    <ol><li data-xp-step><a href="#kartoitus">Kartoitus</a></li><li data-xp-step><a href="#demo">Demo</a></li><li data-xp-step><a href="#toteutus">Tarjous</a></li><li data-xp-step><a href="#julkaisu">Julkaisu</a></li></ol>
  </div>''') + f'''
<section class="sec walk" id="vaiheet" aria-labelledby="h-vaiheet">
  <h2 class="t2 rise" data-depicts="teksti: osion teksti tulee esiin kerran" id="h-vaiheet">Vanhasta sivusta uuteen.</h2>
  <div class="walk-in">
    <ol class="steps">
      <li id="kartoitus" class="rise" data-depicts="teksti: osion teksti tulee esiin kerran"><h3 class="nm">Kartoitus</h3><p>Luemme nykyisen sivusi ja selvitämme, mitä asiakkaasi etsivät.</p></li>
      <li id="demo" class="rise" data-depicts="teksti: osion teksti tulee esiin kerran"><h3 class="nm">Demo</h3><p>Teemme etusivustasi maksuttoman demon omista palveluistasi.</p></li>
      <li id="toteutus" class="rise" data-depicts="teksti: osion teksti tulee esiin kerran"><h3 class="nm">Tarjous</h3><p>Jos demo miellyttää, saat kiinteän kirjallisen tarjouksen.</p></li>
      <li id="julkaisu" class="rise" data-depicts="teksti: osion teksti tulee esiin kerran"><h3 class="nm">Julkaisu</h3><p>Sivusto julkaistaan verkkotunnukseen, joka on omissa nimissäsi.</p></li>
    </ol>
    <div class="walk-stage">
      <figure class="join" data-depicts="muutos: vanha sivu ja siitä tehty demo viillon kahta puolta" aria-label="Havainnekuva: kuvitteellisen kampaamon vanha sivu ja siitä tehty demo viillon kahta puolta">
        <img class="old" src="img/siru-vanha-j.webp" srcset="img/siru-vanha-j-m.webp 1100w, img/siru-vanha-j.webp 2200w" sizes="(max-width: 899px) 90vw, 56vw" width="2200" height="1424" alt="Vanha sivu: sininen yläpalkki, linkkilista ja pieni teksti" loading="lazy">
        <img class="new" src="img/siru-uusi-j.webp" srcset="img/siru-uusi-j-m.webp 1100w, img/siru-uusi-j.webp 2200w" sizes="(max-width: 899px) 90vw, 56vw" width="2200" height="1424" alt="Siitä tehty demo: nimi ja kuva salongista" loading="lazy">
        <svg class="cut" aria-hidden="true" focusable="false" viewBox="0 0 100 64.7" preserveAspectRatio="none"><line x1="10.05" y1="64.7" x2="89.95" y2="0" vector-effect="non-scaling-stroke"/></svg>
        {LABEL}
      </figure>
    </div>
  </div>
</section>
<section class="sec need" id="tarvitsemme" aria-labelledby="h-tarvitsemme">
  <h2 class="t2 rise" data-depicts="teksti: osion teksti tulee esiin kerran" id="h-tarvitsemme">Mitä tarvitsemme sinulta.</h2>
  <dl class="need-l rise-list" data-depicts="teksti: osion teksti tulee esiin kerran">
    <div><dt>Kuvat</dt><dd>Yrityksestä, töistä ja tiloista.</dd></div>
    <div><dt>Tekstit</dt><dd>Palvelusi omin sanoin. Muistiinpanot riittävät alkuun.</dd></div>
    <div><dt>Yhteystiedot</dt><dd>Sähköposti, puhelin ja osoite.</dd></div>
    <div><dt>Verkkotunnus</dt><dd>Omissa nimissäsi. Kulut näet <a href="hinnat.html#ehdot">hintasivulta</a>.</dd></div>
  </dl>
</section>
''' + faq([
    ('Maksaako demo jotain?', 'Ei. Demo on maksuton eikä sido sinua mihinkään.'),
    ('Milloin saan tarjouksen?', 'Kun olet nähnyt demon. Saat kirjallisen kiinteän tarjouksen, ja loput sivut tehdään vasta hyväksytyn tarjouksen jälkeen.'),
    ('Kenen nimissä verkkotunnus on?', 'Sinun. Sivusto julkaistaan verkkotunnukseen, joka on omissa nimissäsi.'),
], need='Prosessista kysytään hintaa, tarjouksen ajankohtaa ja verkkotunnuksen omistusta ennen kuin demo pyydetään.') + '''
<section class="sec close-row" id="sitoumus" aria-labelledby="h-sitoumus">
  <h2 class="t2 rise" data-depicts="teksti: osion teksti tulee esiin kerran" id="h-sitoumus">Demo ei sido sinua mihinkään.</h2>
  <p class="rise" data-depicts="teksti: osion teksti tulee esiin kerran"><a class="btn" href="yhteys.html">Pyydä demo</a></p>
</section>
''', cur='prosessi.html', bone=True)

# ---------------- hinnat ----------------
page('hinnat.html', 'Hinnat – Kaurivo', 'Yrityssivu alkaen 990 € ja laajempi sivusto 1 900–3 500 €. Hintoihin ei lisätä arvonlisäveroa. Kiinteä kirjallinen tarjous demon jälkeen.',
     phero('hintapari', 'night', '''  <div class="pp">
    <div>
      <h1 class="t1" id="h-alku"><span role="img" aria-label="Hinnat: 990 €"><span class="num" data-depicts="teksti: hinta laskee kerran lopulliseen lukuun" data-count="990">990</span> €</span></h1>
      <p class="lead">Yrityssivu alkaen. Etusivu, palvelut ja yhteystiedot.</p>
    </div>
    <div id="laajempi" data-depicts="teksti: laajemman sivuston hinta">
      <p class="t1"><span role="img" aria-label="1 900–3 500 €"><span class="num" data-depicts="teksti: hinta laskee kerran lopulliseen lukuun" data-count="1900">1 900</span>–<span class="num" data-depicts="teksti: hinta laskee kerran lopulliseen lukuun" data-count="3500">3 500</span> €</span></p>
      <p class="lead">Laajempi sivusto. 4–8 sivua, työnäytteet, tarjouspyyntö tai ajanvaraus ja oma päivitys.</p>
    </div>
  </div>''') + f'''
<section class="sec split" id="yksilollinen" aria-labelledby="h-yksilollinen">
  <div class="txt"><h2 class="t2 rise" data-depicts="teksti: osion teksti tulee esiin kerran" id="h-yksilollinen">Lisätoiminnot sovitaan etukäteen.</h2>
  <p class="lead rise" data-depicts="teksti: osion teksti tulee esiin kerran" style="--i:1">Verkkokauppa, integraatiot ja animaatio hinnoitellaan kirjallisesti ennen työn alkua.</p></div>
  {shot('kuura-ikkunapoyta.webp', 1493, 640, 'Katettu pöytä kahdelle kuvitteellisessa ravintolassa')}
</section>
<section class="sec need" id="ehdot" aria-labelledby="h-ehdot">
  <h2 class="t2 rise" data-depicts="teksti: osion teksti tulee esiin kerran" id="h-ehdot">Hinnan ehdot.</h2>
  <dl class="need-l rise-list" data-depicts="teksti: osion teksti tulee esiin kerran">
    <div><dt>Arvonlisävero</dt><dd>Hintoihin ei lisätä arvonlisäveroa.</dd></div>
    <div><dt>Demon jälkeen</dt><dd>Kiinteä kirjallinen tarjous, kun olet nähnyt demon.</dd></div>
    <div><dt><span role="img" aria-label="10–30 €/v"><span class="num" data-depicts="teksti: hinta laskee kerran lopulliseen lukuun" data-count="10">10</span>–<span class="num" data-depicts="teksti: hinta laskee kerran lopulliseen lukuun" data-count="30">30</span> €/v</span></dt><dd>Verkkotunnus omissa nimissäsi.</dd></div>
    <div><dt><span role="img" aria-label="5–20 €/kk"><span class="num" data-depicts="teksti: hinta laskee kerran lopulliseen lukuun" data-count="5">5</span>–<span class="num" data-depicts="teksti: hinta laskee kerran lopulliseen lukuun" data-count="20">20</span> €/kk</span></dt><dd>Palvelintila omissa nimissäsi.</dd></div>
  </dl>
</section>
<section class="sec end" id="aloita" aria-labelledby="h-aloita">
  <h2 class="t2 rise" data-depicts="teksti: osion teksti tulee esiin kerran" id="h-aloita">Lopullinen hinta selviää demon jälkeen.</h2>
  <p class="rise" data-depicts="teksti: osion teksti tulee esiin kerran" style="--i:1"><a class="btn" href="yhteys.html">Pyydä demo</a></p>
</section>
''' + faq([
    ('Miksi sivuillanne ei ole asiakasreferenssejä?', 'Esimerkit ovat demoja kuvitteellisille yrityksille. Emme väitä asiakkaita tai tuloksia, joita emme voi todentaa.'),
    ('Kuinka kauan projekti kestää?', 'Se riippuu laajuudesta ja siitä, kuinka valmiina kuvat ja tekstit ovat. Aikataulu sovitaan ennen aloitusta.'),
    ('Voinko ottaa yhteyttä, vaikka en tiedä vielä mitä tarvitsen?', 'Totta kai. Lyhyt kuvaus yrityksestäsi ja nykyisestä sivustasi riittää.'),
    ('Näkyykö yritykseni Googlessa?', 'Rakennamme sivut hakukoneiden ymmärtämällä rakenteella. Sijoituksia tai kävijämääriä ei voi luvata.'),
], need='Hintasivulla kävijä haluaa tietää keston, näkyvyys ja miksi referenssejä ei näytetä ennen yhteydenottoa.'), cur='hinnat.html')

# ---------------- yhteys ----------------
page('yhteys.html', 'Pyydä oma demo – Kaurivo', 'Pyydä Kaurivolta ilmainen demo: kerro yrityksesi kolme tärkeintä palvelua. Tarjous tulee vasta demon jälkeen.',
     phero('lomake-heti', 'bone', '''  <div class="ph-t">
    <h1 class="t1" id="h-alku">Kerro, mitä teet. Me teemme demon.</h1>
    <p class="lead">Kolme tärkeintä palveluasi riittää alkuun.</p>
    <p class="mail">Tai suoraan sähköpostilla: <a href="mailto:hello@kaurivo.com">hello@kaurivo.com</a></p>
  </div>
  <form class="ask" action="mailto:hello@kaurivo.com" method="post" enctype="text/plain" aria-labelledby="h-alku">
    <div class="f2">
      <div class="f"><label for="nimi">Nimi</label><input id="nimi" name="nimi" autocomplete="name" required></div>
      <div class="f"><label for="sposti">Sähköposti</label><input id="sposti" name="sposti" type="email" autocomplete="email" required></div>
    </div>
    <div class="f2">
      <div class="f"><label for="yritys">Yritys</label><input id="yritys" name="yritys" autocomplete="organization" required></div>
      <div class="f"><label for="sivu">Nykyinen verkkosivu, jos on</label><input id="sivu" name="sivu" type="url" inputmode="url" placeholder="https://"></div>
    </div>
    <div class="f"><label for="palvelut">Kolme tärkeintä palveluasi</label><textarea id="palvelut" name="palvelut" required></textarea></div>
    <label class="chk"><input type="checkbox" id="lupa" name="lupa" required> <span>Ymmärrän, että tietoja käytetään vain pyyntööni vastaamiseen. <a href="tietosuoja.html">Tietosuojaseloste</a></span></label>
    <button class="btn" type="submit" aria-describedby="lahetys-ohje">Avaa sähköposti</button>
    <p id="lahetys-ohje">Sähköpostisi aukeaa valmiilla viestillä. Viesti lähtee vasta, kun lähetät sen.</p>
  </form>''', ' data-need="Demopyyntö on sivuston ainoa yhteydenottotapa, joten lomake kysyy vain demoon tarvittavat tiedot."') + '''
<section class="sec split" id="jalkeen" aria-labelledby="h-jalkeen">
  <div class="txt"><h2 class="t2 rise" data-depicts="teksti: osion teksti tulee esiin kerran" id="h-jalkeen">Kun viesti on lähtenyt.</h2>
  <p class="lead rise" data-depicts="teksti: osion teksti tulee esiin kerran" style="--i:1">Luemme kertomasi ja nykyisen sivusi. Teemme etusivustasi demon ja kerromme, kun se on valmis. Tarjous tulee vasta demon jälkeen.</p></div>
  <div class="join small" data-depicts="muutos: vanha sivu ja siitä tehty demo viillon kahta puolta" aria-label="Havainnekuva: kuvitteellisen kampaamon vanha sivu ja siitä tehty demo">
    <img class="old" src="img/siru-vanha-j-m.webp" srcset="img/siru-vanha-j-m.webp 1100w, img/siru-vanha-j.webp 2200w" sizes="(max-width: 700px) 90vw, 640px" width="1100" height="712" alt="Vanha sivu" loading="lazy">
    <img class="new" src="img/siru-uusi-j-m.webp" srcset="img/siru-uusi-j-m.webp 1100w, img/siru-uusi-j.webp 2200w" sizes="(max-width: 700px) 90vw, 640px" width="1100" height="712" alt="Siitä tehty demo" loading="lazy">
    <svg class="cut" aria-hidden="true" focusable="false" viewBox="0 0 100 64.7" preserveAspectRatio="none"><line x1="10.05" y1="64.7" x2="89.95" y2="0" vector-effect="non-scaling-stroke"/></svg>
    <p class="mark" data-allow-small>Havainnekuva, kuvitteellinen yritys</p>
  </div>
</section>
<section class="sec split" id="kaarlo" aria-labelledby="h-kaarlo">
  <h2 class="t3 rise" data-depicts="teksti: osion teksti tulee esiin kerran" id="h-kaarlo">Hei, olen Kaarlo.</h2>
  <p class="lead rise" data-depicts="teksti: osion teksti tulee esiin kerran" style="--i:1">Vastaan itse jokaiseen yhteydenottoon ja olen mukana ensimmäisestä demosta julkaisuun asti.</p>
</section>
''' + faq([
    ('Mitä lomakkeeseen kannattaa kirjoittaa?', 'Lyhyt kuvaus yrityksestäsi, nykyisestä sivustasi ja tavoitteistasi riittää.'),
    ('Miten lähetettyjä tietoja käsitellään?', 'Vain pyyntöösi vastaamiseen. Viesti lähtee sähköpostiohjelmastasi vasta, kun lähetät sen.'),
    ('Voinko kysyä ensin hinnasta?', 'Voit. Kerro, millaista sivua mietit, niin vastaamme jo ennen demoa.'),
], need='Lomakkeen vieressä kävijä kysyy, mitä kirjoittaa ja miten tietoja käsitellään, ennen kuin lähettää.'), cur='yhteys.html', bone=True)

# ---------------- tietosuoja ----------------
page('tietosuoja.html', 'Tietosuojaseloste – Kaurivo', 'Kaurivon tietosuojaseloste: mitä demopyynnön tietoja käsittelemme ja miten. Luonnos omistajan tarkistettavaksi.',
     phero('tekstisivu', 'bone', '  <h1 class="t1" id="h-alku">Tietosuoja\u00adseloste.</h1>\n  <p class="lead">Luonnos omistajan tarkistettavaksi: hakasulkeissa oleva kohta täydennetään ennen julkaisua.</p>') + faq([
    ('Kuka käsittelee tietojasi?', 'Rekisterinpitäjä on Kaarlo Kaukko (Kaurivo), [Omistaja täydentää: osoite]. Tietosuoja-asioissa kirjoita osoitteeseen hello@kaurivo.com.'),
    ('Mitä tietoja käsittelemme?', 'Demopyynnön tiedot: nimesi, sähköpostiosoitteesi, yrityksesi, nykyisen verkkosivusi osoitteen ja kolme tärkeintä palveluasi. Ilman sähköpostiosoitetta emme voi vastata sinulle.'),
    ('Mihin tietoja käytetään?', 'Vain demopyyntöösi vastaamiseen, demon tekemiseen ja siitä sopimiseen kanssasi.'),
    ('Millä perusteella käsittelemme tietoja?', 'Kun pyydät demoa omalle yrityksellesi, teemme pyynnöstäsi sopimusta edeltävät toimet (tietosuoja-asetuksen 6 artiklan 1 b kohta). Kun edustat työnantajaasi, peruste on oikeutettu etumme vastata yhteydenottoosi (6 artiklan 1 f kohta).'),
    ('Miten tiedot tulevat meille?', 'Lomake ei lähetä mitään itse. Painike avaa oman sähköpostisi valmiilla viestillä, ja tiedot tulevat meille vasta, kun lähetät sen.'),
    ('Mitä sähköpostipalvelua käytämme?', 'Zoho Mailia, jonka tiedot säilytetään EU:ssa. Demopyyntösi tulee sinne sähköpostina.'),
    ('Missä sivusto toimii?', 'Yhdysvaltalaisen Renderin palvelimilla. Kun avaat sivun, Render käsittelee teknisiä tietoja, kuten IP-osoitteesi, ja se on sitoutunut EU:n ja Yhdysvaltojen väliseen tietosuojakehykseen (Data Privacy Framework). Demopyyntösi ei kulje sen kautta.'),
    ('Kauanko tietoja säilytetään?', 'Poistamme demopyynnön tiedot, kun viimeisestä yhteydenotosta on kulunut 12 kuukautta.'),
    ('Käytämmekö evästeitä?', 'Emme, eikä sivustolla ole kävijäseurantaa. Selaimesi muistaa vain välilehden sulkemiseen asti, että olet jo käynyt sivustolla. Fontit ja kuvat ladataan samalta palvelimelta kuin sivusto.'),
    ('Mitä oikeuksia sinulla on?', 'Voit pyytää nähdä, korjata, poistaa tai siirtää tietosi ja rajoittaa tai vastustaa niiden käsittelyä. Kirjoita meille sähköpostia. Voit myös tehdä valituksen tietosuojavaltuutetulle.'),
], need='Lomake kerää nimen ja sähköpostin, joten käsittelyn kuvaus kuuluu sivustolle lain ja luottamuksen vuoksi.').replace('Usein kysyttyä.', 'Tietosi ja niiden käyttö.'), cur=None, bone=True)
print('ok')
