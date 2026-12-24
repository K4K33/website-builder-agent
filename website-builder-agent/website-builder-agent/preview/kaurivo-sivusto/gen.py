# Kaurivon sivusto: yksi yhtenäinen tila, kameran sukellus tablettiin, pakettien karuselli ja yhden otoksen aikajana (omistaja valitsi 24.12.2026). Aja: python3 gen.py (kansiossa preview/kaurivo-sivusto)
# Tekstit ja faktat pilotista (preview/kaurivo-viilto-elokuva) muuttamatta. Ei keksittyjä lukuja, referenssejä eikä ihmisiä.
import json, html, os, re, sys

# Postiosoite tulee vain julkaisupalvelimen ympäristömuuttujasta: repo on julkinen. Render asettaa RENDER=true, joten osoite ei voi päätyä paikallisiin, commitoitaviin sivuihin.
OSOITE = os.environ.get('KAURIVO_OSOITE', '').strip()
if OSOITE and not os.environ.get('RENDER'):
    sys.exit('KAURIVO_OSOITE on asetettu muualla kuin Renderissä. Sivuja ei kirjoitettu, jotta osoite ei päädy GitHubiin.')
if os.environ.get('RENDER') and not OSOITE:
    sys.exit('KAURIVO_OSOITE puuttuu: tietosuojaseloste jäisi luonnokseksi. Julkaisu pysäytetty.')

SIVUSTO = 'https://kaurivo.com'
LOMAKE = 'https://formsubmit.co/hello@kaurivo.com'  # vastaanottaja; uusi osoite pitää vahvistaa FormSubmitin viestistä ennen kuin pyynnöt tulevat perille
NAV = [('palvelut.html', 'Palvelut'), ('prosessi.html', 'Työprosessi'), ('hinnat.html', 'Hinnat'), ('yhteys.html', 'Yhteys')]
SANA = open('parts/sanamerkki.svg').read()
K = '<svg viewBox="28 22 428 300" aria-hidden="true" focusable="false"><path d="M106 27H211V107L106 216Z"/><path class="br" d="M30 314L324 24L454 25Z"/><path d="M208 222L293 170L452 319H296Z"/></svg>'
LABEL = 'Havainnekuva, kuvitteellinen yritys'
DEMO = 'demot/'
SEINA = '<div class="seina" aria-hidden="true"><i class="y1"></i><i class="y2"></i></div>'
VAIHEET = [('Kartoitus', 'Luemme nykyisen sivusi ja selvitämme, mitä asiakkaasi etsivät.'), ('Demo', 'Teemme etusivustasi maksuttoman demon omista palveluistasi.'), ('Tarjous', 'Jos demo miellyttää, saat kiinteän kirjallisen tarjouksen.'), ('Julkaisu', 'Sivusto julkaistaan verkkotunnukseen, joka on omissa nimissäsi.')]

# Sivunvaihto: oltava sivun omassa <head>-osassa ennen tyylitiedostoa, muuten siirtymä ajetaan vain satunnaisesti. Vähennetty liike ja vanhat selaimet: tavallinen sivunlataus.
SIIRTYMA = '<style>@view-transition{navigation:auto}@media(prefers-reduced-motion:reduce){@view-transition{navigation:none}}</style>'


def nav(cur):
    a = ''.join(f'<a href="{h}"{" aria-current=\"page\"" if h == cur else ""}>{t}</a>' for h, t in NAV)
    # Yhteyssivulla lomake on jo ensimmäisessä näkymässä: toinen kehotus samaan paikkaan olisi turha.
    return f'<nav class="nav" aria-label="Päävalikko">{a}</nav>' + ('' if cur == 'yhteys.html' else '<a class="btn" href="yhteys.html">Pyydä demo</a>')


def faq(qs, need='Kävijä kysyy nämä ennen kuin pyytää demoa; vastaus sivulla säästää yhteydenoton.'):
    items = ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in qs)
    ld = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in qs]}
    return f'''<section class="sec faq-sec" id="ukk" data-section="S11" data-need="{html.escape(need)}" aria-labelledby="h-ukk">
  <h2 class="t2h rise" id="h-ukk">Usein kysyttyä.</h2>
  <div class="faq">{items}</div>
</section>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>'''


