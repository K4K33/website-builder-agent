# Hero-kirjasto (rakentajalle)

Lähteet ja käyttöoikeus: sisäinen referenssiaineisto, ei julkaista eikä kopioida. Opitaan **tyyppi**, tehdään oma yrityskohtainen versio.
- Omistajan näyttötallenteet 2.12. (TikTok, Marcelo Design X: "Steal these interactions", "Stop designing boring hero sections"): `hero-ref-c1.webp`, `hero-ref-c2.webp`. Ruudut 1 kuva/s, liike päätelty ruuduista.
- supahero.io (kuratoitu kokoelma oikeiden sivujen heroista, osa screensdesignia), selattu Playwrightilla 2.12.: `supahero-thumbs-2026-12-02.jpg` (pikkukuvat). Havainnot pikkukuvista, ei sivujen liikettä.
- Awwwards (www.awwwards.com/websites/hero/): **ei auennut** 2.12. ("upstream request failed" / yhteys katkesi). Ei käytetty, ei arvattu.

## Tyypit

Liike-sarake: **havaittu** vain omistajan videotallenteista (c1/c2); staattisista ruuduista (luettelo 4.12.) liike on **tuntematon**, eikä sitä arvata. Oletus: **käytä** = hyvä lähtökohta pienelle yritykselle, **harkiten** = vain kun aineisto/tavoite tukee, **vältä oletuksena** = geneerinen tai riskialtis, perustelu kirjattava.

