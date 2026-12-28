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
ENNAKKO = '<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>'  # Chrome hakee sivun jo, kun sormi koskee linkkiä; muut selaimet ohittavat
PAINALLUS = '<script>' + re.sub(r'\s*//.*|\n\s*', ' ', open('painallus.js', encoding='utf-8').read()).strip() + '</script>'  # sivulla itsellään, jotta painallus näkyy ensimmäisestä ruudusta; demot lataavat tiedoston
SIVUT_CSS = '\n<link rel="stylesheet" href="sivut.css">'  # pienoissivujen tyylit, vain palvelut ja työprosessi
MAININTA = 'Esimerkkiyritykset ovat kuvitteellisia ja kuvat havainnekuvia.'  # kerran, sivun viimeisenä tekstinä (omistaja 27.12.2026); ei merkintöjä kuvien viereen
DEMO = 'demot/'
SEINA = '<div class="seina" aria-hidden="true"><i class="y1"></i><i class="y2"></i></div>'
VAIHEET = [('Kartoitus', 'Luemme nykyisen sivusi ja selvitämme, mitä asiakkaasi etsivät.'), ('Demo', 'Teemme etusivustasi maksuttoman demon omista palveluistasi.'), ('Tarjous', 'Jos demo miellyttää, saat kiinteän kirjallisen tarjouksen.'), ('Julkaisu', 'Sivusto julkaistaan verkkotunnukseen, joka on omissa nimissäsi.')]

# Sivunvaihto: oltava sivun omassa <head>-osassa ennen tyylitiedostoa, muuten siirtymä ajetaan vain satunnaisesti. Vain hiirellä: puhelin joutuisi piirtämään kaksi koko ruudun kuvaa juuri, kun uusi sivu latautuu. Kosketus, vähennetty liike ja vanhat selaimet: tavallinen sivunlataus.
SIIRTYMA = '<style>@media(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style>'


def nav(cur):
    a = ''.join(f'<a href="{h}"{" aria-current=\"page\"" if h == cur else ""}>{t}</a>' for h, t in NAV)
    # Yhteyssivulla lomake on jo ensimmäisessä näkymässä: toinen kehotus samaan paikkaan olisi turha.
    return f'<nav class="nav" aria-label="Päävalikko">{a}</nav>' + ('' if cur == 'yhteys.html' else '<a class="btn" href="yhteys.html">Pyydä demo</a>')


def faq(qs, need='Kävijä kysyy nämä ennen kuin pyytää demoa; vastaus sivulla säästää yhteydenoton.'):
    items = ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in qs)
    ld = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in qs]}
    return f'''<section class="sec faq-sec" id="ukk" data-section="S11" data-need="{html.escape(need)}" aria-labelledby="h-ukk">
  <h2 class="t2h" id="h-ukk">Usein kysyttyä.</h2>
  <div class="faq">{items}</div>
</section>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>'''


def kuva(n, w, h, alt='', c='', iso=''):
    """Kuva, joka haetaan vasta ensilatauksen jälkeen (site.js); ilman JavaScriptiä suoraan. iso = tarkempi tiedosto leveälle tarkalle näytölle."""
    k = f'width="{w}" height="{h}" alt="{alt}"' + (f' class="{c}"' if c else '')
    return f'<img data-src="img/{n}.webp"' + (f' data-iso="img/{iso}.webp"' if iso else '') + f' {k}><noscript><img src="img/{n}.webp" {k}></noscript>'


def kortti(yritys, nimi, kuvaus, luokka, sisalto):
    """Yksi kortti = pienoiskokoinen sivu. Sisältö on esimerkkisivusta demot/, ei uusia tietoja."""
    return f'<li class="kortti">{sk(luokka, sisalto, f"{yritys}, {nimi}: {kuvaus}")}<p class="nimi">{nimi}</p></li>'


sk = lambda luokka, sisalto, nimi='': f'<div class="sk {luokka}" ' + (f'data-demo-frame role="img" aria-label="{nimi}"' if nimi else 'data-demo-frame') + f'>{sisalto}<i class="varjo"></i></div>'
pk = lambda n, w, h, c='': f'<span class="k {c}">{kuva("kortti/" + n, w, h)}</span>'

