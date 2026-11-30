# Room twin (kylpyhuone-rakennusanimaatio)

Yksi yhtenäinen scroll-animaatio samasta huoneesta: vanha huone -> kalusteet pois -> laatat alas -> paljas kuori -> laatoitus -> uudet kalusteet -> uusi huone.
Kamera on lukittu omistajan valokuvien kuvakulmaan (f≈953 px, korkeus 0,9 m). Alku- ja loppuruutu ristiin häivytetään oikeisiin kuviin.

- `twin.js`: lähde (Three.js, ei verkkoriippuvuuksia). `mountTwin(canvas,{reduce,params}) -> {jump(p),...}`; `p` 0..1.
- `twin.min.js`: esikäännös (`esbuild twin.js --bundle --minify --format=esm`).
- `qshot.js`: Playwright+swiftshader -kuvakaappaus ajanhetkillä (`node qshot.js 0,.5,1`).

Tila: prototyyppi. Kalusteet tyyliteltyjä; vanhan kylpyhuonekuvan lisenssi vahvistettava ennen julkaisua. Muille toimialoille tehdään oma `STAGES`/kalustelista.

## Vakausmittaus (portti 2, 2026-12-01)
51 ruutua (1200x800, swiftshader), keskimääräinen ruutu-ruudulta-ero (harmaasävy) 7,2/255, huippu 21,7 kohdassa p≈0,22 (purkupiikki, odotettu). Yhtään yksittäistä hyppyä tai tyhjää ruutua ei havaittu; p 0,46–0,48 vaihtuu hallitusti (ero 0,4). Ei sisällä mobiili-/GPU-suorituskykyä (testaamatta).
