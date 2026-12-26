# Puhelinkokeilu

Omistaja 23.12.2026: "Toimii puhelimella" (yksityinen artifact, uusin versio ja demopyyntö). Laitetta ja selainta ei kerrottu. Ennen julkaisua: osoite tietosuojaselosteeseen, koko sivuston lopputarkistus ja erillinen julkaisulupa.

---

# Tekijäteksti yhteyssivulle

Omistaja 23.12.2026: "Lisää teksti A". Uusi lyhyt osio `#kaarlo` kohdan "Kun viesti on lähtenyt" jälkeen: "Hei, olen Kaarlo. Vastaan itse jokaiseen yhteydenottoon ja olen mukana ensimmäisestä demosta julkaisuun asti." Lähde: omistajan oma teksti nykyisellä kaurivo.com-etusivulla.

Kokeiltu ensin samaan osioon (6 uutta FAIL-riviä, liikaa tekstitasoja) ja isona keskitettynä osiona (4). Valittu: nimi vasemmalla, teksti oikealla, otsikko UKK-otsikon kokoinen (3 uutta):
- 768 px: porras 44 → 34 px = 1,29, raja 1,3
- 1440 px: yksi vierityskohta 76 % tyhjää, raja 70 %
- 390 px: osio 67 % tyhjää, raja 60 %

Portteja ei muutettu. Yhteyssivu: päällekkäisyys 0 / 374, ei vaakavieritystä 320–1440 px. Merkinnät PASS, ensilataus 10/10. Muiden sivujen portteja ei ajettu; uudet tyylit koskevat vain osiota `#kaarlo`.

---

# Päätös 23.12.2026: sähköpostipainike pysyy

Omistaja: "Pidä sähköpostipainike." Demopyyntö avaa kävijän oman sähköpostin; ei lomakepalvelua. Testattu selaimella 390 ja 1440 px: tyhjä lomake ei lähde, täytetty tekee oikean viestin osoitteeseen hello@kaurivo.com (myös ä, ö ja &). Ei testattu oikealla sähköpostiohjelmalla.

Omistajan luvalla painikkeen teksti on nyt "Avaa sähköposti" (ennen "Lähetä demopyyntö"), ja ohje alkaa "Sähköpostisi aukeaa valmiilla viestillä." Yhteyssivu 390, 768 ja 1440 px: 10 porttia ilman uusia FAIL-rivejä, päällekkäisyys 0 / 336.

---

# Kierros 14: tietosuojaseloste omistajan tiedoilla

Omistaja 23.12.2026: rekisterinpitäjä, hello@kaurivo.com, Zoho Mail (EU), säilytys 12 kk viimeisestä yhteydenotosta, palvelin Render. **Osoite puuttuu yhä**, merkitty hakasulkein; sivu on edelleen luonnos. Y-tunnusta ei vielä ole (omistaja 23.12.2026), joten kohta poistettiin; lisätään, kun tunnus on saatu.

- **Käsittelyperuste (omistaja hyväksyi 23.12.2026: "Hyväksyn perusteen"):** oma yritys = sopimusta edeltävät toimet (6 art. 1 b), työnantajan edustaja = oikeutettu etu (6 art. 1 f).
- **Render:** IP-osoitteen käsittely ja EU–USA-tietosuojakehys luettu Renderin omista ehdoista (render.com/privacy ja /dpa) 23.12.2026. Zohon EU-sijainti on omistajan tieto, ei tarkistettu.
- **Selaimen istuntomuisti** (ensilataus ja demojen linkkiklikkaus) kerrotaan evästekohdassa; evästeitä 0.

Tietosuoja-sivu 390, 768 ja 1440 px: 10 porttia ilman uusia FAIL-rivejä, päällekkäisyys 0 / 148, ei vaakavieritystä (myös 320 px). Koko sivuston ajossa `experience` l tulee kaatumaan: osoite on nyt sekä yhteyssivulla että selosteessa. Porttia ei muutettu.

---

# Kierros 13: hinnat vahvistettu, alv-maininta vaihdettu

**Omistajan päätös 23.12.2026:** hinnat 990 €, 1 900–3 500 €, 10–30 €/v ja 5–20 €/kk pysyvät. Kaurivo ei ole alv-rekisterissä. "+ alv" ja "Hinnat ilman arvonlisäveroa." poistettu Hinnat-sivun ehdoista ja meta-kuvauksesta, tilalla "Hintoihin ei lisätä arvonlisäveroa." Rivin otsikko on nyt "Arvonlisävero".

Tarkistettu Hinnat-sivulta 390, 768 ja 1440 px: 10 porttia, FAIL-rivit samat kuin ennen; päällekkäisyys 0 / 420; merkinnät PASS; ei vaakavieritystä (myös 320 px). Muut sivut eivät muuttuneet. Vanhoja versioita ja `docs/kaurivo`-sivustoa ei muutettu; vanhoissa versioissa on yhä vanha alv-maininta, ja `docs/kaurivo` (kaurivo.com) sanoo "alv 0 %" ja "ilman arvonlisäveroa".

---

# Kierros 12: ajanvaraus sisältyy laajempaan sivustoon

**Omistajan päätös 23.12.2026: "Ajanvaraus sisältyy"** (M5 ratkaistu). Hinnat-sivulla laajempi sivusto: "4–8 sivua, työnäytteet, tarjouspyyntö tai ajanvaraus ja oma päivitys." Ajanvaraus poistettu lisätoiminnoista, ja kuvan kuvauksesta sana "lisätoiminto". Sama sisältö kuin Palvelut-sivulla.

Tarkistettu Hinnat-sivulta 390, 768 ja 1440 px: 10 porttia ilman uusia FAIL-rivejä, päällekkäisyys 0 / 420, ei vaakavieritystä. Muut sivut eivät muuttuneet, eikä niitä ajettu uudelleen.

---

# Kierros 11: riippumattoman arvion korjaukset

Omistajan lupa 23.12.2026: "Korjaa arvion viat" (neljä vikaa ja etusivun lause).

- **Ensinäkymä:** otsikon alla "Teemme verkkosivut ravintoloille, kampaamoille ja remonttiyrityksille." Puhelimella myös Pyydä demo heti; ≥ 768 px painike on jo yläpalkissa. Matalalla pystypuhelimella laite siirtyy painikkeen alle.
- **Pysäytyskuva, reduced motion ja ilman JS:ää:** vaakanäytöllä teksti on kuvan vieressä, otsikko näkyy heti (1440 × 900: 947 → 118 px).
- **Demolinkit:** alleviivattu; "Pöytä- ja ajanvaraus" on nyt Pöytävaraus (Kuura) ja Ajanvaraus (Salonki Siru).
- **Viiva ja painike:** paikka lasketaan painikkeen lopullisesta asennosta; rako 0 px paljastuksen jälkeen (etusivu ja Hinnat, 390 ja 1440).

FAIL-rivit 399 → 404. Uudet viisi (390–1920 px) ovat samaa asiaa: uusi lause on heron neljäs tekstitaso, portti sallii kolme (havainnekuvamerkintä lasketaan yhdeksi). Portteja ei muutettu. Päällekkäisyys 0 / 2727, merkinnät PASS, heikko laite 16/16, ensilataus 10/10 (75,3–87,7 kt), load 0 FAIL, `demo_variety` PASS.

Jäi: 320 × 568 -puhelimen pysäytyskuvassa painike on 63 px ruudun alla. Ei testattu: oikea laite, Safari, Firefox. Arvosanaa 6/10 ei ole arvioitu uudelleen.

Odottaa omistajaa: tietosuojan tiedot, ajanvarauksen hinta (M5), tekijän ja yrityksen tiedot, lomakkeen lähetystapa.

---

# Riippumaton arvio k10-versiosta: 6/10

Tehty omistajan luvalla 22.12.2026. Arvioija oli erillinen agentti, joka ei nähnyt rakennusta. AI-vaikutelma 5/10. Sivustoa ei muutettu arvion perusteella. Tila: HOLD.