def aikajana(otsikko, levea=False):
    """Yhden otoksen aikajana (kohtaus.js). Ilman liikettä vaiheet allekkain, kahdella ensimmäisellä kuva. levea: työprosessin otos leveällä näytöllä."""
    MITAT = {'siru-vanha': (1932, 798), 'siru-0': (1024, 2048), 'siru-levea': (1280, 760), 'tabletti-900': (900, 1157)}
    wh = lambda n: 'width="%d" height="%d"' % MITAT[n]
    pari = lambda n, alt: f'<img data-src="img/{n}.webp" {wh(n)} alt="{alt}"><noscript><style>.vaihe [data-src]{{display:none}}</style><img src="img/{n}.webp" {wh(n)} alt="{alt}"></noscript>'  # haetaan latauksen jälkeen ja vain ilman liikettä
    still = lambda c, n, alt: f'<figure{c}>{pari(n, alt)}<figcaption>{LABEL}</figcaption></figure>'
    paperi = '<div class="paperi"><strong>Tarjous</strong><span>Salonki Siru</span><span>Etusivu<br>Palvelut ja hinnat<br>Ajanvaraus<br>Yhteystiedot</span><span>Kiinteä hinta, kirjallisena.</span></div>'
    kuvat = [still('', 'siru-vanha', 'Kuvitteellisen kampaamon vanha sivu: sininen yläpalkki, linkkilista ja pieni teksti'), still(' class="tab"', 'tabletti-900', 'Samalle kampaamolle tehty demo: nimi ja kuva salongista'),
             f'<figure aria-hidden="true">{paperi}<figcaption>{LABEL}</figcaption></figure>',
             f'<figure><div class="julki"><div class="laite">{pari("siru-levea", "Valmis sivu tietokoneella")}</div><div class="laite puhelin">{pari("siru-0", "Sama sivu puhelimella")}</div></div><figcaption>{LABEL}</figcaption></figure>']
    h = 'h2' if levea else 'h3'  # työprosessissa vaiheet tulevat suoraan sivun pääotsikon alle
    kuva = lambda n, c='': f'<img{c} alt="" {wh(n)} data-src="img/{n}.webp">'
    laite = lambda c, sis: f'<div class="laite {c}" data-paksu><div class="ruutu">{sis}</div></div>'
    uusi = laite('uusi' + (' leveanaytto' if levea else ''), kuva('siru-levea' if levea else 'siru-0'))
    esineet = laite('vanha' + (' leveanaytto' if levea else ''), kuva('siru-vanha')) + uusi + paperi  # yksi kohde vaihetta kohti; kohtaus.js asettaa ne peräkkäin syvyyteen
    esineet += '<div class="ryhma">' + uusi + laite('puhelin', kuva('siru-0')) + (laite('tab-l', kuva('siru-0')) if levea else '') + '</div>'
    return f'''<section class="aika" id="vaiheet" aria-label="{otsikko}">
  <div class="otos lava{' levea' if levea else ''}" data-otos="{'levea' if levea else 'tabletti'}">
    <div class="esineet" aria-hidden="true">{esineet}</div>
    <ol class="vaiheet">{''.join(f'<li class="vaihe"><div><{h}>{n}</{h}><p>{t}</p></div>{k}</li>' for (n, t), k in zip(VAIHEET, kuvat))}</ol>
    <div class="rata" aria-hidden="true"><i></i>{''.join(f'<span>{n}</span>' for n, _ in VAIHEET)}</div>
    <p class="merkinta">{LABEL}</p>
  </div>
</section>'''


def jako(fn, title, desc):
    """Hakukone- ja jakotiedot: sivun oma otsikko ja kuvaus, ei uusia tekstejä."""
    url = f'{SIVUSTO}/{"" if fn == "index.html" else fn}'
    og = {'title': title, 'description': desc, 'type': 'website', 'url': url, 'locale': 'fi_FI', 'site_name': 'Kaurivo', 'image': f'{SIVUSTO}/img/jakokuva.jpg', 'image:width': 1200, 'image:height': 630, 'image:alt': 'Tabletti, jonka näytöllä on kuvitteellisen kampaamon verkkosivu'}
    return f'\n<link rel="canonical" href="{url}">\n' + '\n'.join(f'<meta property="og:{k}" content="{v}">' for k, v in og.items()) + '\n<meta name="twitter:card" content="summary_large_image">'


