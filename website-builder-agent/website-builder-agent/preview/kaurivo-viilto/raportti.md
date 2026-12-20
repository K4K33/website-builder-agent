# Kierros 15 – Viisto viilto, vaihe 2n: palvelut ja työprosessi ilman vuorottelua

Tila: **HOLD.** Ei julkaisua. Portteja ei muutettu. Korjaa riippumattoman arvion (2j) merkittävän vian 8: Palvelut ja Työprosessi olivat sama kuva/teksti-vuorottelu 4–5 kertaa, ja jokainen sivu päättyi samaan kaavaan (lopetus, vino painike, viiva, UKK).

## 1. Mitä tehtiin
- **Palvelut yhdeksi vertailuksi** (`#vertailu`). Neljä palvelua on yhdessä typografisessa listassa: nimi | mitä sisältää. Rivit ovat leveällä samoissa sarakkeissa, joten niitä voi verrata silmällä; puhelimella rivi pinoutuu.
  - Yksi iso demokuva (Ahvenen etusivu) osion otsikon vieressä, lista sen alla koko leveydellä.
  - Rivien ankkurit `#yrityssivu`, `#laajempi`, `#uudistus` ja `#yllapito` säilyivät, joten heron ja etusivun linkit toimivat.
  - Viisi kuvaa vaihtui yhteen. Vanhan sivun vertailupari on nyt prosessisivulla, ikkunapöytäkuva hintasivulla.
- **Työprosessin vaiheet kulkevat yhden kuvan ohi** (`#vaiheet`). Leveällä Sirun vanha ja uusi sivu viillon kahta puolta pysyy paikallaan oikealla (`position:sticky`, natiivi vieritys), ja neljä vaihetta vierivät sen vieritse vasemmalla. Puhelimella kuva on ensin ja vaiheet sen alla.
  - Ankkurit `#kartoitus`, `#demo`, `#toteutus` ja `#julkaisu` säilyivät heron aikajanaa varten.
  - Viimeinen vaihe on leveällä kuvan korkuinen, jotta kuva pysyy kokonaan näkyvissä sen ajan.
  - Vaiheiden lauseet lyhennettiin yhteen lauseeseen (sama sisältö kuin ennen; "loput sivut tehdään tarjouksen jälkeen" on yhä UKK:ssa).
- **Lopetukset vaihtelevat sivuittain:**
  - Etusivu ja Hinnat: entinen vino viilto painikkeeseen.
  - Palvelut: keskitetty kutsu "Jokaiseen demoon yksi oma toiminto" kahdella valinnalla (kokeile pöytävarausta / pyydä demo), sitten UKK.
  - Työprosessi: UKK ensin, viimeisenä otsikko ja painike yhdellä rivillä ilman viivaa.
  - Yhteys ja Tietosuoja: kuten ennen.
- Listan nimet ovat samaa tasoa kuin UKK-kysymykset (22 px lihavoitu), lopetuksen otsikko puhelimella 36 px.

## 2. Mitä havaittiin
- Ensimmäinen versio kaatoi page_hierarchyn 70 → 78: listan nimet (29 px) olivat oma taso UKK-kysymysten (21 px) ja osio-otsikon välissä, eikä 1366 px:n leveydellä mikään välikoko täytä 1,5-portaita molempiin suuntiin. Korjattu tekemällä nimistä UKK-kysymyksen taso (ero alle 1,1) ja ≥ 1,15 × leipäteksti. Lisäksi prosessin uusi lopetus oli puhelimella yli 0,75 × hero; rajattu 36 px:iin.
- Ensimmäinen versio nosti text_stagen näkymäkohtaista sanamäärää: tiivis lista heti heron alla (palvelut 768 ja 1440: 57–75 sanaa näkymässä, raja 55) ja pinotut vaiheet puhelimella. Korjattu karsimalla "Kun …"-sarake, lyhentämällä vaiheiden lauseet ja siirtämällä kuva otsikon viereen, jolloin lista alkaa vasta ensimmäisen näkymän jälkeen.
- Viimeisen vaiheen minimikorkeus jäi aluksi voimaan myös kapealla (213 px tyhjää 768:lla, page_rules). Korjattu.
- Kiinnitetyn kuvan luokka `.stage` törmäsi etusivun heron samannimiseen luokkaan (100svh). Nimetty `.walk-stage`.
- `img/siru-vanha-c.webp` jäi käyttämättömäksi. Ei poistettu ilman lupaa.
- Lopetusportin (hero_dna: "closing section S11 ends at most half") FAIL pysyy: portti laskee vain osioita, joilla on `data-section`-koodi, ja näillä sivuilla koodi on vain UKK:lla. Silmämääräisesti lopetukset eroavat nyt; portin mukaista korjausta ei tehty, koska se vaatisi osiokoodit kaikkiin osioihin.
- Vertailukuvien ennen-puolella osa laiskasti latautuvista kuvista näkyy tyhjänä laatikkona (kaappausartefakti, ei sivun vika).
- Vertailu: `vertailu/vuorottelu-2n/palvelut-1440-ennen-jalkeen.webp`, `-390-`, `prosessi-1440-…` ja `prosessi-390-…`.

