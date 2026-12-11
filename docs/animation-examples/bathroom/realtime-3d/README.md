> **ARKISTO / ESIMERKKI.** Reaaliaikainen proseduraalinen 3D (reitti R1) korvattiin 2.12.2026 esirenderöidyllä valokuvasarjalla (R2), koska se ei läpäissyt aitoustestiä. Säilytetään vertailua varten; ei moottorimoduuli.

# Procedural 3D build (moduuli C)

Leikkauskuva huoneesta, joka remontoidaan vieritettäessä: **purku → putket → vedeneristys → laatoitus → saumaus →
kalusteet → valot**. Kaikki määritellään parametreilla (huoneen mitat, laattakoot, värit, vaiheiden ajoitus,
kalusteet ja niiden paikat). Three.js r160 (MIT, `vendor/`). Käyttää pinned-scene-moottoria.

**Vain kun toimiala sopii** (kylpyhuone- ja märkätilaremontit, laatoitus, saneeraus) eikä aitoja vaihekuvia ole.
Aina havainnekuva: `.k-pin__note` "Havainnekuva" pakollinen; ei koskaan esitetä yrityksen kohteena.

## Mitä moottori takaa (testattu `engine/scroll/test/build3d.test.mjs`)
- **Purku**: vanhat laatat katoavat paikallaan, ylimmät rivit ensin; ne eivät putoa eivätkä jää kasoiksi.
- **Laatoitus**: laasti levitetään rivi kerrallaan, laatta ilmestyy vain kohtaan jossa laasti jo on ja painuu siihen;
  seinät alhaalta ylös, lattia kauimmasta seinästä ovelle.
- **Kalusteet**: kannetaan sisään matalalla ja hieman kääntyneenä → nostetaan **laserlinjan** korkeudelle → painetaan
  seinään → laser sammuu. Ei litteää liukumista.
- Reduced motion: staattinen valmis tila. Ei WebGL:ää: juliste (`.k-build3d__poster`) + tekstit.

## Käyttöönotto

```html
<link rel="stylesheet" href="engine/scroll/pinned-scene/pinned-scene.css">
<link rel="stylesheet" href="engine/scroll/build3d/build3d.css">
<script defer src="engine/scroll/pinned-scene/pinned-scene.js"></script>
<script type="module" src="engine/scroll/build3d/build3d.js"></script>

<section class="k-pin k-build3d" data-k-build3d aria-label="Remontin vaiheet">
  <a class="k-pin__skip" href="#SEURAAVA_OSIO">Ohita animaatio</a>
  <div class="k-pin__stage">
    <canvas class="k-build3d__canvas" aria-hidden="true"></canvas>
    <img class="k-build3d__poster" src="JULISTE.webp" width="1600" height="1000" alt="Havainnekuva valmiista …">
    <p class="k-pin__note">Havainnekuva</p>
    <div class="k-pin__captions">
      <div data-k-at="0,0.19"><h3>Purku</h3><p>…</p></div>
      <!-- yksi kuvateksti per vaihe, välit = stages -->
    </div>
    <div class="k-pin__rail"></div>
  </div>
  <script type="application/json" data-k-params>
  {"room":{"width":2.4,"depth":1.9,"height":2.5},"tiles":{"wall":[0.6,0.3],"floor":[0.3,0.3]},
   "colors":{"wallTile":"#d9d4cb","floorTile":"#58595c"},
   "fixtures":[{"type":"shower","wall":"back","at":0.25},{"type":"toilet","wall":"back","at":1.75},{"type":"vanity","wall":"left","at":1.25}]}
  </script>
</section>
```

Parametrit ja oletukset: `schema.json` ja `DEFAULTS` tiedostossa `build3d.js`. Juliste: renderöi valmis tila
(`el.__k3d.apply(1); el.__k3d.render(); canvas.toDataURL('image/webp')`, ks. raportin komento) ja tallenna sivun kansioon.

## Säännöt rakentajalle
- Älä keksi yrityksen kohdetta: värit ja kalusteet saa valita yrityksen tyylin mukaan, mutta malli on havainne.
- Kalusteiden `at` ei saa mennä päällekkäin (suihku ja lasiseinä ≥ 0.5 m väli; wc ≥ 0.5 m nurkasta).
- `stages`-välit ja kuvatekstien `data-k-at`-välit pidetään samoina.
- Mobiili: moottori piirtää ilman varjokarttaa ja ilman MSAA:ta; pystynäytössä kamera siirtyy kauemmas (ei venytystä).