def page(fn, title, desc, main, cur=None, extra_head='', early_head='', scripts='<script src="site.js" defer></script>'):
    out = f'''<!doctype html>
<html lang="fi"{' class="koti"' if fn == "index.html" else ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{SIIRTYMA}{early_head}{'<meta name="robots" content="noindex">' if fn == '404.html' else jako(fn, title, desc)}
<link rel="preload" href="fonts/new-title-bold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="site.css">
<script>document.documentElement.classList.add('js')</script>{extra_head}
</head>
<body>
<a class="skip" href="#sisalto">Siirry sisältöön</a>
{SEINA}
<div class="peite" aria-hidden="true">{SEINA}</div>
<header role="banner" class="bar" id="bar">
  <a class="logo" data-logo href="index.html" aria-label="Kaurivo, etusivu">{K}{SANA}</a>
  {nav(cur)}
</header>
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
    if fn == '404.html':  # näkyy missä tahansa osoitteessa, joten viittaukset alkavat juuresta
        out = re.sub(r'(href|src|srcset)="(?!#|/|https?:|mailto:)', r'\1="/', out).replace(', img/', ', /img/')
    open(fn, 'w', encoding='utf-8').write(out)


def phero(kind, inner, attrs=''):
    return f'''<section class="phero {kind}" id="alku" aria-labelledby="h-alku"{attrs}>
{inner}
</section>'''


# ---------------- etusivu ----------------
page('index.html', 'Kaurivo – verkkosivut ravintoloille, kampaamoille ja remonttiyrityksille',
     'Kaurivo tekee yrityksellesi ilmaisen demon omista palveluistasi, väreistäsi ja kuvistasi. Näet uuden sivun ennen kuin päätät.',
     open('parts/hero.html', encoding='utf-8').read() + f'''
<section class="sec mita" id="mita" aria-labelledby="h-mita">
  <h2 class="t2h rise" id="h-mita">Varaus tai tarjouspyyntö suoraan sivulta.</h2>
  <p class="lead rise">Ravintolan asiakas varaa pöydän, kampaamon asiakas ajan ja remontin tilaaja pyytää tarjouksen. Voit kokeilla oman sivusi toimintoa jo demossa.</p>
</section>
<section class="sec" id="ensin" aria-labelledby="h-ensin">
  <h2 class="t2h rise" id="h-ensin">Demo ensin. Tarjous vasta sen jälkeen.</h2>
  <p class="lead rise">Demo on maksuton eikä sido sinua mihinkään. Kiinteän tarjouksen saat, kun olet nähnyt demon.</p>
  <p class="acts"><a class="go" href="prosessi.html">Näin työ etenee</a></p>
</section>
{aikajana('Työn vaiheet')}
<section class="sec end" id="aloita" aria-labelledby="h-aloita">
  <h2 class="t2h rise" id="h-aloita">Pyydä oma demo.</h2>
  <p class="lead rise">Kolme tärkeintä palveluasi riittää alkuun.</p>
  <p><a class="btn" href="yhteys.html">Pyydä demo</a></p>