| id | nimi | periaate (mitä tekee katsojalle) | tunnelmat | sovitus toiselta alalta (esimerkki) | tunnusmerkit | liike | varo | oletus |
|---|---|---|---|---|---|---|---|---|
| H1 | scroll-siirtymä | Katsoja kulkee paikan tai työn läpi vaihe vaiheelta; vieritys on matka, ei lista. | tarinallinen, eläytyvä, rauhallinen | matkailun kerroskuvat -> remonttiyrityksen työmaa purusta valmiiseen; ravintolan ilta -> tilitoimiston vuosi kuukausi kerrallaan | koko ruudun kuvakerrokset, sanat eri puolilla | havaittu: skrolli vaihtaa kerrosta | jos alle 2–3 hyvää omaa kuvaa; kiireinen tieto (hinnat) | käytä |
| H2 | live-/interaktiivinen 3D | Katsoja voi tutkia kohdetta itse; tunne, että asia on todellinen ja kolmiulotteinen. | tutkiva, tekninen, ylellinen | autoteollisuuden konfiguraattori -> keittiöremontin tila kääntyvänä mallina (vain oikealla mallilla) | 3D-tila tai -maisema, kamera/objekti | havaittu (c1) / tuntematon (ux5) | pieni yritys ilman uskottavaa 3D-mallia; primitiivinen 3D | harkiten |
| H3 | spatiaalinen selaus | Valikoima näkyy yhdellä silmäyksellä ja yksi kohde avautuu; vertailu ilman listaa. | järjestelmällinen, runsas, rauhallinen | kalustemyymälän teline -> leipomon päivän tuotteet hyllynä | tuotteet telineessä, klikkaus avaa yhden | havaittu: kamera liukuu | palveluyritys; ei liukusäädintä käyttäjälle | harkiten |
| H4 | kosketeltava pinta | Katsoja paljastaa muutoksen itse; luottamus syntyy omasta havainnosta, ei väitteestä. | leikkisä, henkilökohtainen, todistava | valokuvaajan ennen/jälkeen -> siivousyrityksen pinta ennen ja jälkeen; kampaamon tyyli -> verkkosivun vanha ja uusi ilme | kuva, jonka kerros paljastuu osoittimella | havaittu: osoitin paljastaa | ei kahta hyvää tilaa; vakava/virallinen ala | käytä |
| H5 | esine näyttämöllä | Yksi esine edustaa koko palvelua; paljon tyhjää tilaa antaa arvokkuutta ja rauhaa. | ylellinen, rauhallinen, käsityö, luottamus | yksityisilmailun yksi kone lavalla -> remonttiyrityksen yksi valmis yksityiskohta; muodin yksi asu -> tilitoimiston yksi selkeä raportti | yksi (tai sarja samaa) esinettä lavalla, väljä tila, pieni teksti | havaittu (c2) / muuten tuntematon | ei laadukasta esinekuvaa; abstrakti palvelu ilman esinettä | käytä |
| H6 | jättityyppi + viivapiirros | Suunnitelmallisuus näkyy: viiva ja mitta kertovat, että työ on harkittu ennen kuin aloitetaan. | tarkka, tekninen, luotettava | arkkitehdin piirros -> siivouspalvelun reitti kodin läpi; logistiikan kartta -> kotihoidon viikko | iso otsikko, rautalanka/viivapiirros | havaittu (c2) / muuten tuntematon | lämmin kuluttajabrändi; viiva peittää tekstin | käytä |
| H7 | pimeä keskitetty + objekti/partikkeli | Katse keskittyy yhteen pisteeseen pimeässä; mysteeri ja keskittyminen. | mystinen, tekninen, illallinen | musiikkilevyn kansi -> cocktailbaarin yksi lasi pimeässä | tumma, pieni otsikko, partikkeli- tai objektikehä | tuntematon | pieni perinteinen paikallinen yritys | vältä oletuksena |
| H8 | tuote-UI sankarina | Lopputulos näytetään heti; todiste ennen lupausta. | todistava, selkeä, moderni | ohjelmiston tuotenäkymä -> verkkosivupalvelun valmis sivu laitteessa; sovelluksen UI -> ajanvarauspalvelun oikea varausnäkymä | otsikko + CTA + iso tuotenäkymä | tuntematon | palvelu- ja käsityöyritys; ilman oikeaa tuotetta | vältä oletuksena |
| H9 | keskitetty väriaalto/pallo | Kevyt värikenttä; tunnelma ilman sisältöä. Vältä oletuksena. | kevyt | (ei suositeltu sovitus) | keskitetty otsikko pastelli- tai gradienttikentällä | tuntematon | lähes kaikki: geneerinen AI-tyyli | vältä oletuksena |
| H10 | abstrakti materiaali/valo | Materiaalin tai valon tuntu kantaa; aistimus ennen tietoa. | aistillinen, hiljainen, ylellinen | kosmetiikan valojuova -> saunarakentajan lämpö ja puun syy | täysleveä orgaaninen muoto, valojuova tai gradientti | tuntematon | kun tarina puuttuu; pelkkä tunnelma | harkiten |
| H11 | jättityyppi + oma kuvanauha/mosaiikki | Määrä ja jatkuvuus: paljon tehtyä työtä näkyy kerralla, typografia kehystää sen. | runsas, ahkera, luova | kulttuuritalon ohjelmanauha -> rakentajan työkuvat; studion mosaiikki -> ravintolan annokset | iso otsikko, alla rivi tai ruudukko omia kuvia/töitä | tuntematon | ei omia kuvia (kuvapankki paljastuu); ei vieritettävää nauhaa | käytä |
| H12 | pelkkä jättityyppi | Yksi asia, jota ei voi ohittaa (luku, sana); varmuus ja suoruus. | suora, varma, rohkea | juridiikan rauhallinen sana -> putkiliikkeen päivystysnumero; muotitalon nimi -> kahvilan yksi sana | typografia on aihe (sana, luku, merkki), minimaalinen tausta | tuntematon | kun nimi/sana ei kanna; luettavuus kärsii | käytä |
| H13 | kerrostettu jättisana + kohde | Kohde astuu jättisanan eteen; syvyys ja aikakauslehden rohkeus. | rohkea, juhlava, aikakauslehti | muodin kansikuva -> kiinteistövälittäjän talo nimen edessä; matkailun maisema -> veneveistämön vene sanan lomassa | jättisana, jonka edessä/lomassa kohde (esine, henkilö, rakennus, maisema) | tuntematon | rauhallinen asiantuntija-ala; ilman irrotettavaa kohdetta | harkiten |
| H14 | jaettu näkymä | Teksti ja kuva rinnakkain; selkeä mutta kulunut. Vain perustellusti. | selkeä, asiallinen | (vain perustellusti; ei oletus) | teksti toisella puolella, iso kuva toisella | tuntematon | oletuksena (CLAUDE.md: jaettu hero ei oletus); jos sama kaava toistuu | vältä oletuksena |
| H15 | henkilö/hahmo + kelluvat kortit | Kasvot ja todisteet yhdessä; vain oikeilla luvuilla ja luvalla. | henkilökohtainen, lämmin | koulutuksen opettaja -> hierojan oma vastaanotto (vain oikealla kuvalla) | keskitetty otsikko, irrotettu henkilö, kelluvia luku-/arviokortteja | tuntematon | keksityt luvut/arviot (kielletty); geneerinen | vältä oletuksena |
| H16 | täysleveä kuva tai video + teksti | Paikka ja tunne ensin; katsoja on siellä ennen kuin lukee mitään. | eläytyvä, avara, lämmin, ylellinen | matkailun maisema -> remonttiyrityksen valmis tila iltavalossa; autoteollisuuden ajokuva -> muuttofirman auto liikkeellä | koko alueen tunnelmakuva/video, teksti päällä | tuntematon (video ux5:n väite) | ilman omaa laadukasta kuvaa; valohalo kuvan päällä (kielletty) | käytä |
| H17 | karuselli | Useita yhtä tärkeitä viestejä samassa paikassa vuorotellen. | runsas, kaupallinen | (vain kun viestit ovat aidosti yhtä tärkeitä) | vaihtuvat viestit/kuvat yhdessä paneelissa | tuntematon (ux5:n väite) | yksi selkeä viesti; käyttäjän vedettävä liukusäädin (kielletty) | vältä oletuksena |
| H18 | tumma SaaS-tuotenäkymä | Tumma tuotenäkymä hehkulla; ohjelmistojen kieli. Vältä muilla aloilla. | tekninen | (ei sovi muille aloille) | tumma tausta, keskitetty otsikko, hehku, sähköpostikenttä, logorivi | tuntematon | kaikki muut; geneerinen ("observability stack" -tyyppi) | **vältä oletuksena** |
| H19 | leijuva kollaasi | Monta asiaa leijuu keskiön ympärillä; luovuus ja käsin koottu tuntu. | leikkisä, luova, runsas | studion portfolio -> käsityöläisen työt pöydällä; musiikkifestivaali -> leipomon leivonnaiset hajallaan | töitä/kuvia/esineitä hajallaan keskiön ympärillä | tuntematon | rauhallinen luottamusala; ilman omia töitä | harkiten |
| H20 | tekstivetoinen toteamus | Ääni ja asenne kantavat; yksi lause kertoo, kenen kanssa puhutaan. | rauhallinen, asiantunteva, suora | juristin toteamus -> verkkosivupalvelun lupaus; konsultin kappale -> remonttiyrityksen takuu omin sanoin | kappaleen mittainen lause on hero, vähän kuvaa | tuntematon | visuaalinen tuote/ruoka; liian pitkä lause mobiilissa | käytä |
| H21 | kuvitettu maailma | Kuvitettu maailma kutsuu löytämään; leikki ja kartta. | leikkisä, seikkailu, lämmin | lastenkirjan kartta -> kunnan tapahtumakalenteri (vain tilatulla kuvituksella) | koko alueen kuvitettu kartta/maailma | tuntematon | ilman tilattua kuvitusta (ei generoitua täytettä); vakava ala | harkiten |

