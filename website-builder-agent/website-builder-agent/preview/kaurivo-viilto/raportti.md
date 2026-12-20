# Kierros 15 – Viisto viilto, vaihe 2e: heikon laitteen varmistus, tunnushetki, nav_menu-selvitys

Tila: **HOLD.** Ei julkaisua. Portteja ei muutettu. Riippumatonta arviota ei tehty.

## 1. Mitä tehtiin
- **3D pysyy kaikilla laitteilla, myös puhelimella.** Kompromissia (3D vain työpöydälle) ei toteutettu.
- **Heikon laitteen varmistus `hero.js`:ään.** 3D:tä ei ladata, ja juliste jää näkyviin, jos jokin näistä pitää:
  - `navigator.deviceMemory` ≤ 4;
  - `navigator.hardwareConcurrency` ≤ 4;
  - `navigator.connection.saveData` on päällä;
  - `prefers-reduced-motion` (tämä palaa jo ennen 3D-koodia staattiseen tilaan).
  - Silloin sivu saa merkinnän `data-gl="weak"`, ja three.js:ää tai `hero3d.js`:ää ei pyydetä lainkaan.
  - Puuttuva arvo ei tarkoita heikkoa laitetta. Safari ja Firefox eivät kerro `deviceMemory`-arvoa, joten niillä ratkaisee ydinmäärä ja säästötila.
  - Ilman 3D:tä toimii sama juliste kuin ennenkin: avautumisen jälkeen se vaihtuu uuteen sivuun (`poster-uusi-*.webp`).
- **K:n lento on merkitty tunnushetkeksi** (`parts/index-hero.html`, lentävä viiva):
  - `data-signature="viilto lentää yläpalkin K-logoksi"`;
  - `data-depicts="logo: viilto irtoaa herosta ja lentää yläpalkin K-haaraksi"`;
  - sivut generoitu uudelleen (`gen.py`). Merkintä on vain etusivulla, kerran.
- **Pakkaus:** ei toteutettu, julkaisuohje kohdassa 5.

## 2. Mitä havaittiin
- **Ehto "≤ 4" rajaa paljon puhelimia pois 3D:stä.**
  - Chrome Androidilla `deviceMemory` on pyöristetty ja enintään 8. Monet keskitason puhelimet ilmoittavat 4, osa ytimistään 4.
  - Safari ilmoittaa ydinmäärän rajattuna. Osa iPhoneista voi siksi jäädä julisteelle (ei mitattu oikeilla laitteilla).
  - Ehto on tehty pyydetysti. Jos 3D:n halutaan näkyvän useammalla puhelimella, rajaksi voi myöhemmin vaihtaa ≤ 2 (aiempi arvo). Se on omistajan päätös.
- **nav_menu-portin kaatuminen: sivun vika, jonka portti raportoi huonosti.**
  - Portti kaatuu virheeseen `getComputedStyle … parameter 1 is not of type 'Element'`.
  - Syy: valikkopainike `<button class="burger" …>Valikko</button>` on pelkkä tekstipainike ilman svg-ikonia.
  - Portin apufunktio `__iconColor` etsii painikkeesta svg:tä (`svg path, svg line, svg rect` tai `svg`). Kun sitä ei ole, se saa `null`in ja kaatuu.
  - Sivun vika: portin sääntö N2 vaatii hampurilaispainikkeelta piirretyn ikonin (svg), ja N4 vaatii ikonin vaihtuvan avattaessa (viivat → X). Viilto-sivu ei täytä tätä, joten portti olisi joka tapauksessa FAIL.
  - Portin heikkous: puuttuva svg pitäisi raportoida FAIL-rivinä (N2), ei kaatumisena, koska kaatuminen piilottaa muut tarkistukset (N1, N4–N6). Porttia ei muutettu.
  - Korjaus sivulle olisi pieni: lisätään painikkeeseen svg-ikoni (kaksi viivaa, avattuna X) tekstin "Valikko" viereen. Ei tehty, koska sitä ei pyydetty. Odottaa päätöstä.
- **Kuuran varauskuva** (`kuura-varaus.webp` palvelut-sivulla "toiminnot" ja hinnat-sivulla "yksilöllinen") on demon oma lomakekuva. Siksi no_forms kaatuu kahdesti. Myös `kuura-ruoka.webp` on demon käyttöliittymää (ruokalista ja hinnat), joten se ei käy korvaajaksi. Ehdotus kohdassa 5.

## 3. Mitä testattiin
- **Heikon laitteen matriisi**, Playwright, WebGL päällä (swiftshader), 390 ja 1440. Laitteen arvot asetettiin `addInitScript`illä. Tulos: **12/12 PASS**.

| Tila | 3D-pyyntö | data-gl | Canvas | Juliste näkyy | Juliste vaihtuu uuteen sivuun |
|---|---|---|---|---|---|
| Vahva 8 Gt / 8 ydintä | kyllä | ready | kyllä | 3D:n alla | – |
| deviceMemory 4 | ei | weak | ei | kyllä | kyllä |
| hardwareConcurrency 4 | ei | weak | ei | kyllä | kyllä |
| saveData | ei | weak | ei | kyllä | kyllä |
| Reduced motion | ei | – (staattinen) | ei | kyllä | ei (staattinen juliste, uusi sivu edessä) |
| deviceMemory puuttuu (Safari), 8 ydintä | kyllä | ready | kyllä | 3D:n alla | – |

  - Ensimmäinen ajo kaatui kaikilla: uusi muuttuja `n` oli jo käytössä `hero.js`:ssä, ja koko skripti kaatui syntaksivirheeseen. Muuttuja nimettiin uudelleen (`nav`) ja `node --check` ajettiin ennen uutta ajoa. Virhe ei päätynyt committiin.
  - Testiskripti: scratchpadin `k15/g5/heikko.js` (ei repossa).
- **signature-portti** kuudelle sivulle: **ALL PASS**. S1 löytää yhden tunnushetken (index.html), S2 sekä aiheen että depicts-kuvauksen.
- **Täydet portit mittarina** uudelle versiolle (samat argumentit kuin `run_gates.mjs`, porttikoodiin ei koskettu):

