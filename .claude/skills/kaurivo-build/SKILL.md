---
name: kaurivo-build
description: Rakenna yhdelle yritykselle Kaurivo-demo briefistä: tutkimus, 3 konseptia, koodi, Playwright-kuvakaappaukset (390/768/1440), kriittinen arvio ja korjauskierrokset kunnes laatuportti menee läpi. Käytä kun pyydetään rakentamaan tai korjaamaan asiakasdemo.
---

# kaurivo-build

Syöte: brief (yrityksen nimi, alkuperäinen URL **tai paikallinen tiedosto** – mock-/dry-run-testissä vanha sivu on paikallinen HTML eikä verkkoon mennä –, mahdolliset omistajan huomiot). Tuloste: `build/<slug>/` + `report.md`. Ei julkaisua.

## 0. Pohja
Lue `CLAUDE.md`, `AGENTS.md` ja `website-builder-agent/website-builder-agent/docs/KAURIVO_MESTARI_PROMPT.md` (APP = `website-builder-agent/website-builder-agent`). Jos alkuperäinen sivu ei aukea tai aineisto ei riitä totuudenmukaiseen sivuun → **pysähdy ja raportoi mitä puuttuu**. Älä täytä keksityllä sisällöllä.

## 1. Brief → tutkimus (`build/<slug>/research.md`)
- Vahvista yritys, alkuperäinen sivu, toimialan todelliset tehtävät, yhteystiedot, kielet, brändi, käytettävissä oleva media.
- Päätarjooma yrityksen omin sanoin + lähde-URL + tarkka lainaus.
- Lähdekuvat: lataa ja katso ne (Read), kirjaa aihe, pikselikoko, käyttöoikeuden tila, hylätyt kandidaatit.
- Väiteluettelo: jokainen julkinen fakta (palvelu, hinta, yhteystieto) → URL + lainaus. Tuntematon = HOLD.

## 1b. Pakollinen järjestys: aineisto → hero → DNA → osiot (omistaja 7.12.2026)
1. **Aineisto ensin.** Kirjaa `research.md`:hen, mitä yrityksellä oikeasti on ja mikä liittyy sen toimintaan (omat kuvat, tuotteet, työt, tilat; Kaurivolle: omat esimerkkisivut). Kuva, jonka yhteyttä yrityksen toimintaan ei voi kirjata, ei kelpaa. Jokainen sisältökuva saa `data-relates="…"` (yhteys sanallisesti). Ei abstrakteja esineitä (pallo, tähti) tuotteen sijaan.
2. **Hero kirjastosta periaatteen ja aineiston perusteella, ei toimialan mukaan** (`docs/animation-references/hero/README.md`, sarakkeet periaate, tunnelmat, sovitus toiselta alalta). Vähintään 3 vaihtoehtoa, valinta ja sovitus `build/<slug>/design-notes.md`:hen (ks. 1e).
3. **DNA:** vain syvän DNA:n heroja (`hero/dna.json` → `deep`) saa käyttää. Syvän kortin ruudukko- ja mittaluvut ovat yksi esimerkkitoteutus, eivät kopioitava pohja. Jos valittu hero on lyhyt kortti, kirjoita sen DNA ensin (ruudukko, tyyppiasteikko, rytmi, värirooli, liike, osioperhe, `sections`-raja-arvot) ja raportoi, mitkä herot olivat vajaita.
4. **Osiot koko osiokirjastosta inspiraationa** (`docs/section-library/`; heron `families` on suositus, ei raja): jokainen osio `data-section="Sxx"` + `data-composition="<sommittelu>"` + `data-inherits="type,columns,color"`. Rajatut palikat (S90 korttirivi, S91 otsikko + kaksi saraketta) vain `data-reason`-perustelulla.
5. **Sivun suunnitelma ennen koodia:** osiokartta (`build/<slug>/suunnitelma/osiokartat.md`), jossa jokainen osio kirjaa, mitä se perii herolta. Värit rooleina `:root { --role-base; --role-surface; --role-ink; --role-accent }`; kylläinen väri ei ole pohja.
6. **Portti:** `node engine/scroll/test/hero_dna.test.mjs <site/index.html> <sivut…>` vertaa DNA:ta laskettuihin tyyleihin (otsikko/leipä-suhde, palstamäärä, taustan värirooli); kaatuu myös, jos osio ei peri mitään tai kaksi sivua on samalla osiojärjestyksellä.
7. Esimerkkisivut näytetään oikeina sivuina selain- ja puhelinkehyksissä: kuvakaappaus Playwrightilla **kehyksen koossa 1:1** (sivun oma responsiivinen asettelu, teksti luettava), näkyvä "Havainnekuva, kuvitteellinen yritys".

