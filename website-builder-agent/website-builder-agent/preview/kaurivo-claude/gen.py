#!/usr/bin/env python3
"""Kokoaa kierroksen 14 sivut: yhteinen yläpalkki ja alatunniste + sivukohtainen sisältö.
Aja tästä kansiosta: python3 gen.py"""
import json, re
from pathlib import Path

HERE = Path(__file__).parent
K = '<path d="M106 27H211V107L106 216Z"/><path d="M30 314L324 24L454 25Z"/><path d="M208 222L293 170L452 319H296Z"/>'
NAV = [('palvelut.html', 'Palvelut'), ('prosessi.html', 'Työprosessi'), ('hinnat.html', 'Hinnat'), ('yhteys.html', 'Yhteys')]
CTA = '<a class="btn" href="yhteys.html#lomake">Pyydä oma demo</a>'
LABEL = '<figcaption class="cap" data-allow-small>Havainnekuva, kuvitteellinen yritys</figcaption>'


def nav(cur, cta=True):
    out = ''.join(f'<a href="{h}"{" aria-current=\"page\"" if h == cur else ""}>{t}</a>' for h, t in NAV)
    return out + (CTA if cta and cur != 'yhteys.html' else '')


def page(file, title, desc, main, kfly=False, faq=None):
    ld = ''
    if faq:
        ld = '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub('<[^>]+>', '', a)}} for q, a in faq]}, ensure_ascii=False) + '</script>'
    html = f'''<!doctype html>
<html lang="fi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#111315">
<link rel="icon" href="img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/archivo-latin-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#sisalto">Siirry sisältöön</a>
<header class="bar">
  <a class="logo" href="index.html" aria-label="Kaurivo, etusivu"><svg viewBox="28 22 428 300" aria-hidden="true" focusable="false">{K}</svg>Kaurivo</a>
  <nav class="nav nav-d" aria-label="Päävalikko">{nav(file)}</nav>
  <button class="menu" type="button" aria-label="Valikko" aria-expanded="false" aria-controls="valikko"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 7h18M3 12h18M3 17h18"/></svg></button>
</header>
<nav class="sheet" id="valikko" aria-label="Valikko" hidden>{nav(file)}</nav>
{'<div class="kfly" aria-hidden="true"><svg viewBox="28 22 428 300" focusable="false">' + K + '</svg></div>' if kfly else ''}
<main id="sisalto">
{main}
</main>
<footer class="foot">
  <nav class="nav" aria-label="Alatunniste"><a href="index.html">Etusivu</a>{nav('', cta=False)}<a href="tietosuoja.html">Tietosuoja</a></nav>
  <p>Kaurivo on suomalainen itsenäinen verkkosivustudio. Sivujen esimerkkiyritykset ovat kuvitteellisia, ja niiden kuvat ovat havainnekuvia.</p>
</footer>
{ld}
<script src="site.js" defer></script>
</body>
</html>
'''
    (HERE / file).write_text(html, encoding='utf-8')


def shot(src, w, h, alt, lazy=True):
    return f'<img class="shot" src="img/shots/{src}" width="{w}" height="{h}" alt="{alt}"{" loading=\"lazy\"" if lazy else ""} decoding="async">'


