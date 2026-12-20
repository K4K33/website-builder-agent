# Riippumaton arvio: Kaurivo "Viisto viilto" (6 sivua)

Arvioija ei rakentanut sivustoa. En lukenut raportti.md:tä, vertailu/-kansiota, aiempaa arviota (k15/arvio/) enkä lähdekansion arvio-riippumaton-2j.md:tä. Lähdekoodia luin vain index.html:n, hero.js:n, osan hero3d.js:stä, site.js:stä ja site.css:stä selvittääkseni havaittuja vikoja.

Kuvat: `/tmp/claude-0/-home-user-website-builder-agent/539300c2-ee61-53b6-97a1-9e6c0b641a17/scratchpad/k15/arvio2/shots/` (alla viittaan pelkillä tiedostonimillä tähän kansioon). Skriptit: shoot.js, hero.js, walk.js, modes.js, perf.js, ahven.js, contrast.js. Mittaukset: measure.json.

## 1. Mitä tein

- Kaikki 6 sivua leveyksillä 390 / 768 / 1440: ensimmäinen näkymä (`<sivu>-<w>-first.png`) ja koko sivu (`<sivu>-<w>-full.png`). Koska koko sivun kuva ei näytä sticky-heroa ja lazy-kuvia oikein, kävin jokaisen sivun lisäksi läpi ruutu kerrallaan 1440- ja 390-leveyksillä (`walk-*.png`, koosteet `wsheet-*.png`).
- Etusivun hero 3D päällä (swiftshader, hardwareConcurrency ja deviceMemory ohitettu arvoon 8): 0, 10, 20, 30, 40, 55, 70, 85, 100 ja 115 % heron vierityksestä sekä takaisin ylös (`hero-1440-*.png`, `hero-390-*.png`, koosteet `sheet-hero-1440.png`, `sheet-hero-390.png`).
- prefers-reduced-motion (`rm-*.png`), JavaScript pois (`nojs-*.png`), puhelinvalikko auki (`menu-390.png`), näppäimistö (`kbd-*.png`), suoritin hidastettuna 4x (perf.js).

## 2. DOM-mittaukset

