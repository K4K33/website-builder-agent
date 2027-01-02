# Kierros 13 – raportti (17.12.2026)

Tila: **HOLD.** Ei julkaisua, ei viestejä, ei maksullisia kutsuja, ei riippumatonta arviota. Tekstiehdotukset: `ehdotukset.md` (ODOTTAA HYVÄKSYNTÄÄ).

Porttiajo tälle versiolle: `run_gates.mjs build/kaurivo-uusi/site` → **GATES PASS** ilman vapautusta (`build/kaurivo-uusi/gates.json`). Kaikki portit kuudella leveydellä (390, 768, 1100, 1366, 1440, 1920) siellä, missä portti mittaa leveyksiä.

## 1. Mitä tehtiin

Jokainen korjaus on yleinen rakentajan sääntö (SKILL.md + AGENTS.md), konetarkistus run_gatesissa ja negatiivinen testi (`engine/scroll/test/k13.selftest.mjs`, 25 tapausta).

| Osa | Sivuston muutos | Portti | Negatiiviset testit |
|---|---|---|---|
| A1 valikko | Kolmen viivan SVG-kuvake muuttuu X:ksi, 48 × 48 px, `aria-label`/`aria-expanded`/`aria-controls`. Esc sulkee ja palauttaa fokuksen painikkeeseen. Fokus pysyy valikossa. Koko ruudun valikko isoin linkein. "Pyydä oma demo" yläpalkissa, kun sivun oma painike on vieritetty pois. `project.json` `nav_style: "hamburger"`. | `nav_menu` (390/768/1440): N1 nimi ja tila, N2 ≥ 44 px + piirretty kuvake, N3 kuvakkeen kontrasti ≥ 3, N4 auki-tila peittää ruudun ja linkit ≥ 24 px, N5 Tab-ansa, N6 Esc. `inline`-tyylille omat N1/N2/N3/N5. | ei nimeä, liian pieni, haalea kuvake, ei ansaa, ei Esc, inline-kontrasti, inline-koko |
| A2 varjot | Pehmeät varjot pois kuvista, kehyksistä, puhelinkehyksistä ja demojen ilmoituksesta. Moottorista lentävän logon hehku ja ennen/jälkeen-kahvan varjo pois. Hover jättää vain 3 px korostusreunan. | `decor_shadow` (sivut + 3 demoa): ei box/text/drop-shadow-sumennusta, blur()-suodinta eikä radial-gradientia, myös ::before/::after. Fokusrengas sallittu. | kuvan varjo, hover-varjo, hehku, radiaalinen liukuma |
| A3 K-merkki | Intro-overlay korvattu vierityssidonnaisella K-merkillä heron alussa (`data-scrub`, `data-motion-exception="scrub"`). Tila lasketaan vain scrollY:stä, ei vierityksen kaappausta. Vaihe = matka palkin alle (315 px @390, 279 px @1440, ≤ 1,5 ruutua), korkeus svh. Kipinät kerran, kun merkki laskeutuu alas vieritettäessä. Reduced motion ja ilman JS:ää: alustaa ei näytetä, logo näkyy heti. | `signature` S6 (390 ja 1440): kuvat kohdissa 0/.25/.5/.75/1, merkki vain pienenee ja lähestyy, laskeutuu 0,01–0,02 px:n tarkkuudella. S3 ei kaappausta, S4 ei liikettä paikallaan ja sama kuva uudelleenlatauksessa, S5 reduced motion ja no-JS. | kaappaava vieritys, väärä laskeutumiskohta, aikasidonnainen animaatio |
| B jalusta | Teksti karsittu: ks. kohta B alla. | `text_stage` T1 yksi johtolause, T2 ≤ 1 tukilause ≤ 12 sanaa, T3 listat ≤ 4, T5 tuki ei ennen johtolausetta. T4 (sanat/ruutu) odottaa päätöstä, ks. kohta 4. | pitkä johto, kaksi tukea, liian pitkä tuki, 5 kohdan lista, väärä järjestys, täysi ruutu |
| C demot | Etusivun kolmen demon puhelinrivi poistettu (varmuuskopio tallessa). Demot 21,9 % (390) ja 17,3 % (1440) etusivusta, joten `data-j-temporary`-vapautus poistettu. | experience j ilman vapautusta | (olemassa oleva experience.selftest) |

Lisäksi:
- `page_rules`: vierityssidonnainen alusta (`[data-scrub]`) lasketaan sisällöksi aukkotarkistuksessa samalla perusteella kuin kiinnitetty kohtaus. Raja ei muuttunut.
- K-merkki on ruudunlukijalle `role="img"` ("Kaurivon K-merkki"), ei piilotettu koriste.
- Etusivun prosessi puhelimella: vaiheen nimi ja selitys samalla rivillä (run-in). Osio oli 64 % tyhjä, raja on 60 %; korjattu sommittelulla, rajaa ei nostettu.
- `measure.json` tallennettu uudelleen; prosessisivun Mitattu-luvut (363 kB, 2,3 s) täsmäävät.

