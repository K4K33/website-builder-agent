# Kierros 15 – Viisto viilto, vaihe 2g: linkkirivi leveille, puhelinvalikko saavutettavaksi

Tila: **HOLD.** Ei julkaisua. Portteja ei muutettu. Riippumatonta arviota ei tehty.

## 1. Mitä tehtiin
- **Omistajan päätös:** leveillä näytöillä (768 px ja yli) pysyy linkkirivi, alle 768 px hampurilaisvalikko.
- **Puhelinvalikko** (`site.js`, `site.css`):
  - avattu valikko peittää koko ruudun yläpalkin alta (oli 38 % korkeudesta), ja pitkän listan voi vierittää;
  - linkit ovat 28 px ja "Pyydä demo" 24 px (olivat 22 ja 18 px);
  - avattaessa fokus siirtyy ensimmäiseen linkkiin;
  - Tab ja Shift+Tab kiertävät valikkopainikkeen ja linkkien välillä, eivätkä päädy valikon taakse;
  - Esc sulkee valikon ja palauttaa fokuksen painikkeeseen (kuten ennenkin);
  - jos näkymä levenee 768 px:iin valikon ollessa auki, valikko sulkeutuu.
- **Linkkirivi:** jokaisen linkin osuma-alue on nyt vähintään 44 px korkea (oli noin 29 px). Alleviiva pysyy tekstin alla. Yläpalkin "Pyydä demo" on 44 px korkea (oli 40 px).
- **Korjattu samalla:** puhelinvalikon "Pyydä demo" -painikkeen viisto kulma leikkasi tekstin, koska valikkolinkkien sääntö nollasi painikkeen sivupehmusteet. Vika oli olemassa jo ennen tätä kierrosta.

## 2. Mitä havaittiin
- nav_menu tuntee yhden tyylin kerrallaan. Sivusto tunnistetaan hampurilaistyyliksi, joten portti vaatii valikkopainikkeen myös 768 ja 1440 px:ssä. Ne 48 hylkäystä ovat omistajan päätöksen odotettu seuraus, eivät vikoja.
- Leveät näytöt tarkistettiin samalla portilla linkkirivityylillä (`--style inline`, portin oma valinta, ei muutosta porttiin).

## 3. Mitä testattiin
- **nav_menu, hampurilaistyyli, 390 px:** kaikki kuusi sivua PASS (N1–N6). Koko ajo 60 PASS / 48 FAIL. Kaikki hylkäykset ovat 768 ja 1440 px:ssä, joissa painike on päätöksen mukaan piilossa.
- **nav_menu, linkkirivityyli, 768 ja 1440 px:** ALL PASS (nimet, osuma-alue ≥ 44 px, kontrasti, kaikki linkit Tab-näppäimellä). Ennen korjausta osuma-alue jäi kaikilla sivuilla alle 44 px:n.
- **Kuvakaappaukset (ei repossa):** puhelinvalikko auki (390) ja yläpalkki hover-tilassa (1440).
- **Täydet portit:** vain nav_menu muuttui (48/60 → 60/48). Kaikki muut täsmälleen samat kuin vaiheessa 2f.

## 4. Mitä jäi tekemättä
- Taustasivun vierityksen lukitusta avoimen valikon alla ei tehty: valikko peittää ruudun eikä sitä tarvita portin mukaan.
- Ruudunlukijalla tai oikealla puhelimella ei testattu.
- Riippumatonta arviota ei tehty.

## 5. Suositukset
- Kun kokonaisuus kootaan rakentajalle, kirjaa nav_menun kahden tyylin tarve (hampurilainen kapealla, linkkirivi leveällä) portin kehitystarpeeksi. Porttia en muuttanut.

---

