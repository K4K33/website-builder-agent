# Kaurivo: sivukohtaiset osiokartat (hyväksytty muutoksin 7.12.2026; etusivu ja hinnat rakennettu)

Pohja: `docs/animation-references/hero/dna.json` (syvä DNA) ja `docs/section-library/sections.json`. Jokainen osio on valitun heron perheestä. "Perii" = mitä portti `hero_dna.test.mjs` mittaa laskettuna tyylinä: **type** (otsikko/leipä-suhde), **columns** (rinnakkaiset palstat), **color** (taustan värirooli). Värit tulevat valitusta paletista (A tai B) rooleina base / surface / ink / accent.

Lukitut ja säilytettävät: fontit (Bricolage + Inter), 990 € -jättityyppi, "Hinta sovitaan yksilöllisesti", Sirun esimerkkihintamerkinnät, UKK:n referenssivastaus, muokattava hinnasto, mobiilivalikko, fokusrengas, aikajana "Näin uusi sivusi syntyy" (S03) ja palveluiden pohjapiirroskohtaus (S04). Poistetaan: pallo, tähti, K–viiru–tähti-intro, sininen pohja.

Aineisto (mitä Kaurivolla oikeasti on): kolme omaa esimerkkisivua (Kuura, Siru, Ahven) ja oma prosessi. Jokainen kuva on kuvakaappaus näistä sivuista (`data-relates="esimerkkisivu: Kuura, Kaurivon tekemä"`), merkintä "Havainnekuva, kuvitteellinen yritys" näkyvänä. Ei abstrakteja esineitä.

## Etusivu: H8 tuote-UI sankarina
Perustelu: Kaurivon tuote on verkkosivu, joten tuote itse on hero. v10:n porrastetut laitekehykset kertoivat heti, mitä Kaurivo tekee.

| järjestys | osio | sisältö | perii herolta |
|---|---|---|---|
| hero | H8 | otsikko vasemmalla; KAKSI esimerkkiä: Kuura selaimessa, Ahven puhelimessa porrastettuna (omistaja 7.12.); Siru on työnauhassa; yksi painike "Pyydä oma demo"; ei geneeristä yläotsikkoa | (määrittää) |
| 1 | S14 lähikuva | yksi kohta Kuurasta suurennettuna: varauspolku, ja mitä siinä ratkaistiin | type (2,2–4,5), color (base) |
| 2 | S05 työnauha | kolme esimerkkisivua täysleveänä nauhana, linkit sivuille | columns (1–2: nauha on yksi kokonaisuus + kuvateksti), color (surface) |
| 3 | S02 ennen ja jälkeen | Siru: havainnekuvana keksitty vanha sivu (kuvateksti "Havainnekuva, keksitty vanha sivu") ja uusi sivu rinnakkain | columns (2), color (base) |
| 4 | S08 toteamus = sivun loppu | kenelle ja mitä + yksi painike (erillinen S15 poistettiin: se toisti saman kehotuksen ja jäi tyhjäksi) | type, color (ink) |
| — | S16 alatunniste | vapautettu | — |

## Palvelut: H11 jättityyppi + oma kuvanauha
| järjestys | osio | sisältö | perii herolta |
|---|---|---|---|
| hero | H11 | jättiotsikko + nauha esimerkkisivujen alasivuista (ei samoja rajauksia kuin etusivulla) | (määrittää) |
| 1 | S04 pohjapiirros | säilyy sellaisenaan, merkinnät lisätään | color |
| 2 | S13 palvelurivistö | uusi sivu, vanhan uudistus, ylläpito: riveinä hiusviivoilla, ei kortteja | type, columns (2) |
| 3 | S14 lähikuva | OIKEA ominaisuus: Ahvenen tarjouspyyntö (nimi, sähköposti, "Kerro remontista") tai Sirun ajanvaraus (palvelu, aika). Ahvenessa EI ole mobiilivalikkoa (tarkistettu 7.12.), sitä ei kuvata | columns (2), color |
| 4 | S17 muokattava hinnasto | säilyy (siirretty hinnoista), esimerkkihinnat merkitty, `data-need` | columns (2) |
| 5 | S15 loppukehotus | | type |

Heron kuvat: ei yhtään etusivulla käytettyä kuvaa tai rajausta (portti "no picture twice" sivun sisällä; sivujen välillä tarkistetaan käsin, kunnes portti laajenee).

## Työprosessi: H6 jättityyppi + viivapiirros
| järjestys | osio | sisältö | perii herolta |
|---|---|---|---|
| hero | H6 | "Näin uusi sivusi syntyy" jättityyppinä, viiva alkaa herosta | (määrittää) |
| 1 | S03 aikajana | säilyy; heron viiva jatkuu aikajanan selkärangaksi | type, color |
| 2 | S07 ehtolista | mitä tarvitsemme sinulta (kuvat, tekstit, yhteystiedot) | columns (2) |
| 3 | S08 toteamus | kesto ja sitoumus yhdellä kappaleella | type |
| 4 | S19 seuraava askel | | type, color |

## Hinnat: H12 pelkkä jättityyppi
| järjestys | osio | sisältö | perii herolta |
|---|---|---|---|
| hero | H12 | 990 € alkaen (lukittu) | (määrittää) |
| 1 | S06 jättiluku | laajempi sivusto 1 900–3 500 € (luku) | type (3–9), color (ink) |
| 2 | S08 toteamus | "Hinta sovitaan yksilöllisesti." (lukittu; ei luku → ei S06) | type |
| 3 | S07 ehtolista | + alv, 10–30 €/v, 5–20 €/kk, Demo ensin; 2 × 2 hiusviivoin | columns (2) |
| 4 | S11 UKK | referenssivastaus säilyy; `data-need` kirjattu | type |
| 5 | S18 yhteystietoloppu | kysymys + sähköposti isona, ei painiketta | type, color (ink) |

## Yhteys: H20 tekstivetoinen toteamus
| järjestys | osio | sisältö | perii herolta |
|---|---|---|---|
| hero | H20 | lause 6–7 sarakkeella + lomake 5 sarakkeella heti ensimmäisessä näkymässä | (määrittää) |
| 1 | S10 yhteystiedot | sähköposti (ei vw-kokoa, ei rivity), vastausaika | type, color |
| 2 | S07 ehtolista | mitä tapahtuu lähetyksen jälkeen | columns (2) |
| 3 | S11 UKK | lomakkeen kysymykset | type |
| — | S16 alatunniste | | — |

## Osiojärjestykset (portti: ei kahta samaa)
- etusivu: S14 S05 S02 S08 (rakennettu)
- palvelut: S04 S13 S14 S17 S15
- prosessi: S03 S07 S08 S19
- hinnat: S06 S08 S07 S11 S18 (rakennettu)
- yhteys: S10 S07 S11

Lopetukset vaihtelevat (portti: sama loppuosio enintään puolella sivuista, ei kahta identtistä loppua): etusivu S08 + painike, hinnat S18, palvelut S15, prosessi S19, yhteys S11/lomake.

## Ratkaistut kysymykset (omistaja 7.12.)
- S02 ennen ja jälkeen hyväksytty; kuvateksti sanoo "havainnekuva, keksitty vanha sivu".
- Etusivun heroon kaksi esimerkkiä (selain + puhelin), kolmas työnauhassa.
- Paletti A Yöhalli.
