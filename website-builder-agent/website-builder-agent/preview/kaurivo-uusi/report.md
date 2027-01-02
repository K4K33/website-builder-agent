# Kaurivo · oma sivu alusta (kaurivo-uusi) · rakennusraportti

Päivämäärä 5.12.2026. Tila: **HOLD** (ei demo_origin_gate-, release_safety-, riippumatonta visuaaliarviota eikä live-selaintarkistusta tälle versiolle; ei julkaistu). Vanhat sivut (v9, v10) vain faktalähteenä, ei pohjana: ei kopioitu rakennetta, koodia, CSS:ää, kuvia eikä osioita. Poikkeus: Kaurivon oma K-merkki ja OFL-fontit (kuten ohjeessa).

## 1. Putken vaiheet
1. **Tutkimus** → `research.md` (väiteluettelo 23 riviä, hinnat omistajan toimeksiannosta, HOLD-kohdat).
2. **Konseptit** → `concepts/A.html, B.html, C.html` renderöity 390 ja 1440 (`A-390.png`, `A-1440.png` …, yhteenveto `sheet-1440.png`, `sheet-390.png`). Jokaisessa etusivu + palvelupolku.
   - **A Kohtaukset**: tumma näyttämö + esine (H5), väriä vaihtavat kohtaukset, teksti ankkuroitu kuvaan/esineeseen, palvelupolku jaettuna kuvaan ja tekstiin.
   - **B Hinta edellä**: vaalea paperi, jättihinta (H12), pelkkä typografia ja rivit, ei kuvia; palvelupolku pitkänä toimituksellisena tekstinä.
   - **C Reitti**: yksi pystysuora reittiviiva kaikkien osioiden läpi, asemina tähdet; palvelupolku reitin pysäkkeinä.
   - **Valinta: A:n rakenne, B:n ja C:n parhaat osat sivukohtaisesti.** A, koska Kaurivon omaperäinen aihe (kobolttipallo + tähti, K-merkki) on kuvattava esine, jota ei ole kenelläkään muulla, ja osiot erottuvat taustavärillä (Squarespace-opit). B hylättiin kokonaisuutena: ilman yhtään kuvaa sivusto ei näytä, mitä Kaurivo tekee (esimerkkisivut), eikä sivusto eroaisi kolmesta aiemmasta; sen hintalähtöisyys otettiin hinnat-sivun herona (H12). C hylättiin kokonaisuutena: yksi viiva joka osiossa on saman kaavan toisto ja karsii kuvat; sen reitti otettiin vain prosessi-sivun herona (H6), jossa se kertoo järjestyksen.
3. **Rakenne** (alla taulukko).
4. **Kuvasuunnitelma** → `image-plan.md` (7 valokuvaa, kehotteet), `KUVALISTA.md` omistajalle.
5. **Esimerkkisivut** `site/demot/kuura.html` (H16), `siru.html` (H11), `ahven.html` (H6): kullakin oma ilme, merkitty kuvitteelliseksi, ei keksittyjä faktoja (ei vuosia, osoitteita, asiakasmääriä, ei yhteystietoja). Esimerkkihinnat (Siru 59/95/45 €, Ahven 79/95/120 €) merkitty "esimerkkihinta".
6. **Toteutus**: ks. kohta 3.
7. **Portit**: kohta 5.

## 2. Rakenne: sivu / osio / hero / tekstimalli / perustelu
Päätöspuun valintajärjestys: tavoite → toimiala (luova studio / verkkosivustudio) → aineisto → sävy. Kaurivon tavoite: näyttää ennen kuin asiakas päättää (show_the_work, trust_and_clarity). Aineisto: oma tunnusesine (pallo + tähti), kolme omaa esimerkkisivua, ei asiakaskuvia. Sävy: premium minimal, tekninen.

