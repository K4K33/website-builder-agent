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

## Lopputarkistus 24.12.2026
**Korjattu:** pääsivuilta puuttui selainvälilehden kuvake (`img/favicon.svg` oli olemassa, mutta sitä ei käytetty). Demojen "Takaisin Kaurivoon" -linkin kosketusalue 23 → 29 px, ja demon ilmoituspalkki on nimetty alue ruudunlukijalle.

**Toimivuus, kaikki läpi:** axe 4.14 (WCAG 2.2 AA ja hyvät käytännöt) 9 sivulla ja 2 leveydellä 0 vikaa; näppäimistö ja näkyvä kohdistus; valikko ja Esc; UKK; ei vaakavieritystä 320–1920; linkit; ilman JavaScriptiä; ei ulkoisia pyyntöjä; konsoli puhdas; CLS enintään 0,020; latausrajat; lomake jäljitellyillä vastauksilla; demojen varaus, ajanvaraus, liukusäädin ja tarjouspyyntö; hover; sivunvaihdot.

**Portit (ajettu yksitellen, portteja ei muutettu): kokonaistulos FAIL, 5 porttia 18:sta läpi** (demo_shots, demo_variety, load, no_forms, proof). Muut kaatuvat. Syyt:
- *Merkinnät puuttuvat:* hero_dna, design_notes, signature ja experience k vaativat merkintöjä ja muistiinpanoja, joita tälle sivustolle ei ole tehty.
- *Hyväksytty ilme poikkeaa aiemmasta säännöstä:* otsikoiden porrastus ja kasvavat vaihenimet (page_hierarchy, typography_hierarchy, composition, details), kovat värinvaihdot ja 16 px havainnekuvamerkintä (layout_rules), tyhjä tila ja kaksi painiketta (page_rules), tekstimäärä (text_stage), tabletin valo (decor_shadow), valikon 21 px:n painike (raja 24) sekä puuttuva hampurilaisvalikko leveällä (nav_menu).
- *Muuta:* sähköpostiosoite näkyy kolme kertaa (Yhteys kerran, tietosuojaseloste kahdesti), ja "FormSubmit-lomakepalvelun" jakautuu yhdysmerkin kohdalta. Kumpaakaan ei muutettu.
- Porttien kontrasti-, ylivuoto- ja konsolirivit menivät läpi. page_rules keskeytyi omaan aikarajaan; puuttuneet neljä sivua leveydellä 1920 ajettiin erikseen.

**Tila 24.12.2026: HOLD** (julkaistu 30.12.2026 omistajan päätöksellä, ks. "Julkaisu kaurivo.comiin"). Riippumaton arvio tehtiin tälle versiolle, ks. alla. `demo_origin_gate` ja `release_safety` vaativat konseptikuvat, riippumattoman arvion ja julkisen osoitteen, eikä niitä ajettu.

**Huomio demosta:** Sirun ajanvaraus tarjoaa kuluvalle päivälle myös jo menneitä kellonaikoja.

## Riippumaton arvio 24.12.2026: 6,85
Uusi arvioija, joka näki vain kuvat ja mittaukset (3D ohjelmistopiirrolla). Design 7,0, Usability 7,0, Creativity 6,5, Content 6,5. Edellinen 6,7 on eri arvioijalta, joten pieni ero ei ole mitattu parannus. Pisteet koskevat versiota ennen alla olevia korjauksia.

**Itsenäiset viat (hyväksytty ilme ei muutu):**
1. Etusivu vaihtuu pysäytyskuvaan vasta latauksen jälkeen, jos laite ei pysty 3D:hen: sisältö hypähtää (CLS 0,256, oma mittaus, ei arvioijan).
2. Kaksirivisissä väliotsikoissa kirjaimet koskettavat ("Lopullinen/selviää").
3. Siru: irrallinen "·" yhteenvedossa puhelimella, menneet kellonajat ja joulupäivä varattavissa, kohdistuskehys heikko tummalla palkilla. Demoista puuttuu "Siirry sisältöön" -linkki.
4. Logolla ei ole hover-vastetta.
5. Hinnat-UKK: pilkku puuttuu ("en tiedä vielä, mitä tarvitsen").
6. Etusivun otsikkotieto 72 merkkiä (suositus 70).

**Korjattu omistajan luvalla ("Korjaa itsenäiset viat"):** 1–5. 3D-tuki kokeillaan ennen ensimmäistä kuvaa (CLS 0,256 → alle 0,001). Osio-otsikoiden riviväli 0,92 → 1. Siru ja Kuura tarjoavat aikoja huomisesta, kun ovet ovat jo auki, ja kiinteät pyhät puuttuvat valinnoista (liikkuvat pyhät eivät ole mukana). Kohta 6 jäi: otsikko on hyväksytty teksti, ja lyhennys vaatii omistajan valinnan.

Riviväli paljasti myös vanhan mittausvian: ruudulla jo olevat kohdat mitattiin ennen kirjainten latautumista, joten Hinnat-sivun kappale odotti näkymättömänä (1440 × 900). Korjattu tiedostossa site.js. Portit ajettiin ennen tätä viimeistä korjausta: 5 läpi, 13 kaatuu kuten ennen, eikä muita uusia vikoja.

**Toimintotestin tulkinta:** 9 riviä kaatuu, samat kuin ennen korjauksia. Kahdeksan johtuu testin tavasta suurentaa teksti (kerroin tulee kahdesti, eli noin 400 %), ja yksi odottaa Yhteys-sivun valikkoon viittä linkkiä, vaikka siellä on tarkoituksella neljä. Sivut eivät veny yli leveydellä 320.

**Omistajan päätettävät (muuttaisivat hyväksyttyä):** etusivun tabletti sammuksissa ensinäkymässä; toinen tyhjä tabletti Yhteys-sivulla; Työprosessin kaksi viimeistä vaihetta ilman kuvaa; palvelujen selitteet kaukana otsikoista; leveä €-merkki; Hinnat-sivun ravintolakuva; esimerkkien taustatarinat.

**Omistajan valinta tableteista ("Etusivu B, Yhteys C"):** etusivun tabletissa on demo heti (aloituskuva 9 → 17 kt, ensilataus 92,6 kt), ja nousuliike säilyi. Yhteys-sivulta poistui tyhjä tabletti; kuvatiedostot img/odottaa-* jäivät talteen käyttämättöminä. Kaarlon teksti siirrettiin otsikon alle ("Siirrä Kaarlon teksti"), jotta sama asettelu ei toistu kolmesti; composition-portin 3 uutta riviä poistuivat.

**Ei korjata:** otsikoiden vaihto näkyy kuvassa kesken 0,9 s pyyhkäisyn, joka on hyväksytty liike. Demojen jakotiedot: demot ovat noindex. Ruutunopeus 9/35 on ohjelmistopiirrosta; oikea puhelin mittaamatta.

## Ei palkkimaisuutta: Tausta A, Alku B, Aika B (24.12.2026)
Omistajan palaute ja valinnat. Aiemmat kohdat tummista ja vaaleista osioista, 3D-herosta, tablettiriveistä ja hampurilaisvalikosta ovat vanhentuneet.

**Rakenne:** koko sivustolla yksi kiinteä rapattu seinä (`tools/tausta.py` → `img/yo-*.webp`), jonka valo liikkuu vierittäessä. Sisältö häipyy seinään ennen yläpalkkia. Neljä linkkiä ylhäällä 320 px asti; etusivulla ne tulevat esiin alkukohtauksen jälkeen.
- Etusivu ja Työprosessi: `kohtaus.js` laskee kohtaukset vierityskohdasta ja seuraa niitä pehmeästi molempiin suuntiin. Ilmestymiset (`site.js`) tapahtuvat kerran.
- Palvelut: tabletissa on oikea Ahven-demo (iframe, haetaan latauksen jälkeen). Heron linkkilista poistui, koska sama luettelo on heti alla.
- Hinnat: asteikko 990‒3 500 €. Viiva piirtyy; luvut ovat oikein ensimmäisestä ruudusta.
- Ilman liikettä vaiheet ovat allekkain kuvineen.

**Nimetty poikkeus (omistajan valinta "alku B"): alun kameran vetäytyminen.** Vetäytymisen aikana valokuvan ja tabletin reuna ulottuu hetken koko ruudun leveydelle. Siksi layout_rules A2 kaatuu etusivulla leveydellä 390 liikkeen kanssa. Mittauskohta vaihtelee ajosta toiseen. Porttia ei muutettu.

**Tarkistettu:** layout_rules: viisi sivua läpi, etusivulla vain nimetty poikkeus (vanha sivu: 15 kovaa vaihtoa). nav_menu läpi (320, 390, 768, 1440, `--style inline`). axe 9 sivua × 2 leveyttä: 0 vikaa. Ei vaakavieritystä 320‒1920. Tabletin veto ja vieritys hiirellä, kosketuksella ja näppäimistöllä. Hinnat joka ruudulla. Sama kohtaus alas ja ylös. CLS enintään 0,0004. Ensilataus 93,4 kt, sen jälkeen enintään 182,6 kt. Sisältö näkyy ilman JavaScriptiä.

**Kaatuvat portit:** page_rules (tyhjä tila, piilotetut linkit alussa, `data-hero`-merkinnät; ajo keskeytyi aikarajaan 1920 px:n kohdalla), page_hierarchy, composition, typography_hierarchy ja details (porrastettu palvelulista). Syyt: suuret vaiheotsikot, useat samankokoiset otsikot ja väljyys. Portteja ei muutettu. Riippumaton arvio: ks. alla.

**Omistajan hyväksymät uudet tekstit (24.12.2026):** "Varaus tai tarjouspyyntö suoraan sivulta." ja sen kappale, "Paljonko sivu maksaa?", "Vedä kahvaa kuvassa ja vieritä sivua."

**Demolupaus ensinäkymään (omistajan valinta 24.12.2026, "Lisää lause A"):** "Saat ensin maksuttoman demon."

**Käyttämättä jäi (ei poistettu):** `hero.js`, `nayttamo.js`, `vendor/`, `tools/leveydet.*` ja vanhat tablettikuvat.

## Riippumaton arvio uudesta ilmeestä 24.12.2026: 6,9
Uusi arvioija, kuvat ja mittaukset kuudelta sivulta (etusivu, Palvelut, Työprosessi, Hinnat, Yhteys, 404). Design 7,0, Usability 7,0, Creativity 6,5, Content 7,0. Edellinen 6,85 oli eri arvioijalta ja eri ilmeestä: ero ei ole mitattu parannus. Arvio ei ole Awwwardsin. Arvioijalla oli taustalla projektin yleisohjeet, joten arvio ei ollut täysin sokea; koodia tai aiempia pisteitä sille ei annettu. Tietosuojaa, demosivuja ja liikkeen tuntumaa ei arvioitu.

**Omat viat (tarkistettu kuvista):**
1. Aikajanassa on kohtia, joissa vaiheen otsikko on jo poissa eikä seuraava näy vielä (Kartoitus → Demo, Demo → Tarjous).
2. Tarjouspaperi ja puhelin kulkevat etenemisviivan ja havainnekuvamerkinnän päältä.
3. Tekstilinkkien ja valikon hover on heikko.
4. Pysäytetyssä versiossa Tarjous ja Julkaisu ovat ilman kuvaa.
5. Tabletin demossa kohdistus ei näy mittauksen mukaan kolmessa kohdassa (ei tarkistettu käsin).
6. Kuuran jakotiedot (demo on noindex), etusivun otsikkotieto 72 merkkiä, koristekuvien mitat.

**Korjattu omistajan luvalla ("Korjaa itsenäiset viat", 24.12.2026):** pisteet koskevat versiota ennen näitä.
1. Vaiheen teksti vaihtuu kokonaan, kun vaiheen esine tulee esiin. Mihin tahansa vieritys pysähtyy, täsmälleen yksi vaihe on luettavissa (mitattu 31–61 kohdasta, 2 sivua × 2 leveyttä).
2. Esineet nousevat etenemisviivan takaa, eivät peitä viivaa, nimiä eikä merkintää. Paperi ei peitä vaihetekstiä (25 kohtaa, 2 sivua × 6 kokoa); puhelimessa se poistuu sivulle.
3. Valikon viiva piirtyy vasemmalta, ja tekstilinkki täyttyy samalla kääntyvällä värillä kuin painike. Vain hiirellä.
4. Pysäytetyssä versiossa Tarjouksella ja Julkaisulla on kuva olemassa olevasta aineistosta.
5. Tabletin demossa kohdistus näkyi kolmessa neljästä tarkistetusta kohdasta; ennen/jälkeen-kuvan kehys jäi osin reunan ja kuvan alle, nyt se näkyy kokonaan.
6. Demoilla on jakotiedot omista otsikoistaan ja kuvauksistaan (noindex säilyi). Koristekuvilla on mitat. Etusivun 72 merkin otsikkotieto jäi: hyväksytty teksti.
Omistaja hyväksyi korjatun aikajanan 24.12.2026 ("Aikajana kelpaa").
Lisäksi logo väistyy pysäytetyllä etusivulla, kun otsikko vierii sen kohdalta. Ensilataus 94,1 kt, sen jälkeen 182,6 kt (ilman liikettä 248,9 kt).

**Omistajan päätettävät:** linkit näkyviin jo alussa (nyt vasta alkuvierityksen jälkeen, omistajan pyynnöstä); sama aikajana kahdella sivulla (omistajan pyynnöstä); Hinnat-sivun ravintolakuva; tekstipainotteiset alasivut; Kaarlon esittely ja kuva; logo ja demopainike puhelimen kiinteään palkkiin.

**Ei vikoja:** etusivun "piilotettu teksti" on yläpalkin painike ennen vieritystä. Sarkain ei jää jumiin Yhteys- eikä Palvelut-sivulla (testattu).

## Omistajan hyväksymä suunnitelma: tabletti alkuun, liikkuvat sivukortit (24.12.2026)
**Muutettu**
1. Etusivu alkaa tabletista tummalla pöydällä (3D, pysäytyskuva `img/poyta.webp`). Pesutuolin valokuva poistui alusta kokonaan, myös latauksen ja vähennetyn liikkeen ajaksi. Kamera kaartaa tabletin ylle, pöydän valo liikkuu ja sivu jatkuu näytön läpi. Ilman 3D:tä sama matka tehdään kuvalla.
2. Palvelut: vierityksen ohjaama karuselli, viisi Salonki Sirun pienoissivua.
3. Pakettitekstit: "Etusivu, palvelut, yhteystiedot ja kuvasi." ja "4‒8 sivua ja esimerkiksi ajanvaraus tai tarjouspyyntö." Palvelut, Hinnat ja UKK yhtenäiset. "Työnäytteet" ja Hinnat-sivun "oma päivitys" poistuivat. Hinnat ennallaan.
4. Hinnat rullaavat kerran. Fontti Familjen Grotesk Bold, 18 merkkiä, 2,5 kt (`fonts/hinta-bold.woff`). Oikeat luvut ovat HTML:ssä.
5. Aikajana etenee syvyyssuunnassa vaiheesta toiseen.
6. Havainnekuvamerkinnät eivät enää mene tekstien päälle.