| Portti | PASS / FAIL nyt | 2d:ssä | Muutos |
|---|---|---|---|
| signature | 3 / 0 | 0 / 1 | korjautui |
| page_rules | 1661 / 82 | 1661 / 82 | sama |
| hero_dna | 76 / 27 | 76 / 27 | sama |
| experience | 241 / 162 | 241 / 162 | sama |
| layout_rules | 68 / 5 | 68 / 5 | sama |
| design_notes | 11 / 12 | 11 / 12 | sama |
| no_forms | 22 / 2 | 22 / 2 | sama (Kuuran varauskuva) |
| load | 24 / 0 | 24 / 0 | sama |
| composition | 790 / 54 | 790 / 54 | sama |
| typography_hierarchy | 575 / 66 | 575 / 66 | sama |
| page_hierarchy | 220 / 76 | 220 / 76 | sama |
| details | 66 / 0 | 66 / 0 | sama |
| nav_menu | kaatuu | kaatuu | sama, syy kohdassa 2 |
| decor_shadow | 24 / 0 | 24 / 0 | sama |
| text_stage | 282 / 36 | 282 / 36 | sama |
| proof | 18 / 0 | 18 / 0 | sama |
| demo_shots | 0 / 0 | 0 / 0 | ei demokuvia tarkistettavana |

  - Tunnushetken merkintä ei lisännyt experience-portin hylkäyksiä (162 kuten ennen).

## 4. Mitä jäi tekemättä
- Pakkausta ei toteutettu (pyynnön mukaan).
- nav_menu-korjaus (svg-ikoni valikkopainikkeeseen) odottaa päätöstä.
- Kuuran kuvaa ei vaihdettu, vain ehdotus.
- Testit ajettiin Chromiumilla emuloiduilla laitearvoilla. Oikeilla puhelimilla tai Safarilla ei testattu.
- Riippumatonta arviota ei tehty.

## 5. Suositukset
- **Julkaisuohje: pakkaus tuotantoon.**
  - Palvelin pakkaa tekstitiedostot: `js`, `mjs`, `css`, `html`, `svg`, `json`. Brotli ensisijainen, gzip varalle (`Content-Encoding` ja `Vary: Accept-Encoding`).
  - Kuvia (`webp`) ja fontteja (`woff2`) ei pakata uudelleen, ne ovat jo pakattuja.
  - Mitattu gzip -9 (brotli on yleensä 15–20 % pienempi, sitä ei mitattu, koska työkalua ei ole asennettu):
    - three.module.min.js 655 kt → 162 kt;
    - hero3d.js 8,3 → 3,4 kt; hero.js 7,0 → 3,1 kt; site.css 15,4 → 4,8 kt; site.js 8,5 → 3,5 kt; index.html 7,4 → 2,5 kt.
  - Lisäksi pitkä välimuisti versioiduille tiedostoille (`vendor/`, `img/`): `Cache-Control: public, max-age=31536000, immutable`.
  - Tarkistus julkaisun jälkeen: `curl -sI -H 'Accept-Encoding: br, gzip' <osoite>/vendor/three.module.min.js` näyttää `content-encoding`-rivin.
- **Kuuran varauskuva, ehdotus:**
  - Korvataan `kuura-varaus.webp` molemmilla sivuilla Kuuran demon kuvalla `kuura-ikkunapoyta.webp` (tekoälyllä tehty kuvitettu valokuva, sama kuin demossa): katettu kahden hengen pöytä kynttilällä talvi-ikkunan ääressä. Ei käyttöliittymää, ei lomaketta, ei tekstiä.
  - Kuva kertoo varauksen tuloksen (pöytä odottaa) eikä lomaketta. Teksti ja linkki "Kokeile pöytävarausta" vievät edelleen demon varausosioon, joten toiminnon voi kokeilla itse.
  - Merkintä "Havainnekuva, kuvitteellinen yritys" säilyy. Kuva on 54 kt (1493 × 640), raja alittuu.
  - Kuvateksti esimerkiksi: "Pöytävaraus: kävijä valitsee päivän ja henkilömäärän, ravintola saa varauksen." (vain jos kuvatekstiä tarvitaan, portti i).
  - Hinnat-sivulla vaihtoehtona on jättää kuva kokonaan pois: osio on lyhyt ehtolause, ja ilman kuvaa se on rauhallisempi.
  - Odottaa hyväksyntää.
- **nav_menu:** jos hampurilaisvalikon portti halutaan läpi, lisätään valikkopainikkeeseen svg-ikoni. Pieni muutos.

---

# Kierros 15 – Viisto viilto, vaihe 2d: tumma teksti, K-lento, latausmittaus, täydet portit

Tila: **HOLD.** Ei julkaisua. Portteja ei muutettu. Riippumatonta arviota ei tehty.

## 1. Mitä tehtiin
- **Omistajan päätökset kirjattu:**
  - väri A `#e9ebed` on käytössä;
  - fonttien vaihtoehto 1 kirjattu `fonts/README.md`:hen: ladataan julkaisuvaiheessa Fontsharesta;
  - paikallinen kopio on gitignoratussa kansiossa (`*.woff2`), ei repossa.
- **Leipäteksti tummaksi:**
  - `--lead-b` on nyt `#0b0c0e`, eli sama musta kuin otsikoissa;
  - koskee johdantoja, UKK-vastauksia, listoja, alatunnistetta ja lomakkeen ohjetta;
  - lomakkeen kenttien nimet nostettu 17 px:stä 18 px:iin.
- **Uusi tarkistin `tools/teksti.js`** (vaaleat osiot, 4 leveyttä, 6 sivua):
  - koko vähintään 18 px leveillä ja vähintään 17 px puhelimessa ja tabletilla;
  - värin luminanssi enintään 0,012, eli tumma;
  - poikkeuksena vain "Havainnekuva, kuvitteellinen yritys".
- **Ilman 3D:tä** juliste vaihtuu avautumisen jälkeen uuteen sivuun (`img/poster-uusi-*.webp`, ladataan vasta silloin). Aiemmin juliste näytti vielä vanhan levyn otsikon "Sama yritys, uusi sivu" vieressä.

## 2. Mitä havaittiin
- **K-haaran lento toteutuu**, mitattu 1440 ja 390:
  - Viiva irtoaa heron viillosta noin 40 %:n kohdalla heron vierityksestä.
  - Se lentää yläpalkin K-haaran kohdalle: viivan päät 87,43 → 115,20 osuvat haaran laatikkoon 87,20–120,43.
  - Palkki saa luokat `landed pop` ja poksahdus soi kerran.
  - Ylös vieritys ja uusi alas vieritys eivät toista poksahdusta: animaatiolaskuri pysyy 1:ssä.
  - Reduced motion: logo ilmestyy palkkiin ilman lentoa ja poksahdusta, kun sanamerkki poistuu näkyvistä (koodi tarkistettu, ei erikseen kuvattu).
