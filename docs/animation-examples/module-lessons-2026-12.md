> **ESIMERKKI / HISTORIA.** Moduulien B, A, F ja C kehitysloki 1.12.2026 (maalaus- ja kylpyhuone-esimerkit). Aiheesta riippumaton ohje: `docs/ANIMATION_QUALITY_PLAYBOOK.md`.

# Kaurivo – scroll-animaatioiden playbook

Rakentajalle (myös Gemma/Qwen): **älä keksi animaatiota itse**. Valitse moduuli päätöspuusta
(`engine/scroll/decision-tree.json`), kopioi sen README:n HTML-pohja ja täytä vain parametrit ja tekstit.
Jos mikään haara ei sovi, valinta on "ei animaatiota" – se on hyväksytty, laadukas lopputulos.

Jokainen moduuli: teksti DOMissa, natiivi vieritys (ei kaappausta), `prefers-reduced-motion` → staattinen
lopputila, ei JS:ää → luettava staattinen sivu. Testi: `node engine/scroll/test/modules.test.mjs <sivu>`.

## Päätöspuu (lyhyesti; kone-luettava versio: `engine/scroll/decision-tree.json`)

1. Haluaako yritys rauhallisen, asiallisen sivun, tai onko kuvia alle 2 laadukasta? → **ei scroll-kohtausta** (vain E, kun se on valmis).
2. Onko yrityksellä aito **ennen + jälkeen -kuvapari samasta kuvakulmasta**? → **F drag compare** aina (vertailutyökalu, mikä tahansa ala). Lisäksi pintakäsittelyaloilla (maalaus, lattia, pesu) voi kertoa työn **A paint-revealilla** ennen F:ää.
3. Onko yksi terävä, iso kuva (≥ 1600 px leveä), jossa on 2–4 näyttämisen arvoista kohtaa? → **B pinned scene / kamerakierros**.
4. Märkätila-/laatoitus-/saneeraustoimiala (kylpyhuone) eikä aitoja vaihekuvia? → **C build3d** (havainne, aina merkitty). Muu rakentava toimiala → ei kohtausta, kunnes C:lle on tehty sen huonetyyppi.
5. Muut: ei kohtausta; tavallinen sisäänajo (E, kehityksessä).

Enintään **yksi** pinned-kohtaus per sivu. Kaksi peräkkäistä sticky-osiota väsyttää ja pidentää sivua.

---

## B – Pinned scene (kamerakierros)

**Mitä toimii**
- Kamera liikkuu, *pysähtyy*, ja vasta pysähdyksessä tulee merkki + kuvateksti. Pysähdys = kaksi samanlaista keyframea. Ilman pysähdyksiä kierros tuntuu esittelyvideolta, jota ei ehdi lukea.
- Pehmennys kahdessa kerroksessa: keyframejen välillä smoothstep (ease-in-out, koska liike tapahtuu ruudulla) + vierityksen lerp (0.12/60 fps). Hiiren rulla ei nyi.
- Merkit sijoitetaan kuvakoordinaatteina (0..1) ja ne seuraavat kameraa erillisessä kerroksessa, joten teksti ei skaalaudu eikä sumene.
- Merkkiteksti kääntyy automaattisesti oikealle / vasemmalle / pisteen yläpuolelle, jotta se pysyy ruudulla 390 px leveydellä.
- Kuvateksti alhaalla tumman liukuväriverhon päällä, ei laatikossa.

**Mitä EI toimi (havaittu testeissä)**
- Zoom 2.2–2.4: 1600 px kuva pikselöityi 1440 px näytöllä. → Moottori rajaa zoomin kuvan todelliseen resoluutioon (`maxUpscale` 1.25). Älä yritä kiertää isommalla zoomilla; hanki isompi kuva tai käytä pienempää zoomia.
- Kohdistus kuvan reunaan (esim. y = 0.8): kamera puristuu reunaan ja ruutuun jää maata/taivasta. Valitse kohteet, jotka eivät ole aivan reunassa, tai hyväksy rajaus.
- Pitkä merkkiteksti mobiilissa leikkautui kummaltakin puolelta → ratkaistu "above"-sijoituksella, mutta pidä merkit lyhyinä (≤ 30 merkkiä).
- Reduced-motion-tilassa kapealla näytöllä merkkien tekstit menivät päällekkäin → staattisessa mobiilinäkymässä näytetään vain pisteet; kuvatekstit kertovat saman.
- "Havainnekuva"-merkintä vain ensimmäisessä kuvatekstissä katosi vierittäessä → oma `.k-pin__note`, näkyy koko kohtauksen ajan. (Korvattu 27.12.2026: ei merkintää kohtaukseen, yksi maininta sivun lopussa, kaurivo-build 1d.)