**Nimetty poikkeus:** karusellin pienoissivut ovat omistajan hyväksymä poikkeus korttikieltoon. Aiempi poikkeus "alun kameran vetäytyminen" ei ole enää voimassa: layout_rules menee läpi kaikilla kuudella sivulla.

**Tarkistettu (Chromium, emuloitu):** layout_rules ja nav_menu läpi. axe 9 sivua × 2 leveyttä: 0 vikaa. Tekstien päällekkäisyys 5 sivua × 2 leveyttä, liike ja pysäytetty: ei osumia. Sama kohtaus alas ja ylös. CLS enintään 0,012. Ensilataus: etusivu 95,8 kt, Palvelut 91,1, Työprosessi 90,4, Hinnat 88,2; sen jälkeen enintään 440 kt. Sisältö näkyy ilman JavaScriptiä.

**Kaatuvat portit (ennen → nyt):** composition 21 → 22, page_hierarchy 101 → 101, typography_hierarchy 23 → 28, details 12 → 8. Uudet rivit johtuvat pääosin pienoissivujen teksteistä ja kuvista sekä etusivun alun merkkimäärästä. Portteja ei muutettu.

**Ei testattu:** oikea puhelin, Safari, Firefox, sulavuus oikealla näytönohjaimella. Muita portteja ei ajettu.

**Omistaja hyväksyi version** ("Uusi versio kelpaa"). Hyväksyntä koskee ilmettä, ei julkaisua.

**Käyttämättä jäi (ei poistettu):** `img/alku.webp`, `img/siru-pesu-alku.webp`, `hero.js`.

## Ei toistoa, kaksi loppua (omistajan hyväksymä suunta, 24.12.2026)
**Muutettu**
1. Salonki Siru näkyy vain etusivun alun tabletissa. Sen jälkeen tulevat Ravintola Kuura (kokeiltava pöytävaraus) ja Remontti Ahven (kokeiltava tarjouspyyntö). Mitään ei lähetetä eikä tallenneta.
2. Aikajana on vain Työprosessi-sivulla, ja sen kaikki näytöt ovat Ahvenen. Etusivulle jäi linkki "Näin työ etenee".
3. Palvelut: korttikaruselli ja kokeiltava tabletti ovat Kuuran. Liike säilyi. Hinnoissa lukee "Esimerkkihinnat".
4. Alun sukellus ei himmene: tabletti jää kirkkaana ja kokonaan näkyviin, ja seuraava otsikko nousee sen alta.
5. Tarjous: demon neljä sivua kutistuvat yksitellen riveiksi, ja "Kiinteä hinta, kirjallisena" lukittuu lopuksi. Ei summia.
6. Loput: etusivulla tyhjä tabletti syttyy ("Sinun yrityksesi"), Työprosessissa neljä asiaa lentää tablettiin ja siitä rakentuu sivu.
7. Pienoissivujen ja aikajanan tyylit ovat omassa tiedostossaan (`sivut.css`), jota etusivu ei lataa.

**Tarkistettu (Chromium, emuloitu):** jokainen sivu 390 ja 1440 px, liikesivut useassa vierityskohdassa välivaiheineen; lisäksi 320, 360, 768 ja 844 × 390. layout_rules ja nav_menu läpi. axe 9 sivua × 2 leveyttä: 0 vikaa. CLS enintään 0,020. Sama kohtaus alas ja ylös (kerran ilmestyvät tekstit jäävät näkyviin). Varaus ja tarjouspyyntö hiirellä, varaus myös näppäimistöllä: ei lähetyksiä, ei tallennusta. Vähennetty liike ja versio ilman JavaScriptiä luettavia.

**Lataus (ensilataus / sen jälkeen enintään, kt):** etusivu 98,6 / 470,5; Palvelut 98,4 / 354,6; Työprosessi 98,7 / 151,4; Hinnat 88,2 / 66,3. Mittauspalvelin (`tools/lataus.py`) vastaa nyt toistuviin hakuihin kuten kaurivo.com (ETag, `max-age=0`; otsakkeet tarkistettu). Ilman tätä Palvelut-sivu laskettiin 580 kt:ksi, koska samat kuvat ja fontti haettiin kahdesti kokonaan (sivu ja upotettu demo). Yli 500 kt:n raja siis alittuu vain, jos julkaisupalvelin lähettää ETagin.

**Kaatuvat portit (ennen → nyt):** composition 22 → 21, page_hierarchy 101 → 101, typography_hierarchy 28 → 28, details 8 → 8 (samat rivit). Heikkeni: Ahven esiintyy Työprosessissa 19 kertaa (raja 3) ja Kuura koko sivustolla 9 kertaa (raja 6); molemmat seuraavat pyynnöstä. Uusia osioväliä koskevia rivejä tulee Työprosessin kokoamiskohtauksesta (−248 ja −291 px) ja etusivun lopusta (178 px, raja 144): kiinnitetyt kohtaukset limittyvät tarkoituksella, eikä mikään mene päällekkäin ruudulla. Parani: Siru-toistot ja etusivun aikajanan rivit poistuivat. Portteja ei muutettu.

**Ei testattu:** oikea puhelin, Safari, Firefox, sulavuus oikealla näytönohjaimella.

**Huomioitavaa:** Kuuran esimerkkiaukiolo alkaa klo 16, mutta laajemmassa sivustossa on lounassivu; lounasaikoja ei keksitty (omistaja antoi ajat myöhemmin, ks. alla). Osoitekentässä lukee lomakkeen esimerkki "yritys.fi". Vanhat Siru-kuvat jäivät levylle, mitään ei poistettu.

**Omistaja hyväksyi version** ("Uusi versio kelpaa"). Hyväksyntä koskee ilmettä, ei julkaisua.

## Neljä korjausta omistajan palautteesta (24.12.2026)

1. **Etusivun alku:** pituus 1,5 näytöllistä vieritystä (osio 200lvh ja sen loppu, jossa tabletti poistuu ja seuraava otsikko tulee). Kamera liikkuu koko matkan lähes tasaisesti, ja tabletti kääntyy, oikenee ja kasvaa 85 prosenttiin ruudun korkeudesta (puhelimella leveys rajaa). Teksti on poissa ennen 25 %:n kohtaa. Näyttöä ei himmennetä.
2. **Kuuran ja Ahvenen kokeilut:** kumpikin on yrityksen oman sivun näköinen pienoissivu (omistajan nimeämä poikkeus korttikieltoon). Vahvistus tulee pienoissivulle samaan kohtaan ilman asettelun muutosta. Tietoja ei lähetetä eikä tallenneta.
3. **Tarjous-vaihe:** yksi valkoinen asiakirja. Edellinen sivu kutistuu riviksi, ja seuraava kasvaa vapautuvaan tilaan, joten sivut eivät voi mennä päällekkäin. Hinta tulee alareunaan. "Mitä tarvitsemme" -kohdassa otsikko ja painikerivi nousevat paikalleen näytön sisällä.
4. **Kuuran aukiolot:** "Lounas ti–pe 11–14" etusivulla, korteissa, tabletissa ja demosivulla. Iltavuoro ja pöytävarauksen ajat on nimetty illaksi, joten varausajat 16.30–20.30 eivät ole ristiriidassa lounaan kanssa.

**Verrattuna hyväksyttyyn versioon (FAIL-rivit):** layout_rules 0 → 0, nav_menu 0 → 0, details 8 → 8, composition 21 → 21 (yksi ajo antoi 19, kolme lopullisen version ajoa 21), page_hierarchy 101 → 100, **typography_hierarchy 28 → 32 (heikkeni)**: tarjousasiakirjan mustat tekstit ja otsake lasketaan omiksi tekstitasoikseen. Portteja ei muutettu. axe 0 rikkomusta. CLS enintään 0,02. Ensilataus enintään 99,5 kt ja muu enintään 470,5 kt.

**Ei testattu:** oikea puhelin, Safari, Firefox, sulavuus oikealla näytönohjaimella.

**Omistaja hyväksyi korjatun version** ("Korjattu versio kelpaa"). Hyväksyntä koskee ilmettä, ei julkaisua.

## Tabletin asento ei hyppää hitaalla laitteella (25.12.2026)

**Vika:** hitaalla laitteella 3D vaihtui still-kuvaan kesken näkyvän kohtauksen, ja suoristuva tabletti palasi vinoon. Sama tapahtui toisin päin, jos 3D valmistui vasta, kun kävijä oli jo vierittänyt.

**Korjaus (`kohtaus.js`):** vaihto odottaa molempiin suuntiin, kunnes kumpikaan tabletti ei näy tai alku on lähtöasennossa, joka on kuvassa ja 3D:ssä sama. Hidas laite laskee sillä välin tarkkuutta, alimmillaan noin puoleen. Piirtoala piirretään heti uudelleen tarkkuuden vaihduttua. WebGL-yhteyden katkeaminen vaihtaa yhä heti. Työprosessissa ja muilla sivuilla ei ole 3D:tä, joten vika ei koske niitä.

**Testattu (Chromium, SwiftShader):** 1440×900 ja 390×844, alas ja ylös, hidas laite, `?3d` ja myöhässä valmistuva 3D; lisäksi sivun loppu ja WebGL-katkos (1440). Portit, axe ja CLS ennallaan. Ensilataus enintään 99,7 kt. **Ei testattu:** oikea hidas laite, oikea puhelin, Safari ja Firefox.

## Julkaisukunto (25.12.2026, ei julkaistu)

**Tehty:** kolme tekstikorjausta (`gen.py`, sama teksti FAQ-datassa), `julkaise.sh`, `tools/tarkista.py`, `ohjaukset.csv` ja päivitetty `julkaisusuunnitelma.md`. Julkaisuversiossa viittaukset alkavat juuresta, koska Render palvelee `hinnat.html`-tiedoston myös osoitteessa `/hinnat/`.

**Testattu:** rakennus puhtaassa kloonissa testiosoitteella (osoite ei päätynyt repoon), 13 rikottua kopiota sekä epäonnistunut fontin haku ja puuttuva kansio pysäyttivät rakennuksen. `dist/` tarjoiltuna 390 ja 1440 px: kuusi sivua, 404, `/hinnat/` ja kolme demoa ilman virheitä tai ulkoisia pyyntöjä, 18 ohjausta perille, 284 säilyvää tiedostoa samoja kuin `docs/kaurivo/`. Kuvavertailu edelliseen versioon: vain tekstimuutokset ja selosteen osoite. Ensilataus enintään 99,7 kt. **Ei testattu:** Render itse, lomakkeen lähetys, Safari, Firefox ja oikea puhelin.

**Lisäys 25.12.2026:** selosteeseen kohdat demotoive- ja asiakaspalautelomakkeesta (tosiasiat vanhasta selosteesta, lomakkeiden koodista ja Supabasen asetuksista, asiakastietoja avaamatta), kaksi tekstikorjausta, demotoiveiden vastaanottajaksi hello@kaurivo.com julkaisuversiossa ja ohjaus, joka korjaa kolmen vanhan demon tyylit. Tarkistus vertaa nyt kaikki 284 vanhaa tiedostoa alkuperäisiin. 16 rikottua kopiota pysäytti rakennuksen. Lomakkeita ei lähetetty. Avoimet asiat: `julkaisusuunnitelma.md`, kohta 9.

## Viimeistely (26.12.2026, ei julkaistu)

Ulkoasu, rakenne ja tekstien sisältö ennallaan. Jokainen kohta on oma commitinsa.

| Kohta | Korjattu |
|---|---|
| Animaatiot | Valikko ja yläreunan pinta vasta pöydän häivyttyä, kova reuna tabletilla pystyssä, logon ja valikon päällekkäisyys puhelimella; Kuuran sali lähestyy (ennen loittoni); tarjousasiakirjan seuraava sivu tulee pehmeästi; "Mitä tarvitsemme" korostaa vain lentävän palan otsikon; hinnan lopullinen luku ei välähdä ennen rullausta |
| Puhelin 360 ja 390 px | Rivinvaihdot (väliviivat, aukioloajat, yksinäiset sanat) |
| Firefox ja WebKit | Lomakkeen kuittaus vieritetään näkyviin, valintalistan nuoli ja vihjetekstin kontrasti samat kaikissa |
| Nopeus | Näkymätön koeruutu mittaa laitteen ennen 3D:tä: oikea tarkkuus heti, liian hidas jää kuvaan (`tools/koeruutu.js`). Kommentit lyhyemmiksi. |
| Asettelu | Sirun palvelun nimi ja hinta menivät päällekkäin 761–1199 px:n leveydellä; valmiin kylpyhuoneen kuva tarkemmasta tiedostosta leveillä tarkoilla näytöillä |
| Oikoluku | "Tältä kampaamon sivu voisi näyttää", "niiden annetaan kuivua", "Poikkeuksia ovat", GDPR-viittausten muoto, "Remontti Ahven" myös esimerkkisivulla |

**Mitattu hidastetulla puhelinprofiililla** (390×844 @3x, 1,6 Mbit/s, 150 ms, prosessori 4x hitaampi, kolmen ajon mediaani, ennen → nyt): etusivun vieritys 21 → 43 kuvaa/s ohjelmallisella piirrolla, pisin ruutu 250 → 133 ms; LCP 0,53–0,84 s ja CLS enintään 0,010 joka sivulla, ennallaan. Ensilataus enintään 99,8 kt (raja 100), sen jälkeen enintään 491,5 kt (raja 500).

**Testattu:** Chromium, Firefox 155 ja WebKit 26.6 (Playwright), 360–2560 px, alas ja ylös, vähennetty liike, ilman JavaScriptiä ja ilman 3D:tä. Rakennus puhtaassa kloonissa ja 16 rikottua kopiota. Portit lähtötasossa: `layout_rules` 0, `nav_menu` 0, `details` 8, `composition` 21, `page_hierarchy` 100, `typography_hierarchy` 32, axe 0. **Ei testattu:** Render, oikea puhelin, oikea Safari ja lomakkeen oikea lähetys. Firefoxissa ei ollut 3D:tä testikoneella, eikä se tue sivunvaihdon pyyhkäisyä: sivu vaihtuu ilman sitä.

**Väitteet ja lupaukset:** omistaja vastasi niihin 26.12.2026, ks. seuraava kohta.

## Kaurivo päätähdeksi, Ahven uusiksi, hinnat (26.12.2026, ei julkaistu)

