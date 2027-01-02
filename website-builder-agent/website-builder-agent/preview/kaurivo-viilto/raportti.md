# Kierros 15 – Viisto viilto, vaihe 2t: hero 178 svh (puhelin 158 svh)

Tila: **HOLD.** Ei julkaisua eikä riippumatonta arviota.

## 1. Mitä tehtiin
- `site.css`: Animoidun heron korkeus on nyt 178 svh työpöydällä ja tabletilla (ennen 200 ja 260 svh) ja 158 svh puhelimella (ennen 200 svh). Tabletin oma 260 svh:n sääntö poistui, koska tabletti käyttää nyt samaa arvoa kuin työpöytä.
- `hero.js`: Aikajana lasketaan alkuperäisen vierityspituuden mukaan: työpöytä ja tabletti 160/78 × nykyinen pituus, puhelin 100/58 × nykyinen pituus. Liike kestää siksi yhtä monta pikseliä kuin ennen. Puhelimen raja (767 px) on sama kuin CSS:ssä.
- Muuta ei lisätty.

## 2. Mitä havaittiin
Näkyvä liike päättyy samaan kohtaan kuin ennen. Valmista vieritystä jää nyt 27–30 svh.

| Leveys | Hero | Näkyvä liike päättyy | Valmis vieritys | Seuraavan osion yläreuna liikkeen lopussa |
|---|---|---|---|---|
| 390 px | 158 svh | 31 svh | 27 svh | 1069 px (ruutu 844) |
| 768 px | 178 svh | 50 svh | 28 svh | 1312 px (ruutu 1024) |
| 1024 px (vaaka) | 178 svh | 50 svh | 28 svh | 984 px (ruutu 768) |
| 1100 px | 178 svh | 48 svh | 30 svh | 907 px (ruutu 700) |
| 1440 px | 178 svh | 50 svh | 28 svh | 1153 px (ruutu 900) |
| 1920 px | 178 svh | 50 svh | 28 svh | 1383 px (ruutu 1080) |

- Seuraava osio on liikkeen päättyessä vielä kokonaan ruudun alapuolella kaikilla leveyksillä. Se ei siis peitä heron valmista näkymää liian aikaisin, vaan alkaa nousta vasta valmiin vierityksen aikana.

## 3. Mitä testattiin
- Heron aikajana 0,25 %:n välein leveyksillä 390, 768, 1024, 1100, 1440 ja 1920: viiva ei ylitä tekstiä millään leveydellä.
- Tekstittömän hetken pikselikesto on ennallaan. Ero on enintään 1 px, mikä johtuu näytevälistä.

| Leveys | Nyt | Ennen |
|---|---|---|
| 390 px | 17–32 px | 17–31 px |
| 768 px | 30–62 px | 29–61 px |
| 1024 px | 24–47 px | ei aiempaa mittausta |
| 1100 px | 22–43 px | 21–42 px |
| 1440 px | 28–55 px | 27–54 px |
| 1920 px | 29–66 px | 29–65 px |

- Näkyvän liikkeen loppukohta ja seuraavan osion paikka (`k15/m2/loppu.js`): taulukko kohdassa 2.
- Päällekkäisyys: PASS, 0 päällekkäisyyttä, 2807 mittausta. Mittauksia on vähemmän kuin ennen, koska lyhyempi hero vaatii vähemmän vieritysaskelia.
- Heikko laite: PASS kaikki.
- Portit mittarina (17 kpl, porttikoodia ei muutettu): FAIL-määrät ovat samat kuin 2s:ssä kaikissa porteissa.
  - Ainoa ero on experience-portin yksi b-rivi ("viewport ≤ N % empty at every scroll stop"). Rivi on yhä sama FAIL, mutta se luettelee nyt kaksi pysähdyskohtaa kolmen sijaan, koska lyhyempi hero tuottaa vähemmän pysähdyksiä.
- Ei testattu: oikea laite, oikea näytönohjain ja ruudunlukija.

## 4. Mitä jäi tekemättä
- Omistajan päätöstä odottavat yhä K1, M5, M8, P1 ja `img/siru-vanha-c.webp`. Niihin ei koskettu.

## 5. Suositus
- Selaa hero läpi oikealla puhelimella ja tabletilla ja katso, tuntuuko 27–28 svh:n valmis vieritys riittävältä lepohetkeltä ennen seuraavaa osiota.

