# Kaurivo – animaation laatuplaybook

Aiheesta riippumaton ohje hyvälaatuiseen scroll-animaatioon **mille tahansa alalle**. Rakentaja (myös ilmaiset
mallit, esim. Gemma/Qwen) ei keksi animaatiota itse: se tutkii työn, valitsee valmiin moduulin päätöspuusta,
täyttää moduulin data-skeeman ja tarkistaa tuloksen alla olevalla rubriikilla, jonka **erillinen arvioija** pisteyttää.

- Moduulit: `engine/scroll/<moduuli>/` (JS + CSS + README + `schema.json`). Moottorikoodissa ei ole alan sanoja;
  aihe tulee datasta. Testi: `node engine/scroll/test/topic_words.test.mjs`.
- Päätöspuu: `engine/scroll/decision-tree.json`. Rubriikki koneluettavana: `engine/scroll/rubric.json`.
- Esimerkit (aihekohtaiset, merkitty "esimerkki"): `docs/animation-examples/`. Referenssimuistiinpanot: `docs/animation-references/`.

---

## a) Työprosessi – toistetaan jokaiselle alalle

1. **Tutki, miten työ oikeasti tehdään.** Työvaiheet, järjestys, syy ja seuraus, materiaalit, työkalut, mitä
   näkyy missäkin vaiheessa. Lähteet: yrityksen oma sivu ja kuvat, alan ohjeet ja valmistajien asennusohjeet
   (hakutyökalulla, ei muistista). Kirjaa jokaiselle vaiheelle lähde. Älä keksi vaihetta, jota lähde ei tue.
2. **Kuvakäsikirjoitus.** Tila A → vaiheet → tila B. Jokaiselle vaiheelle: mitä fyysisesti tapahtuu, mikä sen
   pitää paikallaan (tuki, kiinnitys), kesto suhteessa muihin (osuus p:stä), sankari-elementti (yksi asia, jota
   katsoja seuraa), mitä työkaluja ja tarvikkeita näkyy ja mitä EI enää näy.
3. **Valitse tekniikka päätöspuusta.** Valokuvasarja (photo-sequence), pinned scene, vetovertailu (compare),
   veto-paljastus (stroke-reveal), teksti-ensin hero tai **ei animaatiota**. Tekniikka seuraa aineistoa ja
   tehtävää, ei toivetta näyttävyydestä.
4. **Rakenna** moduulin README-pohjasta ja `schema.json`-datasta. Älä kirjoita uutta animaatiokoodia, ellei
   päätöspuussa ole sopivaa moduulia – silloin pysähdy ja raportoi.
5. **Arvioi erillisellä arvioijalla.** Toinen agentti/alitehtävä, joka ei nähnyt rakennusta. Se saa vain kuvat
   (mobiili + työpöytä, alku/keskikohta/loppu ja välivaiheet), tavoitteen, säännöt ja rubriikin – ei rakentajan
   perusteluja. Rakentajan oma arvio ei kelpaa hyväksynnäksi.
6. **Korjauskierros.** Korjaa arvioijan löydökset vakavuusjärjestyksessä, renderöi samat kohdat uudelleen ja
   arvioi uudelleen, kunnes läpäisyraja täyttyy. Älä tuota lopullista materiaalia (esim. koko kuvasarjaa) ennen sitä.

## b) Laatuperiaatteet

Jokaisella: **sääntö · miksi · miten testataan · vastaesimerkki.**

### 1. Fyysinen uskottavuus ja syy-seuraus
- **Sääntö:** jokainen näytetty hetki on fyysisesti tuettu (mikään ei leiju); muutos syntyy työstä, joka
  näkyy (työkalu, tarvike, välivaihe); vaiheet oikeassa järjestyksessä (esim. liitännät ennen pintoja).
- **Miksi:** katsoja tuntee painovoiman ja työn logiikan; yksikin leijuva kappale paljastaa animaation.
- **Testi:** arvioija tarkistaa tuen ja kontaktin joka kuvassa; renderöijän automaattinen törmäystarkistus
  (kappaleet huoneen/pintojen sisällä, jalat lattialla).
- **Vastaesimerkki:** kaluste lentää paikalleen; laatta ilmestyy ilman laastia; allas on kaapin päällä nostettaessa.

### 2. Materiaalin ja valon aitous
- **Sääntö:** valolla on näkyvä lähde (ikkuna, valaisin, työvalo) ja suunta; pehmeät varjot ja kontaktivarjot;
  johdonmukainen värilämpötila; materiaaleissa mikrotekstuuri, karheusvaihtelu, kulumaa ja likaa; ei liian puhdasta.
