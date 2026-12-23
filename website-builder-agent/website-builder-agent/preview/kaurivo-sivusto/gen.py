# Kaurivon sivusto: tablettihero ja palvelujuliste (omistaja hyväksyi 23.12.2026). Aja: python3 gen.py (kansiossa preview/kaurivo-sivusto)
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
L = dict(l.split('\t') for l in open('tools/leveydet.tsv', encoding='utf-8').read().splitlines())  # rivin leveys / kirjainkoko (tools/leveydet.js)

# Sivunvaihto: oltava sivun omassa <head>-osassa ennen tyylitiedostoa, muuten siirtymä ajetaan vain satunnaisesti. Vähennetty liike ja vanhat selaimet: tavallinen sivunlataus.
SIIRTYMA = '<style>@view-transition{navigation:auto}@media(prefers-reduced-motion:reduce){@view-transition{navigation:none}}</style>'


def nav(cur):
    a = ''.join(f'<a href="{h}"{" aria-current=\"page\"" if h == cur else ""}>{t}</a>' for h, t in NAV)
    # Yhteyssivulla lomake on jo ensimmäisessä näkymässä: toinen kehotus samaan paikkaan olisi turha.
    return a + ('' if cur == 'yhteys.html' else '<a class="btn" href="yhteys.html">Pyydä demo</a>')


def faq(qs, need='Kävijä kysyy nämä ennen kuin pyytää demoa; vastaus sivulla säästää yhteydenoton.'):
    items = ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in qs)
    ld = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in qs]}
    return f'''<section class="sec faq-sec" id="ukk" data-section="S11" data-need="{html.escape(need)}" aria-labelledby="h-ukk">
  <h2 class="t2 rise" id="h-ukk">Usein kysyttyä.</h2>
  <div class="faq">{items}</div>
</section>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>'''


def tabletti(nimi, alt, cls=''):
    """Tabletti samasta 3D-näyttämöstä kuin hero (tools/tabletit.js, siru: heron pysäytyskuva). Vain tummalla pohjalla."""
    iso = 900 if nimi == 'tabletti' else 1100
    n = nimi if nimi == 'tabletti' else nimi + '-tabletti'
    return f'''<figure class="tab {cls}"><img src="img/{n}-700.webp" srcset="img/{n}-700.webp 700w, img/{n}-{iso}.webp {iso}w" sizes="(max-width: 899px) 92vw, 560px" width="560" height="720" alt="{alt}" loading="lazy" decoding="async"><figcaption>{LABEL}</figcaption></figure>'''


def kasvu(pre=''):
    """Työn vaiheet yhtenä kasvuna: järjestys luetaan koosta, ei numeroista."""
    v = [('kartoitus', 'Kartoitus'), ('demo', 'Demo'), ('toteutus', 'Tarjous'), ('julkaisu', 'Julkaisu')]
    return '<div class="kasvu"><ol aria-label="Työn vaiheet">' + ''.join(f'<li><a href="{pre}#{i}">{n}</a></li>' for i, n in v) + '</ol></div>'


def nimi(*rivit):
    """Palvelun nimi täyttää palstan reunasta reunaan ilman JavaScriptiä."""
    return ''.join(f'<span style="--l:{L[r]}">{r} </span>' for r in rivit)


def jako(fn, title, desc):
    """Hakukone- ja jakotiedot: sivun oma otsikko ja kuvaus, ei uusia tekstejä."""
    url = f'{SIVUSTO}/{"" if fn == "index.html" else fn}'
    og = {'title': title, 'description': desc, 'type': 'website', 'url': url, 'locale': 'fi_FI', 'site_name': 'Kaurivo', 'image': f'{SIVUSTO}/img/jakokuva.jpg', 'image:width': 1200, 'image:height': 630, 'image:alt': 'Tabletti, jonka näytöllä on kuvitteellisen kampaamon verkkosivu'}
    return f'\n<link rel="canonical" href="{url}">\n' + '\n'.join(f'<meta property="og:{k}" content="{v}">' for k, v in og.items()) + '\n<meta name="twitter:card" content="summary_large_image">'