**Rakentajan tarkistus: pitää paikkansa**
- Kriittinen: tietosuojaselosteessa on luonnosmerkintä ja neljä omistajan täydennettävää kohtaa.
- Etusivun ensinäkymä ei sano "verkkosivut" eikä kenelle; puhelimen liikeversiossa painike ei näy heti.
- Pysäytyskuvaversio ja reduced motion työpöydällä: pääotsikko jää ruudun alle (1440 × 900: 947 px; 1366 × 650: 932 px; 1100 × 800: 853 px). Puhelimella otsikko ja painike näkyvät.
- Palvelut lupaa ajanvarauksen laajempaan sivustoon, Hinnat sanoo sen hinnoiteltavan erikseen (M5).
- Salonki Siruun ei ole linkkiä yhdeltäkään pääsivulta; demolinkit näyttävät tavalliselta luettelolta.
- Hinnat: viiva jää 10 px irti painikkeesta. Syy: viiva lasketaan painikkeen nousuanimaation alkuasennosta. Sama vika on etusivun uudessa lopussa (k10).
- Tekijää, yritystietoja ja puhelinta ei ole. Lomake avaa sähköpostiohjelman.

**Ristiriidassa omistajan aiempien päätösten kanssa:** heron ristikuva ("Ristikuva riittää") ja ensinäkymä ("Hyväksyn ensinäkymän"). Näitä ei muuteta ilman uutta päätöstä.

---

# Kierros 10: etusivun loppu, yksi viiva

**Omistajan valinta 22.12.2026: "Toteuta A, yksi viiva".** Leveyksillä ≥ 900 px "Demo ensin" ja "Pyydä oma demo" ovat yksi sommitelma: viiva alkaa Pyydä demo -painikkeesta ja nousee vaiheiden 1–4 läpi. Alle 900 px ja ilman JavaScriptiä asettelu on ennallaan.

- FAIL-rivit 396 → 399. Uudet kolme ovat composition-portin "space above" #aloita-osiolle (−108, −121 ja −129 px leveyksillä 1100, 1440 ja 1920): portti olettaa osioiden olevan allekkain, mutta tässä vaihe 1 on tarkoituksella painikkeen rinnalla. Porttia ei muutettu.
- Korjattu samalla: jos leipäfontti latautui vasta asettelun jälkeen, viiva jäi 38 px irti painikkeesta. Asettelu lasketaan nyt uudelleen jokaisen fonttilatauksen jälkeen (`loadingdone`); testattu hidastetulla fontilla ennen ja jälkeen.
- Päällekkäisyys 0 / 2780, merkinnät PASS, heikko laite 16/16, ensilataus 10/10 (73,9–86,3 kt), load 0 FAIL, `demo_variety` PASS. Reduced motion, ilman JS:ää ja koon muutos 1440 → 390 → 1440 katsottu.
- Ei testattu: oikea laite, Safari, Firefox.

---

# Etusivun loppu työpöydällä: kaksi ehdotusta

Ehdotusvaiheessa sivustoa ei muutettu. Kuva: `vertailu/etusivun-loppu-1440.webp`. Tekstit ja linkit ennallaan, muutos koskisi vain leveyksiä ≥ 900 px.

- **A (suositus):** "Demo ensin" ja "Pyydä oma demo" yhdeksi sommitelmaksi. Sama viiva lähtee Pyydä demo -painikkeesta ja nousee vaiheiden 1–4 läpi.
- **B:** osiot erikseen, "Pyydä oma demo" tummalla pohjalla koko leveydellä.

| 1440 px | Nyt | A | B |
|---|---|---|---|
| Lopun korkeus alatunnisteineen | 1389 px | 879 px | 1172 px |
| Tyhjää viimeisessä näkymässä (experience b, raja 70 %) | 93 % | 84 % | 91 % |

Kumpikaan ei alita tyhjyyden rajaa. Molemmat toisivat composition-porttiin 3 uutta FAIL-riviä (osion yläväli: A:ssa osiot ovat limittäin, B:ssä tumma pohja alkaa heti); ne pitää ratkaista toteutuksessa. Mitattu etusivulta leveyksillä 1100, 1440 ja 1920: composition, page_hierarchy, layout_rules sekä experience b, c, e, f, i, j, k.

---

# Kierros 9: puhelimen osio-otsikot 36 px

**Omistajan valinta 22.12.2026: "Valitse C, 36 px".** Kaikki osio-otsikot, UKK-otsikko ja etusivun heron toinen ja kolmas teksti ovat alle 768 px:n leveydellä 36 px. Pääotsikko on ennallaan (48 px leveydellä 390). Tabletti ja työpöytä eivät muuttuneet.

- FAIL-rivit 417 → 396 (page_hierarchy 70 → 55, typography_hierarchy 35 → 30, composition 24 → 23). Muiden porttien määrät ennallaan.
- Ei vaakavieritystä kuudella sivulla leveyksillä 320 ja 390. Merkinnät PASS, heikko laite 16/16, päällekkäisyys 0 / 2866, ensilataus 10/10, `demo_variety` PASS.
- Ei testattu: oikea laite, Safari, Firefox.

---

# Otsikkovertailu puhelimelle

Vertailuvaiheessa sivustoa ei muutettu. Kuvat: `vertailu/otsikot-{index,palvelut,hinnat}-390.webp` (etusivun kuvasta puuttuu hero). Pääotsikko on kaikissa 48 px.

| | Osio-otsikot | UKK-otsikko | FAIL-rivit 390 px (page_hierarchy + typography_hierarchy + composition) |
|---|---|---|---|
| A, nyt | 44 px | 34 px | 28 |
| B | 38 px | 28 px | 25 |
| C, suositus | 36 px | 36 px | 7 |

C:n seitsemän riviä eivät johdu osio-otsikoiden koosta. Mitattu vain leveydellä 390 px ja vain näillä kolmella portilla.

---

# Kierros 8: porttien FAIL-rivien läpikäynti

Tila: **HOLD.** Ei julkaisua eikä riippumatonta arviota. Portteihin ei koskettu.

## Korjattu
1. **Pakollinen merkintä "Havainnekuva, kuvitteellinen yritys" ei näkynyt** Työprosessi- ja Yhteys-sivujen vertailukuvissa millään leveydellä. Se oli koodissa, mutta kuvan rajaus (`clip-path`) leikkasi sen pois. Näkyy nyt myös vähennetyllä liikkeellä ja ilman JavaScriptiä. Uusi tarkistus `tools/merkinnat.js` vertaa ruudun pikseleitä: ennen 18 FAIL, nyt kaikki PASS.
2. Palvelut puhelimella: "-vertailu" katkesi väliviivan kohdalta kahdelle riville.
3. Palvelut: liian suuri väli ennen "Jokaiseen demoon yksi oma toiminto" -osiota (126 → 110 px).
4. Etusivun pysäytyskuvaversio: otsikko oli kiinni kuvan merkinnässä. Portit eivät tätä huomanneet; väliä lisättiin 28 px.

Sama merkintävika on koodin perusteella myös vanhassa `preview/kaurivo-viilto/`-versiossa. Siihen ei koskettu.

## Rivit: 425 → 417
Kahdeksan riviä poistui, uusia ei tullut. Jäljelle jääneet 417 riviä luokiteltuna:

| Luokka | Rivejä | Mitä |
|---|---|---|
| Suunnitteluvalinta, omistaja päättää | 238 | otsikkokoot 94, väljyys 67, tekstin määrä 51, liikkeen kestot 24, muut 2 |
| Väärä hälytys | 125 | ks. alla |
| Puuttuva kirjaus | 48 | `data-depicts` 18, hero-DNA, `data-relates` ja väriroolit 18, design-notes 12 |
| Rajatapaus | 6 | yhdestä kahdeksaan pikseliä yli tai alle rajan |

Väärät hälytykset:
- nav_menu 48: hampurilaista haetaan leveyksiltä 768 ja 1440, joilla on hyväksytty linkkirivi.
- experience b 30: viistottu painike ja kuva luetaan keskeneräiseksi paljastukseksi. Joukossa on kolme havaintoa vaiheen otsikosta, joka ei ollut vielä tullut esiin ruudun alareunassa.
- page_rules 24: "Siirry sisältöön" -ohituslinkki luetaan toiseksi painiketekstiksi.
- experience e 12: demokuvan kehyksen väri luetaan osion taustaksi.
- composition 9: viiltoviiva, kiinnitetty kuva ja suljetut UKK-vastaukset sotkevat välin mittauksen.
- page_rules 2: tyhjä tekstikenttä luetaan aukoksi.

## Omistajan päätettävät
- **Otsikkokoot (94).** Puhelimella pääotsikko on 48 px ja osio-otsikot 44 px, eli lähes samat. Hierarkia on heikko, ja tämä on aito suunnitteluheikkous. Suositus: pienemmät osio-otsikot puhelimella.
- **Väljyys (67).** Työpöydällä etusivun kaksi viimeistä osiota ovat 90–96 % tyhjiä.
- **Tekstin määrä (51).** Esimerkiksi etusivulla kuuden kohdan lista, raja 4.
- **Liikkeen kestot (24).** 0,7–1,2 s; sivuston suunnitelmassa on kolme tekstiliikettä, portti sallii yhden.