- **Lataus, kuristettu** (150 ms RTT, 1,6 Mbit/s, CPU 4x, paikallinen palvelin ilman pakkausta):

| Sivu | Leveys | FCP | LCP | Ensilataus (load) | Kaikki 1,5 s jälkeen | 3D valmis |
|---|---|---|---|---|---|---|
| Etusivu ilman 3D:tä | 390 | 756 ms | 756 ms | 89 kt | 131 kt | – |
| Etusivu + 3D | 390 | 728 ms | 728 ms | 89 kt | 841 kt | 6,4 s |
| Etusivu ilman 3D:tä | 1440 | 808 ms | 832 ms | 105 kt | 147 kt | – |
| Etusivu + 3D | 1440 | 796 ms | 812 ms | 105 kt | 856 kt | 6,6 s |
| Hinnat | 390 / 1440 | 596 / 588 ms | 596 / 588 ms | 69 kt | 111 kt | – |
| Palvelut | 390 / 1440 | 580 / 596 ms | 1448 / 1500 ms | 72 kt | 159 kt | – |

  - 3D ei hidasta ensinäkymää: se latautuu vasta `load`-tapahtuman jälkeen, ja juliste näkyy siihen asti.
  - 3D tuo kuitenkin noin 710 kt lisää. Tästä three.js on 655 kt pakkaamattomana ja 162 kt gzipattuna. Tekstuurit ovat 37–91 kt.
  - Tuotannossa gzip- tai brotli-pakkauksella lisä on noin 210–260 kt.
- **Kompromissiehdotus** (ei toteutettu, odottaa päätöstä):
  1. Tuotantopalvelimelle brotli/gzip (pakollinen joka tapauksessa).
  2. 3D vain leveillä näytöillä ja hiirellä (`pointer:fine` ja leveys ≥ 900 px). Puhelin saa kaksi julistetta (noin 22 kt) ja säästää noin 700 kt.
  3. Myöhemmin karsittu three.js-koonti (vaatii rakennustyökalun, eli npm-asennuksen luvalla), arviolta 90–120 kt gzip.

## 3. Mitä testattiin (lopullinen versio, porttikoodi muuttamatta)
- **`tools/teksti.js`:** PASS, 512 tekstisolmua, 0 virhettä.
  - Negatiivinen testi: vanhalla harmaalla `#3a3e45` ja 16 px:n kenttänimillä FAIL, 208 virhettä.
- **Päällekkäisyys:** PASS, 4 424 mittausta, nolla päällekkäisyyttä.
- **K-lento:** mitattu vieritysaskelin 1440 ja 390, sekä kuvasarja.
- **Lataus:** `tools/lataus.js`, taulukko yllä.
- **Täydet portit** mittarina (6 sivua, samat argumentit kuin `run_gates.mjs`):

| Portti | PASS | FAIL | Huomio |
|---|---|---|---|
| page_rules | 1661 | 82 | |
| hero_dna | 76 | 27 | yhteys/tietosuoja-heroilla ei syvää DNA:ta, ei `--role-*`-tokeneita, `data-relates` puuttuu liitoskuvilta |
| experience (a–l, 6 leveyttä) | 241 | 162 | b 66, d 36, e 24, k 36 (k: heron ja lopetuksen viivat, kuten ennakoitu) |
| layout_rules | 68 | 5 | A3: teksti luunvalkoisella kolmiolla luetaan tummaksi taustaksi (pseudo-elementti, väärä hälytys) |
| design_notes | 11 | 12 | design-notes.md puuttuu tältä esikatselulta |
| no_forms | 22 | 2 | kuura-varaus.webp (Kuuran varauslomakkeen kuva) palveluissa ja hinnoissa |
| load | 24 | 0 | |
| composition | 790 | 54 | |
| typography_hierarchy | 575 | 66 | |
| page_hierarchy | 220 | 76 | |
| details | 66 | 0 | |
| nav_menu | – | – | portti kaatui: `getComputedStyle` sai elementin tilalle tyhjän arvon. Tulosta ei saatu. |
| decor_shadow | 24 | 0 | |
| text_stage | 282 | 36 | |
| signature | 0 | 1 | `data-signature`-hetkeä ei ole merkitty |
| proof | 18 | 0 | |
| demo_shots | 0 | 0 | ei demokuvia `img/shots` |

  - Vertailu edelliseen ajoon ei ole suora: nyt mukana on myös tietosuoja ja run_gatesin täydet leveydet.

## 4. Mitä jäi tekemättä
- 3D-kompromissia ei toteutettu (odottaa päätöstä).
- nav_menu-portin kaatumisen syytä ei selvitetty: porttiin ei kosketa.
- Porttien FAIL-kohtia ei korjattu tällä kierroksella; tehtävä oli mitata.
- Riippumatonta arviota ei tehty.

## 5. Suositus
- Hyväksy kompromissin kohdat 1 ja 2.
- Sen jälkeen päätä, korjataanko seuraavaksi:
  - signature-merkintä, eli viiva → K-lento hetkeksi;
  - no_forms: Kuuran varauskuva vaihdetaan;
  - hero_dna-tokenit, vai pidetäänkö portit vain mittarina tälle esikatselulle.

# Kierros 15 – Viisto viilto, vaihe 2c: lasi ja teräs, viileä väri, vaiheet 1 → 4, lopetusviiva

Tila: **HOLD.** Ei julkaisua. Portteja ei muutettu. Riippumatonta arviota ei tehty.

## 1. Mitä tehtiin
- **Hero-esine (omistajan valinta "Uusi edessä")**: `hero3d.js` kirjoitettu uudelleen.
  - Ensinäkymässä edessä on lasilaatta, jonka sisällä on Sirun uusi sivu.
  - Takana näkyy viistossa vanha sivu himmeänä teräslevynä.
  - Vierityksessä viilto halkaisee teräslevyn, puolikkaat liukuvat pois ja himmenevät, ja lasilaatta tulee eteen ja suoristuu.
  - Materiaalit:
    - ympäristökartta three.js:n RoomEnvironmentista ja koboltti valolista;
    - lasin etupinta on heijastava kerros sivun päällä (Fresnel);
    - reunat ovat pyöristettyä, vihertävää lasia;
    - takaa tuleva reunavalo piirtää reunat;
    - teräksen reunat ovat metallia (metalness 1, roughness 0,2).
  - Uudet tiedostot: `vendor/RoomEnvironment.js` ja `vendor/RoundedBoxGeometry.js` (three.js r160 -lisäosat, MIT, import korjattu paikalliseksi).
  - Julisteet `img/poster-1440/390.webp` renderöity uudelleen: ne näyttävät nyt uuden sivun edessä. Staattinen varaversio näytti jo uuden sivun.
