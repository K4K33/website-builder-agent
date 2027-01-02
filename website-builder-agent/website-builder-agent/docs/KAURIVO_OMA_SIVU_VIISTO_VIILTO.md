# Kaurivon oma sivu: "Viisto viilto" (identiteetti)

Omistaja valitsi 18.12.2026. Koskee **vain Kaurivon omaa sivua**, ei asiakassivuja.

## Ydinidea
K-kirjaimen viisto haara on logo, liike ja rakenne samassa. Kaikki rajat, kuvat ja siirtymät leikkaavat samassa kulmassa. Ei muuta koristeltua.

## Säännöt
- **Hero:** lähes musta ruutu, leveällä tasavälillä KAURIVO, teksti näkyy heti. Yksi kirkas viisto viiva halkaisee ruudun. Vierittäessä puolet liukuvat erilleen viivaa pitkin ja paljastavat luunvalkoisen osion.
- **Osioiden rajat** aina samassa kulmassa (clip-path/SVG, ei sahalaitaa). Ei vaakasuoria reunoja, ei laatikoita, kortteja eikä palkkeja (poikkeus: UKK, lomake).
- **Kuvat** viistoreunaisia. Aiheena materiaali (tumma lasi/teräs ja valon viilto) ja Kaurivon oma aihe (verkkosivu), ei yritykseen liittymättömiä esineitä (ei palloa, ei kylpyhuonetta).
- **Teksti** vaakasuoraa. Viisto vain kehyksessä, ei lukutekstissä. Kapea iso otsikkofontti, ingressi selvästi pienempi ja tummempi kuin otsikko. Ei himmeää harmaata tekstiä, ei pieniä välitekstejä. Esimerkeistä yksi maininta sivun lopussa (omistaja 27.12.2026): "Esimerkkiyritykset ovat kuvitteellisia ja kuvat havainnekuvia."
- **Navigaatio:** K:n haara irtoaa herosta, lentää yläpalkin K-paikalle ja poksahtaa kerran. Ei toistu ylös vierittäessä, ei palaa isoksi. Yläpalkissa ei logoa ennen saapumista, eikä samaa logoa kahdesti samassa näkymässä. Työpöydällä linkit palkissa, hampurilainen vain puhelimessa (alle 768 px).
- **Alasivut:** jokaisella oma hero, ei samaa kaavaa, mutta viiva leikkaa eri kohdasta ja eri tavalla (Hinnat: viiva jakaa hinnat; Työprosessi: viiva kulkee vaiheiden läpi; Palvelut ja Yhteys omansa). Perhe, ei kopio.
- **Värit:** pohjat lähes musta ja luunvalkoinen. Korostus vain viivassa, ehdotus kobolttisininen (ei sininen pohjavärinä; ei vihreä, oranssi tai kupari). Testaa 2–3 sävyä esikatselussa ja suosittele yksi. Kulta (#c9a66b) EI ole enää korostusväri.
- **Fontti:** SKIMS-henkinen: leveä tasavälinen KAURIVO-sanamerkki ja kapea iso otsikkofontti. Ei geneerisiä Google-fontteja. Etsi 3 ehdokasta Fontshare-tyyppisestä kirjastosta (ilmainen kaupallinen lisenssi, tarkista), näytä ne oikealla otsikolla ja suosittele yksi. Jos verkko estää lataamisen, kerro se äläkä korvaa mitenkään hiljaa. Lopullinen valinta on omistajan.
- **Sisältö:** sivu kertoo Kaurivosta ja siitä, mitä on mahdollista (varaus, tarjouspyyntö, ennen–jälkeen, laajempi sivusto, vanhan sivun uudistus, ylläpito). Demot ovat pieni osa. Yksi ennen/jälkeen saman yrityksen (Siru) vanhasta ja uudesta sivusta riittää etusivulla. "Pyydä demo" -painike vie ohjeistavalle pyyntösivulle (Yhteys). hello@kaurivo.com näkyy vain Yhteys-sivulla. UKK avattavana jokaisen alasivun alla. Liukuvetäjä vain ennen/jälkeen-vertailussa.

## Omistajan palaute (kierros 14 ja rakentajaversio)
- Kummassakaan ei ollut 3D-animaatiota eikä laadukasta visuaalisuutta. Esimerkki: Apple Watch -mainos, jossa selkeä laadukas kuva liikkuu vierityksen mukana ja teksti tulee sen rinnalle. Teksti pelkästään mustalla taustalla tuntuu ontolta: tekstin viereen pitää tulla visuaalinen kohde, joka oikeasti näyttää joltakin. Älä kopioi Applea. Kohde on Kaurivon oma: verkkosivu.
- K ei saa mennä tekstin päälle. Nolla päällekkäisyyttä missään vierityskohdassa.
- Pidettiin: tekstien sijoittelu (jokainen teksti kiinnitti huomion) ja K:sta tekstiin siirtyvä animaatio. Säilytä nämä. Teksti ei saa kaikkialla olla samaa sumeasta terävöityvää liikettä.
- Kuvat olivat pikselimäisiä. Pienet jutut puuttuivat (esimerkiksi hinta ei liikkunut).
- Tekstien ilmestyminen: vierityksen mukana, kerran, ei peruunnu.

## 3D ja visuaalisuus
- **Hero-esine:** ohut, laadukas lasi- ja teräslevy (sivun/puhelimen kaltainen), jonka halkaisee sama viisto viilto kuin ruudun viiva. Puolikkaat liukuvat erilleen vierityksellä ja paljastavat sisällä olevan sivun, jonka ruudulla vanha sivu vaihtuu uuteen (korkearesoluutioiset demokuvat tekstuureina). Valo viiltää materiaalin läpi korostusvärillä. Teksti sijoitetaan esineen vastakkaiselle puolelle.
- Repon oma three.js (`docs/animation-examples/bathroom/realtime-3d/vendor/three.module.min.js`, `demos/spike/jsm/*`). K 3D-muotona proseduraalisesti (ExtrudeGeometry SVG-polusta). Ei tekstiä WebGL:ssä, vain HTML-teksti. Ei valohaloja valokuvan päällä.
- Jokaisella osiolla on visuaalinen kohde tai kuva tekstin rinnalla (3D-esine, viistoreunainen laadukas kuva tai tuloksen tapaan liikkuva sivu). Ei pelkkää tekstiä mustalla.
- Tekstiliike vaihtelee tarkoituksella: kolme perhettä (esim. rivi nousee viistoreunan maskin takaa, terävöityminen, sanavälin tiivistyminen). Tärkeimmät sidotaan vierityksen etenemään mutta ilmestyvät kerran. Natiivi vieritys, ei kaappausta.
- Pikkuyksityiskohdat: hinnat (990 €, 1 900–3 500 €) lasketaan ylös kerran ilmestyessään, linkkien alleviivaus piirtyy, esine kallistuu kevyesti hiirellä työpöydällä. Ei koristeita ilman tehtävää.

## Laatu ja suorituskyky
- Demokuvat uudelleen Playwrightilla deviceScaleFactor 2–3, riittävän suurina (webp). Jokaisen kuvan luonnollinen leveys ≥ 1,5 × näyttöleveys (DPR 2).
- Koneellinen päällekkäisyystarkistus: K, esine ja jokainen teksti pienin vieritysaskelin leveyksillä 390/768/1100/1440/1920. Nolla.
- three.js ja 3D ladataan viivästetysti ensimmäisen maalauksen jälkeen. Ensimmäinen näkymä on laadukas staattinen poster, joka vaihtuu 3D:hen saumattomasti. Puhelimessa pienempi DPR ja yksinkertaisempi valaistus. Reduced motion, ei WebGL:ää tai matala laite: staattinen, luettava varaversio. Ensilataus mitataan ennen ja jälkeen; jos 3D tekee sivusta liian raskaan, kerrotaan ja ehdotetaan kompromissi. Kaurivon myyntilupaus on nopeus.