# Remontti Sauman sivu osina, sama ilme, tekstit ja järjestys kuin demossa (demot/sauma.html): demosivu, puhelimen sivu ja tarjouksen rivit
SAUMA_ALKU = '<span class="k ba">' + kuva('kortti/sauma-ennen', 960, 540, iso='ai/sauma-ennen') + kuva('kortti/sauma-jalkeen', 960, 540, c='uusi', iso='ai/sauma-jalkeen') + '</span><i class="kahva"></i><span class="ej"><b>Ennen</b><b>Jälkeen</b></span><b class="nm">Sauma</b><b class="o">Kylpyhuoneremontit</b><span class="n">Pyydä tarjous</span>'
SAUMA = [
    ('Ennen ja jälkeen', 'av av-etu', SAUMA_ALKU),
    ('Työvaiheet', 'av av-tyo', '<b class="nm">Työvaiheet</b>' + pk('sauma-purku', 640, 426) + '<b class="o">Purku</b><span class="pv">2–3 päivää</span>'),
    ('Tarjouspyyntö', 'av av-tar', '<b class="o">Pyydä tarjous</b><span class="kk"><span>Kylpyhuoneen koko (m²)<i></i></span><span>Toivottu aloitus<i></i></span><span>Nykytila<i class="iso-k"></i></span></span><span class="n">Lähetä tarjouspyyntö</span>'),
]
SAUMA_SIVU = '<div class="sivu">' + ''.join(sk(c, x) for _, c, x in SAUMA) + '</div>'
laite = lambda c, sis, nimi: f'<div class="laite {c}" data-paksu><div class="ruutu" data-demo-frame role="img" aria-label="{nimi}">{sis}</div></div>'


def aikajana(otsikko):
    """Yhden otoksen aikajana (vain työprosessi). Esineet ovat vaiheiden kuvina; prosessi.js siirtää ne yhteen tilaan. Ilman liikettä ne näkyvät vaiheiden vieressä."""
    vanha = '<div class="av-vanha"><b class="t">Remontti Sauma</b><span class="a">Kylpyhuoneremontit</span><span class="l"><u>Etusivu</u><u>Palvelut</u><u>Kuvia</u><u>Linkit</u><u>Vieraskirja</u><u>Yhteystiedot</u></span><span class="s"><b>Tervetuloa kotisivuillemme!</b><span>Purku, vedeneristys, laatoitus ja kalusteet.</span><span>Toiminta-alue: Kaupunki ja lähikunnat</span><em>Parhaiten toimii 1024 x 768 -resoluutiolla.</em></span></div>'
    levea = f'<div class="av av-lev">{SAUMA_ALKU}</div>'
    rivit = ''.join(f'<li>{sk(c, x, "Remontti Sauman esimerkkisivu: " + n)}<span>{n}</span></li>' for n, c, x in SAUMA)
    esineet = [laite('levea-l vanha', vanha, 'Kuvitteellisen remonttiyrityksen vanha sivu: sininen yläpalkki, linkkilista ja pieni teksti'),
               laite('tabu', SAUMA_SIVU, 'Samalle yritykselle tehty demo: kylpyhuone ennen ja jälkeen remontin, työvaiheet ja tarjouspyyntö'),
               f'<div class="tarjous"><p class="otsake"><b>Tarjous</b><span>Remontti Sauma</span></p><ul>{rivit}</ul><strong>Kiinteä hinta, kirjallisena</strong></div>',
               '<div class="ryhma">' + laite('levea-l', levea, 'Valmis sivu tietokoneella') + laite('puhelin', SAUMA_SIVU, 'Sama sivu puhelimella') + '</div>']
    return f'''<section class="aika" id="vaiheet" aria-label="{otsikko}">
  <div class="otos lava">
    <div class="esineet"></div>
    <ol class="vaiheet">{''.join(f'<li class="vaihe{"" if i else " nyt"}"><div><h2>{n}</h2><p>{t}</p></div><figure>{k}</figure></li>' for i, ((n, t), k) in enumerate(zip(VAIHEET, esineet)))}</ol>
    <div class="rata" aria-hidden="true"><i></i>{''.join(f'<span>{n}</span>' for n, _ in VAIHEET)}</div>
  </div>
</section>'''


def jako(fn, title, desc):
    """Hakukone- ja jakotiedot: sivun oma otsikko ja kuvaus, ei uusia tekstejä."""
    url = f'{SIVUSTO}/{"" if fn == "index.html" else fn}'
    og = {'title': title, 'description': desc, 'type': 'website', 'url': url, 'locale': 'fi_FI', 'site_name': 'Kaurivo', 'image': f'{SIVUSTO}/img/jakokuva.jpg', 'image:width': 1200, 'image:height': 630, 'image:alt': 'Tabletti, jonka näytöllä on kuvitteellisen kampaamon verkkosivu'}
    return f'\n<link rel="canonical" href="{url}">\n' + '\n'.join(f'<meta property="og:{k}" content="{v}">' for k, v in og.items()) + '\n<meta name="twitter:card" content="summary_large_image">'


