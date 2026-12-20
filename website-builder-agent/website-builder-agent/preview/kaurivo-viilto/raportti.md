# Kierros 15 – Viisto viilto, vaihe 2h: viimeistely (vierityksen lukitus, näppäimistö, keskitason puhelin, periaatetaulukko)

Tila: **HOLD.** Ei julkaisua. Portteja ei muutettu. Riippumatonta arviota ei tehty. Uusia ominaisuuksia ei lisätty.

## 1. Mitä tehtiin
- **Taustan vieritys lukittu avoimen puhelinvalikon alla** (`site.js`, `site.css`):
  - avattaessa `html.menu-open` (overflow hidden), suljettaessa pois;
  - kaikki sulkemistavat kulkevat saman funktion kautta: painike, Esc ja näkymän leveneminen 768 px:iin.
- **Kaksi selvää saavutettavuuspuutetta korjattu:**
  - Avoimen valikon taakse jäävä sisältö (`main`, alatunniste, ohituslinkki) saa `inert`-tilan. Ruudunlukija ja näppäimistö eivät pääse valikon taakse. Ennen korjausta ruudunlukijan virtuaalikursori pääsi lukemaan koko sivun valikon alta, ja ohituslinkki vei näkymättömään sisältöön.
  - Lomakkeen lähetyspainike saa ohjeen kuvauksekseen (`aria-describedby="lahetys-ohje"`). Ruudunlukija lukee nyt ennen painamista, että painike avaa sähköpostiohjelman eikä lähetä mitään. Ennen ohje tuli vasta painikkeen jälkeen.
- **Periaatetaulukon kuvakaappaukset** kansioon `vertailu/periaatteet/` (13 webp-kuvaa, yhteensä noin 340 kt).

## 2. Mitä havaittiin

