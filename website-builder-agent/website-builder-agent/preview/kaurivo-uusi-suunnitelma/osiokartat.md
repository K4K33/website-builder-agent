# Kaurivo: sivukohtaiset osiokartat (ehdotus toiseen hyväksyntään, 7.12.2026)

Pohja: `docs/animation-references/hero/dna.json` (syvä DNA) ja `docs/section-library/sections.json`. Jokainen osio on valitun heron perheestä. "Perii" = mitä portti `hero_dna.test.mjs` mittaa laskettuna tyylinä: **type** (otsikko/leipä-suhde), **columns** (rinnakkaiset palstat), **color** (taustan värirooli). Värit tulevat valitusta paletista (A tai B) rooleina base / surface / ink / accent.

Lukitut ja säilytettävät: fontit (Bricolage + Inter), 990 € -jättityyppi, "Hinta sovitaan yksilöllisesti", Sirun esimerkkihintamerkinnät, UKK:n referenssivastaus, muokattava hinnasto, mobiilivalikko, fokusrengas, aikajana "Näin uusi sivusi syntyy" (S03) ja palveluiden pohjapiirroskohtaus (S04). Poistetaan: pallo, tähti, K–viiru–tähti-intro, sininen pohja.

Aineisto (mitä Kaurivolla oikeasti on): kolme omaa esimerkkisivua (Kuura, Siru, Ahven) ja oma prosessi. Jokainen kuva on kuvakaappaus näistä sivuista (`data-relates="esimerkkisivu: Kuura, Kaurivon tekemä"`), merkintä "Havainnekuva, kuvitteellinen yritys" näkyvänä. Ei abstrakteja esineitä.

## Etusivu: H8 tuote-UI sankarina
Perustelu: Kaurivon tuote on verkkosivu, joten tuote itse on hero. v10:n porrastetut laitekehykset kertoivat heti, mitä Kaurivo tekee.

| järjestys | osio | sisältö | perii herolta |
|---|---|---|---|
| hero | H8 | otsikko vasemmalla 5/12; Kuura selaimessa, Siru puhelimessa, Ahven toisessa selaimessa taaempana porrastettuna; yksi painike "Pyydä oma demo" | (määrittää) |
| 1 | S14 lähikuva | yksi kohta Kuurasta suurennettuna: varauspolku, ja mitä siinä ratkaistiin | type (2,2–4,5), color (base) |
| 2 | S05 työnauha | kolme esimerkkisivua täysleveänä nauhana, linkit sivuille | columns (1–2: nauha on yksi kokonaisuus + kuvateksti), color (surface) |
| 3 | S02 ennen ja jälkeen | Siru: havainnekuvana keksitty vanha sivu ja uusi sivu, vetäjä (näppäimistö + kosketus) | columns (2), color (base) |
| 4 | S08 toteamus | kenelle ja mitä: yksi kappale yrityksen äänellä | type, color (ink) |
| 5 | S15 loppukehotus | "Näe demo ennen tarjousta." + yksi painike | type |
| — | S16 alatunniste | vapautettu | — |

## Palvelut: H11 jättityyppi + oma kuvanauha
| järjestys | osio | sisältö | perii herolta |
|---|---|---|---|
| hero | H11 | jättiotsikko + nauha esimerkkisivujen alasivuista (ei samoja rajauksia kuin etusivulla) | (määrittää) |
| 1 | S04 pohjapiirros | säilyy sellaisenaan, merkinnät lisätään | color |
| 2 | S13 palvelurivistö | uusi sivu, vanhan uudistus, ylläpito: riveinä hiusviivoilla, ei kortteja | type, columns (2) |
| 3 | S14 lähikuva | Ahvenen mobiilivalikko puhelinkehyksessä | columns (2), color |
| 4 | S15 loppukehotus | | type |

## Työprosessi: H6 jättityyppi + viivapiirros
| järjestys | osio | sisältö | perii herolta |
|---|---|---|---|
| hero | H6 | "Näin uusi sivusi syntyy" jättityyppinä, viiva alkaa herosta | (määrittää) |
| 1 | S03 aikajana | säilyy; heron viiva jatkuu aikajanan selkärangaksi | type, color |
| 2 | S07 ehtolista | mitä tarvitsemme sinulta (kuvat, tekstit, yhteystiedot) | columns (2) |
| 3 | S08 toteamus | kesto ja sitoumus yhdellä kappaleella | type |
| 4 | S15 loppukehotus | | type, color |

## Hinnat: H12 pelkkä jättityyppi
| järjestys | osio | sisältö | perii herolta |
|---|---|---|---|
| hero | H12 | 990 € alkaen (lukittu) | (määrittää) |
| 1 | S17 muokattava hinnasto | säilyy, esimerkkihinnat merkitty | columns (2), color (base) |
| 2 | S06 jättiluku | laajempi sivusto: "Hinta sovitaan yksilöllisesti" (lukittu) | type (3–9), color (ink) |
| 3 | S07 ehtolista | hinnan ehdot: alv, verkkotunnus, palvelintila | columns (2) |
| 4 | S11 UKK | referenssivastaus säilyy | type |
| 5 | S15 loppukehotus | | type |

## Yhteys: H20 tekstivetoinen toteamus
| järjestys | osio | sisältö | perii herolta |
|---|---|---|---|
| hero | H20 | lause 6–7 sarakkeella + lomake 5 sarakkeella heti ensimmäisessä näkymässä | (määrittää) |
| 1 | S10 yhteystiedot | sähköposti (ei vw-kokoa, ei rivity), vastausaika | type, color |
| 2 | S07 ehtolista | mitä tapahtuu lähetyksen jälkeen | columns (2) |
| 3 | S11 UKK | lomakkeen kysymykset | type |
| — | S16 alatunniste | | — |

## Osiojärjestykset (portti: ei kahta samaa)
- etusivu: S14 S05 S02 S08 S15
- palvelut: S04 S13 S14 S15
- prosessi: S03 S07 S08 S15
- hinnat: S17 S06 S07 S11 S15
- yhteys: S10 S07 S11

## Avoimet kysymykset omistajalle
- S02 ennen ja jälkeen käyttää keksittyä "vanhaa" Siru-sivua havainnekuvana (v10:n tapa). Hyväksytkö, vai jätetäänkö osio pois?
- Etusivun hero-kehyksiin tulevat kolme esimerkkiä yhtä aikaa (Kuura, Siru, Ahven). Vaihtoehto on vain kaksi (selain + puhelin), jolloin rauhallisempi.