# ---------------- etusivu ----------------
page('index.html', 'Kaurivo – näe uusi sivusi ennen kuin päätät',
     'Kaurivo tekee pienelle yritykselle ilmaisen demon sen omista palveluista. Kiinteän tarjouksen saat vasta demon jälkeen.', f'''
<section class="m bl" id="alku" data-hold>
  <div class="stack">
    <h1 class="t" data-r>Näe uusi sivusi ennen kuin päätät.</h1>
    <p class="lead" data-r style="--i:1">Teemme ilmaisen demon yrityksesi omista palveluista, väreistä ja kuvista.</p>
    <div class="acts" data-r style="--i:2">{CTA}</div>
  </div>
</section>

<section class="m tr" id="mita">
  <div class="stack">
    <h2 class="t" data-r>Sivulle tulee se, mitä asiakkaasi tekevät.</h2>
    <p class="lead" data-r style="--i:1">Jokaiseen demoon tulee yksi asiakkaidesi oma toiminto, jota voit kokeilla.</p>
  </div>
</section>

<section class="m ml" id="mahdollisuudet" aria-label="Mitä sivulle voi tulla">
  <ul class="idx">
    <li data-r><a href="demot/kuura.html#varaus">Pöytä- ja ajanvaraus</a></li>
    <li data-r style="--i:1"><a href="demot/ahven.html#tarjous">Tarjouspyyntö</a></li>
    <li data-r style="--i:2"><a href="demot/ahven.html">Ennen ja jälkeen</a></li>
    <li data-r style="--i:3"><a href="palvelut.html#laajempi">Laajempi sivusto</a></li>
    <li data-r style="--i:4"><a href="palvelut.html#uudistus">Vanhan sivun uudistus</a></li>
    <li data-r style="--i:5"><a href="palvelut.html#yllapito">Ylläpito</a></li>
  </ul>
</section>

<section class="m br" id="demo">
  <div class="stack" style="width:min(100%,72rem)">
    <div class="pair" data-r>
      <figure>{shot('siru-vanha.webp', 966, 434, 'Ennen: kuvitteellisen kampaamon vanha sivu, sininen yläpalkki ja pieni teksti')}{LABEL}</figure>
      <figure>{shot('siru-uusi.webp', 1736, 780, 'Jälkeen: saman kampaamon demo, nimi, aukioloaika ja Varaa aika -painike')}{LABEL}</figure>
    </div>
    <h2 class="t-w in-r" data-r style="--i:1;max-width:12ch">Sama yritys, uusi sivu.</h2>
    <p class="lead in-r" data-r style="--i:2">Vasemmalla vanha sivu, oikealla demo. <a class="go" href="demot/siru.html">Avaa demo</a></p>
  </div>
</section>

<section class="m tl" id="ensin">
  <div class="stack">
    <h2 class="t" data-r>Demo ensin. Tarjous vasta sen jälkeen.</h2>
    <p class="lead" data-r style="--i:1">Demo on maksuton eikä sido sinua mihinkään. Kiinteän tarjouksen saat, kun olet nähnyt demon.</p>
    <p data-r style="--i:2"><a class="go" href="prosessi.html">Näin työ etenee</a></p>
  </div>
</section>

<section class="m br" id="aloita">
  <div class="stack">
    <h2 class="d1 t" data-r>Pyydä oma demo.</h2>
    <p class="lead" data-r style="--i:1">Kolme tärkeintä palveluasi riittää alkuun.</p>
    <div class="acts" data-r style="--i:2">{CTA}</div>
  </div>
</section>''', kfly=True)