## 2. Mitä havaittiin

- **Jalusta ja tyhjyyssääntö riitelevät.** Ensimmäinen porttiajo kaatui neljässä osiossa (61–64 % tyhjää) juuri karsittujen tekstien takia. Säännön mukaan palautin ne karsinnat enkä löysännyt porttia: etusivun Kartoitus-vaihe, palvelujen loppulause, prosessin "Mitä tarvitsemme" -tekstit ja yhteyssivun viestirivi.
- **Etusivun prosessi oli 64 % tyhjä myös kierros 12:n tiedostoilla** tällä ajolla, vaikka kierros 12:n porttiajo meni läpi. Syytä en löytänyt, koska tiedostot ja testi olivat samat. Korjasin sen run-in-sommittelulla.
- Vanha intro (koko ruudun overlay) ja uusi K-merkki eivät mahdu samalle sivulle: signature-portti sallii yhden hetken.
- Demojen ilmoituksissa (`.dn`) oli pehmeä varjo; uusi portti löysi sen, joten se korjattiin myös demoihin.

## 3. Mitä testattiin

Ajettu Chromiumissa (Playwright) tälle versiolle:
- `run_gates.mjs` → GATES PASS: page_rules, hero_dna, experience a–l, layout_rules, design_notes, no_forms, load, composition, typography_hierarchy, page_hierarchy, details, **nav_menu**, **decor_shadow**, **text_stage (T1–T3, T5)**, signature (S1–S6), proof, demo_shots, demo_variety.
- Itsetestit: k13 (25 tapausta), details, experience, rules, page_hierarchy, composition – kaikki ALL PASS. typography_hierarchy- ja evidence-itsetestejä ei ajettu tällä kierroksella; niiden portit eivät muuttuneet.
- Kuvakaappaukset (`build/kaurivo-uusi/shots/kierros13/`, ei committoitu):
  - kaikki 6 sivua leveyksillä 390/768/1440, ensimmäinen näkymä ja koko sivu (reduced motion);
  - `scrub/`: K-merkki viidessä vaiheessa, 390 ja 1440;
  - `menu/`: valikko kiinni, vieritetty ja auki (etusivu ja hinnat, 390 ja 1440) sekä CTA-vaihtoehto 2 (390, kiinni ja auki).

**Ei testattu:**
- oikea puhelin;
- Safari tai iOS (svh, kiinteä palkki, vierityksen sujuvuus);
- Firefox;
- liikkeen tuntuma ihmissilmällä: S6 todistaa vain geometrian;
- ruudunlukija oikeasti (vain ARIA-attribuutit ja fokus koneellisesti);
- riippumaton visuaaliarvio.

## B: tekstin mittaus, rajat ja karsinta

Mittaus ennen karsintaa (portin oma laskenta, 390 px; järjestys: etusivu / palvelut / prosessi / hinnat / yhteys / tietosuoja):
- sanoja ruudussa enintään 52 / 38 / 54 / 57 / 41 / 11;
- tekstilohkoja ruudussa enintään 8 / 5 / 7 / 10 / 7 / 2;
- tukitekstit 4–11 sanaa.

Ehdotetut rajat (`LIM` text_stage.test.mjs:ssä, johdettu mittauksesta):

| Raja | Arvo | Peruste |
|---|---|---|
| tukilause | ≤ 12 sanaa | pisin nykyinen 11 |
| lista | ≤ 4 kohtaa | omistajan raja |
| puhelin, sanoja ruudussa | ≤ 40 | parhaat sivut: palvelut 38 sanaa / 5 lohkoa, yhteys 7 lohkoa |
| puhelin, lohkoja ruudussa | ≤ 7 | sama |
| leveä, sanoja ruudussa | ≤ 55 | sivujen maksimien mediaani |
| leveä, lohkoja ruudussa | ≤ 8 | sama |

Sanamäärät ennen → jälkeen (main-teksti, 1440 px, sama mittari; ei piilotettuja eikä demokehysten tekstejä):

| Sivu | Ennen | Jälkeen |
|---|---|---|
| Etusivu | 74 | 63 (demorivi pois) |
| Palvelut | 77 | 72 |
| Prosessi | 111 | 90 |
| Hinnat | 105 | 101 |
| Yhteys | 99 | 91 |
| Tietosuoja | 35 | 35 |
| Yhteensä | 501 | 452 (−10 %) |

Pakolliset merkinnät ("Havainnekuva, kuvitteellinen yritys", esimerkkihinta) säilyivät, ja kaikki hierarkiaportit menevät läpi.

## 4. Mitä jäi tekemättä

- ~~T4 ruutukohtainen raja ei ole porttina.~~ Ratkaistu 17.12.: omistaja valitsi tiukat rajat, ks. lisäys alla.
- Palvelusivun demojen vähennys 3 → 2 ja kaikki uudet tekstit: ehdotuksena `ehdotukset.md`:ssä.
- CTA-sijainti: **omistaja valitsi 17.12. vaihtoehdon 1** (painike yläpalkissa, kun sivun oma painike on vieritetty pois). Se on jo sivustolla; vaihtoehto 2 jäi vain kuvakaappaukseksi.
- Kuvakaappauksia ei ole committoitu (build/ on gitignoressa; lupa kysytään erikseen).

