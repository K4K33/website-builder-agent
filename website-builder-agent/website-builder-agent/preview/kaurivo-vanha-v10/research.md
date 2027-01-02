# Kaurivo V10 · tutkimus (research.md)

Päivämäärä 5.12.2026. Yritys: **Kaurivo** (suomalainen itsenäinen verkkosivustudio), tämä on studion oma sivusto. Rakennetaan rakentajan omalla pipelinellä (tutkimus → 3 konseptia → herotyyppi/tekstimalli päätöspuulla → rakennus → portit). Ei julkaisua.

## 1. Lähde ja käyttötapa
- **Faktalähde (vain väitteet):** `website-builder-agent/website-builder-agent/preview/kaurivo-v9/index.html` (paikallinen tiedosto, ei verkkohakua). Käytetty vain tekstifaktojen (palvelut, työprosessi, hinnat, UKK, yhteystieto) poimintaan. Rakennetta, ulkoasua, kuvia (`img/`, `demot/`), koodia ja moduulikoodia (rl.js, rt/) **ei** käytetty.
- Omistajan ohje: `CODE_V10_OHJE_KOKO.md` (kohdat 1–8) on ensisijainen.
- Aineisto riittää totuudenmukaiseen sivustoon: päätarjooma, 4 palvelua, 4 työvaihetta, 3 hintaporrasta ja ehdot, 5 UKK-ryhmää, yhteysosoite. HOLD-kohdat kohdassa 4.

## 2. Päätarjooma yrityksen omin sanoin
- "Näe uudet sivusi ennen kuin päätät. Teemme demon yrityksesi omista palveluista ja kuvista. Ilmaiseksi, ilman sitoumusta." (v9 index.html, hero)
- "Jokainen yritys tekee jotain, mikä kannattaa näyttää. Me teemme sivut, jotka näyttävät sen." / "Sivusi rakentuvat yrityksesi palveluista, väreistä ja kuvista, ei valmiista pohjasta." (v9 index.html, manifesti)

## 3. Väiteluettelo (väite → lähde → tarkka lainaus → käytetty)
| # | Väite | Lähde (v9 index.html, kohta) | Lainaus | Käytetty sivulla |
|---|---|---|---|---|
| 1 | Yhteystieto | alatunniste, lomake | "hello@kaurivo.com" | kaikki, yhteys |
| 2 | Demo on ilmainen ja sitoumukseton | hero, prosessi | "Ilmaiseksi, ilman sitoumusta." / "Ilmainen, ei sitoumusta." | etusivu, prosessi, yhteys |
| 3 | Palvelu 1 | palvelut | "Uudet yrityssivut: Rakenne ja ilme palveluidesi ympärille." | etusivu, palvelut |
| 4 | Palvelu 2 | palvelut, ennen/jälkeen | "Vanhan sivun uudistus" / "Tunnistettava ilme säilyy, rakenne ja mobiili uudistuvat." | etusivu, palvelut |
| 5 | Palvelu 3 | palvelut | "Liike, joka näyttää työn: Työvaiheet rakentuvat selatessa." / "Mitoitamme liikkeen tarpeen mukaan." | etusivu, palvelut |
| 6 | Palvelu 4 | palvelut | "Sivut, joita voit muokata" / "Hinnat, tekstit ja kuvat päivität itse sovitulla sisällönhallinnalla. Sisällönhallinta kuuluu laajempaan sivustoon." | etusivu, palvelut |
| 7 | Työvaiheet | prosessi | "Kartoitus, demo, toteutus ja julkaisu. Tarjous tulee vasta, kun olet nähnyt demon." | prosessi |
| 8 | Kartoitus | prosessi | "Käymme läpi nykyisen sivusi ja sen, mitä asiakkaasi etsivät." | prosessi |
| 9 | Demo | prosessi | "Rakennamme etusivusta demon. Ilmainen, ei sitoumusta." | prosessi |
| 10 | Toteutus | prosessi | "Miellyttääkö demo, saat kirjallisen tarjouksen. Jos ei, et tee mitään." | prosessi |
| 11 | Julkaisu | prosessi | "Omat kuvasi korvaavat havainnekuvat, ja julkaisemme sivuston." | prosessi |
| 12 | Hinta 1 | hinnat | "990 € alkaen" Yrityssivu: "Etusivu, palvelut ja yhteystiedot yhdellä tai muutamalla sivulla." | etusivu, hinnat |
| 13 | Hinta 2 | hinnat | "1 900–3 500 €" Laajempi sivusto: "4–8 sivua, työnäytteet ja sisällönhallinta, jolla päivität tekstit ja kuvat itse." | hinnat |
| 14 | Hinta 3 | hinnat + omistajan ohje 7 | "Räätälöity toteutus: Ajanvaraus, verkkokauppa, integraatiot tai laajempi animaatio." Hinta: **"Hinta sovitaan yksilöllisesti"** (omistajan päätös) | hinnat |
| 15 | Hintaehdot | hinnat | "Hinnat ilman arvonlisäveroa. Verkkotunnus noin 10–30 €/vuosi ja palvelintila noin 5–20 €/kk ovat omissa nimissäsi. Kiinteä tarjous tulee vasta, kun olet nähnyt demon." | etusivu, hinnat |
| 16 | Esimerkkiyritykset kuvitteellisia | UKK | "Kuura, Siru ja Ahven ovat kuvitteellisia yrityksiä." | etusivu, palvelut (kuvamerkinnät) |
| 17 | Ei asiakasreferenssejä | UKK | "Esittelemme omat konseptimme rehellisesti emmekä väitä asiakkaita tai tuloksia, joita emme voi todentaa." | etusivun UKK |
| 18 | UKK-vastaukset (5 ryhmää: etusivu, palvelut, prosessi, hinnat, demo) | UKK-osiot | lainattu sellaisenaan sivuille | kaikki sivut (aihe on sivulla) |
| 19 | Lomakkeen kentät | pyydä demo | "Nimi, Sähköposti, Yritys, Nykyinen verkkosivu (jos on), Kolme tärkeintä palveluasi, Ymmärrän, että tietoja käytetään vain pyyntööni vastaamiseen." | yhteys |
| 20 | Kuvaus: studio | UKK | "Kaurivo on suomalainen itsenäinen verkkosivustudio." | etusivun UKK, alatunniste |