## Testattu
- 17 porttia, `demo_variety` PASS, heikko laite 16/16, päällekkäisyys 0 / 2874, ensilataus 10/10 (71–83 kt), merkinnät kaikilla viidellä sivulla kolmella leveydellä ja kolmessa tilassa.
- Ei testattu: oikea laite, Safari, Firefox. Luokittelu on tekijän oma, ei riippumaton arvio.

---

# Elokuvaversio on Kaurivon varsinainen sivusto

**Omistajan päätös 22.12.2026: "Valitse elokuvaversio".** Jatkotyö tehdään tähän kansioon. `preview/kaurivo-viilto/` (3D-versio) ja vanhemmat versiot säilyvät koskemattomina. Tila on yhä **HOLD**: valinta ei ole julkaisulupa.

## Tarkistettu valinnan yhteydessä (sivustoa ei muutettu)
- Ei rikkinäisiä paikallisia viittauksia. Sivut ja demot käyttävät vain tämän kansion tiedostoja, joten sivusto on siirrettävissä kokonaisuutena.
- Fontsharen fontit eivät ole repossa. Ne haetaan julkaisuvaiheessa (`fonts/README.md`).
- 22 kuvatiedostoon (669 kt) ei ole viittausta. Ne eivät lataudu kävijälle. Poisto vaatii omistajan luvan.

## Portit: 425 FAIL-riviä kierroksen 7 ajossa
"Ei uusia FAIL-rivejä" ei tarkoita, että portit menisivät läpi. Yhdeksän porttia kaatuu ja kahdeksan menee läpi:

| Portti | FAIL |
|---|---|
| experience | 116 |
| page_hierarchy | 70 |
| page_rules | 64 |
| nav_menu | 48 |
| typography_hierarchy | 35 |
| text_stage | 31 |
| composition | 30 |
| hero_dna | 19 |
| design_notes | 12 |

Läpi: decor_shadow, demo_shots, details, layout_rules, load, no_forms, proof, signature.

- Samat rivit toistuvat usealla leveydellä, joten erillisiä asioita on selvästi vähemmän.
- nav_menu: etusivun rivit tulevat leveyksiltä 768 ja 1440, joilla näkyy omistajan hyväksymä linkkirivi eikä hampurilaista. 390 px menee läpi.
- design_notes ja osa hero_dna-riveistä: suunnittelukirjaukset puuttuvat.
- Muita rivejä ei ole käyty läpi yksitellen. Ne pitää jakaa ennen julkaisua kolmeen: aito vika, hyväksytty poikkeama ja puuttuva kirjaus.

## Avoinna ennen julkaisua
1. Tietosuojaseloste (K1): rekisterinpitäjä, Y-tunnus ja osoite, käsittelyn peruste, sähköpostipalvelu ja säilytysaika.
2. Hinnat (M5): omistajan vahvistus. Ajanvaraus on Palvelut-sivulla osa laajempaa sivustoa ja Hinnat-sivulla erikseen hinnoiteltava.
3. FAIL-rivien läpikäynti ja korjaukset.
4. Riippumaton arvio (omistajan luvalla) sekä `demo_origin_gate` ja `release_safety` samalle versiolle.
5. Kokeilu oikealla puhelimella: kierrosten 6 ja 7 muutokset.

---

**Omistajan päätös 22.12.2026: "Ristikuva riittää".** Liike A → B → C jää ristikuvaksi, eikä välikuvia tehdä. Alempana olevat maininnat odottavista välikuvista eivät ole enää voimassa. Muutos koski vain koodin kommentteja.

# Elokuvakokeilu, kierros 7: logon teksti SVG-muotoon

Tila: **HOLD.** Ei julkaisua eikä riippumatonta arviota.

## Mitä tehtiin
- Logon sana KAURIVO on nyt vektoripolku (`parts/sanamerkki.svg`, 1,4 kt) kaikilla kuudella sivulla. Panchang-fonttia (20 kt) ei enää ladata, eikä sitä tarvitse hakea julkaisuvaiheessa tälle versiolle.
- Polku tehtiin samasta fontista Chromiumin PDF-tulosteen ja `pdftocairo`n kautta. Asennuksia ei tehty. Fontin lisenssin kohta 01 sallii logon ja vektoripiirroksen teon.
- Käyttämätön `.wordmark`-tyyli poistettiin. Fonttitiedosto on yhä paikallisessa `fonts/`-kansiossa (ei repossa).
- Herokuvien laadut palautettiin kierroksen 5 tasolle, koska tilaa vapautui. Kierroksella 6 mainittu pehmeä WebP-pysäytyskuva korjaantui samalla.

## Mitattu
| Versio | Ensilataus k6 | Nyt (raja 100 kt) |
|---|---|---|
| Liike, puhelin 1x | 88,7 kt | 70,7 kt |
| Liike, puhelin 3x ja työpöytä | 96,2 kt | 81,3 kt |
| Pysäytyskuva, puhelin 1x | 89,3 kt | 72,3 kt |
| Pysäytyskuva, työpöytä | 96,6 kt | 83,1 kt |

- Liike valmis 2,3–2,7 s. LCP 0,7–0,8 s.
- Logon paikka ja koko ovat samat kuin ennen (0,02 px:n tarkkuudella). Kirjainten reunoissa on alle pikselin eroja, 1x–3x.

## Testattu
- 17 porttia: samat FAIL-rivit kuin kierroksella 4. `demo_variety` PASS, heikko laite 16/16, kuva A kerran 6/6, päällekkäisyys 0 / 2861, `tools/ensilataus.js` 10/10.
- Ei testattu: oikea laite, Safari, Firefox, ruudunlukija. Logolinkin nimi "Kaurivo, etusivu" on ennallaan.

---

# Elokuvakokeilu, kierros 6: ensilataus alle 100 kt

Tila: **HOLD.** Ei julkaisua eikä riippumatonta arviota.

## Oikaisu kierroksiin 3–5
Liikeversion ensilataukseksi ilmoitettiin 99–100 kt. **Luku oli väärä.** Mittari luki tavut siinä järjestyksessä kuin tapahtumat saapuivat, ja leipätekstin fontti (Satoshi, 42 kt) jäi pois. Aikaleimoista mitattuna fontti valmistui aina ennen load-tapahtumaa, eli todellinen luku oli 131–141 kt.

## Mitä tehtiin
- **Latausjärjestys etusivulla** (`gen.py`): Satoshi ja pysäytyskuvaversion seuraavan osion kuva haetaan vasta ensinäkymän jälkeen. Siihen asti leipäteksti näkyy järjestelmäfontilla. Samalla käynnillä toisella kerralla ne haetaan heti. Ilman JavaScriptiä mikään ei muutu.
- **Kevennys** (`tools/kehykset.py`): kuva A 18 → 14 kt ja pysäytyskuva 20 → 15 kt (AVIF, 1248 px).
- **Pysyvä tarkistus:** `tools/ensilataus.js` mittaa aikaleimoista ja kaatuu, jos raja ylittyy.
- Fonttia ei pienennetty, koska Fontsharen lisenssi kieltää osajoukotuksen.

## Mitattu (150 ms, 1,6 Mbit/s, CPU 4x, ei palvelimen pakkausta)
| Versio | Ennen | Nyt | load ennen → nyt |
|---|---|---|---|
| Liike, puhelin 1x | 130,8 kt | 88,7 kt | 1,1 → 0,9 s |
| Liike, puhelin 3x ja työpöytä | 141,4 kt | 96,2 kt | 1,2 → 0,9 s |
| Pysäytyskuva, puhelin 1x | 189,3 kt | 89,3 kt | 1,4 → 0,9 s |
| Pysäytyskuva, työpöytä | 257,7 kt | 96,6 kt | 1,8 → 0,9 s |

- Kokonaismäärä pieneni vain 1–5 kt: fontti ja kuva ladataan yhä, mutta ensinäkymän jälkeen.
- Liike valmis 2,3–2,7 s (rajat 3 s ja 4 s). LCP noin 0,8 s, CLS ≤ 0,001.

