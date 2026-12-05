# brand-flight (moduuli G)

Avausanimaatio: yrityksen oma logo piirtyy tyhjälle ruudulle, ensimmäinen vierityseleellä (rulla, kosketus, nuoli/välilyönti/PageDown tai painike) se venyy viiruksi ja lentää tähtenä kaarta pitkin kohde-elementtiin (yleensä headerin logo), jossa se "poksahtaa". Toistuu kerran latausta kohden.

```js
import { mountBrandFlight } from './brand-flight.js';
mountBrandFlight({
  enabled: true,                       // false = sivu ei halua (esim. syvälinkki) → käyttäytyy kuin ohitus
  logo: document.querySelector('header svg'),   // polut piirretään isona
  target: () => document.querySelector('.menu .logo svg'),
  duration: 1800, durationMobile: 1400, // eleestä laskeutumiseen, ms (opas: <= 2,0 s / mobiili <= 1,6 s)
  arc: .25,                            // kaaren kontrollipiste sivussa, osuus janan pituudesta (0 suora; mobiilissa x .72)
  tail: { length: .34, core: '235,240,255', glow: '110,130,255' },
  hint: { label: '<sivun kielellä>', ariaLabel: '<sivun kielellä>' },
  onProgress: t => {},                 // joka ruutu t 0..1; ÄLÄ paljasta sisältöä ennen t >= .9 (yksi liike kerrallaan)
  onLandStart: () => {},               // kerran kun tähti alkaa laskeutua (t >= .9) tai intro katkaistaan: paljasta sivun sisältö tässä, yhdellä lailla
  onLand: skipped => {},
});
```

Liike (animaatio-opas 5.12.2026): K piirtyy, ensimmäinen ele venyttää sen ~0,18 s ajan lennon alkutangentin suuntaan (max 2,2x), tähti lähtee heti nopeasti (ease-out, huippunopeus lennon alussa, ei tahmeaa alkua) ja kulkee näkyvää kaarta (`arc`) kohteeseen; poksahdus (bf-pop) 0,4 s. Mobiili (innerWidth < 700): `durationMobile`, tähti r 12, häntä .24, DPR 1, kaari x .72. Vanha `curve`-parametri poistui (korvattu `arc`illa).

Säännöt (konetarkistukset `engine/scroll/test/brand-flight.test.mjs <sivu>`):
- kesto eleestä 'landed'-tilaan <= 2,1 s (mobiili 1,7 s); nopeusprofiili: huippu ensimmäisellä 40 %:lla, ei pysähdyksiä (< 0,3 px/ruutu t .1-.85) eikä hyppäyksiä; polun kaari >= 8 % janasta
- kohdelogo piilossa kunnes tähti saapuu; tähti saapuu kohteen keskelle ja sen kokoisena
- vain transform/opacity DOMissa; häntä yhdessä canvasissa, joka kattaa vain radan alueen
- sivu lukittu vain lennon ajan; navigointi kesken lennon lopettaa heti
- klikkaus tai fokus mihin tahansa muuhun linkkiin/painikkeeseen (esim. valikko) ennen lentoa tai sen aikana lopettaa intron heti
- näppäimet vapaat laskeutumisen jälkeen (kuuntelijat poistetaan)
- reduced motion: ei lentoa, sisältö heti näkyvissä
- sivu lisää `fl`-tyyppisen luokan `<head>`-skriptissä ennen ensimmäistä maalausta, ettei sisältö vilahda

Moduulissa ei ole toimialan eikä brändin sanoja; tekstit ja värit tulevat sivulta.