def page(fn, title, desc, main, cur=None, extra_head='', early_head='', scripts='<script src="site.js" defer></script>', bone=False):
    out = f'''<!doctype html>
<html lang="fi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{SIIRTYMA}{early_head}{'<meta name="robots" content="noindex">' if fn == '404.html' else jako(fn, title, desc)}
<link rel="preload" href="fonts/new-title-bold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css">
<script>document.documentElement.classList.add('js')</script>{extra_head}
</head>
<body>
<a class="skip" href="#sisalto">Siirry sisältöön</a>
<header role="banner" class="bar{' on-bone' if bone else ''}" id="bar">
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
    if fn == '404.html':  # näkyy missä tahansa osoitteessa, joten viittaukset alkavat juuresta
        out = re.sub(r'(href|src|srcset)="(?!#|/|https?:|mailto:)', r'\1="/', out).replace(', img/', ', /img/')
    open(fn, 'w', encoding='utf-8').write(out)


def phero(kind, tone, inner, attrs=''):
    return f'''<section class="phero {tone} {kind}" id="alku" aria-labelledby="h-alku"{attrs}>
{inner}
</section>'''


# ---------------- etusivu ----------------
page('index.html', 'Kaurivo – verkkosivut ravintoloille, kampaamoille ja remonttiyrityksille',
     'Kaurivo tekee yrityksellesi ilmaisen demon omista palveluistasi, väreistäsi ja kuvistasi. Näet uuden sivun ennen kuin päätät.',
     open('parts/hero.html', encoding='utf-8').read() + f'''
<section class="sec night mita" id="mita" aria-labelledby="h-mita">
  <div>
    <h2 class="t2 rise" id="h-mita">Sivulle tulee se, mitä asiakkaasi tekevät.</h2>
    <p class="lead rise">Jokaiseen demoon tulee yksi asiakkaidesi oma toiminto, jota voit kokeilla.</p>
    <ul class="can">
      <li class="iso-l"><a href="{DEMO}kuura.html#varaus">Pöytävaraus</a></li><li class="iso-l"><a href="{DEMO}siru.html#ajanvaraus">Ajanvaraus</a></li><li class="iso-l"><a href="{DEMO}ahven.html#tarjous">Tarjouspyyntö</a></li><li class="iso-l"><a href="{DEMO}ahven.html">Ennen ja jälkeen</a></li>
      <li><a href="palvelut.html#laajempi">Laajempi sivusto</a></li><li><a href="palvelut.html#uudistus">Vanhan sivun uudistus</a></li><li><a href="palvelut.html#yllapito">Ylläpito</a></li>
    </ul>
  </div>
  {tabletti('kuura', 'Pöytävaraus kuvitteellisen ravintolan demossa: päivä, seurue ja aika')}
</section>
<section class="sec" id="ensin" aria-labelledby="h-ensin">
  <h2 class="t2 rise" id="h-ensin">Demo ensin. Tarjous vasta sen jälkeen.</h2>
  <p class="lead rise">Demo on maksuton eikä sido sinua mihinkään. Kiinteän tarjouksen saat, kun olet nähnyt demon.</p>
  {kasvu('prosessi.html')}
  <p><a class="go" href="prosessi.html">Näin työ etenee</a></p>
</section>
<section class="sec night end" id="aloita" aria-labelledby="h-aloita">
  <h2 class="t2 rise" id="h-aloita">Pyydä oma demo.</h2>
  <p class="lead rise">Kolme tärkeintä palveluasi riittää alkuun.</p>
  <p><a class="btn" href="yhteys.html">Pyydä demo</a></p>
</section>''',
     extra_head=open('parts/hero-head.html', encoding='utf-8').read(),
     scripts='<script src="site.js" defer></script>\n<script type="importmap">{"imports":{"three":"./vendor/three.module.min.js"}}</script>\n<script>if(document.documentElement.classList.contains("liike")){var s=document.createElement("script");s.type="module";s.src="hero.js";document.body.append(s)}</script>')

# ---------------- palvelut ----------------
page('palvelut.html', 'Palvelut – Kaurivo', 'Kaurivo suunnittelee, kirjoittaa ja rakentaa pienen yrityksen sivut sen omista palveluista: yrityssivu, laajempi sivusto, uudistus ja ylläpito.',
     phero('hakemisto', 'night', '''  <div class="ph-t">
    <h1 class="t1" id="h-alku">Sivu, joka kertoo, mitä teet.</h1>
    <p class="lead">Suunnittelemme, kirjoitamme ja rakennamme pienen yrityksen sivut sen omista palveluista.</p>
  </div>
  <ul class="svc" aria-label="Palvelut tällä sivulla">
    <li><a href="#yrityssivu">Yrityssivu</a></li><li><a href="#laajempi">Laajempi sivusto</a></li><li><a href="#uudistus">Vanhan sivun uudistus</a></li><li><a href="#yllapito">Ylläpito</a></li>
  </ul>
  ''' + tabletti('ahven', 'Yrityssivun etusivu kuvitteellisen remonttiyrityksen demossa: kylpyhuone ennen ja jälkeen, nimi ja Pyydä tarjous -painike')) + f'''