def page(fn, title, desc, main, cur=None, extra_head='', early_head='', scripts='<script src="site.js" defer onerror="document.documentElement.classList.remove(\'js\',\'liike\')"></script>'):
    out = f'''<!doctype html>
<html lang="fi"{' class="koti"' if fn == "index.html" else ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{SIIRTYMA}{early_head}{'<meta name="robots" content="noindex">' if fn == '404.html' else jako(fn, title, desc)}
<link rel="preload" href="fonts/new-title-bold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/satoshi-variable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="site.css">
<script>document.documentElement.classList.add('js')</script>{extra_head}
{ENNAKKO}
{PAINALLUS}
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
  <p>Kaurivo on suomalainen itsenäinen verkkosivustudio.</p>{f"""
  <p>{MAININTA}</p>""" if '<img' in main else ''}
</footer>
{scripts}
</body>
</html>
'''
    # 404 näkyy missä tahansa osoitteessa, ja Render palvelee tiedoston hinnat.html myös osoitteessa /hinnat/: viittaukset alkavat juuresta. Esikatselu toimii alikansiossa, joten siellä ne jäävät suhteellisiksi.
    if fn == '404.html' or os.environ.get('RENDER'):
        out = re.sub(r'(href|src|srcset|iso)="(?!#|/|https?:|mailto:)', r'\1="/', out).replace(', img/', ', /img/').replace('"./vendor/', '"/vendor/')
    open(fn, 'w', encoding='utf-8').write(out)


def phero(kind, inner, attrs=''):
    return f'''<section class="phero {kind}" id="alku" aria-labelledby="h-alku"{attrs}>
{inner}
</section>'''


# ---------------- etusivu ----------------
page('index.html', 'Kaurivo – verkkosivut ravintoloille, kampaamoille ja remonttiyrityksille',
     'Kaurivo tekee yrityksellesi ilmaisen demon omista palveluistasi, väreistäsi ja kuvistasi. Näet uuden sivun ennen kuin päätät.',
     open('parts/hero.html', encoding='utf-8').read() + f'''
<section class="sec" id="ensin" aria-labelledby="h-ensin">
  <h2 class="t2h portaat" id="h-ensin"><span>Teemme demon etusivustasi. </span><span>Näet sen ennen kuin päätät. </span><span>Tarjous tulee vasta sen jälkeen.</span></h2>
  <p class="lead">Demo on maksuton eikä sido sinua mihinkään.</p>
  <p class="acts"><a class="go" href="prosessi.html">Näin työ etenee</a></p>
</section>
<section class="sec esim" id="esimerkit" aria-labelledby="h-esim" data-stagger="teksti on toisen kuvan päällä, ja kuvat päättyvät samalle alalinjalle">
  <div>
    <h2 class="t3h" id="h-esim">Varaus tai tarjouspyyntö suoraan sivulta.</h2>
    <p>Ravintolan asiakas varaa pöydän, kampaamon asiakas ajan ja remontin tilaaja pyytää tarjouksen.</p>
    <p>Jos sivusi tarvitsee toiminnon, voit kokeilla sitä jo demossa.</p>
  </div>
  <figure>
    <span class="nakyma">{kuva("ai/kuura-sali", 1376, 768, "Kuvitteellisen ravintolan sali talvi-iltana: katetut pöydät ja palavat kynttilät.")}</span>
    <a class="go" href="{DEMO}kuura.html#varaus">Kokeile pöytävarausta</a>
  </figure>
  <figure>
    <span class="pari">{kuva("kortti/sauma-ennen", 960, 540, "Kylpyhuone ennen remonttia: vanhat laatat ja kaluste.")}<span class="pyyhe">{kuva("kortti/sauma-jalkeen", 960, 540, "Sama kylpyhuone remontin jälkeen.", "uusi")}</span></span>
    <a class="go" href="{DEMO}sauma.html#tarjous">Kokeile tarjouspyyntöä</a>
  </figure>
</section>
<section class="sec maksaa" id="hinta" aria-labelledby="h-hinta">
  <h2 id="h-hinta"><span class="palvelu">Yrityssivu alkaen</span> <span class="hinta">990 €</span></h2>
  <p><span class="palvelu">Laajempi sivusto</span> <span class="hinta">1 900–3 500 €</span></p>
  <div>
    <p class="palvelu">Lopullinen hinta, päälle ei lisätä arvonlisäveroa.</p>
    <p class="acts"><a class="go" href="hinnat.html">Hinnat ja ehdot</a></p>
  </div>
</section>
<section class="loppu" id="aloita" aria-labelledby="h-aloita">
  <div class="lava">
    <div class="tyhja" aria-hidden="true"><div>{kuva("odottaa-1100", 1100, 982)}<span class="naytto"><b>Sinun yrityksesi</b></span></div></div>
    <div class="lt">
      <h2 class="t2h" id="h-aloita">Pyydä oma demo.</h2>
      <p class="lead">Kolme tärkeintä palveluasi riittää alkuun.</p>
      <p><a class="btn" href="yhteys.html">Pyydä demo</a></p>
    </div>
  </div>
</section>''',
     extra_head='\n<script type="importmap">{"imports":{"three":"./vendor/three.module.min.js"}}</script>' + open('parts/hero-head.html', encoding='utf-8').read(),
     scripts='<script src="site.js" defer onerror="document.documentElement.classList.remove(\'js\',\'liike\')"></script>\n<script src="alku.js" defer onerror="document.documentElement.classList.remove(\'liike\')"></script>\n<script src="kohtaus.js" defer onerror="document.documentElement.classList.remove(\'liike\')"></script>')