## 1c. Variaatioakselit, tarpeen mukaiset ominaisuudet ja portfolioportti (omistaja 7.12.2026)
- **Variaatioakselit** (päätä jokaiselle demolle erikseen ja kirjaa `research.md`:hen): heron tyyppi; osiojärjestys ja -määrä; otsikon fontti, kirjainkoko ja välimerkit; painikkeen muoto; lomakkeen tai varaustavan tyyppi; listojen ilme; alatunniste; kuvan käsittely; navigaatio; värirooli; liike.
- **Ominaisuus vain tarpeeseen.** Varauslomake (S09), UKK (S11) ja hinnasto (S17) tulevat sivulle vain, jos yritys tarvitsee ne. Päätös ja perustelu kirjataan osioon: `data-need="…"` (vähintään 20 merkkiä). page_rules kaatuu, jos se puuttuu.
- **Varaus- tai yhteystapa yrityksen mukaan:** ravintola = päivä + henkilömäärä (+ aika); salonki = palvelu + aika; remontti = huone, koko, aikataulu tai pelkkä yhteydenotto. Ei samaa lomakepohjaa eri väreillä.
- **Portfolioportti** eri yritysten demoille: `node engine/scroll/test/portfolio.test.mjs demot/a.html demot/b.html …`. Se laskee sormenjäljen 12 akselilta (osiojärjestys, osiomäärä, osioiden sommittelu `data-composition` (vain kun molemmat merkitsevät), otsikkofontti, kirjainkoko/välimerkki, painikemuoto, lomake (kenttäluku + korkeus), listat, alatunniste, kuvateksti, navigaatio, pohja). Kaksi demoa saa olla samat korkeintaan puolella akseleista. Todistettu: rikottu pari 10/11 = FAIL, hyvä pari 0/11, nykyiset Kuura ja Siru 8/11 = FAIL (uudelleensuunnittelu odottaa). Saman sivuston sivut jakavat tarkoituksella fontin, navigaation, alatunnisteen ja pohjan, joten niiden erilaisuus mitataan `hero_dna`-portilla: hero, osiojärjestys, loppuosio.
- **Lopetus vaihtelee:** sama loppuosio korkeintaan puolella sivuista eikä kahta identtistä loppua (hero_dna). Ei geneerisiä isoin kirjaimin kirjoitettuja yläotsikoita ("VERKKOSIVUT PIENILLE YRITYKSILLE").
- **Kuvakaappaukset:** `data-shot-width` = CSS-leveys, jolla kaappaus otettiin (2x-tiedoston naturalWidth valehtelee). `data-keep="x,y,w,h;…"` merkitsee vain oikean tekstin (otsikko, havainnekuvamerkintä), ei tyhjää. Kaappaus rajataan elementin rajaan, ei puolikkaaseen tekstiriviin. Kaappauksia ei rajata sivuilta (`object-fit:cover` + `height`-attribuutti = FAIL). Kaappaus on aina kokonainen elementti (`data-shot-clip="element"`; ruutu vain laitekehyksessä: `"screen"`), ei näytetä alareunasta leikattuna, ja ennen/jälkeen-pari (`data-compare`) on samankokoinen. Hero-kehykset eivät peitä toisiaan eivätkä tekstiä, painiketta tai merkintää millään leveydellä; heron ulkopuolinen esimerkki ≤ 70 % ruudun korkeudesta. Otsikon musteen ja seuraavan viivan väli ≥ max(16 px, 0,2 em). Kaappaus nimetään osion mukaan, ei sisältämänsä kuvan mukaan, ja sen leveys valitaan niin, että näyttömittakaava ≥ 0,85 ja kehys ≤ 70 % ruudun korkeudesta kaikilla leveyksillä (mittaa elementin korkeus eri näkymäleveyksillä, valitse matalin).
- **Lista ilman tyhjää palstaa (8.12.):** lyhyen nimen ja selityksen lista ladotaan run-in-riveiksi (nimi lihavoituna samalla rivillä), ei kahteen palstaan; leipäteksti kasvaa leveyden mukana ja otsikko pysyy heron DNA:n suhteessa. Vierityssidonnainen kohtaus etenee osion kulkiessa näkymän läpi, ei kiinnitettynä otsikkorivin rinnalla.

