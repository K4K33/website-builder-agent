# Pinned scene (moduuli B)

Sticky-näyttämö, jonka edistyminen `p = 0..1` seuraa osion vieritystä. Sisäänrakennettu kohtaus on
**kamerakierros yhden kuvan yli**: kamera liukuu kohdasta toiseen, pysähtyy, ja kohtaan liittyvä merkki
ja kuvateksti tulevat näkyviin. Sama moottori ajaa muita moduuleja (`KaurivoScroll.pin`, esim. paint-reveal).

Käytä, kun yhdessä hyvässä kuvassa on 2–4 kohtaa, jotka kannattaa näyttää lähempää
(kuntokartoitus, tuotteen yksityiskohdat, työmaan vaiheet yhdessä kuvassa). Ks. `docs/ANIMATION_QUALITY_PLAYBOOK.md`.

## Käyttöönotto (täytä vain merkityt kohdat)

```html
<link rel="stylesheet" href="engine/scroll/pinned-scene/pinned-scene.css">
<script defer src="engine/scroll/pinned-scene/pinned-scene.js"></script>

<section class="k-pin" data-k-pin style="--k-aspect:1.6" aria-label="OSION AIHE">
  <div class="k-pin__stage">
    <div class="k-pin__media"><img src="KUVA" width="LEVEYS" height="KORKEUS" alt="KUVAUS"></div>
    <p class="k-pin__note">Havainnekuva</p>            <!-- pakollinen, jos kuva ei ole yrityksen oma -->
    <div class="k-pin__marks">
      <p class="k-pin__mark" data-k-at="0.18,0.4" data-k-x="0.33" data-k-y="0.76"><span>LYHYT MERKKI</span></p>
    </div>
    <div class="k-pin__captions">
      <div data-k-at="0,0.18"><h3>OTSIKKO</h3><p>1–2 VIRKETTÄ</p></div>
      <div data-k-at="0.18,0.4"><h3>…</h3><p>…</p></div>
    </div>
    <div class="k-pin__rail"></div>
  </div>
  <script type="application/json" data-k-params>
  {"length":"420vh","camera":[{"at":0,"x":0.5,"y":0.5,"zoom":1},{"at":0.22,"x":0.33,"y":0.74,"zoom":1.4}]}
  </script>
</section>
```

Parametrit: `schema.json`. Värit sivulta: `--k-ink`, `--k-stage`, `--k-accent`.

## Säännöt rakentajalle
- Kuvatekstien `data-k-at`-välit kattavat koko 0..1 ilman aukkoja; merkin väli = kameran pysähdys samassa kohdassa.
- Jokaiselle pysähdykselle kaksi samanlaista keyframea (`at` eri) → lukuaika. Siirtymälle vähintään 0.08.
- Zoom yli 1.4 on yleensä turha: moottori rajaa sen kuvan oikeaan resoluutioon (`maxUpscale`).
- Merkkiteksti max ~30 merkkiä. Moottori kääntää sen ruudun sisälle automaattisesti.
- `length`: noin 80–100vh per kuvateksti.

## Toiminta
- Oikea vieritys: passiivinen scroll-kuuntelija, ei vierityksen kaappausta; `p` lähestyy tavoitetta ruudunpäivitystaajuudesta riippumattomalla lerpillä.
- Ilman JS:ää tai `prefers-reduced-motion`: kuva merkkeineen + kaikki kuvatekstit tavallisena tekstinä (ei sticky). Kapealla näytöllä merkeistä näkyy vain piste.
- Testaus: `window.__setP(p)` asettaa kaikki kohtaukset; `node engine/scroll/test/modules.test.mjs` ajaa oikean vierityksen testit.

## Hash-reititetyt sivut (opittu 2.12.2026)
- Jos sivu vaihtaa näkymiä URL-hashilla ja piilottaa muut (`display:none`), lähetä näkymän vaihdon jälkeen `dispatchEvent(new Event('resize'))`: moduuli mittaa näyttämön vasta näkyvänä.
- Ohita-linkki ei saa käyttää `#hash`-kohdetta, joka vaihtaisi näkymän: vieritä JS:llä (`scrollIntoView`) ja siirrä fokus.
