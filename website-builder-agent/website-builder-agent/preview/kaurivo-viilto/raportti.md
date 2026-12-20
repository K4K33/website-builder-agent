# Kierros 15 – Viisto viilto, vaihe 2o: arvion pienet viat 9–16

Tila: **HOLD.** Ei julkaisua. Portteja ei muutettu. Korjaa riippumattoman arvion (2j) pienet viat 9–16.

## 1. Mitä tehtiin
- **9 Viilto ja "Salonki Siru" -otsikko.** Lasilaatan alkuasento siirtyi ylemmäs ja pieneni (`hero3d.js`, `newRig` x 0,15 → 0, y −0,1 → 0,13, koko 0,8 → 0,74). Vanha teräslevy ja viiva pysyvät paikallaan, joten 3D-viiva ja SVG-viiva kulkevat yhä yhdessä. Loppuasento (s = 1) on ennallaan.
- **10 Hinnat-otsikko ruudunlukijalle.** Laskurin numerot ovat `role="img"`-ryhmässä, jonka nimi on valmis luku. Ruudunlukija kuulee "Hinnat: 990 €" ja "1 900–3 500 €" myös kesken laskurin. Näkyvä ulkoasu ei muuttunut.
- **11** Lopetuksen otsikko on nyt "Lopullinen hinta selviää demon jälkeen."
- **12** Navi, yläpalkin painike ja puhelimen Valikko-painike 18 px (ennen 17/16/17). Sanamerkki (13 px) on logon osa; jätetty ennalleen omistajan linjattavaksi.
- **13** Ilman JS:ää yläpalkin logo näkyy (`html:not(.js) .logo{visibility:visible}`).
- **14 Havainnekuvamerkintä kerran.**
  - Kuviin poltetut merkinnät poistettiin kaappaamalla kuvat uudelleen: `tools/demokuvat.js` ja `tools/kaappaa.js` piilottavat demon oman merkintätekstin vain kaappaushetkellä (demoja ei muutettu). Uudet kuvat: `ahven-alku-*`, `ahven-jalki-*` ("Purku · havainnekuva…" → "Purku"), `siru-vanha`, `siru-vanha-m`, `siru-vanha-j`, `siru-vanha-j-m`.
  - `siru-uusi-t` (3D-tekstuuri, rajattu demopalkista) korjattiin peittämällä merkintä taustavärillä tasaisella alueella; -m pienennetty siitä.
  - Sivun oma figcaption-merkintä jäi jokaiseen kuvaan.
  - Staattisessa tilassa (ilman JS:ää, reduced motion) laatta ja sen merkintä nostettiin kokonaan viiston vaalean reunan yläpuolelle: merkintä ei enää leikkaudu 390:llä eikä 1440:llä (1440:llä se oli kokonaan piilossa).
- **15** Julisteet renderöitiin ilman viivaa (`hero3d.js`:ään valinta `cut`, `still.html?nocut`). `tools/julisteet.js` tekee nyt kaikki kuusi julistetta (alku- ja loppuasento × 390/1440/2600). Kaikki tekstuurin käyttäjät saivat merkinnättömän uuden sivun.
- **16** Hinnat 390: arvion kuvassa ollut eri sisennys kuului vanhaan diagonaaliheroon, joka vaihtui 2k:ssa. Nykyisessä herossa molemmat hinnat alkavat samasta reunasta (mitattu kuvasta, 24 px).

## 2. Mitä havaittiin
- Ensimmäinen versio kohdasta 10 käytti ruudunlukijalle piilotettua tekstiä (`.sr`, 1 px). page_rules luki sen leikatuksi tekstiksi ja kaatui 24 uudella rivillä. Portteja ei muutettu; tilalle tuli `role="img"` + `aria-label`, joka ei tarvitse piilotekstiä.
- Laatan kolmesta kokeillusta asennosta kaksi osui yhä otsikon loppuun tai peitti vanhan sivun. Valittu asento ohittaa otsikon 390, 768, 1440 ja 1920 px:llä, 768:lla väli on pienin.
- Staattisessa tilassa merkintä on edelleen selvästi laatan alapuolella, koska 3D-kuvan alaosa on läpinäkyvää. Ei muutettu.
- Reduced motion -tilassa etusivun yläpalkin logo ilmestyy vasta, kun sivun sanamerkki on vieritetty pois (tarkoituksellinen, ei kahta logoa samaan aikaan).
- Vertailu: `vertailu/pienet-2o/` (etusivu 1440, etusivu ilman JS:ää 1440, reduced motion 390, hinnat 390, demokuvan merkintä).

## 3. Mitä testattiin
- Kuvakaappaukset: etusivun ensimmäinen näkymä 3D:llä 390, 768, 1440 ja 1920; ilman JS:ää 390 ja 1440; reduced motion 390 ja 1440; hinnat 390 ja 1440; yläpalkki 768 ja 1100 (navi 18 px mahtuu, 768:lla logon ja navin väli 54 px). Katsottu silmin.
- Saavutettavuuspuu (Playwright): hinnat-h1 "Hinnat: 990 €" ja hinnat valmiina lukuina myös laskurin aikana.
- Päällekkäisyys 0 / 2916, teksti 552 solmua 0 virhettä, demoteksti PASS kaikki, terävyys PASS (9 kuvaa 390 ja 1440), hinnat ja K liikkuvat kerran PASS, heikko laite PASS kaikki.
- Täydet portit (g17) verrattuna 2n:n lähtötasoon g16d, porttikoodia ei muutettu: jokaisen 17 portin FAIL-määrä on sama (composition 34, experience 122, hero_dna 19, text_stage 31, typography_hierarchy 41, page_hierarchy 70, page_rules 75, nav_menu 48, design_notes 12, muut 8 porttia 0). Normalisoitu rivivertailu on sama, paitsi että page_hierarchyn hinnat-riveillä näkyvät uudet otsikkotekstit.
- Ei ajettu: vanha reduced motion -aikajanaskripti (prosessin aikajana poistui 2n:ssä).

## 4. Mitä jäi tekemättä
- Ei riippumatonta arviota (vaatii luvan). Ei fyysistä puhelintestiä eikä oikeaa ruudunlukijaa (nimet tarkistettu Playwrightin saavutettavuuspuusta).
- Sanamerkin 13 px: omistajan linjaus.
- `img/siru-vanha-c.webp` odottaa poistolupaa. Tietosuojaselosteen omistajan tiedot ovat yhä auki.

## 5. Suositus
Arvion kaikki viat (1–16) on nyt käsitelty. Seuraavaksi uusi riippumaton arvio, kun annat siihen luvan.