KU = lambda nimi, kuvaus, luokka, sisalto: kortti('Ravintola Kuura', nimi, kuvaus, 'ku ' + luokka, sisalto)
KU_YLA = '<span class="yla"><b>Kuura</b><span>Ruokalista</span><span>Varaa pöytä</span></span>'
YRITYSSIVU = [
    KU('Etusivu', 'nimi, iso kuva salista ja aukioloajat', 'ku-etu', pk('kuura-sali', 900, 502, 'iso') + '<b class="o">Kuura</b><span class="au">Lounas ti–pe 11–14<br>Ilta ti–to 16–22,<br>pe–la 16–23</span><span class="n">Varaa pöytä</span>'),
    KU('Ruokalista ja hinnat', 'ruisleipä ja voi 6 €, päivän keitto 14 €, kauden pääruoka 29 € ja jälkiruoka 11 €, esimerkkihinnat', 'ku-ruo', KU_YLA + '<b class="o">Talven ruokalista</b>' + pk('kuura-paaruoka', 760, 951, 'an') + '<span class="rr">' + ''.join(f'<b>{a}</b><em>{h} €</em>' for a, h in [('Ruisleipä ja voi', 6), ('Päivän keitto', 14), ('Kauden pääruoka', 29), ('Jälkiruoka', 11)]) + '</span><span class="e">Esimerkkihinnat</span>'),
    KU('Yhteystiedot ja aukioloajat', 'kuva sisäänkäynnistä, aukioloajat ja osoite', 'ku-yht', pk('kuura-sisaankaynti', 840, 560, 'iso') + '<b class="o">Aukiolo ja sijainti</b><span class="ajat"><span>Lounas ti–pe</span><b>11–14</b><span>Ilta ti–to</span><b>16–22</b><span>Ilta pe–la</span><b>16–23</b><span>Su–ma</span><b>suljettu</b></span><span class="os">Esimerkkikatu 1, 00100 Kaupunki</span>'),
]
LAAJEMPI = [
    KU('Pöytävaraus', 'päivän, seurueen ja kellonajan valinta', 'ku-var', pk('kuura-kattaus', 760, 760, 'iso') + '<b class="o">Varaa pöytä</b><span class="v"><i>Ti</i><i>Ke</i><i>To</i><i class="on">Pe</i><i>La</i></span><span class="v"><i>1</i><i class="on">2</i><i>3</i><i>4</i><i>5</i><i>6</i></span><span class="v"><i>17.30</i><i class="on">18.30</i><i>19.30</i></span><span class="n">Varaa pöytä</span>'),
    KU('Lounas', 'kuva keitosta ja leivästä, lounas ti–pe 11–14, päivän keitto 14 €, esimerkkihinta', 'ku-lou', pk('kuura-keitto', 760, 951, 'iso') + '<b class="o">Lounas</b><span class="tk ke">Lounas ti–pe 11–14</span><span class="rr"><b>Päivän keitto</b><em>14 €</em></span><span class="tk">Vaihtuva talvikeitto juureksista.</span><span class="e">Esimerkkihinta</span>'),
]
PAKETIT = [('yrityssivu', 'Yrityssivu', 'Etusivu, palvelut, yhteystiedot ja kuvasi.', YRITYSSIVU), ('laajempi', 'Laajempi sivusto', '4\u2060–\u20608\u00a0sivua ja esimerkiksi ajanvaraus tai tarjouspyyntö.', LAAJEMPI)]