Omistajan kolme korjausta. **Omistaja hyväksyi etusivun** ("Etusivu kelpaa", 26.12.2026, versio 0569f42a). Hyväksyntä koskee ilmettä, ei julkaisua.

| Kohta | Muutettu |
|---|---|
| Etusivu | Tabletti pöydällä säilyi. Kameran liike päättyy nyt Kaurivon oman viestin viereen, eikä Salonki Siru saa omaa ruutua eikä kasva: se vie koko liikkeen ajan noin 7–11 % ruudusta, saman verran kuin pöydällä (mitattu 390 ja 1440 px). Sen jälkeen: mitä teemme, miten demo toimii, esimerkit, hinta ja demopyyntö. Kuura ja Ahven ovat yksi osio, joka mahtuu yhteen tietokoneen ruutuun (1440×900: 689 / 832 px). Kokeilulomakkeet poistuivat etusivulta; ne ovat demoissa. |
| Ahven | Ennen ja jälkeen -säädin täyttää ensimmäisen ruudun, otsikko ja "Pyydä tarjous" ovat kuvan päällä alhaalla. "Työvaiheet" ja "Työnäyte" ovat yksi osio, jossa iso kuva vaihtuu vinolla pyyhkäisyllä. Koko sivu on yhtä tummaa tilaa. |
| Hinnat | "Lopullinen hinta, päälle ei lisätä arvonlisäveroa." hintojen vieressä etusivulla ja Hinnat-sivulla, hinnan ehdoissa ja hakukonekuvauksessa. Summat ennallaan. Jakokuvassa ei ole hintaa. Otsikko "Lopullinen hinta selviää demon jälkeen." on nyt "Tarkka hinta selviää demon jälkeen.", jottei se ole ristiriidassa uuden lauseen kanssa (omistaja: "Vaihda otsikko", 26.12.2026). |
| Palvelut | "Kokeile toimintoa jo demossa." ja "Toiminto tulee mukaan, jos sivusi tarvitsee sellaisen." Uusi kysymys "Voinko muokata sivua itse?": molemmissa paketeissa. |

**Uudet etusivun lauseet:** "Suunnittelemme, kirjoitamme ja rakennamme sivusi.", "Lähtökohtana ovat omat palvelusi, värisi ja kuvasi.", "Teemme demon etusivustasi. Näet sen ennen kuin päätät. Tarjous tulee vasta sen jälkeen." ja "Jos sivusi tarvitsee toiminnon, voit kokeilla sitä jo demossa." Ne sanovat samat asiat kuin aiemmin hyväksytyt tekstit.

**Matkalla löytyi ja korjattiin:** iso hinta kasvatti sivua 24–49 px, kun numerot rullasivat (nyt 0 px); säädin jäi nopeassa vedossa kädestä jälkeen (nyt enintään 6 px); iso hinta leikkautui reunasta, jos hintafontti puuttui. Tämän kierroksen ensimmäinen `layout_rules`-ajo mittasi tyhjää sivua väärän polun takia ja näytti turhaan läpäisseeltä. Ajettiin uudelleen oikealla polulla.

**Testattu:** 360, 390, 768 ja 1440 px kuvakaappauksista katsoen, lisäksi säädin kooilla 320×568–1440×900. Chromium, Firefox ja WebKit (Playwright): säädin hiirellä ja näppäimistöllä, esimerkkikuvien klikkaus ja näppäimistö. Sormi testattu vain Chromiumin emulaatiossa. Vähennetty liike, ilman JavaScriptiä ja ilman 3D:tä. Koskemattomat sivut (prosessi, yhteys, tietosuoja, 404, Kuura, Siru) pikselilleen ennallaan. Rakennus puhtaassa kloonissa onnistui, ja rakennuksen tarkistuksen omat testit menivät läpi (17 / 17).

| Portti | Ennen | Nyt |
|---|---|---|
| `layout_rules` (seitsemän sivua ja Ahven; 404 julkaisukansiosta) | 0, demoja ei mitattu | 0 |
| `nav_menu`, `demo_variety`, axe (yhdeksän sivua) | 0 | 0 |
| `details` / `composition` | 8 / 25 | 8 / 24 |
| `page_hierarchy` / `typography_hierarchy` | 108 / 32 | 104 / 25 |

Ensilataus / sen jälkeen, kt (rajat 100 / 500): etusivu 98,3 / 382,9, Palvelut 98,7 / 354,8, Työprosessi 98,9 / 151,4, Hinnat 87,3 / 66,3.

**Ei testattu:** Render, oikea puhelin, oikea Safari eikä lomakkeen lähetys. **Jäi ennalleen:** Kuuran ja Sirun demojen taustanvaihdot (`layout_rules` 9 ja 12 riviä; poistettu seuraavassa kohdassa), Työprosessin Ahven-kuvat ovat vanhassa vaaleassa ilmeessä (päivitetty 27.12.2026), ja Ahvenen kuvat ovat 1344 px leveitä, joten ne ovat isolla tarkalla näytöllä hieman pehmeitä.

**Omistajan vahvistamat lupaukset (26.12.2026):** demo ei sido; kiinteä kirjallinen tarjous demon jälkeen ja loput sivut vasta hyväksynnän jälkeen; lisätoiminnot kirjallisesti ennen työn alkua; hintakysymykseen vastataan jo ennen demoa; laajemmassa sivustossa 4–8 sivua; verkkotunnus ja palvelintila asiakkaan nimissä; "suomalainen itsenäinen verkkosivustudio"; tekstit ja kuvat voi päivittää itse molemmissa paketeissa; ei alv-rekisterissä; toiminto demoon vain tarvittaessa.

Aiemmin vahvistettu: hinnat 990 € ja 1 900–3 500 €, juoksevat kulut ja ajanvarauksen sisältyminen laajempaan sivustoon (23.12.2026), Kaarlon esittely (23.12.2026), maksuton demo ensin (24.12.2026) ja tietojen säilytysajat (26.12.2026).

**Ehdotettu, ei valittu, joten tekstiä ei muutettu:** ylläpidosta sovitaan erikseen; myös logo säilyy uudistuksessa; lomake mainitsee demon tekemisen, kuten seloste; "verkkotunnukseen" → "verkkotunnuksessa".

## Kuura ja Siru ilman kaistaleita (26.12.2026, ei julkaistu)

Omistaja: "Poista kaistaleet". Kuvat, tekstit ja kummankin oma ilme säilyivät. **Omistaja hyväksyi demot** ("Demot kelpaavat", 29.12.2026, versio 564b2c1e). Hyväksyntä koskee ilmettä, ei julkaisua.

| Sivu | Muutettu |
|---|---|
| Kuura | Koko sivu on yksi tumma talvi-ilta. Ikkunapöydän kuva alkaa ylälaidasta ja sulaa sivun väriin; huomautus, nimi, aukiolo, varauspainike ja havainnekuvamerkintä ovat samassa näkymässä. Yläraita, varauksen oma tausta ja alatunnisteen viiva poistuivat. |
| Siru | Koko sivu on yksi vaalea salonki. Tumma yläraita, tumma varausosio ja alatunnisteen tausta poistuivat. Valittu palvelu, päivä ja aika näkyvät luumulla. Aloitus ennallaan. |
| Palvelut | Tabletin oikeasta reunasta poistui vaalea viiva: latauksen aikainen tausta kuulsi Kuuran reunasta. |

Kuurasta korjattiin samalla: suljettujen päivien teksti erottuu (6,96:1 → 8,1:1), vierityspalkki on tumma, kellonaika ei katkea 320 px:n puhelimella ja henkilömäärä näkyy myös ilman JavaScriptiä.

| Portti (Kuura ja Siru) | Ennen | Nyt |
|---|---|---|
| `layout_rules` | 9 ja 12 | 0 ja 0 |
| `demo_variety`, `portfolio`, `decor_shadow`, axe | 0 | 0 |
| `composition`, `typography_hierarchy`, `page_hierarchy`, `details`, `text_stage` yhteensä | 87 | 86 |

Nuo 86 riviä ovat vanhoja ja koskevat muuta kuin kaistaleita: porrastetut kuvat ilman merkintää, lomakkeen ja listojen neljä tekstitasoa, kuvien `data-mood`-perustelut ja osioiden pienten rivien määrä. Niitä ei korjattu.

**Testattu:** 360, 390, 768 ja 1440 px kuvakaappauksista katsoen, lisäksi aloitus kooilla 320×568–2560×1440. Aloituksen tekstien kontrasti pikseleistä vähintään 8:1 (Kuura) ja 6:1 (Siru). Varaus hiirellä ja näppäimistöllä Chromiumissa, Firefoxissa ja WebKitissä; WebKit piilottaa kohdistuskehyksen nuolinäppäimen jälkeen, kuten ennenkin. Suljettu päivä ja aukiolopäivä, vähennetty liike ja ilman JavaScriptiä. Palvelut-sivun tabletti kahdessa koossa ja lataus 98,7 / 355,2 kt. Rakennus puhtaassa kloonissa ja sen omat testit (17 / 17).

**Ei testattu:** oikea puhelin, oikea Safari eikä Render. Kuuran aloituskuva on 640 px korkea ja näkyy puhelimella nyt isompana, joten se on tarkalla näytöllä hieman pehmeämpi kuin ennen (suurennos noin 2, sama kuin tarkalla kannettavalla).

## Puhelimen viat (27.12.2026, ei julkaistu)

Omistaja: "Korjaa puhelimen viat. Ulkoasu ja tekstit pysyvät samoina." Omistaja hyväksyi nämä osana koko versiota 29.12.2026.

| Vika | Korjaus |
|---|---|
| Työprosessi: vaiheen vaihtuessa kaksi tekstiä päällekkäin | Vanha teksti on kokonaan poissa, ennen kuin uusi alkaa näkyä. Sama korjaus "Mitä tarvitsemme" -kohtaan, aikajanaan, Palvelujen pakettiteksteihin ja etusivun alkuun. |
| Tabletissa ja tarjouksessa vanha Ahven-demo | Kuvat ovat nykyisestä demosta: Ennen/Jälkeen-aloitus, Työvaiheet (Purku, Laatoitus) ja tarjouspyyntö. Tarjouksen rivejä on kolme: Ennen ja jälkeen, Työvaiheet, Tarjouspyyntö (ennen neljä). |
| Tyhjä näkymä Demo- ja Tarjous-vaiheen välissä | Seuraava kuva tulee esiin, ennen kuin edellinen poistuu. Sama myös Kartoitus→Demo ja Tarjous→Julkaisu. |
| Hintojen numerorulla näytti vääriä lukuja | Puhelimella ja kosketuksella oikea hinta näkyy heti. Rulla jäi vain leveälle näytölle ja hiirelle. |
| Sivunvaihto takkusi | Pyyhkäisy (view transition) vain hiirellä. 3D valmistellaan lyhyinä paloina, kun kävijä ei vieritä eikä kosketa. Osoitepalkin liike ei enää mittaa ja piirrä sivua uudelleen. |

**Sivunvaihto ennen → nyt**, WebKit 390×660, kolmen kierroksen mediaani, ms:

| Siirtymä | Uusi sivu näkyy | Siirtymä valmis | Pisin pysähdys |
|---|---|---|---|
| Etusivu → Palvelut | 125 → 38 | 652 → 38 | 103 → 80 |
| Palvelut → Työprosessi | 119 → 64 | 654 → 64 | 132 → 115 |
| Työprosessi → Hinnat | 41 → 20 | 598 → 20 | 80 → 53 |
| Hinnat → Yhteys | 70 → 20 | 605 → 20 | 89 → 53 |
| Yhteys → Etusivu | 52 → 26 | 707 → 26 | 371 → 200 |

Koossa 360×560 tulos on samansuuntainen. Siirtymän aikana HTML haetaan palvelimelta ja tyylit, skriptit ja fontit selaimen muistista. Raskain työ on etusivun 3D: ennen kaksi yhtenäistä 299 ja 417 ms:n pysähdystä heti latauksen jälkeen, nyt yhdeksän 16–208 ms:n palaa, joiden välissä sivu vastaa.

**Ruudun ulkopuolella:** levossa ja ruudun ulkopuolella ei yhtään animaatioruutua, 3D-piirtoa eikä tyylimuutosta. Kymmenen osoitepalkin liikettä etusivulla: 70 → 0 piirtoa, 29 → 1 ms.

**Matkalla löytyi ja korjattiin:** vähennetyllä liikkeellä puhelin peitti uudessa Julkaisu-kuvassa otsikon lopun (360 ja 390 px); tarjouksen rivinimi kävi tabletilla hetken paperin reunan yli.

**Testattu:** WebKit 390×660 ja 360×560: päällekkäiset tekstit, hinnat ja tyhjät kohdat ruutu ruudulta hitaasti, nopeasti ja edestakaisin vierittäen, lisäksi videolta. Rakennus puhtaassa kloonissa ja sen omat testit (17 / 17). 390, 360, 768 ja 1440 px: näkymät samat kuin ennen. Chromium, Firefox ja WebKit ilman sivuvirheitä, vähennetty liike ja ilman JavaScriptiä. Portit kuten 26.12.: `layout_rules` 0 (myös demot), `nav_menu`, `decor_shadow`, `demo_variety` ja axe 0, `details` 8, `composition` 24, `page_hierarchy` 104, `typography_hierarchy` 25. Ensilataus / sen jälkeen, kt: etusivu 98,7 / 383,0, Palvelut 99,5 / 355,2, Työprosessi 99,6 / 152,4, Hinnat 87,6 / 66,3.

**Ei testattu:** oikea iPhone, oikea Safari liikkuvine osoitepalkkeineen eikä Render. Vanha tekstien päällekkäisyys toistui täällä vain himmeänä 1–3 ruudun ajan, joten kohta kannattaa katsoa iPhonella. 3D laskettiin täällä ilman näytönohjainta, joten sen ajat ovat todellista pidempiä ja vain suhde on vertailukelpoinen.

**Jäi ennalleen:** Ahven-demossa painike osuu otsikon viimeiseen kirjaimeen 600–626 px:n levyisellä näytöllä (pieni tabletti).

## Uusi alku, nousevat hinnat, nopeampi valikko, Sauma ja yksi maininta (27.12.2026, ei julkaistu)

Omistajan viisi kohtaa. "Muu ulkoasu pysyy." Omistaja hyväksyi nämä osana koko versiota 29.12.2026.

