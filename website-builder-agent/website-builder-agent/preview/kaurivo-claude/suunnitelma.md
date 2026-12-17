# Kaurivo – suora rakennus ilman rakentajaa (kierros 14)

Tila: vertailuversio, ei julkaistu. Rakennettu käsin ilman rakentajan hero- ja osiokirjastoja.

## Aihe, yleisö ja tehtävä
- **Aihe:** Kaurivo tekee pienille yrityksille verkkosivut ja näyttää ensin ilmaisen demon.
- **Yleisö:** yrittäjä, jolla on vanha tai puuttuva sivu ja ei omaa markkinointia.
- **Tehtävä:** kävijä ymmärtää 5 sekunnissa, mitä Kaurivo tekee, ja pyytää oman demon.

## Paletti "Yöhalli" (omistajan, ei uutta)
| Rooli | Arvo | Käyttö |
|---|---|---|
| pohja | #111315 | koko sivu |
| pinta | #1b1e21 | vain UKK-haitarin avattu vastaus ja lomakekentät (toiminnalliset) |
| teksti | #ece7dc | kaikki teksti, ei harmaita sävyjä |
| korostus | #c9a66b | K-merkki, painike, linkin alleviivaus, fokusrengas |
| korostuksen teksti | #111315 | painikkeen teksti messingillä |

Kontrasti: #ece7dc / #111315 ≈ 15:1, #c9a66b / #111315 ≈ 8:1.

## Fontti
Ehdokkaat oikealla otsikolla: `vertailu/fontit-1440.png`.
- **A. Archivo Expanded (valittu).** Leveä ja rauhallinen. Sama muuttuva tiedosto antaa otsikon (leveys 125 %, paino 800) ja leipätekstin (100 %, 400), joten koko sivu on yhtä kieltä yhdellä 90 kB:n tiedostolla.
- **B. Anybody 135 %.** Leveä otsikko on hyvä, mutta leipätekstin kirjainmuodot (y, r, J) ovat levottomia ja vievät huomion.
- **C. Unbounded.** Pyöreä ja raskas. Liian leikkisä studion luotettavuudelle.

## Asettelu: tekstihetket
Jokainen osio on yksi hetki, noin yhden näytön korkuinen. Siinä on yksi asia: otsikko (2–4 riviä, 3–6 sanaa riviä kohti, riviväli 0,92, paksu) ja enintään 1–2 lauseen tuki. Paikka vaihtelee hetkestä toiseen (vasen ylä, oikea ylä, vasen ala, oikea ala), ja tyhjä tila kuuluu sommitelmaan.

```
[K täyttää ensimmäisen näytön]   ->  [vasen ala: H1 + lause + painike]
[oikea ylä: Mitä sivulle voi tulla – kuusi isoa sanaa allekkain, oikeaan tasattu]
[vasen: yksi demokuva (Siru ennen -> jälkeen) + lause, oikea ala]
[oikea ala: Demo ensin. Tarjous sen jälkeen.]
[vasen ylä: lopetus  Pyydä oma demo]
```

## Periaatteet
1. **Yksi iso hetki:** etusivun K, joka siirtyy ensimmäisellä vierityksellä yläpalkin logoksi eikä palaa. Muu liike on hillittyä.
2. **Paljastus:** teksti terävöityy sumeasta (blur 10 px → 0) ja nousee 18 px, 0,9 s, ease-out (0.16, 1, 0.3, 1), porrastus 90 ms. Kerran, ei takaisin. Ilman JS:ää tai reduced motionilla kaikki näkyy heti.
3. **Ei palkkeja:** ei kortteja, laatikoita, kaistoja, varjoja eikä pillinappeja. Painike on suorakulmainen messinkikenttä, koska se on toiminto. Kuvat ovat kuvina ilman kehystä ja varjoa.
4. **Ei pikkutekstiä:** leipäteksti vähintään 19 px, yläpalkki 17 px, havainnekuvamerkintä on ainoa pienempi (15 px).
5. **Demot pieni osa:** etusivulla yksi kuvapari.

## Kriittinen tarkistus geneeristä vastaan (mitä muutin)
- Ensimmäinen idea oli tumma pohja, iso otsikko ja numeroidut vaiheet 01–04. Se on juuri geneerinen tumma studio-sivu (kalibrointilistan kohdat 2 ja 5). **Muutos:** vaiheiden numerot pois, vaiheet kerrotaan lauseina ("Ensin … Sitten …"), ja ainoa koriste on Kaurivon oma K.
- Mietin kuuden palvelun ruudukkoa. Se on korttirivi. **Muutos:** kuusi mahdollisuutta ovat isoja sanoja allekkain oikeaan tasattuna, kuin hakemisto. Sanat ovat linkkejä sinne, missä asia näkyy.
- Messinki ja tumma pohja ovat lähellä "tumma + yksi korostus" -kliseetä. Paletti on omistajan, joten pidän sen, mutta korostusta käytetään vain K:ssa, painikkeessa ja linkeissä, ei otsikoiden sanoissa.
- Ei isoja kirjaimia nimiöissä, ei yläotsikoita, ei nuolia linkkien perässä, ei keskipisteillä erotettuja meta-rivejä.