| sivu | osio (id) | hero | tekstimalli | perustelu |
|---|---|---|---|---|
| etusivu | tunnus | H5 esine näyttämöllä (käytä) | T4 (teksti esineen vieressä) | tavoite one_product_or_signature_item; aineisto signature_object; sävy premium_minimal → H5. Esine on Kaurivon pallo + tähti. T4 vain sommitteluna, esine ei pyöri (ei liikettä lukiessa). Intro: brand-flight (iso K → viiru → tähti → yläpalkin K), vain kerran per istunto |
| etusivu | lupaus | – | T3 (lause rakentuu sana sanalta) | lause on koko osio; sana syttyy vierityksen mukaan (suora kytkentä, ei tasoitusta); reduced: koko lause heti |
| etusivu | palvelut | – | T7 (lista rakentuu rivi riviltä) | service_with_3_5_parts: neljä palvelua; rivit paljastuvat clip-path-maskilla |
| etusivu | esimerkit | – | T2 (kuvat nousevat lauseen alta paikoilleen) | own_work_photos: omat esimerkkisivut kuvina; T2 yksinkertaistettu (ei peitä lausetta, koska lause on luettava ensin) |
| etusivu | hinta | – | T5-kevyt: jättiluku paljastuu maskista | price_or_numbers; hinta on aihe; ei värillistä pyyhkäisyä (liikaa yhdelle sivulle), vain maskinousu |
| etusivu | ukk | – | staattinen | yksi päämalli per näkymä (T3); UKK luettava, ei liikettä |
| etusivu | loppu | – | staattinen | sama peruste; sulkeva kohtaus: otsikko + iso tähti |
| etusivu | alatunniste | – | staattinen | – |
| palvelut | alku | H11 jättityyppi + oma kuvanauha (käytä) | staattinen | tavoite show_the_work; aineisto several_work_photos (kolmen esimerkkiyrityksen kuvat); ei saman kaavan toistoa etusivun kanssa: etusivun esimerkit ovat kolme erikokoista julistetta, tässä yksi iso + kaksi pinottua kuvaa |
| palvelut | uudet-sivut | – | staattinen | yksi tehtävä: palvelu 1 + sen esimerkki |
| palvelut | uudistus | – | staattinen | palvelu 2 + esimerkki (ennen/jälkeen-vertailua ei rakennettu: ei oikeaa "ennen"-kuvaa, ei keksitä) |
| palvelut | liike | – | T7 (rivit syttyvät vaiheittain) | palvelu 3 on liike; osio todistaa itse: pohjapiirros rakentuu neljässä vaiheessa vierittäessä (yksi kiinnitetty kohtaus, 2,6 ruutua) |
| palvelut | muokattavat | – | staattinen | palvelu 4: hinnat muokattavissa kokeillen (oma vuorovaikutus riittää) |
| palvelut | ukk | – | staattinen | – |
| palvelut | loppu | – | staattinen | – |
| palvelut | alatunniste | – | staattinen | – |
| prosessi | alku | H6 jättityyppi + piirtyvä viiva (käytä) | staattinen | tavoite trust_and_clarity/technical; aineisto no_own_photos → H6; viiva kertoo järjestyksen (neljä vaihetta) |
| prosessi | vaiheet | – | T7 | price_list_or_steps: neljä vaihetta rakentuu rivi riviltä, pystyviiva täyttyy vierityksen mukana |
| prosessi | tarjous | – | staattinen | – |
| prosessi | ukk | – | staattinen | – |
| prosessi | alatunniste | – | staattinen | – |
| hinnat | alku | H12 pelkkä jättityyppi (käytä) | staattinen | price_or_numbers → H12: "990 €" on aihe; ei kuvaa, koska kuva viivästyttäisi hintaa |
| hinnat | portaat | – | T7 | hintaportaat riveinä (ei korttirivinä) |
| hinnat | ehdot | – | T7 | ehdot riveinä, isot luvut |
| hinnat | loppu | – | staattinen | – |
| hinnat | alatunniste | – | staattinen | – |
| yhteys | alku | H20 tekstivetoinen toteamus (käytä) | staattinen | tavoite trust_and_clarity; lupaus on koko ensimmäinen näkymä; yhteys heti (sähköposti rivillä) |
| yhteys | lomake | – | staattinen | – |
| yhteys | ukk | – | staattinen | – |
| yhteys | alatunniste | – | staattinen | – |

Hero-tyypit eri sivuilla: H5, H11, H6, H12, H20 (kaikki "käytä"-luokkaa, ei "vältä oletuksena" -tyyppejä, joten ei poikkeusperusteluja). Esimerkkisivut: Kuura H16, Siru H11, Ahven H6.

## 3. Toteutus ja väliaikaiset kuvat
Staattinen HTML/CSS/JS, ei ulkoisia hosteja (fontit `site/fonts/`, vain Bricolage Grotesque + Inter, OFL). Sivut: `index.html`, `palvelut.html`, `prosessi.html`, `hinnat.html`, `yhteys.html`, esimerkit `demot/kuura.html`, `siru.html`, `ahven.html`. Rakennuskoodi: `tools/build_pages.py`, `tools/build_demos.py` (generoivat HTML:n), `site/site.css`, `site/site.js`, `site/engine/brand-flight.js` (kopio moduulista).
Liike (ANIMATION_GUIDE_BUILDER): tunnusintro brand-flight (iso K piirtyy → viiru → tähti kaarella yläpalkin K:hon → pop; 1,8 s / 1,4 s mobiili; vain kerran per istunto (sessionStorage); hero paljastuu vasta laskeutuessa: kuva pyyhkäisee alhaalta, sitten otsikkorivit, lead ja painike maskista); T3 etusivun lause vierityksen mukana; T7 listat (rivit/vaiheet paljastuvat clip-path-maskilla); T2-kevyt esimerkkijulisteet; palvelut-sivun kiinnitetty kohtaus (pohjapiirros rakentuu 4 vaiheessa); prosessi-sivun viiva piirtyy kerran ja pystyviiva täyttyy vierityksellä. Ei silmukoita, ei tekstiparallaksia, ei ristihäivytystä; reduced-motion = lopputila heti.