| Kohta | Nyt |
|---|---|
| Etusivun alku | Tabletti makaa näkyvällä pöydällä näyttö mustana. Vierittäessä näyttö syttyy, sen sivu vierii vähän alaspäin, ja vasta sitten jatkuu entinen kohtaus. Sama järjestys toimii takaisin ylös ja myös silloin, kun 3D ei lataudu. Vähennetyllä liikkeellä ja ilman JavaScriptiä näyttö on heti päällä. |
| Hinnat | Luku nousee kerran, kun hinta tulee näkyviin: 100 → 990, 1 010 → 1 900 ja 2 610 → 3 500 €, 10 euron askelin noin 1,5 sekunnissa. Se ei hypi, pienene eikä muuta leveyttä. Ruudunlukija saa aina oikean hinnan. Korvaa 27.12. aamun ratkaisun, jossa puhelin näytti hinnan ilman liikettä. |
| Valikko | Työprosessin ensimmäinen teksti on mukana jo HTML:ssä eikä odota skriptiä. Leipätekstin fontti haetaan heti, ja Chrome hakee sivun jo sormen osuessa linkkiin. |
| Sauma | "Remontti Ahven" on kaikkialla "Remontti Sauma": demo, etusivu, työprosessi, tarjous, kuvien tekstit ja tiedostonimet. PRH:n avoimesta yrityshausta nimellä ei löytynyt yritystä 27.12.2026. Vanhat raporttiosiot ja vanhat esikatselut säilyttävät entisen nimen. |
| Havainnekuvat | Merkintä poistui kuvien vierestä, demojen yläreunasta ja tabletin näytöltä. Etusivun, Palvelujen, Työprosessin, Hintojen ja demojen viimeinen teksti on "Esimerkkiyritykset ovat kuvitteellisia ja kuvat havainnekuvia." Yhteys, Tietosuoja ja 404 ovat ilman mainintaa, koska niillä ei ole demokuvia. |

**Valikko ennen → nyt**, napautuksesta siihen, että koko ensimmäisen näkymän teksti on luettavissa. Chromium 390×660, prosessori 4x hidastettu, mediaani, ms:

| Sivu | Verkko 100 ms, 10 Mbit/s | Ilman verkkoviivettä | Oikealla fontilla (verkko) |
|---|---|---|---|
| Palvelut | 362 → 262 | 193 → 172 | 572 → 303 |
| Työprosessi | 881 → 272 | 571 → 235 | 881 → 564 |
| Hinnat | 369 → 257 | 167 → 168 | 447 → 257 |
| Yhteys | 341 → 254 | 166 → 156 | 442 → 254 |
| Etusivu (logosta) | 357 → 273 | 151 → 162 | 574 → 431 |

Suurin syy oli Työprosessi: sen ensimmäinen teksti odotti skriptiä ja 0,42 sekunnin häivytystä. Toinen syy oli fontti, jota pyydettiin vasta tyylien jälkeen. WebKitissä (ei prosessorin hidastusta, 100 ms pyyntöä kohti) Työprosessi 703 → 348 ms, muut ennallaan (278–306 → 284–330 ms). Jäljellä oleva aika on lähinnä verkkoa: palvelin pyytää selainta tarkistamaan jokaisen tiedoston uudelleen (`max-age=0`). Sen voi korjata vain Renderin välimuistiotsakkeella, johon ei koskettu.

**Kuvat:** musta ja syttynyt tabletti, tabletin sivu ja jakokuva on renderöity sivuston omasta 3D-kohtauksesta ja demoista (`tools/tabletit.js`, `tools/jakokuva.js`). Uusia kuvia ei generoitu. Jakokuvassa on yhä yksi pieni merkintä, koska kuva näkyy viesteissä ilman sivua.

**Säännöt ja tarkistukset:** maininnan sääntö on ohjeissa (`kaurivo-build` 1d, osiokirjasto, rubriikki, oppilista). `tools/tarkista.py` pysäyttää rakennuksen, jos maininta puuttuu, toistuu, ei ole viimeisenä tai vanha merkintä palaa. `page_rules` hyväksyy tekoälykuvat, kun luettava maininta on sivun viimeinen teksti; piilotettu ja keskellä sivua oleva maininta kaatuu yhä (testisivut `engine/scroll/test/fixtures/ai/`).

**Matkalla löytyi ja korjattiin:** matalalla puhelimella ilman JavaScriptiä tabletti peitti osan otsikosta (320×568, 360×560 ja 375×600). Vika oli jo vanhassa versiossa. Työprosessin pysäytetyn version väli UKK:hon palautettiin, kun kuvamerkintä poistui sen yläpuolelta.

**Testattu:** WebKit ja Chromium 390×660, 360×560 ja 1440×900, kaikki sivut ja demot alusta loppuun kuvista katsoen (vierityskohtausten sivut puolen ruudun välein, demot 0,8 ja Yhteys sekä Tietosuoja 0,9 ruudun välein), alun välivaiheet ylös ja alas, 3D:llä ja ilman. Alku 21 / 21 ja hinnat 64 / 64 tarkistusta kummallakin selaimella. Vähennetty liike, ilman JavaScriptiä ja kaatunut skripti. Rakennus puhtaassa kloonissa ja sen omat testit (21 / 21), 3D:n koeruutu 5 / 5. Portit: `layout_rules` (myös demot), `nav_menu`, `decor_shadow`, `demo_variety` ja axe 0; `details`, `composition`, `page_hierarchy`, `typography_hierarchy` ja `text_stage` yhtä monta riviä kuin ennen samalla ajotavalla. Ensilataus / sen jälkeen enintään, kt: etusivu 95,3 / 398,7 (vähennetty liike 99,0), Palvelut 99,6 / 355,2, Työprosessi 99,7 / 193,5, Hinnat 87,8 / 66,3.

**Ei testattu:** oikea iPhone, oikea Safari liikkuvine osoitepalkkeineen, oikea näytönohjain eikä Render. iPhonella kannattaa katsoa avaus sekä valikon nopeus: Safari ei hae sivua ennakkoon sormen osuessa linkkiin, joten siellä hyöty tulee vain tekstistä ja fontista.

**Jäi ennalleen:** tabletti on 390×660-puhelimella alussa pieni (noin 125 px leveä), koska teksti vie tilan. Kuvat, joita mikään sivu ei enää käytä, ovat yhä kansiossa: `tabletti-700/900`, `siru-1…4` ja `sauma-tabletti-700/1100`. Sauma-demon painike osui otsikon viimeiseen kirjaimeen 600–628 px:n levyisellä näytöllä (korjattu 29.12.2026).

## Tabletti suoristuu mustana, kuvat ja hinnat ajalla, napit heti (28.12.2026, ei julkaistu)

Omistajan neljä kohtaa. "Muu ulkoasu ja tekstit pysyvät." Omistaja hyväksyi nämä osana koko versiota 29.12.2026. Korvaa 27.12. alun, jossa näyttö syttyi jo pöydällä, vieritykseen sidotut esimerkkikuvat ja hintojen 1,5 sekunnin nousun.

| Kohta | Nyt |
|---|---|
| Etusivun alku | **a)** Tabletti makaa pöydällä näyttö mustana, ja teksti väistyy (0–0,35 ruutua vieritystä). **b)** Tabletti nousee mustana, kääntyy täysin suoraksi (0°) ja tulee lähelle (0,35–1,5). Puhelimella se täyttää 88 % ruudun leveydestä. **c)** Näyttö syttyy vasta suorana ja paikallaan (1,6–2,1). **d)** Näytön sivu vierii alusta ajanvaraukseen asti (2,2–4,4; 80 % sivusta), ja tabletti pysyy paikallaan, suorana ja yhtä isona. Järjestys on sama 3D:ssä, litteässä kuvassa ja takaisin ylös vieritettäessä. Näytön kuva on 1 080 px leveä ja riittää 3x-näytöllä 446 px:n levyisiin puhelimiin asti (390 px tarvitsee 943 px, 440 px 1 063 px). Vähennetyllä liikkeellä ja ilman JavaScriptiä näyttö on heti päällä. |
| Esimerkkikuvat | "Ennen" näkyy 1,5 s, vaihto kestää 2,5 s ja valmis jää näkyviin. Kuuran salissa valot syttyvät samalla ajastuksella. Vaihto alkaa, kun kuva on kunnolla näkyvissä (80 % kuvasta tai 60 % ruudun korkeudesta; tietokoneella 29.12. alkaen jo kolmanneksesta ja 0,7 s pidolla), eikä vieritys vaikuta siihen. Napautus tai Enter toistaa; demo avautuu kuvan alla olevasta linkistä. |
| Hinnat | Nousu alkaa, kun hinta on ruudun keskivaiheilla (55–57 % korkeudesta; tietokoneella 29.12. alkaen heti, kun koko luku näkyy), ja kestää 2,5 s. Nopean pyyhkäisyn pysähdyttyä luku nousee vielä noin 2 s. Luku ei hypi, pienene eikä muuta leveyttä, ja ruudunlukija saa aina oikean hinnan. |
| Napit ja linkit | Painallus näkyy heti sormen osuessa ja on täysi 60 ms:ssa, joka sivulla ja demossa (`painallus.js`; pelkkä `:active` tulee kosketuksella liian myöhään). Vierityksen aloitus peruu sen, joten nappi ei välähdä. `touch-action: manipulation` on kaikilla napeilla ja linkeillä. |

**Mikä viivytti napautusta**
1. 3D:n valmistelu varasi selaimen yhdellä kertaa jopa 1,1–1,3 sekunniksi (prosessori 4x hidastettuna). Työ on nyt paloina, joista pisin on noin 80 ms. 3D tulee näkyviin noin sekunnin myöhemmin; sitä ennen näkyy sama kuva litteänä.
2. Hidas näytönohjain keräsi 3D-ruutuja jonoon, ja painallus odotti jonon perällä. Seuraava ruutu piirretään nyt vasta edellisen valmistuttua, joten hidas laite näyttää vähemmän 3D-ruutuja sekunnissa. Pysähtyessä asento on aina oikea (13 / 13 kohtaa, 119 ohitettua ruutua).
3. Kylpyhuonekuvan viisto pyyhkäisy käytti `clip-path`-liikettä, jonka WebKit piirsi uudelleen joka ruudussa: ruutuväli 3x-näytöllä 49–52 ms. Sama pyyhkäisy tehdään nyt siirroilla, ja väli on 16 ms.

Napautus pian latauksen jälkeen, etusivu 390×660, prosessori 4x hidastettuna, kolme toistoa, sormen nostosta klikkaukseen:

| Latauksesta | 0,2 s | 0,4 s | 0,7 s | 1,0 s | 1,5 s | 2,2 s |
|---|---|---|---|---|---|---|
| Ennen, hitain | 22 ms | 24 ms | 9 ms | **643 ms** | 8 ms | 9 ms |
| Nyt, hitain | 23 ms | 12 ms | 21 ms | **17 ms** | 14 ms | 14 ms |

**Painallus näkyy** sormen osumasta, mediaani / hitain, ms:

| Sivu | Chromium, prosessori 4x | WebKit |
|---|---|---|
| Etusivu, 3D liikkeessä | 71 / 91 | 55 / 67 |
| Etusivu, litteä | 54 / 87 | 37 / 51 |
| Palvelut | 55 / 71 | 43 / 55 |
| Työprosessi | 54 / 96 | 42 / 46 |
| Hinnat | 57 / 70 | 40 / 47 |
| Yhteys | 56 / 70 | 40 / 46 |
| Tietosuoja | 56 / 69 | 42 / 47 |
| 404 | 34 / 69 | ei ajettu |
| Kuura / Sauma / Siru | 55 / 70, 59 / 63, 58 / 69 | 33 / 49, 55 / 81, 35 / 41 |

**Sivunvaihdot** ovat ennallaan. Napautuksesta luettavaan tekstiin, mediaani, ennen → nyt. Chromium (prosessori 4x, 100 ms, 10 Mbit/s): Palvelut 230 → 223, Työprosessi 258 → 268, Hinnat 165 → 173, Yhteys 152 → 166, Etusivu 210 → 170 ms. WebKit (100 ms pyyntöä kohti): 360 → 332, 381 → 358, 295 → 292, 302 → 301, 309 → 315 ms. Luvut ovat pienempiä kuin 27.12., koska kone oli vapaampi; ennen ja nyt mitattiin peräkkäin.

**Matkalla löytyi ja korjattiin** ennen tätä versiota: painallusliike olisi vienyt kuvan napautuksen demolinkille ja kaventanut linkin kosketusaluetta kesken painalluksen. Molemmille on nyt testi.

**Testattu:** WebKit ja Chromium 390×660 ja 360×560, työpöytä 1440×900, lisäksi Firefox (litteä alku ja esimerkkikuvat). Alun järjestys 10 / 10 tarkistusta jokaisessa yhdistelmässä (3D ja litteä, ylös ja alas; litteä myös 440×770), ja vaiheet a–d katsottiin kuvasarjoista: Chromium 390, 360 ja 1440 px, WebKit 390 ja 360 px. Esimerkkikuvat 15 / 15 ja hinnat 24 / 24 joka ajossa. 3D:n koeruutu 5 / 5. Portit: `layout_rules` (myös demot), `nav_menu`, `decor_shadow`, `demo_variety` ja axe 0; `details`, `composition`, `page_hierarchy`, `typography_hierarchy` ja `text_stage` yhtä monta riviä kuin ennen. Ensilataus / sen jälkeen enintään, kt: etusivu 98,2 / 493,8 (vähennetty liike 99,8), Palvelut 98,0 / 356,3, Työprosessi 98,0 / 193,5, Hinnat 89,1 / 66,3. Rajat 100 ja 500 ovat ennallaan. Testit: `tools/alkutesti.js`, `esimtesti.js`, `hintatesti.js` ja `painallustesti.js`.

**Ei testattu:** oikea iPhone ja oikea Safari (liikkuvat osoitepalkit, takaisin-paluu välimuistista, napautuksen tuntuma), oikean puhelimen näytönohjain ja 3D:n nopeus, Render. Tässä koneessa 3D piirretään prosessorilla. Siksi 3D-etusivun painallustesti ajetaan noin kolmasosan piirtotarkkuudella; täydellä tarkkuudella muutama napautus näkyi vasta 100–190 ms:ssa. Juuri avatussa selaimessa WebGL:n ensimmäinen käynnistys varaa tällä koneella kerran noin puoli sekuntia. Se on selaimen yksi oma kutsu, jota ei voi jakaa, ja se oli myös vanhassa versiossa.

**Huomattavaa:** suurilla 2x-näytöillä näytön kuva suurenee hieman: iPad 8 %, 27 tuuman 5K-näyttö 40 %. Isompi kuva ylittäisi 500 kt:n rajan. Puhelimella "Suunnittelemme, kirjoitamme ja rakennamme sivusi." on nyt tablettikohtauksen jälkeen, leveällä näytöllä tabletin vieressä. Tekstit ovat samat.

## Tekstit rivi kerrallaan, tarjous ilman päällekkäisyyksiä (28.12.2026, ei julkaistu)

Omistajan kaksi kohtaa. "Muu ulkoasu, tekstit ja etusivun tablettianimaatio pysyvät ennallaan." Omistaja hyväksyi nämä osana koko versiota 29.12.2026.