## 1d. Vierityskokemus (omistaja 8.12.2026)
Sivu on kokemus, ei luettelo. Hyvä näyttää tältä: koko ruudun kuva, jonka päälle otsikko nousee riveittäin; sitten yksi lause ja yksi painike. Jokainen seuraava ruutu kantaa yhden ajatuksen: kuva paljastuu, sitten sen teksti.
- **Yksi liike, kaksi sävyä.** Kaikki paljastukset käyttävät samaa kestoa ja käyrää (esim. 1,1 s, `cubic-bezier(.2,.7,.1,1)`, porrastus 0,12 s). Osioiden pohjat vain tumma ja kerma; korostusväri painikkeessa. Poikkeus (intro, laskuri) merkitään `data-motion-exception="syy"`.
- **Valmis näkymä joka kohdassa, animaatio vain kerran.** Paljastus käynnistyy kerran näkyviin tullessa ja jää valmiiksi; ylös vieritys ei kelaa sitä takaisin. Asettuneessa ruudussa ei ole puolivalmista tai tyhjää näkymää (≤ 70 % tyhjää).
- **Ei pieniä tekstejä.** Ei yläotsikoita, numeroita, nimiöitä ("Yrityssivu", "Laajempi sivusto") eikä erillisiä lisäselitteitä kuvien tai otsikoiden alla. Jäljelle jää otsikko, tarvittaessa yksi selkeä lause (≥ 18 px) ja pakollinen "Havainnekuva, kuvitteellinen yritys". Nimen voi kertoa lauseessa: "Laajempi sivusto: 4–8 sivua…". Kaikki teksti ≥ 18 px (1e A4).
- **Demot pieninä, yhtenä rivinä.** Etusivulla ei isoja demolohkoja: yksi rivi, jossa kolme pientä puhelinnäkymää ja yrityksen nimi; koko kuva on linkki demoon (`<a data-demo-thumb>`). Rivi ≤ puolet ruudun korkeudesta, demo-osio ≤ 25 % etusivun korkeudesta (osio S20). Kaappaus rajataan näkymän yläosaan (esim. 320 × 316), jossa on demon otsikko ja painike; jos kaappaukseen osuisi kuva, jonka havainnekuvamerkintä leikkautuisi, rajaa yläpuolelta tai ota uusi kaappaus. Demon heikkoa kohtaa (esim. varauslomaketta) ei näytetä.
- **Logointro päättyy yläpalkin logoon.** Yrityksen oma logo piirtyy (~1,4 s), täyttyy ja lentää yläpalkin logon paikalle (~0,8 s), jossa se vaihtuu oikeaan logoon; ei haalistu pois eikä saa koristekipinöitä. < 4 s, kerran istunnossa, reduced motion ohittaa.
- **Animaatio vain, kun se kuvaa jotain.** Liike on sallittu, kun se näyttää oikean kuvan, oikean sivun tai oikean muutoksen (vanha sivu muuttuu uudeksi). Muuten pelkkä kuvan tai tekstin paljastus. Ei abstrakteja viivapiirroksia, täyttyviä viivoja, vierityksen tahdissa piirtyviä kuvioita eikä kipinöitä. Jokainen liikkuva elementti tai sen esivanhempi kertoo, mitä se näyttää: `data-depicts="kuva|sivu|muutos|teksti|logo: mitä"`; "ei mitään" ei käy. Hyvä esimerkki: `data-depicts="kuva: kuvitteellisen ravintolan sali"` maskipaljastuksella.
- **Yläpalkki on umpinainen.** Kiinteä palkki saa yhtenäisen taustan (tummalla tumma, kermaosion kohdalla kerma); ei liukuvärihäivettä, jonka läpi sisältö näkyy. Hero alkaa palkin alta, ei sen takaa.
- **Sähköposti kerran.** Osoite näkyy vain yhteyssivulla, yhden kerran. Muualla (etusivu, hinnat, alatunniste, loppuosio) on vain painike "Pyydä oma demo", joka vie yhteyssivun pyyntöosioon (`yhteys.html#alku`), jossa on lyhyt ohje.
- **Portti:** `node engine/scroll/test/experience.test.mjs <site/index.html> <sivu.html …>` (a–l, 390/1100/1366/1440/1920, vierityspalkki näkyvissä): a ei takaisinkelausta, b valmis näkymä ≤ 70 % tyhjää, c teksti ≥ 16 px, d yksi kesto ja käyrä, e kaksi sävyä, f kehys ei peitä, g intro logoon, h yläpalkin läpi ei näy mitään, i ei alle 18 px selitteitä kuvan tai otsikon alla, j demot ≤ 25 % etusivusta ja rivi ≤ 55 % ruudusta, k jokainen animaatio kertoo mitä kuvaa, l sama sähköpostiosoite enintään kerran koko sivustolla. Itsetesti rikotuilla sivuilla: `node engine/scroll/test/experience.selftest.mjs`.
- **Ajo rakennusputkessa (pakollinen):** `node engine/scroll/test/run_gates.mjs build/<slug>/site` ajaa page_rules-, hero_dna-, layout_rules-, design_notes- ja experience-portit kaikille sivuille ja kirjoittaa tuloksen sivuston tiivisteen kanssa tiedostoon `build/<slug>/gates.json`. Projektin Stop-hook (`.claude/settings.json`) estää vuoron päättymisen, jos sivusto on muuttunut viimeisen hyväksytyn ajon jälkeen. Raporttiin vain se, mikä on ajettu tälle versiolle.