## Testattu
- 17 porttia: samat FAIL-rivit kuin kierroksella 4. `demo_variety` PASS. Heikko laite 16/16, kuva A kerran 6/6, WebP-varaversio, päällekkäisyys 0 / 2861.
- Ei testattu: oikea laite, Safari, Firefox. WebP-varaversion ensilatausta ei mitattu erikseen.

## Jäi
- WebP-pysäytyskuva (vain selain ilman AVIF-tukea tai JavaScriptiä) on näkyvästi pehmeämpi pakkauksen takia.
- Logon tekstin fontti (Panchang, 20 kt) ladataan vain sanaa KAURIVO varten. Sen korvaaminen SVG-logolla säästäisi noin 20 kt joka sivulla.

---

# Elokuvakokeilu, kierros 5: omistajan uudet A, B ja C

Tila: **HOLD.** Ei julkaisua eikä riippumatonta arviota. Yksityinen kokeiluversio: https://claude.ai/artifact/F6N65S8Y3WnhSvuDoGXbto

## 1. Mitä tehtiin
- **Uudet kuvat** (1248 × 832) ovat muuttamattomina kansiossa `img/elokuva/alkuperaiset/`. Edelliset on siirretty kansioon `alkuperaiset/pilotti-1/`.
- **C-liitos** (`tools/liita-siru.py`): demo piirretään tyhjälle näytölle. C:n oma heijastus erotetaan kermasta ja lisätään demon päälle valona. Kerma korvautuu demon valkoisella. Näytön ulkopuoli on pikselilleen alkuperäinen ennen pakkausta. Vertailu: `vertailu/c-liitos-k5.webp`.
- **Painorajat** (`tools/kehykset.py`, `gen.py`, `elokuva.js`): AVIF ja WebP-varaversio, leveydet 800 ja 1248 px. B ja C haetaan samassa leveydessä ja muodossa kuin selaimen valitsema A. Skripti kaatuu, jos jono ylittää 180 kt.
- **Ei ylösskaalausta:** suurin tiedosto on alkuperäinen 1248 px. Siksi 2x-näytölle ei ole omaa kokoa.
- **iPhone-korjaus:** heikon laitteen ehto katsoi ydinmäärää (enintään 4). Lähteiden mukaan Safari ilmoittaa iPhonessa enintään 2 ydintä, joten iPhone olisi saanut pelkän pysäytyskuvan. Ydinmäärä ratkaisee nyt vain, kun selain kertoo myös muistin.
- **Reunahäivytys** kavennettu 14 %:sta 6,5 %:iin, koska se harmaannutti näytön vasemman ja oikean kulman.

## 2. Levyn paikka
Vaihekorrelaatio viidestä rungon kohdasta: suurin ero A–B ja A–C on 0,07 px. Levy on samassa paikassa.

## 3. Mittaukset (150 ms, 1,6 Mbit/s, CPU 4x)
| Näkymä | Kuvajono (raja) | Ensilataus (raja 100) | Liike valmis (raja) |
|---|---|---|---|
| 390, 1x | 42 kt (180) | 89 kt | 2,3 s (3 s) |
| 390, 3x | 106 kt (180) | 99,6 kt | 2,6 s (3 s) |
| 1440, 1x | 106 kt (400) | 99,6 kt | 2,7 s (4 s) |
| 1440, 2x | 106 kt (900) | 99,6 kt | 2,7 s |

- **Pysäytyskuvaversio** (heikko laite, saveData, vähennetty liike) ylittää 100 kt: 189 kt puhelimella, 258 kt työpöydällä. Herokuva on 10–20 kt. Loput tulevat Satoshi-fontista ja seuraavan osion demokuvasta, jonka selain hakee ennakkoon, koska hero on lyhyt. Tätä ei ole aiemmin mitattu.

## 4. Testattu
- 17 porttia: samat FAIL-rivit kuin kierroksella 4. Yksi uusi rivi (`hinnat.html@1440`, tekstin peittävyys) ei toistunut kahdessa uusinta-ajossa. `demo_variety` PASS.
- Heikko laite 16/16 (uutena iPhone-tapaus), kuva A kerran 6/6, WebP-varaversio 390 ja 1440, päällekkäisyys 0 / 2861.
- Ei testattu: oikea iPhone tai Android, Safari, Firefox, ruudunlukija (rakentajan testit).
- **Omistajan puhelinkokeilu 22.12.2026:** "Liike toimii". Laitetta ja selainta ei kerrottu.

## 5. Jäi
- Liike A → B → C on ristikuva, koska välikuvia ei ole. 11 kuvan jonolle puhelimen raja 180 kt pitää mitata uudelleen.
- 1248 px venyy 2x- ja 3x-näytöllä, joten kuva on niillä pehmeämpi kuin tekstit.
- `c-800.webp`, `juliste-800.webp` ja `juliste-1248.webp` ovat käyttämättömiä vanhoja tiedostoja. Niitä ei poistettu.

---

# Elokuvakokeilu, kierros 4: uusi C-liitos hyväksytystä ensinäkymästä

Tila: **HOLD.** Omistaja hyväksyi Sirun demon uuden ensinäkymän 22.12.2026. Omistaja hyväksyi myös tämän C-liitoksen pilottiin, kunnes uudet kuvat tulevat. Ei julkaisua eikä riippumatonta arviota.

## 1. Mitä tehtiin
- **Uusi C-liitos** (`tools/kaappaa-siru.js`, `tools/liita-siru.py`): `c-siru*` ja `juliste-siru*` vaihdettu. Ei ilmoituspalkkia, aukiolo "Auki ti–pe 10–18, la 9–15". Vertailu: `vertailu/c-liitos-ennen-jalkeen.webp`.
  - Kaappaus on nyt 4:5 (1600 × 2000). Näytön kuvasuhteeksi laskettiin perspektiivistä noin 0,80, joten aiempi 3:2 litisti sisällön.
  - Näytön reunat mitattiin uudelleen reunaviivoista (hajonta ≤ 0,2 px): (663,6, 161,1), (1142,3, 296,0), (629,4, 615,2), (111,9, 399,4).
  - Harmaa läikkä poistui: vanha valaistuskerroin oli mukana alkuperäisen sivun valokuvasta, ei valosta.
  - Skripti tarkistaa itse, että näytön ulkopuoli on pikselilleen alkuperäinen ennen pakkausta. `alkuperaiset/c.webp` on muuttamaton.
- **Vertailukuva vanhasta uuteen** (`siru-uusi-j*`, sivut Työprosessi ja Yhteys) kaapattu uudesta demosta.
- **Demon tabletti- ja keskileveydet (700–999 px):** kaarikuva täyttää korkeuden paremmin. Hyväksytyt 390 ja 1440 eivät muuttuneet.

## 2. Oikaisu kierrokseen 2
- Kierros 2 väitti reunavalon säilyvän koskemattomana. **Se ei pitänyt paikkaansa alakulmassa:** kulma oli mitattu 14 px liian alas, ja liitos peitti sinisen reunavalon ja kehyksen osittain. Nyt korjattu.

## 3. Näyttääkö liimatulta?
- Selvästi vähemmän kuin ennen: mittasuhteet, reunat, pyöristykset ja reunavalo täsmäävät.
- Jäljellä: näytössä ei ole heijastusta, ja sisältö on hieman terävämpi kuin levy. Alkuperäisessä C:ssäkään lasissa ei näy erillistä heijastusta; pehmeä ikkunavalo kuului sen sivun valokuvaan.
- Tuoli näyttää lojuvan kyljellään, koska kuva on kuvattu sivulta ja näyttö makaa pöydällä. Tämä on perspektiivin ominaisuus, ei virhe, mutta se voi hämmentää.

## 4. Uutta C-kuvaa varten
- Näytölle tuleva näkymä valmiina: `vertailu/siru-naytolle-4x5.webp`. Näyttö on pystysuuntainen 4:5.

## 5. Testattu
- 17 porttia: samat FAIL-rivit kuin kierroksilla 2 ja 3. `demo_variety` PASS.
- Kuva A kerran 6/6, heikko laite 14/14, päällekkäisyys 0 / 2861, demokuvan teksti ≥ 14 px kaikilla leveyksillä.
- Demo 7 koossa ilman vaakavieritystä ja virheitä.
- Lataus: 390 ensilataus 91 kt, liike 2279 ms, kaikki 279 kt. 1440: 99 kt, 2836 ms, 421 kt.
- Ei testattu: oikea laite, Safari, Firefox, ruudunlukija.

## 6. Jäi tekemättä
- Painorajojen toteutus (AVIF, 2x, välikuvat) odottaa uusia kuvia.
- `preview/kaurivo-viilto/` on koskematon ja siinä on vanha demo.

