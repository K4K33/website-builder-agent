# Kierros 14 – vertailurakennus: Kaurivo suoraan Claude Codella

Kansio: `preview/kaurivo-claude/`. Rakentajan versio (`preview/kaurivo-uusi/`), rakentajan koodi ja portit ovat koskemattomia.
Sivut generoidaan komennolla `python3 gen.py` (kuusi HTML-sivua yhdestä lähteestä). Tyylit ovat tiedostossa `site.css` ja liike tiedostossa `site.js`. Suunnitelma ja kriittinen läpikäynti ovat tiedostossa `suunnitelma.md`.

## 1. Mitä tehtiin

**Sivut**
- Kuusi sivua: etusivu, Palvelut, Työprosessi, Hinnat, Yhteys ja Tietosuoja.
- Demot (`demot/ahven`, `kuura`, `siru`) on kopioitu muuttamattomina, ja niihin linkitetään.

**Ilme**
- Paletti "Yöhalli": pohja #111315, teksti #ece7dc, messinki #c9a66b ja pinta #1b1e21. Pintaväriä käytetään vain lomakkeen kentissä.
- Ei kortteja, laatikoita, pillereitä, värikaistoja eikä varjoja. Poikkeukset: UKK-haitari ja lomake.

**Fontti**
- Vertasin kolmea ehdokasta oikealla otsikolla (`vertailu/fontit.html`, `vertailu/fontit-1440.png`): Archivo Expanded, Anybody ja Unbounded.
- Valinta on **Archivo**, OFL-lisenssi, itse hostattu, 90 kt.
- Perustelut:
  - sama muuttuva tiedosto riittää sekä otsikkoon (leveys 125 %, paino 800) että leipätekstiin (100 %, 400);
  - Anybodyn leipäteksti on levoton;
  - Unbounded on liian pyöreä ja raskas.

**Tekstihetket**
- Yksi asia per noin yksi näyttö.
- Paikka vaihtelee: vasen ala, oikea ylä, vasen keski, oikea ala.
- Otsikko 2–4 riviä, tiukka riviväli ja raskas paino. Tukitekstiä 1–2 lausetta.

**Liike**
- Teksti terävöityy sumeasta ja nousee 18 px.
- Kesto 0,8 s, yksi käyrä `cubic-bezier(.16,1,.3,1)` ja porrastus 100 ms.
- Paljastus tapahtuu kerran eikä peruunnu. Vieritystä ei kaapata.
- Kun käyttäjä on pyytänyt vähemmän liikettä (`prefers-reduced-motion`) tai JavaScript on pois päältä, kaikki näkyy heti.

**K-avaus (vain etusivulla)**
- Iso K täyttää ensimmäisen näytön.
- Ensimmäisellä vierityksellä (puoli näyttöä) K liukuu ja pienenee yläpalkin logon paikalle ja vaihtuu siihen.
- Edistyminen kasvaa vain yhteen suuntaan, joten K ei palaa ylös vieritettäessä.

**Valikko**
- Hampurilaisvalikko vain alle 768 px:n leveydellä. Työpöydällä linkit ovat palkissa.
- Saavutettavuus: `aria-expanded`, Esc sulkee, fokus siirtyy ensimmäiseen linkkiin, Tab pysyy valikossa ja fokus palaa painikkeeseen.

**Mahdollisuudet etusivulla**
- Kuusi isoa linkkisanaa: pöytä- ja ajanvaraus, tarjouspyyntö, ennen ja jälkeen, laajempi sivusto, vanhan sivun uudistus ja ylläpito.
- Kukin vie demoon tai palvelun kohtaan.

**Säilytetyt faktat**
- Ilmainen demo ja kiinteä tarjous vasta demon jälkeen.
- Hinnat: 990 €, 1 900–3 500 €, +alv, 10–30 €/v ja 5–20 €/kk.
- Verkkotunnus asiakkaan omissa nimissä, ei referenssejä.
- UKK, FAQPage-merkintä ja mailto-lomake.
- hello@kaurivo.com näkyy vain Yhteys-sivulla. Muualla on vain "Pyydä oma demo".
- Merkintä "Havainnekuva, kuvitteellinen yritys" on jokaisen demokuvan alla.

