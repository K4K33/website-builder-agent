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