---

# Elokuvakokeilu, kierros 3: Sirun demon uusi ensinäkymä (odottaa hyväksyntää)

Tila: **HOLD.** Uutta C-liitosta ei ole tehty; `c-siru*` ja `juliste-siru*` näyttävät yhä vanhan demon, kunnes omistaja hyväksyy ensinäkymän.

## 1. Sirun demo (`demot/siru.html`)
- Vertailukuvat: `vertailu/siru-ennen-jalkeen-390.webp` ja `vertailu/siru-ennen-jalkeen-1440.webp`.
- Nimi: 115 → 236 px (1440) ja 56 → 105 px (390). Kaarikuva: 440 × 550 → 892 × 636 px (1440) ja 280 × 351 → 350 × 338 px (390).
- Kuva on olemassa oleva `siru-pesu` (luumutuoli ja pesuallas). Peilikuva siirtyi sen paikalle Salongissa-osioon, kuvateksti "Työpiste". Ei uusia generointeja.
- `img/ai/siru-pesu.webp` pakattiin uudelleen samasta alkuperäisestä PNG:stä laadulla 86 (29 → 58 kt), koska seinän liukuvärissä näkyi laatikoita isossa koossa.
- Värit, fontit, kaarikehys, tekstit ja merkintä "Havainnekuva, kuvitteellinen yritys" ennallaan. "Varaa aika" näkyy nyt 1440 × 900 -ensinäkymässä; ennen se jäi alle.

## 2. Liitosta varten
- `tools/kaappaa-siru.js` poistaa kaappauksesta ilmoituspalkin ja käyttää sivun omaa kiinteää riviä "Auki ti–pe 10–18, la 9–15". Se pysähtyy virheeseen, jos kuvassa on "Tänään" tai merkintä puuttuu. Kokeiltu 2880 × 1920 -koossa.

## 3. Kuvan A kaksoislataus korjattu
- Canvas piirtää A:n samasta kuvaelementistä, joka on jo ensikuvana. Sama vika oli myös tarkkanäyttöisissä puhelimissa (3x).
- Työpöydän kokonaislataus 499 → 414 kt, liike valmis 3242 → 2853 ms. Ensilataus 99 kt, puhelin 91 kt.
- Ensikuvan ja alkuperäisen A:n ero: PSNR 40 dB, 2x-suurennoksessa silmämääräisesti sama.

## 4. Kuvien todellinen koko ja 2x-raja (omistajan ohje 22.12.2026)
- **Kuvat eivät ehkä ole 2880 px leveitä**, vaan Geministä 1K- tai 2K-kokoisia. Todellinen leveys mitataan tiedostosta, kun kuvat tulevat. Pienempää kuvaa ei suurenneta.
- **Kuvajono ei saa ylittää 900 kt 2x-näytöillä aidolla leveydellä.** Jos raja ylittyy, suurinta leveyttä pienennetään, rajaa ei nosteta.
- Arvio 11 kuvalle AVIF-muodossa, laskettu kierroksen 2 mittauksesta (736 kt / 2496 px) pinta-alan suhteessa ja lisättynä 30–60 % aitoa yksityiskohtaa. Ei mitattu:

| Suurin leveys | Arvio | Raja 900 kt |
|---|---|---|
| 2880 px | 1270–1570 kt | ylittyy |
| 2496 px | 960–1180 kt | ylittyy |
| 2048 px | 640–790 kt | alittuu |
| 1920 px | 570–700 kt | alittuu |

- Lähtökohta on siis enintään 2048 px. 1440 px:n näytöllä (2x) kuva piirretään noin 1900 px leveänä, joten 2048 riittää siihen. 1920 px:n näytöllä (2x) tarvittaisiin noin 2530 px, joten siellä kuva on hieman pehmeä.
- Tämä korvaa aiemman maininnan, että toteutus tehdään 2880 × 1920 -kuvilla.

## 5. Testattu
- Demo 9 näyttökoossa (360–1920 px, myös vaakapuhelin): ei vaakavieritystä eikä virheitä. 360 × 740 -puhelimessa painike jää osin ensinäkymän alle.
- Kuva A haetaan kerran: 6/6 (390 1x ja 3x, 768, 1440 1x ja 2x, 1920). Heikko laite 14/14. Päällekkäisyys: 0 / 2861.
- 17 porttia: täsmälleen samat FAIL-rivit kuin kierroksella 2. `demo_variety` (demot keskenään): PASS.
- Ei testattu: oikea laite, Safari, Firefox, ruudunlukija.

## 6. Jäi tekemättä
- Uusi C-liitos ja juliste: odottaa hyväksyntää.
- Palvelusivun ja etusivun vertailukuvat (`siru-uusi*`) näyttävät vielä vanhan ensinäkymän; ne pitää kaapata uudelleen hyväksynnän jälkeen. `preview/kaurivo-viilto/` on koskematon ja siinä on vanha demo.

---

# Päätös 22.12.2026: painorajat hyväksytty

Omistaja hyväksyi kierroksen 2 ehdotuksen sellaisenaan:
- Ensilataus ≤ 100 kt (kiinteä).
- Puhelin: kuvajono ≤ 180 kt, liike valmis ≤ 3 s.
- Työpöytä 1x: kuvajono ≤ 400 kt, liike valmis ≤ 4 s.
- Työpöytä 2x: kuvajono ≤ 900 kt, vain kun devicePixelRatio ≥ 2 eikä saveData ole päällä; muuten 1x.
- Latausjärjestys: avainkuvat A, B, C ensin, välikuvat sen jälkeen (ristikuva, kunnes välikuva on ladattu). Muoto AVIF + WebP-varaversio.

Mittaus samalla kuristuksella kuin ennenkin (150 ms RTT, 1,6 Mbit/s, CPU 4x). Toteutus tehdään, kun omistajan uudet 2880 × 1920 -kuvat tulevat.

---

# Elokuvakokeilu, kierros 2: Siru näytölle, painobudjetti, heikko laite, otsikot

Tila: **HOLD.** Ei julkaisua eikä riippumatonta arviota. Kolmannen osapuolen asennuksia ei tehty: OpenCV:tä ei ole työtilassa, joten perspektiivimuunnos tehtiin Pillow'lla ja numpylla. AVIF tehtiin Pillow'n omalla tuella.

## 1. Mitä tehtiin
- **Kuva C, Siru näytölle** (`tools/kaappaa-siru.js`, `tools/liita-siru.py`):
  - Kaappasin oikean Siru-demon (`demot/siru.html`) ensimmäisen näkymän kokoon 2880 × 1920 (1440 × 960, 2x).
  - Asetin kaappauksen C:n näytön nelikulmioon perspektiivimuunnoksella. Kulmat mitattiin näytön kermanvärisen alueen ääripisteistä: (659, 164), (1139, 296), (628, 629) ja (115, 399).
  - Työ tehtiin 2x-koossa, ja tuloksesta tehtiin Lanczos-pienennös 1248 px:iin.
  - Maskin kulmat pyöristettiin näytön kulmien mukaisiksi. Reunavalo ja kehys tulevat alkuperäisestä C:stä koskemattomina.
  - Alkuperäisen näytön matalataajuinen valaistus kerrottiin uuteen sisältöön. Sävy sovitettiin näytön kirkkaimpiin kohtiin (95. persentiili).
  - Alkuperäinen `alkuperaiset/c.webp` on muuttamaton. Uudet tiedostot: `c-siru.webp` (60 kt), `c-siru-800.webp` (15 kt) ja `juliste-siru-800/1248.webp` (13 ja 27 kt). Kuvajono ja juliste käyttävät nyt niitä.
  - Merkintä "Havainnekuva, kuvitteellinen yritys" näkyy kuten ennenkin. Lisäksi demon oma yläpalkki "Esimerkkisivu: Salonki Siru on kuvitteellinen yritys…" näkyy itse kuvassa.
- **Heikko laite:**
  - Päätös liikkeen ja julisteen välillä tehdään nyt kerran `<head>`-skriptissä ennen tyylitiedostoa. Skripti asettaa `static`-luokan ja esilataa vain valitun kuvan.
  - Heron `<img>`-elementillä ei ole HTML:ssä osoitetta. Sen saa välittömästi ajettava skripti, ja ilman JS:ää näytetään `<noscript>`-juliste.
  - `<picture>`-elementti poistettiin, eikä `elokuva.js` enää tee omaa heikkouspäätöstään.