**Väliaikaiset kuvat (väliaikainen = rakentajan oma visuaali, korvataan Canva-kuvilla muuttamattomina; kaikilla `data-pending-photo`):**
| tiedostonimi (lopullinen) | paikanpitäjä | tila |
|---|---|---|
| kaurivo-lava.jpg | `img/pending/kaurivo-lava.jpg`, Blender Cycles -renderöinti (tools/lava.py), 16:9 | väliaikainen |
| kuura-sali.jpg | `img/pending/kuura-sali.svg`, SVG 16:9 | väliaikainen |
| kuura-kattaus.jpg | `img/pending/kuura-kattaus.svg`, SVG 1:1 | väliaikainen |
| siru-tila.jpg | `img/pending/siru-tila.svg`, SVG 16:9 | väliaikainen |
| siru-tuoli.jpg | `img/pending/siru-tuoli.svg`, SVG 4:5 | väliaikainen |
| ahven-kylpyhuone.jpg | `img/pending/ahven-kylpyhuone.svg`, SVG 16:9 | väliaikainen |
| ahven-laatat.jpg | `img/pending/ahven-laatat.svg`, SVG 1:1 | väliaikainen |
Julisteet `img/poster-*.jpg` ovat Kaurivon omia kuvakaappauksia demoista (tools/posters.cjs); ne kuvataan uudelleen, kun oikeat kuvat on vaihdettu.

## 4. Portit (repon juuresta, viimeisin versio, kaikki läpi 5.12.)
| komento | tulos |
|---|---|
| `node engine/scroll/test/page_rules.test.mjs build/kaurivo-uusi/site/index.html index.html palvelut.html prosessi.html hinnat.html yhteys.html --widths 821,1024 --report build/kaurivo-uusi/report.md` | **ALL PASS** (784 tarkistusta; leveydet 390, 821, 1024, 1440; sisältää data-text-model + id raportissa, UKK ↔ FAQPage JSON-LD, uudet tarkistukset spill + data-pending-photo) |
| sama esimerkkisivuille `site/demot/kuura.html kuura.html siru.html ahven.html --widths 821,1024` (ilman --report) | **ALL PASS** (383; hero H16 / H11 / H6 eri) |
| `node engine/scroll/test/brand-flight.test.mjs build/kaurivo-uusi/site/index.html` | **all checks passed** (työpöytä: 1825 ms eleestä laskeutumiseen, kaari 15 %; mobiili 1429 ms, 4× CPU pitkät ruudut mediaani 1 %; navigointi/valikko kesken lennon, reduced motion) |
| `node engine/scroll/test/topic_words.test.mjs` | PASS |
| `utils/kaurivo_site_quality_gate.py` `lint_site_directory(site)` | pass: True, ei toistuvia kappaleita, vastakohtakaavoja 0 |
Toistuvat välikierrokset (kaikki korjattu ja ajettu uudelleen): ensimmäisessä ajossa 41 vikaa, toisessa 3, kolmannessa 1, neljännessä 0.

## 5. Kuvasarjat ja itsearviointi (katsottu itse; kuvat `shots/`)
- Liikkeet: `shots/frames/` ja `shots/sheet-{intro,lupaus,esimerkit,liike,vaiheet}-{d,m}.png` (12–15 kuvaa per liike, 1440 ja iPhone 13). Katsottu: intro (K piirtyy → viiru → tähti kaarella → pop → hero pyyhkäisee ja rivit nousevat), lause rakentuu vierityksellä, pohjapiirros piirtyy 4 vaiheessa ja lista syttyy, vaiheiden pystyviiva täyttyy. Havainto: kuvasarjan ajastus on hidas, koska ruutukaappaus hidastaa (mittaus on brand-flight.test:ssä).
- Tuoreet täyskuvat viimeisestä versiosta: `shots/{index,palvelut,prosessi,hinnat,yhteys}-{390,1024,1440}.png`, `shots/demo-{kuura,siru,ahven}-{390,1440}.png`.
- Vierityssidonnaiset tilat (lause harmaana, julisteet alhaalla) näkyvät täyskuvissa alkutilassa: se on kuvaustekniikan, ei sivun virhe (sivu toimii vieritettäessä, reduced-motion näyttää lopputilan).
- **Oma esiarvio, ei hyväksyntä:** vahvaa: tunnusintro ja heron paljastus, hintasivu, prosessin viiva ja vaiheet, esimerkkisivujen erilaisuus. Heikkoa: kuvat ovat väliaikaisia (SVG-paikanpitäjät näyttävät piirroksilta, ei valokuvilta, ja kuvat ratkaisevat sivun uskottavuuden); iso tähti/K-grafiikka toistuu useassa osiossa (osittain peitto-säännön vuoksi, ks. puutteet); T2 vain kevyenä; ei ennen/jälkeen-vertailua (ei oikeaa "ennen"-kuvaa). Kokonaisarvosanaa ei anneta: vaatii riippumattoman arvion.