# ---------------- palvelut ----------------
page('palvelut.html', 'Palvelut – Kaurivo',
     'Yrityssivu, laajempi sivusto, vanhan sivun uudistus ja ylläpito pienelle yritykselle.', f'''
<section class="m tl" id="alku">
  <div class="stack">
    <h1 class="t" data-r>Sivu, joka kertoo, mitä teet.</h1>
    <p class="lead" data-r style="--i:1">Suunnittelemme, kirjoitamme ja rakennamme pienen yrityksen sivut sen omista palveluista.</p>
  </div>
</section>

<section class="m" id="yrityssivu">
  <div class="split">
    <figure data-r>{shot('ahven-alku.webp', 1600, 882, 'Yrityssivun etusivu: kuvitteellisen remonttiyrityksen kylpyhuone ennen ja jälkeen')}{LABEL}</figure>
    <div class="stack">
      <h2 class="t" data-r>Yrityssivu.</h2>
      <p class="lead" data-r style="--i:1">Etusivu, palvelut ja yhteystiedot. Pienelle yritykselle, jolla ei ole omaa markkinointia.</p>
    </div>
  </div>
</section>

<section class="m" id="laajempi">
  <div class="split rev top">
    <figure data-r>{shot('ahven-jalki.webp', 1600, 774, 'Laajemman sivuston alasivu: kuvitteellisen remonttiyrityksen työnäyte vaihe vaiheelta')}{LABEL}</figure>
    <div class="stack">
      <h2 class="t" data-r>Laajempi sivusto.</h2>
      <p class="lead" data-r style="--i:1">Neljästä kahdeksaan sivua, työnäytteet ja esimerkiksi tarjouspyyntö tai ajanvaraus.</p>
    </div>
  </div>
</section>

<section class="m br" id="uudistus">
  <div class="stack" style="width:min(100%,72rem)">
    <div class="pair" data-r>
      <figure>{shot('siru-vanha.webp', 966, 434, 'Ennen: kuvitteellisen kampaamon vanha sivu')}{LABEL}</figure>
      <figure>{shot('siru-uusi.webp', 1736, 780, 'Jälkeen: saman kampaamon uudistettu sivu')}{LABEL}</figure>
    </div>
    <h2 class="t in-r" data-r style="--i:1">Vanhan sivun uudistus.</h2>
    <p class="lead in-r" data-r style="--i:2">Nimi ja värit säilyvät, kaikki muu uudistuu.</p>
  </div>
</section>

<section class="m" id="yllapito">
  <div class="split">
    <figure data-r>{shot('siru-palvelut.webp', 1600, 903, 'Ylläpidettävä palvelusivu: kuvitteellisen kampaamon palvelut, kestot ja esimerkkihinnat')}{LABEL}</figure>
    <div class="stack">
      <h2 class="t" data-r>Ylläpito.</h2>
      <p class="lead" data-r style="--i:1">Muutamme sivua, kun palvelusi, hintasi tai aukioloaikasi muuttuvat.</p>
    </div>
  </div>
</section>

<section class="m tr" id="toiminnot">
  <div class="stack">
    <h2 class="t" data-r>Jokaiseen demoon yksi oma toiminto.</h2>
    <p class="lead" data-r style="--i:1">Ravintolalle <a class="go" href="demot/kuura.html#varaus">pöytävaraus</a>, kampaamolle <a class="go" href="demot/siru.html#ajanvaraus">ajanvaraus</a>, remonttiyritykselle <a class="go" href="demot/ahven.html#tarjous">tarjouspyyntö</a> ja <a class="go" href="demot/ahven.html">ennen ja jälkeen -vertailu</a>.</p>
  </div>
</section>

<section class="m bl" id="aloita">
  <div class="stack">
    <h2 class="t" data-r>Selvitetään demolla, mikä näistä sopii sinulle.</h2>
    <div class="acts" data-r style="--i:1">{CTA}<a class="go" href="hinnat.html">Katso hinnat</a></div>
  </div>
</section>''')

