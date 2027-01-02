# H1 scroll-siirtymä

**Milloin:** tarinalliselle yritykselle, jolla on 2–3 hyvää omaa tunnelmakuvaa (rakennus, ravintola, matkailu). Ei sovi, jos kuvia on vain yksi tai ne ovat heikkoja.

**Toiminta:** natiivi vieritys. Sticky-lava (100svh) on korkean osion sisällä; JS asettaa vain `--p` (0..1). Kuvakerrokset tulevat esiin päällekkäin (opacity + scale) ja otsikon sanat liikkuvat eri nopeuksilla (`--s` per sana, translate). Ei scroll-jackia.

**Parametrit** (`template.html`, `:root` ja inline-tyylit):
- `--n` kerrosten määrä, oltava sama kuin `.layer`-elementtien määrä; jokaiselle `style="--i:0..n-1"`.
- `--len` vierityskorkeus (oletus 320vh, mobiilissa 260vh).
- `--bg` per kerros: korvaa gradientti omalla kuvalla (`url(...)`, itse hostattu).
- `--s` per sana: nopeuskerroin (0.5 hidas, 2 nopea).

**Reduced-motion:** korkeus `auto`, lava ei ole sticky, vain ensimmäinen kerros näkyy, sanat paikallaan. Otsikko luettava heti.

**Mobiili:** lyhyempi vierityspituus, kapeampi otsikko (`max-width:12ch`). Kuvien rajaus `background-size:cover`; tarkista, että aihe on kuvan keskellä.

**Suorituskyky:** vain transform ja opacity, yksi scroll-kuuntelija (passive, rAF). Max 3–4 kerrosta.
