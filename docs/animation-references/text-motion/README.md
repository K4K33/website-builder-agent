# Tekstin liike (rakentajalle)

Lähde: omistajan tekstiliike.zip 5.12.2026 – neljä tiheää ruutuarkkia (4 kuvaa/s, 6 s per arkki) TikTok/Instagram-näyttötallenteista, kansiossa `ruudut-2026-12-05/`. Sisäinen referenssi: opitaan **järjestys ja sommittelu**, ei kopioida tekstejä, kuvia, fontteja eikä brändejä. Nimet ovat vain lähdetunnisteita.
**Ajoitus ja easing: tuntemattomia** (ruuduista ei voi lukea). Alla oleva liike on havaittu järjestys ruutujen välillä, ei mitattu käyrä. Toteutuksessa ajoitus päätetään omilla periaatteilla (motion-design-skill, ANIMATION_QUALITY_PLAYBOOK), ei arvata lähteestä.

## Pääsääntö
**Teksti on osa kohtausta ja muuttuu seuraavaksi osioksi.** Otsikko, lause tai lista ei leiju irrallaan omana kappaleenaan: se joko kehystää kuvan, peittyy kuvilla, laajenee seuraavaksi sisällöksi tai vaihtuu listaksi. Jokaisella tekstiliikkeellä on lähtö- ja päätetila, ja päätetila on seuraavan osion alku.

## Mallit

| id | nimi | havaittu järjestys (lähde, arkki) | sopii | varo |
|---|---|---|---|---|
| T1 | otsikko vierittyy pois ja paljastaa kerroksen | jättiotsikko kuvan päällä liukuu ylös ja ulos → sen alta logorivi → keskitetty lause (agency_ja_raspberry, rivit 1–2) | vahva nimi/otsikko, jonka alla on tarina | ei scroll-jackia: natiivi vieritys ohjaa |
| T2 | kuvat liukuvat lauseen päälle | keskitetty lause → kuvakortit liukuvat sen päälle ja osittain peittävät → uusi iso otsikko peittää kuvat → vaihtuu palvelulistaan (agency, rivit 3–4) | studio, palveluyritys jolla omia töitä/kuvia | lauseen pitää olla luettu ennen peittoa; ei keksittyjä henkilökuvia |
| T3 | sana sanalta rakentuva lause inline-kuvakkein | lause ilmestyy sana kerrallaan, sanojen välissä pieniä kuvakkeita → lause haihtuu → kuvakkeet laajenevat korteiksi → valokuvarivi → seuraava osio (heroinspo) | palvelu, jolla on 3–5 selkeää osaa (kuvakkeet = palvelut) | sana-animaatio ei saa hidastaa lukemista; reduced-motion: koko lause heti |
| T4 | teksti kohteen ympärillä | iso teksti kohteen takana/edessä, kohde pyörii hieman (raspberry) – vrt. hero H13 | tuote, ruoka/juoma, yksi esine | ei serif-italic-sanaparia (CLAUDE.md); luettavuus kohteen takana |
| T5 | harvennettu jättisana + värillinen pyyhkäisy | harvennettu jättisana → värillinen kaista pyyhkäisee → kuva ja lyhyt lause paljastuvat (lovable, rivi 1) | brändi, jolla vahva sanamerkki ja yksi aksenttiväri | pyyhkäisy on clip-path/transform, ei kuvan ristihäivytys |
| T6 | kuva laajenee kohtaukseksi, lause päällä | kuva laajenee täyteen alaan → lyhyt lause kuvan päällä → kohtaus vaihtuu vaaleaan listaan (lovable, rivit 2–3) | tunnelmallinen tarina, matkailu, ravintola | ei valohaloa kuvan päällä (CLAUDE.md); kontrasti lauseelle |
| T7 | rivi riviltä rakentuva lista | lista (palvelut, vaiheet) ilmestyy rivi kerrallaan otsikon alle; seuraava kuva nousee alta (agency rivi 4, lovable rivi 3–4) | palvelulista, hinnasto, prosessi | ei 01–04-numeroita ellei oikea järjestys (lähteessä "01–04" – ei kopioida) |

Muuta ruuduissa: "Font Combos" -kuvasarja (raspberry-arkki) on typografiaparien esittely, ei liikettä – ei kirjattu malliksi.

## Käyttö
- Valitse enintään yksi päämalli per näkymä (+ T7 listoille). Sama malli ei kahdessa vierekkäisessä osiossa.
- Jokainen malli: natiivi vieritys (ei scroll-jackia), transform/opacity/clip-path, reduced-motion = lopputila heti, teksti DOMissa ja luettavissa ilman JS:ää.
- Kaurivo v9:ssä vastaavia jo: manifestin sanojen värittyminen (lähellä T3:a ilman kuvakkeita), etusivun demojen vaihto.
