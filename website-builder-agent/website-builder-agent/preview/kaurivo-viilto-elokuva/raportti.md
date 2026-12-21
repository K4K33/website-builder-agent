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