| Kohta | Nyt |
|---|---|
| Tekstit, kaikki sivut (ei demot) | Otsikko nousee rivi kerrallaan maskin takaa: 0,7 s, rivien väli 80 ms. Leipäteksti ja painikkeet seuraavat 80 ms:n välein. Nousu alkaa, kun tekstin yläreuna on noussut 80 %:n korkeudelle ruudusta, tai vierityksen pysähdyttyä 95 %:n. Se ajetaan kerran. Näytetty ja nopeasti ohitettu teksti on valmiina ylös vieritettäessä. |
| Kiinnitetyt kohtaukset | Sama nousu ensimmäisellä kerralla: Palvelut, Mitä tarvitsemme, työn vaiheet ja etusivun "Suunnittelemme, kirjoitamme ja rakennamme sivusi." Toisella kerralla vaiheen teksti vaihtuu heti ilman liikettä. |
| Ensinäkymä | Ei animaatiota: teksti on luettavissa ensimmäisestä ruudusta. |
| Tarjous | Kuva asettuu rivinsä paikalle, teksti nousee sen viereen, ja vasta sitten seuraava kuva tulee rivin alle. "Kiinteä hinta, kirjallisena" on viimeinen. Kokoaminen alkaa, kun paperi on paikallaan, ja etenee ajalla (29.12. alkaen 0,75 s riviä kohti puhelimella ja 0,9 s tietokoneella); nopea vieritys vie sen perille. Koottu tarjous ei purkaudu ylös vieritettäessä, ja nopeasti ohitettu on valmis takaisin tultaessa. |

Vähennetyllä liikkeellä ja ilman JavaScriptiä kaikki näkyy heti.

**Muuttui samalla**
- Etusivun kolmen lauseen porrastus ei enää liu'u vierityksen mukana. Se liukui myös takaisin ylös vieritettäessä.
- Hinta: aloitettu nousu menee loppuun eikä ala alusta, kun hintaan palataan.
- Mitä tarvitsemme: paikalleen lentänyt osa ja luettelon kohta jäävät. Tabletin kallistus seuraa yhä vieritystä.
- Tarjouspaperi mahtuu vaiheen tekstin ja aikajanan väliin. Matalilla ruuduilla riveille on tilaa, eikä hinta leikkaudu, kun iPhonen osoitepalkki on näkyvissä.
- Lomakkeen kenttiä, alatunnistetta ja Palvelut-korttien mukana kulkevia nimiä ei animoida erikseen.

**Matkalla löytyi ja korjattiin**
1. WebKit ei piirtänyt nousevan hinnan numeroita noin sekuntiin: näkyi pelkkä €. Vika oli myös edellisessä versiossa. Syy: `visibility:visible` piilotetun elementin sisällä. Nyt paikan varaava numero on läpinäkyvä.
2. Kun fontti tulee vasta ensimmäisen piirron jälkeen, rivitys muuttuu ja alempi teksti voi siirtyä ensinäkymään. Tämän kierroksen oma koodi jätti sen piiloon. Nyt se näkyy yhden ruudun kuluttua (8–53 ms).

**Testattu**
- `tools/tekstitesti.js`, 12 tarkistusta sivua kohti: WebKit ja Chromium 390×660 ja 360×560, Chromium 1440×900 ja Firefox 390×660, joka ajossa 84 / 84. Mukana hidas ja nopea vieritys, ylös ja uudelleen alas, hyppy loppuun, myöhästyvät fontit, vähennetty liike ja ilman JavaScriptiä. Vanha koodi kaatuu fonttikohtaan.
- `tools/tarjoustesti.js` mittaa tarjouksen jokaisen ruudun hitaassa, nopeassa ja edestakaisessa vierityksessä: WebKit 390×660 ja 360×560, Chromium 390×660, 360×560, 320×480, 844×390 ja 1440×900, Firefox 390×660 ja jäljitelty iPhonen osoitepalkki. Ei päällekkäisyyttä missään. Vanha animaatio kaatuu.
- Kuvasarjat katsottiin itse: tarjous 50 ms:n välein 390×660 ja 360×560 sekä 75 ms:n välein 1440×900, ja WebKitin videot hitaasta ja nopeasta vierityksestä alas ja takaisin ylös.
- Ulkoasua verrattiin edelliseen versioon kuva kuvalta 390×660 ja 1440×900: ilman JavaScriptiä ja vähennetyllä liikkeellä kaikki sivut ovat pikselilleen samat. Liikkeen kanssa erot ovat vain yllä luetelluissa kohdissa.
- Hinnat 24 / 24 joka ajossa. Etusivun alku ja esimerkkikuvat ennallaan, 3D:n koeruutu 5 / 5, axe 0 virhettä. Portit: `layout_rules`, `nav_menu`, `decor_shadow` ja `demo_variety` 0; `details`, `composition`, `page_hierarchy`, `typography_hierarchy` ja `text_stage` antavat täsmälleen samat rivit kuin ennen.
- Ensilataus / sen jälkeen enintään, kt: etusivu 96,4 / 493,8 (vähennetty liike 98,0), Palvelut 95,9 / 356,3, Työprosessi 99,8 / 193,5, Hinnat 89,9 / 66,3. Rajat 100 ja 500 ovat ennallaan. Työprosessin kohtaukset ovat nyt omassa tiedostossaan `prosessi.js`, ja silti raja on lähellä.
- Painallus näkyy alle 100 ms:ssa (prosessori 4x hidastettuna): etusivu 3D 57 / 65, etusivu 55 / 97, Työprosessi 56 / 96 ms (mediaani / hitain).

**Ei testattu:** oikea iPhone ja oikea Safari (vierityksen tuntuma, liikkuvat osoitepalkit, takaisin-paluu välimuistista), Render.

## Mockupit kuvina, tekstinvaihdot, oma nimi tabletille, sivupyyhkäisy (29.12.2026, ei julkaistu)

Omistajan neljä kohtaa. "Muu ulkoasu, tekstit ja etusivun alun tablettianimaatio pysyvät." **Omistaja hyväksyi koko version** ("Uusi versio kelpaa", 29.12.2026, versio 6ebae2fd). Kysymys kuului: "Kelpaako koko uusi versio, kun olet kokeillut sitä iPhonella?" Hyväksyntä koskee ilmettä, ei julkaisua.

| Kohta | Nyt |
|---|---|
| Mockupit | Kehysten tekstit ovat valmiita kuvia (`img/mockup`, kolminkertainen tarkkuus), joten ne eivät voi rivittyä eivätkä siirtyä. Vian syy: demon fontti puuttui tai myöhästyi, ja leveämpi varafontti rivitti otsikon "Pyydä tarjous" lomakkeen päälle. Tarjouspaperin omat tekstit mitoitetaan mitatusta leveydestä. |
| Tekstinvaihdot | Vanha otsikko liukuu ylös maskin taakse, sitten uusi nousee alhaalta rivi kerrallaan ja leipäteksti seuraa. Yhteensä noin 0,6 s. Kahta tekstiä ei näy yhdessäkään ruudussa. Nähty teksti on ylös vieritettäessä heti valmis. |
| Etusivun loppu | "Kirjoita yrityksesi nimi.", yksi kenttä ja valinnat Ravintola, Kampaamo ja Remontti. Nimi näkyy tabletilla kirjain kerrallaan, ja valinta rakentaa harmaasta pohjasta alan sivun nykyisillä demokuvilla. "Pyydä demo" vie nimen ja alan lomakkeeseen välilehden muistissa (`sessionStorage`). Kun puhelimen näppäimistö on auki, tabletti on kentän ja näppäimistön välissä. Ilman JavaScriptiä näkyy vain otsikko ja painike. |
| Sivupyyhkäisy | Työprosessissa vasemmalle seuraava vaihe, oikealle edellinen. Pyyhkäisy vierittää sivun vaiheen kohdalle noin 0,55 sekunnissa, joten vieritysasema ja alaviiva ovat samat molemmilla tavoilla. Mitään selaimen elettä ei estetä. Vino pystyvieritys, alle 48 px:n liike, 30 px:n sisältä reunasta alkava kosketus, kaksi sormea ja lähennetty sivu eivät laukaise sitä. |

Vähennetyllä liikkeellä kaikki näkyy ilman animaatioita.

**Muuttui samalla**
- Sama tekstinvaihto myös Palvelujen kahdessa paketissa ja puhelimen "Mitä tarvitsemme" -kohdassa, koska koodi on sama.
- Etusivun lopusta jäivät pois "Pyydä oma demo." ja "Kolme tärkeintä palveluasi riittää alkuun."
- Puhelimella valikko ja otsikko ovat piilossa nimen kirjoittamisen ajan.
- Yhteyslomakkeessa on kenttä "Ala". Se näkyy vain, jos ala on valittu etusivulla, ja kävijä voi muuttaa sitä.
- Tietosuojaselosteeseen lisättiin ala ja lause siitä, että selain muistaa nimen ja alan enintään välilehden sulkemiseen asti.

**Matkalla löytyi ja korjattiin**
1. Puhelimella vaakatasossa laitteet olivat tekstin päällä tai lähes ruudun ulkopuolella. Nyt vaaka-asento käyttää leveän näytön asettelua.
2. Jos kävijä tuli suoraan etusivun loppuun ennen 3D:n valmistumista, tabletin runko puuttui.

**Testattu**
- WebKit ja Chromium 390×660, 360×560, 820×1180 ja vaakana 660×390, Firefox 390×660. Ei yhtään hylättyä: `vuorotesti` (tekstinvaihdon jokainen ruutu), `nimitesti` (nimi, pitkä nimi, näppäimistö, siirto lomakkeeseen, ei mitään osoiteriville, ilman JavaScriptiä) ja `pyyhkaisytesti`. `mockuptesti` ajettiin myös niin, että fonttien haku estetään. Vanhat testit (`tekstitesti`, `tarjoustesti`, `hintatesti`, `alkutesti`, `esimtesti`) menevät läpi.
- `alkutesti`: sääntö "tabletti vähintään 70 % leveydestä" koskee nyt vain puhelinta pystyssä. Vaakana tabletti on tekstin vieressä.
- Mockupien terävyys katsottiin aidolla 3x-tarkkuudella (Chromium) ja WebKitillä. Playwrightin emuloitu 3x näyttää ne Chromiumissa epätarkkoina; se on emuloinnin virhe, sama kuin vanhassa versiossa.
- Kuvasarjat kohdista 1–3 ja pyyhkäisyn ruudut katsottiin itse.
- Ensilataus / sen jälkeen enintään, kt: etusivu 97,8 / 490,9 (vähennetty liike 99,4 / 212,1), Palvelut 95,6 / 468,8, Työprosessi 99,6 / 225,1, Hinnat 90,9 / 66,3. Rajat 100 ja 500 ovat ennallaan. Alan valinta hakee lisäksi: Ravintola noin 125, Remontti 108, Kampaamo 37 kt.
- Portit: `layout_rules`, `nav_menu`, `decor_shadow` ja `demo_variety` 0. `text_stage` 50 → 42, `typography_hierarchy` 35 → 30, `details` 10 ja `page_hierarchy` 104 ennallaan. `composition` 65 → 67: kumpikaan uusi rivi ei näy sivulla. Etusivun lopussa portti mittaa tabletin kuvan läpinäkyvän reunan (näkyvä väli 165–262 px) ja Työprosessissa välin ennen kuvien latautumista (näkyvä väli 126 px, ennen 127).
- Painallus näkyy: täydessä ajossa kolme yksittäistä arvoa ylitti 100 ms (100, 110 ja 141). Uusinnoissa ne olivat 71–101 ms, ja rinnakkain mitattuna vanha ja uusi versio ovat yhtä nopeita (56–72 ja 55–71 ms).
- axe 0 virhettä, 3D:n koeruutu 5 / 5, asettelun siirtymä enintään 0,0034. Puhdas koonti testiosoitteella ja sen 21 virhetestiä menevät läpi.

**Ei testattu:** oikea iPhone ja Safari, oikea näyttönäppäimistö (jäljitelty), selaimen oma takaisin-ele oikealla laitteella ja Render. WebKitin ja Firefoxin pyyhkäisyt ovat jäljiteltyjä tapahtumia, Chromiumin oikeita kosketuksia. Windowsin kosketuskannettavissa Chromen oma takaisin-ele voi laueta samasta pyyhkäisystä.

**Jätettiin ennalleen:** Palvelut-sivulla puhelimen pakettiotsikon yläreuna himmenee hieman yläpalkin häivytykseen, kuten edellisessä versiossa. Käytöstä jääneet kuvat ovat tallessa.

**Sauman otsikko (29.12.2026, omistajan pyynnöstä "Korjaa Sauman otsikko"):** painike peitti otsikon viimeisen kirjaimen 600–628 px:n leveydellä. Nyt painike on pystyssä alle 720 px:n leveydellä otsikon alla. Vaakana ne ovat rinnakkain, otsikko pienenee tarvittaessa, ja väliä on aina vähintään 38 px. `tools/demotesti.js` tarkistaa kolmen demon aloituksen 32 koossa: vanha versio kaatuu, uusi menee läpi Chromiumilla ja WebKitillä. Yhdeksän muuta kokoa (320×568–1920×1080) ovat pikselilleen ennallaan. Porttien uusinta-ajossa Työprosessin `composition`-rivi hävisi, eli se oli ajoituksesta kiinni. Ei muutettu: Sirun aloituksessa näkyy pienellä puhelimella vaakatasossa (alle 700 px leveä) vain nimi, ja kuva ja painike tulevat vasta vierittämällä.

## Julkaisuharjoitus Renderissä (29.12.2026, kaurivo.com ennallaan)
Omistajan luvalla ("Tee harjoitus Renderiin") luotiin yksi erillinen sivusto: https://kaurivo-sivusto-harjoitus-2vib.onrender.com. Se on hakukoneilta piilossa, ja selosteessa on testiosoite. Tulokset, latausluvut ja vaihdon ohje: `julkaisusuunnitelma.md`, kohta 6.

**Tulos:** ohjaukset, 404-sivu, säilyvät vanhat osoitteet, pakkaus ja latausrajat toimivat Renderissä. Sivuston koodiin ei tarvittu muutoksia. Uutta ovat asetustiedosto `render-harjoitus.yaml` ja tarkistuslista `tools/julkaisutesti.py`.

**Toimintotestit harjoitussivustoa vasten, lomakkeita ei lähetetty:** Chromium 301 tarkistusta (alku 3D ja litteä, tekstinvaihdot, sivupyyhkäisy, mockupit, tarjous, hinnat, esimerkkikuvat, oma nimi, demot) ja WebKit 62 (oma nimi, tekstinvaihdot), kaikki läpi.

