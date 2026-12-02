# Rakentajan oppiloki

Yksi rivi per käsin tehty korjaus: vika → yleinen sääntö → koneellinen tarkistus → mihin kirjattu.
Testi `page_rules` = `node engine/scroll/test/page_rules.test.mjs <sivu> <näkymät…>`.

| Päivä | Vika | Yleinen sääntö | Tarkistus | Kirjattu |
|---|---|---|---|---|
| 2.12. | Sama kehotus otsikkorivillä ja herossa yhtä aikaa | Ensimmäisessä näkymässä enintään yksi kehotuspainike | page_rules: ≤ 1 `.btn`/`[data-cta]` näkyvissä | rubric.json, playbook §b7 |
| 2.12. | Toissijainen kehotus ("Katso hinnat") kilpaili pääkehotuksen kanssa | Sivulla yksi kehotus; muut ovat navigaatiota | page_rules (sama) | rubric.json |
| 2.12. | Koristenumerointi 01–04 prosessissa | Ei järjestysnumeroita, ellei numero kerro tietoa | page_rules: ei tekstiä `^0[1-9]`; kaurivo_site_quality_gate | rubric.json |
| 2.12. | Manifestin sanat alkoivat 16 % läpinäkyvyydellä | Teksti on luettava latauksen hetkellä (efektiivinen opasiteetti ≥ 0,4) | page_rules: opasiteetti ensimmäisessä näkymässä | rubric.json, playbook §b7 |
| 2.12. | Fontit Googlen palvelimelta | Kaikki tiedostot omalta palvelimelta (yksityisyys, toimii testeissä) | page_rules: ei pyyntöjä vieraaseen hostiin | rubric.json |
| 2.12. | Kaksi kiinnitettyä (sticky) osiota samassa näkymässä | Näkymässä enintään yksi kiinnitetty kohtaus | page_rules: ≤ 1 sticky per näkymä | rubric.json, playbook §5 |
| 2.12. | Hash-navigoidulla sivulla piilossa olleet moduulit mittasivat 0-kokoa | Näkymän vaihdon jälkeen lähetetään `resize`, moduulit mittaavat vasta näkyvinä | modules.test sivulla `#näkymä` | pinned-scene README |
| 2.12. | Ohita-linkin `#hash` olisi vaihtanut näkymän | Ohita-linkki vierittää JS:llä, ei hashilla, kun sivu käyttää hasheja reitteihin | page_rules: vieritys ylös vapaa + linkki pysyy näkymässä | pinned-scene README |
| 2.12. | Logo näkyi kahdesti samassa näkymässä (riski demojen kehyksissä) | Sama logo enintään kerran näkymässä; logot merkitään `data-logo` | page_rules: ≤ 1 `[data-logo]` näkyvissä | rubric.json |
