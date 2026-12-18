# Kierros 12, vaihe 1: esimerkkidemojen suunnitelma

> **Omistaja hyväksyi suunnitelman 16.12.2026.** Rivit E4, E6–E10 (kestot) ja E12 on kirjattu research.md:hen. Kuvausten tekstit (E5, E8, E10) ovat hyväksyttävinä tiedostossa `tekstiehdotukset.md`, ja E11 (kaupunki) on auki.
> **Pohjavärit muutettu (omistaja 16.12.):** alkuperäiset pohjat #EEF2F1, #FBFBF9 ja #E1E5E6 olivat kaikki lähes valkoisia (ΔE 3,7–8,2), joten ne olisivat kaatuneet demo_variety-portissa (ΔE > 15). Uudet pohjat: Siru valkoinen #FBFBF9, Kuura tumma #18231F, Ahven betoninharmaa #C9CFD2. Parien erot: Siru–Ahven 16,2, Kuura–Siru 86,2 ja Kuura–Ahven yli 60. Portti pysyy ennallaan.

Kuura, Siru ja Ahven ovat Kaurivon kuvitteellisia esimerkkiyrityksiä (research.md rivi 19). Tämä on suunnitelma omistajan hyväksyttäväksi; mitään ei ole rakennettu. Kuvat tekee omistaja itse kuvalistan (`kuvalista.md`) mukaan.

## 1. Nykytilan arvio

Arvosana on demokohtainen 1–10. Kokonaisarvosanaa ei anneta. Arvio on rakentajan oma, ei riippumaton.

**Yhteiset puutteet kaikissa kolmessa**
- Sama fonttipari kuin Kaurivon omalla sivulla (Bricolage Grotesque + Inter; Kuurassa otsikot Georgialla), joten demot näyttävät saman tekijän pohjilta eivätkä yritysten omilta sivuilta.
- Sama runko: hero, yksi tai kaksi sisältöosiota, lomake ja alatunniste. Sivu on noin 8 kt eikä vastaa alan oikeaa sivua.
- Ei yhtään liikettä eikä vuorovaikutusta (ei skrollianimaatiota, ei toimialan omaa toimintoa).
- Puuttuvat alan perustiedot: aukioloajat, sijainti, kestot, toiminta-alue.
- Lomakkeet ovat koristeita: `onsubmit="return false"`, eikä niistä kerrota, että lähetys ei toimi esimerkissä.

**Kuura (ravintola): 4/10**
- Art direction: tumma laivastonsininen + Georgia on geneerinen "tunnelmaravintola" ja muistuttaa Kaurivon omaa tummaa sivua.
- Hero: koko ruudun salikuva ja nimi päällä (H16) toimii tunnelmana, mutta ensimmäinen näkymä ei kerro mitään, mitä ravintolassa voi tehdä tänään (aukiolo, varaus).
- Rakenne: ruokalistassa on neljä riviä ilman kuvauksia tai esimerkkihintoja; ei aukioloaikoja, ei sijaintia, ei kausimerkintää.
- Sisältö: "Pöytä ikkunan äärellä, kynttilä pöydällä ja lumi ulkona." on tunnelmalause eikä tieto.
- Vuorovaikutus: ei mitään. Varauslomakkeen päivä- ja aikavalinnoissa ei ole vaihtoehtoja.
- Mobiili: toimii, mutta varaukseen on pitkä matka eikä aukioloa näe.

**Siru (kampaamo): 4/10**
- Art direction: valkoinen, musta ja oranssinpunainen ilman omaa luonnetta; jättisana "Siru" on sama kaava kuin Kaurivon omissa heroissa.
- Hero: nimi ja kuva vierekkäin (H11) on käytännössä jaettu hero.
- Rakenne: palvelulista ja esimerkkihinnat ovat oikein, mutta kestot, aukioloajat ja tunnelma puuttuvat (Rauha-osio poistettiin kierroksella 11).
- Vuorovaikutus: ei mitään; ajanvaraus ei reagoi valittuun palveluun.
- Mobiili: kuva on nyt ennen palveluja, mutta ajanvaraus jää sivun loppuun.

**Ahven (remonttiyritys): 4/10**
- Art direction: harmaa, tummansininen ja oranssi on uskottava, mutta typografia on sama kuin muilla.
- Hero: pelkkä otsikko "Kylpyhuone-remontit." ja painike; ensimmäisessä näkymässä ei ole työn jälkeä (H6, viivapiirros poistettu).
- Rakenne: työvaiheet ovat pelkkiä sanoja ilman kestoa tai selitystä; ei ennen/jälkeen-vertailua, ei toiminta-aluetta.
- Vuorovaikutus: ei mitään, vaikka remonttialalla ennen/jälkeen on luonteva ja master-promptin vaatima toiminto.
- Mobiili: tarjouslomake on selkeä, mutta todisteita työn laadusta on yksi kuva.