## 1e. Kirjasto inspiraatioksi, ei palkkeja (omistaja 8.12.2026)
Syy aiempaan palkkimaisuuteen: hero valittiin toimialan mukaan, DNA-kortin mitat kopioitiin, osiot otettiin vain heron perheestä ja moni osio oli itsessään hiusviivarivistö; jokainen osio oli täysleveä oma värikaistansa. Siksi:
- **a. Kirjaston merkintä on periaate.** Hero ja osio kuvaavat, mitä ne tekevät katsojalle ja mitä tunnelmia ne tukevat (`dna.json` → `principles`, `sections.json` → `principle`, `moods`, `compositions`), eivät kopioitavaa asettelua.
- **b. Vähintään 3 inspiraatiota joka osioon.** Jokaiselle sivun osiolle (hero mukaan lukien) valitaan vähintään 3 inspiraatiota koko kirjastosta, myös toisten alojen heroista ja osioista. Valinta perustellaan tälle yritykselle ja sovitus (sommittelu, kuvasuhde, rytmi, liike) kirjataan `build/<slug>/design-notes.md`:hen (muoto `docs/section-library/README.md`).
- **c. Hero ei rajaudu toimialaan.** Eri yritykselle sovitetaan eri herorakenne: esim. yksityisilmailun tai muodin rauhallinen esinesommittelu voi kantaa palveluyrityksen luottamusta.
- **d. Sivun kieli johdetaan herosta.** Kuvat, mittakaava, tyhjä tila ja liike jatkuvat herosta osioihin; osiot eivät ole erillisiä palkkeja pinottuna heron perään.
- **e. Palkkirakenne vain käytännön kohdissa.** Peräkkäiset viivarivit ja värikaistat vain UKK:ssa ja lomakkeessa (`practical`-osiot S09, S11). Muualla sommittelu ei ole rivi eikä palkki: hinnat, ehdot, vaiheet ja "mitä tarvitsemme" sommitellaan (hajautettu, porras, polku, jättisana …).
- **f. Portti kirjaukselle:** `design_notes.test.mjs` – jokaisella osiolla 3 inspiraatiota, yksi toiselta alalta, valinta = sivun koodi, perustelu, sovitus neljällä sanalla ja sommittelu = `data-composition`; rivisommittelu vain käytännön osioissa. Kahdella asiakkaalla sama sommittelujärjestys vain rivillä `Perustelu samalle sommittelulle:`; portfolio-portti vertaa `data-composition`-järjestystä akselina.
- **A1 Ei palkkimaisuutta.** Enintään 3 peräkkäistä vaakaviivoin eroteltua riviä; UKK ja lomake poikkeuksia.
- **A2 Ei kovia värivaihtoja.** Tumman ja kerman välinen vaihto on pehmeä (liukuma tai kuva välissä) tai sommitelman sisällä; enintään yksi kova taustanvaihto sivulla.
- **A3 Ei haaleaa tekstiä.** Leipäteksti tummalla ≥ 7:1, vaalealla ≥ 4,5:1; ei läpikuultavaksi haalennettua tekstiväriä (alfa × läpinäkyvyys < 0,9).
- **A4 Ei turhaa pientä tekstiä.** Ei alle 18 px tekstiä missään: ei selitteitä, kuvatekstejä, lomakkeen alle lisälauseita eikä alatunnisteen lisälauseita. Poikkeukset: yläpalkki ja valikko, logo (`data-logo`), painikkeet ja kentät, demokehykset, pakollinen havainnekuvamerkintä (`data-allow-small`).
- **A5 Ei toistuvia demoja.** Sama demo tai kuva enintään kahdella sivulla; demot ovat pieni osa, sivusto kertoo yrityksestä itsestään.
- **A6 Selkeä teksti tuntemattomalle.** Ei sisäisiä termejä eikä epäselviä otsikoita. Ei konetarkistusta: luetaan ihmisen silmin ja kirjataan arvioon.
- **Portit:** `node engine/scroll/test/layout_rules.test.mjs <site/index.html> <sivut…>` (A1–A5, 390 ja 1440, reduced motion) ja `node engine/scroll/test/design_notes.test.mjs <site/index.html> <sivut…>`; molemmat ajetaan `run_gates.mjs`:ssä. Itsetesti: `node engine/scroll/test/rules.selftest.mjs`.

