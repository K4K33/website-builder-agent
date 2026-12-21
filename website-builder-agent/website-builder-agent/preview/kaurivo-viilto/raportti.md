# Kierros 15 – Viisto viilto, vaihe 2r: heron välivaiheet (M2) ja 768 px:n hero (M7)

Tila: **HOLD.** Ei julkaisua. Ei uutta riippumatonta arviota. Heron alkutila on ennallaan: uusi sivu on edessä alusta asti (omistajan valinta "Uusi edessä"). M5, K1 ja `img/siru-vanha-c.webp` ovat koskemattomia.

## 1. Mitä tehtiin
- **M2 (`hero.js`):** Heron aikajana on uudistettu. Ennen puolikkaat, viilto ja uusi teksti olivat yhtä aikajanaa, ja niiden väliin jäi pitkä tyhjä vaihe. Nyt:
  - Puolikkaat lähtevät heti ja poistuvat ruudusta noin 13 %:ssa. Ne erkanevat viillosta kaksi kertaa nopeammin kohtisuoraan, jolloin liike on lähes pystysuora (vasen puolikas ylös, oikea alas). Näin kulmat eivät jää uuden tekstin päälle eikä H1 työnny ruudun sivureunan yli.
  - Viilto lentää yläpalkin K:ksi välillä 0,5–3,2 %.
  - Uusi teksti ("Sama yritys, uusi sivu.") pyyhkäistään esiin heti, kun viiva on yläpalkin tasolla ja puolikkaat ovat poistuneet tekstin päältä.
  - Laatan 3D-muutos (vanha sivu kääntyy uudeksi) on erotettu omaksi käyräkseen välille 2–42 %. Se jatkuu uuden tekstin rinnalla, joten jokaisessa kohdassa on kuva, teksti ja käynnissä oleva muutos.
  - Ilman 3D:tä juliste vaihtuu uuteen samalla käyrällä.
- **M7 (`site.css` ja `parts/index-hero.html`):** Pystytabletilla (768–1049 px, kuvasuhde enintään 4/5) heroteksti ja laatta käyttävät koko leveyttä, kuten puhelimella. Laatan leveys 768 px:llä nousi 384 px:stä 676 px:iin. Julisteen `sizes`-arvo päivitettiin vastaamaan uutta leveyttä. Vaakatabletti ja työpöytä ovat ennallaan.
- Vertailukuvat ovat kansiossa `vertailu/hero-2r/` (390, 768, 1440 px; ennen ja jälkeen kohdissa 0, 25, 30, 40, 50, 75, 100 %).

## 2. Mitä havaittiin
Kehykset heron vierityskohdissa, kun 3D on käytössä:

| Kohta | 390 px | 768 px | 1440 px |
|---|---|---|---|
| 0 % | Tumma näyttö: KAURIVO, H1 "Näe uusi sivusi ennen kuin päätät.", johdanto ja painike. Laatassa uusi sivu edessä, vanha takana ja viilto halki. | Sama sisältö pinottuna koko leveydelle: H1 yhdellä rivillä, laatta 676 px leveä alhaalla. | H1 vasemmalla, laatta oikealla. |
| 25 % | Vaalea pohja, yläpalkissa K-logo, H2 "Sama yritys, uusi sivu.", kuvaus ja linkki "Avaa esimerkkidemo". Laatta kääntyy uudeksi sivuksi, ja Salonki Sirun nimi ja kuva näkyvät. | Sama, laatta koko leveydellä. | Sama, teksti vasemmalla ja laatta oikealla. |
| 50 % | Valmis näkymä: H2, kuvaus ja linkki. Laatassa uusi sivu suorana ja havainnekuvamerkintä. | Sama. | Sama. |
| 75 % | Sama valmis näkymä. Mikään ei kelaudu takaisin. | Sama. | Sama. |
| 100 % | Sama, ja heron jälkeinen osio alkaa nousta. | Sama. | Sama. |

- **Ennen korjausta:** tekstitön jakso kattoi 26–54 % heron vieritysmatkasta, eli 236–403 px. 30–40 %:ssa ruudulla oli irrallisia mustia kolmioita ja leijuva viivanpätkä.
- **Korjauksen jälkeen jäljellä oleva tekstitön hetki:** noin 1,8–3,8 % vieritysmatkasta (390 px: 17–31 px; 1440 px: 26–53 px; 1920 px: 31–64 px). Hetki osuu kohtaan, jossa vanha otsikko on juuri noussut pois ja viiva lentää yläpalkkiin. Ruudulla on silloin laatta ja havainnekuvamerkintä.
- **Miksi hetkeä ei saatu kokonaan pois:** mittasin aikataulut, joissa uusi teksti tulee aiemmin. Niissä lentävä viiva ylittää joko vanhan tai uuden tekstin, ja päällekkäisyystarkistus estää sen. Valitsin aikataulun, jossa viiva ei koskaan ylitä tekstiä.
- **Uusi havainto:** heron koko vierityskohtaus on nyt valmis noin 42 %:ssa. Loppu heron korkeudesta (260 svh) on valmista, liikkumatonta näkymää; ennen samaa näkymää oli noin 43 %. Puhelimella näkymä vierii valmiina pidempään kuin ennen. Heron korkeutta en muuttanut, koska sitä ei pyydetty.