## 2. Uudet suunnitelmat

Periaatteet kaikille kolmelle:
- Jokaisella demolla on oma paletti, oma fonttipari ja oma hero-rakenne. Mikään ei käytä Kaurivon omia fontteja (Bricolage Grotesque, Inter) eikä tämän kierroksen Kaurivo-fonttiehdokkaita (Figtree, Onest, Archivo).
- Fontit ovat avoimen lisenssin (SIL OFL) fontteja omalta palvelimelta (woff2 + lisenssitiedosto), ei CDN:ää.
- Yksi merkityksellinen vuorovaikutus per demo, toimii hiirellä, kosketuksella ja näppäimistöllä, ja sillä on luettava staattinen varaversio sekä reduced motion -tila.
- Natiivi vieritys säilyy. Skrollianimaatio tulee yhteisestä moottorista (xp.js), mutta jokaiselle demolle valitaan sen aiheeseen sopiva liike.
- Kaikki tekstit tulevat research.md:n määrittelyriveistä (ehdotukset kohdassa 3). Hinnat merkitään "esimerkkihinta". Ei keksittyjä referenssejä, arvosteluja, henkilöitä eikä kasvoja.
- "Havainnekuva, kuvitteellinen yritys" pysyy jokaisen kuvan yhteydessä, ja yläpalkin "Esimerkkisivu"-merkintä pysyy.
- Lomakkeen kohdalla kerrotaan näkyvästi: "Esimerkkilomake: tietoja ei lähetetä."

### Kuura – ravintola