## 3. Mitä testattiin
- Kuvakaappaukset 390, 768 ja 1440 (koko sivu) ja prosessin kiinnitetty kuva vierityksen aikana (`#toteutus`, `#julkaisu`), katsottu silmin.
- Hinnat ja K liikkuvat kerran: PASS. Heikko laite: PASS kaikki. Reduced motion: aikajana näkyy.
- Täydet portit lopulliselle versiolle (g16d) verrattuna lähtötasoon g15 (FAIL-rivit, porttikoodia ei muutettu):

  | Portti | g15 | g16d |
  |---|---|---|
  | composition | 40 | 34 |
  | experience | 135 | 122 |
  | hero_dna | 26 | 19 |
  | text_stage | 35 | 31 |
  | typography_hierarchy | 56 | 41 |
  | page_hierarchy | 70 | 70 |
  | page_rules | 75 | 75 |
  | nav_menu | 48 | 48 |
  | design_notes | 12 | 12 |
  | muut 8 (layout_rules, details, decor_shadow, load, no_forms, proof, signature, demo_shots) | 0 | 0 |

  page_rules: samat rivit kuin lähtötasossa. Palveluiden keskitetty "oma toiminto" -osio on tyhjempi kuin ennen (86–89 % leveällä), mutta se kaatui tyhjyysrajaan jo ennen.
- Päällekkäisyys ja teksti ajettiin uudelleen lopulliselle versiolle: 0 / 2901 ja 552 solmua, 0 virhettä. demoteksti 41 PASS, terävyys PASS (9 kuvaa).

## 4. Mitä jäi tekemättä
- Ei riippumatonta arviota (vaatii luvan). Ei fyysistä puhelintestiä.
- Arvion 2j pienet viat (viilto "Salonki Siru" -otsikon päällä heron alkutilassa, Hinnat-h1, ristiriitainen hintalause, palkin logo ilman JS:ää, 390 reduced motion -merkinnän rajaus) ja tietosuojaselosteen omistajan tiedot ovat yhä auki.
- `img/siru-vanha-c.webp` odottaa poistolupaa.

## 5. Suositus
Seuraavaksi arvion pienet viat yhdellä kierroksella ja sen jälkeen uusi riippumaton arvio, kun annat siihen luvan.

# Kierros 15 – Viisto viilto, vaihe 2m: demokuvien teksti luettavaksi

Tila: **HOLD.** Ei julkaisua. Portteja ei muutettu. Korjaa riippumattoman arvion (2j) merkittävän vian 7: demokuvien teksti oli alle 14 px:n kokoista (hinnasto, ruokalista, Työnäyte-kuvatekstit). Arvion kohta 6 (alasivut puhelimella) oli jo korjautunut 2k:ssa; tarkistettu 2l:n jälkeen, ei muutoksia.

## 1. Mitä tehtiin
- **Uudet kaappaukset näyttökoon mukaan.** Kuvat kaapattiin demoista (`preview/kaurivo-uusi/demot`, DPR 2) samalla leveydellä, jolla ne näytetään: puhelin 390, kapea paikka 580, leveä paikka 700–800 px. Demon pienin teksti on 18 px, joten se näkyy nyt vähintään 14,4 px:n kokoisena.
- **Rajaukset kokonaisista elementeistä:**
  - Ruokalistasta näytetään lista hintoineen, ei annoskuvia.
  - Työnäytteestä otsikko, johdanto ja ensimmäinen kuva kuvateksteineen.
  - Ahvenen etusivusta koko ensimmäinen näkymä.
  - Alareuna lasketaan kaappaushetkellä 16 px ennen seuraavaa kuvaa, joten mikään rivi tai kuva ei katkea reunaan.
- **Oikea kuva oikeaan kokoon** (`gen.py`, `shot(..., slot=…)` ja `CAPS`/`SLOTS`).
  - `<picture>`-lähteet valitaan leveysvälin ja kuvapaikan mukaan: leveä paikka on noin 48 vw, kapea noin 35 vw ja alle 900 px:n leveydellä palsta on täysi.
  - Jokaisella välillä mittakaava on noin 0,8–1,3.