Luettelo kaikista kirjatuista heroista lähteineen: `CATALOG-2026-12-04.md` (134 luokiteltua, 19 luokittelematonta).

## Päätössäännöt
1. **Periaate ensin, ei toimiala.** Kysy: mitä tämän yrityksen kävijän pitää tuntea ja nähdä ensin (luottamus, rauha, määrä, todiste, ääni)? Valitse tunnelman ja periaatteen mukaan. Toimiala ei rajaa: yksityisilmailun tai muodin sommittelu voi kantaa remonttiyrityksen luottamusta (sarake "sovitus toiselta alalta").
2. **Vähintään 3 vaihtoehtoa.** Jokaiselle sivulle ja osiolle valitaan vähintään 3 inspiraatiota koko kirjastosta (heroista ja osioista), joista ainakin yksi toiselta alalta. Valinta, perustelu tälle yritykselle ja sovitus (sommittelu, kuvasuhde, rytmi, liike) kirjataan `build/<slug>/design-notes.md`:hen. Portti: `engine/scroll/test/design_notes.test.mjs`.
3. **Sovita, älä kopioi.** Syvien korttien ruudukko ja mitat ovat yksi esimerkkitoteutus. Rakentaja muuttaa vähintään sommittelun, kuvasuhteen, rytmin ja liikkeen yrityksen aineiston mukaan.
4. **Sivun kieli johdetaan herosta.** Kuvat, mittakaava, tyhjä tila ja liike jatkuvat herosta osioihin; osiot eivät ole erillisiä palkkeja pinottuna heron perään. Viivarivit ja kovat väripalkit vain käytännön kohdissa (UKK, lomake).
5. Sama tyyppi ei kahdella viereisellä sivulla; ei kahta samanlaista kuvaruudukkoa. Etusivun hero on oma tyyppinsä. Kahdella asiakkaalla ei samaa osiosommittelua ilman perustelua (portfolio-portin akseli `compose`).
6. **vältä oletuksena** -tyypit (H7, H8, H9, H14, H15, H17, H18) vain kirjatulla perustelulla.
7. Jokaisella herolla: automaattinen tai klikattava liike, ei liukusäätimiä (poikkeus ennen/jälkeen), reduced-motion-versio, mobiiliversio, otsikko näkyy heti (poikkeus: intro etusivulla), suorituskykyraja kuten brand-flight.
8. Merkintä: jokaisen näkymän ensimmäinen osio saa `data-hero="H5"` (tyyppi) ja `data-hero-note="..."` (yhden rivin kuvaus). Konetarkistus: `page_rules` vaatii, että kunkin näkymän tyyppi on eri kuin muiden.