# ---------------- palvelut ----------------
page('palvelut.html', 'Palvelut – Kaurivo', 'Kaurivo suunnittelee, kirjoittaa ja rakentaa pienen yrityksen sivut sen omista palveluista: yrityssivu, laajempi sivusto, uudistus ja ylläpito.',
     phero('hakemisto', '''  <div class="ph-t">
    <h1 class="t1h" id="h-alku">Sivu, joka kertoo, mitä teet.</h1>
    <p class="lead">Suunnittelemme, kirjoitamme ja rakennamme pienen yrityksen sivut sen omista palveluista.</p>
  </div>
  <figure class="kokeile">
    <div class="laite"><div class="ruutu"><iframe title="Ravintola Kuuran esimerkkisivu: ruokalista, sali ja pöytävaraus" data-src="''' + DEMO + '''kuura.html"></iframe><noscript><iframe title="Ravintola Kuuran esimerkkisivu" src="''' + DEMO + '''kuura.html"></iframe></noscript></div></div>
    <figcaption>Vieritä sivua ja kokeile pöytävarausta.</figcaption>
  </figure>''') + f'''
<section class="sec" id="vertailu" aria-labelledby="h-vertailu">
  <h2 class="t2h" id="h-vertailu">Mikä näistä sopii sinulle?</h2>
  <div class="esittely">
  <div class="naytos lava">
    {''.join(f'<div class="paketti" id="{i}"><div class="selite"><h3>{n}</h3><p>{t}</p></div><ul class="kortit">{"".join(k)}</ul></div>' for i, n, t, k in PAKETIT)}
  </div>
  </div>
  <ul class="palvelut">
    <li id="uudistus"><h3>Vanhan sivun uudistus</h3><p>Nimi ja värit säilyvät, muu uudistuu.</p></li>
    <li id="yllapito"><h3>Ylläpito</h3><p>Muutokset, kun palvelut, hinnat tai aukioloajat muuttuvat.</p></li>
  </ul>
</section>
<section class="sec" id="toiminnot" aria-labelledby="h-toiminnot">
  <h2 class="t2h" id="h-toiminnot">Kokeile toimintoa jo demossa.</h2>
  <p class="lead">Ravintolalle pöytävaraus, kampaamolle ajanvaraus, remonttiyritykselle tarjouspyyntö ja ennen ja jälkeen <span style="white-space:nowrap">-vertailu</span>.</p>
  <p class="lead">Toiminto tulee mukaan, jos sivusi tarvitsee sellaisen.</p>
  <p class="acts"><a class="go" href="{DEMO}kuura.html#varaus">Kokeile pöytävarausta</a> <a class="btn" href="yhteys.html">Pyydä demo</a></p>
</section>
''' + faq([
    ('Mikä ero on yrityssivulla ja laajemmalla sivustolla?', 'Yrityssivussa on etusivu, palvelut, yhteystiedot ja kuvasi. Laajemmassa sivustossa on 4\u2060–\u20608\u00a0sivua ja esimerkiksi ajanvaraus tai tarjouspyyntö. Omat kuvasi kuuluvat molempiin.'),
    ('Säilyvätkö nimi ja värit, jos uudistatte vanhan sivun?', 'Säilyvät. Uudistuksessa nimi ja värit pysyvät, ja kaikki muu tehdään uudelleen.'),
    ('Voinko muokata sivua itse?', 'Voit. Päivität tekstit ja kuvat itse molemmissa paketeissa.'),
    ('Mitä ylläpito tarkoittaa?', 'Muutamme sivua, kun palvelusi, hintasi tai aukioloaikasi muuttuvat.'),
], need='Palveluvalinta herättää kysymyksiä sivujen määrästä, uudistuksesta, omasta muokkaamisesta ja ylläpidosta ennen demopyyntöä.'), cur='palvelut.html', extra_head=SIVUT_CSS + open('parts/hero-head.html', encoding='utf-8').read(),
     scripts='<script src="site.js" defer onerror="document.documentElement.classList.remove(\'js\',\'liike\')"></script>\n<script src="kohtaus.js" defer onerror="document.documentElement.classList.remove(\'liike\')"></script>')