- **Otsikot:**
  - B- ja C-tekstit ovat nyt otsikko 2 -kokoa (`t2`, 44–88 px). h1 on edelleen `t1` (54–118 px).
  - Sama porras on Viillossa, jossa "Sama yritys, uusi sivu." on samaa kokoa. Staattisen tilan erillinen kokosääntö poistettiin tarpeettomana.

## 2. Mitä havaittiin
### Näyttääkö C liimatulta? Osittain kyllä.
Vertailukuvat ovat scratchpadissa (`k15/elo/liitos/vertaa-32.png`, `aspektit.png`).
- **Uskottavaa:**
  - Perspektiivi ja kulmat osuvat näyttöön.
  - Sininen reunavalo, kehys ja pyöristetyt kulmat säilyvät.
  - Kuvaruudun koossa 1440 px:llä kokonaisuus näyttää näytöltä.
- **Liimattua:**
  - **Mittasuhteet vääristyvät.** 3:2-kaappauksella kaarikuva litistyy leveäksi ja otsikko vinoutuu. C:n näytön kuvattu geometria ei vastaa 3:2-näyttöä. Kokeilin 1:1- ja 3:4-kaappauksia, ja 3:4 (1920 × 2560) näyttää luonnollisimmalta. Pilotissa on silti pyydetty 2880 × 1920.
  - **Valo on tasainen.** Alkuperäisen näytön usvamainen ikkunaheijastus ja kiilto puuttuvat, koska heijastusta ei voi erottaa alkuperäisestä sisällöstä.
  - **Sisältö on terävämpää kuin ympäristö.** Teksti on piirretty eikä kuvattu.
  - **Demon ensimmäinen näkymä on 1440 × 960 -koossa enimmäkseen valkoista.** Näyttö näyttää siksi tyhjemmältä ja kirkkaammalta kuin alkuperäisessä C:ssä.
- **Paras ratkaisu** on, että omistaja tuottaa uuden C:n, jossa näyttö kuvataan suoraan demon näkymällä. Toinen vaihtoehto on 3:4-kaappaus ja heijastuskerros, mutta se on yhä kompromissi.

### Painobudjetti
Ajoin skriptin `k15/elo/budjetti/budjetti.py`. Jonossa on A, välikuvat, B, välikuvat ja C. Oikeita välikuvia ei ole, joten niiden sijaiskuvina käytettiin A↔B- ja B↔C-ristikuvia. Laatutasoja ei ole sovitettu WebP:n ja AVIF:n välillä silmämääräisesti samoiksi.

| Taso | Muoto | kt/kuva (A / B / C) | 3 kuvaa | 7 kuvaa | 11 kuvaa |
|---|---|---|---|---|---|
| puhelin 900 px | WebP q72 | 11 / 16 / 18 | 45 kt | 106 kt | 168 kt |
| puhelin 900 px | AVIF q50 | 11 / 15 / 13 | 39 kt | 93 kt | 148 kt |
| työpöytä 1x 1248 px | WebP q78 | 25 / 35 / 38 | 98 kt | 232 kt | 365 kt |
| työpöytä 1x 1248 px | AVIF q55 | 24 / 32 / 28 | 84 kt | 201 kt | 317 kt |
| työpöytä 2x 2496 px* | WebP q72 | 64 / 80 / 75 | 219 kt | 520 kt | 822 kt |
| työpöytä 2x 2496 px* | AVIF q50 | 59 / 75 / 61 | 194 kt | 464 kt | 736 kt |

*2x on tehty Lanczos-ylösskaalauksella 1248 px:stä. Aidosti 2880 px:n tarkkuisessa kuvassa on enemmän yksityiskohtia, joten arvioin oikean koon 30–60 % suuremmaksi.

- AVIF säästää näillä laatutasoilla 10–15 %. Säästö on suurin kuvassa C, jossa on tasaista valkoista.
- Hitaalla yhteydellä (1,6 Mbit/s eli noin 200 kt/s) 11 kuvaa kestää puhelimella noin 1 s ja työpöydän 1x-versiona noin 2 s. Työpöydän 2x-versiona aika on 4 s tai enemmän.
- Päälle tulee GSAP, joka on 116 kt pakkaamattomana. Gzip-koon arvioin noin 45 kt:ksi, mutta sitä ei ole mitattu.
- **Ehdotetut rajat (omistaja päättää).** Ensilataus ≤ 100 kt pysyy kiinteänä.
  - Puhelin: kuvajono ≤ 180 kt (11 × 900 px WebP tai AVIF) ja liike valmis ≤ 3 s.
  - Työpöytä 1x: kuvajono ≤ 400 kt ja liike valmis ≤ 4 s.
  - Työpöytä 2x: kuvajono ≤ 900 kt. Se ladataan vain, kun devicePixelRatio ≥ 2 eikä saveData ole päällä. Muuten käytetään 1x-versiota.
  - Kaikilla tasoilla latausjärjestys on ensin avainkuvat A, B ja C ja sitten välikuvat. Ristikuva toimii, kunnes välikuva on ladattu. Näin liike alkaa yhtä nopeasti kuin nyt, vaikka kuvia on 11.
  - Muotoehdotus: AVIF ja WebP-varaversio, jos selain ei tue AVIFia. Muutos on pieni, koska selainten AVIF-tuki on laaja.

### Lataus (sama kuristus kuin aiemmin)
| Leveys | Ensilataus | FCP | LCP | Liike valmis | Kaikki |
|---|---|---|---|---|---|
| 390 | 91 kt | 792 ms | 792 ms | 2253 ms | 277 kt |
| 1440 | 99 kt | 864 ms | 864 ms | 3242 ms | 499 kt |

- Ensimmäinen versio korjauksesta myöhästytti LCP:tä noin 150–200 ms: kuva haettiin vasta body-skriptissä, ja ensimmäinen `<head>`-skripti odotti tyylitiedostoa. Kun skripti siirrettiin tyylitiedoston edelle, LCP palasi entiselle tasolle.

## 3. Mitä testattiin
- **Heikko laite** (`k15/elo/heikko.js`, 390 ja 1440, 7 tapausta): **PASS kaikki 14.**
  - Heikolla laitteella, saveDatalla, vähennetyllä liikkeellä ja ilman JS:ää ei ladata kuvaa A, GSAP:ia eikä kuvajonoa. Juliste on `juliste-siru`.
  - Aiempi 10 kt:n turha lataus on poistunut.
- **Kehykset** 0/25/50/75/100 % leveyksillä 390, 768 ja 1440 (koonti `k15/elo/kehykset2-koonti.png`): oikea kuva ja teksti joka kohdassa. C on nyt Sirun demo. Ei konsolivirheitä.
- **Päällekkäisyys:** PASS, 0 päällekkäisyyttä 2861 mittauksessa. Kaikki 6 sivua, 5 leveyttä, liike ja vähennetty liike.
- **Portit mittarina** (17 kpl, porttikoodia ei muutettu). FAIL-rivien määrät:

| Portti | Viilto 2t | Elokuva k1 | Elokuva k2 |
|---|---|---|---|
| page_hierarchy | 70 | 75 | **70** |
| composition | 34 | 26 | 30 |
| page_rules | 74 | 64 | 64 |
| experience | 122 | 116 | 116 |
| typography_hierarchy | 41 | 35 | 35 |
| hero_dna, design_notes, nav_menu, text_stage | 19 / 12 / 48 / 31 | samat | samat |
| muut 8 | 0 | 0 | 0 |

- **page_hierarchy palasi Viillon tasolle 70.**
  - B ja C ovat nyt samalla h2-portaalla kuin Viillon "Sama yritys, uusi sivu.".
  - Uudet rivit "level → [h2 Sama yritys]" ja "[h2#h-mita]" poistuivat.
  - Tilalle tuli Viillossakin oleva rivi "N heading levels".
- **composition 26 → 30:** neljä riviä "one dominant heading h1 vs h2 Sama yritys". Sama rivi on Viillossa, koska B-otsikko on nyt h2-kokoa samassa osiossa kuin h1.
- **experience:** rivien määrä on sama.
  - Leveydellä 768 tyhjän näkymän rivi luettelee 4 pysähdyskohtaa aiemman 2:n sijaan. Ne osuvat heron tarkoitukselliseen tekstittömään väliin, kun kuva vaihtuu.
