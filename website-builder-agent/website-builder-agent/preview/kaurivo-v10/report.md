# Kaurivo V10 – rakennusraportti (5.12.2026)

Tila: **HOLD** (rakennus ja rakentajan portit läpi; ei julkaistu, ei commitoitu, ei viestejä, ei maksullisia kutsuja). Ei tehty: demo_origin_gate.py, release_safety.py, live-selain, fyysinen puhelin. Riippumaton arvio: pääagentti.
Kirjoittaja: rakentaja-agentti; pääagentti tallensi tiedoston agentin palauttamasta raportista (agentin Write estettiin).

## 1. Pipeline
1. Luettu: omistajan ohje, SKILL, CLAUDE.md, AGENTS.md, master-prompt, BUILDER_LEARNINGS, animaatio-opas, hero- ja text-motion-kirjastot, Squarespace-opit, decision-tree, rubric, brand-flight + testit.
2. Tutkimus: research.md – 20 väitettä lainauksineen v9:stä (vain faktalähde) + HOLD-kohdat (lomakkeen toimitustapa, ei asiakkaita, ei logoja, ei osoitetta). Squarespace-opit 5.12. tutkimuksesta.
3. Konseptit: A Näyttämö (kobolttipallo ja tähti tummalla lavalla, H5), B Kenttä (pelkkä jättityyppi, H12), C Mosaiikki (jättiotsikko + demokuvat, H11). **Valittu A**: pallo/tähti on Kaurivon oma esine ja sama tähti lentää introssa yläpalkkiin; toimii mobiilissa ilman asiakaskuvia. B hylätty (ei näytä tarjottua asiaa), C hylätty etusivulle (kuvaruudukko = korttirytmin riski) → C Palvelut-sivun herona.
4. Erilliset .html-sivut: oma title, description, FAQPage JSON-LD per sivu; syvälinkit toimivat; hero-erilaisuus testataan tiedostojen välillä. Intro etusivulla kerran per istunto (sessionStorage).
5. Rakennus: tools/build.cjs, site.css, site.js; kuvat Blender + Playwright.

## 2. Sivu / osio / herotyyppi / tekstimalli
Päätöspuun polku: tavoite = näytä työ + luottamus ja selkeys → toimiala = luova studio → aineisto = omat renderöinnit + tunnusesine → sävy = premium minimal / tekninen. Kaikki valitut herot "käytä"-tyyppejä; vierekkäisillä osioilla eri tekstimalli.

| sivu | osion id | hero | tekstimalli | perustelu |
|---|---|---|---|---|
| etusivu | alku | H5 | teksti kuvan päällä | tunnusesine osuu tavoitteeseen, aineistoon ja sävyyn; H13 liian rohkea, H12 varattu Hinnoille |
| etusivu | esimerkit | – | T2 | demokuvat liukuvat sticky-lauseen päälle natiivilla vierityksellä |
| etusivu | tehtavat | – | T7 | 4 palvelua, rivit rakentuvat porrastettuna |
| etusivu | hinta | – | T5 | vahva luku + yksi aksenttiväri |
| etusivu | usein | – | kaksi saraketta | UKK + kuva |
| etusivu | kutsu | – | iso lause | "Näe ensin. Päätä sitten." |
| palvelut | alku | H11 | jättiotsikko + lyhyt rivi | epäsymmetrinen mosaiikki kolmesta omasta renderöinnistä |
| palvelut | uudet | – | T6 | kuva laajenee vierityksestä, lause päällä |
| palvelut | uudistus | – | kaksi saraketta | ennen/jälkeen, havainnekuva merkitty |
| palvelut | liike | – | jättiotsikko + lyhyt rivi | kuvasarja: laatoitus rakentuu vierittäessä |
| palvelut | muokattavat | – | teksti kuvan päällä | muokattava hinnasto demokuvan päällä |
| palvelut | usein, kutsu | – | kaksi saraketta / iso lause | – |
| prosessi | alku | H6 | jättiotsikko + lyhyt rivi | rautalanka piirtyy vierityksestä, yksi sticky-kohtaus |
| prosessi | vaiheet | – | T7 | 4 vaihetta, jokaisella oma SVG-piirros |
| prosessi | usein, kutsu | – | kaksi saraketta / iso lause | – |
| hinnat | alku | H12 | jättiotsikko + lyhyt rivi | hinta on aihe |
| hinnat | laajempi | – | T7 | sisältö riveinä |
| hinnat | raataloity | – | kaksi saraketta | "Hinta sovitaan yksilöllisesti" |
| hinnat | ehdot | – | iso lause | alv, verkkotunnus ja palvelintila yhtenä lauseena |
| hinnat | usein, kutsu | – | kaksi saraketta / iso lause | – |
| yhteys | alku | H20 | iso lause | tekstivetoinen toteamus, tähti kuvana |
| yhteys | lomake | – | T7 | kentät paljastuvat riveittäin |
| yhteys | usein | – | kaksi saraketta | – |
| kaikki | alatunniste | – | kaksi saraketta (yhteys: iso lause) | malli eri kuin edeltävällä osiolla |