**Havainto, ei korjattu:** `painallustesti.js` ylittää 100 ms:n rajan osassa etusivun ajoista. Hitain on yleensä ensimmäinen napautus ("Palvelut") heti koko sivun nopean vierityksen perään, kun prosessori on hidastettu 4x: hitain kohde 99–152 ms harjoitussivustolla ja 96–140 ms paikallisesti, mediaani 53–60 ms. Syy ei ole Render eikä 29.12. versio, sillä 28.12. versio antoi samassa kokeessa 97–224 ms. Kun ennen napautusta odotetaan 1,5 s, hitain kohde on 69–72 ms molemmissa.

**Omistaja kokeili sivustoa omalla puhelimellaan 29.12.2026:** "Harjoitus toimii".

**Ei testattu:** lomakkeen lähetys, oikea postiosoite, jakokuva ja itse vaihto nykyisessä palvelussa.

**Vaihto ja paluu harjoiteltu** toisella erillisellä sivustolla ("Harjoittele vaihto"), https://kaurivo-vaihto-harjoitus.onrender.com: vaihto uuteen 31–37 s ja paluu vanhaan 12 s hyväksynnästä. Sivusto ei ollut poissa yhdessäkään mitatussa vaihdossa. Vain vanhat osoitteet, kuten `/services`, olivat hetken 404 tai tyhjiä. Harjoitus paljasti kolme asiaa, jotka olisivat yllättäneet kaurivo.comissa, ja ohje on korjattu (`julkaisusuunnitelma.md`, kohdat 6B, 6C ja 8):
1. Jos palvelu otetaan asetustiedoston hallintaan samalla kertaa kun sivusto vaihdetaan, palveluun jää väärä julkaisukansio. Ne tehdään erikseen.
2. Render jättää vanhat tiedostot näkyviin suoriin osoitteisiinsa, myös vanhan hintasivun. Ne poistetaan tyhjentävällä julkaisulla.
3. Paluun jälkeen osa ohjauksista vei yhä uusiin sivuihin. Paluutiedosto korjaa ne.

Ei testattu: verkkotunnus, hallintaan otto ilman vaihtoa ja Rollback-painike.

## Animaatioiden ajoitus joka sivulla (29.12.2026, ei julkaistu)
Omistajan kaksi kohtaa: kylpyhuoneen vaihto alkoi tietokoneella liian myöhään, ja kaikki animaatiot piti tarkistaa joka sivulta erikseen tietokoneella ja puhelimella. Vain ajoitukset muuttuivat. Ulkoasu on sama, ja näkyvät tekstit verrattiin koneellisesti edelliseen versioon: kaikki sivut samat. **Omistaja hyväksyi ajoitukset** ("Ajoitukset kelpaavat", 30.12.2026, versio 6daa0b68). Hyväksyntä ei ole julkaisulupa.

| Animaatio | Tietokone | Puhelin | Mitä korjattiin | Mitä ei voitu testata |
|---|---|---|---|---|
| Etusivun kylpyhuone | Alkaa, kun kolmannes kuvasta näkyy, 0,7 s pidon jälkeen. Mitattu 0,8 s (ennen 1,6–2,0 s). | Ennallaan: 80 % kuvasta, 1,5 s. | Alku ja pito tietokoneella omistajan pyynnöstä. | Oikea hiiren rulla ja ohjauslevy. |
| Etusivun Kuura | Sama kuin kylpyhuone. | Ennallaan. | Sali oli tietokoneella pimeä vielä, kun kuva lähti ruudulta. | Sama. |
| Etusivun tabletti | Seuraa vieritystä: musta → pystyyn → syttyy → demo vierii. | Sama. | Ei korjattavaa. | 3D oikealla näytönohjaimella. |
| Etusivun lopun tabletti | Syttyy, kun se on noussut ruudulle. Sitten tulevat alan painikkeet. | Sama. | Ei korjattavaa. | – |
| Palvelut, sivukortit | Kortit seuraavat vieritystä ja pysähtyvät keskelle yksi kerrallaan. Paketin nimi vaihtuu neljännen kortin kanssa. | Sama. | Ei korjattavaa. | Oikea sormivieritys. |
| Hinnat | Nousu alkaa, kun koko luku näkyy, 2,5 s. | Alkaa ruudun keskivaiheilla, 2,5 s. | Tasaisesti vierittävä ei nähnyt oikeaa hintaa lainkaan. Nyt loppunousu seuraa paikkaa, ja luku on perillä ennen yläpalkkia. Ohi heitetty luku on valmis, kun siihen palataan (ennen näkyi hetken esimerkiksi 100 €). Pysähtyvälle mikään ei muutu. | Oikea sormivieritys. |
| Hinnat, jana | Piirtyy ensinäkymässä heti sivun auetessa, 1,45 s. | Sama. | Ei korjattavaa. | – |
| Työprosessi, vaiheet | Seuraa vieritystä, yksi teksti kerrallaan. | Sama, lisäksi sivupyyhkäisy. | Vain tarjous, seuraava rivi. | Oikea sormipyyhkäisy. |
| Työprosessi, tarjous | Kokoaminen alkaa, kun paperi on paikallaan: 0,9 s riviä kohti. | 0,75 s riviä kohti. | "Kiinteä hinta, kirjallisena" ei ehtinyt näkyä ennen kuin paperi lähti. Nopea vieritys vie kokoamisen perille, ja sivupyyhkäisy pysähtyy tarjouksen alkuun. | Oikea sormivieritys. |
| Mitä tarvitsemme | Ennallaan. | Neljälle tekstille tasaisempi osuus vierityksestä. | "Tekstit" ja "Yhteystiedot" ehti lukea vain 0,6–1,1 s. Nyt vähintään 1,1 s. | Oikea sormivieritys. |
| Kuura ja Siru, osiot, kuvat ja listat | Alkavat ruudulle tullessaan ja ovat valmiina ruudun keskivaiheilla (38–64 % ylhäältä). | Samoin (33–60 %). | Listojen alimmat rivit odottivat vuoroaan ja olivat valmiita vasta ruudun yläosassa. | – |
| Sauman ennen ja jälkeen | Ei ajastusta: liikkuu vedosta, napautuksesta ja nuolista. | Sama. | Ei korjattavaa. | Oikea sormi. |
| Sauman työvaiheet | Nimet vaihtuvat yksi kerrallaan. | Samoin, ja kohtaus on puoli ruutua pidempi. | Nopeassa vierityksessä nimet osuivat päällekkäin 20–50 px. "Purku" näkyi puhelimella lukien vierittävälle vain 0,4–0,5 s, nyt 2,2 s ja muutkin nimet vähintään 1,7 s. | – |
| Tekstien paljastukset ja vaihdot | Rivi kerrallaan, 0,7 s. Alkaa, kun teksti on noussut alareunasta viidenneksen ruutua. | Sama. | Ei korjattavaa. | – |
| Oma nimi tabletilla | Päivittyy kirjoittaessa. | Sama. | Ei korjattavaa. | Oikea näyttönäppäimistö. |
| Sivunvaihdot | 0,5 s pyyhkäisy, palkki paikallaan. | Heti, ilman pyyhkäisyä. | Ei korjattavaa. | Oikea puhelinverkko. |

**Samalla korjattiin:** iPhoneilla, joiden iOS on alle 15.4, etusivun kuvanvaihto olisi pysähtynyt virheeseen, ja uusi tarjouskoodi olisi tehnyt saman. Molemmat käyttävät nyt vanhempaa kirjoitustapaa. Jäljiteltynä kahdeksalla sivulla ei tule virheitä. Työprosessin ensilataus nousi korjausten myötä 100,1 kt:uun ja palautettiin 99,6:een kommentteja tiivistämällä (koodi jäsennettynä sama).

**Testattu:**
- Jokainen sivu ja demo (10) neljässä koossa 1440×900, 1366×768, 390×660 ja 360×560: Chromium hitaasti, lukien ja nopeasti (120 ajoa), WebKit hitaasti ja nopeasti (80 ajoa), alas ja takaisin ylös. Ei virheitä, vääriä rivityksiä eikä kesken jääneitä animaatioita. Jokaisesta tekstistä mitattiin alku, valmistuminen, lukuaika ja päällekkäisyys.
- Toimintotestit lopullisella koodilla: Chromium 895 ja WebKit 883 tarkistusta (35 + 35 ajoa), kaikki läpi. Uudet testit kaatuvat vanhalla koodilla.
- Demojen kaikki 24 paljastusta, myös 10 kuvaa, hintajana ja Sauman ennen/jälkeen-kuva mitattiin erikseen molemmilla selaimilla.
- Hinta päätyy oikeaan lukuun viimeistään 2,5 sekunnissa, pysähtyipä vieritys mihin kohtaan tahansa: 80 / 80 pysähdystä.
- Sulavuus: Chromiumissa ruudut tulevat 17 ms:n välein, paitsi tietokoneen Työprosessissa osa vie 33 ms. WebKitissä puhelinkoossa mediaani on 16–19 ms ja tietokonekoossa enintään 36 ms. Edellinen versio on Työprosessissa samalla tasolla (WebKit 30 ms, nyt 29 ms), eli syy on tämän ympäristön ohjelmistopiirto.
- Vähennetty liike ja ilman JavaScriptiä: 10 sivua, kaksi kokoa, 40 / 40 pikselilleen ennallaan.
- Etusivun esimerkkilinkit osuvat demoissa samaan kohtaan kuin ennen, vaikka Sauman kohtaus piteni.
- Koonti testiosoitteella ja sen 24 virhetestiä. Portit: `layout_rules`, `nav_menu`, `decor_shadow` ja `demo_variety` 0; `composition`, `details`, `page_hierarchy`, `text_stage` ja `typography_hierarchy` yhtä monta riviä kuin ennen kierrosta samalla ajotavalla.
- Ensilataus / sen jälkeen enintään, kt: etusivu 97,8 / 490,9 (vähennetty liike 99,4), Palvelut 95,6 / 468,8, Työprosessi 99,6 / 225,1, Hinnat 90,9 / 66,3. Rajat 100 / 500 ovat ennallaan.

**Ei testattu:** oikea iPhone ja Safari, oikea hiiren rulla, ohjauslevy ja sormivieritys (vieritys jäljiteltiin tasaisena, pysähdellen ja heittona), 3D:n nopeus oikealla näytönohjaimella, oikea vanha iOS ja Render tällä versiolla.

**Tiedossa, ei muutettu:**
- Puhelimen kylpyhuone- ja Kuura-kuva odottaa yhä 80 %:iin ja 1,5 s: tasaisesti vierittävä ei näe koko vaihtoa. Puhelin pidettiin ennallaan omistajan pyynnöstä.
- Puhelin vaakatasossa (660×390): jos vieritys pysähtyy täsmälleen ruudun keskelle, ensimmäinen hinta nousee 1,9 sekunnissa.
- Vierityksen mukana kulkevat kohtaukset (etusivun tabletti, Palvelut-kortit, Työprosessin vaiheet, Sauman työvaiheet) palaavat ylös vierittäessä edelliseen vaiheeseen. Paljastetut tekstit, hinnat, koottu tarjous ja paikalleen lentäneet osat pysyvät.
- Sauman ennen/jälkeen-kuvassa hyvin nopea veto (alle 0,4 s) ehtii viedä rajan häipyvän nimen kohdalle 1–7 ruudun ajaksi. Hitaammin ja napauttamalla ei.

## Julkaisun valmistelu Renderissä (30.12.2026, ei julkaistu)
Omistajan luvalla ("Valmistele julkaisu") nykyinen palvelu `kaurivo-site` otettiin asetustiedoston hallintaan. kaurivo.com näytti tässä vaiheessa yhä vanhan sivuston. Tiedot: `julkaisusuunnitelma.md`, kohta 6C.

**Muuttui:** automaattijulkaisu on pois päältä, ja seitsemän vanhaa osoitetta (kuten `/services`) on kirjattu ohjauksiksi samoihin vanhoihin sivuihin. Uutta julkaisua ei syntynyt.

**Testattu:** 531 vanhaa osoitetta samat ennen ja jälkeen. 12 osoitetta kysyttiin muutoksen aikana yhteensä 2 520 kertaa ilman katkoa. 17 osoitetta tarkistettiin vielä kopioista, jotka oli haettu Renderistä muutoksen jälkeen. `www`- ja `http`-osoitteet ohjaavat kuten ennen. Render ei ehdota enää muutoksia.

**Vaihto tarkistettu hyväksymättä sitä:** Render muuttaisi vain haaran, rakennuskomennon, kansion, ohjaukset ja Python-version, ei verkkotunnusta. Julkaisun asetustiedosto on nyt `render-julkaisu.yaml`. Rakennus ja 24 virhetestiä menivät läpi.

**Ei testattu:** kirjautuminen hallintaan ja lomakkeen lähetys.

## Julkaisu kaurivo.comiin (30.12.2026)
Omistajan luvalla ("Nimi korjattu, julkaise" ja "Käytä nykyistä nimeä") uusi sivusto vaihdettiin kaurivo.comiin klo 16.17 Suomen aikaa. Versio on `bc8f9af2`. Sivut ovat samat kuin omistajan hyväksymässä versiossa `6daa0b68`.

**Omistajan nimetty poikkeus:** asiakasdemojen portteja `demo_origin_gate` ja `release_safety` ei ajettu. Omistajalle kerrottiin ennen lupaa, että ne vaativat riippumattoman arvion vähintään 9,5/10 ja että viimeisin arvio, 6,9, koskee vanhempaa versiota.

**Osoitemuuttuja:** Renderissä nimi on `KAURIVO_OSOIT`, joten rakennuskomento lukee kummankin nimen. Ilman osoitetta rakennus pysähtyy.

**Vaihto:** 29 sekuntia, jonka ajan vanha sivusto näkyi. Seitsemän vanhaa osoitetta ilman loppuviivaa, kuten `/services`, ohjautui 26 sekunnin ajan sivulle, jota ei vielä ollut. Seurannassa oli 12 osoitetta ja 5 052 hakua, ei yhtään yhteysvirhettä.