<section class="sec" id="vertailu" aria-labelledby="h-vertailu">
  <h2 class="kysymys" id="h-vertailu">Mikä näistä sopii sinulle?</h2>
  <ul class="juliste">
    <li class="ala" id="yrityssivu"><h3>{nimi('Yrityssivu')}</h3><p>Etusivu, palvelut ja yhteystiedot.</p></li>
    <li id="laajempi"><h3>{nimi('Laajempi', 'sivusto')}</h3><p>4\u2060–\u20608 sivua, työnäytteet ja tarjouspyyntö tai ajanvaraus.</p></li>
    <li id="uudistus"><h3>{nimi('Vanhan sivun', 'uudistus')}</h3><p>Nimi ja värit säilyvät, muu uudistuu.</p></li>
    <li class="ala" id="yllapito"><h3>{nimi('Ylläpito')}</h3><p>Muutokset, kun palvelut, hinnat tai aukioloajat muuttuvat.</p></li>
  </ul>
</section>
<section class="sec night" id="toiminnot" aria-labelledby="h-toiminnot">
  <h2 class="t2 rise" id="h-toiminnot">Jokaiseen demoon yksi oma toiminto.</h2>
  <p class="lead rise">Ravintolalle pöytävaraus, kampaamolle ajanvaraus, remonttiyritykselle tarjouspyyntö ja ennen ja jälkeen <span style="white-space:nowrap">-vertailu</span>.</p>
  <p class="acts rise"><a class="go" href="{DEMO}kuura.html#varaus">Kokeile pöytävarausta</a> <a class="btn" href="yhteys.html">Pyydä demo</a></p>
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
  ''' + kasvu()) + f'''
<section class="sec night walk" id="vaiheet" aria-labelledby="h-vaiheet">
  <h2 class="t2 rise" id="h-vaiheet">Vanhasta sivusta uuteen.</h2>
  <ol class="steps">
    <li id="kartoitus"><div><h3 class="nm">Kartoitus</h3><p>Luemme nykyisen sivusi ja selvitämme, mitä asiakkaasi etsivät.</p></div>
      <figure class="vanha"><img src="img/siru-vanha.webp" width="1932" height="798" alt="Kuvitteellisen kampaamon vanha sivu: sininen yläpalkki, linkkilista ja pieni teksti" loading="lazy" decoding="async"><figcaption>{LABEL}</figcaption></figure></li>
    <li id="demo"><div><h3 class="nm">Demo</h3><p>Teemme etusivustasi maksuttoman demon omista palveluistasi.</p></div>
      {tabletti('tabletti', 'Samalle kampaamolle tehty demo: nimi ja kuva salongista')}</li>
    <li id="toteutus"><div><h3 class="nm">Tarjous</h3><p>Jos demo miellyttää, saat kiinteän kirjallisen tarjouksen.</p></div></li>
    <li id="julkaisu"><div><h3 class="nm">Julkaisu</h3><p>Sivusto julkaistaan verkkotunnukseen, joka on omissa nimissäsi.</p></div></li>
  </ol>
</section>
<section class="sec need" id="tarvitsemme" aria-labelledby="h-tarvitsemme">
  <h2 class="t2 rise" id="h-tarvitsemme">Mitä tarvitsemme sinulta.</h2>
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
<section class="sec night end" id="sitoumus" aria-labelledby="h-sitoumus">
  <h2 class="t2 rise" id="h-sitoumus">Demo ei sido sinua mihinkään.</h2>
  <p><a class="btn" href="yhteys.html">Pyydä demo</a></p>
