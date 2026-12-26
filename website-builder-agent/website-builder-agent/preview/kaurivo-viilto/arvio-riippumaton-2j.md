# Riippumaton arvio – Kaurivo "Viisto viilto" (6 sivua)

Arvioija ei rakentanut sivustoa. raportti.md:tä ja vertailu/-kansiota ei luettu.
Päivä 20.12.2026. Kohde http://localhost:8771/kaurivo-viilto/. Kuvat ja skriptit ovat tässä kansiossa.

## Mitä tein
- Kuvakaappaukset 6 sivusta leveyksillä 390, 768 ja 1440: ensimmäinen näkymä (`<sivu>-<w>-fold.png`) ja koko sivu (`<sivu>-<w>-full.png`, kuvat pakotettu latautumaan). Koosteet `*-sheet.png`, `folds-390.png`, `folds-768.png`.
- Etusivun hero vierityskehyksinä 3D päällä: `gl-1440-{0,10,20,30,40,48,55,70,85,100,130}.png`, `gl-390-*.png`, koosteet `gl-1440-grid.png` ja `gl-390-strip.png`. Ilman 3D:tä: `hero-*.png` ja `no3d-1440-*.png`.
- HUOM: tässä kontissa `navigator.hardwareConcurrency` = 4, jolloin hero.js pitää laitetta heikkona eikä lataa 3D:tä. 3D-kehykset otin ohittamalla arvot (8 ydintä / 8 Gt). Swiftshader-ohjelmistorenderöinti.
- Reduced motion: `rm-index-{390,1440}-{fold,full}.png`. Ilman JS:ää: `nojs-index-1440-full.png`. Puhelinvalikko auki: `menu-390.png` (aria-expanded true, Esc sulkee).
- DOM-mittaukset: `measure.json` (skripti `shots.js`).