</section>''',
     extra_head='\n<script type="importmap">{"imports":{"three":"./vendor/three.module.min.js"}}</script>' + open('parts/hero-head.html', encoding='utf-8').read(),
     scripts='<script src="site.js" defer></script>\n<script src="kohtaus.js" defer onerror="document.documentElement.classList.remove(\'liike\')"></script>')

def siru(nimi, kuvaus, luokka, sisalto):
    """Yksi kortti = pienoiskokoinen Salonki Sirun sivu. Sisältö esimerkkisivusta demot/siru.html, ei uusia tietoja."""
    return f'<li class="kortti"><div class="sk {luokka}" data-demo-frame role="img" aria-label="Salonki Siru, {nimi}: {kuvaus}">{sisalto}<i class="varjo"></i></div><p class="nimi">{nimi}</p></li>'


def pienkuva(n, w, h, c=''):
    k = f'width="{w}" height="{h}" alt=""'
    return f'<span class="k {c}"><img data-src="img/kortti/siru-{n}.webp" {k}><noscript><img src="img/kortti/siru-{n}.webp" {k}></noscript></span>'


SIRU_YLA = lambda ajan='': f'<span class="yla"><b>Siru</b><span>Palvelut</span>{ajan}<span>Yhteystiedot</span></span>'
SIRU_RIVI = lambda n, w, h, nimi, tieto: f'<span class="r">{pienkuva(n, w, h)}<span><b>{nimi}</b>{tieto}</span></span>'
YRITYSSIVU = [
    siru('Etusivu', 'nimi, iso kuva pesupaikasta ja aukioloajat', 'sk-etu', SIRU_YLA() + '<b class="o">Salonki Siru</b>' + pienkuva('pesu', 840, 560, 'kaari') + '<span class="ala"><span>Auki ti–pe 10–18,<br>la 9–15</span><span class="n">Palvelut ja hinnat</span></span>'),
    siru('Palvelut ja hinnat', 'leikkaus 59 €, värjäys 95 € ja hoitokäsittely 45 €, esimerkkihinnat', 'sk-hin', SIRU_YLA() + '<b class="o">Palvelut ja hinnat</b><span class="e">Esimerkkihinnat</span>' + SIRU_RIVI('tuoli', 400, 497, 'Leikkaus', '<span>noin 45 min</span><em>59 €</em>') + SIRU_RIVI('varit', 840, 560, 'Värjäys', '<span>noin 2 h</span><em>95 €</em>') + SIRU_RIVI('pesu', 840, 560, 'Hoitokäsittely', '<span>noin 30 min</span><em>45 €</em>')),
    siru('Yhteystiedot', 'kuva salongista, osoite ja aukioloajat', 'sk-yht', pienkuva('tila', 900, 502, 'iso') + '<b class="o">Yhteystiedot</b><span class="ajat"><span>Ti–pe</span><b>10–18</b><span>La</span><b>9–15</b><span>Su–ma</span><b>suljettu</b></span><span>Esimerkkikatu 1, 00100 Kaupunki</span>'),
]
LAAJEMPI = [
    siru('Ajanvaraus', 'palvelun, päivän ja kellonajan valinta', 'sk-var', pienkuva('peili', 760, 951, 'iso') + '<b class="o">Varaa aika</b><span class="v"><i class="on">Leikkaus</i><i>Värjäys</i><i>Hoitokäsittely</i></span><span class="v"><i>Ti</i><i class="on">Ke</i><i>To</i><i>Pe</i><i>La</i></span><span class="v"><i>10.00</i><i class="on">11.30</i><i>13.00</i><i>15.30</i></span><span class="n">Varaa aika</span>'),
    siru('Värjäys', 'kuva väreistä, kesto noin 2 h ja esimerkkihinta 95 €', 'sk-vari', pienkuva('varit', 840, 560, 'iso') + '<b class="o">Värjäys</b><span>Kestoväri tai raidat; sävy sovitaan ensin.</span><span class="tieto"><b>noin 2 h</b><b>95 €</b><span>esimerkkihinta</span></span><span class="n">Varaa tämä</span>'),
]
PAKETIT = [('yrityssivu', 'Yrityssivu', 'Etusivu, palvelut, yhteystiedot ja kuvasi.', YRITYSSIVU), ('laajempi', 'Laajempi sivusto', '4\u2060‒\u20608 sivua ja esimerkiksi ajanvaraus tai tarjouspyyntö.', LAAJEMPI)]

# ---------------- palvelut ----------------
page('palvelut.html', 'Palvelut – Kaurivo', 'Kaurivo suunnittelee, kirjoittaa ja rakentaa pienen yrityksen sivut sen omista palveluista: yrityssivu, laajempi sivusto, uudistus ja ylläpito.',
     phero('hakemisto', '''  <div class="ph-t">
    <h1 class="t1h" id="h-alku">Sivu, joka kertoo, mitä teet.</h1>
    <p class="lead">Suunnittelemme, kirjoitamme ja rakennamme pienen yrityksen sivut sen omista palveluista.</p>
  </div>
  <figure class="kokeile">
    <div class="laite"><div class="ruutu"><iframe title="Remonttiyritys Ahvenen esimerkkisivu: kylpyhuone ennen ja jälkeen" data-src="''' + DEMO + '''ahven.html"></iframe><noscript><iframe title="Remonttiyritys Ahvenen esimerkkisivu" src="''' + DEMO + '''ahven.html"></iframe></noscript></div></div>
    <figcaption><span class="ohje">Vedä kahvaa kuvassa ja vieritä sivua.</span>''' + LABEL + '''</figcaption>
  </figure>''') + f'''