## 3. Mitä testattiin
- **Heron aikajana** (`k15/m2/aika.js`, 0,25 %:n välein, 0–6 %): leveydet 390, 768, 1100, 1366, 1440 ja 1920. Viiva tekstin yli: 0 kaikilla leveyksillä. Tekstitön hetki on mitattu yllä. Työkalu tulostaa FAIL, koska se laskee jokaisen tekstittömän näytteen virheeksi. Tämä on oma mittarini, ei portti.
- **Kehyskuvat** 390, 768 ja 1440 px:llä:
  - kohdissa 0, 25, 50, 75 ja 100 %
  - välivaiheet 1, 2, 3, 4, 5, 8 ja 10 %
  - tarkistin kuvat itse.
- **Päällekkäisyys** (`tools/paallekkaisyys.js`, kaikki sivut ja leveydet): PASS, 0 päällekkäisyyttä, 2901 mittausta.
- **Heikko laite** (`k15/g5/heikko.js`): PASS kaikki. Vahva laite saa 3D:n; muisti 4 Gt, 4 ydintä, säästötila ja reduced motion saavat julisteen ja vaihdon; puuttuva deviceMemory saa 3D:n.
- **Matkan pidentäminen 1,6-kertaiseksi kokeiltiin ensin ja hylättiin.** page_rules nousi 75 → 79: H1 päätyi ruudun oikean reunan yli, kun portti mittasi alkunäkymää vierityksen jälkeen. Pystysuoralla erkanemisella etusivun page_rules on 1 FAIL vähemmän kuin ennen (vanha "teksti katkeaa" -rivi poistui).
- **Portit mittarina** (17 kpl, porttikoodia ei muutettu): FAIL-määrät ovat samat kuin ennen kaikissa porteissa, paitsi page_rules, joka parani 75 → 74. Uusia FAIL-rivejä ei tullut. text_stage-portin rivit eroavat vain 2q:ssa vaihdetun linkkitekstin osalta.
- Ei testattu: oikea puhelin, oikea tabletti, oikea näytönohjain (3D ajettiin ohjelmistorenderöinnillä) ja ruudunlukija.

## 4. Mitä jäi tekemättä
- Tekstitön hetki (17–64 px vieritystä) jäi, koska viiva ei saa ylittää tekstiä.
- Heron korkeutta ei lyhennetty.
- K1, M5, M8 ja P1 sekä `img/siru-vanha-c.webp` odottavat omistajan päätöstä.

## 5. Suositus
Katso vertailukuvat `vertailu/hero-2r/`. Päätä sitten, lyhennetäänkö heron korkeutta (esimerkiksi 260 → 200 svh työpöydällä), jotta valmis näkymä ei viivy liian kauan. Sen jälkeen hero kannattaa tarkistaa oikealla puhelimella ja tabletilla.

# Kierros 15 – Viisto viilto, vaihe 2q: arvion 2p itsenäiset viat

Tila: **HOLD.** Ei julkaisua. Ei uutta riippumatonta arviota.

## 1. Mitä tehtiin
- **M3:** Heron alateksti (`.under`) on nyt DOMissa H1:n jälkeen, joten otsikkojärjestys on H1, H2, H2. Ennen heron paljastusta alateksti on `inert`, joten piilossa oleva linkki ei saa fokusta. Paljastuksen jälkeen se toimii normaalisti.
- **M4:** Kuva ja liitosvarjo paljastuvat vasta, kun kuva on purettu (`img.decode()`). Harmaata tyhjää laatikkoa ei enää näy.
- **M6:** Demot (Siru, Kuura, Ahven) on kopioitu sivuston omaan `demot/`-kansioon `tools/demot.sh`-skriptillä. Mukaan kopioitiin niiden tyylit, kuvat ja 7 OFL-fonttia lisensseineen. OFL-fonteille on nimetyt poikkeukset `fonts/.gitignore`-tiedostossa. Fontshare-fontteja ei ole gitissä.
- **P5:** Valikko toimii ilman JavaScriptiä: ilman JS:ää valikkopainike on linkki alatunnisteen valikkoon (`#alavalikko`).
- **P7:** Hinnat-sivun lopetusotsikko mahtuu kahdelle riville (oli neljä).
- Korjauksen jälkeen composition-portti kaatui uuteen kohtaan: Siru mainittiin sivustolla 7 kertaa (raja 6). Syy: heron alateksti lasketaan nyt näkyväksi. Korjaus tehtiin sisältöön, porttia ei muutettu: linkkiteksti "Avaa Sirun demo" muutettiin muotoon "Avaa esimerkkidemo".

## 2. Mitä havaittiin
- Tekemättä jäi viisi kohtaa, ja ne odottavat omistajan päätöstä:
  - K1: tietosuojaselosteen tiedot.
  - M1: onko uusi sivu edessä alussa (ristiriidassa valinnan "Uusi edessä" kanssa).
  - M5: ajanvarauksen paikka palveluissa ja hinnoissa sekä hinnat.
  - M8: iskulauseotsikot (teksti on hyväksytty aiemmin).
  - P1: Hinnat-sivun otsikko.