- **Miksi:** tasainen valo ja täydellinen pinta ovat CG:n tunnusmerkit.
- **Testi:** arvioija kysyy "mistä valo tulee?" ja "näyttääkö pinta käytetyltä/oikealta materiaalilta?".
- **Vastaesimerkki:** yksivärinen sininen pinta ilman rullan jälkiä; selittämätön valoheijastus seinässä.

### 3. Liikkeen laatu
- **Sääntö:** helpotukset (ei lineaarista paikkaliikettä); ennakointi ja jälkivaikutus vain kun ne ovat fyysisiä;
  porrastus 20–100 ms/elementti; vain yksi sankari-liike kerrallaan; yksikään liike ei kulje yli kolmasosaa
  näytöstä ilman välikeyframea. Valokuvasarjassa liike = vaiheesta toiseen eteneminen + hidas kameran liike.
- **Miksi:** useampi samanaikainen liike hajottaa huomion; lineaarinen liike näyttää koneelliselta.
- **Testi:** kehykset 0/25/50/75/100 % ja välivaiheet; `__setP(p)`-sarja ja nopeutettu tallenne.
- **Vastaesimerkki:** kaikki kappaleet liikkuvat yhtä aikaa; kappale liukuu litteänä ruudun poikki.

### 4. Koreografia ja rytmi
- **Sääntö:** hidas–nopea–hidas; jokaisen vaiheen alussa ja lopussa tauko (luettava tila); vaiheiden kestot
  suhteessa niiden merkitykseen, ei todelliseen työaikaan.
- **Miksi:** katsoja tarvitsee pysähdyksen ymmärtääkseen, mitä tapahtui.
- **Testi:** kuvateksti ja tila vaihtuvat yhdessä; jokaiselle vaiheelle on vakaa "lepokehys".
- **Vastaesimerkki:** tasainen virta ilman pysähdyksiä; kuvateksti ehtii vaihtua ennen kuin muutos näkyy.

### 5. Scroll-mappaus
- **Sääntö:** pinned (sticky) osio, progress p = 0..1 vierityksestä, scrub + ease-lerp; natiivi vieritys,
  ei scroll-jackia; ylöspäin vieritys aina vapaa; `window.__setP(p)` testejä varten.
- **Miksi:** kaapattu vieritys turhauttaa ja rikkoo saavutettavuuden.
- **Testi:** `engine/scroll/test/modules.test.mjs <sivu>` (oikea rulla- ja kosketusvieritys).
- **Vastaesimerkki:** vieritys lukittu animaation ajaksi; p hyppää vierityksen ohi.

### 6. Suorituskyky
- **Sääntö:** animoi vain transform/opacity (DOM) tai piirrä canvasiin vain kun p muuttuu; kehysbudjetti 16,7 ms;
  pitkiä ruutuja (> 50 ms) alle 10 % 4× CPU-hidastuksella mobiilissa – rajaa ei löysennetä. Kuvasarjoissa
  kokonaiskoko budjetissa (esim. 90–120 kehystä, alle ~8 Mt), ensimmäinen kehys heti, loput progressiivisesti.
- **Miksi:** pätkivä animaatio on huonompi kuin ei animaatiota.
- **Testi:** modules.test mittaa ruutuajat; fyysisen puhelimen mittaus ennen asiakaskäyttöä.
- **Vastaesimerkki:** reaaliaikainen 3D, joka ylittää rajan heikolla puhelimella.

### 7. Saavutettavuus
- **Sääntö:** `prefers-reduced-motion` = staattinen lopputila; ohita-linkki ennen jokaista pinned-osiota;
  tekstit DOMissa; alt-tekstit; ilman JS:ää/WebGL:ää luettava varaversio.
- **Testi:** modules.test (reduced motion), no-JS-ajo, ruudunlukijan alt-tarkistus.
- **Vastaesimerkki:** teksti piirretty canvasiin; kerros piilotettu `visibility: hidden` -arvolla (alt katoaa).

### 8. Anti-patterit (estävät hyväksynnän)
Kuvien häivytys tai vaihto muutoksen tilalla · laatikko/korttirivit · geneeriset gradientti- tai
stock-taustat · pikselöinti (zoom yli lähdekuvan resoluution) · väärä työvaihejärjestys · leijuvat kappaleet ·
"nukkekoti"-kamera ulkopuolelta, kun kyse on sisätilasta · keksityt henkilöt, tuotemerkit tai kohteet.

## c) Arviointirubriikki

Pisteet 0–5 jokaiselle kohdalle. **Läpäisy: jokainen kohta ≥ 4 jokaisessa arvioidussa kuvassa JA
kokonaisarvio KYLLÄ.** Yksikin kohta < 4 = korjauskierros. Arvioijana aina erillinen arvioija.