## 6. Rakentajan puutteet (käsin tehdyt korjaukset)
| # | puute | yleinen sääntö | konetarkistus |
|---|---|---|---|
| 1 | iso otsikko ylitti oman sarakkeensa, clip-path leikkasi ("Karto"); mikään portti ei huomannut, löytyi kuvasta | teksti pysyy oman laatikkonsa sisällä | **uusi** page_rules "no text spills out of its own box"; todistettu: `tools/badtest/spill.html` kaatuu ("Kartoitus"), korjattu sivu menee läpi. Samalla löysi kaksi oikeaa vikaa hinnat-sivulta (Arvonlisävero, Verkkotunnus, Hinta sovitaan yksilöllisesti) ja yhden esimerkkisivulta (Tarjouspyyntö) |
| 2 | väliaikaisia kuvia ei ollut kirjattu mihinkään | jokainen `data-pending-photo` nimetään raportissa "väliaikainen" | **uusi** page_rules "every data-pending-photo is listed as temporary in the report" (--report) |
| 3 | ohituslinkki laskettiin toiseksi täytetyksi painikkeeksi | läpinäkyvä kunnes fokus | olemassa (kaatui ennen korjausta) |
| 4 | jättiluku ylitti mobiilin leveyden (layout 435 px) | jättiluku ≤ 27vw mobiilissa | olemassa |
| 5 | mobiilin lennon kaari 7,7 % | arc .38 | olemassa (brand-flight.test) |
| 6 | hash-navigointi kesken lennon ei lopettanut introa | sivu liittää hashchange → finish() | olemassa (brand-flight.test); moduulin oma puute |
| 7 | listaosiot, UKK, päätös ja alatunniste 62–92 % tyhjiä | suunnittele peittoon heti: iso otsikko + ankkuroitu grafiikka/kuva | olemassa (page_rules, kaatui monta kertaa). **Varoitus:** tarkistus mittaa laatikoita, ei merkitystä: se hyväksyy myös koristegrafiikan. Käytin tähteä/K:ta/esimerkkisivujen omia aihegrafiikoita ankkureina; se on rehellisesti peittosäännön täyttämistä, ei sisällön parantamista |
| 8 | heron lead ja painike ilmestyivät ennen otsikkoa | otsikko → lead → painike samalla maskilla | ei konetarkistusta (ajoituksen järjestys; kirjattu oppilokiin ja animaatio-oppaan lakiin 7) |
| 9 | mobiilin koristegrafiikan marginaali ja `.edit`-paneelin alapadding ylittivät tyhjän välin rajan (118–168 px) | koristeilla ei omaa marginaalia; osioiden väli yksi arvo | olemassa |
Kaikki rivit ovat `docs/BUILDER_LEARNINGS.md`:n lopussa. Uudet tarkistukset on lisätty `engine/scroll/test/page_rules.test.mjs`:iin (vain lisäyksiä).

## 7. Ei tehty / puuttuu / tarvittava hyväksyntä
- **Ei tehty:** ennen/jälkeen-vertailu (ei oikeaa "ennen"-sivua; ei keksitä); riippumaton visuaaliarvio; oikeat valokuvat (Canvan kiintiö); fyysinen puhelinmittaus; live-selaintarkistus; kokonaisarvosana x/10.
- **HOLD:** `demo_origin_gate.py`, `release_safety.py` ja riippumaton arvio puuttuvat tälle versiolle: ei asiakkaalle näytettävää linkkiä. Ei julkaistu, ei git-operaatioita, ei maksullisia kutsuja, ei asennuksia, ei viestejä.
- **Omistajalta:** (1) Canva-kuvat `KUVALISTA.md`:n mukaan, vaihto `image-plan.md`:n ohjeella; (2) päätös lomakepalvelusta (nyt mailto); (3) lupa julkaisuun vasta riippumattoman arvion jälkeen.
- Sivu on `noindex`. Kaurivon K-merkki on oma tavaramerkki (v10:n favicon-polku); muita logoja ei ole.

## 8. Suositus
Odota oikeat kuvat ennen arviota: nykyiset paikanpitäjät rajoittavat vaikutelmaa eniten (etusivun tunnuskuva on kohtuullinen Blender-renderöinti, esimerkkisivujen kuvat ovat piirroksia). Kun kuvat on vaihdettu ja julisteet kuvattu uudelleen, aja kaikki portit ja anna riippumattoman arvioijan katsoa 390/1440-kuvat ja liikesarjat. Harkitse peitto-säännön tarkennusta (ankkuroiva kuva tai teksti, ei pelkkä koristegrafiikka) omistajan päätöksellä.

