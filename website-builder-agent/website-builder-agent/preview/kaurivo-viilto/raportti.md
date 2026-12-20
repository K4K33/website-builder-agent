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