- **Vaalea väri**: kaksi viileää vaihtoehtoa testattu kolmessa näkymässä (`vertailu/vari-vaihtoehdot-1440.webp`).
  - Käyttöön otettu A "teräsvalkoinen":
    - `--bone #e9ebed`;
    - `--lead-b #3a3e45`;
    - `--lead-n #b3b8c0` (vanha harmaa oli lämmin).
  - Muutos on yksi rivi kohdassa `site.css :root`, joten sen voi perua.
- **Tyhjä tila**:
  - Osioiden väli tiivistetty 198 px:stä 126–144 px:iin: `.sec`-padding on nyt `clamp(48px, 6.5vh, 72px)`.
  - Etusivun "Demo ensin" -osiossa vaiheviiva siirtyi leveällä tyhjälle oikealle puoliskolle.
- **Vaiheet 1 → 4**:
  - Kartoitus, Demo, Tarjous ja Julkaisu saivat numerot sekä prosessisivun heroviivalla että etusivulla.
  - Etusivun vaiheet porrastuvat nyt vasemmalta oikealle niin leveästi kuin laatikko sallii, eivätkä enää pinoudu päällekkäin.
- **Lopetusosiot** (etusivu, palvelut, prosessi, hinnat):
  - Koboltti viilto nousee 39°:ssa osion vasemmasta alakulmasta Pyydä demo -painikkeen vasempaan alakulmaan.
  - Painike porrastuu oikealle.
  - `site.js` säätää osion alareunan niin, että kulma on tarkka.
  - Viilto piirtyy kerran, kun osio tulee näkyviin.
- **Fontit**: lisenssi tarkistettu uudelleen. Fontteja ei commitoitu, ks. kohta 2.

## 2. Mitä havaittiin
- **Fonttilisenssi** (ITF FFL 2.0, 17.8.2026, repossa oleva kopio):
  - Itse hostaus omalla palvelimella omalle sivustolle on sallittu.
  - Jakelu "repository"- tai "publicly accessible servers" -kanavan kautta on kielletty (kohta 02).
  - Repo on julkinen (tarkistettu GitHub API:sta 19.12.).
  - Siksi `.woff2`-tiedostoja ei tallennettu repoon.
  - Elävää lisenssisivua ei saatu luettua: se renderöityy selaimessa, ja Playwright sai vain sivupohjan. Tarkistus perustuu 17.12. tallennettuun tekstiin.
  - Omistajan vaihtoehdot ovat `fonts/README.md`:ssä:
    1. Lataa fontit julkaisuvaiheessa suoraan Fontsharesta.
    2. Säilytä ne yksityisessä repossa tai muussa sisäisessä tallennuksessa.
    3. Pyydä ITF:ltä kirjallinen lupa.
- **Ilman näytönohjainta** (SwiftShader, ohjelmistorenderöijä):
  - 3D renderöityy oikein: heijastukset, reunavalo ja ympäristökartta näkyvät.
  - Yksi kuva vie noin 1,3–1,7 s, joten liike nykii. Todellisella näytönohjaimella sitä ei ole mitattu.
  - Ilman WebGL:ää, heikolla laitteella tai säästötilassa näkyy juliste.
  - Rajoitus: lasissa ei ole todellista läpinäkyvyyttä eikä taittumista (transmission), koska se vaatisi toisen renderöintikierroksen ja sumentaisi sivun tekstin. Lasi on heijastava kerros sivun päällä.
- **Lasilaatan sivu on suurimmaksi osaksi valkoinen**, joten heijastukset näkyvät siinä vain heikosti. Ne näkyvät selvimmin reunoissa ja lasin kehyksessä.
- **Lopetusviiva on lyhyt puhelimessa**, noin 70 px. Kulma on sidottu 39°:een, ja painikkeen sisennys on vain noin 47 px.
- **Experience-portti**:
  - Lopetusviiva ja osio, jonka alareunaa skripti säätää, tulevat k-kohtaan, kuten omistaja ennakoi (rakentajan abstraktien viivojen kielto).
  - k-hylkäysten määrä pysyi 25:ssä, koska sama sivu ja leveys oli jo hylätty heroviivan takia.

## 3. Mitä testattiin (ajettu tälle versiolle)
- **Päällekkäisyys** (`tools/paallekkaisyys.js`, kaikki 6 sivua, 5 leveyttä, normaali ja reduced motion): **60/60 PASS**, 4 422 mittausta, nolla päällekkäisyyttä. Mukana ovat uudet lopetusviivat ja numeroidut vaiheet.
- **experience.test.mjs** mittarina (5 sivua, tietosuoja ei mukana): 162 PASS / 119 FAIL.
  - Ilman tietosuojaa jakauma on b 49, d 25, e 20, k 25.
  - Edellinen versio samoilla sivuilla: b 50, d 25, e 20, k 25.
- **Kuvakaappaukset**:
  - 3D-stillit SwiftShaderilla vierityksen kohdissa 0, 0,3 ja 1;
  - etusivun vierityssarja 1440 (`vertailu/hero-uusi-edessa-1440.webp`);
  - hero 390;
  - "Demo ensin", lopetukset ja prosessin hero 1440 ja 390;
  - värivertailu.
  - Katsottu itse.
- **Kontrastit**:
  - A: yö luulla 16,4:1, lead 9,0:1, koboltti 4,3:1.
  - B: 15,7 / 8,9 / 4,15.
- Konsolivirheitä ei tullut kaappauksissa.
- **Ei ajettu**:
  - muut portit (page_rules, text_stage, typografia, sivuhierarkia, layout_rules, composition, details, load);
  - kuristettu latausmittaus. 3D lataa nyt kaksi uutta pientä tiedostoa (noin 3,7 kt ja 5 kt), mutta tätä ei mitattu.

## 4. Mitä jäi tekemättä
- Fontteja ei ole repossa: lisenssi estää julkisen repon. Omistajan päätös.
- Väri B:tä ei otettu käyttöön. Vaihto on yksi rivi.
- Muita portteja ja latausmittausta ei ajettu tälle versiolle.
- Riippumatonta arviota ei tehty (omistajan ohje).

