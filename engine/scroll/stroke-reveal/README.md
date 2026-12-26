# Paint reveal (moduuli A)

Scroll-ohjattu ennen/jälkeen **vain yrityksen omalla ennen- ja jälkeenkuvalla samasta kuvakulmasta**.
Jokainen myöhempi tila (esim. pohjamaalattu, valmis) maalautuu esiin omana vaiheenaan pensselinvedoin: veto kerrallaan (laudat = `rows`, telalla seinä = `columns`),
suunta vaihtuu kuin maalarilla, etureunassa harjasreuna ja vedon takana tummempi märkä vyöhyke, joka kuivuu.
Ei häivytystä eikä kuvan vaihtoa. Käyttää pinned-scene-moottoria (lataa se ensin).

## Käyttöönotto

```html
<link rel="stylesheet" href="engine/scroll/pinned-scene/pinned-scene.css">
<link rel="stylesheet" href="engine/scroll/stroke-reveal/stroke-reveal.css">
<script defer src="engine/scroll/pinned-scene/pinned-scene.js"></script>
<script defer src="engine/scroll/stroke-reveal/stroke-reveal.js"></script>

<section class="k-pin k-reveal" data-k-reveal style="--k-aspect:1.6; --k-tool-color:UUSI_MAALIN_VÄRI" aria-label="AIHE vaihe vaiheelta">
  <a class="k-pin__skip" href="#SEURAAVA_OSIO">Ohita animaatio</a>
  <div class="k-pin__stage">
    <figure class="k-reveal__figure">
      <p class="k-pin__note">Havainnekuva</p>        <!-- vain jos kuvat eivät ole yrityksen omia -->
      <div class="k-reveal__shot k-reveal__before" data-label="Ennen"><img src="ENNEN" width="W" height="H" alt="Ennen: …"></div>
      <div class="k-reveal__shot k-reveal__layer" data-label="VÄLIVAIHE"><img src="VÄLIVAIHE" width="W" height="H" alt="…"></div> <!-- valinnainen -->
      <div class="k-reveal__shot k-reveal__layer" data-label="Valmis"><img src="JÄLKEEN" width="W" height="H" alt="Valmis: …"></div>
      <canvas class="k-reveal__canvas" aria-hidden="true"></canvas>
      <span class="k-reveal__tool" aria-hidden="true"><!-- pensseli-SVG: kopioi demos/maalaus-valo/index.html --></span>
    </figure>
    <div class="k-pin__captions">
      <div data-k-at="0,0.08"><h3>Ennen</h3><p>…</p></div>
      <div data-k-at="0.08,0.36"><h3>VAIHE 1</h3><p>…</p></div>
      <div data-k-at="0.36,0.9"><h3>VAIHE 2</h3><p>…</p></div>
      <div data-k-at="0.9,1"><h3>Valmis</h3><p>…</p></div>
    </div>
    <div class="k-pin__rail"></div>
  </div>
  <script type="application/json" data-k-params>
  {"length":"400vh","focus":[0.3,0.5],"direction":"rows","region":[0,0.07,1,0.85],
   "passes":[{"layer":0,"from":0.08,"to":0.34,"strokes":15,"wet":0},
             {"layer":1,"from":0.38,"to":0.88,"strokes":30}]}
  </script>
</section>
```

Parametrit: `schema.json`. Puhelimen kuvasuhde: `--k-aspect-mobile` (oletus 0.9) + `focus` = mikä kohta kuvasta jää näkyviin.

## Säännöt rakentajalle
- **Vain aito kuvapari**, sama kuvakulma ja rajaus. Jos kuvat eivät ole kohdakkain, vedot paljastavat siirtymän → älä käytä moduulia.
- Näytä **työn todellinen järjestys**: jos välivaihekuva puuttuu, älä väitä tekstissä vaihetta, jota kuva ei näytä.
- Listat/vuorilaudat omana vaiheenaan: anna `mask` (PNG, jonka alfa = listat) ja `maskMode` `exclude` seinälle, `only` listoille.
- `region` = maalattu alue (esim. seinä ilman kattoa ja sokkelia). Sen ulkopuolella näkyy ennen-kuva koko ajan.
- Laudoitus: `strokes` = näkyvien lautojen määrä tai sen jakaja, jolloin vetojen reunat osuvat lautasaumoihin.
- Sisäseinä/katto: `"direction":"columns"`, `strokes` 6–10 (telan kaistat).
- Pensseli (`.k-reveal__tool`) sopii havainnekuvaan. Oikean valokuvan päällä piirretty pensseli voi näyttää sarjakuvalta → jätä pois ja arvioi kuvakaappauksesta.
- Ilman JS:ää / reduced-motion: kaikki tilat rinnakkain (puhelimessa allekkain), kunkin `data-label` kuvan alla.
- Lisää `k-pin__skip`-linkki ennen jokaista kohtausta (näppäimistö ja ohittaminen).
