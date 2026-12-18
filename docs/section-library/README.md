# Osiokirjasto

<!-- Taulukko generoidaan sections.json-tiedostosta (7.12.2026); muokkaa JSONia, älä taulukkoa. -->

Herokirjaston rinnalla (`docs/animation-references/hero/`). Koneen luettava lähde: `sections.json`. Osio on **periaate** (mitä se tekee katsojalle), ei kopioitava asettelu. Jokaiselle osiolle valitaan vähintään 3 inspiraatiota koko kirjastosta (myös muiden alojen herot ja osiot), valitaan yksi ja kirjataan sovitus (sommittelu, kuvasuhde, rytmi, liike) `build/<slug>/design-notes.md`:hen. Heron `families` on suositus, ei raja.

## Merkintä sivulla
```html
<section data-section="S07" data-composition="hajautettu" data-inherits="columns,color">
```
- `data-section`: koodi alta.
- `data-composition`: sommittelu sanastosta (sama kuin design-notesissa; portfolio-portti vertaa asiakkaiden välillä).
- `data-inherits`: mitä osio perii herolta: `type` (otsikko/leipä-suhde), `columns` (rinnakkaiset palstat), `color` (taustan värirooli). Portti mittaa lasketut tyylit; pelkkä merkintä ei riitä.
- Värirooli: sivu julistaa `:root { --role-base; --role-surface; --role-ink; --role-accent }`. Kylläinen väri ei ole koskaan osion pohja.
- Jokainen sisältökuva: `data-relates="…"` = kirjattu yhteys yrityksen omaan toimintaan.
- S09 lomake, S11 UKK ja S17 hinnasto vain jos yritys tarvitsee: `data-need="…"` kirjaa päätöksen ja perustelun (page_rules kaatuu ilman).
- Portti: `node engine/scroll/test/hero_dna.test.mjs <site/index.html> index.html palvelut.html …` (myös: kaksi sivua samalla osiojärjestyksellä kaatuu). Valintojen kirjaus: `node engine/scroll/test/design_notes.test.mjs <site/index.html> index.html …`.

## design-notes.md (pakollinen jokaiselle sivulle ja osiolle)
```
## index.html #alku
Inspiraatiot: H5, H16, S12
Muulta alalta: yksityisilmailun yksi kone lavalla -> yksi valmis työ väljässä tilassa
Valinta: H5
Miksi tälle yritykselle: (vähintään yksi lause tästä yrityksestä)
Sovitus: sommittelu …; kuvasuhde …; rytmi …; liike …
Sommittelu: nayttamo
```
Sama sommittelujärjestys kuin toisen asiakkaan sivulla vaatii rivin `Perustelu samalle sommittelulle: …`.

## Sommittelusanasto

Sivulla `data-composition="<id>"`. **rivi** = sallittu vain käytännön osioissa (UKK, lomake).

| id | sommittelu | rivi |
|---|---|---|
| nayttamo | Yksi kohde väljässä tilassa, paljon tyhjää ympärillä; teksti pienenä kohteen reunalla. |  |
| porras | Eri kokoiset kuvat tai kohteet limittäin ja eri korkeuksilla; ei yhteistä riviä. |  |
| kollaasi | Kohteet hajallaan keskiön ympärillä, eri kokoisina ja kulmissa. |  |
| taysikuva | Kuva reunasta reunaan, teksti kuvan rauhallisella alueella. |  |
| jattisana | Typografia kantaa: yksi iso sana tai luku, muu sisältö sen ympärillä. |  |
| kerros | Teksti ja kuva päällekkäin (kohde sanan edessä tai teksti kuvan päällä), syvyys. |  |
| polku | Vaiheet kulkevat kaarta tai vinoa polkua pitkin kuvan tai viivan ympärillä; ei suoria rivejä. |  |
| lahikuva | Rajattu yksityiskohta suurena, selitys sen vieressä tai päällä. |  |
| vertailu | Kaksi tilaa samassa kehyksessä (vetäjä, vaihto, kosketus). |  |
| kehys | Oikea sivu laitteen kehyksessä osana sommitelmaa. |  |
| lause | Yksi kappaleen mittainen lause, vähän tai ei kuvaa. |  |
| nauha | Vaakanauha, joka liukuu pystyvierityksen mukana; kuvat koskettavat toisiaan. |  |
| hajautettu | Asiat eri kokoisina vapaasti tilassa, painotus tärkeimmällä; ei ruudukkoa eikä viivarivejä. |  |
| rivit | Peräkkäiset rivit hiusviivoin eroteltuina. Vain käytännön kohdissa (UKK, lomake). | **kyllä** |
| haitari | details/summary-lista. Vain UKK. | **kyllä** |
| lomake | Lomakkeen kentät allekkain. Vain lomake. | **kyllä** |

## Osiotyypit

