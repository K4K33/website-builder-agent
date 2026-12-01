# Room twin (kylpyhuone-rakennusanimaatio)

Yksi yhtenäinen scroll-animaatio samasta huoneesta: vanha huone -> kalusteet pois -> laatat alas -> paljas kuori -> laatoitus -> uudet kalusteet -> uusi huone.
Kamera on lukittu omistajan valokuvien kuvakulmaan (f≈953 px, korkeus 0,9 m). Alku- ja loppuruutu ristiin häivytetään oikeisiin kuviin.

- `twin.js`: lähde (Three.js, ei verkkoriippuvuuksia). `mountTwin(canvas,{reduce,params}) -> {jump(p),...}`; `p` 0..1.
- `twin.min.js`: esikäännös (`esbuild twin.js --bundle --minify --format=esm`).
- `qshot.js`: Playwright+swiftshader -kuvakaappaus ajanhetkillä (`node qshot.js 0,.5,1`).

Tila: prototyyppi. Kalusteet tyyliteltyjä; vanhan kylpyhuonekuvan lisenssi vahvistettava ennen julkaisua. Muille toimialoille tehdään oma `STAGES`/kalustelista.

## Vakausmittaus (portti 2, 2026-12-01)
51 ruutua (1200x800, swiftshader), keskimääräinen ruutu-ruudulta-ero (harmaasävy) 7,2/255, huippu 21,7 kohdassa p≈0,22 (purkupiikki, odotettu). Yhtään yksittäistä hyppyä tai tyhjää ruutua ei havaittu; p 0,46–0,48 vaihtuu hallitusti (ero 0,4). Ei sisällä mobiili-/GPU-suorituskykyä (testaamatta).

## v2: kuvapohjainen (ptwin.js) — suositeltu
Aitous tulee oikeista pikseleistä: vanha ja uusi valokuva projisoidaan seinä-/lattiapaloille (sama kamera kuin kuvissa), kalusteet on leikattu kuvista (`cutout_masks.py` polygonit -> `build_cutouts.py` tuottaa `rt/*.webp` + `meta.json`). Vain paljas betonikuori on CG:tä. p=0 ja p=1 vastaavat kuvia (keskim. ero ~1,5/255). Uudelle toimialalle/asiakkaalle: uudet kuvat, uudet polygonit, `FIX`-aikataulu `ptwin.js`:ssä.
Huom: `rt/`-tekstuurit ovat asiakkaan kuvista, joten niitä ei ole commitoitu (lisenssi vahvistettava).