<section class="sec" id="vertailu" aria-labelledby="h-vertailu">
  <h2 class="t2h rise" id="h-vertailu">Mikä näistä sopii sinulle?</h2>
  <div class="esittely">
  <div class="naytos lava">
    {''.join(f'<div class="paketti" id="{i}"><div class="selite"><h3>{n}</h3><p>{t}</p></div><ul class="kortit">{"".join(k)}</ul></div>' for i, n, t, k in PAKETIT)}
    <p class="merkinta">{LABEL}</p>
  </div>
  </div>
  <ul class="palvelut">
    <li id="uudistus"><h3>Vanhan sivun uudistus</h3><p>Nimi ja värit säilyvät, muu uudistuu.</p></li>
    <li id="yllapito"><h3>Ylläpito</h3><p>Muutokset, kun palvelut, hinnat tai aukioloajat muuttuvat.</p></li>
  </ul>
</section>
<section class="sec" id="toiminnot" aria-labelledby="h-toiminnot">
  <h2 class="t2h rise" id="h-toiminnot">Jokaiseen demoon yksi oma toiminto.</h2>
  <p class="lead rise">Ravintolalle pöytävaraus, kampaamolle ajanvaraus, remonttiyritykselle tarjouspyyntö ja ennen ja jälkeen <span style="white-space:nowrap">-vertailu</span>.</p>
  <p class="acts rise"><a class="go" href="{DEMO}kuura.html#varaus">Kokeile pöytävarausta</a> <a class="btn" href="yhteys.html">Pyydä demo</a></p>
</section>
''' + faq([
    ('Mikä ero on yrityssivulla ja laajemmalla sivustolla?', 'Yrityssivussa on etusivu, palvelut, yhteystiedot ja kuvasi. Laajemmassa sivustossa on 4‒8 sivua ja esimerkiksi ajanvaraus tai tarjouspyyntö. Omat kuvasi kuuluvat molempiin.'),
    ('Säilyvätkö nimi ja värit, jos uudistatte vanhan sivun?', 'Säilyvät. Uudistuksessa nimi ja värit pysyvät, ja kaikki muu tehdään uudelleen.'),
    ('Mitä ylläpito tarkoittaa?', 'Muutamme sivua, kun palvelusi, hintasi tai aukioloaikasi muuttuvat.'),
], need='Palveluvalinta herättää kysymyksiä sivujen määrästä, uudistuksesta ja ylläpidosta ennen demopyyntöä.'), cur='palvelut.html', extra_head=open('parts/hero-head.html', encoding='utf-8').read(),
     scripts='<script src="site.js" defer></script>\n<script src="kohtaus.js" defer onerror="document.documentElement.classList.remove(\'liike\')"></script>')

# ---------------- työprosessi ----------------
page('prosessi.html', 'Työprosessi – Kaurivo', 'Demo ensin, päätös sitten. Kartoitus, maksuton demo, kirjallinen kiinteä tarjous ja julkaisu omissa nimissäsi olevaan verkkotunnukseen.',
     phero('aikajana', '''  <div class="ph-t">
    <h1 class="t1h" id="h-alku">Demo ensin. Päätös sitten.</h1>
    <p class="lead">Demo on ilmainen, ja kirjallinen tarjous tulee vasta sen jälkeen.</p>
  </div>''') + f'''
{aikajana('Vanhasta sivusta uuteen', levea=True)}
<section class="sec need" id="tarvitsemme" aria-labelledby="h-tarvitsemme">
  <h2 class="t2h rise" id="h-tarvitsemme">Mitä tarvitsemme sinulta.</h2>
  <dl class="need-l rise-list">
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
<section class="sec end" id="sitoumus" aria-labelledby="h-sitoumus">
  <h2 class="t2h rise" id="h-sitoumus">Demo ei sido sinua mihinkään.</h2>
  <p><a class="btn" href="yhteys.html">Pyydä demo</a></p>
</section>
''', cur='prosessi.html', extra_head=open('parts/hero-head.html', encoding='utf-8').read(),
     scripts='<script src="site.js" defer></script>\n<script src="kohtaus.js" defer onerror="document.documentElement.classList.remove(\'liike\')"></script>')

# ---------------- hinnat ----------------
page('hinnat.html', 'Hinnat – Kaurivo', 'Yrityssivu alkaen 990 € ja laajempi sivusto 1 900–3 500 €. Hintoihin ei lisätä arvonlisäveroa. Kiinteä kirjallinen tarjous demon jälkeen.',
     phero('hinnat', '''  <h1 class="t1h" id="h-alku">Paljonko sivu maksaa?</h1>
  <div class="asteikko">
    <span class="jana" aria-hidden="true"></span>
    <div>
      <h2 class="palvelu">Yrityssivu alkaen</h2>
      <p class="hinta">990 €</p>
      <p class="lead">Etusivu, palvelut, yhteystiedot ja kuvasi.</p>
    </div>
    <div id="laajempi">
      <h2 class="palvelu">Laajempi sivusto</h2>
      <p class="hinta">1 900–3 500 €</p>
      <p class="lead">4‒8 sivua ja esimerkiksi ajanvaraus tai tarjouspyyntö.</p>
    </div>
  </div>''') + f'''