# ---------------- työprosessi ----------------
page('prosessi.html', 'Työprosessi – Kaurivo',
     'Kartoitus, maksuton demo, kirjallinen tarjous ja julkaisu omaan verkkotunnukseesi.', f'''
<section class="m tl" id="alku">
  <div class="stack">
    <h1 class="t" data-r>Demo ensin. Päätös sitten.</h1>
    <p class="lead" data-r style="--i:1">Demo on ilmainen, ja kirjallinen tarjous tulee vasta sen jälkeen.</p>
  </div>
</section>

<section class="m tr step" id="kartoitus">
  <div class="stack">
    <h2 data-r>Ensin kartoitus.</h2>
    <p class="lead" data-r style="--i:1">Luemme nykyisen sivusi ja selvitämme, mitä asiakkaasi sieltä etsivät.</p>
  </div>
</section>

<section class="m bl step" id="demo">
  <div class="stack">
    <h2 data-r>Sitten demo.</h2>
    <p class="lead" data-r style="--i:1">Rakennamme etusivustasi demon omista palveluistasi ja väreistäsi. Se on maksuton.</p>
  </div>
</section>

<section class="m" id="toteutus">
  <div class="stack" style="width:100%">
    <figure data-r>{shot('kuura-ruoka.webp', 1600, 637, 'Toteutuksen alasivu: kuvitteellisen ravintolan talven ruokalista ja kaksi annoskuvaa')}{LABEL}</figure>
    <div class="split step" style="align-items:start">
      <h2 data-r>Tarjous ja loput sivut.</h2>
      <p class="lead" data-r style="--i:1">Jos demo miellyttää, saat kirjallisen kiinteän tarjouksen. Hyväksytyn tarjouksen jälkeen teemme loput sivut, kuten ruokalistan.</p>
    </div>
  </div>
</section>

<section class="m br step" id="julkaisu">
  <div class="stack">
    <h2 data-r>Lopuksi julkaisu.</h2>
    <p class="lead" data-r style="--i:1">Sivusto julkaistaan omin kuvin verkkotunnukseen, joka on omissa nimissäsi.</p>
  </div>
</section>

<section class="m" id="tarvitsemme">
  <div class="stack" style="width:100%">
    <h2 class="t" data-r>Mitä tarvitsemme sinulta.</h2>
    <dl class="dl">
      <div data-r><dt>Kuvat</dt><dd>Yrityksestä, töistä ja tiloista.</dd></div>
      <div data-r style="--i:1"><dt>Tekstit</dt><dd>Palvelusi omin sanoin. Muistiinpanot riittävät alkuun.</dd></div>
      <div data-r style="--i:2"><dt>Yhteystiedot</dt><dd>Sähköposti, puhelin ja osoite.</dd></div>
      <div data-r style="--i:3"><dt>Verkkotunnus</dt><dd>Omissa nimissäsi. Kulut näet hintasivulta.</dd></div>
    </dl>
  </div>
</section>

<section class="m tl" id="sitoumus">
  <div class="stack">
    <h2 class="t" data-r>Demo ei sido sinua mihinkään.</h2>
    <div class="acts" data-r style="--i:1">{CTA}<a class="go" href="hinnat.html">Hinnat ja ehdot</a></div>
  </div>
</section>''')

# ---------------- hinnat ----------------
FAQ_H = [
    ('Miksi sivuillanne ei ole asiakasreferenssejä?', 'Esimerkit ovat demoja kuvitteellisille yrityksille. Emme väitä asiakkaita tai tuloksia, joita emme voi todentaa.'),
    ('Kuinka kauan projekti kestää?', 'Se riippuu laajuudesta ja siitä, kuinka valmiina kuvat ja tekstit ovat. Aikataulu sovitaan ennen aloitusta.'),
    ('Voinko ottaa yhteyttä, vaikka en tiedä vielä mitä tarvitsen?', 'Totta kai. Lyhyt kuvaus yrityksestäsi ja nykyisestä sivustasi riittää.'),
    ('Näkyykö yritykseni Googlessa?', 'Rakennamme sivut hakukoneiden ymmärtämällä rakenteella. Sijoituksia tai kävijämääriä ei voi luvata.'),
]
faq_html = lambda f: '\n'.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in f)

