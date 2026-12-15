# Kierros 11: raportit (viisi kohtaa)

Haara `claude/upbeat-curie-mlma7h`. Mitään ei julkaistu, ei lähetetty viestejä eikä tehty maksullisia kutsuja.

## Ryhmä A – commit 559d4f45

**1. Mitä tehtiin**
- Ylälinja: uusi tarkistus D1 (`details.test.mjs`). Vierekkäiset samanlaiset elementit (vaiheet, kortit, sarakkeet) alkavat samalta ylälinjalta ±2 px. Tarkoituksellinen porrastus merkitään `data-stagger`. Yhteys-sivun "Kun viesti on lähtenyt" -rivin porrastus poistettiin. Palveluiden vuorotteleva polku (`ul.pr`) merkittiin porrastukseksi.
- UKK-viivat: tarkistus D2. Viimeisiltä riveiltä puuttuivat viivat yhden CSS-säännön takia (k.css). Sääntö korjattiin, ja portti vaatii jokaiselle riville saman viivaparin.
- Signature-hetki: tarkistus S1–S5 (`signature.test.mjs`).
  - Syy, miksi K-intro ei näkynyt: selain palautti vierityskohdan uudelleenlatauksessa, ja intro tulkitsi sen kävijän vieritykseksi. Moottori (`xp.js`) asettaa nyt `scrollRestoration = manual` ja vierittää alkuun, kun intro ajetaan.
  - Portti vaatii tasan yhden `data-signature`-hetken, joka soi kerran eikä toistu ylös vieritettäessä. Se näkyy 0,6–1 s myös, kun sivu ladataan uudelleen vieritettynä, ja reduced motionilla se ohitetaan.
- Kuvakortit: yleinen komponentti `data-card-fx="zoom"`. Kuva suurenee kehyksessään hiirellä, näppäimistöllä ja kosketusnapautuksella (hover:none). Tarkistus D4: yksi vuorovaikutus per kortti, ei asettelun tai sisällön muutosta, eikä hover-muutoksia muissa kuvalinkeissä.
- Säännöt lisättiin rakentajan ohjeeseen (SKILL.md), ja moottorin kopio synkronoitiin previewiin.

**2. Mitä havaittiin**
- Ensimmäinen täysi porttiajo kaatui etusivulla kahteen tarkistukseen:
  - 768 px: esimerkkirivi vei 82 % näytön korkeudesta, raja on 55 %.
  - 1366 px: yhdessä vierityskohdassa näkymästä oli 71 % tyhjää, raja on 70 %.
- Syy oli oma muutokseni: korttien kuvausteksti näkyi työpöydällä aina. Palautin asettelun, eli kuvaus näkyy vain kosketuslaitteilla ja ruudunlukijalle.
- Pyyntö "K räjähtää otsikossa" tulkittiin yläpalkin logoksi, koska portti vaatii laskeutumisen sinne.

**3. Mitä testattiin**
- `details.selftest` 8/8 läpi; signature-negatiivitestit (0 hetkeä, 2 hetkeä, intro ohittuu uudelleenlatauksessa) kaatuvat oikein; `experience.selftest` läpi.
- Vanha moottori kaatuu uuteen uudelleenlataustestiin, eli testi tunnistaa vian.
- Täydet portit kuudella leveydellä: GATES PASS vapautuksella (j-temporary, vanhenee 13.1.2027).

**4. Mitä jäi tekemättä**
- Kosketusnapautusta ei testattu oikealla laitteella, vain Playwrightin emuloinnilla.
- Korttien kuvaus ei näy työpöydällä hiirilaitteilla.
- Tyhjä tiedosto `/introchk.cjs` jäi kontin juureen; turvatarkistus esti poiston. Se ei ole repossa.

**5. Suositus**
- Päätä, näytetäänkö korttien kuvaus työpöydällä. Jos näytetään, tilaa pitää tehdä sommittelulla, ei porttia löysentämällä.
- Vahvista, tarkoittiko "otsikko" heron pääotsikkoa: se vaatii signature-portin muuttamista.

## Ryhmä B – commit 92a45b84

**1. Mitä tehtiin**
- Demokuvaportti `demo_shots.test.mjs`:
  - E1: yksi tasainen väri peittää enintään 50 % demokuvasta.
  - E2: jokainen kuvan teksti on sisältöä nimeävä otsake, yrityksen nimi, "esimerkkihinta"-merkitty hinta, "Havainnekuva …" -kuvateksti tai `research.md`:n riviin viittaava väite (`data-source="research:<id>"`). Tunnetut iskulauseet kaatuvat aina.
  - `img/shots/meta.json` kertoo jokaiselle kuvalle, mistä demon kohdasta se on otettu ("from").
- Todisteportti `proof.test.mjs` (P1–P3):
  - Lukuja näytetään vain mitattuina build-datasta, ja luvun on täsmättävä mitattuun arvoon.
  - Lähteettömät tyytyväisyys-, asiakas- ja tähtiväitteet, lainaukset, arvostelut ja logoseinät kaatuvat.
  - Portti kytkettiin porttiajoon.
- Fixturet ja `evidence.selftest.mjs`, mukana 10 negatiivista testiä.

