# Osiokirjasto

<!-- Taulukko generoidaan sections.json-tiedostosta (7.12.2026); muokkaa JSONia, älä taulukkoa. -->

Herokirjaston rinnalla (`docs/animation-references/hero/`). Koneen luettava lähde: `sections.json`. Sivun osiot valitaan valitun heron perheestä (`dna.json` → `families`).

## Merkintä sivulla
```html
<section data-section="S07" data-inherits="columns,color">
```
- `data-section`: koodi alta.
- `data-inherits`: mitä osio perii herolta: `type` (otsikko/leipä-suhde), `columns` (rinnakkaiset palstat), `color` (taustan värirooli). Portti mittaa lasketut tyylit; pelkkä merkintä ei riitä.
- Värirooli: sivu julistaa `:root { --role-base; --role-surface; --role-ink; --role-accent }`. Kylläinen väri ei ole koskaan osion pohja.
- Jokainen sisältökuva: `data-relates="…"` = kirjattu yhteys yrityksen omaan toimintaan.
- S09 lomake, S11 UKK ja S17 hinnasto vain jos yritys tarvitsee: `data-need="…"` kirjaa päätöksen ja perustelun (page_rules kaatuu ilman).
- Portti: `node engine/scroll/test/hero_dna.test.mjs <site/index.html> index.html palvelut.html …` (myös: kaksi sivua samalla osiojärjestyksellä kaatuu).

## Osiotyypit

| koodi | nimi | mitä | sopivat herot | hyvä näyttää |
|---|---|---|---|---|
| S01 | laite-esittely | Oikea sivu selain- ja puhelinkehyksessä porrastettuna; kuvakaappaus Playwrightilla, näkyvä havainnekuvamerkintä. | H8, H11 | v10 demo-kuura.webp: selain taakse, puhelin eteen ja alemmas, tausta rauhallinen |
| S02 | ennen ja jälkeen | Saman yrityksen vanha ja uusi sivu rinnakkain tai vetäjällä (näppäimistö + kosketus). Keksitty vanha sivu merkitään havainnekuvaksi. | H8, H16 | sama rajaus ja mittakaava molemmissa, ero näkyy heti |
| S03 | aikajana | Pystyviiva täyttyy vierityksen mukana, vaiheet viivan vieressä. ('Näin uusi sivusi syntyy', säilytetään.) | H6, H8, H20 | kaurivo-uusi prosessi: viiva ja kuvakkeet, vaiheet tiiviinä |
| S04 | pohjapiirroskohtaus | Sivun rakenne piirtyy pohjapiirroksena vaiheittain, lista syttyy rinnalla. (Säilytetään.) | H6, H11 | kaurivo-uusi palvelut: piirros 4 vaiheessa |
| S05 | työnauha | Täysleveä nauha omia töitä (esimerkkisivujen kuvakaappauksia), ei korttireunoja, kuvat koskettavat toisiaan. | H11, H16, H8 | yhteinen yläreuna, eri korkeudet, kuvateksti pienenä alla |
| S06 | jättiluku | Yksi LUKU (hinta, kesto) koko leveydellä, selite luvun alla tai vieressä alareunasta tasattuna. Teksti ilman lukua ei ole S06 (käytä S08). | H12, H6 | kaurivo-uusi hinnat 990 € alkaen |
| S07 | ehtolista | Tiivis lista hiusviivoilla (nimi vasemmalla, arvo oikealla), ei kortteja. | H12, H6, H20 | kirjanpitomainen, tabular-nums |
| S08 | toteamuskappale | Yksi kappaleen mittainen lause yrityksen äänellä; korostus yhdessä sanassa. | H20, H12, H6, H8, H16 | rivin pituus 28–45 merkkiä, ei serif-italic-paria |
| S09 | lomake ensin | Lomake ensimmäisessä näkymässä tai osion pääosassa, lyhyt selite vieressä. | H20, H8 | kaurivo-uusi yhteys: lomake heti näkyvissä |
| S10 | yhteystiedot | Sähköposti, puhelin ja vastausaika luettelona; osoite ei rivity (portti). | H20, H12 | osoite omalla rivillään, koko ei vw-pohjainen |
| S11 | UKK-lista | details/summary-lista, FAQPage JSON-LD vastaa näkyvää. | H12, H20, H6 | kaurivo-uusi hinnat: referenssivastaus säilyy |
| S12 | täysleveä kuva + teksti | Kuva reunasta reunaan, teksti vain [data-text-free]-alueella. | H16, H11 | teksti kuvan rauhallisella alueella, ei haloja |
| S13 | palvelurivistö | Palvelut riveinä hiusviivoilla: nimi isona, kuvaus ja hinta-alue samalla rivillä. Ei kortteja. | H6, H11, H12 | luettelo, jonka rivit ovat eri korkuisia sisällön mukaan |
| S14 | lähikuva | Yksi kohta esimerkkisivusta suurennettuna ja selitettynä (mitä tehtiin ja miksi). Kuvaa vain ominaisuutta, joka on oikeasti esimerkkisivulla (tarkista sivun koodista ennen kuin kirjoitat). | H8, H11, H16 | rajaus lukukelpoisena (≥ 0,85 pikseleistä), selitys vieressä |
| S15 | loppukehotus | Yksi lause ja yksi painike; ei toistoa ylempää. | H8, H6, H11, H12, H20, H16 | lause, jota ei ole sanottu sivulla aiemmin |
| S16 | alatunniste | Yhteystieto, navigaatio. Vapautettu perinnästä. | kaikki (vapautettu) |  |
| S17 | muokattava hinnasto | Hintataulukko, jonka rivit omistaja voi muokata yhdestä paikasta; esimerkkihinnat merkitty. | H11, H12 | kaurivo-uusi palvelut: muokattavat hinnat |
| S18 | yhteystietoloppu | Sivu päättyy yhteen kysymykseen ja sähköpostiin (ei painiketta, osoite ei rivity). | H12, H20, H6 | lyhyt, osoite omalla rivillään; koko säiliön leveydestä (cqi), ei vw:stä |
| S19 | seuraava askel | Sivu päättyy linkkiin polun seuraavalle sivulle ja yhteen lauseeseen siitä, mitä siellä on. | H8, H11, H6, H12 | linkki kertoo kohteen, ei 'Lue lisää' |
| S90 | korttirivi | Kolme tai useampi samanlaista korttia rivissä. | **rajattu**: vain `data-reason`-perustelulla |  |
| S91 | otsikko + kaksi saraketta | Otsikko ja kaksi tekstisaraketta ilman artefaktia. | **rajattu**: vain `data-reason`-perustelulla |  |