| koodi | nimi | periaate (mitä tekee katsojalle) | tunnelmat | sommittelut | toimineet herot | laatu |
|---|---|---|---|---|---|---|
| S01 | laite-esittely | Näyttää lopputuloksen oikeana: katsoja näkee työn ennen kuin lukee siitä. Oikea sivu selain- ja puhelinkehyksessä porrastettuna; kuvakaappaus Playwrightilla, näkyvä havainnekuvamerkintä. | todistava, moderni | kehys, porras, nayttamo, kerros | H8, H11 | kehys ei peitä toista kehystä eikä tekstiä; havainnekuvamerkintä näkyy |
| S02 | ennen ja jälkeen | Muutos näkyy heti ja katsoja voi itse verrata. Saman yrityksen vanha ja uusi sivu rinnakkain tai vetäjällä (näppäimistö + kosketus). Keksitty vanha sivu merkitään havainnekuvaksi. | todistava, leikkisä | vertailu, porras, taysikuva | H8, H16 | sama rajaus ja mittakaava molemmissa |
| S03 | aikajana | Kertoo, mitä tapahtuu ja missä järjestyksessä; vähentää epävarmuutta. Vaiheet järjestyksessä kuvan, viivan tai polun varrella; viiva saa täyttyä, jos se kuvaa etenemistä. | rauhallinen, luotettava | polku, kerros, hajautettu, porras | H6, H8, H20 | vaiheet seuraavat kuvaa tai viivaa, eivät pinoudu riveiksi |
| S04 | pohjapiirroskohtaus | Rakenne syntyy silmien edessä; suunnitelmallisuus näkyy. Sivun rakenne piirtyy pohjapiirroksena vaiheittain, lista syttyy rinnalla. (Säilytetään.) | tarkka, tekninen | kehys, kerros, nayttamo | H6, H11 | piirros kuvaa oikeaa rakennetta, ei koristetta |
| S05 | työnauha | Määrä ja jatkuvuus: paljon tehtyä työtä yhdellä silmäyksellä. Täysleveä nauha omia töitä (esimerkkisivujen kuvakaappauksia), ei korttireunoja, kuvat koskettavat toisiaan. | runsas, ahkera | nauha, porras, kollaasi | H11, H16, H8 | kuvat koskettavat toisiaan, ei korttireunoja |
| S06 | jättiluku | Yksi luku, jota ei voi ohittaa; selkeys. Yksi LUKU (hinta, kesto) koko leveydellä, selite luvun alla tai vieressä alareunasta tasattuna. Teksti ilman lukua ei ole S06 (käytä S08). | suora, varma | jattisana, kerros, nayttamo | H12, H6 | luku on oikea ja lopullinen HTML:ssä |
| S07 | ehtolista | Ehdot selviksi ilman pientä präntättyä tekstiä. Ehdot (hinta, kesto, mitä sisältyy) luettavina: tärkein isona, muut sen ympärillä. Ei hiusviivarivejä. | selkeä, rehellinen | hajautettu, jattisana, lause | H12, H6, H20 | tärkein ehto isona, muut sen ympärillä; ei kirjanpitorivejä |
| S08 | toteamuskappale | Yrityksen ääni ja asenne yhdessä lauseessa. Yksi kappaleen mittainen lause yrityksen äänellä; korostus yhdessä sanassa. | rauhallinen, suora | lause, kerros, jattisana | H20, H12, H6, H8, H16 | rivin pituus 28–45 merkkiä, ei serif-italic-paria |
| S09 | lomake ensin *(käytännön osio)* | Yhteydenotto on helppoa heti. Lomake ensimmäisessä näkymässä tai osion pääosassa, lyhyt selite vieressä. | selkeä, palveleva | lomake, lause, nayttamo | H20, H8 | lomake näkyy heti, selite lyhyt |
| S10 | yhteystiedot | Miten ja milloin yritykseen saa yhteyden. Sähköposti, puhelin ja vastausaika luettavina; osoite ei rivity (portti). Ei luettelorivejä. | selkeä, lämmin | lause, jattisana, hajautettu | H20, H12 | osoite ei rivity, ei luettelorivejä |
| S11 | UKK-lista *(käytännön osio)* | Vastaa kysymyksiin ennen kuin niitä kysytään. details/summary-lista, FAQPage JSON-LD vastaa näkyvää. | palveleva, rehellinen | haitari, rivit, lause | H12, H20, H6 | FAQPage JSON-LD vastaa näkyvää |
| S12 | täysleveä kuva + teksti | Paikka tai tunne ennen tietoa. Kuva reunasta reunaan, teksti vain [data-text-free]-alueella. | eläytyvä, avara | taysikuva, kerros, lahikuva | H16, H11 | teksti kuvan rauhallisella alueella, ei haloja |
| S13 | palvelurivistö | Mitä yritys tekee, sen omin sanoin ja painotuksin. Palvelut yrityksen omin sanoin, painotettuna: tärkein suurimpana. Ei samankokoisia rivejä eikä kortteja. | selkeä, asiantunteva | hajautettu, porras, nayttamo, kollaasi | H6, H11, H12 | tärkein palvelu suurimpana, muut sen ympärillä; ei samankokoisia rivejä |
| S14 | lähikuva | Yksi yksityiskohta todisteena: mitä tehtiin ja miksi. Yksi kohta esimerkkisivusta suurennettuna ja selitettynä (mitä tehtiin ja miksi). Kuvaa vain ominaisuutta, joka on oikeasti esimerkkisivulla (tarkista sivun koodista ennen kuin kirjoitat). | tarkka, todistava | lahikuva, kerros, nayttamo | H8, H11, H16 | rajaus lukukelpoisena, selitys vieressä |
| S15 | loppukehotus | Yksi selvä seuraava teko. Yksi lause ja yksi painike; ei toistoa ylempää. | suora, kutsuva | taysikuva, jattisana, lause, kollaasi | H8, H6, H11, H12, H20, H16 | lause, jota ei ole sanottu sivulla aiemmin |
| S16 | alatunniste | Yhteystieto ja navigaatio. Yhteystieto, navigaatio. Vapautettu perinnästä. | selkeä | lause, hajautettu, jattisana | kaikki (vapautettu) |  |
| S17 | muokattava hinnasto | Hinnat näkyviin ja muokattaviksi yhdestä paikasta. Hintataulukko, jonka rivit omistaja voi muokata yhdestä paikasta; esimerkkihinnat merkitty. | rehellinen, selkeä | hajautettu, jattisana, porras | H11, H12 | esimerkkihinnat merkitty; ei kirjanpitorivejä |
| S18 | yhteystietoloppu | Sivu päättyy kysymykseen ja tapaan vastata. Sivu päättyy yhteen kysymykseen ja sähköpostiin (ei painiketta, osoite ei rivity). | lämmin, suora | jattisana, lause, taysikuva | H12, H20, H6 | osoite omalla rivillään |
| S19 | seuraava askel | Kertoo, mihin jatketaan ja mitä siellä on. Sivu päättyy linkkiin polun seuraavalle sivulle ja yhteen lauseeseen siitä, mitä siellä on. | ohjaava | lause, kerros, nayttamo | H8, H11, H6, H12 | linkki kertoo kohteen |
| S90 | korttirivi | Palikkasarja; rajattu. Kolme tai useampi samanlaista korttia rivissä. |  |  | **rajattu**: vain `data-reason`-perustelulla |  |
| S91 | otsikko + kaksi saraketta | Palikkasarja; rajattu. Otsikko ja kaksi tekstisaraketta ilman artefaktia. |  |  | **rajattu**: vain `data-reason`-perustelulla |  |
| S20 | demorivi (pienet mobiilidemot) | Pienet oikeat työt todisteena; pieni osa sivua. Otsikko ja yksi rivi, jossa kolme pientä oikean esimerkkisivun puhelinnäkymää (yläosa, ei kuvaa jonka merkintä leikkautuisi) ja yrityksen nimi; koko kuva on linkki demoon (a[data-demo-thumb]). Rivi enintään puolet ruudun korkeudesta, osio enintään 25 % etusivusta. Ei selitelauseita kuvien alla. Rivi paljastuu kerran (data-depicts="sivu: …"). | todistava, kevyt | porras, hajautettu, kehys, vertailu | H8, H16 | pieni, mutta jokainen kohde kertoo mitä ratkaistiin |
| S21 | pystyaikajana | Vaiheet kiinnitetyn otsikon vieressä; järjestys näkyy. Otsikko kiinnitettynä (sticky) vasemmalla, vaiheet pystyviivan vieressä oikealla, pieni kuvake jokaisen vaiheen kohdalla. Viiva täyttyy kerran vaiheiden mukana eikä tyhjene (data-depicts="eteneminen: …"); vaiheiden tekstit paljastuvat kerran. Ei numeroita. Kiinnitys vain, jos otsikkorivi ei ole sticky. | rauhallinen, luotettava | polku, kerros, porras | H8, H6, H20 | vaiheet eivät ole viivarivejä |
| S22 | iso hinta | Yksi hinta, joka asettuu kerran; selkeys hinnasta. Yksi hinta koko leveydellä kermapohjalla, luku laskee kerran (≤ 2 s) lopulliseen arvoonsa ja jää; alla yksi lause ja yksi painike. Yläpalkki kääntyy tummaksi tekstiksi kermaosion kohdalla. Luku on oikeassa HTML:ssä lopullisena (ilman skriptiä ja reduced motionilla näkyy heti oikea hinta). | suora, varma | jattisana, kerros, nayttamo | H12, H8 | luku lopullisena HTML:ssä |