page('hinnat.html', 'Hinnat – Kaurivo',
     'Yrityssivu alkaen 990 €, laajempi sivusto 1 900–3 500 €. Hinnat ilman arvonlisäveroa, kiinteä tarjous demon jälkeen.', f'''
<section class="m tl" id="alku">
  <div class="stack">
    <h1 data-r aria-label="Yrityssivu alkaen 990 euroa"><span class="d1" style="display:block;font-size:clamp(84px,17vw,300px);line-height:.86">990&nbsp;€</span></h1>
    <p class="lead" data-r style="--i:1"><strong>Yrityssivu alkaen.</strong> Etusivu, palvelut ja yhteystiedot.</p>
  </div>
</section>

<section class="m br" id="laajempi">
  <div class="stack">
    <p class="d" data-r style="font-size:clamp(56px,10.4vw,190px);line-height:.88">1&nbsp;900–<br>3&nbsp;500&nbsp;€</p>
    <p class="lead" data-r style="--i:1"><strong>Laajempi sivusto.</strong> 4–8 sivua, työnäytteet ja oma päivitys.</p>
  </div>
</section>

<section class="m tr" id="yksilollinen">
  <div class="stack">
    <h2 class="t" data-r>Lisätoiminnot sovitaan etukäteen.</h2>
    <p class="lead" data-r style="--i:1">Ajanvaraus, verkkokauppa, integraatiot ja animaatio hinnoitellaan kirjallisesti ennen työn alkua.</p>
  </div>
</section>

<section class="m" id="ehdot">
  <div class="stack" style="width:100%">
    <h2 class="t" data-r>Hinnan ehdot.</h2>
    <dl class="dl">
      <div data-r><dt>+&nbsp;alv</dt><dd>Hinnat ilman arvonlisäveroa.</dd></div>
      <div data-r style="--i:1"><dt>Demon jälkeen</dt><dd>Kiinteä kirjallinen tarjous, kun olet nähnyt demon.</dd></div>
      <div data-r style="--i:2"><dt>10–30&nbsp;€/v</dt><dd>Verkkotunnus omissa nimissäsi.</dd></div>
      <div data-r style="--i:3"><dt>5–20&nbsp;€/kk</dt><dd>Palvelintila omissa nimissäsi.</dd></div>
    </dl>
  </div>
</section>

<section class="m" id="ukk">
  <div class="split rev top">
    <h2 class="t" data-r>Usein kysyttyä.</h2>
    <div class="faq" data-r style="--i:1">
{faq_html(FAQ_H)}
    </div>
  </div>
</section>

<section class="m bl" id="aloita">
  <div class="stack">
    <h2 class="t" data-r>Hinta selviää demon jälkeen.</h2>
    <div class="acts" data-r style="--i:1">{CTA}</div>
  </div>
</section>''', faq=FAQ_H)

# ---------------- yhteys ----------------
FAQ_Y = [
    ('Mitä lomakkeeseen kannattaa kirjoittaa?', 'Lyhyt kuvaus yrityksestäsi, nykyisestä sivustasi ja tavoitteistasi riittää.'),
    ('Miten lähetettyjä tietoja käsitellään?', 'Vain pyyntöösi vastaamiseen. Viesti lähtee sähköpostiohjelmastasi vasta, kun lähetät sen.'),
    ('Voinko kysyä ensin hinnasta?', 'Voit. Kerro, millaista sivua mietit, niin vastaamme jo ennen demoa.'),
]
page('yhteys.html', 'Pyydä oma demo – Kaurivo',
     'Kerro yrityksestäsi, niin teemme siitä ilmaisen demon. Kolme tärkeintä palveluasi riittää alkuun.', f'''
<section class="m tl" id="alku">
  <div class="split rev top">
    <div class="stack">
      <h1 class="t" data-r>Kerro, mitä teet. Me teemme demon.</h1>
      <p class="lead" data-r style="--i:1">Kolme tärkeintä palveluasi riittää alkuun.</p>
    </div>
    <form class="ask" id="lomake" data-r style="--i:2" action="mailto:hello@kaurivo.com" method="post" enctype="text/plain" aria-label="Demopyyntö">
      <div class="f2">
        <div class="f"><label for="nimi">Nimi</label><input id="nimi" name="nimi" autocomplete="name" required></div>
        <div class="f"><label for="sposti">Sähköposti</label><input id="sposti" name="sposti" type="email" autocomplete="email" required></div>
      </div>
      <div class="f2">
        <div class="f"><label for="yritys">Yritys</label><input id="yritys" name="yritys" autocomplete="organization" required></div>
        <div class="f"><label for="sivu">Nykyinen verkkosivu, jos on</label><input id="sivu" name="sivu" type="url" inputmode="url" placeholder="https://"></div>
      </div>
      <div class="f"><label for="palvelut">Kolme tärkeintä palveluasi</label><textarea id="palvelut" name="palvelut" required></textarea></div>
      <label class="chk"><input type="checkbox" name="lupa" required> <span>Ymmärrän, että tietoja käytetään vain pyyntööni vastaamiseen. <a href="tietosuoja.html">Tietosuojaseloste</a></span></label>
      <button class="btn" type="submit">Lähetä demopyyntö</button>
      <p>Painike avaa sähköpostisi valmiilla viestillä. Viesti lähtee vasta, kun lähetät sen.</p>
    </form>
  </div>
</section>

<section class="m br" id="sahkoposti">
  <div class="stack">
    <h2 class="t" data-r>Suoraan sähköpostilla.</h2>
    <p data-r style="--i:1"><a class="mail" href="mailto:hello@kaurivo.com">hello@kaurivo.com</a></p>
    <p class="lead" data-r style="--i:2">Lomakkeen ja sähköpostin viestit tulevat samaan osoitteeseen.</p>
  </div>
</section>

<section class="m tl" id="jalkeen">
  <div class="stack">
    <h2 class="t" data-r>Kun viesti on lähtenyt.</h2>
    <p class="lead" data-r style="--i:1">Luemme kertomasi ja nykyisen sivusi. Teemme etusivustasi demon ja kerromme, kun se on valmis. Tarjous tulee vasta demon jälkeen.</p>
  </div>
</section>

<section class="m" id="kysyttya">
  <div class="split rev top">
    <h2 class="t" data-r>Usein kysyttyä.</h2>
    <div class="faq" data-r style="--i:1">
{faq_html(FAQ_Y)}
    </div>
  </div>
</section>''', faq=FAQ_Y)

