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

## DNA (7.12.2026)

Koneen luettava lähde: `dna.json`; portti `engine/scroll/test/hero_dna.test.mjs` vertaa osioiden `sections`-arvoja sivun laskettuihin tyyleihin.

- **Syvä DNA (6):** H8, H6, H11, H12, H20, H16. Vain näitä saa käyttää sivun herona.
- **Lyhyt kortti, DNA puuttuu (15):** H1, H2, H3, H4, H5, H7, H9, H10, H13, H14, H15, H17, H18, H19, H21. Lyhyt kortti = yllä olevan taulukon rivi. Ennen käyttöä kirjoitetaan syvä DNA ja raportoidaan se.
- Lähteet ovat staattisia ruutuja, joten kaikkien syvien korttien liike on **suunniteltu, ei havaittu** (H6:n viivapiirros on nähty omistajan c2-tallenteessa).

### H8 tuote-UI sankarina
- **Kaurivossa:** Etusivu: aidot Kuura-, Siru- ja Ahven-esimerkkisivut selain- ja puhelinkehyksissä porrastettuina. Tuote (verkkosivu) on itse kuva.
- **Ruudukko:** 12 saraketta, sisältö max 1280 px. Otsikkopalsta 5/12 vasemmalla ylhäällä, laitteet 7/12 oikealla ja porrastettuna sarakerajan yli (selain taakse, puhelin eteen ja alemmas). Epäsymmetrinen; laitteiden alareuna ei ole otsikon alareunan tasossa.
- **Tyyppiasteikko:** Otsikko 64–88 px / leipä 18–20 px (suhde 3,5–5). Osioissa otsikko 2,2–4,5 × leipä. Kehysten sisällä oikea sivu omalla typografiallaan; Kaurivon oma teksti ei mene kehyksen päälle.
- **Rytmi:** Väljä: osioiden pystyväli 120–180 px työpöydällä. Vuorottelu artefakti (kehys tai kuvakaappauksen lähikuva) → lyhyt selittävä teksti. Joka toinen osio alkaa artefaktilla.
- **Värirooli:** Pohja rauhallinen (base tai ink), väri tulee esimerkkisivujen kuvakaappauksista. Korostusväri vain painikkeeseen, linkkeihin ja pieniin merkintöihin (≤ 5 % pinta-alasta). Ei kylläistä pohjaväriä.
- **Liike:** Laitteet nousevat eri nopeuksilla natiivin vierityksen mukana (selain hitaammin, puhelin nopeammin, ero ≤ 60 px). Kuvakaappaus vierii kehyksen sisällä hitaasti, jotta näkyy, että sivu on oikea. Reduced motion: laitteet paikallaan, kuvakaappaus ylhäältä.
- **Osioperhe:** S01 laite-esittely, S02 ennen ja jälkeen, S03 aikajana, S05 työnauha, S08 toteamuskappale, S09 lomake ensin, S14 lähikuva, S15 loppukehotus
- **Portti perijöille:** otsikko/leipä 2.2–4.5, palstoja [1, 2], taustaroolit base, surface, ink

### H6 jättityyppi + viivapiirros
- **Kaurivossa:** Prosessi: suuri otsikko ja viivapiirros, joka jatkuu aikajanan pystyviivaksi.
- **Ruudukko:** 12 saraketta, ohuet hiusviivat (1 px) jakavat alueen. Otsikko levittäytyy 8–12 sarakkeelle; piirros ankkuroituu viivoihin, ei kellu.
- **Tyyppiasteikko:** Otsikko 96–160 px / leipä 18 px (suhde 6–9). Osioissa 3–6 × leipä; väliotsikot tiiviillä rivivälillä.
- **Rytmi:** Viiva jatkuu osiosta toiseen (aikajanan selkäranka). Tiheä–väljä-vuorottelu: tiivis lista viivan vieressä, sitten yksi väljä iso sana.
- **Värirooli:** Kaksi sävyä: ink-viiva ja -teksti base-pohjalla; yksi korostusväri vain piirroksen etenemiselle (täyttyvä viiva).
- **Liike:** Viiva piirtyy vierityksen tahdissa (stroke-dashoffset), ei ajastettuna. Reduced motion: viiva valmiina.
- **Osioperhe:** S03 aikajana, S04 pohjapiirroskohtaus, S06 jättiluku, S07 ehtolista, S08 toteamuskappale, S11 UKK-lista, S13 palvelurivistö, S15 loppukehotus
- **Portti perijöille:** otsikko/leipä 3–6.5, palstoja [1, 2], taustaroolit base, surface