**Vertailukuvat**
- `vertailu/<sivu>-<leveys>.jpg`: etusivu, palvelut, prosessi ja hinnat, leveydet 390/768/1100/1440.
- Ylärivillä rakentajan versio, alarivillä uusi. Kustakin kolme vierityskohtaa: alku, keskikohta ja loppu.

## 2. Mitä havaittiin

**Kriittisillä kierroksilla korjattu**
- Pitkät suomen sanat ("yrityksestäsi", "demopyynnössä", "käsittelemme") vuotivat yli 360–390 px:n leveydellä. Sanat katkesivat kesken palstassa ("Laajemp/i") ja piste jäi omalle rivilleen.
  - Korjaukset: palstan otsikkokoko pienemmäksi, `min-width:min-content` ja kolme otsikkoa muotoiltu uudelleen.
  - Tarkistus mittaa jokaisen otsikkosanan kuudella leveydellä: nyt 0 katkennutta sanaa. Ainoa poikkeus on tarkoituksellinen pehmeä tavuviiva sanassa "Tietosuoja­seloste".
- Leipäteksti näytti työpöydällä liian pieneltä isojen otsikoiden rinnalla. Johdanto ja leipä suurennettiin (enintään 32 px ja 24 px), osio-otsikot enintään 124 px.
- Prosessisivulla oli yksi kokonaan tyhjä näyttö. Hetken korkeus laskettiin 88 %:sta 72 %:iin näytöstä.
- Määritelmälistan ensimmäinen rivi oli kiinni otsikossa. Lisättiin väli.
- Yläpalkin painike rivittyi kahdelle riville 768 px:ssä. Korjattiin `nowrap`-asetuksella ja pienemmällä painikkeella 768–1000 px:n leveydellä.
- Alasivujen ensimmäinen näkymä oli liian tyhjä. Korkeus on nyt 76 % näytöstä; vain etusivulla, jossa K tarvitsee tilan, se on 100 %.
- Lomakkeen kentät olivat kiinni toisissaan puhelimessa. Lisättiin 22 px väli.
- impeccable-detektori löysi yhden asian: UKK-kysymyksen riviväli 1,25. Nostettu 1,3:een.

**Jäi tietoisesti (omistajan tulkittavaksi)**
- **K-avaus muutettu omistajan päätöksellä (17.12.2026, "Otsikko näkyviin heti").** Alkuperäinen kirjaimellinen toteutus peitti viestin: ensimmäisessä näkymässä oli vain K.
  - Nyt K on puhelimessa ja 768 px:ssä heron yläosassa (noin 40 % näytöstä), ja otsikko, johdanto ja painike ovat heti sen alla. Työpöydällä (≥ 900 px) K on oikealla ja teksti vasemmalla.
  - Ensimmäinen vieritys vie K:n palkin logoksi kuten ennenkin, eikä K palaa ylös vieritettäessä.
  - Heron otsikko on työpöydällä 7,2 vw (104 px 1440 px:ssä), ja etusivun lopetus on samaa kokoa. Osio-otsikot ovat 95 px.
  - Tarkistettu leveyksillä 360/390/768/1100/1440/1920: K ja teksti eivät mene päällekkäin, otsikko näkyy heti, teksti mahtuu näkymään, K telakoituu, ei sanakatkoja, ja reduced motion näyttää kaiken heti.
  - Porttimittaria ei ajettu uudelleen tämän muutoksen jälkeen; yllä oleva porttitaulukko koskee edellistä versiota.
- **Tyhjää tilaa on paljon**, erityisesti puhelimessa ja 768 px:ssä. Se johtuu periaatteesta "yksi asia kerrallaan, noin näytön kokoisena".
  - Rakentajan versio on tiheämpi. Uusi on rauhallisempi mutta pidempi vierittää.
  - Raja on makuasia, eikä sitä voi arvioida kuvista.