Yksittäisten asiakkaiden käyttöhistoria on erillään säännöistä: `kaurivo-oma-sivu.md` (yhden sivuston kirjaus, ei malli).

## DNA (7.12.2026)

Koneen luettava lähde: `dna.json`. Alla olevat ruudukko-, tyyppi-, rytmi-, väri- ja liikearvot ovat **yksi esimerkkitoteutus, ei kopioitava pohja**; "Osioperhe" on suositus, ei raja; portti `engine/scroll/test/hero_dna.test.mjs` vertaa osioiden `sections`-arvoja sivun laskettuihin tyyleihin.

- **Syvä DNA (6):** H8, H6, H11, H12, H20, H16. Vain näitä saa käyttää sivun herona.
- **Lyhyt kortti, DNA puuttuu (15):** H1, H2, H3, H4, H5, H7, H9, H10, H13, H14, H15, H17, H18, H19, H21. Lyhyt kortti = yllä olevan taulukon rivi. Ennen käyttöä kirjoitetaan syvä DNA ja raportoidaan se.
- Lähteet ovat staattisia ruutuja, joten kaikkien syvien korttien liike on **suunniteltu, ei havaittu** (H6:n viivapiirros on nähty omistajan c2-tallenteessa).

### H8 tuote-UI sankarina
- **Ruudukko:** 12 saraketta, sisältö max 1280 px. Otsikkopalsta 5/12 vasemmalla ylhäällä, laitteet 7/12 oikealla ja porrastettuna sarakerajan yli (selain taakse, puhelin eteen ja alemmas). Epäsymmetrinen; laitteiden alareuna ei ole otsikon alareunan tasossa.
- **Tyyppiasteikko:** Otsikko 64–88 px / leipä 18–20 px (suhde 3,5–5). Osioissa otsikko 2,2–4,5 × leipä. Kehysten sisällä oikea sivu omalla typografiallaan; Kaurivon oma teksti ei mene kehyksen päälle.
- **Rytmi:** Väljä: osioiden pystyväli 120–180 px työpöydällä. Vuorottelu artefakti (kehys tai kuvakaappauksen lähikuva) → lyhyt selittävä teksti. Joka toinen osio alkaa artefaktilla.
- **Värirooli:** Pohja rauhallinen (base tai ink), väri tulee esimerkkisivujen kuvakaappauksista. Korostusväri vain painikkeeseen, linkkeihin ja pieniin merkintöihin (≤ 5 % pinta-alasta). Ei kylläistä pohjaväriä.
- **Liike:** Laitteet nousevat eri nopeuksilla natiivin vierityksen mukana (selain hitaammin, puhelin nopeammin, ero ≤ 60 px). Kuvakaappaus vierii kehyksen sisällä hitaasti, jotta näkyy, että sivu on oikea. Reduced motion: laitteet paikallaan, kuvakaappaus ylhäältä.
- **Osioperhe:** S01 laite-esittely, S02 ennen ja jälkeen, S03 aikajana, S05 työnauha, S08 toteamuskappale, S09 lomake ensin, S14 lähikuva, S15 loppukehotus
- **Portti perijöille:** otsikko/leipä 2.2–4.5, palstoja [1, 2], taustaroolit base, surface, ink