# ---------------- työprosessi ----------------
page('prosessi.html', 'Työprosessi – Kaurivo', 'Demo ensin, päätös sitten. Kartoitus, maksuton demo, kirjallinen kiinteä tarjous ja julkaisu omissa nimissäsi olevaan verkkotunnukseen.',
     phero('aikajana', '''  <div class="ph-t">
    <h1 class="t1h" id="h-alku">Demo ensin. Päätös sitten.</h1>
    <p class="lead">Demo on ilmainen, ja kirjallinen tarjous tulee vasta sen jälkeen.</p>
  </div>''') + f'''
{aikajana('Vanhasta sivusta uuteen')}
<section class="kokoa" id="tarvitsemme" aria-labelledby="h-tarvitsemme">
  <div class="lava">
    <h2 class="t2h" id="h-tarvitsemme">Mitä tarvitsemme sinulta.</h2>
    <dl class="need-l">
      <div><dt>Kuvat</dt><dd>Yrityksestä, töistä ja tiloista.</dd></div>
      <div><dt>Tekstit</dt><dd>Palvelusi omin sanoin. Muistiinpanot riittävät alkuun.</dd></div>
      <div><dt>Yhteystiedot</dt><dd>Sähköposti, puhelin ja osoite.</dd></div>
      <div><dt>Verkkotunnus</dt><dd>Omissa nimissäsi. Kulut näet <a href="hinnat.html#ehdot">hintasivulta</a>.</dd></div>
    </dl>
    <figure><div class="laite tabu" data-paksu><div class="ruutu" data-demo-frame role="img" aria-label="Tabletti, jonka näytölle kuva, tekstit, yhteystiedot ja verkkotunnus kokoontuvat valmiiksi sivuksi"><div class="av av-koo">
      <span class="pala p1">{pk("sauma-laatat", 640, 640)}</span><span class="pala p2"><b>Laatoitus</b><span>4–6 päivää</span></span><span class="pala p3"><b>Pyydä tarjous</b><span>Kaupunki ja lähikunnat</span></span><span class="pala p4">yritys.fi</span>
    </div></div></div></figure>
  </div>
</section>
''' + faq([
    ('Maksaako demo jotain?', 'Ei. Demo on maksuton eikä sido sinua mihinkään.'),
    ('Milloin saan tarjouksen?', 'Kun olet nähnyt demon. Saat kirjallisen kiinteän tarjouksen, ja loput sivut tehdään vasta hyväksytyn tarjouksen jälkeen.'),
    ('Kenen nimissä verkkotunnus on?', 'Sinun. Sivusto julkaistaan verkkotunnukseen, joka on omissa nimissäsi.'),
], need='Prosessista kysytään hintaa, tarjouksen ajankohtaa ja verkkotunnuksen omistusta ennen kuin demo pyydetään.') + '''
<section class="sec end" id="sitoumus" aria-labelledby="h-sitoumus">
  <h2 class="t2h" id="h-sitoumus">Demo ei sido sinua mihinkään.</h2>
  <p><a class="btn" href="yhteys.html">Pyydä demo</a></p>
</section>
''', cur='prosessi.html', extra_head=SIVUT_CSS + open('parts/hero-head.html', encoding='utf-8').read(),
     scripts='<script src="site.js" defer onerror="document.documentElement.classList.remove(\'js\',\'liike\')"></script>\n<script src="prosessi.js" defer onerror="document.documentElement.classList.remove(\'liike\')"></script>\n<script src="kohtaus.js" defer onerror="document.documentElement.classList.remove(\'liike\')"></script>')