- **"Esimerkkihinnat":** nykyinen rakentajan hintasivu ei merkitse Kaurivon omia hintoja esimerkkihinnoiksi. Pidin ne kuten nyt.
  - Merkintä "esimerkkihinta" on vain demoyritysten kuvissa.
  - Jos Kaurivon omat hinnat ovat esimerkkejä, se pitää sanoa sivulla. Tarvitaan päätöksesi.
- **Prosessisivun ruokalistakuva** näytetään omana kuvanaan ilman varjoa tai sävytettyä taustaa. Kuvan tumma vihreä pohja on demosivun oma tausta, ei lisätty pinta.

## 3. Mitä testattiin (ja mitä ei)

**Ajettu tälle versiolle**
- Sisällön tiiviste (HTML + CSS + JS) `fac0f931ab64`, laskettu ennen porttiajoa.
- Vertailukuvat otettiin samasta versiosta porttien jälkeen.

**Kuvakaappaukset ja vieritys**
- Etusivu, palvelut, prosessi ja hinnat: 390/768/1100/1440 px, 5–6 vierityskohtaa ihmisen tapaan askelittain.
- Kaikki kuusi sivua: 390/768/1100/1440.
- Erillinen K-avauksen tarkistus 1440 ja 390 px:llä:
  - (a) puolivälissä;
  - (b) telakoitunut;
  - (c) takaisin ylhäällä: K ei palannut, ja otsikko on näkyvissä.

**Rakenne ja saavutettavuus**
- Vaakavieritys, rikkinäiset kuvat ja konsolivirheet: 0 lopullisessa ajossa kaikilla sivuilla ja leveyksillä.
- Valikko 390 px:
  - `aria-expanded` vaihtuu false → true → false;
  - fokus siirtyy ensimmäiseen linkkiin;
  - Tab pysyy valikossa;
  - Esc sulkee ja palauttaa fokuksen painikkeeseen.
- Valikko 1100 px: hampurilainen piilossa, linkit näkyvissä.
- `prefers-reduced-motion` ja JavaScript pois päältä: kaikilla kuudella sivulla 0 piilossa olevaa tekstiä. K-kerros ei näy.
- lang="fi", yksi h1 per sivu, otsikkojärjestys h1 → h2, kaikilla kuvilla alt-teksti ja kaikilla kentillä nimilappu.
- Kontrasti: teksti #ece7dc pohjalla #111315 on noin 15:1 ja messinki noin 8:1. Porttien A3-tarkistus meni läpi.

**Ensilataus**
- Kuristettuna: 150 ms RTT, 1,6 Mbit/s, CPU 4x, 390 px.

| Sivu | Uusi | Rakentaja |
|---|---|---|
| Etusivu | 129 kt, FCP 0,60 s, LCP 0,60 s | 262 kt, FCP 1,39 s, LCP 1,39 s |
| Palvelut | 243 kt, LCP 1,25 s | 374 kt, LCP 2,27 s |
| Hinnat | 108 kt, LCP 0,88 s | 217 kt, LCP 1,36 s |

- Mitattu paikallispalvelimelta yhdellä ajolla, ei toistoja.

**impeccable**
- Detektori ajettiin kuudelle sivulle ja tiedostolle `site.css`: yksi löydös, korjattu.
- Kritiikin tein itse tässä keskustelussa, en erillisellä arvioija-agentilla (ohje: ei turhia lisäagentteja). Se ei siis ole riippumaton arvio.

**Olemassa olevat portit vain mittarina**
Portteja ei muutettu. Tulokset on laskettu tarkistuksina kaikilla niiden leveyksillä.

