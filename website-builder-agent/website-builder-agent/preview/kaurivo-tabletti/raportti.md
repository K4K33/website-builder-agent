# Prototyypit A (tablettihero) ja B (palvelulista), 23.12.2026

Omistaja hylkäsi elokuvapilotin animaation, vinoviivan, tekstiosioiden ulkoasun ja painikkeen. Tämä on uusi ratkaisu, ei vanhan hionta. Pilotti `preview/kaurivo-viilto-elokuva/` on ennallaan vertailua varten. Muut korjaukset vasta hyväksynnän jälkeen.

## A. `index.html`
- `nayttamo.js`: tabletti on Three.js-kappale (r160, repossa ennestään): paksuus, analyyttiset reunanormaalit, metallirunko, lasi, kamera, painikkeet. Pöydässä heijastus (Reflector), kontaktivarjo ja näytön valo.
- Näytöllä on Salonki Sirun oma demosivu 480 px leveänä, viitenä laattana (`tools/naytto.js`, `tools/laatat.py`). Kaurivon ilmoituspalkki ja päivämäärät on jätetty pois, jotta kuva ei vanhene.
- Tabletti sovitetaan joka ruudussa tekstin viereen jäävään alueeseen, joten se ei voi mennä tekstin päälle.
- Pysäytyskuva on sama kappale samassa kohdassa kuin 3D:n ensimmäinen ruutu (`tools/julisteet.js`).
- Vähennetty liike, saveData, alle 4 Gt muistia, alle 4 ydintä, puuttuva WebGL2 tai latausvirhe → pysäytyskuva ja samat tekstit allekkain.

| Mittaus | Tulos | Raja |
|---|---|---|
| Ensilataus, liike | 77,4 kt | 100 kt |
| Ensilataus, pysäytyskuva 1x / 2x–3x | 90,9 / 98,3 kt | 100 kt |
| 3D yhteensä (gzip) | 447,3 kt | 500 kt |
| 3D valmis, 1,6 Mbit/s, ohjelmistopiirto | noin 7 s | – |
| Tabletti tekstin päällä, 61 kohtaa × 390, 320, 768, 844×390, 1440 | 0 | 0 |

Koot olettavat, että palvelin pakkaa tekstitiedostot.

Tiedossa: jos kävijä vierittää hitaalla verkolla ennen kuin 3D on valmis, pysäytyskuva pysyy paikallaan ja liike ottaa kohdan kiinni vasta latauksen jälkeen. Sujuvuutta oikealla puhelimella ei ole mitattu.

## B. `palvelut.html` (`tools/palvelut.py`, sisältö pilotista muuttamatta)
1. Juliste: New Title, jokainen nimi täyttää palstan.
2. Yksi kappale: Satoshi, nimet ja selitykset samassa koossa, vain paino erottaa.
3. Porras: Panchang (logon kirjain), nimi ja selitys astuvat sivuun.