## 2. Suunnittelu: 3 konseptia
Tee A/B/C, jotka eroavat rakenteeltaan (ei vain väreiltä), kukin yrityksen omasta aineistosta perusteltuna. Renderöi kullekin etusivu + yksi palvelupolku, mobiili 390 ja työpöytä 1440 (`build/<slug>/concepts/`). Valitse yksi ja kirjaa perustelu sekä hylkäysten syyt.

## 3. Koodi
Staattinen HTML/CSS/JS kansioon `build/<slug>/site/`. Säännöt: CLAUDE.md:n standardit; oikea `<title>`, `lang`, meta description per sivu; logo vain jos oikea; scroll-animaatio: **älä keksi omaa** – noudata `docs/ANIMATION_QUALITY_PLAYBOOK.md`:n prosessia (tutki työ → kuvakäsikirjoitus → päätöspuu `engine/scroll/decision-tree.json` → moduulin README + `schema.json` → itsetarkistus `engine/scroll/rubric.json` → erillinen arvioija → korjaus); aja `node engine/scroll/test/modules.test.mjs <sivu>`; ei ulkoisia hotlinkkejä; tehtäväkohtainen ensimmäinen näkymä per sivutyyppi; yhteydenotto näkyvissä varhain.

## 3b. Sivusäännöt ja opit
Kuvat: alkuperäiset muuttamattomina `build/<slug>/originals/` (+ MANIFEST), sivulle kevennetty versio ≤ 250 kt/kuva (esim. `build/kaurivo-uusi/tools/optimize-images.py` mallina); portti tarkistaa ≤ 300 kt/kuva ja ≤ 1,5 Mt/sivu. Monisivuinen sivusto: anna näkymiksi tiedostonimet (`page_rules.test.mjs site/index.html index.html palvelut.html …`); hero-tyyppien erilaisuus tarkistetaan sivujen välillä. UKK vaaditaan (`--require-faq`) vain, jos lähdesivulla on UKK; muuten UKK on valinnainen, mutta jos sellainen on, sen pitää vastata FAQPage JSON-LD:tä. Testit: `modules.test.mjs` ja `brand-flight.test.mjs` tulostavat SKIP, jos sivu ei käytä moduulia (päätöspuun `none` on pätevä valinta). Python-laatuportti: `website-builder-agent/website-builder-agent/utils/kaurivo_site_quality_gate.py` (`lint_site_directory`). Hero-mallien värit, fontit ja kehykset ovat esimerkkejä: sovita ne yrityksen omaan ilmeeseen (ei serif-italicia, ei oletuksena tummaa).
Portit ajetaan vierityspalkki näkyvissä (page_rules ja hero_dna käynnistävät Chromiumin ilman `--hide-scrollbars`), työpöytä 1100–1920 px ja 1366. Tekstikoko ei saa perustua pelkkään vw:hen, jos teksti on yksi pitkä sana tai osoite. Aja `node engine/scroll/test/page_rules.test.mjs <sivu> <näkymät…>` (yksi kehotus, logo kerran, teksti heti luettava, ei 01–04-numerointia, ≤ 1 "ei … vaan", ≤ 1 kiinnitetty kohtaus/näkymä, ei ulkoisia pyyntöjä, vieritys ylös vapaa). Lue `docs/BUILDER_LEARNINGS.md` ennen rakentamista; älä toista siellä korjattuja virheitä.