- **Paletti (tumma, talvinen ilta):**
  - pohja talvi-ilta, kuusenvihreä-musta #18231F (omistaja 16.12.: pohjavärit selvästi erilaisiksi)
  - teksti huurteinen valkoinen #EEF2F1 (14,3:1)
  - korostus puolukka #9B2335: vain painikkeen ja aktiivisen valinnan pohjana vaalealla tekstillä (6,9:1), ei tekstinä tummalla (2,1:1)
  - toissijainen koivu #C9B79C: viivat ja korostusteksti (8,3:1)
  - Vihertävä talvi-ilta erottaa Kuuran Kaurivon omasta neutraalista tummasta sivusta (#111315).
- **Typografia:**
  - Fraunces, pystyasento, ei kursiivisanapareja; otsikot 600, opsz suuri
  - leipäteksti Public Sans 400, 18–20 px
- **Hero (oma kaava: "tämän illan pöytä"):**
  - leveä panoraamakuva (21:9) ikkunapöydästä sinisellä hetkellä
  - kuvan alla, ei kuvan päällä, tietonauha: nimi Kuura, tämän päivän aukiolo (lasketaan viikonpäivästä määrittelyrivin aukioloista) ja painike "Varaa pöytä"
  - Tekstiä ei ole kuvan päällä, joten kuva ja tieto eivät kilpaile.
- **Rakenne:**
  1. Hero (panoraama + tietonauha).
  2. Talven ruokalista: alkuruoat, keitot, pääruoat ja jälkiruoat; jokaisella rivillä nimi, yhden rivin kuvaus ja esimerkkihinta. Vieressä keitto- ja pääruokakuva.
  3. Tila: salikuva ja kattauskuva, kuvateksti tietona (paikkamäärä määrittelyrivistä).
  4. Pöytävaraus (vuorovaikutus, alla).
  5. Sijainti ja aukioloajat: esimerkkiosoite, viikon aukiolo taulukkona, sisäänkäynnin kuva.
  6. Alatunniste.
- **Vuorovaikutus: pöytävarauksen valitsin.**
  - Valitse päivä (seuraavat 7 päivää painikkeina), seurueen koko (– / +, 1–8) ja vapaa kellonaika (esimerkkiajat painikkeina).
  - Valinnasta muodostuu yhteenveto: "Ti 22.12. klo 18.30, 4 henkeä".
  - Suljettuina päivinä ei näytetä aikoja vaan aukiolo.
  - Ilman skriptiä näkyy lomakkeen kentät ja aukiolo.
- **Liike:** ruokalistan rivit nousevat näkyviin ryhmittäin; panoraamakuvassa hidas rajauksen tarkennus vierityksessä (ei valohaloja).

### Siru – kampaamo

- **Paletti (luumu ja sahrami, ei pastelli-beige/pinkki):**
  - pohja #FBFBF9
  - teksti luumumusta #231A26
  - korostus luumu #7A3B69 (otsikkoviivat, valinnat)
  - painike sahrami #E2B33C ja tumma teksti
  - tumma osio #2B1F2E (ajanvaraus)
- **Typografia:**
  - otsikot Familjen Grotesk 600 (pyöreä, persoonallinen groteski)
  - leipäteksti Karla 400, 18–20 px
- **Hero (oma kaava: "peili"):**
  - keskitetty pystykuva (4:5) kampaamotuolista peilin edessä kaarevayläreunaisessa peilikehyksessä
  - kaari on kampaamon peilin muoto, ei koriste-ellipsi
  - yläpuolella nimi Siru normaalikokoisena otsikkona (ei jättisanaa), alapuolella aukiolo tänään ja painike "Varaa aika"
- **Rakenne:**
  1. Hero (peili).
  2. Palvelut ja esimerkkihinnat: leikkaus, värjäys, hoitokäsittely; jokaisella kesto, yhden rivin kuvaus ja esimerkkihinta.
  3. Tunnelma: kolmen kuvan sarja (työpiste, värikulhot, pesupaikka) ja yhden lauseen kuvatekstit tietona.
  4. Ajanvaraus tummassa osiossa (vuorovaikutus, alla).
  5. Aukioloajat ja sijainti.
  6. Alatunniste.
- **Vuorovaikutus: palvelun valinta ajanvarauksessa.**
  - Palvelun valinta päivittää yhteenvedon keston ja esimerkkihinnan ("Värjäys, noin 2 h, esimerkkihinta 95 €") ja näyttää vain ajat, joihin palvelun kesto mahtuu ennen sulkemista.
  - Palvelulistan rivin "Varaa tämä" vie valinnan suoraan ajanvaraukseen.
- **Liike:** peilikuvan kaari avautuu kerran sivun latautuessa (ei toistu); tunnelmakuvat liukuvat vierityksessä hieman eri tahtiin. Ei skrollijackia.

### Ahven – remonttiyritys

- **Paletti (rakennustyömaa, ei musta-lime-teknologiapohja):**
  - pohja betoninharmaa #C9CFD2 (omistaja 16.12.: pohjavärit selvästi erilaisiksi)
  - teksti tummansininen #13202B
  - korostus signaalioranssi #E8641B: painikkeet tummalla tekstillä (4,9:1); liukusäätimen kahvassa tumma #13202B-reunus, koska oranssi erottuu harmaasta vain 2,1:1 (WCAG 1.4.11 vaatii 3:1)
  - toissijainen saumaharmaa #8A949B: vain koristeviivat, ei tekstiä (2,0:1)
- **Typografia:**
  - otsikot Barlow Condensed 700 (työmaakylttien tiivis kirjain)
  - leipäteksti Barlow 400, 18–20 px
- **Hero (oma kaava: "ennen ja jälkeen"):**
  - koko leveyden ennen/jälkeen-vertailu samasta kylpyhuoneesta
  - vertailun alla nauha: nimi Ahven, "Kylpyhuoneremontit" ja painike "Pyydä tarjous"
  - Ei tekstiä kuvan päällä.
- **Rakenne:**
  1. Hero (ennen/jälkeen).
  2. Työvaiheet: purku, vedeneristys, laatoitus, kalusteet. Jokaisella esimerkkikesto ja yhden lauseen kuvaus. Työpöydällä vaaka-aikajana, puhelimella pystysuora.
  3. Työnäyte: vedeneristyksen ja saumojen lähikuvat.
  4. Toiminta-alue: kunnat listana määrittelyrivistä (ei karttakuvaa).
  5. Tarjouspyyntö: kylpyhuoneen koko m², nykytila ja toivottu aloitusaika.
  6. Alatunniste.
- **Vuorovaikutus: ennen/jälkeen-liukusäädin.**
  - Suora veto kuvasta ja kahvasta hiirellä ja kosketuksella, nuolinäppäimet, role="slider" ja aria-arvot (master-prompt: ei erillistä koristekahvaa + alapuolen input-kenttää).
  - Testi: tilannekuvat 0/25/50/75/100 %.
  - Ilman skriptiä kuvat näkyvät rinnakkain otsikoilla "Ennen" ja "Jälkeen".
- **Liike:** työvaiheiden aikajanan viiva täyttyy vierityksen mukana (yhteinen moottori); ei muuta liikettä, jotta liukusäädin on demon pääasia.

### Erojen tarkistus (vaiheen 2 portti)

| | Kuura | Siru | Ahven |
|---|---|---|---|
| Pohja | tumma talvi-ilta #18231F | valkoinen #FBFBF9 + tumma luumuosio | betoninharmaa #C9CFD2 |
| Otsikkofontti | Fraunces (serif) | Familjen Grotesk | Barlow Condensed |
| Hero-rakenne | panoraama + tietonauha | keskitetty pystykuva kaarikehyksessä | täysleveä vertailu + nauha |
| Vuorovaikutus | pöytävarauksen valitsin | palvelun valinta → kesto, hinta, ajat | ennen/jälkeen-liukusäädin |

Vaiheen 2 portti (`demo_variety.test.mjs`, ehdotus):
- demojen kesken eri pohjaväri (ΔE > 15), eri otsikkofontti ja eri hero-rakenne (`data-hero`-tunnus)
- tasan yksi `data-demo-interaction` per demo, joka toimii hiirellä, kosketuksella ja näppäimistöllä ja jolla on staattinen varaversio
- negatiiviset testit: kaksi samaa fonttia, sama hero ja demo ilman vuorovaikutusta kaatuvat.

## 3. Uudet määrittelyrivit (research.md, ehdotus hyväksyttäväksi)

Nämä ovat Kaurivon kuvitteellisten esimerkkiyritysten määrittelyjä, eivät oikeiden yritysten tietoja. Sivulla teksti viittaa riviin (`data-source="research:E…"`).

| # | Ehdotettu sisältö | Huomio |
|---|---|---|
| E4 | Kuuran aukioloajat: ti–to 16–22, pe–la 16–23, su–ma suljettu | |
| E5 | Kuuran talven ruokalista: rivien nimet ja yhden rivin kuvaukset (omistaja hyväksyy tekstit) ja esimerkkihinnat | Laajentaa riviä E2. |
| E6 | Kuuran paikkamäärä ja varattavat ajat: 40 paikkaa, varaus 30 min välein klo 16.30–20.30, seurue 1–8 | |
| E7 | Esimerkkiosoite kaikille kolmelle: "Esimerkkikatu 1, 00100 Kaupunki" | Ei oikeaa katuosoitetta, jotta sivu ei viittaa oikeaan paikkaan. |
| E8 | Sirun palveluiden kestot: leikkaus noin 45 min, värjäys noin 2 h, hoitokäsittely noin 30 min, ja yhden rivin kuvaukset | Laajentaa riviä E1. |
| E9 | Sirun aukioloajat: ti–pe 10–18, la 9–15, su–ma suljettu | |
| E10 | Ahvenen työvaiheiden esimerkkikestot: purku 2–3 pv, vedeneristys 2 pv (sis. kuivumisen), laatoitus 4–6 pv, kalusteet 1–2 pv, ja yhden lauseen kuvaukset | Laajentaa riviä E3. |
| E11 | Ahvenen toiminta-alue: 3–5 kuntaa, valitaan, kun kaupunki on päätetty | Tarvitsee omistajan päätöksen. |
| E12 | Tarjouspyynnön kentät: kylpyhuoneen koko m², nykytila (vapaa teksti), toivottu aloitus (kuukausi), yhteystiedot | |

Avoimet päätökset omistajalle:
- **Kaupunki tai alue:** pysyykö osoite yleisenä ("Kaupunki") vai valitaanko oikea kaupunki? Jos oikea, nimet Kuura, Siru ja Ahven tarkistetaan ensin, ettei samannimistä yritystä ole samalla paikkakunnalla. Muuten esimerkki voisi näyttää oikean yrityksen sivulta.
- **Ruokalistan ja palvelukuvausten tekstit:** kirjoitan ehdotukset, omistaja hyväksyy ne ennen rakentamista.

## 4. Vertailu aiempiin

- **Kaurivon oma sivu:** tumma pohja, Bricolage-otsikot, jättisana-heroja. Uusista demoista mikään ei käytä näitä.
- **Aiemmat demot:** kaikilla kolmella oli sama fonttipari ja sama osiorytmi, ja tämä suunnitelma purkaa molemmat.
- **Kielletyt kaavat** (CLAUDE.md, master-prompt) tarkistettu:
  - ei pastelli-beige/pinkkiä
  - ei kursiivisanapareja
  - ei tummaa jättiotsikkoa ja koriste-ellipsiä
  - ei jaettua split-heroa oletuksena
  - ei valohaloja kuvan päällä.