</section>
''', cur='prosessi.html', bone=True)

# ---------------- hinnat ----------------
page('hinnat.html', 'Hinnat – Kaurivo', 'Yrityssivu alkaen 990 € ja laajempi sivusto 1 900–3 500 €. Hintoihin ei lisätä arvonlisäveroa. Kiinteä kirjallinen tarjous demon jälkeen.',
     phero('hintapari', 'night', '''  <div class="pp">
    <div>
      <h1 class="t1" id="h-alku"><span role="img" aria-label="Hinnat: 990 €">990 €</span></h1>
      <p class="lead">Yrityssivu alkaen. Etusivu, palvelut ja yhteystiedot.</p>
    </div>
    <div id="laajempi">
      <p class="t1"><span role="img" aria-label="1 900–3 500 €">1 900–3 500 €</span></p>
      <p class="lead">Laajempi sivusto. 4–8 sivua, työnäytteet, tarjouspyyntö tai ajanvaraus ja oma päivitys.</p>
    </div>
  </div>''') + f'''
<section class="sec split" id="yksilollinen" aria-labelledby="h-yksilollinen">
  <div class="txt"><h2 class="t2 rise" id="h-yksilollinen">Lisätoiminnot sovitaan etukäteen.</h2>
  <p class="lead rise">Verkkokauppa, integraatiot ja animaatio hinnoitellaan kirjallisesti ennen työn alkua.</p></div>
  <figure class="kuva"><img src="img/kuura-ikkunapoyta.webp" width="1493" height="640" alt="Katettu pöytä kahdelle kuvitteellisessa ravintolassa" loading="lazy" decoding="async"><figcaption>{LABEL}</figcaption></figure>
</section>
<section class="sec need" id="ehdot" aria-labelledby="h-ehdot">
  <h2 class="t2 rise" id="h-ehdot">Hinnan ehdot.</h2>
  <dl class="need-l rise-list">
    <div><dt>Arvonlisävero</dt><dd>Hintoihin ei lisätä arvonlisäveroa.</dd></div>
    <div><dt>Demon jälkeen</dt><dd>Kiinteä kirjallinen tarjous, kun olet nähnyt demon.</dd></div>
    <div><dt><span role="img" aria-label="10–30 €/v">10–30 €/v</span></dt><dd>Verkkotunnus omissa nimissäsi.</dd></div>
    <div><dt><span role="img" aria-label="5–20 €/kk">5–20 €/kk</span></dt><dd>Palvelintila omissa nimissäsi.</dd></div>
  </dl>
</section>
<section class="sec night end" id="aloita" aria-labelledby="h-aloita">
  <h2 class="t2 rise" id="h-aloita">Lopullinen hinta selviää demon jälkeen.</h2>
  <p><a class="btn" href="yhteys.html">Pyydä demo</a></p>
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
  <form class="ask" action="''' + LOMAKE + '''" method="post" aria-labelledby="h-alku">
    <input type="hidden" name="_subject" value="Demopyyntö Kaurivon sivuilta"><input type="hidden" name="_template" value="table"><input type="hidden" name="_captcha" value="false"><input type="hidden" name="_url" value="''' + SIVUSTO + '''/yhteys.html">
    <div hidden><label>Jätä tyhjäksi <input name="_honey" tabindex="-1" autocomplete="off"></label></div>
    <div class="f2">
      <div class="f"><label for="nimi">Nimi</label><input id="nimi" name="nimi" autocomplete="name" required></div>
      <div class="f"><label for="sposti">Sähköposti</label><input id="sposti" name="email" type="email" autocomplete="email" required></div>
    </div>
    <div class="f2">
      <div class="f"><label for="yritys">Yritys</label><input id="yritys" name="yritys" autocomplete="organization" required></div>
      <div class="f"><label for="sivu">Nykyinen verkkosivu, jos on</label><input id="sivu" name="nykyinen_sivu" type="url" inputmode="url" placeholder="https://"></div>
    </div>
    <div class="f"><label for="palvelut">Kolme tärkeintä palveluasi</label><textarea id="palvelut" name="palvelut" required></textarea></div>
    <label class="chk"><input type="checkbox" id="lupa" required> <span>Ymmärrän, että tietoja käytetään vain pyyntööni vastaamiseen. <a href="tietosuoja.html">Tietosuojaseloste</a></span></label>
    <button class="btn" type="submit" aria-describedby="lahetys-ohje">Lähetä pyyntö</button>
    <p id="lahetys-ohje">Pyyntö lähtee meille FormSubmit-lomakepalvelun kautta.</p>
    <p class="tila" id="tila" role="status" tabindex="-1" hidden></p>
  </form>''', ' data-need="Demopyyntö on sivuston ainoa yhteydenottotapa, joten lomake kysyy vain demoon tarvittavat tiedot."') + '''