## 5. Suositus

1. T4: päätetty (tiukat rajat, portissa).
2. CTA: päätetty (vaihtoehto 1, yläpalkki).
3. Hyväksy tai muokkaa `ehdotukset.md`.
4. Tarkista K-merkin liike oikealla puhelimella (iOS Safari) ennen kuin kukaan ulkopuolinen näkee sivun.

## Lisäys 17.12.2026: T4 käyttöön (omistaja: "Tiukat rajat")

- `text_stage` T4 kaataa nyt run_gatesin (puhelin ≤ 40 sanaa ja ≤ 7 lohkoa ruudussa, leveä ≤ 55 ja ≤ 8). SKILL.md ja AGENTS.md päivitetty. Negatiivinen testi `bad-view` k13-itsetestissä.
- Rajan ylitykset korjattiin tiivistämällä ja sommittelulla, ei tyhjällä tilalla eikä nostamalla rajoja. Tekstimuutokset on listattu hyväksyttäviksi: `ehdotukset.md` kohta 4.
  - Hinnat: lisäpalvelujen 2×2-luettelo yhdeksi lauseeksi (kaikki neljä palvelua mainitaan), "Kysy hinnasta" -linkki pois, ehtojen ja heron rivit lyhyemmiksi. Puhelimella haarukkahinta kahdella rivillä jättikoossa. ≥ 1100 px:ssä laajempi-osion otsikko ja lause samalla rivillä, kuten ehdot-rivissä.
  - Etusivu: Kartoitus-vaihe −2 sanaa; lopetuslause ei enää toista Toteutus-vaiheen tarjousasiaa.
  - Prosessi: "Mitä tarvitsemme" -kohdista kaksi lisälausetta pois.
- Sanamäärät nyt (sama mittari kuin yllä): etusivu 58, palvelut 72, prosessi 83, hinnat 71, yhteys 91, tietosuoja 35. Yhteensä 410; kierroksen alussa 501 (−18 %).
- Testattu: `run_gates.mjs` → **GATES PASS** ilman vapautusta (T4 mukana), k13-itsetesti ALL PASS. `measure.json` tallennettu uudelleen; prosessisivun Mitattu nyt 364 kB / 2,3 s. Kuvakaappaukset uusittu kansioon `build/kaurivo-uusi/shots/kierros13/` (ei committoitu).
- Ei testattu: oikea puhelin, Safari, riippumaton arvio.

## Lisäys 17.12.2026: palvelusivun demot (omistaja: "Palvelut kahteen demoon")

- Ehdotuksen rivi oli virheellinen: palvelusivulla ei ollut Ahvenen ennen/jälkeen-vertailua. Sivulla oli neljä demokuvaa kahdesta demosta (Ahven ×2, Siru ×2).
- Toteutettu ehdotuksen perusteen mukaan: Sirun ennen/jälkeen-vertailu poistettu "Vanhan sivun uudistus" -kohdasta, koska sama vertailu on etusivun herossa. Jäljellä Ahven (yrityssivu, laajempi sivusto) ja Siru (ylläpito).
- Sommittelu: uudistus on tekstirivi, ja ylläpito on koko leveydellä (teksti vasemmalla, kuva oikealla), jotta vasempaan palstaan ei jää aukkoa.
- `measure.json` tallennettu uudelleen; prosessisivun Mitattu nyt 365 kB / 2,3 s (yhteinen CSS kasvoi).

## Lisäys 17.12.2026: kohta 2 (omistaja: "Hyväksyn kohdan 2")

- Tehty: etusivun prosessi Tutkimus, Konsepti, Demo, Viesti (uudet kuvakkeet Konsepti ja Viesti); palvelusivun lopetukseen rivi demon omasta toiminnosta; design-notes päivitetty (prosessin Viesti ja Miksi, palvelut #aloita Tasot).
- Poikkeamat ja 2b:n tila: ks. ehdotukset.md, "Toteutus 17.12.2026". Otsikko lyhennetty T4-rajan takia, 2c siirretty lopetukseen T2-rajan takia, 2b odottaa päätöstä.
- Portteja ei löysennetty eikä rajoja muutettu.
- Omistajan päätös 17.12. ("Korvaa etusivun prosessi"): etusivun prosessi poistettu, tilalla "Sivulle tulee se, mitä asiakkaasi tekevät." kolmella toiminnolla (Tarjouspyyntö pois T4-rajan takia, odottaa hyväksyntää). Työprosessisivun Mitattu-luku 365 → 366 kB (x.css kasvoi), measure.json tallennettu uudelleen.
- Omistaja hyväksyi 17.12. poikkeamat ("Hyväksyn poikkeamat"): Tarjouspyyntö pois etusivun toimintoosiosta ja palvelusivun lopetuksen rivi lyhennettynä. Kohta 2 on valmis.