<section class="sec split" id="yksilollinen" aria-labelledby="h-yksilollinen">
  <div class="txt"><h2 class="t2h rise" id="h-yksilollinen">Lisätoiminnot sovitaan etukäteen.</h2>
  <p class="lead rise">Verkkokauppa, integraatiot ja animaatio hinnoitellaan kirjallisesti ennen työn alkua.</p></div>
  <figure class="kuva"><img data-src="img/kuura-ikkunapoyta.webp" width="1493" height="640" alt="Katettu pöytä kahdelle kuvitteellisessa ravintolassa"><noscript><style>.kuva [data-src]{{display:none}}</style><img src="img/kuura-ikkunapoyta.webp" width="1493" height="640" alt="Katettu pöytä kahdelle kuvitteellisessa ravintolassa"></noscript><figcaption>{LABEL}</figcaption></figure>
</section>
<section class="sec need" id="ehdot" aria-labelledby="h-ehdot">
  <h2 class="t2h rise" id="h-ehdot">Hinnan ehdot.</h2>
  <dl class="need-l rise-list">
    <div><dt>Arvonlisävero</dt><dd>Hintoihin ei lisätä arvonlisäveroa.</dd></div>
    <div><dt>Demon jälkeen</dt><dd>Kiinteä kirjallinen tarjous, kun olet nähnyt demon.</dd></div>
    <div><dt class="hintana">10–30 €/v</dt><dd>Verkkotunnus omissa nimissäsi.</dd></div>
    <div><dt class="hintana">5–20 €/kk</dt><dd>Palvelintila omissa nimissäsi.</dd></div>
  </dl>
</section>
<section class="sec end" id="aloita" aria-labelledby="h-aloita">
  <h2 class="t2h rise" id="h-aloita">Lopullinen hinta selviää demon jälkeen.</h2>
  <p><a class="btn" href="yhteys.html">Pyydä demo</a></p>
</section>
''' + faq([
    ('Miksi sivuillanne ei ole asiakasreferenssejä?', 'Esimerkit ovat demoja kuvitteellisille yrityksille. Emme väitä asiakkaita tai tuloksia, joita emme voi todentaa.'),
    ('Kuinka kauan projekti kestää?', 'Se riippuu laajuudesta ja siitä, kuinka valmiina kuvat ja tekstit ovat. Aikataulu sovitaan ennen aloitusta.'),
    ('Voinko ottaa yhteyttä, vaikka en tiedä vielä, mitä tarvitsen?', 'Totta kai. Lyhyt kuvaus yrityksestäsi ja nykyisestä sivustasi riittää.'),
    ('Näkyykö yritykseni Googlessa?', 'Rakennamme sivut hakukoneiden ymmärtämällä rakenteella. Sijoituksia tai kävijämääriä ei voi luvata.'),
], need='Hintasivulla kävijä haluaa tietää keston, näkyvyys ja miksi referenssejä ei näytetä ennen yhteydenottoa.'), cur='hinnat.html')

# ---------------- yhteys ----------------
page('yhteys.html', 'Pyydä oma demo – Kaurivo', 'Pyydä Kaurivolta ilmainen demo: kerro yrityksesi kolme tärkeintä palvelua. Tarjous tulee vasta demon jälkeen.',
     phero('lomake-heti', '''  <div class="ph-t">
    <h1 class="t1h" id="h-alku">Kerro, mitä teet. Me teemme demon.</h1>
    <p class="lead">Kolme tärkeintä palveluasi riittää alkuun.</p>
    <p class="mail">Tai suoraan sähköpostilla: <a href="mailto:hello@kaurivo.com">hello@kaurivo.com</a></p>
  </div>
  <form class="ask" action="''' + LOMAKE + '''" method="post" aria-labelledby="h-alku">
    <input type="hidden" name="_subject" value="Demopyyntö Kaurivon sivuilta"><input type="hidden" name="_template" value="table"><input type="hidden" name="_captcha" value="false"><input type="hidden" name="_url" value="''' + SIVUSTO + '''/yhteys.html">
    <div hidden><label>Jätä tyhjäksi <input name="_honey" tabindex="-1" autocomplete="off"></label></div>
    <div class="f2">
      <div class="f"><label for="nimi">Nimi</label><input id="nimi" name="nimi" autocomplete="name" required></div>
      <div class="f"><label for="sposti">Sähköposti</label><input id="sposti" name="email" type="email" autocomplete="email" required></div>
    </div>
    <div class="f2">
      <div class="f"><label for="yritys">Yritys</label><input id="yritys" name="yritys" autocomplete="organization" required></div>
      <div class="f"><label for="sivu">Nykyinen verkkosivu, jos on</label><input id="sivu" name="nykyinen_sivu" type="text" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="yritys.fi"></div>
    </div>
    <div class="f"><label for="palvelut">Kolme tärkeintä palveluasi</label><textarea id="palvelut" name="palvelut" required></textarea></div>
    <label class="chk"><input type="checkbox" id="lupa" required> <span>Ymmärrän, että tietoja käytetään vain pyyntööni vastaamiseen. <a href="tietosuoja.html">Tietosuojaseloste</a></span></label>
    <button class="btn" type="submit" aria-describedby="lahetys-ohje">Lähetä pyyntö</button>
    <p id="lahetys-ohje">Pyyntö lähtee meille FormSubmit-lomakepalvelun kautta.</p>
    <p class="tila" id="tila" role="status" tabindex="-1" hidden></p>
  </form>''', ' data-need="Demopyyntö on sivuston ainoa yhteydenottotapa, joten lomake kysyy vain demoon tarvittavat tiedot."') + '''