# ---------------- tietosuoja ----------------
FAQ_T = [
    ('Kuka käsittelee tietojasi?', 'Rekisterinpitäjä on [Omistaja täydentää: yrityksen nimi, Y-tunnus ja osoite]. Tietosuoja-asioissa tavoitat meidät <a href="yhteys.html#sahkoposti">yhteyssivun sähköpostiosoitteesta</a>.'),
    ('Mitä tietoja käsittelemme?', 'Demopyynnön tiedot: nimesi, sähköpostiosoitteesi, yrityksesi, nykyisen verkkosivusi osoitteen ja kolme tärkeintä palveluasi.'),
    ('Mihin tietoja käytetään?', 'Vain demopyyntöösi vastaamiseen ja demon tekemiseen. Käsittelyn peruste: [Omistaja täydentää: peruste].'),
    ('Miten tiedot tulevat meille?', 'Lomake ei lähetä mitään itse. Painike avaa oman sähköpostisi valmiilla viestillä, ja tiedot tulevat meille vasta, kun lähetät sen. Sähköpostipalvelumme: [Omistaja täydentää: palvelu ja sijainti].'),
    ('Kauanko tietoja säilytetään?', '[Omistaja täydentää: säilytysaika ja poistotapa].'),
    ('Käytämmekö evästeitä?', 'Emme. Sivustolla ei ole evästeitä eikä kävijäseurantaa, ja fontit ja kuvat tulevat omalta palvelimeltamme.'),
    ('Mitä oikeuksia sinulla on?', 'Voit pyytää nähdä, korjata tai poistaa tietosi kirjoittamalla meille <a href="yhteys.html#sahkoposti">sähköpostia</a>. Voit myös tehdä valituksen tietosuojavaltuutetulle.'),
]
page('tietosuoja.html', 'Tietosuojaseloste – Kaurivo',
     'Miten Kaurivo käsittelee demopyynnön tietoja.', f'''
<section class="m tl" id="alku" style="min-height:auto">
  <div class="stack">
    <h1 class="t" data-r>Tietosuoja&shy;seloste.</h1>
    <p class="lead" data-r style="--i:1">Luonnos omistajan tarkistettavaksi: hakasulkeissa olevat kohdat täydennetään ennen julkaisua.</p>
  </div>
</section>
<section class="m" id="seloste" style="min-height:auto;padding-top:0">
  <div class="split rev top">
    <h2 class="t" data-r>Tietosi ja niiden käyttö.</h2>
    <div class="faq" data-r style="--i:1">
{faq_html(FAQ_T)}
    </div>
  </div>
</section>''', faq=FAQ_T)
print('ok')