# ---------------- hinnat ----------------
page('hinnat.html', 'Hinnat – Kaurivo', 'Yrityssivu alkaen 990 € ja laajempi sivusto 1 900–3 500 €. Lopullinen hinta, päälle ei lisätä arvonlisäveroa. Kiinteä kirjallinen tarjous demon jälkeen.',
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
      <p class="lead">4\u2060–\u20608\u00a0sivua ja esimerkiksi ajanvaraus tai tarjouspyyntö.</p>
    </div>
  </div>
  <p class="palvelu alv">Lopullinen hinta, päälle ei lisätä arvonlisäveroa.</p>''') + f'''
<section class="sec split" id="yksilollinen" aria-labelledby="h-yksilollinen">
  <div class="txt"><h2 class="t2h" id="h-yksilollinen">Lisätoiminnot sovitaan etukäteen.</h2>
  <p class="lead">Verkkokauppa, integraatiot ja animaatiot hinnoitellaan kirjallisesti ennen työn alkua.</p></div>
  <figure class="kuva"><img data-src="img/kuura-ikkunapoyta.webp" width="1493" height="640" alt="Katettu pöytä kahdelle kuvitteellisessa ravintolassa"><noscript><style>.kuva [data-src]{{display:none}}</style><img src="img/kuura-ikkunapoyta.webp" width="1493" height="640" alt="Katettu pöytä kahdelle kuvitteellisessa ravintolassa"></noscript></figure>
</section>
<section class="sec need" id="ehdot" aria-labelledby="h-ehdot">
  <h2 class="t2h" id="h-ehdot">Hinnan ehdot.</h2>
  <dl class="need-l">
    <div><dt>Arvonlisävero</dt><dd>Lopullinen hinta, päälle ei lisätä arvonlisäveroa.</dd></div>
    <div><dt>Demon jälkeen</dt><dd>Kiinteä kirjallinen tarjous, kun olet nähnyt demon.</dd></div>
    <div><dt class="hintana">10–30 €/v</dt><dd>Verkkotunnus omissa nimissäsi.</dd></div>
    <div><dt class="hintana">5–20 €/kk</dt><dd>Palvelintila omissa nimissäsi.</dd></div>
  </dl>
</section>
<section class="sec end" id="aloita" aria-labelledby="h-aloita">
  <h2 class="t2h" id="h-aloita">Tarkka hinta selviää demon jälkeen.</h2>
  <p><a class="btn" href="yhteys.html">Pyydä demo</a></p>
</section>
''' + faq([
    ('Miksi sivuillanne ei ole asiakasreferenssejä?', 'Esimerkit ovat demoja kuvitteellisille yrityksille. Emme esittele asiakkaita tai tuloksia, joita emme voi todentaa.'),
    ('Kuinka kauan projekti kestää?', 'Se riippuu laajuudesta ja siitä, kuinka valmiina kuvat ja tekstit ovat. Aikataulu sovitaan ennen aloitusta.'),
    ('Voinko ottaa yhteyttä, vaikka en tiedä vielä, mitä tarvitsen?', 'Totta kai. Lyhyt kuvaus yrityksestäsi ja nykyisestä sivustasi riittää.'),
    ('Näkyykö yritykseni Googlessa?', 'Rakennamme sivut niin, että hakukoneet ymmärtävät niiden rakenteen. Sijoituksia tai kävijämääriä ei voi luvata.'),
], need='Hintasivulla kävijä haluaa tietää keston, näkyvyys ja miksi referenssejä ei näytetä ennen yhteydenottoa.'), cur='hinnat.html',
     extra_head='\n<link rel="preload" href="fonts/hinta-bold.woff" as="font" type="font/woff" crossorigin>')  # hinta näkyy heti, joten sen fontti haetaan ensimmäisten joukossa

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
  <h2 class="t2h" id="h-jalkeen">Mitä tapahtuu seuraavaksi.</h2>
  <p class="lead">Luemme kertomasi ja nykyisen sivusi. Teemme etusivustasi demon ja kerromme, kun se on valmis. Tarjous tulee vasta demon jälkeen.</p>
</section>
<section class="sec" id="kaarlo" aria-labelledby="h-kaarlo">
  <h2 class="t2h" id="h-kaarlo">Hei, olen Kaarlo.</h2>
  <p class="lead">Vastaan itse jokaiseen yhteydenottoon ja olen mukana ensimmäisestä demosta julkaisuun asti.</p>
</section>
''' + faq([
    ('Mitä lomakkeeseen kannattaa kirjoittaa?', 'Lyhyt kuvaus yrityksestäsi, nykyisestä sivustasi ja tavoitteistasi riittää.'),
    ('Miten lähetettyjä tietoja käsitellään?', 'Vain pyyntöösi vastaamiseen. Lomakkeen viesti tulee meille FormSubmit-palvelun kautta. Voit myös kirjoittaa suoraan sähköpostilla.'),
    ('Voinko kysyä ensin hinnasta?', 'Voit. Kerro, millaista sivua mietit, niin vastaamme jo ennen demoa.'),
], need='Lomakkeen vieressä kävijä kysyy, mitä kirjoittaa ja miten tietoja käsitellään, ennen kuin lähettää.'), cur='yhteys.html',
     scripts='<script src="site.js" defer onerror="document.documentElement.classList.remove(\'js\',\'liike\')"></script>\n<script>' + open('parts/lomake.js', encoding='utf-8').read() + '</script>')