<section class="sec" id="jalkeen" aria-labelledby="h-jalkeen">
  <h2 class="t2h rise" id="h-jalkeen">Kun viesti on lähtenyt.</h2>
  <p class="lead rise">Luemme kertomasi ja nykyisen sivusi. Teemme etusivustasi demon ja kerromme, kun se on valmis. Tarjous tulee vasta demon jälkeen.</p>
</section>
<section class="sec" id="kaarlo" aria-labelledby="h-kaarlo">
  <h2 class="t2h rise" id="h-kaarlo">Hei, olen Kaarlo.</h2>
  <p class="lead rise">Vastaan itse jokaiseen yhteydenottoon ja olen mukana ensimmäisestä demosta julkaisuun asti.</p>
</section>
''' + faq([
    ('Mitä lomakkeeseen kannattaa kirjoittaa?', 'Lyhyt kuvaus yrityksestäsi, nykyisestä sivustasi ja tavoitteistasi riittää.'),
    ('Miten lähetettyjä tietoja käsitellään?', 'Vain pyyntöösi vastaamiseen. Lomakkeen viesti tulee meille FormSubmit-palvelun kautta. Voit myös kirjoittaa suoraan sähköpostilla.'),
    ('Voinko kysyä ensin hinnasta?', 'Voit. Kerro, millaista sivua mietit, niin vastaamme jo ennen demoa.'),
], need='Lomakkeen vieressä kävijä kysyy, mitä kirjoittaa ja miten tietoja käsitellään, ennen kuin lähettää.'), cur='yhteys.html',
     scripts='<script src="site.js" defer></script>\n<script>' + open('parts/lomake.js', encoding='utf-8').read() + '</script>')

# ---------------- tietosuoja ----------------
page('tietosuoja.html', 'Tietosuojaseloste – Kaurivo', 'Kaurivon tietosuojaseloste: mitä demopyynnön tietoja käsittelemme ja miten.' + ('' if OSOITE else ' Luonnos omistajan tarkistettavaksi.'),
     phero('tekstisivu', '  <h1 class="t1h" id="h-alku">Tietosuoja\u00adseloste.</h1>' + ('' if OSOITE else '\n  <p class="lead">Luonnos omistajan tarkistettavaksi: hakasulkeissa oleva kohta täydennetään ennen julkaisua.</p>')) + faq([
    ('Kuka käsittelee tietojasi?', 'Rekisterinpitäjä on Kaarlo Kaukko (Kaurivo), ' + (OSOITE or '[Omistaja täydentää: osoite]') + '. Tietosuoja-asioissa kirjoita osoitteeseen hello@kaurivo.com.'),
    ('Mitä tietoja käsittelemme?', 'Demopyynnön tiedot: nimesi, sähköpostiosoitteesi, yrityksesi, nykyisen verkkosivusi osoitteen ja kolme tärkeintä palveluasi. Ilman sähköpostiosoitetta emme voi vastata sinulle.'),
    ('Mihin tietoja käytetään?', 'Vain demopyyntöösi vastaamiseen, demon tekemiseen ja siitä sopimiseen kanssasi.'),
    ('Millä perusteella käsittelemme tietoja?', 'Kun pyydät demoa omalle yrityksellesi, teemme pyynnöstäsi sopimusta edeltävät toimet (tietosuoja-asetuksen 6 artiklan 1 b kohta). Kun edustat työnantajaasi, peruste on oikeutettu etumme vastata yhteydenottoosi (6 artiklan 1 f kohta).'),
    ('Miten tiedot tulevat meille?', 'Lomake lähettää tiedot FormSubmit-palvelun (Devro LABS) kautta sähköpostiimme. FormSubmit saa lomakkeen tiedot ja teknisiä tietoja, kuten IP-osoitteesi, ja se säilyttää lähetykset 30 päivää. Palvelu ei kerro, missä maassa se säilyttää tietoja, joten ne voivat siirtyä EU:n ulkopuolelle. Jos et halua käyttää lomaketta, kirjoita suoraan osoitteeseen hello@kaurivo.com.'),
    ('Mitä sähköpostipalvelua käytämme?', 'Zoho Mailia, jonka tiedot säilytetään EU:ssa. Demopyyntösi tulee sinne sähköpostina.'),
    ('Missä sivusto toimii?', 'Yhdysvaltalaisen Renderin palvelimilla. Kun avaat sivun, Render käsittelee teknisiä tietoja, kuten IP-osoitteesi, ja se on sitoutunut EU:n ja Yhdysvaltojen väliseen tietosuojakehykseen (Data Privacy Framework). Demopyyntösi ei kulje sen kautta.'),
    ('Kauanko tietoja säilytetään?', 'Poistamme demopyynnön tiedot, kun viimeisestä yhteydenotosta on kulunut 12 kuukautta.'),
    ('Käytämmekö evästeitä?', 'Emme, eikä sivustolla ole kävijäseurantaa. Esimerkkisivuilla selaimesi muistaa enintään välilehden sulkemiseen asti, että klikkasit sivuston omaa linkkiä. Fontit ja kuvat ladataan samalta palvelimelta kuin sivusto.'),
    ('Mitä oikeuksia sinulla on?', 'Voit pyytää nähdä, korjata, poistaa tai siirtää tietosi ja rajoittaa tai vastustaa niiden käsittelyä. Kirjoita meille sähköpostia. Voit myös tehdä valituksen tietosuojavaltuutetulle.'),
], need='Lomake kerää nimen ja sähköpostin, joten käsittelyn kuvaus kuuluu sivustolle lain ja luottamuksen vuoksi.').replace('Usein kysyttyä.', 'Tietosi ja niiden käyttö.'), cur=None)
# ---------------- 404 (omistaja hyväksyi 24.12.2026) ----------------
page('404.html', 'Sivua ei löytynyt – Kaurivo', 'Sivua ei löytynyt.',
     phero('puuttuu', '''  <h1 class="t1h" id="h-alku"><span>Tätä sivua </span><span>ei löytynyt.</span></h1>
  <p class="lead">Osoitteessa voi olla kirjoitusvirhe, tai sivu on poistettu.</p>
  <p class="acts"><a class="btn" href="index.html">Palaa etusivulle</a></p>'''))

# ---------------- hakukoneille ----------------
SIVUT = ['', 'palvelut.html', 'prosessi.html', 'hinnat.html', 'yhteys.html', 'tietosuoja.html']
open('sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{SIVUSTO}/{s}</loc></url>\n' for s in SIVUT) + '</urlset>\n')
# Vanhan sivuston säilyvät kansiot pysyvät estettyinä. /demot/ ei: estettynä hakukone ei näkisi sivujen noindex-merkintää.
open('robots.txt', 'w').write('User-agent: *\nAllow: /\n' + ''.join(f'Disallow: /{k}/\n' for k in ['admin', 'demo-review', 'feedback', 'thanks', 'demos', 'owner-previews', 'lab']) + f'\nSitemap: {SIVUSTO}/sitemap.xml\n')
print('ok')