### Ruudunlukija: mitä se lukisi (Chromiumin saavutettavuuspuu)
- **Yläpalkki:** "banner" → linkki "Kaurivo, etusivu" → painike "Valikko" (kiinni: ei laajennettu; auki: "laajennettu", `aria-expanded`). Painike ohjaa valikkoa `aria-controls="valikko"`.
- **Valikko auki:** navigaatio "Valikko": linkit Palvelut, Työprosessi, Hinnat, Yhteys, Pyydä demo. Nykyinen sivu merkitty `aria-current="page"`. Puussa ei ole valikon ollessa auki muuta kuin yläpalkki ja valikko.
- **Lomake:** lomake "Demopyyntö." → tekstikentät Nimi, Sähköposti, Yritys, "Nykyinen verkkosivu, jos on" (paikkamerkki https://), "Kolme tärkeintä palveluasi" → valintaruutu "Ymmärrän, että tietoja käytetään vain pyyntööni vastaamiseen. Tietosuojaseloste" → painike "Lähetä demopyyntö", kuvaus "Painike avaa sähköpostisi valmiilla viestillä. Viesti lähtee vasta, kun lähetät sen."
  - Pakolliset kentät ovat `required`-merkittyjä, joten ruudunlukija ilmoittaa ne pakollisiksi. Vapaaehtoinen kenttä kertoo sen nimessään ("jos on").
  - Virheilmoitus on selaimen oma ja selaimen kielellä. Testiselain oli englanninkielinen ("Please fill out this field."), suomenkielisellä selaimella se on suomeksi.
- **Ei korjattu, pieni:** valintaruudun nimeen tulee mukaan linkin teksti "Tietosuojaseloste". Se on luettava, mutta hieman pitkä. Ei selvä puute.

### Keskitason puhelin (Pixel 5 -näkymä 393 × 851, DPR 2,75; prosessori 4x hitaampi; Fast 3G: 562 ms viive, noin 1,4 Mbit/s)
| Profiili | Heikon laitteen sääntö | 3D | Ensimmäinen piirto (FCP) | Suurin piirto (LCP) | Juliste ladattu | Siirretty |
|---|---|---|---|---|---|---|
| 4 Gt muistia / 8 ydintä (tyypillinen keskitaso) | heikko (muisti ≤ 4) | ei ladata, `data-gl=weak` | 1,65 s | 1,69 s | 1,66 s | 165 kt |
| 8 Gt / 8 ydintä (parempi keskitaso) | ei heikko | ladataan, valmis 9,3 s | 1,66 s | 1,70 s | 1,65 s | 855 kt |

- **Juliste** (kuva `puhelin-keskitaso-juliste-alku.webp`): tumma hero, otsikko "Näe uusi sivusi ennen kuin päätät.", johdanto ja "Pyydä demo" ovat heti luettavissa. Heron alaosassa on staattinen kuva lasilevystä, jossa uusi Salonki Siru -sivu on edessä ja vanha sivu takana, ja sininen viilto kulkee kuvan poikki. Merkintä "Havainnekuva, kuvitteellinen yritys" näkyy.
- **Avautuessa** (kuva `puhelin-keskitaso-juliste-avattu.webp`): juliste vaihtuu uuteen sivuun ilman vanhaa levyä.
- Laite on 2,75x tarkka, joten se valitsee 1440 px:n julisteen myös puhelimella (`srcset`). Siirto pysyy silti 165 kt:ssa.

### Muut havainnot
- **Etusivun heron tyhjä väli:** heron alla oleva teksti ("Sama yritys, uusi sivu.") ilmestyy vasta, kun K laskeutuu palkkiin, eli noin 80 %:n kohdalla heron vierityksestä. Välillä 40–80 % luupuoli on tyhjä (kuva `4-hero-70-teksti-odottaa-1440.webp`). Tämä on tehty, jotta lentävä viiva ei osu tekstiin, mutta se näkyy tyhjänä kohtana. Ei korjattu, koska se muuttaisi liikettä. Ehdotus kohdassa 5.
- **Reduced motionilla** etusivun staattinen viilto kulkee uuden sivun kuvan yli (kuva `1-palkit-etusivu-koko-1440.webp`). Kuvan sisällä olevaa tekstiä se ylittää, sivun tekstiä ei (päällekkäisyysmittaus PASS).

## 3. Mitä testattiin

### Vierityksen lukitus ja näppäimistö (Playwright, `scratchpad/k15/g8/nappis.js`), 12/12 PASS
- Etusivu ja palvelut, 390 px: rulla ja PageDown eivät vieritä taustaa avoimen valikon alla (600 → 600).
- Esc palauttaa vierityksen samaan kohtaan ja fokuksen painikkeeseen. Rulla toimii taas.
- Näkymän leveneminen 1024 px:iin sulkee valikon ja vapauttaa vierityksen.
- Painikkeella suljettaessa vieritys vapautuu.
- Valikko näppäimistöllä: Tab sivun alusta → ohituslinkki → logo → Valikko. Enter avaa, fokus Palvelut-linkkiin. Tab kiertää Palvelut → Työprosessi → Hinnat → Yhteys → Pyydä demo → Valikko → Palvelut. Enter valikkolinkissä vie sivulle, eikä lukitus jää päälle uudella sivulla.
- Lomake 390 ja 1440: Tab-järjestys Nimi → Sähköposti → Yritys → Nykyinen verkkosivu → Palvelut → valintaruutu → Tietosuojaseloste-linkki → Lähetä. Tyhjä lähetys vie fokuksen ensimmäiseen puuttuvaan kenttään. Kentän fokus näkyy (3 px yhtenäinen reunus).
- `inert` tarkistettu saavutettavuuspuusta: valikon ollessa auki puussa on vain yläpalkki ja valikko, suljettuna koko sivu.

### Periaatteet

| # | Periaate | Mittari | Tulos | Kuvakaappaus (`vertailu/periaatteet/`) |
|---|---|---|---|---|
| 1 | Ei palkkeja eikä kortteja | layout_rules A1 (enintään 3 peräkkäistä viivariviä, UKK ja lomake poikkeuksia), 6 sivua × 390 / 768 / 1440 | PASS | `1-palkit-etusivu-koko-1440.webp`, `1-palkit-palvelut-koko-390.webp` |
| 2 | Ei pientä eikä harmaata tekstiä | `tools/teksti.js`: vaaleat osiot, ≥ 18 px leveillä ja ≥ 17 px kapeilla, tumma väri; 512 tekstisolmua, 0 virhettä. Lisäksi portin A3: 5 hylkäystä, ks. huomio | PASS omalla mittarilla; portti A3 FAIL 5 | `2-teksti-hinnat-1440.webp` |
| 3 | K liikkuu kerran | Poksahdusanimaation laskuri: alas vieritettäessä 1, ylös ja uudelleen alas yhä 1; 390 ja 1440 | PASS | `3-6-k-lento-1440.webp`, `3-k-laskeutunut-palkki-1440.webp` |
| 4 | Teksti ilmestyy kerran | experience a (paljastettu ei palaa ylös vieritettäessä), 6 sivua × 6 leveyttä | PASS 36/36 | `4-hero-70-teksti-odottaa-1440.webp` (havainto tyhjästä välistä) |
| 5 | Hero oma aihe | Jokaisella sivulla eri hero (`data-hero`: viilto-3d, -kohde, -steps, -prices, -contact, -legal), ja jokainen esittää Kaurivon omaa asiaa: vanha sivu → uusi, palvelusivu, työn vaiheet, hinnat, yhteydenotto, tietosuoja | PASS | `5-herot-6-sivua-1440.webp`, `5-herot-6-sivua-390.webp` |
| 6 | K ei peitä tekstiä | `tools/paallekkaisyys.js`: viilto, K-haara ja logo vs. kaikki näkyvä teksti, 6 sivua × 5 leveyttä, liike ja reduced motion | PASS, 0 päällekkäisyyttä 4359 mittauksessa | `3-6-k-lento-1440.webp` |
| 7 | Terävät kuvat | Lähdekuvan pikselit ≥ 2 × näytetty leveys (DPR 2), kaikki näkyvät kuvat | 390: PASS (17 kuvaa); 1440: **FAIL** (3 kuvaa) | `7-terava-yhteys-1440.webp` |
| 8 | Pienet yksityiskohdat: hintojen laskeminen | Laskuri 0 → 990 / 1 900 / 3 500 kerran; ylös palatessa ei uudelleen; reduced motionilla heti lopullinen; lopullinen arvo HTML:ssä (toimii ilman JS:ää) | PASS | `8-hinnat-laskettu-1440.webp` |

Huomiot taulukkoon:
- **Kohta 2, A3:** portti vertaa tekstiä tummaan heron taustaan, vaikka teksti on vaalealla viiltokolmiolla (`::before`). Pikselikuvat (`scratchpad/k15/g8/per/a3-*.png`) näyttävät mustan tekstin (`rgb(11,12,14)`) vaalealla pohjalla: hinnat "1 900–3 500 €" ja palvelusivun merkintä "Havainnekuva, kuvitteellinen yritys". Merkitsen silti FAIL, koska portti sanoo niin. Porttia en muuttanut.
- **Kohta 7, alle 2x:**
  - etusivun juliste 1440:ssä: 1300 px lähde, tarve 1440 px (1,81x);
  - yhteyssivun pieni vertailukuva (`siru-vanha-c-m.webp`, `siru-uusi-c-m.webp`): 1100 px, tarve 1280 px (1,72x).
  - Tavallisella 1x-näytöllä kaikki ovat teräviä. Retina-näytöllä nämä kolme ovat hieman pehmeitä.
  - Ensimmäinen mittausyritys antoi julisteelle virheellisesti 323 px, koska srcset-kuvan `naturalWidth` on jo jaettu tiheydellä. Mittaus korjattiin lukemaan tiedoston todelliset pikselit.

### Täydet portit
Samat argumentit kuin ennen. Kaikki 17 porttia täsmälleen samat kuin vaiheessa 2g, eli muutokset eivät heikentäneet mitään:

| Portti | PASS / FAIL | Portti | PASS / FAIL |
|---|---|---|---|
| page_rules | 1661 / 82 | details | 66 / 0 |
| hero_dna | 76 / 27 | nav_menu | 60 / 48 (kaikki 768 / 1440, linkkirivipäätös) |
| experience | 247 / 156 | decor_shadow | 24 / 0 |
| layout_rules | 68 / 5 (A3, ks. yllä) | text_stage | 282 / 36 |
| design_notes | 11 / 12 | signature | 3 / 0 |
| no_forms | 24 / 0 | proof | 18 / 0 |
| load | 24 / 0 | demo_shots | 0 / 0 |
| composition | 791 / 53 | typography_hierarchy | 575 / 66 |
| page_hierarchy | 220 / 76 | | |

## 4. Mitä jäi tekemättä
- Kohdan 7 kuvia ei vaihdettu, eikä heron tyhjää väliä korjattu: pyyntö oli merkitä PASS/FAIL, ei korjata.
- Oikealla puhelimella, iOS Safarilla ja oikealla ruudunlukijalla (VoiceOver, NVDA) ei testattu. Ruudunlukijan sisältö on luettu Chromiumin saavutettavuuspuusta.
- iOS Safari ei aina noudata `overflow: hidden` -lukitusta `html`-elementissä. Lukitus testattiin vain Chromiumissa.
- Riippumatonta arviota ei tehty.

## 5. Suositukset
- **Terävyys:** yhteyssivulle täysi `siru-vanha-c.webp` ja `siru-uusi-c.webp` (2200 px) leveälle näytölle `srcset`illä, ja julisteesta 2880 px versio. Lisäkoko arviolta 40–80 kt, ja vain retina-näytöille.
- **Heron tyhjä väli:** tuo alla oleva teksti esiin jo, kun hero avautuu (noin 40 %), ja pidä se viivan ulottumattomissa. Muuttaa liikkeen ajoitusta, joten vaatii päätöksesi.
- **A3:** portin kehitystarve: taustan pitäisi lukea `::before`-kerroksesta. Porttia ei muutettu.

---