## 9. Korjauskierros 5.12. (omistajan 1200 px -havainnot)
Päivitetty `site/engine/brand-flight.js` repon moduulista (itsestartti 1 s + varmistin; sivun koodi ei ohita `autoStartMs`-oletusta). Portit uudelleen: page_rules pääsivut `--widths 821,1024,1200 --report` ALL PASS (1016), esimerkkisivut `--widths 821,1024,1200` ALL PASS (504), brand-flight.test all checks passed, topic_words PASS, laatuportti pass. Fresh kuvat 390/1200/1440: `shots/*.png`, katsottu etusivu, esimerkkikortit, yhteys.
1. **Intro:** hero ei jää piiloon (sivun 3,5 s varmistin + moduulin guard), K ei jää ruudulle; hiiri, kosketus (mobiili) ja näppäimet (nuolet, välilyönti, PageDown) testattu brand-flight.test:llä; valikko/linkki ja hashchange lopettavat intron.
2. **Leikkautuva muste:** `.ln`-maskilaatikoille sivusuuntainen reunus (`padding-inline:.1em`, vastakkainen marginaali), jättiluvun kirjainväli -.035em; "990 €" ja "Päätä sitten." mahtuvat 390–1440 (uusi muste-tarkistus läpi).
3. **Esimerkkikortit:** kuvateksti on kortin alla (ei posterin päällä). `data-text-free` valokuvissa ja lavakuvassa (ei postereissa).
4. **Tyhjä tila ilman koristeita:** koristegrafiikat (tähti, K, esimerkkisivujen aihegrafiikat) poistettu täytteenä; osiot tiivistettiin ja täytettiin sisällöllä: palvelut 2×2, UKK kaksi saraketta ja kaikki vastaukset auki, vaiheet 2×2, hintaportaat/ehdot lauseeksi, päätösosiot ja alatunniste tiiviiksi isoksi tekstiksi, yhteyslomake leveäksi kaksisarakkeiseksi. Esimerkkisivujen päätösosiot yhdistettiin edeltäviin osioihin; Sirun tuoli-kuva siirrettiin palvelut-osioon (tehtävä: kuva listan vieressä); Ahvenen mobiiliheron viivapiirros piilotettu ≤ 600 px (teksti ensin).
Poistuneet: etusivun tähti/K-koristeet, hinnat-sivun ja UKK:n koristeet; alatunnisteen K-merkki.

## 10. 390 px -tulokset
Portit 390-rivit kaikki PASS: ei vaakavieritystä (0 px), leipäteksti ≥ 16 px, ei alle 14 px tekstiä, osiot ≤ 60 % tyhjää (koristeet eivät lasketa), ei leikkautunutta tekstiä (muste), suurin tyhjä väli ≤ 110 px, ei konsolivirheitä, reduced-motion h1 näkyy. Havaittu ja korjattu 390:ssä: jättiluku ylitti leveyden (435 px), kaari 7,7 % (nyt yli 8 %), yhteysotsikon pakotetut rivit rivittyivät rumasti (fontti 9,1vw), sivupalkin valikko kattaa intron (klikkaus lopettaa intron), mobiilin tunnuskuva rajattu oikealle (`object-position`).

## 11. Yhteyssivu
Rakenne (H20): koko ensimmäinen näkymä on lupaus ("Kerro yrityksestäsi. Teemme siitä demon, ja päätät vasta kun olet nähnyt sen.") + sähköposti heti riviltä; `#lomake`: otsikko + kaksi lyhyttä tekstiä, alla viisi kenttää (nimi/sähköposti, yritys/verkkosivu pareina, palvelut koko leveydeltä), suostumus, painike "Lähetä demopyyntö" (mailto, ei ulkoista palvelua) ja selitys; `#ukk` neljä kysymystä + FAQPage JSON-LD. Havainnot: 390 kentät yhdessä sarakkeessa, otsikko 4 siistiä riviä; 1200 ja 1440 lomake kaksisarakkeinen, ei tyhjää aukkoa; kentät ≥ 18 px; ei kuvaa (kuva ei auttaisi). Lomake ei lähetä mitään ennen käyttäjän omaa sähköpostin lähetystä.