**Testattu kaurivo.comissa:**
- `tools/julkaisutesti.py`: 591 osoitetta samaa sisältöä kuin rakennus, 33 ohjausta, tekstitiedostot pakattuina, http ja `www` ohjaavat oikein. Ainoat kolme vikaa ovat vanhan sivuston jäänteitä (`/README.md`, `/qa_offline.py`, `/backend/schema.sql`), jotka poistetaan 31.12.2026.
- Vanhat 531 osoitetta: 508 ennallaan, 11 ohjausta uusiin sivuihin, 12 muuttui suunnitellusti (etusivu, `/hinnat/`, `robots.txt`, `sitemap.xml` ja neljä haarassa päivitettyä vanhaa tiedostoa).
- Chromium ja WebKit, 390×660 ja 1440×900: kummassakin 39 kohtaa läpi (sivut, demot, valikko, pääpainike, viisi vanhaa osoitetta, selosteen osoitteen muoto ja lomakkeen vastaanottaja). WebKit luki sivun paikallisen välityksen kautta, koska siinä ei ole täällä https-tukea. Yrityksen nimi ja ala siirtyvät etusivulta lomakkeeseen.
- Hinnat päätyvät lukuihin 990 € ja 1 900–3 500 €. Sivukartta, canonical-osoitteet ja jakokuva aukeavat, eikä `noindex` ole päällä.
- Latausrajat HTTP/2:lla (ensilataus / sen jälkeen, kt): etusivu 97,6 / 495,3 (vähennetty liike 99,2), Palvelut 95,4 / 466,8, Työprosessi 99,4 / 224,8, Hinnat 90,6 / 66,5.

**Lomakkeen testi klo 16.28: ei vahvistusta.** Omistajan luvalla ("Lähetä testiviesti") lähetettiin yksi testiviesti kaurivo.comin lomakkeella. FormSubmit ei vastannut 20 sekunnissa, joten sivu kertoi, ettei vahvistusta saatu, säilytti tekstit ja tarjosi sähköpostilinkkiä. Ei tiedetä, tuliko viesti perille.
- Syy on FormSubmitissa. Tarkistuspyyntö virheelliseen osoitteeseen (viestiä ei lähde) jäi klo 16.31–16.35 neljä kertaa vaille vastausta 25–45 sekunnin odotuksen jälkeen. 25.12. sama tarkistus kesti 0,5 sekuntia, ja muut palvelut vastasivat nyt 0,2–0,4 sekunnissa. FormSubmit jumittui samalla tavalla 24.12.
- Varareitti toimii julkaistulla sivulla (390×844 ja 1440×900, lähetys katkaistu): sähköpostilinkissä on kaikki kentät, tekstit säilyvät ja painiketta voi painaa uudelleen.

**Ei testattu:** oikea iPhone ja kirjautuminen hallintaan.

## Oma vastaanotto lomakkeelle (30.12.2026)
Omistajan lupa: "Rakenna vastaanotto". Julkaistu 31.12.2026, ks. alempaa.
- **Havainto:** formsubmit.co on poistunut nimipalvelusta koko maailmassa. Verkkotunnusrekisterin mukaan sen tila on "client hold" 30.12.2026 alkaen, eli välittäjä on sulkenut osoitteen. Paluusta ei ole tietoa.
- **Uusi reitti:** lomake → Supabase-funktio `kaurivo-demo-request` (`vastaanotto/index.ts`) → taulu `kaurivo_demo_requests` (`vastaanotto/taulu.sql`, Tukholma) → sähköposti Zohon kautta. "Kiitos" näkyy vasta, kun Zoho on ottanut viestin vastaan. Muuten pyyntö jää talteen, kävijä saa sähköpostiohjeen, ja jäänyt pyyntö lähtee seuraavan onnistuneen mukana.
- **Suojaus:** vain kaurivo.comin lomake kelpaa, taulu on suljettu selaimilta, piilokenttä roboteille, 3 pyyntöä samasta osoitteesta ja 30 yhteensä tunnissa. IP-osoitetta ei tallenneta.
- **Tekstit:** lomakkeen ohje, yksi UKK-vastaus ja kaksi tietosuojaselosteen kohtaa. Kentillä on nyt enimmäispituudet.
- **Testattu:** funktion oma testi 8 / 8 (`node tools/vastaanotto.test.mjs`), ja 13 tahallista rikkomista kaatavat sen. Oikea funktio: 7 virhetilannetta, ja yksi testirivi tallentui oikein. Chromium 390 ja 1440 px: hylkäys, kiitos (jäljitelty vastaus), esitäyttö ja ilman JavaScriptiä. Zohon palvelin vastaa funktiolle. Portit: samat tulokset kuin ennen. Koonti ja sen 24 virhetestiä.
- **Ei testattu:** oikea sähköpostin lähetys (salasana puuttuu), WebKit (ei enää koneella), kiitos oikealla vastauksella, latausrajat (vain lomakkeen teksti ja koodi lyhenivät).
- **Siivottavaa:** taulussa on yksi testirivi ("TESTI Äö") ja käyttämätön sarake `attempted_at`. Supabase pyysi poistoihin vahvistuksen, jota ei tullut. Testirivi lähtisi muuten sähköpostina ensimmäisen oikean pyynnön mukana.

## Jäännöstiedostojen siivous (31.12.2026): ei tehty
- Käytössä oleva Render-työkalu julkaisee aina haaran uusimman version. Siinä on lomakemuutos, jota omistaja ei ole hyväksynyt, joten julkaisua ei käynnistetty.
- Kaurivo.com verrattiin julkaistuun versioon (`bc8f9af2`): 591 tiedostoa samoja, 33 ohjausta oikein, ainoat viat ovat kolme jäännettä (`/README.md`, `/qa_offline.py`, `/backend/schema.sql`). Ne ovat myös julkisessa repossa eivätkä näy kävijälle ilman tarkkaa osoitetta.
- Jäänteet poistuvat samalla, kun uusi lomake julkaistaan välimuisti tyhjentäen.

## Uusi lomake kaurivo.comiin (31.12.2026)
Omistajan lupa: "Julkaise uusi lomake". Versio `be3fdc6d` on ollut kaurivo.comissa klo 14.42 alkaen (`dep-dcr4r3rtqb8s738drb00`), välimuisti tyhjennettiin.
- Katkoja ei ollut: 896 pyyntöä, 0 virhettä. Tarkistuslista: 591 tiedostoa ja 33 ohjausta oikein, **kolme jäännettä poistui**, 0 vikaa.
- Pääsivut avattu Chromiumilla 390 ja 1440 px: ei virheitä. Lomake julkaistulla sivulla 6 / 6: hylkäys oikealta funktiolta, kiitos (jäljitelty vastaus), esitäyttö ja ilman JavaScriptiä. Testit eivät tallentaneet mitään.
- Ei testattu: oikea sähköposti (salasana puuttuu), WebKit, latausrajat.
- **Testiviesti klo 17.48 (omistajan lupa "Salasana on, testaa"): sähköposti ei lähtenyt.** Funktio vastasi 503, ja lokin mukaan `SMTP_SALASANA puuttuu`: Supabasessa ei ole salaisuutta tällä nimellä. Pyyntö tallentui, ja sivu näytti sähköpostiohjeen. Taulussa on neljä testiriviä, jotka tulevat perille ensimmäisen onnistuneen pyynnön jälkeen.
- **Uusi testi (lupa "Nimi korjattu, testaa"): sama tulos.** Klo 17.49 vastasi vielä edellinen funktion ajo, joten testi toistettiin klo 17.51 uudelleen käynnistyneellä funktiolla: `SMTP_SALASANA puuttuu`. Salasanaa ei ole myöskään Vaultissa eikä Renderissä. Funktio lukee korjatun nimen vasta, kun edellinen ajo on sammunut (alle minuutti), joten testaa aikaisintaan sen jälkeen. Samalla osoitteella voi testata kolmesti tunnissa.
- **Kolmas testi klo 18.03 (lupa "Nimi näkyy, testaa"): sama tulos.** Uudelleen käynnistynyt funktio kirjasi taas `SMTP_SALASANA puuttuu`, vaikka omistajan mukaan nimi näkyy luettelossa. Sama viesti tulee myös, jos salaisuuden arvo on tyhjä. Testi lähetettiin osoitteella testi2@example.com, koska toisen osoitteen tuntiraja oli täynnä. Taulussa on nyt viisi testiriviä.
- **Neljäs testi 1.1.2027 klo 0.28 (lupa "Tallensin itse, testaa"): sama tulos,** `SMTP_SALASANA puuttuu`, funktio juuri käynnistynyt. Taulussa on nyt kuusi testiriviä.
- **Viides testi klo 0.36 (lupa "Päivitä ja testaa"): syy rajattu.** Funktion versio 4 kertoo salasanan puuttuessa lokissa salaisuuksien nimet, joissa on "smtp", "sala" tai "zoho", ja muiden määrän. Arvoja ja vieraita nimiä se ei kirjaa. Tulos: `samannimisiä: ei yhtään, muita: 1`. Nimeä `SMTP_SALASANA` ei siis ole tässä projektissa funktioiden salaisuutena edes tyhjänä. Se yksi muu nimi on tunnistamatta: se voi kuulua alustalle tai toiselle funktiolle tai olla pahemmin väärin kirjoitettu nimi. Sitä ei ole myöskään Vaultissa eikä kolmessa Render-palvelussa. Taulussa on seitsemän testiriviä. Yksikkötestit 9/9 PASS.

## Kaikkien alojen pienille yrityksille (1.1.2027): esikatselussa, ei julkaistu
Omistajan hyväksymä suunnitelma, viisi kohtaa. Kaurivo.comissa on yhä `be3fdc6d`. **Omistaja hyväksyi esikatselun version 1.1.2027 ("Uusi versio kelpaa"), sivut ovat versiossa `f8dba11`. Julkaisulupaa ei ole vielä annettu.**
- **Tekstit:** mikään sivu, otsikkotieto tai jakoteksti ei enää rajaa Kaurivoa kolmeen alaan. Tekstit ja kuvat kuuluvat molempiin paketteihin; asiakkaalta tarvitaan vain palvelut, yhteystiedot ja verkkotunnus. Uusi kysymys "Mistä kuvat tulevat?".
- **Palvelut-kortit:** Etusivu (Sauma), Palvelut ja hinnat (Siru), Yhteystiedot (Kuura), Ajanvaraus (Siru), Tarjouspyyntö (Sauma). Vieressä "Esimerkkejä, jotka olemme tehneet."
- **Muu ala:** neljäs valinta avaa kentän "Mikä alasi on?" (enintään 60 merkkiä). Teksti kulkee lomakkeelle, tietokannan sarakkeeseen `industry` ja sähköpostin riville "Ala:". Vastaanottofunktio ei muuttunut.

**Kuvien läpikäynti: näkeekö heti, että kuva on Kaurivon tekemä esimerkkisivu?**

| Sivu | Kuva | Ennen | Nyt |
|---|---|---|---|
| Etusivu | alun tabletti (Siru) | kyllä | ennallaan |
| Etusivu | ravintolasali (Kuura) | ei, irrallinen valokuva | sivu kannettavan näytöllä |
| Etusivu | kylpyhuone (Sauma) | ei, irrallinen valokuva | sivu tabletin näytöllä |
| Etusivu | lopun tabletti | kyllä | ennallaan, lisäksi Muu ala |
| Palvelut | Kuuran demo tabletissa | osin | kuvateksti kertoo, että teimme sen |
| Palvelut | sivukortit | osin | lause "Esimerkkejä, jotka olemme tehneet." |
| Työprosessi | vanha sivu, demo, tarjous ja valmis sivu laitteissa | kyllä | ennallaan |
| Työprosessi | Mitä tarvitsemme -tabletti | kyllä | ennallaan |
| Hinnat | ikkunapöytä | ei, irrallinen valokuva | varaussivu kannettavan näytöllä ja linkki siihen |
| Yhteys, Tietosuoja, 404 | ei kuvia | – | – |
| Jakokuva | sivu tabletilla | kyllä | ennallaan |

**Löytyi ja korjattiin (kaksi vikaa on myös julkaistussa versiossa):** uusi WebKit laskee kaavan `tan(atan2())` väärin, kun leveys on annettu ruudun yksiköissä. Etusivun lopun tabletissa sivu siirtyi pois näytöltä, ja Palvelut-sivun demo kutistui nurkkaan. Leveys muutetaan nyt ensin pikseleiksi (`@property`). Omistajan puhelimella vikaa ei ole nähty; oikeaa uusinta Safaria ei ole kokeiltu.

**Testattu:**
- Chromium ja WebKit 1440×900, 1366×768, 390×660 ja 360×560, kaikki kuusi sivua alusta loppuun: ei päällekkäisyyksiä eikä vaakavieritystä. Vähennetty liike: Chromium kaikki neljä kokoa, WebKit 390×660 ja 1366×768.
- Muu ala hiirellä ja näppäimistöllä kummallakin selaimella. Chromiumissa myös jäljitelty puhelimen näppäimistö, pitkät nimet ja alat sekä kuusi muuta kokoa.
- Ketju: selaimen lomakkeen lähettämä runko siepattiin ja ajettiin vastaanottofunktion testiin (11 / 11). Mitään ei lähetetty.
- Sivuston omat testit läpi. Latausraja: 98,5 kt + enintään 472 kt. Koonti ja sen virhetestit läpi.
- Portit: `layout_rules` ja `nav_menu` kaikki läpi. Muut, jotka kaatuivat jo ennen: details 8 → 8, page_hierarchy 85 → 85, typography_hierarchy 16 → 16, composition 20 → 16, **text_stage 25 → 28**. Kolme uutta riviä tulee omistajan antamasta lauseesta, joka on kahtena kappaleena.

**WebKit-testin rajoitukset:** Playwrightin WebKit puuttui, joten käytössä oli WebKitGTK 2.52.6, joka asennettiin vain testikoneeseen. Ikkuna ei mene alle 447 pikselin, joten puhelinkoot mitattiin tarkan kokoisessa kehyksessä ilman kosketusta.

**Huomattu, ei muutettu:** Palvelut-sivun korttien nimi häivytetään vierityksen mukaan, joten se on himmeä, jos vieritys pysähtyy kahden kortin väliin. Käyttämättä jäivät `img/kuura-ikkunapoyta.webp` ja mockupit kuura-etusivu, -ruokalista, -lounas ja -varaus; niitä ei poistettu.

## Kolme korjausta: vapaa ala, taustakuvat ja paluu esimerkkisivuilta (omistaja 1.1.2027)

Ei julkaisua, ei lähetettyjä viestejä, ei uusia tekoälykuvia. kaurivo.comissa on yhä aiempi versio.

**Omistaja hyväksyi version** ("Uusi versio kelpaa", 1.1.2027, versio `9933e57`). Hyväksyntä koskee ilmettä, ei julkaisua.

**1. Vapaa ala.** Napit Ravintola, Kampaamo, Remontti ja Muu ala poistettiin. Nimen alla on aina näkyvä kenttä "Mikä alasi on?" (enintään 60 merkkiä, ei ehdotuksia eikä esimerkkialoja). Tabletilla näkyvät vain nimi, ala ja lause "Teemme demon juuri sinun alasi mukaan."; tyhjänä lause täyttää näytön. Yhteyslomakkeella sama kenttä on aina näkyvissä ja vapaaehtoinen. Tietokanta ja sähköposti eivät vaatineet muutosta: vastaanotto hyväksyi vapaan tekstin jo ennestään. "Esimerkkejä. Teemme sivut kaikille aloille." on etusivulla (esittely ja esimerkit), Palvelut-sivulla (tabletti ja kortit), Työprosessissa (Demo-vaihe ja lopun tabletti) ja Hinnat-sivulla.