**2. Mitä havaittiin**
- Demokuvaportti kaatoi silloiset demokuvat, yhteensä 17 FAILia:
  - iskulauseet "Ruoka vuodenajan mukaan.", "Suorat linjat." ja "yksi vaihe kerrallaan"
  - Sirun lähteetön palvelulista
  - kuvat, joissa tasaista pintaa oli 51–89 %.
- Kuvitteellisille yrityksille ei ole tutkimusdataa, joten portin mukainen korjaus oli poistaa tekstit tai merkitä ne määrittelyiksi.

**3. Mitä testattiin**
- `evidence.selftest` 13/13 läpi.
- Täydet portit: läpi vapautuksella, demokuvaporttia ei vielä tässä commitissa porttiajossa.

**4. Mitä jäi tekemättä**
- Demojen korjaus ja demokuvaportin kytkentä porttiajoon. Molemmat tehtiin myöhemmin omistajan päätöksellä commitissa 0b2a6ab3 ("Poista sloganit demoista").

**5. Suositus**
- Pidä demokuvaportti porttiajossa. Uudet demotekstit kirjataan ensin `research.md`:hen määrittelyriveiksi tai jätetään pois.

## Ryhmä C – selvitykset (ei toteutusta)

### C7: 3D-kylpyhuone lippulaivademoksi

**1. Mitä tehtiin**
- Kävin läpi repon 3D-reitit: `assets/sales_demo/build3d`, `docs/animation-examples/bathroom/realtime-3d` (Three.js) ja Blender Cycles -reitin (`blender_scene.py`, CC0-tekstuurit Poly Havenista).
- Koekuva Blenderillä aiemmasta kierroksesta: renderöinti 62,6 s.

**2. Mitä havaittiin**
- Three.js-mallit näyttävät tietokonegrafiikalta. Reaaliaikainen 3D on jo aiemmin arkistoitu, koska se ei läpäissyt aitoustestiä.
- Blender-reitti on lähes fotorealistinen. Heikoin kohta: CC0-kirjastoissa ei ole valmiita kalusteita (wc, allas, amme), joten ne on mallinnettu itse.
- Toimiva malli ilman maksullisia kutsuja: Blenderillä renderöity 24–48 kuvan sarja, jota vieritys kelaa, ja esikatselukuva ladataan ensin.
- Riski: koko sarja (3–5 MB) ylittää latausportin, joten loput kuvat ladataan vasta ensimmäisen näkymän jälkeen.

**3. Mitä testattiin**
- Ei mitään tällä kierroksella. Renderöintiaika on aiemman kierroksen mittaus, eikä Blenderiä ole asennettu tähän ympäristöön.

**4. Mitä jäi tekemättä**
- Toteutus. Blenderin asennus on kolmannen osapuolen asennus ja vaatii luvan.
- Työmääräarvio:
  - kohtauksen viimeistely 0,5–1 päivää
  - renderöinti 1–3 h
  - pakkaus ja moottoriin liittäminen portteineen 0,5–1 päivää.

**5. Suositus**
- Jos lippulaiva tehdään, valitse Blender-kuvasarja. Ensin tarvitaan lupa asennukseen ja päätös kalusteiden lähteestä (oma mallinnus tai lisensoitu malli).

### C8: Yhteyslomakkeen lähetys

**1. Mitä tehtiin**
- Vertailin lähetystapoja omasta tietämyksestäni (ulottuu vuoden 2026 puoliväliin). En hakenut verkosta, koska maksullisia kutsuja ei sallittu.

**2. Mitä havaittiin**

| Vaihtoehto | Ilmaisraja / hinta | Huomioita |
|---|---|---|
| Cloudflare Pages Function + Email Routing + Turnstile | noin 0 € | Viestit vain omaan, vahvistettuun osoitteeseen. Vaatii hostauksen Cloudflaressa. |
| Supabase Edge Function + Resend | Supabase noin 500 000 kutsua/kk ilmaiseksi (Pro 25 $/kk), Resend noin 3 000 viestiä/kk ilmaiseksi | Ilmainen projekti pysähtyy käyttämättömänä. API-avain pidetään palvelimella. EU-alue valittava. |
| Netlify Forms | noin 100 lähetystä/kk ilmaiseksi | Vain Netlify-hostauksella. |
| Formspree | noin 50 lähetystä/kk ilmaiseksi | Yhdysvaltalainen käsittelijä, GDPR huomioitava. |

- Kaikkien riskit: roskapostibotit (piilokenttä ja Turnstile tai vastaava), henkilötietojen käsittely (tietosuojaseloste ja käsittelijäsopimus) ja salaisuuksien hallinta.
- Nykyinen mailto ei maksa eikä käsittele tietoja, mutta kaikilla laitteilla ei ole sähköpostiohjelmaa.

**3. Mitä testattiin**
- Ei mitään. Hinnat ja ilmaisrajat ovat tarkistamatta, koska verkkohakua ei tehty.

**4. Mitä jäi tekemättä**
- Toteutus, deploy ja hintojen tarkistus.

**5. Suositus**
- Päätä ensin hostaus. Jos se on Cloudflare, Pages Function + Email Routing + Turnstile on halvin. Tarkista hinnat ennen päätöstä.