## 5. Suositus
- Hyväksy väri A tai pyydä B, ja valitse fonteille vaihtoehto 1 tai 2.
- Katso etusivun hero oikealla laitteella. SwiftShader ei kerro liikkeen sujuvuudesta.
- Sen jälkeen aja täydet portit ja latausmittaus mittarina samalle versiolle.

# Kierros 15 – Viisto viilto, vaihe 2b: avoimien kohtien korjaus

Tila: **HOLD.** Omistaja valitsi "Jatka viiltosuuntaa".

## 1. Mitä tehtiin
- **3D-tekstuuri**: etusivun laatan uusi sivu on nyt `img/siru-uusi-t*.webp`. Demopalkki on rajattu pois ja kuvasuhde säilytetty, joten laatan mittoja ei tarvinnut muuttaa. Sama kuva on myös staattisessa varaversiossa.
- **Palvelut-sivun kaksoiskuva poistettu**: Yrityssivu-osio näyttää nyt Ahvenen etusivun (`ahven-alku`), ja Sirun uusi sivu jää vain uudistusliitokseen.
- **Porttien merkinnät**:
  - `data-hero` jokaisen sivun heroon;
  - `data-need` UKK:lle ja lomakkeelle sivukohtaisella perustelulla;
  - `data-depicts` kuville, liitoksille, laskureille, vaiheille ja nouseville teksteille;
  - `role="banner"` yläpalkille.

## 2. Mitä havaittiin
- Portti `experience k` ei hyväksy pelkkää viivaa minkään sisältölajin (kuva, sivu, muutos, teksti, logo, eteneminen) kuvaukseksi, koska rakentajan säännöt kieltävät abstraktit viivapiirrokset.
  - K15:n viilto on briefin tietoinen poikkeama tästä säännöstä. Sitä **ei merkitty väärällä lajilla** porttia kiertääkseen.
  - Siksi viivat ja heron korkeutta muuttava `section.cuthero` jäävät hylkäyksiksi (30 näkymää).
- Yläpalkki hylätään edelleen kohdassa k. Portin animaatiopolku ei vapauta `role="banner"`ia.

## 3. Mitä testattiin
Tämä ajo on tälle versiolle:
- **page_rules**: 1376 läpi / 80 hylätty (ennen 1315 / 141).
- **experience**: 200 / 136 (ennen 167 / 169). Kohtien a ja c hylkäykset ovat nyt 0. Jäljellä:
  - b 56: tyhjää ja keskeneräistä vierityspysähdyksissä;
  - d 30: useampi kesto ja käyrä;
  - e 20: koboltti ja kolmio isoina pintoina;
  - k 30: viiva ja palkki.
- **Päällekkäisyys**: PASS 60/60, 4 826 mittausta.
- **Muut portit** ajettiin ennen viimeisiä merkintämuutoksia (vain attribuutteja, ei asettelua):
  - text_stage 282 / 36;
  - typography_hierarchy 462 / 51;
  - page_hierarchy 220 / 76;
  - layout_rules 46 / 3;
  - composition 294 / 41;
  - details 55 / 0;
  - load 24 / 0.
- **Kuvakaappaukset**: 3D-hero kahdessa vierityskohdassa, ei konsolivirheitä.
- **Ei testattu**: oikea laite, muut selaimet, ruudunlukija.

## 4. Mitä jäi tekemättä
- Lopetusosioiden visuaalinen kohde: odottaa omistajan päätöstä.
- Fonttien säilytys.
- Riippumaton arvio.

## 5. Suositus
Päätä lopetusosioiden ratkaisu, ja sen jälkeen ajetaan riippumaton arvio luvallasi.

---

# Kierros 15 – Viisto viilto, vaihe 2: raportti

Tila: **HOLD, ei julkaistu.** Ei julkaisua, ei viestejä, ei maksullisia kutsuja eikä npm-asennuksia. `preview/kaurivo-uusi`, `preview/kaurivo-claude`, rakentajan koodi ja portit ovat koskemattomia (K14 vain luettiin ja kaapattiin, portteja vain ajettiin).

Yksityinen Artifact, versio 2: https://claude.ai/artifact/DPopojkcBLhEXZuQTWbFwy

Valinnat (omistaja hyväksyi "Jatka vaiheeseen 2"): otsikot New Title Bold, sanamerkki Panchang Semibold, viiva koboltti #2f5bff.

## 1. Mitä tehtiin
- Koko sivusto, kuusi sivua, generoidaan yhdestä tiedostosta: `python3 gen.py`. Tekstit ja faktat ovat K14:stä; uusia lukuja, referenssejä tai ihmisiä ei keksitty.
  - **Etusivu**: vaiheen 1 viiltohero (`parts/index-hero.html`), sen jälkeen palvelut lyhyesti, pieni vaiheviiva ja lopetus.
  - **Palvelut, Työprosessi, Hinnat, Yhteys, Tietosuoja**: jokaisella oma viiltohero. Yö on ylhäällä vasemmalla, luu alhaalla oikealla, ja niiden välissä on 39° koboltti viiva.
    - Hinnat: viiva jakaa hinnat. 990 € on yöpuolella, 1 900–3 500 € luupuolella, ja luvut laskevat kerran.
    - Työprosessi: vaiheet Kartoitus, Demo, Tarjous, Julkaisu on asetettu viivan varrelle.
    - Yhteys: hello@kaurivo.com näkyy vain täällä, kerran.
  - UKK-haitari on jokaisella alasivulla (FAQPage JSON-LD), lisäksi ennen/jälkeen-liitos viistolla saumalla.
- `site.js` laskee heron mitat: viiva kulkee tekstilohkon oikean alakulman ohi, joten teksti on aina yöpuolella ja kuva luupuolella. Kapealla kuva siirtyy heron alle.
- Kuvat:
  - Sirun vanhasta ja uudesta sivusta tehtiin rajatut versiot (`siru-*-c*.webp`). Uuden sivun demopalkki katkesi viistoon saumaan.
  - Jos vino kulmaleikkaus osuisi kuvan sisältöön (esim. "Kuuran ruokalista" katkesi), kuva saa oman reunavärinsä reunukseksi. `gen.py` mittaa tämän kuvasta automaattisesti.
- `tools/paallekkaisyys.js` yleistettiin:
  - kaikki sivut ja kaikki `svg.cut`-viivat (myös viewBox-skaalatut);
  - lisäksi tarkistetaan, ettei viivan varren vaihenimi osu muuhun tekstiin.