## 12. Rakentajan puutteet (1200 px -kierros, säännöt ja tarkistukset jo lisätty)
| # | puute | sääntö / tarkistus |
|---|---|---|
| 1 | intro ei käynnistynyt itsestään, hero saattoi jäädä piiloon | moduuli: itsestartti 1 s + varmistin; brand-flight.test |
| 2 | jättiluku/loppuotsikko leikkautui (muste yli laatikon) | page_rules: "rendered text not cut by a clipping box or the viewport" |
| 3 | kuvateksti osui posterin omaan tekstiin | page_rules: "text sits on a picture only if declared text-free" |
| 4 | osiot täytettiin koristeilla | page_rules: tyhjä ala ei laske koristeita (aria-hidden, alt="", data-decor) |
**Huomio koordinaattorille:** uusi muste-tarkistus käyttää jaettua canvas-kontekstia (`window.__inkCtx`) ja asettaa `letterSpacing = cs.letterSpacing`. Arvo "normal" on canvasille virheellinen ja jättää edellisen (esim. -0,06em) voimaan, joten pienen tekstin ink-mittaus siirtyy vasemmalle (Sirun "Varaa aika": left -1,5 px) ja antaa väärän hälytyksen jokaisen tiukkamerkkisen otsikon jälkeen. Kiersin sivulla (`letter-spacing:.001px` demojen teksteissä); tarkistus kannattaa korjata (`'normal'` → `'0px'`). En muuttanut testiä.

## 13. Valokuvat vaihdettu (6.12.2026)
**Lähde:** Nano Banana (Googlen Gemini), omistaja generoi, kaupallinen käyttö Googlen ehtojen ja Generative AI Prohibited Use Policy -käytännön mukaan. **Täysi ehtojen tarkistus tekemättä.** Ehtoja ei ole varmistettu; omistajan tiedot perustuvat hakutuloksiin (Google ei väitä omistavansa tuotettua sisältöä; SynthID ja C2PA säilyvät Geminin kuvissa). Canvan ehdot eivät koske näitä kuvia.
**C2PA:** ei C2PA-tietoa toimitetussa tiedostossa (kuvat saapuivat keskustelun kautta; tarkistettu: ei c2pa/jumb-lohkoa). Mitään ei ole lisätty eikä poistettu. Jos omistaja toimittaa myöhemmin alkuperäiset Geminin lataukset, ne vaihdetaan muuttamattomina. SynthID-vesileimaa ei voi todentaa tiedostosta.
Kuvat käytetty muuttamattomina (sha256 ennen = jälkeen), merkitty `data-ai` ja "Havainnekuva, kuvitteellinen yritys". Ei skaalattu eikä pakattu.

| tiedosto | koko | sha256 (16) | käyttö | tarkistus |
|---|---|---|---|---|
| ahven-kylpyhuone.png | 1376×768 | 47f9ec94b73816a9 | palvelut #alku, demot/ahven | WC, allas, laatat, suihku ✓, suorat linjat ✓, ei peiliä ✓; **huomio: WC-istuimen reunassa pieni merkkiteksti (mahdollinen haamulogo)** |
| ahven-laatat.png | 1024×1024 | 36721c9365dba67d | demot/ahven | ✓ |
| kuura-kattaus.png | 1024×1024 | b1e72e234c5f5704 | demot/kuura | ✓ |
| kuura-sali.png | 1376×768 | b8ff45d2062915a6 | palvelut #alku, demot/kuura | ✓ (kynttilöiden heijastus ikkunassa uskottava) |
| siru-tila.png | 1376×768 | 0332df14c5286e64 | palvelut #alku, demot/siru | **huomiot: vasemmassa reunassa kapea mahdollinen peilipinta; kahdessa pumppupullossa pienet tarrat; tuolina nojatuoli eikä kampaamotuoli** |
| siru-tuoli.png | 928×1152 | b1398bdeba4ae9bc | demot/siru | ✓ |
Puuttuu: kaurivo-lava (etusivun hero) → väliaikainen kuva jää (`data-pending-photo`). Kuvat ovat pyydettyä (≥ 1600 px) pienempiä; 1440 px -leveydellä täysleveä Kuura-hero skaalautuu hieman ylös.
Julisteet (poster-*.jpg) kuvattu uudelleen uusilla kuvilla (tools/posters.cjs) ja merkitty `data-ai` + "havainnekuva".

