# Animaatioreferenssit (muistiinpanot, ei kopioita)

Jokaisesta: mikä tekee siitä hyvän · tekniikka · mitä Kaurivo voi soveltaa · linkki · tarkistettu.
Linkit perustuvat yleisesti tunnettuihin julkisiin sivuihin; niitä **ei ole avattu tässä istunnossa**
(verkkorajaus). Tarkista ennen kuin viittaat niihin asiakkaalle.

| Referenssi | Mikä tekee hyvän | Tekniikka | Sovellus Kaurivolle | Linkki | Tarkistettu |
|---|---|---|---|---|---|
| Applen tuotesivujen scroll-kuvasarjat | Fotorealistinen tuote "kääntyy" ja purkautuu vierittäessä; ei latausviivettä ensimmäisessä kehyksessä | Esirenderöity kuvasarja, canvas, kehys = vierityksen osuus, progressiivinen lataus | Sama malli photo-sequence-moduuliin: ensimmäinen kehys heti, loput taustalla | https://www.apple.com/ (tuotesivut vaihtuvat) | ei |
| GSAP ScrollTrigger | Pin + scrub + snap luotettavasti; selkeä malli progressista | `pin`, `scrub`, `onUpdate(progress)` | Kaurivon pinned-scene toteuttaa saman mallin ilman riippuvuutta; GSAP vain jos tarvitaan monimutkainen aikajana | https://gsap.com/docs/v3/Plugins/ScrollTrigger/ | ei |
| Lenis (smooth scroll) | Pehmeä vieritys premium-sivuilla | Vierityksen interpolointi | **Ei käytetä** vierityksen kaappaukseen (sääntö 5); pehmennys tehdään vain animaation p:ssä (ease-lerp) | https://github.com/darkroomengineering/lenis | ei |
| Codrops-artikkelit (GSAP + Three.js + scroll) | Opettavat koreografiaa ja yhteensovitusta | Vaihtelee: ScrollTrigger, WebGL-shaderit, kuvasarjat | Lue rytmin ja porrastuksen periaatteet; älä kopioi efektejä ilman sisällöllistä syytä | https://tympanus.net/codrops/ | ei |
| MDN: prefers-reduced-motion | Saavutettavuuden perusta | CSS-media query / `matchMedia` | Jokaisen moduulin staattinen lopputila | https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion | ei |
| Poly Haven (CC0) | Oikeat skannatut materiaalit ja HDRI:t | PBR-kartat, HDRI-valaistus | Aitous photo-sequence-renderöinteihin (docs/ASSETS.md) | https://polyhaven.com/ | kyllä (ladattu 1.12.2026) |

Skillit apuna: Impeccable (kriittinen arvio), emil-* (liikkeen mekaniikka), motion-design (koreografia).
