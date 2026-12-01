# Kylpyhuoneremontti-video: tekoälykuvat + alku/loppukuva-videot

Tavoite: yksi aito näköinen, scrollilla ajettava video samasta huoneesta samasta kuvakulmasta. Alku (`vanha`) ja loppu (`uusi`) ovat omistajan tekoälykuvia. Välivaiheet tehdään samalla kuvageneraattorilla, ja videogeneraattori animoi jokaisen välin.

## 1. Välikuvat (3 kpl) — kuvageneraattori
Liitä aina referenssinä sekä `kylpyhuone-vanha` että `kylpyhuone-uusi`. Yhteinen runko (englanniksi):

> Photorealistic photo of the exact same Finnish bathroom, identical camera position, lens (about 24 mm), framing and horizon as the attached reference photos, same window with linen curtain on the left, same daylight from the window. Keep window, door frame, walls, floor drain position and room proportions unchanged. No people, no text, no logos.

- **K2 — purku kesken:** + "Renovation in progress: the white wall tiles are removed from the left half of the back wall and the right wall, exposing raw grey concrete and plaster; broken tile pieces and dust on the floor; the old bathtub and toilet are still in place; the vanity has been removed; plastic sheet on the floor."
- **K3 — paljas runko:** + "Completely stripped bathroom: bare grey concrete walls and floor, floor drain visible, no tiles, no bathtub, no toilet, no vanity, no curtain; construction dust, a work lamp on the floor; window and its curtain unchanged."
- **K4 — laatoitus kesken:** + "Walls waterproofed with grey-blue membrane to 1.5 m; large greige stone-look tiles (about 60x30 cm) fitted on the back wall bottom half and the floor, upper half still bare membrane; tile spacers and a bucket of tile adhesive visible; no fixtures yet."

Hyväksy kuva vain jos ikkuna, oviaukko ja kuvakulma täsmäävät referenssiin (vertaa päällekkäin). Muuten generoi uudelleen.

## 2. Videot (4 kpl, 5 s) — alku- ja loppukuvatila (Kling / Veo / Runway)
Parit: vanha→K2, K2→K3, K3→K4, K4→uusi. Yhteinen kehote:

> Time-lapse of a bathroom renovation, locked-off static camera, no camera movement, same framing throughout. Work progresses in one direction only. Realistic physics, natural daylight constant, no flicker.
> Negative: camera shake, zoom, morphing walls or window, text, logos, people's faces, new objects appearing from nowhere, warped straight lines.

Erityisosat: vanha→K2 "tiles are chiselled off the wall in sections and fall away"; K2→K3 "remaining tiles and the old fixtures are carried out, dust settles"; K3→K4 "waterproofing is rolled on, then tiles are laid row by row from the floor upwards"; K4→uusi "remaining tiles, then bathtub, toilet, vanity, mirror and plant are installed".
Tarkista jokainen video: ikkuna/seinäkulmat pysyvät, ei vääntyviä kalusteita; arvosana ≥ 8/10, muuten uusi ajo.

## 3. Kokoaminen (Claude tekee)
```
ffmpeg -f concat -safe 0 -i list.txt -vf scale=1280:-2 -c:v libx264 -crf 22 -g 1 -pix_fmt yuv420p -an reno.mp4
```
(`-g 1` = jokainen ruutu avainruutu, jotta scrollaus on sulava.) Tiedosto `rt/reno.mp4` -> sivu käyttää sitä automaattisesti; muuten varana on selaimen 3D-versio.

## 4. Lähteet ja lisenssi
Kuvat ja videot tuotetaan omistajan tilillä; omistajalla on käyttöoikeudet. Kirjaa generaattori ja päivämäärä jokaiselle tiedostolle.
