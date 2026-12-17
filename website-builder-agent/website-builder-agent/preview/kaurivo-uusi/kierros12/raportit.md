# Kierros 12, raportit (16.12.2026)

Vaihe 1 on suunnittelua: demoja ei rakennettu. Lisätehtävät A–C tehtiin rinnalla. Vaihe 2 odottaa omistajan hyväksyntää ja kuvia.

## Vaihe 1: demojen suunnittelu

1. **Mitä tehtiin:**
   - Arvioin Kuuran, Sirun ja Ahvenen: kukin 4/10, puutteet listattuna.
   - Tein kullekin oman suunnitelman: paletti, fonttipari, hero, alan rakenne ja yksi vuorovaikutus. Lisäksi ehdotin määrittelyrivit E4–E12 ja vaiheen 2 portin `demo_variety`.
   - Tein kuvalistan (`kuvalista.md`): 13 uutta kuvaa ja olemassa olevat kuvat. Jokaisesta kuvasta on kerrottu rooli, kuvasuhde, valo ja materiaali sekä mitä kuvassa ei saa näkyä.
   - Tiedostot: `suunnitelma.md`, `kuvalista.md`.
2. **Mitä havaittiin:**
   - Nykyiset demot ovat noin 8 kB:n runkoja.
   - Niillä on yhteinen fontti (Bricolage + Inter), eikä niissä ole vuorovaikutusta.
   - Lomakkeet eivät tee mitään.
   - Alan rakenteesta puuttuu aukioloajat, sijainti, kestot, toiminta-alue ja ennen/jälkeen.
3. **Mitä testattiin:** ei mitään, koska tämä on suunnitelma. Lähdetiedot tarkistin `research.md`:stä (rivit 19, E1–E3).
4. **Mitä jäi tekemättä:** kaikki toteutus (vaihe 2), kuvien teko (omistaja) ja kaupungin nimen tarkistus.
5. **Suositus:** omistaja hyväksyy tai muuttaa nämä kolme:
   - määrittelyrivit E4–E12, erityisesti ruokalistan tekstit ja esimerkkihinnat;
   - kaupungin;
   - fonttiparit.

   Sen jälkeen omistaja tekee kuvat kuvalistan mukaan kansioon `build/kaurivo-uusi/kuvat-kierros12/`.

## A: Fonttitesti

1. **Mitä tehtiin:**
   - Valitsin kolme ehdokasta: Figtree, Onest ja Archivo (leveä). Kaikki ovat OFL 1.1 -lisenssillä ja paikallisina tiedostoina lisenssien kanssa.
   - Näytin ehdokkaat oikeilla sivuilla: etusivu 1440 ja yhteys 390.
   - Tulos: vertailukuvat ja README kansiossa `fonttitesti/`. Sivuston fonttia ei vaihdettu.
2. **Mitä havaittiin:**
   - Figtree on kevein (20 kB vs. nykyiset 89 kB) ja kapein.
   - Onestin y-kirjain muistuttaa kyrillistä у:tä.
   - Archivo ylittää otsikossa 390 px:n reunan.
   - Ensimmäisellä ajolla Onestin korvaus ei osunut, koska sama perhenimi oli kahdesti. Korjasin testin käyttämään omaa perhenimeä, ja nyt kaikki neljä piirtyvät eri fonteilla (tarkistettu kuvista).
3. **Mitä testattiin:** kuvakaappaukset. Portteja ei ajettu ehdokasfonteilla, koska sivuston fontti ei muuttunut.
4. **Mitä jäi tekemättä:** omistajan valinta. Valinnan jälkeen tarvitaan uudet porttiajot, koska rivitys muuttuu.
5. **Suositus:** katso molemmat vertailukuvat. Jos haluat pitää persoonallisen otsikon, vertaa Bricolagea Figtreehen.

## B: Mitattu-lohko

1. **Mitä tehtiin:**
   - Prosessisivun lopetukseen (`#sitoumus`) tuli rivi "Mitattu tästä sivusta hitaalla puhelinyhteydellä: ensilataus 413 kB, valmis 2,5 s."
   - Luvut tulevat `build/kaurivo-uusi/measure.json`-tiedostosta `data-measure`-viittauksilla.
   - `load.test.mjs --record` kirjoittaa snapshotin.
   - Ilman `--record`-lippua latausportti tarkistaa, että snapshot pitää yhä (kB ±3 %, aika ±35 %).
   - Negatiivinen testi: vanhentunut snapshot kaatuu (`evidence.selftest.mjs`, fixture `fixtures/measure`).
   - Sääntö on kirjattu skilliin.
