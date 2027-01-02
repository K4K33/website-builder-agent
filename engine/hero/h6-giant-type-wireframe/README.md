# H6 jättityyppi ja rakentuva viivapiirros

**Milloin:** suunnittelu, rakentaminen, käsityö, prosessi: aiheessa on "jokin rakentuu". Sopii sivulle, jonka pääsanoma on lyhyt ja iso. Otsikon on pysyttävä luettavana koko ajan.

**Toiminta:** valtava kaksirivinen otsikko ja sen alla/takana ohut SVG-rautalanka. Sticky-lava (100svh) korkean osion sisällä; JS asettaa `--p` (0..1). Jokaisella viivalla `pathLength="1"` ja `stroke-dashoffset: calc(1 - clamp(0, var(--p)*13 - var(--i), 1))`, joten viivat piirtyvät järjestyksessä `--i`.

**Parametrit:** `--len` (vierityspituus), `--line` (viivan väri), viivojen `--i` (0..12), kerroin `13` (jos viivoja lisätään, nosta sitä), `.wire`-leveys.

**Reduced-motion:** `--p:1`, ei sticky, piirros kokonaan näkyvissä otsikon alla.

**Mobiili:** otsikko 3 riville (`15vw`), viivan paksuus 4,5 (viewBox skaalautuu pieneksi), piirros täysleveänä alalaidassa.
