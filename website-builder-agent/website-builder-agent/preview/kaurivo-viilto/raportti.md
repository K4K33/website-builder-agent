# Kierros 15 – Viisto viilto, vaihe 1: raportti

Tila: **VAIHE 1 valmis, odottaa omistajan "jatka".** Ei julkaisua, ei viestejä, ei maksullisia kutsuja eikä npm-asennuksia. `preview/kaurivo-uusi`, `preview/kaurivo-claude`, rakentajan koodi ja portit ovat koskemattomia; K14-sivua vain luettiin ja kaapattiin.

Yksityinen Artifact: https://claude.ai/artifact/DPopojkcBLhEXZuQTWbFwy

## 1. Mitä tehtiin
- Identiteetti kirjattiin: `docs/KAURIVO_OMA_SIVU_VIISTO_VIILTO.md`.
- Taiteellinen suunnitelma ja kritiikki: `suunnitelma.md` (konsepti, 39° kulma, valo, materiaali, kameran polku, fontit, värit, valittu konsepti).
- Fontti- ja värivertailu: `vertailu/fontit.html` ja `fontit-1440.png`. Väripaletissa kukin sininen on sekä yö- että luupohjalla.
- Konseptistillit `vertailu/konsepti-*.webp`, renderöity repon three.js r160:llä:
  - A laatta edestä (valittu);
  - B pöytäkulma;
  - C lasipino.
- Hero-esikatselu `index.html`:
  - viilto jakaa näytön;
  - vieritys liu'uttaa puolikkaat erilleen viillon suuntaan, ja 3D-laatan puolikkaat seuraavat samaa liikettä;
  - laatan sisältä paljastuu Sirun uusi sivu;
  - viiva lentää yläpalkin K-haaraksi ja ponnahtaa kerran;
  - vasta sen jälkeen uusi teksti pyyhkäistään esiin;
  - alla on yksi jatko-osio (kolme tekstiliikkeen perhettä).
- Työkalut kansiossa `tools/`:
  - `kaappaa.js`: demotekstuurit DPR 2;
  - `stillit.js`: konseptit;
  - `julisteet.js`: staattiset julisteet samalla kameralla;
  - `vaiheet.js`: vaihekuvat;
  - `paallekkaisyys.js`: päällekkäisyystarkistus;
  - `lataus.js`: kuristettu mittaus.

## 2. Mitä havaittiin
- **Fontit**: suositus on B New Title Bold. A Tanker on pelkkää versaalia, ja C Melodrama on serif-henkinen.
  - Sanamerkiksi aiottu Array Bold Wide näkyi suurena pistemäisenä, joten tilalle tuli **Panchang Semibold**. Se on erittäin leveä, mutta **ei tasalevyinen**. Omistaja päättää, kelpaako se.
  - Leipäteksti on Satoshi.
- **Väri**: suositus on **Koboltti 1 #2f5bff**. Se on ainoa ehdokas, joka on yli 3:1 molemmilla pohjilla (yö 3,8, luu 4,2). #1f3fd6 yöllä 2,6 ja #4d7cff luulla 3,0 jäävät rajalle tai alle.
- **Fonttien lisenssi (tärkeä)**: ITF Free Font License sallii kaupallisen käytön ja itse isännöinnin omalla sivustolla. Se kieltää:
  - jakelun julkisen repositorion kautta;
  - muokkauksen, osajoukon ja muunnoksen;
  - fontin tarjoamisen kolmansille osapuolille editorissa.

  Tämä repo on julkinen, joten woff2-tiedostot **eivät ole gitissä** (`fonts/.gitignore`). Lähde-URL:t ovat tiedostossa `fonts/README.md`. Rakentajalle: ITF-fontteja ei saa käyttää asiakkaan mallieditorissa.
- **Ensimmäinen versio rikkoi kaksi sääntöä**, ja molemmat korjattiin:
  - koboltti pistevalo teki laatan pintaan hehkun, joten se poistettiin (ei valohaloja);
  - viiva lensi palkkiin uuden tekstin yli, joten järjestys vaihdettiin: viiva laskeutuu ensin ja teksti tulee vasta sitten.
- **Kuvien terävyys**: Sirun vanha ja uusi sivu kaapattiin 1100 × 688 CSS-px näkymästä DPR 2:lla (2200 × 1376).
  - Leveällä laatta on noin 640 CSS-px, joten suhde on 3,4 ×.
  - Puhelimessa käytetään 1100 px versiota noin 350 px laatassa, suhde 3,1 ×.
  - Molemmat ylittävät vaaditun ≥ 1,5 ×.
