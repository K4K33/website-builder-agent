# Hero-kirjasto (rakentajalle)

Lähteet ja käyttöoikeus: sisäinen referenssiaineisto, ei julkaista eikä kopioida. Opitaan **tyyppi**, tehdään oma yrityskohtainen versio.
- Omistajan näyttötallenteet 2.12. (TikTok, Marcelo Design X: "Steal these interactions", "Stop designing boring hero sections"): `hero-ref-c1.webp`, `hero-ref-c2.webp`. Ruudut 1 kuva/s, liike päätelty ruuduista.
- supahero.io (kuratoitu kokoelma oikeiden sivujen heroista, osa screensdesignia), selattu Playwrightilla 2.12.: `supahero-thumbs-2026-12-02.jpg` (pikkukuvat). Havainnot pikkukuvista, ei sivujen liikettä.
- Awwwards (www.awwwards.com/websites/hero/): **ei auennut** 2.12. ("upstream request failed" / yhteys katkesi). Ei käytetty, ei arvattu.

## Tyypit

Liike-sarake: **havaittu** vain omistajan videotallenteista (c1/c2); staattisista ruuduista (luettelo 4.12.) liike on **tuntematon**, eikä sitä arvata. Oletus: **käytä** = hyvä lähtökohta pienelle yritykselle, **harkiten** = vain kun aineisto/tavoite tukee, **vältä oletuksena** = geneerinen tai riskialtis, perustelu kirjattava.

| id | nimi | tunnusmerkit | liike | sopii (toimiala / brändi) | ei sovi | oletus |
|---|---|---|---|---|---|---|
| H1 | scroll-siirtymä | koko ruudun kuvakerrokset, sanat eri puolilla | havaittu: skrolli vaihtaa kerrosta | tarinalliset: matkailu, ravintola, rakentaminen; tunnelmallinen brändi | jos alle 2–3 hyvää omaa kuvaa; kiireinen tieto (hinnat) | käytä |
| H2 | live-/interaktiivinen 3D | 3D-tila tai -maisema, kamera/objekti | havaittu (c1) / tuntematon (ux5) | sisustus, arkkitehtuuri, tuote jolla oikea 3D-malli | pieni yritys ilman uskottavaa 3D-mallia; primitiivinen 3D | harkiten |
| H3 | spatiaalinen selaus | tuotteet telineessä, klikkaus avaa yhden | havaittu: kamera liukuu | verkkokauppa, valikoima, kalustemyymälä | palveluyritys; ei liukusäädintä käyttäjälle | harkiten |
| H4 | kosketeltava pinta | kuva, jonka kerros paljastuu osoittimella | havaittu: osoitin paljastaa | henkilöbrändi, kampaamo, valokuvaaja, ennen/jälkeen-työt | ei kahta hyvää tilaa; vakava/virallinen ala | käytä |
| H5 | esine näyttämöllä | yksi (tai sarja samaa) esinettä lavalla, väljä tila, pieni teksti | havaittu (c2) / muuten tuntematon | tuote, ruoka/juoma, käsityö, laite; palvelu jolla tunnistettava esine | ei laadukasta esinekuvaa; abstrakti palvelu ilman esinettä | käytä |
| H6 | jättityyppi + viivapiirros | iso otsikko, rautalanka/viivapiirros | havaittu (c2) / muuten tuntematon | arkkitehti, rakentaminen, suunnittelu, kuljetus/logistiikka, tekninen palvelu | lämmin kuluttajabrändi; viiva peittää tekstin | käytä |
| H7 | pimeä keskitetty + objekti/partikkeli | tumma, pieni otsikko, partikkeli- tai objektikehä | tuntematon | teknologia, data, musiikki/taide | pieni perinteinen paikallinen yritys | vältä oletuksena |
| H8 | tuote-UI sankarina | otsikko + CTA + iso tuotenäkymä | tuntematon | ohjelmisto, sovellus, palveluportaali | palvelu- ja käsityöyritys; ilman oikeaa tuotetta | vältä oletuksena |
| H9 | keskitetty väriaalto/pallo | keskitetty otsikko pastelli- tai gradienttikentällä | tuntematon | kevyt kuluttajasovellus | lähes kaikki: geneerinen AI-tyyli | vältä oletuksena |
| H10 | abstrakti materiaali/valo | täysleveä orgaaninen muoto, valojuova tai gradientti | tuntematon | terveys, tiede, kauneus, luova studio | kun tarina puuttuu; pelkkä tunnelma | harkiten |
| H11 | jättityyppi + oma kuvanauha/mosaiikki | iso otsikko, alla rivi tai ruudukko omia kuvia/töitä | tuntematon | portfolio, studio, kulttuuri, tapahtumat, ravintola, rakentaja jolla työkuvia | ei omia kuvia (kuvapankki paljastuu); ei vieritettävää nauhaa | käytä |
| H12 | pelkkä jättityyppi | typografia on aihe (sana, luku, merkki), minimaalinen tausta | tuntematon | hinnat ja luvut, vahva sanamerkki, luova toimisto, juridiikka/talous rauhallisena | kun nimi/sana ei kanna; luettavuus kärsii | käytä |
| H13 | kerrostettu jättisana + kohde | jättisana, jonka edessä/lomassa kohde (esine, henkilö, rakennus, maisema) | tuntematon | ravintola, juoma, muoti, matkailu, kiinteistö, tapahtuma; rohkea brändi | rauhallinen asiantuntija-ala; ilman irrotettavaa kohdetta | harkiten |
| H14 | jaettu näkymä | teksti toisella puolella, iso kuva toisella | tuntematon | kauneus/spa, ravintola, kiinteistö, asiantuntija jolla hyvä kuva | oletuksena (CLAUDE.md: jaettu hero ei oletus); jos sama kaava toistuu | vältä oletuksena |
| H15 | henkilö/hahmo + kelluvat kortit | keskitetty otsikko, irrotettu henkilö, kelluvia luku-/arviokortteja | tuntematon | koulutus, hyvinvointi – vain oikeilla luvuilla ja luvalla kuvaan | keksityt luvut/arviot (kielletty); geneerinen | vältä oletuksena |
| H16 | täysleveä kuva tai video + teksti | koko alueen tunnelmakuva/video, teksti päällä | tuntematon (video ux5:n väite) | matkailu, ulkoilu, kiinteistö, sisustus, autot, paikalliset palvelut joilla hyvä oma kuva | ilman omaa laadukasta kuvaa; valohalo kuvan päällä (kielletty) | käytä |
| H17 | karuselli | vaihtuvat viestit/kuvat yhdessä paneelissa | tuntematon (ux5:n väite) | useita yhtä tärkeitä tarjouksia | yksi selkeä viesti; käyttäjän vedettävä liukusäädin (kielletty) | vältä oletuksena |
| H18 | tumma SaaS-tuotenäkymä | tumma tausta, keskitetty otsikko, hehku, sähköpostikenttä, logorivi | tuntematon | ohjelmistoyritys | kaikki muut; geneerinen ("observability stack" -tyyppi) | **vältä oletuksena** |
| H19 | leijuva kollaasi | töitä/kuvia/esineitä hajallaan keskiön ympärillä | tuntematon | luova studio, portfolio, musiikki, nuorisobrändi | rauhallinen luottamusala; ilman omia töitä | harkiten |
| H20 | tekstivetoinen toteamus | kappaleen mittainen lause on hero, vähän kuvaa | tuntematon | asiantuntija, konsultti, tilitoimisto, juristi, studio | visuaalinen tuote/ruoka; liian pitkä lause mobiilissa | käytä |
| H21 | kuvitettu maailma | koko alueen kuvitettu kartta/maailma | tuntematon | lapset, matkailu, tapahtuma, leikkisä brändi | ilman tilattua kuvitusta (ei generoitua täytettä); vakava ala | harkiten |