2. **Mitä havaittiin:**
   - Mittausolot: 390×844, RTT 150 ms, 1,6 Mbit/s, CPU 4×, ei välimuistia, intro päällä.
   - Kolme peräkkäistä mittausta antoivat saman tuloksen (413 kB, 2,5 s).
   - "Portit läpi" jätettiin pois, koska tuloksessa on vapautus (j-temporary). Ilman varausta se olisi harhaanjohtava.
   - Ensimmäinen versio oli himmennetty (opacity .78), jolloin kontrasti- ja lopputilaportit kaatuivat. Nyt rivi on täydellä kontrastilla.
3. **Mitä testattiin:** proof P1, latausportin snapshot-tarkistus, evidence-selftest (ALL PASS) ja täydet portit (tulos alla).
4. **Mitä jäi tekemättä:** saavutettavuuslukua ei ole, koska build-datassa ei ole sellaista mittausta.
5. **Suositus:** aja `--record` uudelleen aina, kun prosessisivu muuttuu. Muuten portti kertoo, että lukema on vanhentunut.

## C: Tietosuojaselosteen runko

1. **Mitä tehtiin:**
   - Uusi sivu `tietosuoja.html`, merkitty luonnokseksi.
   - Seitsemän kysymystä haitarina: kuka käsittelee, mitä tietoja, mihin, miten tiedot kulkevat, säilytys, evästeet, oikeudet.
   - Yhteyssivun suostumusruutuun lisättiin linkki "Tietosuojaseloste".
   - Design-notesiin lisättiin kaksi lohkoa.
2. **Mitä havaittiin:**
   - Sivulla on vain tarkistettuja faktoja:
     - lomakkeen kentät;
     - mailto-lähetys, joten lomake ei lähetä mitään itse;
     - ei evästeitä eikä analytiikkaa;
     - fontit ja kuvat omalta palvelimelta;
     - xp.js käyttää sessionStoragea vain siihen, ettei intro toistu sivulta toiselle siirryttäessä.
   - Tuntemattomat tiedot ovat hakasulkeissa "[Omistaja täydentää: …]": rekisterinpitäjä ja Y-tunnus, käsittelyperuste, sähköpostipalvelu ja sen sijainti sekä säilytysaika.
   - Portit vaativat:
     - oman heron, joten H12/nayttamo (ensin kokeiltu H6 oli jo prosessilla);
     - FAQPage JSON-LD:n;
     - sähköpostiosoitteen näkymisen vain kerran sivustolla, joten seloste viittaa yhteyssivuun;
     - yhden lauseen intron;
     - korkeintaan 60 % tyhjää 1920 px:llä, joten otsikko on kahdella rivillä.
3. **Mitä testattiin:** täydet portit (tulos alla) sekä kuvakaappaukset 390, 1440 ja 1920.
4. **Mitä jäi tekemättä:**
   - Hakasulkeiden tiedot puuttuvat.
   - Linkkiä ei ole alatunnisteessa, koska sitä ei pyydetty.
   - Juristin tarkistus puuttuu. Tämä ei ole lakineuvontaa.
5. **Suositus:** omistaja täydentää hakasulkeet ja tarkistaa tekstin, mieluiten juristin kanssa, ennen kuin luonnosmerkintä poistetaan. Lisää linkki alatunnisteeseen, kun seloste on valmis.

## Porttiajo

Täydet portit kuudella leveydellä (gates25): **GATES PASS vapautuksella** (j-temporary vanhenee 2027-01-13, sama vapautus kuin ennen tätä kierrosta). Aiemmissa ajoissa kaatui kolme asiaa, jotka korjattiin rajoja löysentämättä:
- palvelut.html ensilataus 450 kB (raja 450): jaettu x.css kasvoi. Korjaus: B:n ja C:n tyylit ovat nyt sivujen omissa `<style>`-lohkoissa, ja x.css on ennallaan. **Palvelut on edelleen täsmälleen rajalla.** Se on aiempi tilanne, mutta mikä tahansa lisäys palvelusivulle kaataa portin.
- tietosuoja #seloste: väli 40 px (vähintään 56) 1100 ja 1440 px:llä. Korjaus: heroon lisättiin leveillä näytöillä alareunan tilaa.
- tietosuoja #alku: 63 % tyhjää 1920 px:llä. Korjaus: luonnosmerkintä siirtyi jättisanan viereen (H12:n DNA).