# ---------------- tietosuoja ----------------
page('tietosuoja.html', 'Tietosuojaseloste – Kaurivo', 'Kaurivon tietosuojaseloste: mitä demopyynnön tietoja käsittelemme ja miten.' + ('' if OSOITE else ' Luonnos omistajan tarkistettavaksi.'),
     phero('tekstisivu', '  <h1 class="t1h" id="h-alku">Tietosuoja\u00adseloste.</h1>' + ('' if OSOITE else '\n  <p class="lead">Luonnos omistajan tarkistettavaksi: hakasulkeissa oleva kohta täydennetään ennen julkaisua.</p>')) + faq([
    ('Kuka käsittelee tietojasi?', 'Rekisterinpitäjä on Kaarlo Kaukko (Kaurivo), ' + (OSOITE or '[Omistaja täydentää: osoite]') + '. Tietosuoja-asioissa kirjoita osoitteeseen hello@kaurivo.com.'),
    ('Mitä tietoja käsittelemme?', 'Demopyynnön tiedot: nimesi, sähköpostiosoitteesi, yrityksesi, nykyisen verkkosivusi osoitteen ja kolme tärkeintä palveluasi. Ilman sähköpostiosoitetta emme voi vastata sinulle.'),
    ('Mihin tietoja käytetään?', 'Vain demopyyntöösi vastaamiseen, demon tekemiseen ja siitä sopimiseen kanssasi.'),
    ('Millä perusteella käsittelemme tietoja?', 'Kun pyydät demoa omalle yrityksellesi, teemme pyynnöstäsi sopimusta edeltävät toimet (tietosuoja-asetuksen 6 artiklan 1 kohdan b alakohta). Kun edustat työnantajaasi, peruste on oikeutettu etumme vastata yhteydenottoosi (6 artiklan 1 kohdan f alakohta). Samat perusteet koskevat demotoiveita. Asiakaspalautteen ja palautekutsujen peruste on oikeutettu etumme parantaa palveluamme (6 artiklan 1 kohdan f alakohta).'),
    ('Miten tiedot tulevat meille?', 'Lomake lähettää tiedot FormSubmit-palvelun (Devro LABS) kautta sähköpostiimme. FormSubmit saa lomakkeen tiedot ja teknisiä tietoja, kuten IP-osoitteesi, ja se säilyttää lähetykset 30 päivää. Palvelu ei kerro, missä maassa se säilyttää tietoja, joten ne voivat siirtyä EU:n ulkopuolelle. Jos et halua käyttää lomaketta, kirjoita suoraan osoitteeseen hello@kaurivo.com.'),
    ('Mitä sähköpostipalvelua käytämme?', 'Zoho Mailia, jonka tiedot säilytetään EU:ssa. Demopyyntösi tulee sinne sähköpostina.'),
    ('Missä sivusto toimii?', 'Yhdysvaltalaisen Renderin palvelimilla. Kun avaat sivun, Render käsittelee teknisiä tietoja, kuten IP-osoitteesi, ja se on sitoutunut EU:n ja Yhdysvaltojen väliseen tietosuojakehykseen (Data Privacy Framework). Demopyyntösi ei kulje sen kautta.'),
    ('Kauanko tietoja säilytetään?', 'Poistamme demopyynnön ja demotoiveiden tiedot, kun viimeisestä yhteydenpidosta on kulunut 12 kuukautta. Asiakaspalautteen ja siihen liittyvän kutsun poistamme, kun palautteen lähettämisestä on kulunut 12 kuukautta. Jos et anna palautetta, poistamme kutsun, kun sen lähettämisestä on kulunut 12 kuukautta. Poistamme tiedot käsin.'),
    ('Mitä demotoivelomake kerää?', 'Kun olet saanut demon, voit kertoa toiveesi valmiista sivustosta lomakkeella. Saamme yrityksesi nimen, sähköpostiosoitteesi ja sen, mitä sivustolla pitää olla. Voit halutessasi kertoa myös sivuston tärkeimmän tavoitteen, mitä haluat muokata itse, säilytetäänkö nykyinen brändi, ja muut toiveesi. Käytämme tietoja lopullisen sivuston suunnitteluun ja siitä sopimiseen kanssasi. Lomake lähettää tiedot FormSubmitin kautta sähköpostiimme samalla tavalla kuin demopyynnön. Lähetyksen jälkeen selaimesi siirtyy kiitossivullemme, joka on GitHub Pages -palvelussa, ja GitHub saa silloin teknisiä tietoja, kuten IP-osoitteesi. Emme julkaise toiveitasi suositteluna, eikä lähetys ole tilaus tai lupa markkinointiin. Voit myös vastata suoraan sähköpostiin, jossa lähetimme demon.'),
    ('Mitä asiakaspalautelomake kerää?', 'Voimme pyytää palautetta vahvistetun tilauksen jälkeen. Vastaaminen on vapaaehtoista, ja lomake toimii vain henkilökohtaisella kutsulinkillä, joka vanhenee ja jota voi käyttää kerran. Saamme arvosanasi (1–5 tähteä), kommenttisi, yrityksesi nimen ja sähköpostiosoitteesi. Järjestelmä tallentaa lisäksi lähetysajan ja päättelee kommentin sanoista sen aiheen ja kiireellisyyden. Palaute liitetään kutsuun, jossa on yrityksesi nimi, sähköpostiosoitteesi ja tilauksen vahvistusaika. Tiedot tallentuvat omaan tietokantaamme Supabase-palvelussa, EU:ssa Tukholmassa. Käytämme palautetta palvelumme parantamiseen emmekä julkaise sitä ilman erillistä lupaasi.'),
    ('Käytämmekö evästeitä?', 'Emme, eikä sivustolla ole kävijäseurantaa. Esimerkkisivuilla selaimesi muistaa enintään välilehden sulkemiseen asti, että klikkasit sivuston omaa linkkiä. Fontit ja kuvat ladataan samalta palvelimelta kuin sivusto. Poikkeuksia ovat demotoive- ja asiakaspalautelomakkeen sivut ja kiitossivu: ne hakevat fontit Googlelta, joka saa silloin IP-osoitteesi, ja selaimesi muistaa niillä valitun kielen.'),
    ('Mitä oikeuksia sinulla on?', 'Sinulla on oikeus nähdä, korjata, poistaa ja siirtää tietosi sekä rajoittaa tai vastustaa niiden käsittelyä. Kirjoita meille sähköpostia. Voit myös tehdä valituksen tietosuojavaltuutetulle.'),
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