### 13b. Täysikokoinen tarkistus ja tarkkuus (6.12.2026)
- ahven-kylpyhuone: WC-istuimen kyljessä pieni lukukelvoton **logomainen merkintä (haamulogo)** → selvä sääntörikkomus (ei logoja/haamutekstiä) → **pyydetty omistajalta korjattu kuva** (sama kehote + "plain toilet without any marks or logos"). Väliaikaisesti käytössä.
- siru-tila: vasemman reunan seinälevyn alakulmassa heijastuu kasvin lehti → pinta on **peili**; heijastus vähäinen ja uskottava, mutta sääntö "ei peilejä" → lievä; korjattu kuva suositeltava (kehotteeseen "no mirror, plain wooden wall on the left").
- kuura-sali: valopisteet lumessa ikkunan takana = sisäkynttilöiden ja kattovalojen heijastus ikkunalasissa → fysikaalisesti uskottava, ei virhe.
- Tarkkuus: kuura-sali täysleveänä herona 1440 px:llä: 1× näytöllä skaala 1,05 (1376→1440), ei häiritse; **2× (Retina) näytöllä ~2,2× ylösskaalaus, puiden ja oksien yksityiskohdat selvästi pehmeitä**. Ehdotus: generoi kuura-sali 2K-kokoisena (≥ 2560 px leveä, 16:9). Kuvia ei skaalattu eikä pakattu.
- Rakentajan puute (6.12.): Sirun hintalistan rivipäällekkäisyys 390/1440 löytyi vasta kuvasta → uusi yleinen sääntö + tarkistus "no two text lines overlap" (BUILDER_LEARNINGS 6.12.), korjattu flex-wrap-rivillä, portit uudelleen.

### 13c. Kuvien paino (6.12.2026, omistajan sääntö)
Alkuperäiset muuttamattomina kansiossa `originals/` (repossa `preview/kaurivo-uusi-alkuperaiset/`, ei tarjoilla sivulla) + MANIFEST.md (tiiviste, koko, C2PA-tila). Sivulla kevennetty webp natiivikoossa: 32–98 kt/kuva (oli 1,4–1,8 Mt PNG). Sivukansio 9,6 Mt → 1,1 Mt. Sivuversioon alkuperätiedot eivät siirry; ne säilyvät alkuperäisessä.
Avoimet: kaurivo-lava ei toimitettu → väliaikainen Blender-hero (avoin). Korjatut siru-tila, ahven-kylpyhuone ja C2PA-kuura-sali ilmoitettu toimitetuiksi 6.12., mutta tiedostoja ei tullut sessioon → odotetaan.

### 13d. Korjatut kuvat (6.12.2026, kaurivo-korjatut-kuvat.zip, SHA-256 tarkistettu TIIVISTEET.txt:tä vastaan: kaikki täsmäävät)
| kuva | lähde | C2PA | sha256 |
|---|---|---|---|
| kuura-sali.jpg | Gemini-alkuperäinen (Nano Banana), omistaja | **mukana** (Google C2PA Media Services; c2pa/jumb-lohko löytyy) | 7f766e97d5161713d07740ed2bcc02d3… |
| siru-tila.png | Nano Banana, omistaja, korjattu (peilimäinen paneeli poistettu) – alkuperämerkintä ei mukana | ei (tuli chatin kautta) | d124a6e11ff838c6c4cc6465817d91d8… |
| ahven-kylpyhuone.png | Nano Banana, omistaja, korjattu (WC:n logo poistettu) – alkuperämerkintä ei mukana | ei (tuli chatin kautta) | 62ca663a2269d8b3bc2a1284207164b8… |
Tarkistettu katsomalla: WC:n logo poistunut, peilipaneeli poistunut (vasemmalla nyt ikkunan karmi), kuura-sali ok.
**Poikkeus minimikokoon:** kuura-sali 1376×768 (alle 1600 px), koska 2K-generointi ei onnistunut (token-raja AI Studiossa); omistaja hyväksyi 6.12. **Avoin huomio:** täysleveänä herona 1440 px:llä 1×-näytöllä skaala ~1,05 (ei häiritse); 2×-näytöllä ~2,1× ylösskaalaus, puiden yksityiskohdat pehmeitä (näkyy).
Päätös (omistaja 6.12.): alkuperäiset repon omaan kansioon sellaisinaan (preview/kaurivo-uusi-alkuperaiset/), sivulle kevyt webp painorajan mukaan (50–78 kt); C2PA säilyy vain alkuperäisessä, sivun tekoälymerkintä (Havainnekuva, kuvitteellinen yritys, data-ai) kertoo yleisölle. Vanhat versiot (kuura-sali.png, siru-tila.png, ahven-kylpyhuone.png) korvattu; ne säilyvät git-historiassa.
Avoin: kaurivo-lava ei toimitettu → väliaikainen Blender-hero (data-pending-photo).