Hero: valitse jokaiselle näkymälle oma tyyppi `docs/animation-references/hero/README.md`:stä periaatteen mukaan (ks. 1e; ei toimialan hakutaulukkona), merkitse `data-hero`. Spacing yhdellä asteikolla, demokehykset `data-demo-frame` (teksti ≥ 14 px, tagit ulkopuolelle), UKK aiheen sivulle + FAQPage JSON-LD. Jos sivulla on logointro (moduuli G `engine/scroll/brand-flight/`), aja myös `node engine/scroll/test/brand-flight.test.mjs <sivu>`. Vetäjä/liukusäädin vain ennen/jälkeen-vertailussa (näppäimistö + kosketus), ei vaakavieritteisiä listoja. Ennen/jälkeen = sama yritys, keksitty vanha sivu merkitään havainnekuvaksi.

## 4. Kuvakaappaukset
Aja Node-Playwrightilla paikallinen palvelin ja kaappaa **jokainen reitti** leveyksillä 390, 768, 1440 (full page + ensimmäinen näkymä) kansioon `build/<slug>/shots/`. Mittaa DOM:sta: vaakavieritys, tekstipalstan leveys (ei kapeita palstoja), rikkinäiset kuvat, konsolivirheet, otsikon rivittyminen. Katso kuvat itse (Read).

## 5. Kriittinen arvio
Arvioinnin tekee **erillinen arvioija** (alitehtävä, joka ei nähnyt rakennusta) rubriikilla `engine/scroll/rubric.json`; läpäisy: jokainen kohta ≥ 4 ja KYLLÄ. Oma arvio on vain esitarkistus.
Arvioi kuin kokenut suunnittelija, ei rakentaja. Tarkista: ensivaikutelma 5 s (mitä yritys tekee, mitä seuraavaksi), palkki/kortti-rytmi, AI-vaikutelma 0–10 (diagnostinen) perusteluineen, kuvien terävyys ja rajaus, typografia, toistuvat CTA:t, copy suomeksi, keksityt väitteet, liike ja reduced-motion, yhteydenottopolku. Listaa viat vakavuusjärjestyksessä (kriittinen / merkittävä / pieni).

## 6. Korjauskierros
Korjaa viat → kaappaa uudelleen → arvioi uudelleen. Toista kunnes **laatuportti** täyttyy tai 4 kierrosta on käytetty.

Laatuportti (kaikki):
- ei kriittisiä eikä merkittäviä vikoja viimeisellä kierroksella;
- ei vaakavieritystä, rikkinäisiä kuvia eikä konsolivirheitä 390/768/1440;
- jokainen väite jäljitettävissä väiteluetteloon, ei keksittyjä logoja/referenssejä;
- AI-vaikutelma ≤ 4 perusteluineen;
- päätarjooma ja yhteydenotto löytyvät ensimmäisestä mobiilinäkymästä.
Jos portti ei mene läpi 4 kierroksella: raportoi jäljellä olevat viat, älä väitä valmista.

## 7. Raportti (`build/<slug>/report.md`)
Tarkastettu / muutettu / testattu (komennot + tulokset) / ei tehty / tarvittava hyväksyntä. Merkitse tila **HOLD**, ellei `utils/demo_origin_gate.py`, `utils/release_safety.py`, riippumaton visuaaliarvio ja live-selaintarkistus ole läpäisty samalle versiolle (ne vaativat omistajan toimia; älä aja niitä väittääksesi valmiutta).