### H6 jättityyppi + viivapiirros
- **Ruudukko:** 12 saraketta, ohuet hiusviivat (1 px) jakavat alueen. Otsikko levittäytyy 8–12 sarakkeelle; piirros ankkuroituu viivoihin, ei kellu.
- **Tyyppiasteikko:** Otsikko 96–160 px / leipä 18 px (suhde 6–9). Osioissa 3–6 × leipä; väliotsikot tiiviillä rivivälillä.
- **Rytmi:** Viiva jatkuu osiosta toiseen (aikajanan selkäranka). Tiheä–väljä-vuorottelu: tiivis lista viivan vieressä, sitten yksi väljä iso sana.
- **Värirooli:** Kaksi sävyä: ink-viiva ja -teksti base-pohjalla; yksi korostusväri vain piirroksen etenemiselle (täyttyvä viiva).
- **Liike:** Viiva piirtyy vierityksen tahdissa (stroke-dashoffset), ei ajastettuna. Reduced motion: viiva valmiina.
- **Osioperhe:** S03 aikajana, S04 pohjapiirroskohtaus, S06 jättiluku, S07 ehtolista, S08 toteamuskappale, S11 UKK-lista, S13 palvelurivistö, S15 loppukehotus
- **Portti perijöille:** otsikko/leipä 3–6.5, palstoja [1, 2], taustaroolit base, surface

### H11 jättityyppi + oma kuvanauha/mosaiikki
- **Ruudukko:** Otsikko 12 sarakkeella; kuvanauha täysleveä (reunasta reunaan), kuvat eri korkuisia mutta yhteinen yläreuna tai alareuna.
- **Tyyppiasteikko:** Otsikko 88–140 px / leipä 18 px (suhde 5–8). Osioissa 2,5–5 × leipä; kuvatekstit 14–15 px.
- **Rytmi:** Nauha ↔ typografia vuorottelee tiiviisti (pystyväli 64–112 px). Kuvat koskettavat toisiaan tai väli ≤ 16 px; ei korttireunoja.
- **Värirooli:** Neutraali pohja, väri kuvista. Ink-teksti; korostus vain linkeissä.
- **Liike:** Nauha liukuu vaakasuunnassa hitaasti pystyvierityksen mukana (ei vaakavieritystä käyttäjälle). Reduced motion: nauha paikallaan.
- **Osioperhe:** S01 laite-esittely, S04 pohjapiirroskohtaus, S05 työnauha, S12 täysleveä kuva + teksti, S13 palvelurivistö, S14 lähikuva, S15 loppukehotus
- **Portti perijöille:** otsikko/leipä 2.5–5.5, palstoja [1, 2, 3], taustaroolit base, surface, ink

