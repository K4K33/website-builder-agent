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
