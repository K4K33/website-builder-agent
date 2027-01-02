# Kierros 15 – Viisto viilto: taiteellinen suunnitelma (vaihe 1)

Identiteetti: `docs/KAURIVO_OMA_SIVU_VIISTO_VIILTO.md`. Tekstit ja faktat: K14 (`preview/kaurivo-claude/`).

## Konsepti
Kaurivon työ on yksi liike: vanha sivu halkeaa ja sen alta tulee uusi. Sama liike on logo. K-kirjaimen viisto haara on viiva, joka jakaa näytön, halkaisee laatan ja lopuksi asettuu yläpalkkiin logoksi. Sivulla ei ole muuta koristetta.

## Kulma
39° vaakatasosta. Se on yläpalkin K-logon haaran keskilinjan kulma (SVG-polku `M30 314L324 24L454 25Z`, keskilinja (30,314)→(389,24,5)). Sama luku on käytössä kolmessa paikassa: `hero.js` (näytön puolikkaat ja viiva), `hero3d.js` (laatan viilto) ja CSS (pyyhkäisyliike, painikkeen viisto reuna, osioiden reunat).

## Valo
Yksi valo on näkyvä: koboltti viilto. Muu valo on näkymätöntä. Avainvalo tulee vasemmalta ylhäältä, ja pieni oma ympäristökartta tuo heijastuksen teräsreunaan. Valohaloja, hehkuja ja bloomia ei ole. Ensimmäisessä versiossa koboltti pistevalo teki laatan pintaan hehkun, joten se poistettiin.

## Materiaali
- Laatta on ohut lasi- ja teräslevy, 1,6 × 1,0 yksikköä ja 4,5 mm syvä, viistetyin reunoin.
- Etupinta on lasin alla oleva vanha sivu: clearcoat, karheus 0,4 ja hieman tummennettu, jotta se ei häikäise yöpohjalla.
- Sivut ja viilto ovat tummaa terästä (metalness 1, roughness 0,28).
- Sisällä on uusi sivu valaisemattomana tasona. Siksi tekstuuri pysyy terävänä ja värit oikeina.

## Kameran polku
Kamera ei liiku: sen pitää pysyä paikallaan, jotta näytön viiva ja laatan viilto osuvat samaan kohtaan. Liike tulee kohteesta:
1. Alussa laatta on lähes suoraan edestä. Rig on kallistettu −0,1 rad y-akselilla ja 0,04 rad x-akselilla, ja hiiri lisää siihen enintään ±0,05.
2. Vieritettäessä puolikkaat liukuvat viillon suuntaisesti erilleen, samaan suuntaan kuin näytön puolikkaat. Samalla ne kääntyvät 0,35 rad ulospäin ja nousevat kohti katsojaa.
3. Lopuksi jäljelle jää uusi sivu luunvalkoisella pohjalla.

## Fontit (ehdotus; valinta on omistajan)
Vertailu: `vertailu/fontit.html` ja `vertailu/fontit-1440.png`. Kaikki ehdokkaat ovat Fontsharen ITF-fontteja (ITF Free Font License): kaupallinen käyttö on ilmaista, ja omalla sivustolla itse isännöinti on sallittua.

| Ehdokas | Havainto |
|---|---|
| A Tanker | Pelkät versaalit ja yksi paino. Raskas ja kantikas, ei taivu leipätekstiin. |
| **B New Title Bold** | **Suositus.** Kapea groteski, mahtuu leveällä ruudulla kahdelle riville, ä/ö ovat selkeät ja painoja on viisi. Lähimpänä SKIMS-tyyppistä kapeaa otsikkoa ilman muotitalon kliseitä. |
| C Melodrama Bold | Didone-tyyppinen kontrasti, näyttävä, mutta serif-henkinen. Se olisi lähellä kiellettyä "serif + luksus" -oletusta. |

- Sanamerkki KAURIVO: ensimmäinen ehdokas Array Bold Wide näkyi suurena pistemäisenä (dot-matrix), joten tilalle tuli **Panchang Semibold** (ITF, erittäin leveä groteski). Se ei ole tasalevyinen. Aidosti leveää ja tasalevyistä ITF-fonttia en löytänyt Fontsharen 100 ensimmäisestä fontista. Jos tasalevyisyys on ehdoton, se on omistajan päätös.
- Leipäteksti on Satoshi.