- `tools/lataus.js` mittaa nyt myös alasivut.
- Vertailukuvat kolmesta versiosta (K14, rakentaja `kaurivo-uusi`, K15): `vertailu/versiot-{index,hinnat}-{1440,390}.webp`.

## 2. Mitä havaittiin
- **Omat virheet, jotka löytyivät kuvista ja korjattiin**:
  - hero oli liian korkea, ja kuva jäi ensimmäisen näkymän alle;
  - CSS:n `min-height:100svh` kumosi lyhennetyn heron, jolloin viiva ja luukolmio eivät kohdanneet;
  - etusivun vaihenimi "Kartoitus" osui linkkiin "Näin työ etenee";
  - yhteyssivun sähköpostilohko oli kiinni reunassa 390 px:ssä;
  - pystykuvan kehys kutistui ennen kuvan latautumista (ei leveyttä keskitetyssä ruudukossa), ja lataus siirsi UKK:ta 125–186 px (portti experience a havaitsi). Korjaus: `width:100%`, ja kuville lisättiin eksplisiittinen kuvasuhde;
  - sama kuva (kuura-varaus) oli kolmella sivulla;
  - sanamerkiltä puuttui `data-logo`.
- **Avoimet huomiot**:
  - Palvelut-sivulla Sirun uusi sivu näkyy kahdesti: Yrityssivu-osiossa ja uudistusliitoksen "jälkeen"-puolella. Portti `page_rules` merkitsee tämän.
  - Etusivun 3D-laatan tekstuuri on yhä alkuperäinen kaappaus, jossa on demopalkki. Rajattu kuva olisi eri kuvasuhteessa, joten laatan mitat pitäisi muuttaa.
  - Lopetusosioissa ei ole kuvaa.
  - Demolinkit (`../kaurivo-claude/demot/`) toimivat vain paikallisesti, eivät Artifactissa.
- **impeccable-detektori** (kaikki 6 sivua + CSS): 15 löydöstä, kolmea tyyppiä.
  - *cream-palette* 6×: omistajan väri.
  - *cramped-padding* heron `<section>` 6×: väärä hälytys, teksti on sisennetty `--gut`-marginaalilla.
  - *low-contrast* 2× (Hinnat, Yhteys): väärä hälytys. Teksti on luukolmion päällä, mutta kolmio on `::before`-pseudoelementti, jota detektori ei näe. Sama syy selittää `layout_rules` A3 -hylkäykset.
- **Fontit**: woff2-tiedostot eivät edelleenkään ole gitissä (ITF FFL kieltää julkisen repon kautta jakamisen). Repon kloonaaja ei näe oikeita fontteja ennen kuin lataa ne `fonts/README.md`:n osoitteista.

## 3. Mitä testattiin (ja mitä ei)
**Päällekkäisyys** (`node tools/paallekkaisyys.js`, 6 sivua × 390, 768, 1100, 1440, 1920 × liike päällä ja vähennetty liike, askel 4 % näkymästä)
- Tulos: **PASS 60/60, nolla päällekkäisyyttä**, 4 826 mittausta.
- Negatiiviset testit kaatuvat, eli tarkistin havaitsee virheet:
  - viiva siirrettiin tekstin päälle: FAIL 10/10;
  - vanha minivaiheviivan väli palautettiin: FAIL 10/10 ("Kartoitus" × "Näin työ etenee").

**Kuristettu lataus** (`node tools/lataus.js`, 150 ms RTT, 1,6 Mbit/s, CPU 4×, yksi ajo, paikallinen palvelin ilman pakkausta)
- Alasivut, 390: FCP 0,56–0,60 s, kaikki siirrot 107–109 kB.
- Alasivut, 1440: FCP 0,57–0,61 s, LCP enintään 1,45 s (palvelut), 107–154 kB.
- Etusivu ilman 3D:tä: FCP 0,76 s / 0,79 s. 3D valmis 6,1–6,2 s, yhteensä 831–850 kB, josta three.js 670 kB (gzip 167 kB).
- K14 samalla ajolla: FCP 0,66 s / 0,62 s.

**Kuvakaappaukset**: kaikki 6 sivua 390 ja 1440, lisäksi 768 neljästä alasivusta.
- Katsottu itse.
- Ei konsolivirheitä, ei vaakavieritystä eikä rikkinäisiä kuvia.
- Chromiumin koko sivun kaappaus näyttää osan kuvista tyhjinä. Ne tarkistettiin erikseen näkymäkaappauksilla, ja ne näkyvät.

**Portit mittarina** (rakentajan `engine/scroll/test`, ei muutettu, ajettu tälle versiolle; tiiviste `scratchpad/k15/g/sha.txt`)

| Portti | K15 PASS / FAIL | K14 PASS / FAIL (vertailu) |
|---|---|---|
| page_rules | 1315 / 141 | 1379 / 133 |
| text_stage | 282 / 36 | 324 / 30 |
| typography_hierarchy | 462 / 51 | 468 / 41 |
| page_hierarchy | 220 / 76 | 219 / 77 |
| layout_rules | 46 / 3 | 45 / 4 |
| composition | 294 / 41 | 316 / 51 |
| details | 55 / 0 | 45 / 0 |
| experience | 167 / 169 | 254 / 82 |
| load | 24 / 0 | 24 / 0 |

- layout_rules: kolme jäljellä olevaa hylkäystä ovat A3-kontrasti luukolmion päällä (väärä hälytys, ks. kohta 2).
- experience: takaisinkelaus (a) on nyt 0. Sanamerkki "KAURIVO" 13 px kaatuu kohdassa c, koska portti ei vapauta `data-logo`a.

- Hylkäysten pääryhmät:
  - page_rules:
    - `data-hero`- ja `data-need`-merkinnät puuttuvat (rakentajan kirjausvaatimus, ei tehty tälle esikatselulle);
    - kaksi eri täytettyä painiketta ("Siirry sisältöön" -ohituslinkki ja "Pyydä demo");
    - tyhjät välit herossa.
  - experience:
    - `data-depicts` puuttuu;
    - paljastus kesken vierityspysähdyksessä;
    - yli 70 % tyhjää viiltoheron luupuolella;
    - useampi kesto ja käyrä (viivan piirto, pyyhkäisy, nousu);
    - koboltti ja kolmio lasketaan kolmanneksi suureksi pinnaksi.
  - Nämä ovat osin K15-briefin tietoisia valintoja (kolme tekstiliikkeen perhettä, viilto), osin puuttuvia merkintöjä. Tarkat rivit ovat tiedostoissa `scratchpad/k15/g/*.txt`.