## 14. Arvion korjaukset (riippumaton arvio 7,0/10; kierrokset 1 ja 2, 7.12.)
Huom: osiot 2 (rakennetaulukko) ja 9–12 kuvaavat aiempaa versiota; voimassa ovat tämä osio ja sivujen id:t: etusivu tunnus/lupaus/palvelut/esimerkit/hinta/ukk/loppu; palvelut alku/uudet-sivut/liike/muokattavat/loppu; prosessi alku/tarjous; hinnat alku/portaat/ehdot/loppu; yhteys alku/ukk. Sivut ovat nyt käsin muokattavia tiedostoja: vanhat generaattorit (`tools/_old/build_pages.py`) ylikirjoittivat pääagentin muutokset, joten niitä ei käytetä (puute kirjattu BUILDER_LEARNINGS.md:hen). Esimerkkisivut `site/demot/*.html` muokataan nyt käsin; generaattori `tools/_old/build_demos.py` on poistettu käytöstä 15.12.2026, koska se palauttaisi poistetut iskulauseet.
**Kierros 1**
- a) Näkyvä "Havainnekuva, kuvitteellinen yritys" jokaisen data-ai-kuvan figcaptionissa (palvelut-hero, esimerkkijulisteet etusivulla: kortin alla, demot: kuvan ryhmässä, ≥ 16 px). Tarkistettu page_rules-kohdalla "visible havainnekuva label".
- b) `tools/posters.cjs` kirjoittaa julisteen `data-contains`-listan demosivun img-tiedostonimistä ja lisää sen sivuille automaattisesti (ei käsin). Toisto korjattu: palvelut-hero käyttää vain julisteita (kuura-sali/siru-tila eivät ole enää erikseen), page_rules "no picture shown twice" läpi.
- c) "Kiinteä tarjous tulee vasta, kun olet nähnyt demon" kerran per sivu (hinnat: ehdot-osiossa; prosessi: päätösosiossa).
- d) Suomi: "Täytät lomakkeen, siihen menee pari minuuttia" → "Lomakkeen täyttämiseen menee pari minuuttia"; "Sisältää tarpeen mukaan laajemman sivuston sisällön" → "Laajuudesta ja hinnasta sovimme yhdessä tarpeesi mukaan"; "Valmiista pohjasta emme aloita" → "Emme käytä valmista pohjaa"; palvelutekstit, UKK-vastaukset ja vinkkirivi luettu läpi. Uudet löydöt `docs/fi-kielenhuolto.json`:iin (5 kuviota).
**Kierros 2**
- e) Esimerkkisivut täysimittaiset: Kuura 4 osiota + alatunniste (koti, ruoka, tila, varaus), Siru 4 + alatunniste, Ahven 4 + alatunniste; oma alatunniste/lopetus. CTA-painikkeet eivät vie selitykseen: selitys on yläpalkissa, painike näyttää ilmoituksen "Esimerkkipainike: tässä esimerkkisivulla se ei lähetä mitään" (`data-demo-cta`); Ahvenen CTA on linkki lomakkeeseen (`href="#tarjous"`), lomakkeen painike on esimerkkipainike. Ei keksittyjä faktoja (ei osoitteita, vuosia, määriä; Sirun esimerkkihintamerkinnät säilytetty).
- f) Erilaistaminen: prosessi on oikea vierityskohtaus (H6, yksi kiinnitetty kohtaus, 3,2 ruutua): neljä vaihetta aikajanalla, kultainen viiva täyttyy vierittäessä, vaiheet syttyvät, kuvakkeet osa kohtausta (`.stn`-piilotus poistettu); UKK vain etusivulla ja yhteys-sivulla (pois palvelut, prosessi); yhteys: otsikko ja lomake samassa ensimmäisessä näkymässä (1200/1440; mobiilissa otsikko, lead ja lomakkeen alku); hinnat: kobolttinen jättihero + paperiportaat + musta ehtoosio; prosessi: musta aikajanakohtaus; yhteys: vaalea teksti + lomake: kolme eri sommittelua. Ennallaan: värit, fontit, 990 €, "Hinta sovitaan yksilöllisesti", pohjapiirroskohtaus, muokattava hinnasto, mobiilivalikko, fokusrengas, UKK:n referenssivastaus.
**Portit (viimeisin versio):** page_rules pääsivut `--widths 821,1024,1200 --report`: ALL PASS (1100); demot `--widths 1200`: ALL PASS (370); brand-flight.test: all checks passed (yksi ajo epäonnistui rajalla "huippunopeus t=0,41 mobiilissa": ajoitusvaihtelu moduulissa, ei sivun koodia, kaksi uusintaa läpi; intro ei muutettu); topic_words PASS; laatuportti pass; kuvapaino 687 kt koko kuvasetti, julisteet 100–132 kt (≤ 300 kt/kuva). Tuoreet kuvat: `shots/{index,palvelut,prosessi,hinnat,yhteys}-{390,1200,1440}.png`, `shots/demo-*-{390,1200}.png` (katsottu).
**Ei tarkistettu / rajoitteet:** 768 px (prosessin kohtaus 62 % tyhjää; vaadittu 821/1024/1200 menee läpi); demojen 821/1024 vain tyhjyysmittarilla; Ahvenen viivapiirros piilotettu ≤ 600 px:ssä; riippumaton uusi arvio puuttuu; hinnat-herossa ei konetarkistusta isolle tekstille kontrastista (vaalea tausta + valkoinen teksti jäi hetkeksi huomaamatta ja löytyi kuvasta).