<section class="sec night split" id="jalkeen" aria-labelledby="h-jalkeen">
  <div class="txt"><h2 class="t2 rise" id="h-jalkeen">Kun viesti on lähtenyt.</h2>
  <p class="lead rise">Luemme kertomasi ja nykyisen sivusi. Teemme etusivustasi demon ja kerromme, kun se on valmis. Tarjous tulee vasta demon jälkeen.</p></div>
  <img class="odottaa" src="img/odottaa-700.webp" srcset="img/odottaa-700.webp 700w, img/odottaa-1100.webp 1100w" sizes="(max-width: 899px) 90vw, 560px" width="560" height="500" alt="" loading="lazy" decoding="async">
</section>
<section class="sec" id="kaarlo" aria-labelledby="h-kaarlo">
  <h2 class="t2 rise" id="h-kaarlo">Hei, olen Kaarlo.</h2>
  <p class="lead rise">Vastaan itse jokaiseen yhteydenottoon ja olen mukana ensimmäisestä demosta julkaisuun asti.</p>
</section>
''' + faq([
    ('Mitä lomakkeeseen kannattaa kirjoittaa?', 'Lyhyt kuvaus yrityksestäsi, nykyisestä sivustasi ja tavoitteistasi riittää.'),
    ('Miten lähetettyjä tietoja käsitellään?', 'Vain pyyntöösi vastaamiseen. Lomakkeen viesti tulee meille FormSubmit-palvelun kautta. Voit myös kirjoittaa suoraan sähköpostilla.'),
    ('Voinko kysyä ensin hinnasta?', 'Voit. Kerro, millaista sivua mietit, niin vastaamme jo ennen demoa.'),
], need='Lomakkeen vieressä kävijä kysyy, mitä kirjoittaa ja miten tietoja käsitellään, ennen kuin lähettää.'), cur='yhteys.html', bone=True,
     scripts='<script src="site.js" defer></script>\n<script>' + open('parts/lomake.js', encoding='utf-8').read() + '</script>')

# ---------------- tietosuoja ----------------
page('tietosuoja.html', 'Tietosuojaseloste – Kaurivo', 'Kaurivon tietosuojaseloste: mitä demopyynnön tietoja käsittelemme ja miten.' + ('' if OSOITE else ' Luonnos omistajan tarkistettavaksi.'),
     phero('tekstisivu', 'bone', '  <h1 class="t1" id="h-alku">Tietosuoja\u00adseloste.</h1>' + ('' if OSOITE else '\n  <p class="lead">Luonnos omistajan tarkistettavaksi: hakasulkeissa oleva kohta täydennetään ennen julkaisua.</p>')) + faq([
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
], need='Lomake kerää nimen ja sähköpostin, joten käsittelyn kuvaus kuuluu sivustolle lain ja luottamuksen vuoksi.').replace('Usein kysyttyä.', 'Tietosi ja niiden käyttö.'), cur=None, bone=True)
# ---------------- 404 (tekstiehdotus, odottaa omistajan hyväksyntää) ----------------
page('404.html', 'Sivua ei löytynyt – Kaurivo', 'Sivua ei löytynyt.',
     phero('hakemisto', 'night', '''  <div class="ph-t">
    <h1 class="t1" id="h-alku">Tätä sivua ei löytynyt.</h1>
    <p class="lead">Osoitteessa voi olla kirjoitusvirhe, tai sivu on poistettu.</p>
    <p class="acts"><a class="btn" href="index.html">Palaa etusivulle</a></p>
  </div>
  <img class="odottaa" src="img/odottaa-700.webp" srcset="img/odottaa-700.webp 700w, img/odottaa-1100.webp 1100w" sizes="(max-width: 899px) 90vw, 560px" width="560" height="500" alt="">'''))

# ---------------- hakukoneille ----------------
SIVUT = ['', 'palvelut.html', 'prosessi.html', 'hinnat.html', 'yhteys.html', 'tietosuoja.html']
open('sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{SIVUSTO}/{s}</loc></url>\n' for s in SIVUT) + '</urlset>\n')
# Vanhan sivuston säilyvät kansiot pysyvät estettyinä. /demot/ ei: estettynä hakukone ei näkisi sivujen noindex-merkintää.
open('robots.txt', 'w').write('User-agent: *\nAllow: /\n' + ''.join(f'Disallow: /{k}/\n' for k in ['admin', 'demo-review', 'feedback', 'thanks', 'demos', 'owner-previews', 'lab']) + f'\nSitemap: {SIVUSTO}/sitemap.xml\n')
print('ok')
