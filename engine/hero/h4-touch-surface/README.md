# H4 kosketeltava pinta

**Milloin:** kun yrityksellä on kaksi tilaa, joita verrataan: vanha ja uusi, ennen ja jälkeen, kaksi valoa. Sopii kampaamolle, valokuvaajalle, remontille. Ei liukusäädintä.

**Toiminta:** kaksi kerrosta samassa koordinaatistossa. Päällimmäinen on `clip-path: circle(var(--r) at var(--lx) var(--ly))`; JS päivittää `--lx/--ly` (rAF, pehmennys). Rengas (`.rim`) seuraa transformilla. Kun käyttäjä ei koske, linssi kiertää itse (Lissajous-rata); kosketuksen jälkeen automaatti jatkuu 1,8 s päästä.

**Parametrit:**
- `--r` säde: JS laskee pinnan koosta (34 % lyhyemmästä sivusta, 90–170 px).
- Radan kerroin `.5/.3` ja `.2` (leveys/korkeus), nopeus `t/2200`, `t/1500`.
- Kerrosten sisältö: `.base` (alla) ja `.top` (linssissä). Kuva: aseta `<img>` 1:1-kokoon vasempaan yläkulmaan, älä kutista.

**Reduced-motion:** ei automaattikiertoa eikä pehmennystä; linssi on paikallaan (62 % / 50 %) ja seuraa osoitinta suoraan vain, jos käyttäjä itse liikuttaa. Molemmat kerrokset ovat luettavissa ilman linssiäkin (kuvaus tekstinä viereen).

**Mobiili:** `touch-action: pan-y`, joten pystyvieritys toimii; vaakasuuntainen kosketus liikuttaa linssiä. Säde 110 px.