**Ei testattu**
- Oikea puhelin ja GPU (3D vain SwiftShader).
- Safari ja Firefox.
- Kosketus.
- Ruudunlukija.
- Hampurilaisvalikko näppäimistöllä.
- Lomakkeen mailto-avaus oikeassa sähköpostiohjelmassa.

**Riippumaton arvio**: ei tehty. Se tehdään vain luvalla.

## 4. Mitä jäi tekemättä
- 3D-tekstuurin vaihto rajattuun kuvaan (vaatii laatan mittasuhteen muutoksen).
- Palvelut-sivun kaksoiskuva.
- Lopetusosioiden kuvat.
- Rakentajan kirjausmerkinnät (`data-hero`, `data-need`, `data-depicts`, design-notes), jos tämä halutaan run_gatesin läpi.
- Fonttien jakeluratkaisu repon ulkopuolelle.

## 5. Suositus
1. Katso Artifact ja vertailukuvat, ja päätä, jatketaanko Viisto viilto -suunnasta.
2. Jos jatketaan: korjataan 3D-tekstuuri ja kaksoiskuva ja lisätään merkinnät, jotta portit mittaavat sivua oikein. Sen jälkeen ajetaan riippumaton arvio luvallasi.
3. Ratkaise fonttien säilytys (yksityinen säilö tai julkaisupalvelimen asennus).

## Rakentajalle opittu
- **Teksti ensin, viiva sitten**: laske diagonaalin paikka tekstilohkon kulmasta (y = c − x·tan α, c = tekstin ala + oikea reuna · tan α), älä näytön kulmasta. Silloin teksti pysyy aina viivan samalla puolella eikä hero kasva turhaan.
- **Älä jätä CSS:n `min-height`-varaversiota voimaan**, kun JS laskee korkeuden: nollaa se samassa kohdassa.
- **Viiva laskeutuu ennen uutta tekstiä**: liikkuva elementti ei saa ylittää tekstiä, joka on juuri ilmestymässä.
- **Päällekkäisyystarkistin tarvitsee negatiivisen testin**, ja testin pitää siirtää sitä, mitä asettelu ei korjaa itse. Tekstin siirto ei kelvannut, koska viiva seurasi tekstiä; viivan siirto kelpasi.
- **Viivan varrelle sijoitetut nimet** on tarkistettava myös muuta tekstiä vastaan, ei vain viivaa vastaan.
- **Vino kulmaleikkaus kuvaan**: mittaa kulmat ennen leikkausta. Jos niissä on sisältöä, anna kuvalle reunus sen omasta reunaväristä. Reunus tehdään `content-box`-mallilla, ettei kuvasuhde muutu latauksen jälkeen.
- **Demon yläpalkki** ("Takaisin Kaurivoon") rajataan pois kuvista, joita leikataan tai yhdistetään.
- **3D vasta julisteen jälkeen**: lataa three.js `load`-tapahtuman ja joutoajan jälkeen. Ensipiirto pysyy samana kuin ilman 3D:tä.
- **ITF Free Font License -fontit** (Fontshare): ei julkiseen repoon, ei asiakkaan mallieditoriin, ei osajoukkoja.
- **Keskitetty kuva ruudukossa tarvitsee leveyden** (`width:100%` + `max-width`): ilman sitä kehys kutistuu ennen latausta ja sivu hyppää.
- **Chromiumin koko sivun kuvakaappaus** voi jättää isoja kuvia tyhjiksi. Tarkista epäilyttävät kohdat näkymäkaappauksella ennen kuin korjaat koodia.

---

# Kierros 15 – Viisto viilto, vaihe 1: raportti

Tila: **VAIHE 1 valmis, odottaa omistajan "jatka".** Ei julkaisua, ei viestejä, ei maksullisia kutsuja eikä npm-asennuksia. `preview/kaurivo-uusi`, `preview/kaurivo-claude`, rakentajan koodi ja portit ovat koskemattomia; K14-sivua vain luettiin ja kaapattiin.

Yksityinen Artifact: https://claude.ai/artifact/DPopojkcBLhEXZuQTWbFwy

## 1. Mitä tehtiin
- Identiteetti kirjattiin: `docs/KAURIVO_OMA_SIVU_VIISTO_VIILTO.md`.
- Taiteellinen suunnitelma ja kritiikki: `suunnitelma.md` (konsepti, 39° kulma, valo, materiaali, kameran polku, fontit, värit, valittu konsepti).
- Fontti- ja värivertailu: `vertailu/fontit.html` ja `fontit-1440.png`. Väripaletissa kukin sininen on sekä yö- että luupohjalla.
- Konseptistillit `vertailu/konsepti-*.webp`, renderöity repon three.js r160:llä:
  - A laatta edestä (valittu);
  - B pöytäkulma;
  - C lasipino.
- Hero-esikatselu `index.html`:
  - viilto jakaa näytön;
  - vieritys liu'uttaa puolikkaat erilleen viillon suuntaan, ja 3D-laatan puolikkaat seuraavat samaa liikettä;
  - laatan sisältä paljastuu Sirun uusi sivu;
  - viiva lentää yläpalkin K-haaraksi ja ponnahtaa kerran;
  - vasta sen jälkeen uusi teksti pyyhkäistään esiin;
  - alla on yksi jatko-osio (kolme tekstiliikkeen perhettä).
- Työkalut kansiossa `tools/`:
  - `kaappaa.js`: demotekstuurit DPR 2;
  - `stillit.js`: konseptit;
  - `julisteet.js`: staattiset julisteet samalla kameralla;
  - `vaiheet.js`: vaihekuvat;
  - `paallekkaisyys.js`: päällekkäisyystarkistus;
  - `lataus.js`: kuristettu mittaus.

## 2. Mitä havaittiin
- **Fontit**: suositus on B New Title Bold. A Tanker on pelkkää versaalia, ja C Melodrama on serif-henkinen.
  - Sanamerkiksi aiottu Array Bold Wide näkyi suurena pistemäisenä, joten tilalle tuli **Panchang Semibold**. Se on erittäin leveä, mutta **ei tasalevyinen**. Omistaja päättää, kelpaako se.
  - Leipäteksti on Satoshi.