- **hero_dna:** data-relates-rivi nimeää nyt kuvan `IMG`, koska kuvalla ei ole HTML:ssä osoitetta.
- **Ei testattu:** oikea laite, Safari ja Firefox (esim. `fetchPriority` ja `imageSrcset`), ruudunlukija. Gzipin kokoa ei mitattu.

## 4. Mitä jäi tekemättä
- C:n heijastuskerros ja 3:4-kaappaus. Pyyntö oli 2880 × 1920, joten pilotissa on se.
- Painobudjetin toteutus (AVIF, 2x vain 2x-näytöille, välikuvien jälkilataus). Odottaa päätöstäsi rajoista.
- Työpöydällä ensikuva A ladataan kahdesti: `a-juliste-1248` ensinäkymään ja alkuperäinen `a.webp` kuvajonoon (noin 87 kt lisää jälkilatauksessa). Tätä ei pyydetty, joten jätin sen ennalleen.
- Uuden heron DNA-kortti ja design-notes-lohko.

## 5. Suositus
1. Päätä painorajat. Ehdotus on yllä.
2. Käytä uudessa kuvatuotannossa C:lle demon oikeaa näkymää suoraan näytöllä. Jos liitos pidetään, tee kaappaus 3:4-suhteessa.
3. Kun uudet kuvat tulevat, toteutan budjetin: AVIF, 2x vain 2x-näytöille ja välikuvat avainkuvien jälkeen.

---

## Päätös 21.12.2026: Sirun demon ilme on oikea
Omistaja päätti, että oikean Siru-demon (`demot/siru.html`) ilme on oikea. Kuva C ei vastaa sitä, joten se tehdään uudelleen. Pilotin juliste ja kuvajono käyttävät nykyistä kuvaa C siihen asti. Kuviin ei koskettu.

**Uuden kuvan C sisältö demon mukaan** (mitattu demon ensimmäisestä näkymästä 1440 px:llä):
- Nimi "Salonki Siru" isolla groteskilla (demo: Familjen Grotesk), keskitetty. Ei serifiä eikä alaotsikkoa.
- Valikko: Palvelut, Varaa aika, Aukiolo.
- Kaarikehyksinen kuva, jossa luumunvärinen tuoli ja suora peili vaalealla seinällä.
- Kuvan alla rivi "Tänään suljettu, auki ti–la".
- Värit: tausta #fbfbf9 (lähes valkoinen), teksti #231a26 (tumma luumu). "Varaa aika" -painike on kullankeltainen #e2b33c ja sen teksti tumma. Ei sinistä painiketta, koska sininen on Kaurivon oma viivaväri.
- Ei hintoja, palveluluetteloa eikä muuta tekstiä, jota demossa ei ole.
- Koko 2880 × 1920. Sama kamera, laite ja valaistus kuin kuvissa A ja B, jotta välikuvat voidaan tehdä myöhemmin.
- Merkintää "Havainnekuva, kuvitteellinen yritys" ei tarvita kuvaan, koska sivu näyttää sen kuvan vieressä.

Kun uusi kuva tulee, vaihdetaan `img/elokuva/alkuperaiset/c.webp` sekä siitä tehdyt `c-800`- ja `juliste`-versiot. Koodia ei tarvitse muuttaa.

---

# Elokuvakokeilu: hero kuvajonona (pilotti)

Tila: **HOLD.** Tämä on pilotti, joka todistaa rakenteen. Laatua ei ole hyväksytty. Ei julkaisua, ei maksullisia kutsuja, ei riippumatonta arviota. `preview/kaurivo-viilto/` on ennallaan.

## 1. Mitä tehtiin
- **Uusi kansio** `preview/kaurivo-viilto-elokuva/`. Se on kopio Viisto viilto -sivustosta, josta etusivun hero on vaihdettu. Alasivut ja muut osiot ovat ennallaan. Vanha `hero.js`, `hero3d.js` ja three.js on jätetty pois.
- **Avainkuvat** A, B ja C ovat muuttamattomina kansiossa `img/elokuva/alkuperaiset/` (1248 × 832, tarkistussummat alla). Niistä tehtiin vain Lanczos-pienennöksiä ja uudelleenpakkauksia, sisältöön ei koskettu:
  - puhelimen kuvajono `a/b/c-800.webp`, 10/15/20 kt
  - liikkeen ensikuva A `a-juliste-1248.webp`, 18 kt
  - staattinen juliste C `juliste-800/1248.webp`, 17/37 kt
- **Näyttämö:**
  - Hero on 300 svh (pystynäytöllä 260 svh), ja siinä on koko ruudun tarra-näyttämö. Canvas piirtää avainkuvat vierityksen mukaan.
  - Vieritys on natiivi: ei Lenistä eikä vierityksen kaappausta.
  - GSAP 3.13.0 ja ScrollTrigger on vendoroitu paikallisesti kansioon `vendor/` lisenssimerkinnän kanssa (Standard no-charge -lisenssi, kaupallinen käyttö sallittu). Muita paketteja ei asennettu.
  - Etenemä kulkee yhteen suuntaan samoin kuin Viillossa: ylös vieritys ei kelaa liikettä takaisin.
  - Aikajana: A pysyy 0–15 %, A→B 15–45 %, B pysyy 45–55 %, B→C 55–85 %, ja C pysyy loppuun (valmista vieritystä noin 30 svh).
  - Uudet välikuvat lisätään `elokuva.js`:n `FRAMES`-listaan. Piirtokoodi pysyy samana.
- **Tekstihetket:**
  - A: "Näe uusi sivusi ennen kuin päätät." (h1)
  - B: "Sama yritys, uusi sivu."
  - C: "Ilmainen demo ennen tarjousta." ja Pyydä demo -painike
  - Teksti näkyy yksi kerrallaan samassa kohdassa, ja kuvan vaihtuessa tekstiä ei ole. Teksti tulee näkyviin 900 ms:ssa 250 ms:n viiveellä ja poistuu 600 ms:ssa.
  - Ei palkkeja eikä kortteja.
- **Lataus:** Ensilatauksessa ladataan vain kuva A (`<picture>`, ehtona liike sallittu ja JS päällä). GSAP ja kuvajono ladataan vasta `load`-tapahtuman jälkeen: puhelimella 800 px:n versiot, työpöydällä alkuperäiset.
- **Varatilat:** Heikolla laitteella (deviceMemory ≤ 4 tai ytimiä ≤ 4), saveDatalla, vähennetyllä liikkeellä ja ilman JS:ää näytetään juliste C ja kaikki kolme tekstiä allekkain. GSAP:ia ja kuvajonoa ei silloin ladata.
- **Merkintä** "Havainnekuva, kuvitteellinen yritys" näkyy näyttämön oikeassa alakulmassa koko ajan, ja staattisessa tilassa julisteen alla.

## 2. Mitä havaittiin
### Välikuvat (ffmpeg minterpolate, mci + aobmc + bidir)
- **A→B ei ole uskottava.** Lasi aaltoilee ja sulaa, reunat vääntyvät ja kerrokset sotkeutuvat toisiinsa. Liike-estimointi ei löydä vastinetta kerroksille, joita kuvassa A ei ole.
- **B→C ei ole uskottava.** Oletusasetuksilla ffmpeg tulkitsee vaihdon kohtauksen vaihdoksi ja tekee kovan leikkauksen. Kun kohtauksen tunnistus on pois päältä (`scd=none`), kuva suttaantuu lohkoiksi.
- Siksi käytössä on **väliaikainen pehmeä ristikuva (canvasin alfasekoitus), joka odottaa välikuvia.** Se on merkitty koodiin `shortcut:`-kommentilla. Vertailukuvat ovat scratchpadissa (`k15/elo/mi/strips.png`, `k15/elo/mi2/s.png`), eikä niitä ole commitoitu.

### Terävyys
Lähde on 1248 px, ja canvasin tarkkuus on rajattu kahteen laitepikseliin per CSS-pikseli.

| Näyttö | Kuvaruutu | Skaalaus | Havainto |
|---|---|---|---|
| 1440 × 900, 1x | 950 px | 0,76x (pienennys) | Terävä. |
| 1440, 2x | 1901 laitepx | 1,52x | Pehmeä. Sirun logo erottuu, mutta pienet tekstit (alaotsikko, valikko, painike) ovat sumeita. |
| 1920, 2x | 2534 laitepx | 2,03x | Selvästi pehmeä. |
| 390, 3x (puhelin, 800 px:n jono) | canvas 967 px | 1,21x | Kelvollinen kokoon nähden. |