- **Sirun vertailupari** (vanha ja uusi viillon kahta puolta) rajattiin niin, että uudessa sivussa näkyy vain nimi ja kaarikuva. Pieniä rivejä ei ole, joten pari toimii kaikilla leveyksillä.
  - Viillon kulma laskettiin uudelle mittasuhteelle (39°, 2200 × 1424).
  - Vanhan sivun pieni teksti on tarkoituksellista: se esittää vanhentunutta sivua.
- **Korkeus enintään 70 % ruudusta:** `max-width = 70svh × lähteen leveys/korkeus`. Mittasuhde (`--r`) tulee sivun `<style>`-lohkosta lähdekohtaisin media-ehdoin, ja leveys pysyy 100 %:ssa, joten sivu ei hypi ennen kuvan latausta.
- Uudet työkalut: `tools/demokuvat.js` (kaappaus) ja `tools/demoteksti.js` (tehollinen koko ja korkeus).

## 2. Mitä havaittiin
- Vanhoissa kuvissa demon 18 px:n teksti näkyi puhelimella noin 6–8 px:n ja 1440:llä 7–11 px:n kokoisena. Syy: koko leveän demonäkymän kaappaus kutistettiin 340–700 px:n paikkaan.
- Ensimmäinen versio rajasi korkeuden asetuksella `width:auto`. Silloin laiskasti latautuvalla kuvalla ei ollut kokoa ennen latausta, ja sivu hyppi ylös vieritettäessä: experience +18 FAIL ja page_rules +4 FAIL. Korjattu lopulliseen versioon.
- Vertailu: `vertailu/demokuvat-2m/palvelut-laajempi-390-ennen-jalkeen.webp` ja `-1440-ennen-jalkeen.webp`.
- Käyttämättömiksi jäivät `img/ahven-alku.webp`, `ahven-jalki.webp`, `kuura-ruoka.webp`, `siru-uusi-c.webp`, `siru-uusi-c-m.webp` ja `siru-vanha-c-m.webp`. Ne poistettiin omistajan luvalla repo- ja Artifact-versiosta; git-historiassa ne säilyvät. Ennen poistoa tarkistettu, ettei mikään sivu, tyyli tai skripti viittaa niihin, ja poiston jälkeen, että kaikki sivujen kuvaviittaukset löytyvät.

## 3. Mitä testattiin
- `tools/demoteksti.js`: 90 mittausta (5 sivua; leveydet 390, 768, 900, 1000, 1100, 1200, 1366, 1440, 1600 ja 1920). PASS kaikki: pienin tehollinen koko 14,4 px, suurin korkeus 70 %.
- Terävyys DPR 2: PASS 390 ja 1440, 16 kuvaa.
- Päällekkäisyys: 0 päällekkäisyyttä 3895 mittauksessa. Teksti: 548 solmua, 0 virhettä. Reduced motion: aikajana näkyy.
- Täydet portit (17): FAIL-määrät samat kuin 2l:ssä.
- Uudet kuvat ovat 13–121 kt, kaikki alle 160 kt:n rajan.
- Silmin: kaikki demokuvat 390:llä ja 1440:llä; ennen/jälkeen-vertailu.
- Ei testattu: oikea puhelin.

## 4. Mitä jäi tekemättä
- Arvion vika 8 (Palvelut- ja Prosessi-sivujen sama kuva/teksti-vuorottelu) ja pienet viat.
- Vertailuparissa uuden sivun nimi jää vanhan puolikkaan alle, joten uudesta puolesta näkyy kaarikuva. Sama oli jo ennen.

## 5. Suositus
Seuraavaksi vika 8.

# Kierros 15 – Viisto viilto, vaihe 2l: 3D-laatan terävyys ja puhelimen tyhjä väli

Tila: **HOLD.** Ei julkaisua. Portteja ei muutettu. Korjaa riippumattoman arvion (2j) merkittävät viat 4 ja 5.