**Milloin käyttää**: kuntokartoitus, valmiin työn yksityiskohdat (liitokset, listat, pinnat), yksi iso työmaakuva, tuote jossa on 2–4 eroa.
**Milloin EI**: kuva alle ~1600 px tai pehmeä; kohtia vain 1 (käytä tavallista kuvaa); kuvassa ihmisiä kasvot näkyvissä (zoomaus tuntuu tungettelevalta); sivulla jo toinen pinned-kohtaus; asiakas haluaa rauhallisen sivun.

**Testattu** (Chromium/Playwright, oikea vieritys: hiiren rulla 1440×900, sormiveto CDP:n touch-tapahtumilla 390×844):
p seuraa vieritystä 0/0.25/0.5/0.75/1 (virhe < 0.06), ei vaakavieritystä, ei konsolivirheitä, reduced-motion staattinen ja kaikki tekstit näkyvissä, 4× CPU-hidastuksella ei yli 50 ms ruutuja. Fyysisellä puhelimella **ei testattu**.

---

## A – Paint reveal (ennen/jälkeen maalauksena)

**Mitä toimii**
- Muutos näyttää työltä, ei kuvanvaihdolta: veto kerrallaan, suunta vaihtuu rivin päässä (pensseli jatkaa siitä mihin jäi), harjasreuna ja märkä vyöhyke vedon takana.
- Vetojen määrä sidottu lautoihin (`strokes` = lautamäärän jakaja) → vedon reunat osuvat saumoihin eivätkä halkaise lautaa.
- Kukin veto kiihtyy ja hidastuu (sini-ease) → käännös rivin päässä näyttää käsin tehdyltä, ei tulostimelta.
- Puhelimessa vaakakuva rajataan polttopisteen (`focus`) ympäriltä ja vedot kulkevat vain näkyvällä alueella: koko maalausaika näkyy.
- Canvas piirtää vain jälkeen-kuvan maalatut osat; ennen-kuva on tavallinen `<img>`, joten ilman JS:ää sivu on silti oikein.

**Mitä EI toiminut (korjattu)**
- Pensseli ei näkynyt: `.k-paint.k-pin--live .k-paint__tool {opacity:0}` voitti `.is-active`-säännön. → Tilasäännön spesifisyys samaksi kuin perussäännön.
- Canvas mitattiin ennen live-luokkaa (1440 px, kuva oli 1108 px). → `pin()` ensin, sitten `fit()`.
- Mobiilissa kuva 390×244 ja tyhjää ympärillä; vedot kulkivat 44 % ajasta ruudun ulkopuolella. → rajaus + vedot vain näkyvällä alueella.

**Milloin käyttää**: maalaus (julkisivu, sisäseinä, katto), pintakäsittely, lattian hionta/lakkaus, pesu – kun on aito kuvapari samasta kohdasta.
**Milloin EI**: kuvat eri kulmasta tai rajaukselta; muutos ei ole pinnan käsittelyä (purku, rakentaminen → C); vain jälkeen-kuva; asiakas haluaa rauhallisen sivun; sivulla jo toinen pinned-kohtaus.

**Vertailu**: A on kerronta, ei vertailutyökalu. Mestari-promptin vaatima suora veto on erillisessä moduulissa F; käytä A:n jälkeen F samoilla kuvilla. Vetoa ei lisätä A:han (omistajan päätös 1.12.2026).

**Testattu**: kuten B (oikea vieritys 390/1440, p-seuranta, canvas tyhjä alussa ja maalattu p ≥ 0.25, reduced-motion rinnakkain, 4× CPU ei pitkiä ruutuja). Vain havainnekuvilla, ei oikealla asiakkaan kuvaparilla eikä fyysisellä puhelimella.

---

## F – Drag compare (ennen/jälkeen kahvalla)

**Mitä toimii**
- Veto mistä tahansa kuvan kohdasta, ei vain kahvasta → iso kosketusalue puhelimessa. Kahvan kosketusalue 44 px.
- `clip-path` jälkeen-kuvassa: kahvan molemmin puolin näkyy täysi kuva, ei läpikuultavaa välitilaa.
- Nimilaput kuuluvat omaan kuvaansa, joten ne peittyvät luonnollisesti kahvan mukana.

**Mitä EI toiminut (korjattu)**
- Ensiversio aloitti vedon heti kosketuksesta: pystysuuntainen pyyhkäisy kuvan päällä hyppäytti kahvan sormen kohdalle (75 → 60). → Kosketuksessa suunnan lukitus: veto vasta vaakaliikkeestä, pystyliike jää selaimelle.
- Testi väitti ensin, ettei sivu vieritä: osio oli sivun lopussa eikä alas voinut vierittää. → Testi vierittää ylöspäin. Opetus: tarkista testin oma oletus ennen koodin korjaamista.