- M2 (tyhjät välivaiheet herossa) ja M7 (768 px:n hero) ovat suunnittelutyötä, jota ei tehty tällä kierroksella.

## 3. Mitä testattiin
- Täydet portit (17 kpl): FAIL-määrät ovat samat kuin ennen korjauksia (g17) kaikissa porteissa paitsi compositionissa, joka nousi 34 → 35. Linkkitekstin korjauksen jälkeen composition ajettiin uudelleen: 34 FAIL, FAIL-rivit samat kuin g17:ssä, ja Siru näkyy sivustolla 6 kertaa.
- page_rules ajettiin uudelleen linkkitekstin muutoksen jälkeen: 75 FAIL, samat rivit kuin ennen. Muita portteja ei ajettu uudelleen tämän yhden linkkitekstin muutoksen jälkeen.
- Omat tarkistukset:
  - päällekkäisyys: PASS 0/2901
  - teksti: 552 solmua, 0 virhettä
  - demoteksti: PASS
  - terävyys: PASS
  - hinnat ja K liikkuvat kerran: PASS
  - heikko laite: PASS
- Toiminnalliset tarkistukset:
  - Tab-näppäin menee ensin navigaatioon.
  - Otsikkojärjestys on H1, H2, H2.
  - Heron paljastus toimii kohdissa 0, 0,45 ja 1.
  - Kuvat näkyvät ilman harmaata laatikkoa (vierityskuvat).
  - Ilman JS:ää valikko vie kohtaan #alavalikko.
  - Demot latautuvat ilman virheitä, ja niiden paluulinkki vie Viilto-etusivulle.
- Ei testattu: oikea puhelin, ruudunlukija, oikea näytönohjain.

## 4. Mitä jäi tekemättä
- K1, M1, M2, M5, M7, M8 ja P1. Käyttämätön `img/siru-vanha-c.webp` odottaa poistolupaa.

## 5. Suositus
Omistaja päättää M1:n suunnan, hinnat (M5) ja tietosuojaselosteen tiedot. Sen jälkeen M2 ja M7 korjataan yhdessä, koska molemmat koskevat heron välivaiheita.

# Kierros 15 – Viisto viilto, vaihe 2p: riippumaton arvio 2o:n jälkeen

Tila: **HOLD.** Ei julkaisua. Arvioija ei nähnyt rakennusta eikä lukenut raporttia, vertailukuvia eikä edellistä arviota. Koko arvio: `arvio-riippumaton-2p.md`. Kuvat ovat vain scratchpadissa (`k15/arvio2/`), niitä ei commitoitu.

## 1. Mitä tehtiin
- Riippumaton arvio samalla ohjeella kuin 2j, lisäksi versio ilman JS:ää ja saavutettavuus.

## 2. Mitä havaittiin
- Kokonaisuus **EI**, 6/10, AI-vaikutelma 4/10. Rubriikki: authenticity 3, physical_plausibility 3, reads_as_work 2, rhythm 3, mobile_performance 3 (oikea puhelin testaamatta), accessibility 3, company_specific 4.
- Kriittinen: tietosuojaseloste on luonnos ja siinä on neljä omistajan täydennyskohtaa.
- Merkittävät:
  - M1: Uusi sivu on edessä jo alussa, joten muutos ei välity. Tämä on ristiriidassa omistajan aiemman valinnan "Uusi edessä" kanssa, joten omistaja päättää.
  - M2: Herossa on tyhjiä välivaiheita.
  - M3: Piilossa oleva linkki saa fokuksen, ja H2 on DOMissa ennen H1:tä.
  - M4: Laiskasti ladatut kuvat näkyvät noin sekunnin tyhjinä.
  - M5: Ajanvaraus on Palvelut-sivulla osa laajempaa sivustoa, Hinnat-sivulla lisätoiminto.
  - M6: Demolinkit osoittavat sivuston ulkopuoliseen kansioon.
  - M7: Hero 768 px:llä on hajanainen.
  - M8: Otsikot ovat iskulauseita, ja niissä on vastakohtapareja.
- Pienet P1–P8. P1 (Hinnat-otsikko näkyvästi "990 €") on osittain tehty 2o:ssa: ruudunlukija kuulee "Hinnat", mutta näkyvä otsikko on yhä hinta.

## 3. Mitä testattiin
- Arvioijan omat mittaukset: vaakavieritys 0, rikkinäiset kuvat 0, konsolivirheet 0, pitkät ruudut 0,7 %, pienin teksti 13 px (sanamerkki).

## 4. Mitä jäi tekemättä
- Vikoja ei korjattu tällä kierroksella. Oikeaa puhelinta, näytönohjainta ja ruudunlukijaa ei testattu.

## 5. Suositus
Omistaja päättää ensin hinnat, tietosuojaselosteen tiedot ja M1:n suunnan. Sen jälkeen korjataan ilman päätöstä hoituvat viat: M3, M4, M5 (tekstin osalta), M6, P5 ja P7.