## 1. Mitä tehtiin
- **Laatan pesty ilme (vika 4).** Lasin etupinta lisäsi koko ympäristöheijastuksen sivun päälle (additiivinen sekoitus, voimakkuus 2,2). Se nosti mustat ja harmaat ja hävitti pienet rivit. Nyt heijastus hiipuu 8 %:iin, kun laatta kääntyy suoraksi (`hero3d.js`, `pose`). Viistossa asennossa lasi kiiltää kuten ennen, ja reunat kantavat lasin tunnun.
- **Puhelimen terävyys.** WebGL:n pikselisuhde oli puhelimella enintään 1,5. Se on nyt 2 kaikilla laitteilla.
- **Puhelimen tyhjä väli (vika 5).** Alle 768 px:n leveydellä:
  - Hero on 200svh (ennen 260svh), joten vieritysmatka on noin 844 px (ennen noin 1350 px).
  - Viilto lentää palkkiin heron edistymällä 28–45 % (ennen 30–55 %).
  - Uusi teksti tulee edelleen vasta, kun viiva on laskeutunut, joten viiva ei ylitä tekstiä.
  - Työpöydän ajoitus ei muuttunut.

## 2. Mitä havaittiin
- 1440:llä "Tänään auki 10–18" ja "Havainnekuva, kuvitteellinen yritys" ovat nyt luettavia laatan sisällä. Kuva ja tekstit ovat kontrastikkaampia. Vertailu: `vertailu/hero-3d-2l/laatta-1440-55-100-ennen.webp` ja `-jalkeen.webp`.
- 390:llä teksti on näkyvissä 48 %:sta alkaen (ennen 55 %). Tyhjä vaihe kestää nyt noin 130 px vieritystä, ennen noin 340 px. Vertailu: `puhelin-390-30-40-48-55-100-ennen.webp` ja `-jalkeen.webp`.
- 40 %:n kohdalla puhelimen ruutu on yhä enimmäkseen tyhjä. Se on lennon keskikohta, jossa viiva on liikkeessä. Tätä ei saa pois ilman, että teksti tulee ennen laskeutumista, ja silloin viiva ylittäisi otsikon.
- Puhelimella laatan pienet rivit (aukioloaika) ovat yhä hyvin pieniä, koska koko laatta on noin 320 px leveä. Ne ovat havainnekuvan yksityiskohtia, eivät sivun tekstiä.

## 3. Mitä testattiin
- Kehyssarja 3D pakotettuna (swiftshader, 8 ydintä / 8 Gt) 1440 ja 390, 11 vierityskohtaa, ennen ja jälkeen: katsottu silmin.
- K liikkuu kerran ja hinnat laskevat kerran (`kerran.js`): PASS, liike ja reduced motion.
- Heikon laitteen matriisi (`heikko.js`): PASS kaikki. 3D:n latauspäätös ei muuttunut.
- Päällekkäisyys (`tools/paallekkaisyys.js`): 0 päällekkäisyyttä, 3570 mittausta.
- Teksti (`tools/teksti.js`): 548 solmua, 0 virhettä.
- Täydet portit (17): FAIL-määrät täsmälleen samat kuin 2k:ssa.
  - Etusivun 390 b -rivin pysähdykset osuvat heron alapuolisiin osioihin (2532 ja 2903 px). Ne ovat samat vanhat kohdat, jotka siirtyivät ylemmäs heron lyhennyttyä.
- Ei testattu:
  - Oikea puhelin.
  - GPU-kuorma pikselisuhteella 2 keskitason puhelimessa. Swiftshader ei kerro sitä.

## 4. Mitä jäi tekemättä
- Arvion muut viat: 6 (alasivujen sisältö taitteen alla puhelimella), 7 (demokuvien pieni teksti) ja 8 (Palvelut- ja Prosessi-sivujen sama kuva/teksti-vuorottelu), sekä pienet viat.
- Tietosuojan omistajatiedot.

## 5. Suositus
Testaa hero oikealla puhelimella: erityisesti 3D-laatan sujuvuus pikselisuhteella 2. Jos se nykii, palauta puhelimelle 1,5; heijastuskorjaus pitää terävyyden silti paremmana kuin ennen.

# Kierros 15 – Viisto viilto, vaihe 2k: alasivujen omat ensimmäiset näkymät

Tila: **HOLD.** Ei julkaisua. Portteja ei muutettu. Korjaa riippumattoman arvion (2j) kriittisen vian 1: viisi alasivua jakoi saman diagonaaliheron.

## 1. Mitä tehtiin
Vanha kolmiohero (`cuthero`) poistettiin kokonaan (gen.py, site.css, site.js). Tilalle tuli jokaiselle sivulle oma ensimmäinen näkymä, joka kantaa sivun omaa tehtävää. Korkeus määräytyy sisällöstä eikä ole koko ruutu, joten seuraava osio alkaa heti.

