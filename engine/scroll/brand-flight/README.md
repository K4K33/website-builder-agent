# brand-flight (moduuli G)

Avausanimaatio: yrityksen oma logo piirtyy tyhjälle ruudulle, ensimmäinen vierityseleellä (rulla, kosketus, nuoli/välilyönti/PageDown tai painike) se venyy viiruksi ja lentää tähtenä kaarta pitkin kohde-elementtiin (yleensä headerin logo), jossa se "poksahtaa". Toistuu kerran latausta kohden.

```js
import { mountBrandFlight } from './brand-flight.js';
mountBrandFlight({
  enabled: true,                       // false = sivu ei halua (esim. syvälinkki) → käyttäytyy kuin ohitus
  logo: document.querySelector('header svg'),   // polut piirretään isona
  target: () => document.querySelector('.menu .logo svg'),
  duration: 3600, curve: .9,           // 0 suora, 1 kontrollipiste kohteen alla
  tail: { length: .34, core: '235,240,255', glow: '110,130,255' },
  hint: { label: '<sivun kielellä>', ariaLabel: '<sivun kielellä>' },
  onProgress: t => {},                 // paljasta sisältö loppupuolella (esim. t > .6)
  onLand: skipped => {},
});
```

Säännöt (konetarkistukset `engine/scroll/test/brand-flight.test.mjs <sivu>`):
- kohdelogo piilossa kunnes tähti saapuu; tähti saapuu kohteen keskelle ja sen kokoisena
- vain transform/opacity DOMissa; häntä yhdessä canvasissa, joka kattaa vain radan alueen
- sivu lukittu vain lennon ajan; navigointi kesken lennon lopettaa heti
- klikkaus tai fokus mihin tahansa muuhun linkkiin/painikkeeseen (esim. valikko) ennen lentoa tai sen aikana lopettaa intron heti
- näppäimet vapaat laskeutumisen jälkeen (kuuntelijat poistetaan)
- reduced motion: ei lentoa, sisältö heti näkyvissä
- sivu lisää `fl`-tyyppisen luokan `<head>`-skriptissä ennen ensimmäistä maalausta, ettei sisältö vilahda

Moduulissa ei ole toimialan eikä brändin sanoja; tekstit ja värit tulevat sivulta.