## Värit
Vertailu on samassa tiedostossa: kukin sininen sekä yö- että luupohjalla.

| Sävy | Kontrasti yöllä #0b0c0e | Kontrasti luulla #ece6da |
|---|---|---|
| **Koboltti 1 #2f5bff** | 3,8 | 4,2 |
| Koboltti 2 #1f3fd6 | 2,6 | 6,2 |
| Koboltti 3 #4d7cff | 5,3 | 3,0 |

**Suositus: Koboltti 1 #2f5bff.** Se on ainoa, joka ylittää ei-tekstielementtien 3:1-rajan molemmilla pohjilla, ja viilto näkyy kummallakin. Koboltti on vain viivassa ja fokusrenkaassa. Kulta #c9a66b ei ole enää aksentti.

Muut värit:
- Pohjat ovat yö #0b0c0e ja luu #ece6da.
- Ingressi yöllä on #bdb6a9 (9,7:1) ja luulla #3d3832.
- Painike on luunvalkoinen yöllä ja yönmusta luulla.

## Konseptistillit (`vertailu/konsepti-*.webp`, renderöity repon three.js r160:llä)
- **A Laatta edestä** (`konsepti-a-0`, `konsepti-a-16`): yksi laatta, yksi viilto, puolikkaat liukuvat erilleen. **Valittu.**
- **B Pöytäkulma** (`konsepti-b-16`): sama laatta vahvassa perspektiivissä.
- **C Lasipino** (`konsepti-c-20`): kolme päällekkäistä levyä, kolme viiltoa.

Miksi A:
1. Laatan viilto osuu samaan linjaan kuin näytön viiva. B:n perspektiivi kääntää kulman, ja viiva ja viilto eriävät.
2. Vanhan ja uuden sivun teksti pysyy luettavana. B vääristää sen.
3. Viiltoja on yksi. C:n kolme rinnakkaista viivaa rikkoo säännön "yksi kirkas viiva" ja näyttää koristeelta.
4. A on kevein renderöidä: kaksi puolikasta ja yksi taso.

## Tekstin liike (kolme perhettä, kukin kerran, vierityssidonnainen, ei kelaudu takaisin)
1. **Viisto pyyhkäisy** (`.wipe`): leikkaus etenee 39° kulmassa vasemmalta. Uuden sivun otsikko ja johdanto.
2. **Rivin nousu** (`.rise`): 0,5 em nousu ja häivytys. Osio-otsikot.
3. **Liuku viillon suuntaan** (`.rise-list`): listan rivit tulevat porrastettuina vasemmalta alhaalta, 60 ms välein.
- Heron teksti näkyy heti ilman liikettä.
- Kaikissa liikkeissä on sama käyrä `cubic-bezier(.16,1,.3,1)`.

## Kritiikki: missä tämä voisi mennä geneeriseksi
- **"Tumma hero + yksi kirkas aksentti"** on tunnettu AI-oletus (frontend-design, kohta 2). Riski on todellinen. Puolustus: aksentti ei ole koriste-elementti vaan rakenne. Se on logon haara, se halkaisee näytön ja se on se, mikä liikkuu. Toista käyttöä sinisellä ei ole.
- **Luunvalkoinen pohja**: impeccable-detektori merkitsi sen (cream-palette). Väri on omistajan määräämä. Sävyä voi viilentää, jos omistaja haluaa (esim. #e9e7e1).
- **3D-esine ilman syytä** on yleinen "premium"-kikka. Tässä esine on itse tuote: vanha sivu muuttuu uudeksi. Abstraktia palloa, sormusta tai partikkeleita ei ole.
- **Jaettu hero (teksti vasemmalla, kuva oikealla)** on CLAUDE.md:n kieltämä oletus. Riski on osittain totta. Asettelu ei kuitenkaan ole kaksi saraketta vaan viiston viivan kaksi puolta, ja puolet eroavat liikkeellä. Mobiilissa sama on ylä- ja alakolmio.
- **Viisto painike** voi muuttua maneeriksi. Viistoja yksityiskohtia on siksi vain kaksi: painikkeen oikea reuna ja osioiden yläreuna.
