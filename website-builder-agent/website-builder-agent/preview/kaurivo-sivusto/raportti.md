# Kaurivon sivusto: tablettihero koko sivuston ilmeeksi, 23.12.2026

Omistaja hyväksyi tablettiheron ja palvelulistan version 1. Tämä kansio korvaa hylätyn ulkoasun; pilotti `preview/kaurivo-viilto-elokuva/` ja prototyyppi `preview/kaurivo-tabletti/` ovat ennallaan vertailua varten. Aja: `python3 gen.py`.

| Hylätty | Tilalla |
|---|---|
| Kolmen kuvan ristihäivytys | 3D-tabletti (`hero.js`, `nayttamo.js`, sama kuin prototyypissä) |
| Koboltin vinoviiva ja vinot kuvakulmat | Poistettu kokonaan. Ei aksenttiväriä. |
| Numerot 1–4 | Vaiheiden nimet kasvavat kartoituksesta julkaisuun; koko kertoo järjestyksen |
| Luettelopallot | Toiminnot isoina linkkeinä, sivustotyypit niiden perässä |
| "Työnäyte"-kuva | Kuuran pöytävaraus tabletilla |
| Tekstiosioiden ulkoasu | Heron iso New Title otsikoissa, leipä vähintään 20 px, UKK ilman viivoja |
| Painike | Heron pyöristetty painike kaikkialla, puhelimella koko leveys |

Vanha ja uusi sivu ovat Työprosessissa sen vaiheen vieressä, jonka tulos ne ovat. Tekstit ovat pilotin; vain heron tekstit vaihtuivat hyväksyttyihin. Tablettikuvat: `tools/tabletit.js` (demon oma sivu samassa 3D-näyttämössä, päivämäärät poistettu).

## Mittaukset (emuloitu Chromium)
- Ensilataus etusivulla: liike 83,6 kt, pysäytyskuva 94,3–99,1 kt (raja 100). 3D 447,3 kt (raja 500). Olettaa gzipin.
- Tabletti tekstin päällä: 0 / 61 kohtaa leveyksillä 320, 390, 768, 844×390 ja 1440.
- Ei vaakavieritystä 320–1920 px, 32 linkkiä ja ankkuria kunnossa, valikko Esc ja fokus, 3D estetty → pysäytyskuva.
- Umpinainen kiinteä palkki kankaan päällä jätti Chromiumissa kankaan alareunan piirtämättä: palkki on heron kohdalla läpinäkyvä.

Omistaja hyväksyi ilmeen koko sivustolle 23.12.2026. Julkaisulupaa ei ole.

## Avoinna
- Portteja, koko sivuston lopputarkistusta ja riippumatonta arviota ei ajettu. Oikeaa puhelinta, Safaria ja Firefoxia ei testattu.
- Tietosuojaseloste: osoite puuttuu. Lause selaimen muistista kuvaa pilottia; uusi sivusto muistaa vain demosivuilla sisäisen linkin klikkauksen välilehden ajan. Lause tarkistetaan, kun osoite lisätään.
