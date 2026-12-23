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
- Ensilataus etusivulla: liike 83,9 kt, pysäytyskuva 94,4–99,3 kt (raja 100). 3D 447,3 kt (raja 500). Olettaa gzipin.
- Tabletti tekstin päällä: 0 / 61 kohtaa leveyksillä 320, 390, 768, 844×390 ja 1440.
- Ei vaakavieritystä 320–1920 px, 32 linkkiä ja ankkuria kunnossa, valikko Esc ja fokus, 3D estetty → pysäytyskuva.
- Umpinainen kiinteä palkki kankaan päällä jätti Chromiumissa kankaan alareunan piirtämättä: palkki on heron kohdalla läpinäkyvä.

Omistaja hyväksyi ilmeen koko sivustolle 23.12.2026. Julkaisulupaa ei ole.

## Korjaukset ilmeen hyväksynnän jälkeen, 23.12.2026
- **€-merkki:** New Titlen € on niin kapea, että poikkiviivat menevät umpeen. € tulee nyt Barlow Condensedista (OFL, oli jo repossa), sovitettuna numeroiden korkeuteen. Fonttitiedostoihin ei koskettu. Ladataan vain Hinnat-sivulla (22 kt).
- **Tyhjät kohdat herossa:** tekstin vaihto käynnistyy vierityksestä mutta kulkee ajassa loppuun (0,9 s). Raja pyyhkii ylhäältä alas: uusi teksti yläpuolella, vanha alapuolella. Pysähtyneellä ruudulla on aina tasan yksi kokonainen teksti. Mittarit: `tools/kuvasarja.js` (61 pysähdyskohtaa) ja `tools/vaihdot.js` (vierityksen joka ruutu, myös hypyt ja paluu); leveydet 320, 390, 768, 844×390 ja 1440.
- **Zoho EU:ssa:** omistaja vahvisti (mail.zoho.eu). Selosteen teksti oli jo oikein.

Omistaja hyväksyi €-merkin ja tekstin vaihdon 23.12.2026.

## Postiosoite vasta julkaisussa
Osoite annetaan Renderin ympäristömuuttujana `KAURIVO_OSOITE`, ei koskaan repoon. `gen.py` lukee sen julkaisun rakennuksessa, kirjoittaa sen tietosuojaselosteeseen ja poistaa Luonnos-merkinnän. Suojaukset: paikallisesti asetettu osoite pysäyttää ajon ennen kirjoitusta, ja Renderissä puuttuva osoite pysäyttää julkaisun. Samassa rakennuksessa haetaan Fontshare-fontit (new-title-bold, satoshi-variable, osoitteet `fonts/README.md`). Julkaistulla sivulla osoite on luonnollisesti julkinen. Asetuksen tallennus vaatii Renderissä uuden rakennuksen ("Save, rebuild, and deploy"); Python vähintään 3.12. Renderin ohje lupaa muuttujat rakennukseen yleisesti, muttei mainitse staattisia sivustoja erikseen: varmista ensimmäisessä rakennuksessa, ettei selosteessa lue "Luonnos". Renderin asetuksia ei ole tehty.

## Laatukierros, 23.12.2026
Ilme ja tekstit ennallaan. Lähtöpisteet otettiin ennen muutoksia. Kumpikin arvioija näki vain kuvat ja mittaukset, ei koodia eikä aiempia pisteitä. Arvio jury-taidon rubriikilla, ei Awwwardsin oma.

| | Design | Usability | Creativity | Content | Yhteensä |
|---|---|---|---|---|---|
| Ennen | 6,5 | 6 | 6,5 | 6,5 | **6,35** |
| 1. korjauskierroksen jälkeen | 7 | 6,5 | 6,5 | 6,5 | **6,7** |

Toinen kierros (alasivujen valo, demojen siirtymä) tehtiin pisteytyksen jälkeen, eikä sitä pisteytetty uudelleen.

1. **Ajoitus:** tabletti vastaa ensimmäisestä vierityspikselistä ja kääntyy hitaasti myös sivun vieriessä. Otsikon vaihdossa on 36 px:n väli, joten otsikot eivät näytä osuvan toisiinsa.
2. **Valo ja materiaalit:** pöydän valo saa värinsä sivusta, joka näytöllä on. Lasin heijastus pienenee näytön syttyessä. Pöytä sulautuu heron lopussa seuraavaan osioon. Alasivujen tablettikuvien valo ei enää katkea suoraan reunaan (CSS, kuviin ei koskettu).
3. **Sujuvuus ja terävyys:** liikkeessä enintään 2x tarkkuus, pysähtyneenä täysi. Peilikuvaa ei piirretä, kun sitä ei näe. Ruudun piirto 390x844@3x: 259 → 48 ms alussa, 241 → 117 ms nousussa, 225 → 114 ms selauksessa (ohjelmistopiirto, vain suhde on vertailukelpoinen). Näytön tekstit luetaan terävämmästä tasosta.
4. **Sivunvaihto:** raja pyyhkii ylhäältä alas 0,5 s, palkki pysyy paikallaan. Ajettiin 8/8 siirtymässä, vähennetyllä liikkeellä 0/8. Vanha selain: tavallinen lataus.
5. **Viat:** tabletti leikkautui poikki heron lopussa (Chromium, puhelin ja työpöytä). Pysäytyskuva hypähti latauksessa (CLS 0,154 → 0). `?3d=1` ohitti vähennetyn liikkeen.