## Vaihe 2: demot rakennettu (16.12.2026)

**Tehty**
- Omistajan 11 kuvaa kopioitiin `cp -n`:llä kansioon `build/kaurivo-uusi/kuvat-kierros12/` (gitignored), sha256-tarkistus 11/11. Juuren latauskansio poistettiin vasta sen jälkeen (commit a42764f7).
- Kuvat tarkistettiin 100 %:n zoomilla. Tekstiä tai logoja ei löytynyt, lukuun ottamatta pientä valmistajan merkkiä ahven-ennen-kuvan huuhtelupainikkeessa. Merkki peitettiin vain webp-versiosta; alkuperäinen PNG on muuttamaton.
- Kuvat optimoitiin webp q78 -muotoon `site/img/ai/`-kansioon: 21–134 kt, raja 160 kt. MANIFEST päivitettiin.
- Uudet demot noudattavat hyväksyttyä suunnitelmaa:
  - **Ahven** (H4): koko leveä ennen/jälkeen-kuva, jota vedetään suoraan kuvasta tai kahvasta. Toimii hiirellä, kosketuksella ja nuolinäppäimillä (Home/End/PageUp/PageDown), role=slider ja aria-arvot. Ilman JavaScriptiä kuvat näkyvät rinnakkain. Lisäksi työvaiheet aikajanana (vaaka leveällä, pysty puhelimella), työnäyte, toiminta-alue ja tarjouspyyntö E12-kentillä.
  - **Kuura** (H16): 21:9-panoraama omassa leveydessään (enintään 1493 px), alla nimi, päivän aukiolo ja varaus. Lisäksi talven ruokalista (E5) kahden annoskuvan kanssa, sali (40 paikkaa) ja pöytävarausvalitsin: seuraavat 7 päivää (su–ma suljettu), seurue 1–8, ajat 16.30–20.30 ja yhteenveto. Ilman JavaScriptiä valitsin näkyy tavallisina kenttinä. Lopuksi aukiolo ja sijainti.
  - **Siru** (H5): kaariyläreunainen peili keskellä, nimi yllä, päivän aukiolo ja varaus alla. Matalalla vaakanäytöllä nimi siirtyy peilin viereen. Palvelut (E1, E8, E8b), joissa "Varaa tämä" valitsee palvelun. Ajanvaraus näyttää vain alkamisajat, joissa palvelu ehtii valmiiksi ennen sulkemista. Lisäksi tunnelmakuvat, aukiolo ja osoite.
- research.md sai uuden rivin E13 (Ahvenen ennen/jälkeen-kuvapari, Ennen/Jälkeen-merkinnät).
- demo_variety-portti on kytketty `run_gates.mjs`:ään, ja sääntö on päivitetty SKILL.md:hen.
- Pääsivuston 10 demokuvaa (img/shots) kaapattiin uusista demoista: `meta.json`-tiedostoon kirjattiin `from` ja `frame`, ja index-, palvelut- ja prosessi-sivuilla päivitettiin mitat, alt-tekstit ja data-contains. Vanhat kuvat ja sivut varmuuskopioitiin ennen korvaamista.
- Palvelusivun kuvat pienennettiin 1600 px:iin, koska suurin näyttöleveys on 732 px. Ensilataus laski 530 kt:sta 412 kt:hen (raja 450). Rajaa ei muutettu.
- measure.json tallennettiin uudelleen (`--record`), ja prosessi-sivun Mitattu-rivi päivitettiin vastaamaan sitä: 358 kt, 2,3 s.

