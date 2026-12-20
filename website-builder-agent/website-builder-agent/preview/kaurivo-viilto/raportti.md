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


