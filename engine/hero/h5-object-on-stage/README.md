# H5 esine näyttämöllä

**Milloin:** tuotteella tai palvelulla on yksi tunnistettava esine (selainikkuna, tuote, kortti), jonka voi näyttää neljässä tilassa. Esineen sisällön oltava laadukas ja luettava.

**Toiminta:** tumma lava, esine keskellä, nurkissa pientä leipätekstiä, lyhyt iskulause. Esine kallistuu osoittimen mukaan (max 6° sivusuunnassa, 4° pystysuunnassa; transform). Alla lattiaheijastus: esineen sisältö kopioidaan (`#ref`), käännetään (`scaleY(-1)`), maskataan gradientilla ja `opacity ≤ .25`. Klikkaus esineeseen tai valinta vaihtaa tilaa.

**Parametrit:** `.state`-elementtien määrä ja sisältö; kallistuksen kertoimet (`12` ja `8` JS:ssä); heijastuksen korkeus `.refc`; `perspective` `.scene`:ssä.

**Reduced-motion:** ei kallistusta eikä keinuntaa, tilanvaihto ilman häivytystä. Sisältö ja nurkkatekstit pysyvät luettavina.

**Mobiili:** ei hiirtä, joten esine keinuu hitaasti itsestään (`@keyframes sway`, 8 s, ±5°). Tilan vaihto napautuksella.

**Huomio:** passiiviset tilat piilotetaan `visibility:hidden`-säännöllä, jotta niiden tekstit eivät ole läpinäkyvinä näkymässä.