**Milloin käyttää**: aina kun on aito kuvapari samasta kohdasta – mikä tahansa ala.
**Milloin EI**: kuvat eri kulmasta tai eri rajauksella (vertailu valehtelee); vain yksi kuva; kuvapari ei ole yrityksen oma.

**Testattu**: hiiri 1440×900 ja sormiveto 390×844 (CDP touch-tapahtumat), näppäimistö, pikselit samasta kohdasta 0/25/50/75/100 %, pystypyyhkäisy vierittää sivua eikä siirrä kahvaa, ei vaakavieritystä, reduced-motion ja ilman JS:ää rinnakkain. Fyysisellä puhelimella ei testattu.

---

## Impeccable-arvio 1.12.2026 (B + A) ja korjaukset

Kaksi erillistä arviota (suunnittelija-arvio + automaattinen tunnistin). Lähtötaso 21/32 (Nielsen, 7 ja 10 n/a).
Yleiset opit rakentajalle:

1. **Animaatio ei saa kertoa väärää työprosessia.** Maalaus suoraan hilseilevän päälle, vedot ikkunoiden läpi ja "lauta kerrallaan" kahden laudan vedoilla → ammattilainen menettää luottamuksen. Korjaus: A tukee vaiheita (`passes`), välivaihekuvaa ja listamaskia; vetojen määrä = lautojen määrä.
2. **Zoom-katto voi tehdä kamerakierroksesta paikallaan seisovan.** Kun kuva on vain hieman näyttöä leveämpi, eri kohteet puristuvat samaan reunaan. Korjaus: lähdekuva ≥ 1,6 × näytön leveys (havainnekuvat nyt 2400 px) ja vältä kohteita aivan kuvan reunassa.
3. **Staattinen tila tarvitsee oman merkityksensä.** Nimeämättömät pisteet ja kuvat ilman nimilappua eivät kerro mitään → A:n tilat saavat `data-label`-nimilapun, B:n pisteet piilotetaan kapealla staattisella näytöllä.
4. **Kerrokset piilotetaan `opacity`-arvolla, ei `visibility`-arvolla**, jotta alt-teksti säilyy ruudunlukijalle.
5. **Ohituslinkki** (`k-pin__skip`) ennen jokaista pinned-kohtausta.
6. Tunnistin: `cream-palette` (#f5f3ee) → neutraali #f4f4f2. Uusinta ajoa: 0 löydöstä.

---

## C – Procedural 3D build (kylpyhuone vaihe vaiheelta)

**Mitä toimii**
- Remontin todellinen järjestys yhdessä näkymässä: purku, putket, nauha + eristys, laasti + laatat rivi kerrallaan, saumaus, kalusteet, valot.
- Säännöt ovat koodissa ja testattu koko aikajanalta (0,005 välein): purku ylhäältä alas paikallaan, laatta vain laastin päälle, rivijärjestys, kalusteet kannetaan → laserlinja → seinään.
- Instanssoidut laatat (satoja kappaleita yhdellä piirtokutsulla per pinta), piirto vain kun p muuttuu.

**Mitä EI toiminut (korjattu)**
- Repon aiempi kylpyhuone: laatat lensivät kallistettuina paikalleen, kalusteet liukuivat, purkua ei ollut → kirjoitettu uudelleen sääntöjen mukaan.
- Canvas mitattiin ennen live-asettelua → mobiilissa venynyt huone (sama virhe kuin A:ssa). Sääntö kaikille moduuleille: **`pin()` ensin, mittaa sitten**.
- Pystynäytössä 62° kuvakulma venytti huoneen torniksi → kuvakulma 38° ja kamera kauemmas.
- Puu- ja peilimateriaalit tummuivat (tekstuuri × väri, täysi metallisuus pimeässä ympäristössä).

**Milloin käyttää**: kylpyhuone-/märkätilaremontti, laatoitus, kun yritykseltä ei ole työvaihekuvia.
**Milloin EI**: yrityksellä on aidot vaihekuvat (käytä B/A/F); muu toimiala; asiakas haluaa rauhallisen sivun; hidas kohdelaite on pääyleisö.

**Avoin**: mobiilisuorituskyky. Ohjelmallisella WebGL:llä (SwiftShader) 4× CPU-hidastuksella oikean kokoinen malli: keskimäärin 43,5 ms/ruutu, 23 % yli 50 ms (raja 10 %). Pienempi malli mahtui rajaan (29,6 ms), mutta näytti liian pieneltä. Ohjelmallinen rasterointi ei vastaa puhelimen GPU:ta → **mitattava fyysisellä puhelimella** ennen asiakaskäyttöä.