---

# Kierros 15 – Viisto viilto, vaihe 2s: työpöydän hero 260 → 200 svh

Tila: **HOLD.** Ei julkaisua eikä riippumatonta arviota. Puhelimen ja tabletin heron korkeus on ennallaan.

## 1. Mitä tehtiin
- `site.css`: Työpöydällä (≥ 1050 px) animoidun heron korkeus on nyt 200 svh (ennen 260 svh). Raja on sama kuin M7:n tablettiasettelun yläraja. Tabletin (768–1049 px) 260 svh ja puhelimen (≤ 767 px) 200 svh ovat ennallaan.
- `hero.js`: Työpöydällä aikajana lasketaan vanhan vierityspituuden mukaan (nykyinen pituus × 1,6). Viilto, lento, puolikkaiden poistuminen, uuden tekstin tulo ja 3D-muutos kestävät siksi yhtä monta pikseliä kuin ennen, ja niiden keskinäinen järjestys on ennallaan.

## 2. Mitä havaittiin
- Aikajanan kaavan mukaan liike päättyy uudessa herossa 67 %:ssa (67 svh), ja valmista näkymää jää 33 svh.
- Näkyvä liike päättyy kuitenkin jo 50 svh:ssa. Mittasin kohdan, jonka jälkeen kuvakaappaus ei enää muutu. Syy: hero3d.js:n inOut-käyrän loppu on niin pieni, ettei se muuta pikseleitä. Näin oli jo ennen muutosta (ennen noin 51 svh). Valmista näkymää jää siksi työpöydällä todellisuudessa 50 svh, ei tavoitteen 25–30 svh.
- Mitatut luvut (näkyvä liike, sitten valmis vieritys):

| Leveys | Hero | Näkyvä liike | Valmis vieritys |
|---|---|---|---|
| 1100, 1440, 1920 px | 200 svh | 50 svh | 50 svh (ennen 109 svh) |
| 768 px | 260 svh, ei muutettu | 51 svh | 109 svh |
| 390 px | 200 svh, ei muutettu | 32 svh | 68 svh |

- Puhelimella ja tabletilla on yhtä lailla turhaa vieritystä. Tabletin tilanne on sama kuin työpöydän ennen muutosta. Korkeuksia en muuttanut, koska ohje oli kertoa mitattu luku ensin.

## 3. Mitä testattiin
- Heron aikajana 0,25 %:n välein leveyksillä 390, 768, 1100, 1440 ja 1920: viiva ei ylitä tekstiä millään leveydellä.
- Tekstittömän hetken pikselikesto on ennallaan (pieni ero johtuu 0,25 %:n näytevälistä):

| Leveys | Nyt | Ennen |
|---|---|---|
| 1100 px | 21–42 px | 22–41 px |
| 1440 px | 27–54 px | 26–53 px |
| 1920 px | 29–65 px | 31–64 px |
| 390 ja 768 px | muuttumaton | |

- Näkyvän liikkeen loppukohta (`k15/m2/loppu.js`, 2 %:n välein): taulukko yllä.
- Päällekkäisyys: PASS, 0 päällekkäisyyttä, 2856 mittausta. Mittauksia on vähemmän kuin ennen (2901), koska lyhyempi hero vaatii vähemmän vieritysaskelia.
- Heikko laite: PASS kaikki.
- Portit mittarina (17 kpl, porttikoodia ei muutettu): FAIL-määrät ja -rivit ovat samat kuin 2r:ssä kaikissa porteissa.
- Ei testattu: oikea laite, oikea näytönohjain ja ruudunlukija.

## 4. Mitä jäi tekemättä
- Tavoitetta 25–30 svh valmista näkymää ei saavutettu. Todellinen arvo on 50 svh.
- Puhelimen ja tabletin korkeuksiin ei koskettu.

## 5. Suositus
Tavoite 25–30 svh saavutetaan kahdella tavalla:
- Lyhennetään työpöydän heroa edelleen noin 175–180 svh:iin.
- Tai rajataan aikajanan 3D-osuus näkyvän liikkeen mukaan.

Samalla laskulla puhelin voisi olla noin 155–160 svh ja tabletti noin 175–180 svh. Nämä odottavat päätöstäsi.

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