- Lanczos ei tuo yksityiskohtia, jotka puuttuvat. Kolminkertainen Lanczos-skaalaus näyttää pakkausjäljen lohkot.
- **Ehdotus omistajalle:** avainkuvat uudelleen kokoon **2880 × 1920** (vähintään 2560 × 1707), jotta 2x-näytöt 1920 px:iin asti ovat terävät. Puhelimelle riittää nykyinen 1248, josta tehdään 800–1000 px:n jono. Mahdolliset välikuvat samaan kokoon ja samalla kameralla.

### Paino ja aika
Ajo: 150 ms RTT, 1,6 Mbit/s, CPU 4x, välimuisti pois. Kaikki rivit ajettiin samassa ajossa.

| Leveys | Sivu | Ensilataus | Load | FCP/LCP | Liike valmis | Kaikki |
|---|---|---|---|---|---|---|
| 390 | Viilto ilman 3D:tä | 96 kt | 1153 ms | 788 ms | – | 138 kt |
| 390 | Viilto + 3D | 96 kt | 1155 ms | 792 ms | 7078 ms | 843 kt |
| 390 | **Elokuva** | **89 kt** | 1120 ms | 764 ms | **2260 ms** | 281 kt |
| 1440 | Viilto ilman 3D:tä | 108 kt | 1192 ms | 836 ms | – | 149 kt |
| 1440 | Viilto + 3D | 108 kt | 1206 ms | 868 ms | 6571 ms | 855 kt |
| 1440 | **Elokuva** | **98 kt** | 1167 ms | 832 ms | **3568 ms** | 560 kt |

- Ensilataus ei noussut: Elokuva on 7–10 kt kevyempi kuin Viilto samassa ajossa.
- Jälkilataus puhelimella on noin 160 kt: kuvat 45 kt ja GSAP 116 kt ilman pakkausta. Työpöydällä se on noin 430 kt, koska alkuperäiset kuvat ovat yhteensä noin 305 kt.
- Paikallinen palvelin ei pakkaa vastauksia. Oikealla palvelimella gzip pienentäisi GSAP:n noin 45 kt:uun (arvio, ei mitattu).
- **Ehdotetut tavoitteet omistajan päätettäväksi:**
  - ensilataus ≤ 100 kt
  - puhelimen jälkilataus ≤ 200 kt ja liike valmis ≤ 3 s
  - työpöydän jälkilataus ≤ 600 kt ja liike valmis ≤ 4 s
  - Jos avainkuvat tehdään 2880 px:n kokoisina, työpöydän jono kasvaa arviolta 0,9–1,2 Mt:uun. Silloin 2x-versio kannattaa ladata vain 2x-näytöille.

### Siru: kuva C verrattuna oikeaan Siru-demoon (`demot/siru.html`)
Kumpaakaan ei muutettu. Ne eroavat seuraavasti:

| Kohta | Kuva C | Oikea demo |
|---|---|---|
| Nimi | "SIRU", serif-kirjaimin | "Salonki Siru", groteskilla |
| Alaotsikko | "HIUKSET · VÄRI · MUOTOILU" (viimeinen sana näyttää vääristyneeltä) | Ei alaotsikkoa. Tämä palveluluettelo ei ole demon teksti, joten se on kuvan oma väite. |
| Valikko | Palvelut, Tietoja, Varaa aika | Palvelut, Varaa aika, Aukiolo |
| Painike | Sininen "VARAA AIKA" | Painike demon omissa väreissä |
| Kuva | Leveä salonki, vaaleanpunainen tuoli ja kaarimaisen peilin pöytä | Kaarikehyksessä luumunvärinen tuoli ja suora peili |
| Muuta | Kaksi lukukelvotonta palstaotsikkoa | Aukiolorivi |

- Kuvassa C ei ole itsessään merkintää "Havainnekuva, kuvitteellinen yritys". Merkintä on sivun tekstinä kuvan vieressä.

### Muut havainnot
- Heikolla puhelimella (deviceMemory 4, ytimiä 4 tai saveData) selain ehtii hakea kuvan A (10 kt) ennen kuin skripti vaihtaa julisteen C:hen. Juliste C näkyy oikein, mutta 10 kt ladataan turhaan. Työpöydällä näin ei käy.

## 3. Mitä testattiin
- **Kehykset** 0, 25, 50, 75 ja 100 % leveyksillä 390, 768 ja 1440 (kuvat scratchpadissa, koonti `k15/elo/kehykset-koonti.png`):
  - 0 %: kuva A ja h1.
  - 25 %: A→B-ristikuva, ei tekstiä (tarkoituksellinen väli).
  - 50 %: kuva B ja B-teksti.
  - 75 %: B→C-ristikuva, ei tekstiä.
  - 100 %: kuva C, C-teksti ja painike.
  - Ei konsolivirheitä.
- **Päällekkäisyys** (`tools/paallekkaisyys.js`, sovitettu uuteen kansioon): heron teksti ei osu kuvan laitealueeseen eikä viivoihin missään vierityskohdassa. Tulos PASS, 0 päällekkäisyyttä, kaikki 6 sivua, 5 leveyttä, liike ja vähennetty liike.
  - Kaikki sivut: 2860 mittausta.
  - Etusivu erikseen: 878 mittausta.
- **Heikko laite** (`k15/elo/heikko.js`, 390 ja 1440, 7 tapausta, kuten deviceMemory puuttuu (Safari) ja ei JS:ää): kaikki toimivat halutusti. Oma tiukka mittarini antoi 3 FAIL, kaikki @390, syynä yllä kuvattu turha 10 kt:n kuva A.
- **Terävyys:** kaappaukset 1440@1x, 1440@2x, 1920@2x ja 390@3x sekä Lanczos-vertailu.
- **Lataus:** taulukko yllä.
- **Portit mittarina** (17 kpl, porttikoodia ei muutettu). FAIL-rivien määrät verrattuna nykyiseen Viiltoon (ajo 2t):

| Portti | Viilto 2t | Elokuva |
|---|---|---|
| composition | 34 | 26 |
| experience | 122 | 116 |
| page_rules | 74 | 64 |
| typography_hierarchy | 41 | 35 |
| page_hierarchy | 70 | **75** |
| hero_dna, design_notes, nav_menu, text_stage | 19 / 12 / 48 / 31 | samat |
| muut 8 porttia | 0 | 0 |

- Portin page_hierarchy uudet FAIL-rivit:
  - B- ja C-tekstit ovat h2-otsikoita samassa koossa kuin h1, joten tasoporras puuttuu.
  - Seuraava osio "Sivulle tulee se…" ei ole tarpeeksi porrastettu heroon nähden.
- Portti experience b nostaa nyt C-hetken piilossa olevan "Pyydä demo" -painikkeen.
- hero_dna ja design_notes vaativat uudelle herolle (`lasielokuva`) DNA-kortin ja design-notes-lohkon. Niitä ei ole kirjoitettu.
- Ei testattu: oikea laite, oikea näytönohjain, Safari ja Firefox, ruudunlukija. Gzip-pakatun GSAP:n kokoa ei mitattu.

## 4. Mitä jäi tekemättä
- Oikeat välikuvat A→B ja B→C. Ristikuva on väliaikainen.
- Avainkuvien uudelleentuotanto suuremmassa koossa (omistaja).
- Herolle `lasielokuva` ei ole kirjoitettu DNA-korttia eikä design-notes-lohkoa. Tämän takia osa porttien FAIL-riveistä jää.
- Otsikkotasot (B ja C h2 samassa koossa kuin h1) jäivät ennalleen, koska pilotin tehtävä oli todistaa rakenne.
- Turhaa 10 kt:n kuvan A latausta heikolla puhelimella ei estetty.
- Siru-erot on vain raportoitu. Kumpaakaan ei muutettu.

## 5. Suositus
1. Omistaja päättää, kumpi Siru on oikea: kuvan C vai demon ilme. Jos kuva C tehdään uudelleen, sen kannattaa näyttää oikean demon ensimmäinen näkymä (Salonki Siru, kaarikuva, Varaa aika) ilman keksittyä alaotsikkoa.
2. Avainkuvat uudelleen kokoon 2880 × 1920 ja 6–10 välikuvaa kumpaankin siirtymään samalla kameralla. Tämän jälkeen ristikuva poistetaan.
3. Hyväksy tai muuta ehdotetut paino- ja aikatavoitteet.

Tarkistussummat (sha256): a `d380ad63…`, b `1b50217f…`, c `67ca6ae6…` (täydet arvot: `sha256sum img/elokuva/alkuperaiset/*`).