Luettelo kaikista kirjatuista heroista lähteineen: `CATALOG-2026-12-04.md` (134 luokiteltua, 19 luokittelematonta).

## Päätössäännöt
1. Valitse yrityksen yhden tunnistettavan asian mukaan, ei sattumalta.
2. Sama tyyppi ei kahdella viereisellä sivulla; ei kahta samanlaista kuvaruudukkoa. Etusivun hero on oma tyyppinsä.
3. Valitse taulukon oletus-sarakkeen mukaan: ensin **käytä**-tyypit (H1, H4, H5, H6, H11, H12, H16, H20), sitten **harkiten** perustellusti; **vältä oletuksena** (H7, H8, H9, H14, H15, H17, H18) vain kirjatulla perustelulla. Valintajärjestys: tavoite → toimiala → aineisto (onko omia kuvia/esinettä) → brändin sävy (ks. decision-tree.json `hero-types.choose`).
4. Jokaisella herolla: automaattinen tai klikattava liike, ei liukusäätimiä (poikkeus ennen/jälkeen), reduced-motion-versio, mobiiliversio, otsikko näkyy heti (poikkeus: brand-flight-intro etusivulla), suorituskykyraja kuten brand-flight.
5. Merkintä: jokaisen näkymän ensimmäinen osio saa `data-hero="H5"` (tyyppi) ja `data-hero-note="..."` (yhden rivin kuvaus). Konetarkistus: `page_rules` vaatii, että kunkin näkymän tyyppi on eri kuin muiden.

## Mallit ja käyttö Kaurivossa
Kaurivo v9 alasivut (etusivu = brand-flight-intro, oma tyyppinsä `B0`):
- Palvelut: H5 esine näyttämöllä
- Työprosessi: H6 jättityyppi + rakentuva viivapiirros
- Hinnat: H12 pelkkä jättityyppi
- Pyydä demo: H4 kosketeltava pinta
Toteutukset ovat sivun sisällä (`preview/kaurivo-vanha-v9/index.html (vanha sivu, viitemateriaali)`, `data-hero`-merkinnät); yleiset mallit eriytetään `engine/hero/`-kansioon, kun toinen sivusto käyttää samaa tyyppiä (ei etukäteen).