### H11 jättityyppi + oma kuvanauha/mosaiikki
- **Kaurivossa:** Palvelut: iso otsikko ja nauha esimerkkisivujen kuvakaappauksista; pohjapiirroskohtaus säilyy.
- **Ruudukko:** Otsikko 12 sarakkeella; kuvanauha täysleveä (reunasta reunaan), kuvat eri korkuisia mutta yhteinen yläreuna tai alareuna.
- **Tyyppiasteikko:** Otsikko 88–140 px / leipä 18 px (suhde 5–8). Osioissa 2,5–5 × leipä; kuvatekstit 14–15 px.
- **Rytmi:** Nauha ↔ typografia vuorottelee tiiviisti (pystyväli 64–112 px). Kuvat koskettavat toisiaan tai väli ≤ 16 px; ei korttireunoja.
- **Värirooli:** Neutraali pohja, väri kuvista. Ink-teksti; korostus vain linkeissä.
- **Liike:** Nauha liukuu vaakasuunnassa hitaasti pystyvierityksen mukana (ei vaakavieritystä käyttäjälle). Reduced motion: nauha paikallaan.
- **Osioperhe:** S01 laite-esittely, S04 pohjapiirroskohtaus, S05 työnauha, S12 täysleveä kuva + teksti, S13 palvelurivistö, S14 lähikuva, S15 loppukehotus
- **Portti perijöille:** otsikko/leipä 2.5–5.5, palstoja [1, 2, 3], taustaroolit base, surface, ink

### H12 pelkkä jättityyppi
- **Kaurivossa:** Hinnat: 990 € -jättityyppi on hero; 'Hinta sovitaan yksilöllisesti' ja muokattava hinnasto säilyvät.
- **Ruudukko:** Luku 8–12 sarakkeella, selite 4 sarakkeella luvun alla tai vieressä alareunasta tasattuna. Laajat tyhjät alueet ovat tarkoituksellisia mutta ankkuroituja lukuun.
- **Tyyppiasteikko:** Luku 160–320 px / leipä 18 px (suhde 9–16). Osioissa luvut ja hinnat 3–8 × leipä; taulukot tabular-nums.
- **Rytmi:** Iso luku → tiivis ehtolista hiusviivoilla → iso luku. Ei kuvia; typografia on kuva.
- **Värirooli:** Kaksi sävyä (base + ink tai käänteinen). Korostus yhdessä luvussa tai sanassa per osio.
- **Liike:** Luku asettuu kerran näkyviin tullessa (koko/paino, ei laskuria). Reduced motion: staattinen.
- **Osioperhe:** S06 jättiluku, S07 ehtolista, S08 toteamuskappale, S10 yhteystiedot, S11 UKK-lista, S15 loppukehotus, S17 muokattava hinnasto
- **Portti perijöille:** otsikko/leipä 3–9, palstoja [1, 2], taustaroolit base, ink

### H20 tekstivetoinen toteamus
- **Kaurivossa:** Yhteys: kappaleen mittainen lause ja lomake heti ensimmäisessä näkymässä.
- **Ruudukko:** Teksti 6–7 sarakkeella (rivin pituus 28–45 merkkiä otsikossa), lomake 5 sarakkeella vieressä. Ei kuvaa.
- **Tyyppiasteikko:** Otsikkokappale 40–60 px / leipä 18 px (suhde 2–3,5). Osioissa 1,6–3 × leipä; rauhallinen asteikko.
- **Rytmi:** Tiivis ja hiljainen: pystyväli 64–96 px. Lyhyitä osioita, jokainen yksi asia.
- **Värirooli:** Base-pohja, ink-teksti, korostus vain lähetä-painikkeessa ja fokuksessa.
- **Liike:** Rivit tulevat näkyviin kerran, lyhyesti (≤ 400 ms). Lomake ei liiku. Reduced motion: ei liikettä.
- **Osioperhe:** S03 aikajana, S07 ehtolista, S08 toteamuskappale, S09 lomake ensin, S10 yhteystiedot, S11 UKK-lista, S15 loppukehotus
- **Portti perijöille:** otsikko/leipä 1.6–3.2, palstoja [1, 2], taustaroolit base, surface

### H16 täysleveä kuva tai video + teksti
- **Kaurivossa:** Varalla (ei tämän sivuston sivuilla nyt). Sopii asiakasdemoihin, joilla on oma vahva kuva.
- **Ruudukko:** Kuva reunasta reunaan; teksti 5–6 sarakkeella kuvan tekstivapaalla alueella ([data-text-free]).
- **Tyyppiasteikko:** Otsikko 56–96 px / leipä 18–20 px (suhde 3–5). Osioissa 2–4 × leipä.
- **Rytmi:** Täysleveä kuva ↔ kapea tekstipalsta vuorottelee; kuvaosio vähintään 80 vh.
- **Värirooli:** Väri kuvasta; tekstipohja kuvan tumma tai vaalea alue, ei valohaloja. Korostus kuvan omasta sävystä.
- **Liike:** Hidas skaalaus 1,00 → 1,06 tai parallaksi ≤ 40 px vierityksen mukana. Reduced motion: staattinen.
- **Osioperhe:** S02 ennen ja jälkeen, S05 työnauha, S08 toteamuskappale, S12 täysleveä kuva + teksti, S14 lähikuva, S15 loppukehotus
- **Portti perijöille:** otsikko/leipä 2–4.5, palstoja [1, 2], taustaroolit base, ink, image
