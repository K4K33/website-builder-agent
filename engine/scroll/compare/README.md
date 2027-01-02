# Drag compare (moduuli F)

Ennen/jälkeen-vertailu kahvalla mille tahansa alalle (maalaus, siivous, piha, remontti, auton pesu…).
**Vain yrityksen oma kuvapari samasta kuvakulmasta ja rajauksesta.** Jälkeen-kuva rajataan `clip-path`-maskilla
kahvan kohdalta – ei häivytystä, ei kuvanvaihtoa. Ei riipu vierityksestä eikä muista moduuleista.

Täyttää Mestari-promptin vertailuvaatimuksen: veto suoraan kuvan päällä hiirellä ja kosketuksella,
näppäimistö kahvassa (`role="slider"`: nuolet ±2 %, PageUp/PageDown ±10 %, Home/End), testattu oikeilla
syötteillä asennoissa 0/25/50/75/100 %.

## Käyttöönotto

```html
<link rel="stylesheet" href="engine/scroll/compare/compare.css">
<script defer src="engine/scroll/compare/compare.js"></script>

<figure class="k-cmp" data-k-compare>
  <div class="k-cmp__frame">
    <div class="k-cmp__before"><img src="ENNEN" width="W" height="H" alt="Ennen: …"><p class="k-cmp__label">Ennen</p></div>
    <div class="k-cmp__after"><img src="JÄLKEEN" width="W" height="H" alt="Jälkeen: …"><p class="k-cmp__label">Jälkeen</p></div>
    <div class="k-cmp__handle" role="slider" tabindex="0" aria-label="Ennen ja jälkeen -vertailu" aria-valuemin="0" aria-valuemax="100">
      <span class="k-cmp__grip"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg></span>
    </div>
  </div>
  <figcaption>KUVATEKSTI (kohde, työ – vain lähteestä)</figcaption>
  <script type="application/json" data-k-params>{"start":0.5}</script>
</figure>
```

## Toiminta
- Hiiri/kynä: veto alkaa heti painalluksesta, missä kohtaa kuvaa tahansa, ja seuraa osoitinta 1:1.
- Kosketus: veto alkaa vasta selvästä vaakaliikkeestä (> 6 px); pystysuuntainen pyyhkäisy vierittää sivua (`touch-action: pan-y`). Napautus siirtää kahvan kohtaan.
- Ei JS:ää: kuvat rinnakkain (puhelimessa allekkain) nimilappuineen. Reduced motion: vertailu toimii, kahvan painallusanimaatio pois.
- Testi: `node engine/scroll/test/compare.test.mjs <sivu>`.