**2. Taustakuvien pikselit, syy.** Kuvat olivat liian pieniä ja liian tiukasti pakattuja: seinä 1600 px venyi 2560×1440-ruudulla noin 3000 pikseliin ja pöytä 1800 px noin 4000 pikseliin. 8-bittinen WebP teki tummista sävyistä 16 pikselin ruutuja. Alkuperäiset lähteet olivat tallessa (seinä lasketaan, pöytä on 3D-malli), joten kaikki tehtiin niistä uudelleen eikä mitään suurennettu: seinä 3200×2000, pöytä 3600 px leveä (pieni ruutu 2400 px), 10-bittinen AVIF ja hieno rae. Vanhoille selaimille jää WebP.

**3. Paluu.** "Takaisin Kaurivoon" on kaikissa kolmessa demossa koko ajan näkyvissä sivun omalla pohjavärillä, ja palauttaa samalle sivulle ja samaan kohtaan, vaikka demossa olisi liikuttu tai sivu ladattu uudelleen. Suoraan tulleella linkki vie etusivulle. Selaimen takaisin-painike palauttaa samaan kohtaan.

**Testattu:**
- Chromium: kaikki kuusi sivua alusta loppuun 360×560, 390×660, 1440×900 ja 1920×1080 sekä vähennetyllä liikkeellä 390×660 ja 2560×1440. WebKit: 390×660 ja 1440×900, vähennetyllä liikkeellä 390×660 ja 1366×768. Ei päällekkäisyyksiä eikä vaakavieritystä.
- Nimi ja ala: 100 tarkistusta viidessä koossa ja 34 oikealla 3D:llä, pitkät nimet ja alat, jäljitelty puhelimen näppäimistö, ilman JavaScriptiä. WebKit viisi ajoa läpi.
- Paluu: Chromium 360×560, 390×660, 1366×768, 1440×900 ja 2560×1440; WebKit 447×660 ja 1440×900, vähennetyllä liikkeellä 447×660. Uusi testi `tools/paluutesti.js`. Paluu toimii myös toisen sivuston kehyksessä, kuten esikatselussa (Chromium 390×660 ja 1280×800).
- Ketju: lomakkeen runko siepattiin ja ajettiin vastaanoton testiin (11 / 11). Mitään ei lähetetty.
- Latausraja pitää: ensilataus enintään 97,8 kt (raja 100), sen jälkeen enintään 479 kt (raja 500). Koonti ja 24 virhetestiä läpi.
- Taustat katsottu kuvista 1920×1080, 2560×1440 ja puhelin 2x ja 3x, myös kirkastettuina.
- Portit: `layout_rules` ja `nav_menu` läpi. Ennestään kaatuvat: details 8 → 8, page_hierarchy 85 → 85, composition 16 → 16, **text_stage 28 → 31 ja typography_hierarchy 16 → 20**. Uudet rivit tulevat pyydetystä kaksiosaisesta lauseesta ja sen lisäkohdista.
- `tools/alkutesti.js` ilman 3D:tä: rivi "suoristuu pehmeästi" kaatuu. Se kaatuu samoin hyväksytyssä versiossa (f8dba11); 3D-versiossa se menee läpi.

**Ei testattu:** oikea iPhone ja Safari, oikea puhelimen näppäimistö. WebKitin ikkuna ei mene alle 447 pikselin.

**Käyttämättä jäivät, ei poistettu:** `img/poyta-iso.webp`, `img/mockup/loppu-*.webp` ja edellisellä kierroksella mainitut kuvat.

## Viimeistelykierros: vähemmän toistoa ja tyhjää liikettä (omistaja 1.1.2027, ei julkaistu)

**Kaikki sivut.** Laikukas taustakuva korvattu yhdellä pehmeällä liukuvärillä (hieno rae estää raidat). Yläpalkki on peittävä, liukuu pois alas vieritettäessä ja palaa ylös vieritettäessä, joten sisältö ei kulje sen takaa haaleana. "Esimerkkejä. Teemme sivut kaikille aloille." on enintään kerran sivulla.

**Etusivu.** Nimi- ja alakentät, sininen tabletti ja niiden koodi, kuvat ja testi pois (`loppu.js`, `loppu.css`, `img/yo-*`, `img/loppu-*`, `img/mockup/loppu-*`, `img/poyta-paalla*`, `img/poyta-iso.webp`, `tools/nimitesti.js`). Tilalla "Pyydä maksuton demo." ja painike. Tabletin näytössä on sisältöä ensimmäisestä ruudusta. Paikallaan pysyvä osio 550 → 330 lvh. Hinta ei enää laske ylöspäin, vaan oikea luku häivytetään näkyviin.

**Palvelut.** Viisi korttia ruudukkona ilman karusellia, uudistus, ylläpito ja kokeilulinkit yhdessä osiossa. **Työprosessi.** Vaiheiden matka 760 → 420 lvh, "Mitä tarvitsemme" tavallisena osiona valmis tabletti vieressä. Pyyhkäisy säilyi. **Hinnat.** Viivat ja ravintolakuva pois, ehdot kahdessa ryhmässä: Sivuston hinta ja Juoksevat kulut. **Yhteys.** Tietokantalause pois lomakkeen alta; sama tieto on yhä tietosuojaselosteessa ja UKK:ssa.

**Tietosuoja.** Selaimen muistia koskeva kohta vastaa nyt sitä, ettei etusivu tallenna nimeä tai alaa.

**Esimerkkisivut.** Paluulinkin haalistava kaista pois: leveällä linkki on omalla pohjallaan, puhelimessa pohja peittää koko rivin. Siru: palvelulista alkaa otsikon alta (ennen noin 100 px tyhjää), "45 min" ja "59 €" eivät katkea riviltä toiselle. Saumalta poistui samalla puhelimen kova taustanvaihto (`layout_rules` A2).

Sivun pituus ruutuina, ennen → jälkeen: 1366×768 etusivu 9,4 → 6,8, palvelut 10,2 → 4,2, työprosessi 14,1 → 6,9, hinnat 3,8 → 3,4. 390×844 etusivu 10,2 → 7,4, palvelut 10,4 → 5,4, työprosessi 14,1 → 7,5, hinnat 4,2 → 3,7.

**Testattu (Chromium):** kuvasarjat 1366×768, 1920×1080 ja 390×844 sekä vähennetty liike 1366×768 ja 390×844; 3D-alku ohjelmallisella piirrolla. Testit alku, hinnat (uusi: oikea hinta joka ruudussa), tarjous, vuorot, pyyhkäisy, tekstit, painallus (etusivu), paluu, demot, mockupit, lataus, vastaanotto ja koonti 24/24. `layout_rules` A1–A5 pääsivuille, A2 demoille, ja `nav_menu` läpi.

**Ei testattu:** oikea puhelin, Safari ja Firefox, lomakkeen lähetys. New Title ja Satoshi eivät ole repossa, eikä Fontsharea saanut haettua tässä ympäristössä: New Title mitattiin yhtä leveällä sijaisfontilla, ja Satoshin tilalla oli varafontti. Varafontilla `esimtesti` ja `tekstitesti` kaatuivat puhelinkoossa samoin kuin ennen muutoksia, koska leveä varafontti levittää sivua. `tools/vaihdot.js` ja `tools/kuvasarja.js` nojaavat vanhaan rakenteeseen; `vaihdot.js` jää jumiin jo ennestään.

## Avoinna
- **Sähköposti-ilmoitus odottaa Zohon palautusta (omistaja 1.1.2027).** Sovellussalasanaa ei vielä ole, joten Supabaseen ei ole tallennettu mitään, ja viiden testin virhe `SMTP_SALASANA puuttuu` johtui siitä. Lomakkeen testaus on lopetettu: testiviestejä ei lähetetä ennen omistajan uutta lupaa. Siihen asti pyynnöt tallentuvat tauluun `kaurivo_demo_requests`, mutta niistä ei tule ilmoitusta, ja kävijä saa ohjeen kirjoittaa itse. Kun Zoho toimii: sovellussalasana Supabaseen nimellä `SMTP_SALASANA`, sitten yksi testi luvalla. Taulun seitsemän testiriviä lähtevät ensimmäisen onnistuneen pyynnön mukana.
- **Demotoivelomake (`/demo-review/`) käyttää yhä FormSubmitia eikä toimi.** Sama koskee GitHub Pages -kopiota. Korjaus vaatii oman luvan.
- Seloste 26.12.2026: säilytysajat ja käsittelyperusteet lisätty demotoiveille, asiakaspalautteelle ja palautekutsuille omistajan päätöksen mukaan. Poisto tehdään käsin; automaattista poistoa ei ole eikä luvata.
- Oikealla puhelimella sivustoa on kokeillut vain omistaja, viimeksi harjoitussivustoa 29.12.2026. Omat testit on ajettu Playwrightin Chromiumilla, WebKitillä ja Firefoxilla.
- Tietosuojaseloste: osoite näkyy kaurivo.comissa 30.12.2026 alkaen. Se tulee Renderin asetuksista, ei reposta. Lause selaimen muistista korjattiin vastaamaan uutta sivustoa (omistaja hyväksyi 23.12.2026).

## Animaatioiden korjaus 1.1.2027 (omistajan palaute esikatselusta)

- **Palvelut, kortti "Etusivu":** vetokahva oli osa kuvaa, joten mikään ei liikkunut. Nyt kortissa on oikea ennen ja jälkeen -vertailu (`parts/vertaa.js`): raja käy kerran itse molemmilla puolilla ja sitä voi vetää hiirellä, sormella tai nuolinäppäimillä. Muut kortit ovat edelleen kuvia.
- **Työprosessi:** vaihdot kestivät vain 2–3 hiiren rullan askelta ja väistyvä kuva suureni yli nelinkertaiseksi ja leikkautui janaan. Vaihtoihin on noin 1,5-kertaisesti enemmän vieritystä, kuva väistyy kokonaisena oikealle ja seuranta on pehmeämpi (130 ms).
- **Hinnat:** hinnoissa ei ollut avautuessa liikettä ja alemmat tekstit tulivat myöhässä yksitellen. Hinnat nousevat kerran esiin (luku on alusta asti oikea) ja tekstit käynnistyvät aiemmin. Sama koskee muidenkin sivujen tekstejä.
- Testit: `tools/vertaatesti.js` (uusi), hinta-, tarjous-, vuoro-, pyyhkäisy-, teksti-, painallus-, mockup- ja paluutesti. Ei testattu: oikea puhelin, Safari, Firefox.

## Etusivun hinta pois ja liike kaikkiin kortteihin 1.1.2027 (omistajan pyyntö)

- **Etusivu:** hintaosio poistettu. Hinnat ovat Hinnat-sivulla.
- **Palvelut, "Mikä näistä sopii sinulle?":** kaikki viisi korttia liikkuvat (`parts/kortit.js`, `parts/vertaa.js`). Kylpyhuoneen raja käy puolelta toiselle, hinnat ja aukioloajat tulevat rivi kerrallaan, ajanvaraus valitaan ja tarjouspyyntö täytetään. Seitsemän sekunnin kierros, viisi kertaa aina kun kortti tulee näkyviin. Jos laite pyytää vähentämään liikettä, kortit ovat valmiita kuvia.
- Uudet tekstikuvat: `siru-varaus-tyhja` ja `sauma-taytto` (lähde `tools/mockupit.html`).
- Testit: `tools/korttitesti.js` (uusi), vertaa-, hinta-, teksti-, painallus-, paluu- ja mockuptesti. Painallustestin 3D-tila ylitti kerran rajan (101 ms, raja 100 ms) ja meni läpi kahdessa uusinnassa. Ei testattu: oikea puhelin, Safari, Firefox.

## Korttien ja tabletin vieritysanimaatiot takaisin 2.1.2027 (omistajan pyyntö)

- **Palvelut, "Mikä näistä sopii sinulle?":** kortit liikkuvat vieritettäessä taas sivusuunnassa ja esittäytyvät yksi kerrallaan (`palvelut.js`, pohjana versio `35f027e`). Keskelle tullut kortti esittää kerran sisältönsä (`parts/kortit.js`). Vieritysmatka on 480 lvh, alun perin 620. Korvaa 1.1.2027 tehdyn ruudukon; ruudukko näkyy enää, kun liike on pois päältä.
- **Työprosessi, "Mitä tarvitsemme sinulta":** osat lentävät taas yksitellen tyhjään tablettiin, kun tekstit vaihtuvat (`prosessi.js`). Matka 490 lvh, alun perin 470, jotta tekstit ehtii lukea pienellä puhelimella.
- Testit läpi: kortti-, vuoro-, mockup-, vertaa-, teksti-, paluu-, tarjous-, hinta- ja painallustesti sekä pyyhkäisytesti koossa 390×844. Ei testattu: oikea puhelin, Safari, Firefox, `tarkista_testi.sh`.

## Sujuvampi liike ja aina näkyvä yläpalkki 2.1.2027 (omistajan pyyntö)

- **Yläpalkki:** pysyy näkyvissä koko vierityksen ajan kaikilla sivuilla. Ainoa poikkeus on etusivun alun tablettianimaatio.
- **Palvelukortit:** himmennys on omana kerroksenaan eikä kortti enää rajaa liikkuvia osiaan, joten selain ei piirrä kortteja uudelleen joka ruudussa. Keskikuvan erillinen zoomaus poistettu. Vieritysmatka 560 lvh (oli 480), ja siirtymälle jää suurempi osa matkasta.
- **Työprosessin laitteet:** reunan paksuus tehtiin seitsemällä päällekkäisellä levyllä. Nyt levyjä on yksi.
- Mittaus (Chromium, 1538×790, ohjelmallinen näytönohjain, yli 25 ms:n ruudut vierityksen aikana): työprosessin aikajana 41–56 → 3–7, tabletti 49–76 → 0, palvelukortit 5–19 → 0–5. Omistajan koneella ei ole mitattu.
- Uusi testi `tools/palkkitesti.js`: palkin linkit näkyvissä ja klikattavissa kaikilla sivuilla kolmessa koossa, liikkeellä ja ilman.
- Testit läpi: palkki-, kortti-, vuoro-, vertaa-, mockup-, teksti-, paluu-, tarjous-, hinta- ja alkutesti sekä pyyhkäisytesti koossa 390×844. Painallustesti ylittää välillä rajan (101–108 ms, raja 100 ms) etusivun 3D-tilassa ja Palvelut-sivulla; sama tulos tulee edellisestä versiosta. Ei testattu: oikea puhelin, Safari, Firefox, `tarkista_testi.sh`.