Mittaukset: ensilataus liike 84,5 kt, pysäytyskuva 94,8–99,6 kt (raja 100), 3D 447,9 kt (raja 500). Tabletti ei osu tekstiin 61 kohdassa leveyksillä 320, 390, 768, 844×390 ja 1440.

Omistajan pyynnöstä sen jälkeen ("Korjaa molemmat"):
- **Hintalaskuri poistettu:** hinnat ovat oikein ensimmäisestä ruudusta alkaen.
- **Hover:** Kaurivon painike kääntyy samalla pyyhkäisyllä kuin sivunvaihto, linkkien alleviivaus vahvistuu. Demojen painikkeet, valintanapit ja Ahvenen kentät vastaavat demon omilla väreillä. Ei kosketuslaitteilla. Tarkistettu 20 kohdetta; valittu nappi pysyy ennallaan.

- **"Pyydä demo" etusivun ensinäkymässä** ("Lisää painike"): painike on ensimmäisen otsikkotekstin alla kaikissa ko'oissa. Puhelimella tabletti siirtyy sen verran alemmas; 320 px:n puhelimella se on aiempaa pienempi.

**Julkaisun valmistelut (omistajan pyyntö):**
- Jokaisella sivulla canonical-, og- ja twitter-tiedot; `gen.py` kirjoittaa myös `sitemap.xml`- ja `robots.txt`-tiedostot.
- `img/jakokuva.jpg` (`tools/jakokuva.js`): omistaja hyväksyi 24.12.2026. `404.html`: omistaja hyväksyi 24.12.2026 (ilman tablettia). Se viittaa juureen (`/site.css`), joten se ei toimi alikansiossa.
- Yhteys-lomake lähettää FormSubmitilla (`LOMAKE` gen.py:ssä, `parts/lomake.js`). Kiitos näytetään vain, kun palvelu vahvistaa lähetyksen; muuten teksti säilyy ja kävijä voi lähettää sen omasta sähköpostistaan. Ilman JavaScriptiä tavallinen lähetys. Testattu jäljitellyillä vastauksilla, **oikeaa viestiä ei ole lähetetty**, eikä vastaanottajan osoitetta ole vahvistettu FormSubmitissa.
- Tietosuojaseloste päivitetty. FormSubmitin 30 päivän säilytys on sen omasta dokumentaatiosta (23.12.2026). Ehdoissa ei kerrota säilytysmaata, eikä niistä löytynyt käsittelysopimusta.

**Tekstien tarkistus kaikilla sivuilla (omistajan pyyntö):**
- 404-sivulta poistettu tabletti; otsikko kantaa sivun yksin.
- Rivitys: johdannot, selitteet ja UKK-kysymykset jakautuvat tasaisiin riveihin, joten yksittäisiä sanoja ei jää viimeiselle riville. Sama kolmessa demossa.
- Koot: "Mitä tarvitsemme sinulta" ja "Hinnan ehdot" -selitteet 21 → 24 px leveällä, kuten vaiheiden selitteet. Tekstilinkit 21 px, kuten painikkeet.
- Peräkkäiset vaaleat osiot: kaksinkertainen väli puolitettu (Hinnat, Työprosessi, Tietosuoja, Yhteys).
- "4‒8 sivua": Satoshin ajatusviiva on 1,4 numeron levyinen, joten leipätekstissä käytetään numeroviivaa (U+2012).
- Ahven: puhelimen täysleveän painikkeen teksti keskitetty.
- Sanamuotoja, fontteja ja värejä ei muutettu.
- Yhteys-lomakkeen verkkosivukenttä hyväksyy osoitteen ilman `https://`-alkua ("yritys.fi").

## Avoinna
- Portteja ja koko sivuston lopputarkistusta ei ajettu. Oikeaa puhelinta, Safaria ja Firefoxia ei testattu.
- Tietosuojaseloste: osoite puuttuu. Lause selaimen muistista korjattiin vastaamaan uutta sivustoa (omistaja hyväksyi 23.12.2026).
