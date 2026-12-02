# Hero-kirjasto (rakentajalle)

Lähteet ja käyttöoikeus: sisäinen referenssiaineisto, ei julkaista eikä kopioida. Opitaan **tyyppi**, tehdään oma yrityskohtainen versio.
- Omistajan näyttötallenteet 2.12. (TikTok, Marcelo Design X: "Steal these interactions", "Stop designing boring hero sections"): `hero-ref-c1.webp`, `hero-ref-c2.webp`. Ruudut 1 kuva/s, liike päätelty ruuduista.
- supahero.io (kuratoitu kokoelma oikeiden sivujen heroista, osa screensdesignia), selattu Playwrightilla 2.12.: `supahero-thumbs-2026-12-02.jpg` (pikkukuvat). Havainnot pikkukuvista, ei sivujen liikettä.
- Awwwards (www.awwwards.com/websites/hero/): **ei auennut** 2.12. ("upstream request failed" / yhteys katkesi). Ei käytetty, ei arvattu.

## Tyypit

| id | nimi | tunnusmerkit | liike | sopii | varo | esimerkki |
|---|---|---|---|---|---|---|
| H1 | scroll-siirtymä | koko ruudun tunnelmakuva, otsikon sanat eri puolilla | skrolli vaihtaa kerrosta (syvyys, sävy, sanat eri nopeuksilla) | tarina: rakennus, ravintola, matkailu | tarvitsee 2–3 hyvää kuvaa | c1 "Transition as Scroll" |
| H2 | live-3D-tila | 3D-sisätila, kamera liikkuu | skrolli/osoitin ohjaa kameraa | remontti, sisustus | raskas; ei primitiivistä 3D:tä | c1 "Live 3D hero" |
| H3 | spatiaalinen selaus | tuotteet telineessä, klikkaus avaa yhden isona | kamera liukuu tuotteelta toiselle | verkkokauppa, valikoima | ei sivuttaisliukuria käyttäjälle | c1 "Spatial Browsing" |
| H4 | kosketeltava pinta | muotokuva/pinta, jonka kerros paljastuu osoittimella | osoitin/kosketus paljastaa tai vaihtaa kerroksen | henkilöbrändi, kampaamo, valokuvaaja | kaksi hyvää tilaa; mobiilissa kosketus | c1 "Touchable Surface", supahero Lando Norris |
| H5 | esine näyttämöllä | yksi tunnistettava esine lavalla, pieni leipäteksti nurkissa, lyhyt iskulause | esine kallistuu/leijuu, heijastus | tuote tai palvelu, jolla on yksi esine | esineen oltava laadukas | c2 kortti + aurinko, supahero Treize grammes, Shaga |
| H6 | jättityyppi + viivapiirros | valtava otsikko, päällä rautalanka/viivapiirros | malli pyörii/rakentuu skrollissa | arkkitehti, rakennus, suunnittelu, käsityö | teksti ei saa hukkua | c2 "Shaping Spaces", supahero 35mm |
| H7 | pimeä keskitetty + partikkeliobjekti | tumma, pieni keskitetty otsikko, partikkeli-/3D-objekti | objekti reagoi osoittimeen | tekoäly, data, teknologia | ei pienelle perinteiselle yritykselle | c2 Sorvine |
| H8 | tuote-UI sankarina | otsikko + CTA + iso kojelautakuva kaarikentällä | kortit nousevat | ohjelmisto | geneerinen, vältä | c2 mallit |
| H9 | keskitetty väriaalto | keskitetty otsikko pastelliaallolla | hidas aalto | kevyt brändi | geneerinen, vältä oletuksena | c2 mallit |
| H10 | abstrakti materiaali | täysleveä orgaaninen pinta/muoto, otsikko vasemmalla ylhäällä | hidas valon/muodon liike | terveys, tiede, hyvinvointi | tunnelma ilman sisältöä; tarvitsee oikean tarinan | supahero IntegratedBio |
| H11 | jättityyppi + kuvanauha | leveä otsikko, alla rivi oikeita kuvia | kuvat vaihtuvat automaattisesti, ei vieritettävä nauha | kulttuuri, tapahtumat, ravintola | kuvien oltava omia | supahero Did Global Cinema |
| H12 | pelkkä jättityyppi | valtava typografia on itse aihe (hinta, avainluku), ei kuvaa | luvut nousevat maskin takaa kerran | hinnat, avainluvut | luettavuus ennen efektiä | Kaurivo Hinnat |

## Päätössäännöt
1. Valitse yrityksen yhden tunnistettavan asian mukaan, ei sattumalta.
2. Sama tyyppi ei kahdella viereisellä sivulla; ei kahta samanlaista kuvaruudukkoa. Etusivun hero on oma tyyppinsä.
3. Pieni paikallinen yritys: oletus H1, H4, H5 tai H6. H2, H3, H7 vain jos uskottavasti ja kevyesti. H8 ja H9 vain perustellusti.
4. Jokaisella herolla: automaattinen tai klikattava liike, ei liukusäätimiä (poikkeus ennen/jälkeen), reduced-motion-versio, mobiiliversio, otsikko näkyy heti (poikkeus: brand-flight-intro etusivulla), suorituskykyraja kuten brand-flight.
5. Merkintä: jokaisen näkymän ensimmäinen osio saa `data-hero="H5"` (tyyppi) ja `data-hero-note="..."` (yhden rivin kuvaus). Konetarkistus: `page_rules` vaatii, että kunkin näkymän tyyppi on eri kuin muiden.

## Mallit ja käyttö Kaurivossa
Kaurivo v9 alasivut (etusivu = brand-flight-intro, oma tyyppinsä `B0`):
- Palvelut: H5 esine näyttämöllä
- Työprosessi: H6 jättityyppi + rakentuva viivapiirros
- Hinnat: H12 pelkkä jättityyppi
- Pyydä demo: H4 kosketeltava pinta
Toteutukset ovat sivun sisällä (`preview/kaurivo-v9/index.html`, `data-hero`-merkinnät); yleiset mallit eriytetään `engine/hero/`-kansioon, kun toinen sivusto käyttää samaa tyyppiä (ei etukäteen).
