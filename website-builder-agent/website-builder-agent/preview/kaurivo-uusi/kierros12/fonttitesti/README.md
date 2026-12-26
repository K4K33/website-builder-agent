# Fonttitesti (kierros 12, lisätehtävä A)

Sivuston fonttia ei ole vaihdettu. Omistaja valitsee; tämä kansio on vain vertailu.

## Ehdokkaat

| Ehdokas | Luonne | Tiedosto (latin, vaihteleva) | Koko | Lisenssi |
|---|---|---|---|---|
| nykyinen | Bricolage Grotesque (otsikot) + Inter (leipä) | 2 tiedostoa | 41 + 48 kB | OFL 1.1 |
| Figtree | geometrinen, pyöreä, valoisa, ei teräviä kulmia | figtree-latin-wght-normal.woff2 | 20 kB | OFL 1.1 |
| Onest | leveähkö groteski, avoimet muodot | onest-latin-wght-normal.woff2 | 34 kB | OFL 1.1 |
| Archivo | leveysakseli (wdth 62–125 %); testissä otsikot 115 %, leipä 105 % | archivo-latin-wdth-normal.woff2 | 90 kB | OFL 1.1 |

Kaikki fontit ovat paikallisina tiedostoina (`fonts/`). Ne on otettu npm-paketeista `@fontsource-variable/*` lisenssitiedostoineen. Testissä ei käytetty CDN:ää. Kukin ehdokas korvaa sekä otsikko- että leipätekstifontin, eli sivulla on vain yksi perhe.

## Kuvat

- `vertailu-etusivu-1440.jpg`: etusivun alku 1440 px (puolikkaana): nykyinen, Figtree / Onest, Archivo.
- `vertailu-yhteys-390.jpg`: yhteyssivun alku 390 px, neljä rinnakkain.

Kuvat on otettu oikeista sivuista (`index.html`, `yhteys.html`) reduced motion -tilassa. Fontti on vaihdettu vain testiselaimessa (`fonttest.cjs`, ajo: `node fonttest.cjs <tämä kansio>`, palvelin portissa 8765). Täysikokoiset kuvat eivät ole repossa.

## Havainnot

- **Figtree** on kevein (20 kB, yksi tiedosto vs. nykyiset 89 kB) ja kapein. Rivit lyhenevät: yhteyssivulla suostumusteksti mahtuu kahdelle riville kolmen sijaan. Muoto on pehmeä ja selkeä, mutta otsikko on vähemmän persoonallinen kuin Bricolagella.
- **Onest** on lähinnä nykyistä leveydeltään. Sen y-kirjain muistuttaa kyrillistä у:tä, mikä näkyy suomessa usein (yritys, Nykyinen, pyyntöni). Kannattaa katsoa omin silmin.
- **Archivo** (leveä) on vaikuttavin otsikkona 1440:llä. Puhelimella 390 px sana "yrityksestäsi," **ylittää oikean reunan**, joten käyttöönotto vaatisi otsikkokoon tai leveysakselin säädön puhelimella. Tiedosto on suurin (90 kB).
- Mitään ehdokasta ei ole ajettu porttien läpi, koska sivuston fontti ei muuttunut. Valinnan jälkeen rivitys ja tiheys muuttuvat, joten täydet portit on ajettava uudelleen.