| Mittari | Tulos |
|---|---|
| Vaakavieritys | Ei yhdelläkään sivulla eikä leveydellä (18/18), ei myöskään ilman JS:ää |
| Rikkinäiset kuvat | 0. Kaikki sisäiset linkit ja ../kaurivo-claude/demot/*.html vastaavat 200 |
| Konsolivirheet | 0 virhettä. 390-etusivulla 4 WebGL-varoitusta "GPU stall due to ReadPixels" (todennäköisesti swiftshaderin oma) |
| Pienin teksti | 13 px: yläpalkin sanamerkki "KAURIVO" (logo). 15 px: "Havainnekuva, kuvitteellinen yritys" (data-allow-small). Kaikki muu leipä ja listat ≥ 18 px |
| Kontrasti | Leipä 16,4:1. Tumman heron leipä rgb(179,184,192) mustalla on 9,8:1, eli kontrasti riittää, mutta teksti on harmaata |
| Pitkät ruudut | 390, 4x hidastus, 3D päällä: 1/141 ruutua yli 50 ms (0,7 %). Heikon laitteen julisteversio: 0 %. Mitattu konttiympäristössä, ei oikealla puhelimella |
| Nimettömät linkit tai painikkeet | 0 |
| Reduced motion | `.static`, 3D ei lataudu, kaikki teksti näkyy (opacity < 0.5: 0 kpl) |
| Ilman JS:ää | Kaikki teksti ja kuvat näkyvät, logo näkyy, valikkopainike näkyy 390:llä mutta ei toimi (valikko on `hidden`). Navigaatio löytyy silti alatunnisteesta |
| Puhelinvalikko | aria-expanded vaihtuu, fokus siirtyy ensimmäiseen linkkiin, Esc sulkee ja palauttaa fokuksen painikkeeseen |
| Näppäimistö | Fokusrengas näkyy (3 px). Etusivulla Tab osuu kuitenkin näkymättömään linkkiin, ks. vika M3 |

## 3. Suunnittelijan arvio

**Ensivaikutelma 5 sekunnissa.** Tämä toimii 1440- ja 390-leveyksillä. Otsikko "Näe uusi sivusi ennen kuin päätät." ja lause "Teemme ilmaisen demon…" kertovat heti, mitä yritys tekee, ja "Pyydä demo" on ainoa painike. Tiivistetty, korkea otsikkofontti ja viisto sininen viiva tekevät sivusta tunnistettavan. 768-leveydellä ensimmäinen näkymä hajoaa: teksti on ylhäällä vasemmalla, pieni laatta alhaalla oikealla ja niiden välissä noin 250 px tyhjää mustaa (index-768-first.png).

**Palkki- ja korttirytmi.** Kolmen kortin rivejä tai kortti/lohko-toistoa ei ole. Kysymyslistat ovat ohuilla viivoilla eroteltuja rivejä eivätkä kortteja. Palvelut ja Hinnat alkavat kuitenkin molemmat samanlaisella täysleveällä tummalla palkilla (sheet-first-1440.png), mikä on lähellä palkkia ja heikentää sivujen erottuvuutta.

**AI-vaikutelma: 4/10** (0 = ei lainkaan, 10 = selvä generoitu malli).
- Vähentää: oma graafinen ajatus (viilto, josta tulee K-logon haara), tiukka kahden sävyn paletti, ei pastelleja, ei koristeympyröitä eikä serif-italic-pareja. Lisäksi sivu sanoo rehellisesti, ettei sillä ole referenssejä.
- Lisää:
  - Melkein jokainen otsikko on sama kaava: lyhyt iskulause, joka päättyy pisteeseen. Niissä on myös vastakohtapareja ("Demo ensin. Päätös sitten.", "Demo ensin. Tarjous vasta sen jälkeen.", "Kerro, mitä teet. Me teemme demon.", "Sama yritys, uusi sivu.").
  - "Ei sido sinua mihinkään" toistuu kolmesti.
  - Musta, luunvalkoinen ja yksi sähkönsininen korosteväri on tuttu "tech-studio"-pohja.
  - Sirun kaarioven ja tuolin kuva on selvästi generoidun näköinen.

**Kuvien terävyys ja rajaus.** Ahvenen kylpyhuone- ja purkukuvat sekä Kuuran mökkipöytä ovat teräviä ja hyvin rajattuja (ahven-1440.png). Heron 3D-laatta on lepotilassa (crop-390-slab.png) siisti mutta hieman pehmeä. Alussa lasipinta polttaa valkoiset puhki: "Tänään auki 10–18" ei erotu, ja kuva näyttää sumealta (crop-390-slab0.png, index-1440-first.png). Kuvat paljastuvat viiveellä, ja tavallisella vieritysnopeudella näkyy noin sekunnin ajan tyhjä harmaa laatikko (walk-index-390-03.png, walk-index-1440-03.png, walk-yhteys-390-02.png).

**Typografia.** Tiivistetty otsikkofontti ja geometrinen leipäteksti toimivat hyvin yhdessä, ja leipä on ≥ 18 px. Yksittäisiä huomioita:
- Hinnat-sivun "Lopullinen hinta selviää demon jälkeen." on 1440-leveydellä kapeassa sarakkeessa neljällä rivillä, ja oikealla puolella on tyhjää (wsheet-hinnat-1440.png).
- Hinnat-sivun H1 on pelkkä "990 €".

**Copy.** Suomi on enimmäkseen luontevaa ja yrityksen ääntä ("Luemme nykyisen sivusi ja selvitämme, mitä asiakkaasi etsivät."). Ristiriita: Palvelut-sivun mukaan laajempaan sivustoon kuuluu "tarjouspyyntö tai ajanvaraus", mutta Hinnat-sivun mukaan ajanvaraus on lisätoiminto, joka hinnoitellaan erikseen. Myös laajemman sivuston kuvaus vaihtelee ("työnäytteet ja oma päivitys" vs. "työnäytteet ja tarjouspyyntö tai ajanvaraus").

**Keksityt väitteet.** Henkilöitä, arvosteluja, asiakaslogoja tai referenssejä ei ole. Kaikki esimerkkiyritysten kuvat on merkitty "Havainnekuva, kuvitteellinen yritys", ja alatunniste toistaa merkinnän. Kaksi asiaa jää avoimeksi:
- Hinnoista (990 €, 1 900–3 500 €, 10–30 €/v, 5–20 €/kk) en pysty tarkistamaan, ovatko ne omistajan vahvistamia.
- Väite "suomalainen itsenäinen verkkosivustudio" kuuluu myös omistajan vahvistettavaksi.

**Liike.** Hyvää:
- Vieritys on natiivi, eikä heroa voi kelata taaksepäin: palkki pysyy `landed` myös palattaessa ylös.
- Viiva lentää yläpalkin K-haaraksi kerran ja laskeutuu 55 %:n kohdalla.
- Teksti ilmestyy kerran, eikä K peitä tekstiä yhdessäkään kehyksessä.
- Hintojen laskuri on toteutettu niin, että lopullinen arvo on HTML:ssä.

Ongelmat:
- Tarina "vanha sivu vaihtuu uuteen" ei välity. Uusi Sirun sivu on lasilaatassa edessä jo 0 %:n kohdalla, ja vanhaa näkyy vain kaistale vasemmalla (hero-1440-000.png).
- Heron puolivälissä on tyhjiä hetkiä: 30–40 % 1440:llä ei ole yhtään tekstiä, vain laatta ja irrallinen viiva (hero-1440-040.png). 390:llä irrallinen musta kolmio jää tyhjälle vaalealle ruudulle (hero-390-030.png), ja 40 %:ssa vasemmassa yläkulmassa leijuu lyhyt viivanpätkä (hero-390-040.png).
- Reduced motion -versio on kunnollinen staattinen lopputila. Siinä Sirun uusi sivu näkyy kahdesti peräkkäin, julisteessa ja sen alla (sheet-rm-nojs.png).

**Yhteydenottopolku.** Selkeä: "Pyydä demo" vie jokaiselta sivulta lomakkeeseen, jossa on näkyvät labelit, pakolliset kentät ja tietosuojan hyväksyntä. Sähköpostiosoite on myös näkyvissä. Lomake avaa sähköpostiohjelman (mailto). Jos laitteessa ei ole sähköpostisovellusta, painike ei tee mitään eikä anna palautetta.

**Sivujen erottuvuus.** Jokaisella sivulla on oma ensimmäinen näkymä: 3D-viilto, palvelulista, prosessiviiva, hintaluvut, lomake ja selosteen otsikko. Toistoa kuitenkin on:
- Prosessi-sivun heron viiva, jonka varrella ovat Kartoitus, Demo, Tarjous ja Julkaisu, on lähes sama kuin etusivun vaiheviiva.
- Sirun vanha/uusi-kuva toistuu heron lisäksi Prosessi- ja Yhteys-sivulla.
- Palvelut- ja Hinnat-sivun yläosa on sama tumma palkki.

**Saavutettavuus.** Hyvää: ohituslinkki, otsikoiden aria-labelledby, alt-tekstit, fokusrengas, valikon aria-expanded ja Esc-näppäin. Ongelmat:
- Etusivun DOM:ssa H2 "Sama yritys, uusi sivu." tulee ennen H1:tä, joten ruudunlukija kuulee lopputuloksen ensin.
- Tab vie latauksen jälkeen ensin näkymättömään linkkiin "Avaa Sirun demo", joka on mustan puolikkaan alla (kbd-hidden-link-1440.png). Fokus on tällöin näkymätön.
- Hinnat-sivun H1 "990 €" ei kerro sivun aihetta.

## 4. Rubriikki (0–5, läpäisy: jokainen ≥ 4 ja kokonaisuus KYLLÄ)

| Kohta | Pisteet | Perustelu |
|---|---|---|
| authenticity | 3 | Ahvenen ja Kuuran kuvat menevät puhelimella aidosta valokuvasta. Heron laatta on selvästi CG ja alussa ylivalottunut (crop-390-slab0.png), ja Sirun kuva näyttää generoidulta. Heroa ei ole tarkoitettu valokuvaksi, joten kohta pätee vain osittain |
| physical_plausibility | 3 | Uusi lasilaatta leijuu tyhjässä vanhan "teräslevyn" edessä, ja vanhan sivun halkeaminen jää laatan taakse piiloon. Irrallinen musta kolmio 390:llä 30 %:n kohdalla ei ole yhteydessä mihinkään (hero-390-030.png) |
| reads_as_work | 2 | Muutos ei näytä työltä: uusi sivu on valmiina näkyvissä jo ensimmäisessä kehyksessä, ja vieritys vain liu'uttaa mustat puolikkaat pois ja suoristaa laatan. Vanhan sivun muuttumista uudeksi ei nähdä |
| rhythm | 3 | Alku (0–10 %) ja loppu (55–100 %) ovat luettavia lepokehyksiä. Välissä (30–40 %) ruutu on 1440:llä yli 70 % tyhjä ilman tekstiä, ja 390:llä jää irtopaloja. Hidas–nopea–hidas toteutuu, mutta keskivaihe on tyhjä |
| mobile_performance | 3 | Mitattu 4x hidastuksella: 0,7 % pitkiä ruutuja (raja < 10 %), eli mitattu osa läpäisee. Rubriikki vaatii myös oikean puhelimen ennen asiakaskäyttöä, enkä pystynyt tekemään sitä. Nousee 4–5:een, jos puhelintesti onnistuu |
| accessibility | 3 | Reduced motion, ohituslinkki, teksti DOM:ssa, alt-tekstit sekä JS- ja WebGL-varaversio ovat kunnossa. Pisteitä laskevat näkymätön fokusoitava linkki heron alla, otsikkojärjestys H2 ennen H1:tä ja ilman JS:ää toimimaton valikkopainike |
| company_specific | 4 | Ääni, lupaus (demo ensin) ja viilto-K-logo ovat selvästi Kaurivon omia. Pisteitä laskevat toistuvat iskulauseotsikot ja yleinen tumma tech-paletti |

**Kokonaisuus: EI.** Viisi kohtaa jää alle 4:n. Lisäksi tietosuojaseloste on keskeneräinen.

**Kokonaisarvosana: 6/10.** Pohja on vahva: selkeä viesti, oma logo-idea, siisti tekniikka, ei keksittyjä referenssejä, saavutettavuuden perusta ja sujuva suorituskyky. Heron tarina ja keskivaiheen tyhjyys, keskeneräinen tietosuoja ja hintasivun ristiriidat pitävät kuitenkin julkaisutason alapuolella.

## 5. Viat vakavuusjärjestyksessä

### Kriittinen

**K1. Tietosuojaseloste on luonnos.**
- Sivu ja leveys: tietosuoja.html, kaikki leveydet.
- Kuva: tietosuoja-390-full.png (tekstit avautuvien kysymysten sisällä).
- Mitä: Johdanto sanoo "Luonnos omistajan tarkistettavaksi", ja avautuvissa vastauksissa on neljä kohtaa "[Omistaja täydentää: …]": rekisterinpitäjä ja Y-tunnus, käsittelyn peruste, sähköpostipalvelu ja säilytysaika. Lomake viittaa tähän sivuun.
- Korjaus: Omistaja täydentää tiedot ja luonnosrivi poistetaan. Siihen asti julkaisu on HOLD.

### Merkittävä

**M1. Heron tarina ei välity.**
- Sivu ja leveys: index, 1440 / 390 / 768.
- Kuvat: hero-1440-000.png, crop-390-slab0.png.
- Mitä: Uusi sivu on edessä jo ennen vieritystä, ja vanha sivu näkyy vain kaistaleena takana.
- Korjaus: Aloita vanha sivu edessä ja kokonaan näkyvissä, ja anna uuden paljastua viillon kohdalta, kun puolikkaat erkanevat. Toinen vaihtoehto on vaihtaa laattojen järjestys, niin että vanha on edessä ja halkeaa, ja uusi on takana.

**M2. Tyhjät välikehykset herossa.**
- Sivu ja leveys: index, 1440 ja 390.
- Kuvat: hero-1440-030.png, hero-1440-040.png, hero-390-030.png, hero-390-040.png.
- Mitä: 1440:llä 30–40 %:n kohdalla ei näy tekstiä ja ruutu on yli 70 % tyhjä. 390:llä tyhjälle ruudulle jää irtonainen musta kolmio ja leijuva viivanpätkä.
- Korjaus: Tuo "Sama yritys, uusi sivu." sisään jo noin 30 %:ssa, häivytä tai leikkaa puolikkaiden jäänteet ruudun reunaan, ja lyhennä 390:llä heron vieritysmatkaa tai lennon alkua.

**M3. Näkymätön fokus ja otsikkojärjestys.**
- Sivu ja leveys: index, kaikki leveydet.
- Kuva: kbd-hidden-link-1440.png.
- Mitä: "Avaa Sirun demo" (.under) saa fokuksen ensimmäisenä, vaikka se on mustan puolikkaan alla, ja H2 tulee DOM:ssa ennen H1:tä.
- Korjaus: Lisää `.under`-elementille `inert` ja poista se, kun luokka `in` lisätään, tai siirrä `.under` DOM:ssa `.half.a`:n jälkeen.

**M4. Kuvat paljastuvat viiveellä, ja tyhjä harmaa laatikko näkyy noin sekunnin.**
- Sivu ja leveys: index (Ahven), yhteys (Siru), 390 ja 1440.
- Kuvat: walk-index-390-03.png, walk-index-1440-03.png, walk-yhteys-390-02.png. Vertaa ahven-1440.png, jossa kuva näkyy 4 sekunnin odotuksen jälkeen.
- Korjaus: Käytä `loading="eager"` tai isompaa rootMarginia (esim. 0px 0px 50% 0px) ja käynnistä clip-paljastus vasta `img.decode()`:n jälkeen. Älä näytä padin harmaata taustaa ennen kuvaa.

**M5. Hinnat ja palvelut ovat ristiriidassa, ja hintojen lähde on tarkistamatta.**
- Sivu ja leveys: palvelut ja hinnat, kaikki leveydet.
- Kuvat: wsheet-palvelut-1440.png, wsheet-hinnat-1440.png.
- Mitä: Palvelut-sivulla ajanvaraus kuuluu laajempaan sivustoon, Hinnat-sivulla se on lisätoiminto.
- Korjaus: Yhtenäistä kuvaus. Omistaja vahvistaa kirjallisesti kaikki luvut: 990 €, 1 900–3 500 €, 10–30 €/v ja 5–20 €/kk. Ilman vahvistusta HOLD.

**M6. Linkit toiseen kansioon (../kaurivo-claude/demot/…).**
- Sivu: index ja palvelut.
- Mitä: Linkit toimivat paikallisesti, mutta katkeavat, jos sivusto julkaistaan omana kokonaisuutenaan.
- Korjaus: Kopioi demot sivuston sisään tai käytä lopullisia absoluuttisia osoitteita. Tarkista ennen julkaisua demo_origin_gate- ja release_safety-tarkistuksilla.

**M7. 768-leveyden hero on hajanainen.**
- Sivu: index, 768.
- Kuva: index-768-first.png.
- Mitä: Laatta on pieni ja jää alakulmaan, ja keskellä on noin 250 px tyhjää.
- Korjaus: Käytä 768–1049 px:llä puhelimen pinottua asettelua ja laatan koko leveyttä.

**M8. Otsikoiden kaava ja vastakohtaparit.**
- Sivu: kaikki.
- Mitä: "Demo ensin. Päätös sitten.", "Demo ensin. Tarjous vasta sen jälkeen.", "Kerro, mitä teet. Me teemme demon." ja muut kahden lauseen iskut. Lisäksi "ei sido mihinkään" toistuu 3 kertaa.
- Korjaus: Kirjoita 2–3 otsikkoa tavallisiksi väitelauseiksi, jotka kertovat tietyn asian (esim. Prosessi: "Näin demo syntyy viikossa", jos aikataulu pitää paikkansa). Jätä "ei sido" yhteen paikkaan.

### Pieni

**P1. Hinnat-sivun H1 on "990 €".**
- Kuva: hinnat-1440-first.png.
- Korjaus: Lisää näkyvä tai ruudunlukijalle tarkoitettu otsikko "Hinnat", ja tee luvuista sen alaisia.

**P2. Heron alkukuva on ylivalottunut.**
- Sivu ja leveys: index, 390 ja 1440.
- Kuva: crop-390-slab0.png.
- Mitä: Lasin heijastus pesee sivun valkoiset puhki, ja alarivin teksti katoaa.
- Korjaus: Pienennä faceEnv-arvoa alkuasennossa, tai rajaa heijastus reunoihin.

**P3. Pientä tai harmaata tekstiä.**
- Mitä: Kuvateksti "Havainnekuva…" on 15 px ja yläpalkin sanamerkki 13 px. Tumman heron leipä on harmaa rgb(179,184,192), ja kuvateksti vaalenee hetkeksi lähes näkymättömäksi värisiirtymän aikana (hero-390-030.png).
- Korjaus: Kuvateksti 18 px. Tumman alueen leipä samalla luunvalkoisella kuin muu teksti. Poista `.mark`-elementin värisiirtymä tai ajoita se niin, ettei välivaihe jää näkyviin.

**P4. Toistuvia elementtejä.**
- Mitä: Prosessi-sivun hero on lähes sama kuin etusivun vaiheviiva. Sirun vanha/uusi-kuva toistuu Prosessi- ja Yhteys-sivulla (wsheet-prosessi-1440.png, wsheet-yhteys-1440.png). Palvelut- ja Hinnat-sivun yläosa on sama tumma palkki (sheet-first-1440.png).
- Korjaus: Anna Prosessi-sivun heroon oma kuva-aihe, poista Siru Yhteys-sivulta tai vaihda se toiseen esimerkkiin, ja anna Hinnat-sivulle vaalea pohja.

**P5. Valikkopainike ei toimi ilman JS:ää.**
- Leveys: 390.
- Kuva: nojs-index-390-full.png.
- Korjaus: Piilota `.burger` ja näytä `.sheet`-linkit tavallisena listana, kun `html` ei ole `.js`.

**P6. Lomake toimii vain mailto-linkillä.**
- Sivu: yhteys.
- Mitä: Ilman sähköpostisovellusta painike ei tee mitään eikä anna palautetta.
- Korjaus: Kerro painikkeen jälkeen esim. "Jos sähköposti ei auennut, kopioi osoite hello@kaurivo.com", tai lisää kopioi-painike.

**P7. Hinnat-sivulla kapea sarake.**
- Leveys: 1440.
- Kuva: wsheet-hinnat-1440.png.
- Mitä: "Lopullinen hinta selviää demon jälkeen." neljällä rivillä kapeassa sarakkeessa.
- Korjaus: Levennä saraketta niin, että otsikko mahtuu kahdelle riville.

**P8. Reduced motion -versiossa Siru näkyy kahdesti peräkkäin.**
- Kuva: rm-index-1440-full.png.
- Korjaus: Staattisessa tilassa näytä julisteessa vanha sivu ja alla uusi.

## 6. Mitä en pystynyt tarkistamaan

- **Oikea puhelin ja oikea GPU.** 3D renderöitiin swiftshaderilla. Kuvanlaatu, ruutunopeus ja ReadPixels-varoitukset voivat poiketa oikeasta laitteesta.
- **Hintojen ja yritystietojen alkuperä.** En voi tarkistaa, ovatko hinnat omistajan vahvistamia (raporttia en lukenut).
- **Linkitetyt demot.** En arvioinut ../kaurivo-claude/demot/*.html-sivujen sisältöä, vain että ne vastaavat 200.
- **Ruudunlukija.** Testasin vain rakenteen ja nimet DOM:sta, en oikeaa ruudunlukijaa (VoiceOver tai NVDA).
- **Safari ja Firefox.** Testasin vain Chromiumilla.
- **Julkaisutarkistukset.** demo_origin_gate- ja release_safety-tarkistuksia ei ajettu. Julkaisu on HOLD, kunnes niistä on näyttö.
- **Kuvien käyttöoikeudet.** En pystynyt tarkistamaan niitä.
- **Hintalaskurin animaatio.** Hintojen laskuri on koodissa (site.js, data-count). En kuvannut animaation välivaiheita.