| Portti | PASS | FAIL | Pääsyyt |
|---|---|---|---|
| details | 45 | 0 | – |
| load | 24 | 0 | – |
| layout_rules | 45 | 4 | A1: UKK (4 riviä) ja tietosuojahaitari (7 riviä) tunnistettiin viivariveiksi, koska niillä ei ole rakentajan UKK-merkintää. |
| typography_hierarchy | 206 | 11 | Tukiteksti on kaksi lyhyttä lausetta, portti haluaa yhden. |
| text_stage | 324 | 30 | Etusivun kuuden mahdollisuuden lista (raja 4) ja kahden lauseen tuet. |
| composition | 316 | 51 | Mahdollisuuslistan linkkisanat ovat osion suurin teksti. Yhteys-sivun väli otsikon yläpuolella on suurempi kuin 144 px. Sähköpostiosoitteen ja otsikon suhde on 1,27, kun raja on 1,4. |
| page_hierarchy | 219 | 77 | Uudessa versiossa jokainen hetki saa ison otsikon. Portti sallii display-koon vain herolle, ja lopetuksen pitää olla enintään 0,75 × hero. Tämä on periaatteiden suora ristiriita. |
| page_rules | 1379 | 133 | Rakentajan merkinnät puuttuvat (`data-hero`). Ohituslinkki "Siirry sisältöön" luetaan toiseksi painiketekstiksi. Etusivun ensimmäisessä näkymässä teksti on piilossa K-avauksen vuoksi. Tietosuojasivun otsikko on liian lyhyt. |
| experience | 253 | 82 | Rakentajan merkintä `data-depicts` puuttuu. Vierityskohdissa tekstiä on yhä paljastumassa, ja tyhjää on yli 70 %. Lomakkeen pinta (#1b1e21) on kolmas taustasävy. |

Johtopäätös: suurin osa hylkäyksistä on rakentajan merkintävaatimuksia tai uuden suunnan ristiriitoja porttien kanssa: isot otsikot joka hetkessä, kuusi mahdollisuutta ja tyhjä tila. Aitoja korjattavia ovat:
- tietosuojasivun `<title>`;
- Yhteys-sivun väli sähköpostiosion yläpuolella;
- etusivun ensimmäinen näkymä (ks. K-avauksen vaihtoehto).

**Ei testattu**
- Liikkeen tuntua: kuvakaappauksista ei voi arvioida ajoitusta, käyrää eikä K:n lentoa.
- Oikeaa selainta: Claude in Chrome ja sisäänrakennettu selain eivät olleet tämän pilvi-istunnon käytettävissä. Kaikki ajot tehtiin headless-Chromiumilla.
- Ruudunlukijaa (NVDA tai VoiceOver).
- Mailto-lomakkeen avautumista oikeassa sähköpostiohjelmassa.
- Safaria ja Firefoxia.

## 4. Mitä jäi tekemättä
- Riippumaton visuaaliarvio, koska lisäagentteja ei käynnistetty.
- Lopputarkistus oikeassa selaimessa (ei saatavilla).
- Archivon karsiminen pienemmäksi osajoukoksi: fontTools ei ole asennettu, ja asennus vaatisi lupasi. Nyt fontti on 90 kt.
- Edellä mainitut porttien aidot korjaukset: tietosuojasivun title ja Yhteys-sivun väli.
- Rakentajan merkinnät (`data-hero`, `data-depicts`, `data-section`). Ne jätettiin pois tarkoituksella, koska vertailu tehtiin ilman rakentajan kirjastoja.

## 5. Vertailu (ei arvosanaa)

**Rakentajan versio, vahvuudet**
- Tiheämpi: enemmän tietoa per näyttö, ja hinnat näkyvät puhelimessa yhdellä silmäyksellä.
- Otsikon ja leipätekstin hierarkia täyttää kaikki portit.
- Ennen ja jälkeen -vertailu on heti etusivun ensimmäisen näytön alla.

**Rakentajan versio, heikkoudet**
- Puhelimessa monta asiaa kilpailee samassa näytössä.
- Fontti on kapea ja yleisen näköinen.
- Ensilataus on noin kaksi kertaa raskaampi (262 kt vs. 129 kt etusivulla).
- Pieniä nimiöitä ("Nykyinen sivu", "Kaurivon demo").
- Yläpalkissa on hampurilaisvalikko myös työpöydällä.

**Uusi versio, vahvuudet**
- Yksi selkeä ajatus kerrallaan, ja isot otsikot kantavat sivua.
- Typografia on tunnistettava (Archivo Expanded 800).
- Kuusi mahdollisuutta näkyvät nimettyinä etusivulla.
- Kevyempi ja nopeampi.
- Linkit ovat työpöydällä palkissa.

**Uusi versio, heikkoudet**
- Paljon tyhjää ja pidempi vieritys.
- Etusivun viesti ei näy ennen ensimmäistä vieritystä.
- Hintasivu vaatii puhelimessa useita vierityksiä.
- Jaetun palstan otsikot (esim. Yhteys) jäävät 1100 px:ssä pienemmiksi kuin muut.
- Rikkoo rakentajan hierarkiaportteja.

## Rakentajalle opittu (ei toteutettu)
1. **Sanan katkeamisen tarkistus:** mitataan, katkeaako yksittäinen otsikkosana kahdelle riville, kaikilla leveyksillä (360–1920). Suomen pitkät yhdyssanat rikkovat palstaotsikoita, eikä nykyinen ylivuototarkistus huomaa katkoa, jos `overflow-wrap` on päällä.
2. **Hierarkiaportin "vain hero display-kokoa" -raja** sotii "yksi iso ajatus per näyttö" -sommittelua vastaan. Jos omistaja haluaa tämän suunnan, portti tarvitsee tilan, jossa jokainen kokonäytön hetki saa oman ison otsikkonsa, kunhan hetkiä erottaa vähintään noin 60 % näytön tila.
3. **Ohituslinkkiä ei lasketa painikkeeksi** page_rulesin "yksi painiketeksti" -tarkistuksessa.
4. **Lomakkeen pintasävy** on käytännön pinta, ei kolmas taustasävy (experience e).
5. **Leveä fontti (font-stretch) yhdestä muuttuvasta tiedostosta** otsikolle ja leipätekstille: yksi pyyntö, ja ilme on silti selvä.
6. **Ensimmäisen näkymän intro ei saa piilottaa viestiä** kokonaan. Introlle kannattaa antaa enimmäiskorkeus (esim. 60 % näytöstä), jotta otsikko näkyy heti.
7. **Palkin linkit työpöydällä ja hampurilainen vain puhelimessa** kannattaa tehdä oletukseksi myös rakentajassa.

## Työkalut

| Työkalu | Käyttö |
|---|---|
| frontend-design | Suunnitelma ja kriittinen vertailu yleisiin ratkaisuihin (`suunnitelma.md`). |
| impeccable | Detektori ajettiin (1 löydös, korjattu). Kritiikki tehtiin itse samassa keskustelussa, ei sen alihankinta-arvioijalla. |
| motion-design | Ajoitus, käyrä ja porrastus (premium-arkkityyppi, ei ylitystä). |
| Playwright (Node) | Kaikki kuvakaappaukset, vieritys-, ylivuoto-, sanakatko-, saavutettavuus- ja latausmittaukset. |
| Firecrawl | **Ei käytetty**, koska kutsut ovat maksullisia. Referenssisivut (VistaJet, SKIMS, Bottega Veneta, Jacquemus, Wheels Up) katsottiin ilmaiseksi Playwrightilla. Bottega Veneta esti pääsyn, ja Jacquemus oli huoltotilassa. |
| Claude in Chrome / sisäänrakennettu selain | Ei saatavilla tässä pilvi-istunnossa. |
| Olemassa olevat portit | Ajettiin mittarina; porttien koodiin ja asetuksiin ei koskettu. |

## Esikatselu
- Paikallisesti: `python3 -m http.server` kansiossa `preview/`, sitten osoite `/kaurivo-claude/index.html`.
- Yksityinen esikatselu (Artifact, näkyy vain omistajalle): https://claude.ai/artifact/7NXuzYe5APrpLCX9YhHXTz. Sivujen väliset linkit ja demot on julkaistu samaan esikatseluun; niiden toimivuutta Artifact-ympäristössä ei ole tarkistettu.