**Havaittu**
- **Kuuran panoraama isolla näytöllä:** 1440 px:n ja 1920 px:n tavallisella näytöllä (DPR 1) kuva näkyy enintään 1:1-koossa ja on terävä. Retina-/2x-näytöllä 1493 px:n kuva venyy kaksinkertaiseksi ja **pehmenee näkyvästi**: oksat ja lumi sumenevat (vertailu 1920 px, DPR 1 vs 2). Lisäksi aloitusliikkeen (skaalaus 1,06 → 1, 6 s) aikana kuva on hetken hieman pehmeämpi. Terävä tulos 2x-näytöllä vaatisi noin 3000 px leveän lähdekuvan.
- Kaksi pääsivun ennen/jälkeen-paria pysyi samankokoisena (868 × 390 / 966 × 434). Siksi Sirun hero sai matalalle vaakanäytölle oman sommittelun, jossa peili on vaalealla seinällä.
- Tasaisen värin raja (E1) ja lähdemerkinnät (E2) kaatuivat ensin: Kuuran ruokalistasta, Ahvenen työnäytteestä, Sirun palveluista ja Sirun herosta puuttui merkintä. Korjattu sommittelulla (kuvat isommiksi, tiukempi rajaus) ja research-merkinnöillä, ei porttia muuttamalla.
- Yksi täysi porttiajo mittasi etusivun ensilataukseksi 331 kt (tallennettu 284). Viisi erillistä mittausta antoi 284 kt. Mittauksessa on siis satunnaista vaihtelua (todennäköisesti laiskan kuvan ajoitus). Rajaa ei muutettu.
- Portfolioportti: Ahven–Kuura ja Ahven–Siru ovat samat 6/12 akselilla, eli tasan rajalla. Kuura–Siru 5/12.

**Testattu**
- demo_variety: ALL PASS (V1–V5; pohjien ΔE: Ahven–Siru 16,2, muut yli 70).
- portfolio: ALL PASS.
- demo_shots: ALL PASS.
- load: ALL PASS (index 284 kt, palvelut 412 kt, prosessi 358 kt).
- Ahvenen liukusäädin: veto 0/25/75/100 % antoi aria-valuenow-arvot 0/25/75/100, ja näppäimet Home + → antoivat 5 %.
- Sirun valitsin: värjäyksen viimeinen alkamisaika on 16.00 ja hoitokäsittelyn 17.30 (ti–pe 10–18); "Varaa tämä" valitsee palvelun.
- Kuvakaappaukset 390/768/1440 ja 390 ilman JavaScriptiä kaikista demoista (`build/kaurivo-uusi/shots/kierros12/`): ei vaakavieritystä, ei rikkinäisiä kuvia, ei konsolivirheitä eikä alle 18 px:n tekstiä.
- Täydet portit: tulos alla (Porttiajo, vaihe 2).

**Ei tehty**
- Omistaja hyväksyi 17.12. kuvien lisäämisen: 11 webp-kuvaa (`img/ai`) ja 10 uudelleen kaapattua demokuvaa (`img/shots`) ovat nyt preview-kansiossa. Kuvakaappauksia ei lisätty, ne ovat vain `build/kaurivo-uusi/shots/kierros12/`-kansiossa. Preview-kansion demosivut viittaavat näihin kuviin, joten niistä puuttuu kuvia, kunnes ne lisätään. Fontit (OFL-lisenssit mukana) on lisätty.
- Riippumatonta visuaaliarviota ei ole tehty, joten demoille ei anneta arvosanaa. Tila: HOLD.
- Ei julkaisua, ei viestejä, ei maksullisia kutsuja.

**Suositus**
- Päätä, lisätäänkö optimoidut kuvat (noin 0,9 Mt) preview-kansioon.
- Jos Kuuran panoraaman halutaan olevan terävä Retina-näytöillä, tarvitaan noin 3000 px leveä versio samasta kuvasta.
- Seuraavaksi riippumaton arvio kolmesta demosta.

### Porttiajo, vaihe 2
`node engine/scroll/test/run_gates.mjs build/kaurivo-uusi/site` (kuusi sivua, leveydet 390–1920, demo_variety mukana): **GATES PASS vapautuksella** (j-temporary vanhenee 2027-01-13). Vapautus ei vapauta asiakaslinkkiä; tila on edelleen HOLD. Aiempi ajo kaatui ensilataukseen (palvelut 530 kt) ja measure-snapshottiin; molemmat korjattiin yllä kuvatulla tavalla ilman rajojen muutosta.