| Sivu | Pohja | Ensimmäinen näkymä (`data-hero`) |
|---|---|---|
| Palvelut | tumma | `hakemisto`: otsikko vasemmalla, neljä palvelua isoina linkkeinä oikealla (vie sivun osioihin) |
| Työprosessi | vaalea | `aikajana`: koko leveyden nouseva koboltti viilto, vaiheet 1–4 sen alla vasemmalta oikealle; viiva piirtyy kerran |
| Hinnat | tumma | `hintapari`: kaksi hintaa rinnakkain typografisena taulukkona, laskevat kerran |
| Yhteys | vaalea | `lomake-heti`: lomake ensimmäisessä näkymässä otsikon vieressä, sähköposti otsikon alla |
| Tietosuoja | vaalea | `tekstisivu`: pelkkä otsikko ja johdanto, ei heroa |

Lisäksi:
- Viilto säilyy alasivuilla vain Työprosessin aikajanassa ja lopetusten viivoissa.
- Yläpalkki alkaa vaaleilla sivuilla vaaleana. Tummilla sivuilla se vaihtuu vaaleaksi, kun tumma näkymä on vieritetty palkin alta.
- Yhteyssivun yläpalkista poistettiin "Pyydä demo", koska lomake on jo samassa näkymässä.
- Teksti, joka näkyy jo ensimmäisessä näkymässä, on valmis heti. Muu teksti paljastuu kerran kuten ennenkin.

## 2. Mitä havaittiin
- Palvelut-sivun heron kuva (`siru-palvelut.webp`) jäi pois. Palvelujen omissa osioissa on jokaisessa kuva.
- Yhteys-sivulla lomake alkaa puhelimella noin 400 px:n kohdalta (ennen noin 650 px).
- 2h–2i:n periaatetaulukon "Hero oma aihe: PASS" perustui eri `data-hero`-nimiin, vaikka sommittelu oli sama. Nyt ero näkyy kuvissa: `vertailu/alasivut-2k/ennen-2j-768.webp` (arvioijan kuva) ja `jalkeen-768.webp`.

## 3. Mitä testattiin
- Täydet portit kuudella sivulla, ennen viimeistä aikajanakorjausta (FAIL-määrä, suluissa 2i):

| Portti | FAIL nyt | FAIL 2i |
|---|---|---|
| page_rules | 75 | 82 |
| experience | 135 | 156 |
| composition | 40 | 53 |
| typography_hierarchy | 56 | 66 |
| page_hierarchy | 70 | 76 |
| layout_rules | 0 | 5 |
| hero_dna | 26 | 27 |
| text_stage | 35 | 36 |
| muut (design_notes, nav_menu, load, details, no_forms, decor_shadow, signature, proof, demo_shots) | ennallaan | |

  Yksikään portti ei huonontunut. Ensimmäinen ajo löysi kolme uutta vikaa, jotka korjattiin sivulta ja ajettiin uudelleen:
  - kaksi kehotusta Yhteys-sivun ensimmäisessä näkymässä;
  - lyhyen heron alla näkyvä teksti oli aluksi läpinäkyvä;
  - liian suuria välejä.
- Aikajanan viiva sai ensin uuden k-FAILin. Merkintä muutettiin portin sopimuksen mukaiseksi etenemiseksi (`data-xp-line`, `.xp-fill`, `data-xp-step`). Uusinta ajettiin vain experience-portilla 390 ja 1440 px: tämä FAIL poistui, ja jäljelle jääneet k-kohdat olivat olemassa jo ennen.
- Kohdennetut tarkistukset, kaikki **PASS**:
  - K liikkuu kerran, ja hinnat laskevat kerran myös reduced motionilla.
  - Lomakkeen näppäimistö ja fokus.
  - Ei pientä eikä harmaata tekstiä: 548 tekstisolmua, 0 virhettä.
  - K ei peitä tekstiä: 3586 mittausta, 0 päällekkäisyyttä.
  - Aikajanan viiva näkyy valmiina reduced motionilla.
- Ei vaakavieritystä eikä konsolivirheitä viidellä alasivulla 390, 768 ja 1440 px:llä.
- **Ei testattu:** oikeaa puhelinta, Safaria, Firefoxia eikä uutta riippumatonta arviota.

## 4. Mitä jäi tekemättä
- Arvion muut viat ennallaan, koska tällä kierroksella korjattiin vain herot:
  - tietosuojaselosteen aukot (odottavat omistajan tietoja);
  - 3D-laatan terävyys;
  - etusivun tyhjä väli puhelimella;
  - Palvelujen ja Työprosessin osioiden vuorotteleva rytmi.

## 5. Suositus
- Seuraavaksi 3D-laatan terävyys ja etusivun tyhjä väli puhelimella. Sen jälkeen uusi riippumaton arvio luvallasi.