Herot: H5, H11, H6, H12, H20 – kaikki eri.

## 3. Kuvat (kaikki rakentajan omia; ei v9:n kuvia, ei kuvapankkia)
| tiedosto | tekotapa |
|---|---|
| stage-wide.webp, stage-tall.webp | Blender 5.3 Python, Cycles CPU 80 näytettä + OIDN, tools/blender/stage.py |
| kuura.webp, siru.webp, ahven.webp | kuvitteellisten yritysten renderöinnit (kuura.py, siru.py, ahven.py) |
| seq-0..3.webp | sama laatoitettu seinä neljässä vaiheessa (ahven.py K=0/.34/.67/1) |
| demo-kuura, demo-siru, demo-ahven, old-siru (.webp) | omat mock-sivut (tools/mock/*.html) Playwrightilla 1280×800 ja 390×844 @2x, koottu shoot.cjs:llä |
| favicon.svg, inline-SVG | Kaurivon oma K-merkki (v9:n polku), tähti, prosessipiirrokset, H6-rautalanka |
Esimerkkiyritykset merkitty kuvitteellisiksi kuvissa ja alt-teksteissä. Kuvia yhteensä 316 kB. Käyttöoikeus: oma.

## 4. Animaatio
Yksi liikelaki per elementti (teksti maskin takaa transformilla; kuvat, lista ja lomake clip-pathilla; T5 scaleX; viivapiirros dashoffset). Ease-out cubic-bezier(.16,1,.3,1), paljastus 600 ms, porrastus 60 ms. Ei infinite-silmukoita, ei tekstiparallaksia, ei ristihäivytystä. Reduced-motion = lopputila.
Intro: site/engine/brand-flight.js (identtinen repon kanssa); hero paljastuu vasta laskeutuessa (kuva pyyhkäisee, sitten otsikko, rivi, painike); head-skripti asettaa fl-luokan; 8 s varmistin; hashchange lopettaa intron.
Mitattu: kesto 1,72 s / 1,33 s (työpöytä/mobiili), pysähdyksiä 0/0, hyppäyksiä 0/0, pitkiä ruutuja 0 / mediaani 1,2 % (4× CPU). Kuvasarjat katsottu: shots/anim/*-sheet.png.

## 5. Portit
| komento | tulos |
|---|---|
| page_rules … index.html palvelut.html prosessi.html hinnat.html yhteys.html --widths 821,1024 --report build/kaurivo-v10/report.md | ALL PASS (694 tarkistusta, 390/821/1024/1440) |
| brand-flight.test | all checks passed |
| topic_words.test | PASS |
| modules.test | SKIP (ei scroll-moottoria) |
| tools/own_checks.cjs | ALL PASS (26) |
| kaurivo_site_quality_gate.lint_site_directory | pass |
| tools/shots.cjs 390/1024/1440 | ei vaakavieritystä, rikkinäisiä kuvia, konsolivirheitä |

## 6. Itsearviointi – korjatut viat
`.in`-luokka kutisti mobiilin otsikon 17 px:ään; T6-otsikko musta tummalla kuvalla; H6-rautalanka peitti tekstin; "990 €" rivittyi ja "10–30 €" katkesi; FAQ- ja kuvattomat osiot > 60 % tyhjää; tähti törmäsi otsikkoon (hero-kuva renderöity uudelleen).

## 7. Tarvittava hyväksyntä
Lomakkeen toimitustapa (nyt mailto); julkaisu tälle versiolle; esimerkkihinnat 79/95/120 € kuvitteellisen yrityksen muokkausdemossa (merkitty esimerkkihinnoiksi).

## 8. Uudet sääntöehdotukset (rakentajalta)
1. IntersectionObserver ei näe clip-path-maskattua kohdetta → paljastus geometriasta; tarkistus: vierityksen jälkeen ei 100 %-maskattua tekstiä.
2. Tilaluokka ei saa törmätä asetteluluokkaan; tarkistus: ensimmäisen näkymän h1 ≥ 32 px (mobiili ≥ 28 px).
3. Kontrastitesti kaikille otsikoille.
4. transition-property ei yhdistä transform + clip-path + opacity (siirto page_rulesiin).
5. Iso luku ei rivity yksikön kohdalta.
6. UKK-osioon kuva (tekstirivit eivät täytä 60 %); header/footer luetaan osioiksi.
7. Kuvatekstikaistan raja < 16 osuu 16 px:n tekstiin pyöristyksen takia → raja < 15,5.
8. Skip-linkki laskettiin täytetyksi painikkeeksi → ohita .skip.
9. Visuaalisesti piilotettu teksti (.vh) laskettiin leikatuksi → ohita 1 px:n elementit.
10. brand-flight-mobiilikaari leikkautuu reunamarginaaliin → korjaa laskenta.
11. JS-piilotukselle aina aikakatkaisu.
12. hashchange → finish() (README).

## 9. Tunnetut puutteet
Etusivun hero-kuvan tähti työpöydällä yläpalkin alla; introssa tähden pitkä hidas loppu; renderöinnit proseduraalisia (ei valokuvataso); lomake mailto; ei fyysistä puhelintestiä, live-selainta.