### H12 pelkkä jättityyppi
- **Ruudukko:** Luku 8–12 sarakkeella, selite 4 sarakkeella luvun alla tai vieressä alareunasta tasattuna. Laajat tyhjät alueet ovat tarkoituksellisia mutta ankkuroituja lukuun.
- **Tyyppiasteikko:** Luku 160–320 px / leipä 18 px (suhde 9–16). Osioissa luvut ja hinnat 3–8 × leipä; taulukot tabular-nums.
- **Rytmi:** Iso luku → tiivis ehtolista hiusviivoilla → iso luku. Ei kuvia; typografia on kuva.
- **Värirooli:** Kaksi sävyä (base + ink tai käänteinen). Korostus yhdessä luvussa tai sanassa per osio.
- **Liike:** Luku asettuu kerran näkyviin tullessa (koko/paino, ei laskuria). Reduced motion: staattinen.
- **Osioperhe:** S06 jättiluku, S07 ehtolista, S08 toteamuskappale, S10 yhteystiedot, S11 UKK-lista, S15 loppukehotus, S17 muokattava hinnasto
- **Portti perijöille:** otsikko/leipä 3–9, palstoja [1, 2], taustaroolit base, ink

### H20 tekstivetoinen toteamus
- **Ruudukko:** Teksti 6–7 sarakkeella (rivin pituus 28–45 merkkiä otsikossa), lomake 5 sarakkeella vieressä. Ei kuvaa.
- **Tyyppiasteikko:** Otsikkokappale 40–60 px / leipä 18 px (suhde 2–3,5). Osioissa 1,6–3 × leipä; rauhallinen asteikko.
- **Rytmi:** Tiivis ja hiljainen: pystyväli 64–96 px. Lyhyitä osioita, jokainen yksi asia.
- **Värirooli:** Base-pohja, ink-teksti, korostus vain lähetä-painikkeessa ja fokuksessa.
- **Liike:** Rivit tulevat näkyviin kerran, lyhyesti (≤ 400 ms). Lomake ei liiku. Reduced motion: ei liikettä.
- **Osioperhe:** S03 aikajana, S07 ehtolista, S08 toteamuskappale, S09 lomake ensin, S10 yhteystiedot, S11 UKK-lista, S15 loppukehotus
- **Portti perijöille:** otsikko/leipä 1.6–3.2, palstoja [1, 2], taustaroolit base, surface

### H16 täysleveä kuva tai video + teksti
- **Ruudukko:** Kuva reunasta reunaan; teksti 5–6 sarakkeella kuvan tekstivapaalla alueella ([data-text-free]).
- **Tyyppiasteikko:** Otsikko 56–96 px / leipä 18–20 px (suhde 3–5). Osioissa 2–4 × leipä.
- **Rytmi:** Täysleveä kuva ↔ kapea tekstipalsta vuorottelee; kuvaosio vähintään 80 vh.
- **Värirooli:** Väri kuvasta; tekstipohja kuvan tumma tai vaalea alue, ei valohaloja. Korostus kuvan omasta sävystä.
- **Liike:** Hidas skaalaus 1,00 → 1,06 tai parallaksi ≤ 40 px vierityksen mukana. Reduced motion: staattinen.
- **Osioperhe:** S02 ennen ja jälkeen, S05 työnauha, S08 toteamuskappale, S12 täysleveä kuva + teksti, S14 lähikuva, S15 loppukehotus
- **Portti perijöille:** otsikko/leipä 2–4.5, palstoja [1, 2], taustaroolit base, ink, image
