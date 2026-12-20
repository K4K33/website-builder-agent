# Kierros 15 – Viisto viilto, vaihe 2i: kuvien terävyys 1440 px:llä ja heron tyhjä väli

Tila: **HOLD.** Ei julkaisua. Portteja ei muutettu. Riippumatonta arviota ei tehty.

## 1. Mitä tehtiin
- **Kuvien terävyys** (2h:n periaatetaulukon ainoa FAIL):
  - Juliste: uudet 2× versiot `img/poster-2600.webp` (66 kt) ja `img/poster-uusi-2600.webp` (46 kt), 2600 × 1800, renderöity samasta kohtauksesta kuin nykyiset julisteet (rajaus sama, keskimääräinen ero noin 2,7/255).
  - Julisteen `srcset`-leveydet korjattu: `poster-390.webp 700w, poster-1440.webp 1300w, poster-2600.webp 2600w` (ennen `390w … 1440w`). Avatun tilan vaihto (`poster-` → `poster-uusi-`) poimii 2600-version itsestään.
  - Yhteyssivun ennen/jälkeen-kuvat saavat `srcset`-parin: 1100 px:n kevyt versio ja jo olemassa ollut 2200 px:n alkuperäinen (`gen.py`, sivut generoitu uudelleen).
- **Heron tyhjä väli** (`hero.js`): K:n lento siirretty aiemmaksi, heron vierityksestä .30–.55 (ennen .50–.75). Uusi teksti paljastuu edelleen vasta, kun K on laskeutunut, joten viiva ei koskaan ylitä tekstiä.
- **Periaatekuva päivitetty:** `vertailu/periaatteet/4-hero-60-teksti-esilla-1440.webp` (uusi tila). Vanha kuva nimettiin `4-hero-70-ennen-2i-teksti-odottaa-1440.webp`, ei poistettu.

## 2. Mitä havaittiin
- **Terävyyden juurisyy oli väärät srcset-leveydet, ei liian pienet kuvat:** tiedosto `poster-1440.webp` on 1300 px leveä mutta merkittiin 1440w:ksi, ja `poster-390.webp` on 700 px mutta merkittiin 390w:ksi. Selain luuli saavansa enemmän pikseleitä kuin sai, eikä 2×-tiedostoa ollut olemassa.
- **Heron väli ennen ja jälkeen** (1440 px, `?no3d`):
  | | Puolikkaat auki | K laskeutunut ja teksti näkyy | Väli ilman tekstiä |
  |---|---|---|---|
  | Ennen (2h) | 35 % | 80 % | 35–80 %, K lentää vain osan ajasta |
  | Nyt | 35 % | 55 % | 35–55 %, K lentää koko välin |
- **Lisätavut vain tarkalle näytölle:** 1440 px DPR 1 lataa etusivulla 142 kt (juliste 1300 px). DPR 2 lataa 178 kt (juliste 2600 px). Puhelin (393 px, DPR 2,75) valitsee yhä 1300 px:n julisteen, joten keskitason puhelimen luvut eivät muuttuneet (165 kt heikko / 855 kt 3D).

## 3. Mitä testattiin (Node + Playwright, paikallinen palvelin)
- Terävyys (`teravyys.js`, todelliset pikselit fetch + createImageBitmap): **PASS** 390 ja 1440 DPR 2, kummallakin 17 näkyvää kuvaa, yksikään alle 2×. Ennen: 1440 FAIL (juliste 1,81×, yhteyden vertailu 1,72×).
- Heron ajoitus (`under.js`): teksti näkyvissä 55 %:sta, kuva `4-hero-60-teksti-esilla-1440.webp`.
- K ei peitä tekstiä (`tools/paallekkaisyys.js`): **PASS**, 0 päällekkäisyyttä 4359 mittauksessa.
- K liikkuu kerran ja hinnat laskevat kerran (`kerran.js`): **PASS** 390 ja 1440, liikkeellä ja reduced motionilla.
- Heikon laitteen matriisi (`heikko.js`): **PASS** kaikki 12.
- Keskitason puhelin (`puhelin.js`): luvut yllä, ennallaan.
- Täydet portit: 17 porttia kuudella sivulla, PASS/FAIL-luvut **täsmälleen samat kuin 2h:ssa** (esim. load 24/0, experience 247/156, page_rules 1661/82, signature 3/0, nav_menu 60/48). Muutos ei rikkonut eikä korjannut yhtään porttikohtaa; load-portin kuvaraja 160 kt pitää (uudet julisteet 66 ja 46 kt).
- **Ei testattu:** oikea puhelin tai oikea retina-näyttö (vain emulointi), Safari ja Firefox.

## 4. Mitä jäi tekemättä
- Gate A3 (5 FAIL, väärä taustan tunnistus) ja muut 2h:ssa kirjatut porttipoikkeamat ennallaan, koska portteja ei muuteta.
- Pakkaus tuotantoon on yhä vain julkaisuohjeena.

## 5. Suositus
- Seuraavaksi riippumaton arvio, kun annat luvan, tai julkaisun valmistelu (demo_origin_gate ja release_safety samalle versiolle).