UKK on lähteessä, joten UKK-osiot ovat sallittuja; ne ovat vain sivuilla, joilla aihe on (UKK-teksti + FAQPage JSON-LD samoilla kysymyksillä). Yksi mukautettu vastaus: lomakkeen tietojenkäsittely, ks. HOLD 2.

## 4. HOLD / aukot (ei täytettä)
1. Asiakkaita, referenssejä, arvosteluja, lukuja ja logoja ei ole; sivulla ei esitetä yhtään. Esimerkkiyritykset (Kuura, Siru, Ahven) ovat lähteen mukaan kuvitteellisia ja merkitty kuvitteellisiksi kaikissa kuvissa.
2. **Lomakkeen lähetys:** lähteen mukaan lomake käyttää ulkoista palvelua, jota ei ole määritelty. V10 ei keksi palvelua: painike avaa sähköpostiohjelman valmiiksi täytetyllä viestillä (mailto). Tuotantovalinta (lomakepalvelu) vaatii omistajan päätöksen.
3. Ei Y-tunnusta, osoitetta eikä puhelinta lähteessä: ei näytetä.
4. Ei julkaisu-, demo_origin_gate- eikä release_safety-näyttöä: tila **HOLD** (ks. report.md).
5. Logo: K-merkki on Kaurivon oma (v9:n SVG-polku, sama merkki; ei keksitty monogrammi).

## 5. Kuvat (V10: kaikki rakentajan tuottamia)
Lähdekuvia ei käytetty: Kaurivon omaa valokuva-aineistoa ei ole, v9:n kuvat (Unsplash/Pixabay-esimerkit) on rajattu pois omistajan ohjeella. Kuvat: Blender-renderöinnit (Cycles), Playwright-renderöidyt mock-sivut ja SVG. Hylätty: kuvapankki, v9 `img/`, `demot/`. Luettelo ja käyttöoikeus (oma) report.md:ssä.

## 6. Squarespace-opit (olemassa oleva tutkimus 5.12., `docs/animation-references/squarespace-2026-12-05/README.md`)
Alta Loma, Oranssi, Crosby, Jay Montclaire, Kusa (Playwright, 1440 ja iPhone 13) → sovellettu: yksi tehtävä per osio; teksti ankkuroituu kuvaan tai on iso lause; väli kehystää yhtä asiaa; osioiden raja = taustavärin vaihto (ink → paperi → koboltti, ei viivoja); yksi näyttökirjasin + yksi leipäteksti; kuva kantaa osion; ei liikettä lukiessa; 12–13 px leipätekstiä ei oteta. Tutkimusta ei toistettu (ei uusia kutsuja).

## 7. Animaatiohavainnot (v9, mitattu 5.12., ANIMATION_GUIDE_BUILDER.md)
Tahmea intro (nopeus 0,1–1 px/ruutu alussa), suora polku, 3,6 s kesto, monta liikettä yhtä aikaa, 16 s silmukat ja tekstiparallaksi, ristihäivytys demoissa. V10:ssä: moduuli `brand-flight` (uudistettu: ease-out, 1,8/1,4 s), hero paljastuu vasta laskeutuessa, ei silmukoita, ei tekstiparallaksia.