- **impeccable-detektori** (`detect index.html site.css`) antoi 2 löydöstä, eikä kumpaakaan korjattu:
  - *cream-palette* (luunvalkoinen pohja): omistajan määräämä väri;
  - *cramped-padding* heron `<section>`: väärä hälytys, koska näyttämö on täysleveä ja teksti on sisennetty `--gut`-marginaalilla.
- **AI-oletuksen riski**: "tumma + yksi kirkas aksentti" on tunnettu kaava. Perustelu ja muut riskit ovat suunnitelman kritiikkiosiossa.

## 3. Mitä testattiin (ja mitä ei)
**Päällekkäisyys** (`node tools/paallekkaisyys.js`)
- Mitä tarkistettiin:
  - viilto ja palkin K tekstin päällä;
  - laatta heron tekstin päällä.
- Miten:
  - leveydet 390, 768, 1100, 1440 ja 1920, liike päällä ja vähennetty liike;
  - koko sivu askelin 4 % näkymän korkeudesta;
  - yhteensä 530 mittausta.
- Tulos: **PASS 10/10, nolla päällekkäisyyttä.**
- Negatiivinen testi: heron teksti siirrettiin viivan alle, ja tarkistin kaatui 8/10 näkymässä. Se siis havaitsee päällekkäisyyden.

**Kuristettu latausmittaus** (`node tools/lataus.js`, 150 ms RTT, 1,6 Mbit/s, CPU 4×, yksi ajo)

| Näkymä | Sivu | FCP | LCP | Kaikki siirrot | 3D valmis |
|---|---|---|---|---|---|
| 390 | K14 | 0,59 s | 1,01 s | 130 kB | – |
| 390 | Viilto ilman 3D:tä | 0,66 s | 0,66 s | 113 kB | – |
| 390 | Viilto + 3D | 0,64 s | 0,66 s | 816 kB | 5,7 s |
| 1440 | K14 | 0,59 s | 0,90 s | 108 kB | – |
| 1440 | Viilto ilman 3D:tä | 0,64 s | 0,86 s | 132 kB | – |
| 1440 | Viilto + 3D | 0,64 s | 0,85 s | 835 kB | 5,8 s |

- Ensimmäinen piirto ei hidastu, koska 3D ladataan vasta `load`-tapahtuman jälkeen ja juliste näkyy siihen asti.
- **3D on painava.** Paikallinen palvelin ei pakkaa, joten three.js siirtyi 670 kB:n kokoisena. Gzip-koko on mitattu: 167 kB.
- Ehdotettu kompromissi:
  1. palvelin pakkaa (tämä yksin noin 0,7 MB pienempi);
  2. three.js:stä tehdään räätälöity osajoukko, mikä vaatii bundlerin eli npm-asennuksen ja siksi luvan;
  3. tai 3D jätetään puhelimilta pois, jolloin juliste riittää.

**Kuvakaappaukset** 390 ja 1440, 8 vierityskohtaa, katsottu itse: `vertailu/hero-vaiheet-1440.webp` ja `-390.webp`.

**Ei testattu**
- Oikea puhelin ja oikea GPU: kaikki 3D ajettiin SwiftShaderilla.
- Safari ja Firefox.
- Kosketusvieritys.
- Ruudunlukija.
- Hampurilaisvalikon näppäimistöpolku: vain koodattu, ei testattu.
- Run_gates-portit: rakentajan portteja ei ajettu tälle esikatselulle, ne kuuluvat vaiheeseen 2.

**Riippumaton arvio**: ei tehty. Se tehdään vain luvalla.

## 4. Mitä jäi tekemättä (vaihe 2, odottaa lupaa)
- Muut osiot ja alasivut omine viiltoheroineen: Hinnat (viiva jakaa hinnat), Työprosessi (viiva kulkee vaiheiden läpi), Palvelut, Yhteys.
  - Alasivujen ja palkin linkit osoittavat esikatselussa olemattomiin tiedostoihin.
  - "Avaa Sirun demo" toimii vain paikallisesti, ei Artifactissa.
- Hintojen laskuri, UKK-haitarit ja kolmen version vertailukuvat.
- Portit mittarina ja "Rakentajalle opittu" -lista.
- Osioiden viistot reunat jatko-osioissa: nyt vain staattisessa tilassa.

## 5. Suositus
1. Päätä fontit:
   - otsikko B New Title Bold;
   - sanamerkki Panchang, tai jatketaan tasalevyisen etsimistä.
2. Päätä väri Koboltti 1 #2f5bff.
3. Hyväksy 3D:n paino ja valitse kompromissi (suositus: pakkaus + 3D vain, kun `pointer:fine` tai riittävä laite).
4. Sano "jatka", niin vaihe 2 rakennetaan tällä pohjalla.