| Kohta | 1 | 3 | 5 |
|---|---|---|---|
| Aitous | heti tunnistettava 3D/kuvitus | uskottava kaukaa, paljastuu läheltä | ulkopuolinen uskoo puhelimen ruudulta oikeaksi kuvaksi |
| Fyysinen uskottavuus | leijuvaa, väärä järjestys | tuettu, mutta yksityiskohdat puuttuvat | tuki, kontakti, syy-seuraus ja järjestys oikein |
| Liikkeen laatu (näyttää työltä) | kuvanvaihto/liukuva objekti | vaihe vaihtuu ymmärrettävästi | jokainen muutos näyttää tehdyltä työltä |
| Rytmi | tasainen tai hätäinen | tauot osin | selkeä hidas–nopea–hidas, luettavat lepokehykset |
| Suorituskyky mobiilissa | > 10 % pitkiä ruutuja | rajalla | mitattu reilusti rajan alle, myös fyysisellä laitteella |
| Saavutettavuus | ei reduced-motionia | osittain | kaikki kohdan 7 vaatimukset testattu |
| Yrityskohtaisuus | geneerinen, minkä tahansa yrityksen | ala tunnistuu | juuri tämän yrityksen työ, aineisto ja ääni |

Arvioija vertaa tulosta referensseihin (yrityksen oikeat kuvat/videot, `docs/animation-references/`) ja
palauttaa pistetaulukon, viat vakavuusjärjestyksessä (kohde, mikä väärin, korjaus) sekä KYLLÄ/EI.

**Arvioijan kehote (pohja):** "Olet erillinen arvioija, et rakentanut näitä. Arvioi vain sitä, mitä näet. [Kuvat ja
niiden tarkoitettu hetki.] [Pakolliset säännöt.] Pisteytä rubriikin kohdat 0–5, listaa viat pahin ensin
(kohde, vika, korjaus), anna KYLLÄ/EI ja minimikorjaukset 4+:aan."

## d) Referenssikirjasto

`docs/animation-references/`: lyhyet muistiinpanot (ei kopioita): mikä tekee esimerkistä hyvän, mitä tekniikkaa se
käyttää, mitä siitä voi soveltaa. Linkki ja tarkistuspäivä jokaiseen.

## e) Aihekohtaiset asiat

Vain `docs/animation-examples/<aihe>/`, merkittynä "esimerkki". Esimerkki näyttää, miten prosessi ja moduulit
täytetään yhdelle alalle – rakentaja kopioi rakenteen, ei sisältöä.

## f) Rakentajan ohjeisto

`.claude/skills/kaurivo-build/SKILL.md` käyttää yllä olevaa prosessia: tutkimus → kuvakäsikirjoitus →
päätöspuu → moduuli + data → erillinen arvioija → korjaus. Ilmaisille malleille: valmiit moduulit,
`schema.json`-skeemat ja `engine/scroll/rubric.json`, jolla ne tarkistavat itsensä ennen arvioijaa.

---

## Opit tähän asti (aiheesta riippumattomina)

- **Reitti aitouteen (spike 1.–2.12.2026):** reaaliaikainen WebGL proseduraalisilla muodoilla jäi "muovi-CG:ksi"
  (ei epäsuoraa valoa). Esirenderöity fyysinen polunjäljitys (Blender Cycles) + oikeat CC0-tekstuurit + HDRI
  nosti aitoutta selvästi. Lukittu: valokuvasarja (photo-sequence) kaikille prosessi-animaatioille.
- **Mallit ratkaisevat:** itse mallinnettu esine paljastaa kuvan, vaikka huone olisi uskottava. Rajaa kuva
  niin, että sankari-elementit ovat aidoimpia (oikeat tekstuurit/mallit), tai mallinna huolellisesti.
- **Välitilat:** "kappale ilmassa" ei koskaan näytä työltä. Näytä vakaat, tuetut hetket ja anna vaiheiden
  vaihtua (timelapse); työn todisteet (tarvikkeet, työkalut, välivaiheet) muuttuvat vaiheen mukana.
- **Mittaa ennen kuin piirrät:** jokainen moduuli mittaa näyttämön vasta kun live-asettelu on päällä (`pin()` ensin).
- **Kuvan resoluutio rajaa zoomin;** kamerakierros vaatii lähdekuvan ≥ 1,6 × näytön leveys.
- **Staattinen tila tarvitsee oman merkityksensä** (nimilaput, ei nimettömiä pisteitä).
- Moduulikohtaiset kehityslokit: `docs/animation-examples/module-lessons-2026-12.md`.
