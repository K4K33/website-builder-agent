# Animaatio-opas rakentajalle (5.12.2026)

Lähtökohta: omistajan palaute "animaatio on yhä huono" (v9, arvio 7,5/10). Tämä opas on pakollinen jokaiselle liikkeelle. Ajoitus päätetään tällä oppaalla, ei arvata referensseistä (text-motion ja hero-kirjastojen esimerkeissä ajoitus on tuntematon).

## Mitä v9:ssä oli vialla (mitattu 5.12.)
| havainto | mittaus / lähde | luokka |
|---|---|---|
| Intro: tähti seisoo alussa | nopeus 0,1–1,0 px/ruutu ensimmäiset ~0,7 s (ease-in-out) | tahmeus |
| Intro: polku lähes pystysuora, kaari ei näy | kontrollipiste kohteen x:n lähellä (curve 0,9) | polku |
| Intro: K venyy koko ruudun pystyviiruksi | venytys suuntakulman mukaan, kulma ~pysty | polku / merkitys |
| Intro kestää 3,6 s + sanojen nousu 1,1 s + porrastus | ajastus | ajoitus |
| Herosisältö haalistuu harmaana lennon aikana ja sanat nousevat laskeutumisen jälkeen | --hp opacity t 0,6–1 + rise-animaatio | liian monta liikettä yhtä aikaa |
| Neljä 16 s silmukkaa, 18 s ajelehdinta, 60 s kisko | CSS infinite | liike lukiessa, ei merkitystä |
| Sivuttain liukuvat otsikot (data-drift, 5 kpl) | scroll-parallaksi | koriste |
| Kohtauksen scrubbaus laahaa (p += d·0,12) | JS-tasoitus | tahmeus |
| Demojen vaihto: ristihäivytys 0,8 s + skaalaus 1,6 s | CSS | kaksi lakia yhtä aikaa, kuva vaihtuu häivyttäen |
| Siirtymiä 1,5 s + 0,6 s viive | CSS | ajoitus |
| Mobiili ajetaan samoilla arvoilla | – | mobiili |

## Lait
1. **Yksi päälaki per liikkuva elementti.** Elementti joko liikkuu (transform), paljastuu (clip-path) tai syttyy (opacity) – ei kahta yhtä aikaa. Poikkeus: lyhyt opacity 0→1 ≤ 150 ms liikkeen alussa.
2. **Ei kahta itsenäistä liikettä yhtä aikaa samassa näkymässä.** Seuraava alkaa, kun edellinen on ≥ 80 % valmis. Lukemisen aikana mikään ei liiku (ei infinite-silmukoita, ei ajelehtimista, ei parallaksia tekstissä).
3. **Sama easing-perhe koko sivulla:** sisääntulo `cubic-bezier(.16,1,.3,1)` (lentävä intro `cubic-bezier(.2,.7,.45,1)`: .16,1,.3,1 hiipii lopussa alle 0,3 px/ruutu = pysähdys) (ease-out, nopea alku – ei tahmeaa lähtöä), poistuminen `cubic-bezier(.7,0,.84,0)`, vieritykseen sidottu liike lineaarinen suoraan vierityksestä (ei JS-tasoitusta, joka laahaa).
4. **Kestot:** mikroliike 150–250 ms, osion paljastus 400–600 ms, avausintro ≤ 2,0 s työpöydällä ja ≤ 1,6 s mobiilissa. Porrastus ≤ 60 ms/elementti, yhteensä ≤ 300 ms. Ei viiveitä yli 200 ms.
5. **Liike kertoo jotain:** järjestyksen, syy-seurauksen, mistä mihin. Jos liikkeen poistaminen ei vie tietoa, poista liike.
6. **Polku:** lentävä elementti kulkee näkyvää kaarta (kontrollipiste sivussa, ei suoralla), alkuvenytys lennon alkusuuntaan, ja se saapuu kohteen kokoisena.
7. **Tekstin paljastus** maskin takaa (transform/clip-path), ei harmaana haalistuen. Teksti on lukukelpoinen heti kun liike pysähtyy.
8. **Kuvan vaihto** on pyyhkäisy, siirto tai rakentuminen – ei ristihäivytys.
9. **Mobiili erikseen:** lyhyemmät matkat ja kestot, pienempi tähti/hehku, ei pitkiä kiinnityksiä (≤ 2,5 näytöllistä).
10. **Reduced motion:** lopputila heti, ei liikettä, sisältö luettava.

## Testaus (pakollinen ennen kuin liikettä väitetään hyväksi)
- Kuvasarja: vähintään 10 kuvaa liikkeen ajalta per liike, 1440 ja iPhone 13. **Katso sarja itse.**
- Mittaa: pitkät ruudut (< 10 %, 4× CPU mobiili), pysähdykset (nopeus ≈ 0 kesken liikkeen), hyppäykset (nopeus > 2,5 × edellinen ruutu), nopeusprofiili (huippu ensimmäisellä kolmanneksella sisääntulossa).
- brand-flight.test (intro) ja page_rules (ei infinite-animaatioita näkyvissä, ei data-drift-parallaksia teksteissä).
