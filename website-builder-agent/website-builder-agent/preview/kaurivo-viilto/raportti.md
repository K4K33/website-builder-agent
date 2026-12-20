# Kierros 15 – Viisto viilto, vaihe 2f: Kuuran kuva ilman käyttöliittymää, valikkopainikkeen ikoni

Tila: **HOLD.** Ei julkaisua. Portteja ei muutettu. Riippumatonta arviota ei tehty.

## 1. Mitä tehtiin
- **Kuuran varauskuva vaihdettu** palvelut-sivulla (toiminnot) ja hinnat-sivulla (lisätoiminnot):
  - `kuura-varaus.webp` (demon lomakekuva) on korvattu kuvalla `img/kuura-ikkunapoyta.webp`: katettu pöytä talvi-ikkunan ääressä.
  - Kuva on Kuura-demon oma, tekoälyllä tehty kuva (`build/kaurivo-uusi/site/img/ai/`), 54 kt, 1493 × 640.
  - Merkintä "Havainnekuva, kuvitteellinen yritys" säilyy. Linkki "Kokeile pöytävarausta" vie edelleen demon varausosioon.
  - Valokuvalle ei lisätä kulmareunusta, koska kulma ei leikkaa tekstiä (`gen.py`).
  - Vanha `kuura-varaus.webp` jäi kansioon, mutta mikään sivu ei käytä sitä. Sitä ei poistettu.
- **Valikkopainikkeeseen svg-ikoni** (`gen.py`, `site.css`), kaikilla kuudella sivulla:
  - kaksi vaakaviivaa tekstin "Valikko" vieressä;
  - avattaessa viivat kääntyvät X:ksi (0,25 s; reduced motionilla ilman siirtymää);
  - painikkeen korkeus vähintään 44 px (oli 41 px).

## 2. Mitä havaittiin
- nav_menu ajaa nyt loppuun asti. Tulos 48 PASS / 60 FAIL. Hylkäykset ovat sivun puutteita, eivät portin vikoja:
  - **768 ja 1440 (N2, N4, N5, N6):** portti tulkitsee sivun hampurilaistyyliksi ja vaatii valikkopainikkeen kaikilla leveyksillä. Sivulla on leveillä näytöillä tavallinen linkkirivi, ja painike on piilossa. Portti tuntee yhden tyylin koko sivustolle, joten vaihtoehdot ovat: painike näytetään kaikilla leveyksillä, tai sivusto ajetaan inline-tyylillä, jolloin puhelimen hampurilaisvalikkoa ei tarkisteta. Omistajan päätös.
  - **390 (N4):** avattu valikko peittää vain 38 % ruudun korkeudesta (vaatimus ≥ 80 %), linkit ovat 18 px (vaatimus ≥ 24 px), eikä fokus siirry valikkoon.
  - **390 (N5):** Tab-näppäin pääsee ulos avoimesta valikosta (ei fokusloukkua).
  - Esc sulkee valikon ja palauttaa fokuksen painikkeeseen (N6 PASS 390:ssä). Ikoni vaihtuu (N4: icon changes true), kontrasti on 16,4:1.
- Kuvan vaihto poisti no_forms-hylkäykset ja paransi palvelut-sivun tyhjyysmittausta (experience 162 → 156 FAIL).
- Uusi kuva puuttuu `data-relates`-merkinnästä hero_dna-portissa, kuten vanhakin puuttui. Määrä ei muuttunut.

## 3. Mitä testattiin
- Kuvakaappaukset (ei repossa): palvelut ja hinnat 390 ja 1440, yläpalkki 390 kiinni ja auki. Kuva asettuu oikein, merkintä näkyy, ja X-ikoni näkyy avattuna.
- **Täydet portit** samoilla argumenteilla kuin ennen:

| Portti | PASS / FAIL nyt | 2e:ssä | Muutos |
|---|---|---|---|
| no_forms | 24 / 0 | 22 / 2 | korjautui |
| nav_menu | 48 / 60 | kaatui | ajaa loppuun |
| experience | 247 / 156 | 241 / 162 | parani |
| composition | 791 / 53 | 790 / 54 | parani |
| signature | 3 / 0 | 3 / 0 | sama |
| page_rules | 1661 / 82 | 1661 / 82 | sama |
| hero_dna | 76 / 27 | 76 / 27 | sama |
| layout_rules | 68 / 5 | 68 / 5 | sama |
| design_notes | 11 / 12 | 11 / 12 | sama |
| load | 24 / 0 | 24 / 0 | sama |
| typography_hierarchy | 575 / 66 | 575 / 66 | sama |
| page_hierarchy | 220 / 76 | 220 / 76 | sama |
| details | 66 / 0 | 66 / 0 | sama |
| decor_shadow | 24 / 0 | 24 / 0 | sama |
| text_stage | 282 / 36 | 282 / 36 | sama |
| proof | 18 / 0 | 18 / 0 | sama |
| demo_shots | 0 / 0 | 0 / 0 | ei tarkistettavaa |

## 4. Mitä jäi tekemättä
- nav_menun muut hylkäykset (koko ruudun valikko, 24 px linkit, fokus valikkoon, fokusloukku, leveiden näyttöjen tyyli) jäivät korjaamatta, koska niitä ei pyydetty.
- Vanhaa `kuura-varaus.webp`-tiedostoa ei poistettu (ei lupaa poistoon).
- Oikeilla laitteilla ei testattu. Riippumatonta arviota ei tehty.

## 5. Suositukset
- Päätä valikon tyyli leveillä näytöillä. Sen jälkeen puhelinvalikon korjaukset (koko ruutu, 24 px linkit, fokus ja fokusloukku) ovat pieniä ja tekevät valikosta saavutettavamman.
- Lisää uudelle kuvalle `data-relates`, jos hero_dna:n kuvasidos halutaan läpi (sama puute oli vanhassa kuvassa).

---