## Mittaukset
| Mitattu | Tulos |
|---|---|
| Vaakavieritys | 0 px kaikilla 18 sivu × leveys -yhdistelmällä |
| Rikkinäiset kuvat | 0 |
| Konsolivirheet / pageerror / epäonnistuneet pyynnöt | 0 (3D:llä vain swiftshaderin GPU stall -varoitus) |
| Alikokoinen näytettävä kuva (natural < renderöity × DPR) | 0 |
| Pienin teksti | 13 px: yläpalkin KAURIVO-sanamerkki logon vieressä. Muut alle 18 px: navilinkit 17 px, Valikko-painike 17 px, yläpalkin "Pyydä demo" 16 px, Havainnekuva-merkintä 14–15 px (rubriikki sallii poikkeuksen) |
| Leipäteksti | ≥ 18 px kaikkialla |
| Tekstin opacity < 0.4 vierityksen jälkeen | ei yhtään |
| Pitkät kehykset 4x CPU-hidastuksella (swiftshader, desktop, 1 ajo) | 8/93 = 9 %. Raja on 10 %, joten marginaalia ei juuri ole. Fyysistä puhelinta ei testattu |
| Linkit | kaikki sisäiset linkit ja ../kaurivo-claude/demot/*.html palauttavat 200 |

## Ensivaikutelma (5 s)
- **Etusivu 1440:** "Näe uusi sivusi ennen kuin päätät." ja "Teemme ilmaisen demon…" kertovat heti, mitä yritys tekee ja mitä seuraavaksi tehdään (Pyydä demo). Vanha ja uusi sivu rinnakkain tukevat viestiä. Tämä on sivuston vahvin näkymä.
- **Etusivu 390:** sama viesti, mutta CTA:n ja kuvan väliin jää noin 200 px tyhjää. Sininen viilto kulkee "Salonki Siru" -otsikon poikki (`index-390-fold.png`, `gl-1440-0.png`).
- **Alasivut:** otsikko on selkeä, mutta näkymästä 55–65 % on pelkkää mustaa/harmaata kolmiota (`folds-390.png`). Ensisilmäyksellä sivut näyttävät samalta sivulta eri otsikolla.

## Palkki- ja korttirytmi
Kortteja ei ole eikä kolmen kortin rivejä. Palvelut- ja Työprosessi-sivut ovat kuitenkin sama kuva + otsikko + kappale -zigzag toistettuna 4–5 kertaa (`palvelut-1440-sheet.png`, `prosessi-1440-sheet.png`), ja jokaisen kuvan ympärillä on samanlainen viistokulmainen kehys. Jokaisen sivun lopussa on sama kolmikko: lopetusotsikko, vinossa oleva Pyydä demo -painike, jota viiva osoittaa, ja "Usein kysyttyä". Tämä on osioperheen toistoa, ei kortteja, mutta rytmi on kaavamainen.

## AI-vaikutelma: 4/10 (0 = ei lainkaan)
- **Ei AI-tyypillistä:** pastelleja, serif-italiikkia, hehkuja ja korttiruudukoita ei ole. Musta/luunvalkoinen + yksi sininen viiva + kapea groteski on omaleimainen ja johdonmukainen.
- **Nostaa vaikutelmaa:**
  - kaikki viisi alasivua käyttävät samaa diagonaaliheroa
  - lyhyet pisteeseen päättyvät otsikot toistuvat ("Yrityssivu." "Ylläpito." "Hinnan ehdot." "Usein kysyttyä.")
  - jokaisen sivun loppu on sama kaava
  - otsikkopareja tyyliin "Demo ensin. Päätös sitten." / "Demo ensin. Tarjous vasta sen jälkeen." on kaksi lähes samanlaista

## Kuvat: terävyys ja rajaus
- Tiedostot ovat riittävän tarkkoja (mittaus: 0 alikokoista).
- **3D-heron uuden sivun pinta on pesty ja epäterävä.** Aukioloaikateksti ja alarivit ovat käytännössä näkymättömiä kaikissa kehyksissä (`gl-1440-55.png`, `tear-1750.png`). Kun sama kuva näytetään tasona (`nojs-index-1440-full.png`), se on selvästi terävämpi. Omistajan periaate "terävät kuvat" ei täyty heron pääkuvassa.
- Demokuvissa on paljon alle 10 px:n tehollista tekstiä: Sirun hinnasto, Ahvenen "Työnäyte"-kuvatekstit ja Kuuran ruokalista. 390:llä teksti on lukukelvotonta (`palvelut-390-sheet.png`, `sec-1440-mita.png`). Rubriikin demokehyssääntö (≥ 14 px tehollinen) rikkoutuu.
- Kuvan sisäinen "Havainnekuva, kuvitteellinen yritys" -merkintä toistuu kuvan alla olevassa figcaptionissa (tupla).
- 390:n reduced motion -tilassa heron Havainnekuva-merkintä leikkautuu diagonaalireunaan ("Havainnekuva, ku…", `rm-index-390-full.png`).
- No-JS-julisteeseen (poster-*.webp) on poltettu sininen viivanpätkä, joka jää irralliseksi (`nojs-index-1440-full.png`).

## Typografia
- Kapea groteski (New Title) toimii isona ja antaa tunnistettavan äänen. Leipäteksti on 18 px+ ja hyvin luettavaa.
- Pienet otsikot (esim. "+ alv", "Kuvat", "Tekstit" `hinnat`/`prosessi`) ovat tällä kapealla fontilla tukkoisia ja vaikealukuisia.
- Yläpalkin sanamerkki on 13 px, ja navigaatio on 16–17 px. Ne ovat alle omistajan 18 px:n linjan.
- Hinnat-sivun h1 on pelkkä "990 €". Sivun pääotsikko ei sano "Hinnat", ja ruudunlukija voi lukea laskurin välilukuja.

## Copy (suomi)
Copy on luontevaa, lyhyttä ja yrityksen äänellä: "Kolme tärkeintä palveluasi riittää alkuun.", "Painike avaa sähköpostisi valmiilla viestillä. Viesti lähtee vasta, kun lähetät sen." (rehellinen mailto-ratkaisu). Konekäännösmäisyyttä ei löytynyt.

Pieniä kohtia:
- "Sivulle tulee se, mitä asiakkaasi tekevät." on hieman epäselvä (tarkoittaa toimintoja kuten varausta).
- "Hinta selviää demon jälkeen." on ristiriidassa saman sivun "990 € alkaen" -hinnan kanssa.

## Keksityt väitteet
- Esimerkkiyritykset (Salonki Siru, Kuura, Ahven) on merkitty "Havainnekuva, kuvitteellinen yritys", ja alatunnisteessa sama selitys. Hyvä.
- Arvosteluja, asiakaslogoja, henkilöitä tai asiakasmääriä ei ole. UKK sanoo suoraan "Miksi sivuillanne ei ole asiakasreferenssejä?". Hyvä.
- Kaurivon omat hinnat (990 €, 1 900–3 500 €, 10–30 €/v, 5–20 €/kk) ovat väitteitä, joiden lähdettä en voinut tarkistaa. Omistajan pitää vahvistaa ne.
- Demokuvien "esimerkkihinta"-merkinnät ovat asianmukaisia.
- **Tietosuoja-sivulla näkyy julkisesti "Luonnos omistajan tarkistettavaksi" ja neljä "[Omistaja täydentää: …]" -paikkamerkkiä**, myös FAQPage JSON-LD:ssä. Oikein merkitty HOLD, mutta sivua ei voi näyttää asiakkaalle.

## Liike ja reduced motion
- **Viilto lentää K-logoksi:** viilto lähtee noin 30 %:n kohdalla ja laskeutuu yläpalkin K-haaraksi noin 55 %:ssa. Lento tapahtuu kerran, eikä tila palaa ylös vieritettäessä (maxP-logiikka).
- **K-logo:** ennen laskeutumista yläpalkissa ei ole logoa lainkaan (visibility hidden). Tämä on tarkoituksellista, mutta ilman JS:ää palkki jää kokonaan ilman logoa.
- **Tyhjät näkymät:**
  - 390:llä 40–48 %:n kehyksissä ruutu on noin 70 % tyhjää: vain harmaata ja viivanpätkä (`gl-390-strip.png` kehykset 3–4).
  - 1440:llä 40 %:n kehyksessä vasen puolisko on tyhjä (`gl-1440-40.png`).
  - 55–100 % on yksi lepokehys, eli noin 650 px vieritystä ilman muutosta. Se on hyväksyttävä lepo, mutta pitkä.
- **Viiva tekstin päällä:** alkutilassa viiva leikkaa uuden sivun "Salonki Siru" -otsikon. Hero-tekstiä se ei peitä.
- **Mahdollinen repeämä:** sticky-vapautuksen aikana 1440:llä yhdessä kehyksessä 3D-laatassa näkyi vaakasuora katko (`gl-1440-130.png`). Rauhoittuneena sitä ei toistunut (`tear-1750.png`), joten kyse on todennäköisesti piirtoviiveestä swiftshaderissa. Vahvistamatta.
- **Reduced motion:** staattinen loppu- ja alkutila, kaikki teksti näkyvissä, ei lentoa. OK.
- **Ilman JS:ää:** sisältö on luettavissa. Ilman 3D:tä (heikko laite tai ?no3d) näytetään juliste, joka vaihtuu uuteen. OK.
- **Hintojen laskenta:** toteutettu (data-count, 1,1 s, kerran).

## Yhteydenottopolku
- Pyydä demo -painike on joka sivun yläpalkissa ja etusivun herossa.
- Yhteys-sivulla on sähköposti ja lyhyt lomake (5 kenttää + suostumus), ja mailto-käytös on kerrottu rehellisesti. Selkeä.
- 390:llä lomake alkaa vasta noin 650 px:n kohdalla tyhjän diagonaalin jälkeen (`folds-390.png`, Yhteys).

## Sivujen välinen erottuvuus
Heikko. Palvelut, Työprosessi, Hinnat, Yhteys ja Tietosuoja käyttävät samaa heroa: musta yläkolmio, harmaa alakolmio, sininen diagonaali, otsikko vasemmalla ylhäällä ja suuri tyhjä alue. data-hero-arvot ovat eri nimisiä, mutta sommittelu on sama (`folds-768.png`). Työprosessissa on vaiheet viivalla, Hinnoissa toinen hinta ja Palveluissa kuva kolmion alla, mutta ensisilmäyksellä sivut näyttävät samalta. Tämä rikkoo omistajan periaatteen "jokaisella sivulla oma hero" ja rubriikin "no two views share an image layout". Etusivu erottuu selvästi.

## Rubriikki (0–5)
| Kohta | Pisteet | Perustelu |
|---|---|---|
| authenticity | 3 | Kohde on renderöity 3D-näyttölaatta, ei valokuvattu kohtaus. Vanha 2000-luvun sivu ja uusi sivu ovat uskottavia, mutta uuden sivun pinta on pesty ja epäterävä eikä tekstiä voi lukea. Puhelimella näyttää kuvitukselta, ei aidolta. |
| physical_plausibility | 3 | Puolikkaat liukuvat erilleen ruututasossa ja viiva lentää fysiikasta irrallaan. Graafiselle metaforalle se on hyväksyttävää, mutta "viilto halkaisee vanhan sivun" ei näytä fyysisesti halkeavan laatan reunassa. Kohta soveltuu vain osittain (abstrakti brändiliike, ei työkohtaus). |
| reads_as_work | 3 | Lukeutuu ennemmin kuvanvaihdoksi (vanha liukuu pois, uusi jää) kuin työksi. Viesti "sama yritys, uusi sivu" välittyy kuitenkin. |
| rhythm | 3 | Alku- ja loppulepo ovat hyviä. Välissä lento on nopea ja 390:llä 40–48 % ovat lähes tyhjiä ruutuja. |
| mobile_performance | 2 | 9 % pitkiä kehyksiä 4x-hidastuksella (yksi ajo, desktop-swiftshader), eli rajan alla, mutta ei mediaania kolmesta eikä fyysistä puhelinta. Rubriikki vaatii fyysisen puhelimen ennen asiakaskäyttöä, joten kohta ei läpäise. Heikon laitteen fallback (juliste) on hyvä. |
| accessibility | 4 | Skip-linkki, teksti DOM:ssa, alt-tekstit, reduced motion -staattinen tila, toimiva no-JS ja no-WebGL. Miinukset: h1 "990 €", 13–17 px:n navigaatio ja sanamerkki, ja no-JS-palkista puuttuu logo. |
| company_specific | 3 | Etusivu on selvästi Kaurivon oma (demo ennen päätöstä). Alasivujen identtiset herot ja kaavamainen osiorytmi tekevät loppusivustosta geneerisen. Kaurivon omasta työstä ei ole muuta näyttöä kuin kuvitteelliset demot (rehellistä, mutta ohutta). |

**Kokonaisuus: EI.** Useampi kohta jää alle 4:n.

**Kokonaisarvosana: 6/10.** Etusivun idea ja visuaalinen identiteetti ovat vahvoja. Alasivujen samanlaisuus, epäterävä heron pääkuva ja mobiilin tyhjät näkymät pudottavat arvosanaa.

## Viat vakavuusjärjestyksessä

### Kriittinen
1. **Kaikilla viidellä alasivulla on sama hero (sama diagonaalisommittelu).**
   - Missä: palvelut, prosessi, hinnat, yhteys, tietosuoja; kaikki leveydet. `folds-390.png`, `folds-768.png`, `*-1440-fold.png`.
   - Korjaus: anna jokaiselle oma ensimmäinen näkymä, joka kantaa sivun sisältöä:
     - Palvelut: kolme palvelutasoa suoraan näkyviin tai demokuva hallitsevana.
     - Työprosessi: aikajana vaakana ja vaihe 1 auki.
     - Hinnat: hintataulu typografisena listana ilman kolmiota.
     - Yhteys: lomake heti ensimmäiseen näkymään.
     - Tietosuoja: kevyt tekstisivu ilman heroa.
     - Säilytä viilto vain yhdessä tai kahdessa, ja vaihtele kulmaa ja suhdetta.
2. **Tietosuojaseloste on julkisesti luonnos, ja siinä on 4 "[Omistaja täydentää: …]" -paikkamerkkiä (myös JSON-LD:ssä).**
   - Missä: tietosuoja, kaikki leveydet. `tietosuoja-390-fold.png`.
   - Korjaus: HOLD, kunnes omistaja toimittaa rekisterinpitäjän tiedot, perusteen, käsittelijän ja säilytysajan. Siihen asti sivustoa ei näytetä asiakkaille.
3. **Mobiilisuorituskykyä ei ole mitattu fyysisellä puhelimella** (rubriikin vaatimus), ja emuloitu tulos 9 % on rajalla.
   - Missä: index, 390.
   - Korjaus: aja 3 mittausta (mediaani) ja testi oikealla keskitason Android-puhelimella. Harkitse 3D:n rajaamista ≥ 768 px:iin tai kevyempää tekstuuria.

### Merkittävä
4. **3D-heron uuden sivun tekstuuri on pesty ja epäterävä**, ja aukioloaika ja alarivit ovat näkymättömiä.
   - Missä: index, 1440 ja 390. `gl-1440-55.png`, `tear-1750.png`.
   - Korjaus: korkeampi tekstuurin resoluutio ja anisotropia (`renderer.capabilities.getMaxAnisotropy()`), sRGB-väriavaruus tekstuuriin, tone mappingin/ympäristövalon pienennys ruudun pinnalla (MeshBasicMaterial näytölle) ja tummempi alateksti.
5. **Mobiilissa heron vierityksen keskivaiheilla ruutu on noin 70 % tyhjä.**
   - Missä: index, 390. `gl-390-40.png`, `gl-390-48.png`.
   - Korjaus: aloita uuden tekstin wipe jo lennon aikana (noin 0.35) tai lyhennä heron vierityspituutta mobiilissa (span 1350 → noin 800 px).
6. **Alasivujen ensimmäisestä näkymästä 55–65 % on tyhjää kolmiota**, ja Yhteys-sivun lomake on taitteen alla 390:llä.
   - Missä: kaikki alasivut, 390 ja 768. `folds-390.png`.
   - Korjaus: sama kuin kohta 1. Vähintään pienennä hero noin 60 vh:hon ja nosta sisältö kolmion päälle.
7. **Demokuvien teksti on alle 14 px:n tehollisessa koossa** (hinnasto, ruokalista, Työnäyte-kuvatekstit).
   - Missä: index, palvelut, prosessi, yhteys; erityisesti 390. `sec-1440-mita.png`, `palvelut-390-sheet.png`.
   - Korjaus: näytä rajattu yksityiskohta (crop ≥ 0,85 skaalassa) koko sivun pienoiskuvan sijaan, tai yksi demo kerrallaan puhelinkehyksessä.
8. **Palvelut ja Työprosessi ovat sama kuva/teksti-zigzag 4–5 kertaa**, ja jokaisen sivun loppu on sama kaava (lopetus + vino painike + viiva + UKK).
   - Missä: palvelut, prosessi, 1440. `palvelut-1440-sheet.png`, `prosessi-1440-sheet.png`.
   - Korjaus: yhdistä palvelut yhdeksi vertailevaksi typografiseksi listaksi, jossa on yksi iso demokuva. Prosessissa vaiheet voivat kulkea yhden kuvan päällä. Vaihtele lopetusta sivuittain.

### Pieni
9. **Viilto leikkaa uuden sivun "Salonki Siru" -otsikon alkutilassa.**
   - Missä: index, 1440 ja 390. `index-1440-fold.png`.
   - Korjaus: siirrä viivan keskipistettä tai laatan sijaintia niin, että viiva kulkee otsikon ohi.
10. **Hinnat-sivun h1 on "990 €"**, ja laskuri voi tuottaa ruudunlukijalle välilukuja.
    - Missä: hinnat. `hinnat-1440-fold.png`.
    - Korjaus: h1 "Hinnat", hinta omaksi elementikseen, laskurin luvut aria-hidden + valmis luku aria-labelina.
11. **"Hinta selviää demon jälkeen" vs "990 € alkaen" on ristiriidassa.**
    - Missä: hinnat. `hinnat-1440-sheet.png`.
    - Korjaus: "Lopullinen hinta selviää demon jälkeen."
12. **Navigaatio 17 px, yläpalkin painike 16 px ja sanamerkki 13 px** ovat alle 18 px:n periaatteen.
    - Missä: kaikki sivut. `measure.json`.
    - Korjaus: navi ja painike 18 px. Sanamerkki on logo-osa, joten se on hyväksyttävissä, jos omistaja niin linjaa.
13. **Ilman JS:ää yläpalkissa ei ole logoa.**
    - Missä: kaikki sivut. `nojs-index-1440-full.png`.
    - Korjaus: `.js`-luokan alle vain piilotus, eli `html:not(.js) .logo{visibility:visible}`.
14. **Havainnekuva-merkintä on tuplana** (kuvan sisällä ja figcaptionissa), ja 390:n reduced motion -tilassa heron merkintä leikkautuu.
    - Missä: palvelut, prosessi, yhteys, index-rm-390. `rm-index-390-full.png`.
    - Korjaus: poista kuvaan poltettu merkintä ja nosta figcaption leikkausalueen yläpuolelle.
15. **No-JS-julisteeseen on poltettu irrallinen sininen viivanpätkä.**
    - Missä: index, no-JS. `nojs-index-1440-full.png`.
    - Korjaus: julisteeseen ilman viivaa.
16. **Hinnat 390: "1 900–3 500 €" -lohko on sisennetty eri tavalla** kuin muu sisältö (vasen reuna noin 55 px vs 23 px).
    - Missä: hinnat, 390. `hinnat-390-sheet.png`.
    - Korjaus: sama vasen reuna kuin muulla sisällöllä.

## Mitä en pystynyt tarkistamaan
- Fyysisen puhelimen suorituskykyä ja oikeaa GPU-renderöintiä (vain swiftshader). 3D-kuvan terävyys voi olla oikealla GPU:lla hieman parempi, mutta tekstuurin pesu näkyy myös rakenteessa.
- Windowsin näkyvää vierityspalkkia (vw-otsikot): testiselain piilottaa palkin.
- Brand-flight-testin tarkkuusvaatimuksia (±3 px, CLS < 0,01, resize kesken lennon) en mitannut erikseen. Lopputilassa viiva päätyy K-haaran koordinaatteihin.
- Kuvien käyttöoikeuksia ja hintojen todenperäisyyttä (omistajan tieto).
- Rakentajan portteja (run_gates.mjs) en ajanut. Arvio perustuu kuviin ja omiin mittauksiin.
- Mahdollinen 3D-laatan repeämä sticky-vapautuksessa (`gl-1440-130.png`) jäi vahvistamatta.