- **Väri**: suositus on **Koboltti 1 #2f5bff**. Se on ainoa ehdokas, joka on yli 3:1 molemmilla pohjilla (yö 3,8, luu 4,2). #1f3fd6 yöllä 2,6 ja #4d7cff luulla 3,0 jäävät rajalle tai alle.
- **Fonttien lisenssi (tärkeä)**: ITF Free Font License sallii kaupallisen käytön ja itse isännöinnin omalla sivustolla. Se kieltää:
  - jakelun julkisen repositorion kautta;
  - muokkauksen, osajoukon ja muunnoksen;
  - fontin tarjoamisen kolmansille osapuolille editorissa.

  Tämä repo on julkinen, joten woff2-tiedostot **eivät ole gitissä** (`fonts/.gitignore`). Lähde-URL:t ovat tiedostossa `fonts/README.md`. Rakentajalle: ITF-fontteja ei saa käyttää asiakkaan mallieditorissa.
- **Ensimmäinen versio rikkoi kaksi sääntöä**, ja molemmat korjattiin:
  - koboltti pistevalo teki laatan pintaan hehkun, joten se poistettiin (ei valohaloja);
  - viiva lensi palkkiin uuden tekstin yli, joten järjestys vaihdettiin: viiva laskeutuu ensin ja teksti tulee vasta sitten.
- **Kuvien terävyys**: Sirun vanha ja uusi sivu kaapattiin 1100 × 688 CSS-px näkymästä DPR 2:lla (2200 × 1376).
  - Leveällä laatta on noin 640 CSS-px, joten suhde on 3,4 ×.
  - Puhelimessa käytetään 1100 px versiota noin 350 px laatassa, suhde 3,1 ×.
  - Molemmat ylittävät vaaditun ≥ 1,5 ×.
- **impeccable-detektori** (`detect index.html site.css`) antoi 2 löydöstä, eikä kumpaakaan korjattu:
  - *cream-palette* (luunvalkoinen pohja): omistajan määräämä väri;
  - *cramped-padding* heron `<section>`: väärä hälytys, koska näyttämö on täysleveä ja teksti on sisennetty `--gut`-marginaalilla.
- **AI-oletuksen riski**: "tumma + yksi kirkas aksentti" on tunnettu kaava. Perustelu ja muut riskit ovat suunnitelman kritiikkiosiossa.

## 3. Mitä testattiin (ja mitä ei)
**Päällekkäisyys** (`node tools/paallekkaisyys.js`)
- Mitä tarkistettiin:
  - viilto ja palkin K tekstin päällä;
  - laatta heron tekstin päällä.
- Miten:
  - leveydet 390, 768, 1100, 1440 ja 1920, liike päällä ja vähennetty liike;
  - koko sivu askelin 4 % näkymän korkeudesta;
  - yhteensä 530 mittausta.
- Tulos: **PASS 10/10, nolla päällekkäisyyttä.**
- Negatiivinen testi: heron teksti siirrettiin viivan alle, ja tarkistin kaatui 8/10 näkymässä. Se siis havaitsee päällekkäisyyden.

**Kuristettu latausmittaus** (`node tools/lataus.js`, 150 ms RTT, 1,6 Mbit/s, CPU 4×, yksi ajo)

| Näkymä | Sivu | FCP | LCP | Kaikki siirrot | 3D valmis |
|---|---|---|---|---|---|
| 390 | K14 | 0,59 s | 1,01 s | 130 kB | – |
| 390 | Viilto ilman 3D:tä | 0,66 s | 0,66 s | 113 kB | – |
| 390 | Viilto + 3D | 0,64 s | 0,66 s | 816 kB | 5,7 s |
| 1440 | K14 | 0,59 s | 0,90 s | 108 kB | – |
| 1440 | Viilto ilman 3D:tä | 0,64 s | 0,86 s | 132 kB | – |
| 1440 | Viilto + 3D | 0,64 s | 0,85 s | 835 kB | 5,8 s |

- Ensimmäinen piirto ei hidastu, koska 3D ladataan vasta `load`-tapahtuman jälkeen ja juliste näkyy siihen asti.
- **3D on painava.** Paikallinen palvelin ei pakkaa, joten three.js siirtyi 670 kB:n kokoisena. Gzip-koko on mitattu: 167 kB.
- Ehdotettu kompromissi:
  1. palvelin pakkaa (tämä yksin noin 0,7 MB pienempi);
  2. three.js:stä tehdään räätälöity osajoukko, mikä vaatii bundlerin eli npm-asennuksen ja siksi luvan;
  3. tai 3D jätetään puhelimilta pois, jolloin juliste riittää.

**Kuvakaappaukset** 390 ja 1440, 8 vierityskohtaa, katsottu itse: `vertailu/hero-vaiheet-1440.webp` ja `-390.webp`.

**Ei testattu**
- Oikea puhelin ja oikea GPU: kaikki 3D ajettiin SwiftShaderilla.
- Safari ja Firefox.
- Kosketusvieritys.
- Ruudunlukija.
- Hampurilaisvalikon näppäimistöpolku: vain koodattu, ei testattu.
- Run_gates-portit: rakentajan portteja ei ajettu tälle esikatselulle, ne kuuluvat vaiheeseen 2.

**Riippumaton arvio**: ei tehty. Se tehdään vain luvalla.

## 4. Mitä jäi tekemättä (vaihe 2, odottaa lupaa)
- Muut osiot ja alasivut omine viiltoheroineen: Hinnat (viiva jakaa hinnat), Työprosessi (viiva kulkee vaiheiden läpi), Palvelut, Yhteys.
  - Alasivujen ja palkin linkit osoittavat esikatselussa olemattomiin tiedostoihin.
  - "Avaa Sirun demo" toimii vain paikallisesti, ei Artifactissa.
- Hintojen laskuri, UKK-haitarit ja kolmen version vertailukuvat.
- Portit mittarina ja "Rakentajalle opittu" -lista.
- Osioiden viistot reunat jatko-osioissa: nyt vain staattisessa tilassa.

## 5. Suositus
1. Päätä fontit:
   - otsikko B New Title Bold;
   - sanamerkki Panchang, tai jatketaan tasalevyisen etsimistä.
2. Päätä väri Koboltti 1 #2f5bff.
3. Hyväksy 3D:n paino ja valitse kompromissi (suositus: pakkaus + 3D vain, kun `pointer:fine` tai riittävä laite).
4. Sano "jatka", niin vaihe 2 rakennetaan tällä pohjalla.
