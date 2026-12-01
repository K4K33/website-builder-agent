# Paint reveal (moduuli A)

Scroll-ohjattu ennen/jälkeen **vain yrityksen omalla ennen- ja jälkeenkuvalla samasta kuvakulmasta**.
Jälkeen-kuva maalautuu esiin pensselinvedoin: veto kerrallaan (laudat = `rows`, telalla seinä = `columns`),
suunta vaihtuu kuin maalarilla, etureunassa harjasreuna ja vedon takana tummempi märkä vyöhyke, joka kuivuu.
Ei häivytystä eikä kuvan vaihtoa. Käyttää pinned-scene-moottoria (lataa se ensin).

## Käyttöönotto

```html
<link rel="stylesheet" href="engine/scroll/pinned-scene/pinned-scene.css">
<link rel="stylesheet" href="engine/scroll/paint-reveal/paint-reveal.css">
<script defer src="engine/scroll/pinned-scene/pinned-scene.js"></script>
<script defer src="engine/scroll/paint-reveal/paint-reveal.js"></script>

<section class="k-pin k-paint" data-k-paint style="--k-aspect:1.6; --k-paint:UUSI_MAALIN_VÄRI" aria-label="AIHE ennen ja jälkeen">
  <div class="k-pin__stage">
    <p class="k-pin__note k-paint__note">Havainnekuva</p>        <!-- vain jos kuvat eivät ole yrityksen omia -->
    <figure class="k-paint__figure">
      <img class="k-paint__before" src="ENNEN" width="W" height="H" alt="Ennen: …">
      <img class="k-paint__after"  src="JÄLKEEN" width="W" height="H" alt="Jälkeen: …">
      <canvas class="k-paint__canvas" aria-hidden="true"></canvas>
      <span class="k-paint__tool" aria-hidden="true"><!-- pensseli-SVG: kopioi demos/maalaus-valo/index.html --></span>
    </figure>
    <div class="k-pin__captions">
      <div data-k-at="0,0.1"><h3>Ennen</h3><p>…</p></div>
      <div data-k-at="0.1,0.9"><h3>TYÖVAIHE</h3><p>…</p></div>
      <div data-k-at="0.9,1"><h3>Jälkeen</h3><p>…</p></div>
    </div>
    <div class="k-pin__rail"></div>
  </div>
  <script type="application/json" data-k-params>
  {"length":"320vh","direction":"rows","strokes":15,"region":[0,0.07,1,0.85],"focus":[0.3,0.5],"paintFrom":0.1,"paintTo":0.9}
  </script>
</section>
```

Parametrit: `schema.json`. Puhelimen kuvasuhde: `--k-aspect-mobile` (oletus 0.9) + `focus` = mikä kohta kuvasta jää näkyviin.

## Säännöt rakentajalle
- **Vain aito kuvapari**, sama kuvakulma ja rajaus. Jos kuvat eivät ole kohdakkain, vedot paljastavat siirtymän → älä käytä moduulia.
- `region` = maalattu alue (esim. seinä ilman kattoa ja sokkelia). Sen ulkopuolella näkyy ennen-kuva koko ajan.
- Laudoitus: `strokes` = näkyvien lautojen määrä tai sen jakaja, jolloin vetojen reunat osuvat lautasaumoihin.
- Sisäseinä/katto: `"direction":"columns"`, `strokes` 6–10 (telan kaistat).
- Pensseli (`.k-paint__tool`) sopii havainnekuvaan. Oikean valokuvan päällä piirretty pensseli voi näyttää sarjakuvalta → jätä pois ja arvioi kuvakaappauksesta.
- Ilman JS:ää / reduced-motion: ennen ja jälkeen rinnakkain (puhelimessa allekkain).
