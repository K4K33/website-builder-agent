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
| 2.12. | Upotetut demosivut latasivat fontit Googlelta | Myös iframe-/alisivujen tiedostot omalta palvelimelta | page_rules: ei vierasta hostia (kattaa iframet) | rubric.json |
| 2.12. | Näkymätön (opacity 0) mutta kohdistettava linkki herossa | Piilotettu vuorovaikutus piilotetaan `visibility:hidden`, ei pelkällä opasiteetilla | page_rules: ensimmäisen näkymän linkkien opasiteetti ≥ 0,4 | playbook §b7 |
| 2.12. | Reduced motion -tila pakotti hero-verhon nostetuksi → h1 opasiteetti 0 | Reduced motion näyttää luettavan lopputilan, jossa pääotsikko näkyy | page_rules: reduced-motion h1 opasiteetti 1 | rubric.json |
| 2.12. | Testin kosketusveto alkoi 99,9 %:sta → selain pyöristi pisteen kehyksen ulkopuolelle; sivuun tehtiin 0,7 px kavennus | Korjaa testin tarkkuus, älä sivua testin vuoksi (reunavedot 0,5 % sisäpuolelta) | compare.test | tämä loki |
| 2.12. | Lopun iso kehotus leikkautui mobiilissa: mobiilisääntö oli ennen perussääntöä (kaskadi) ja teksti liukui sivuttain | Kehotusteksti ei liiku pois ruudulta; korjaussäännöt perussääntöjen jälkeen | page_rules: iso linkki ruudun sisällä näkyvissä (todistettu: löytää vanhan vian) | rubric.json, playbook §b3 |
| 2.12. | Pakollinen tekoälymerkintä jäi kiinteän otsikkorivin alle | Pakolliset merkinnät `data-required-label`, ei peitossa, kontrasti ≥ 4,5 | page_rules: peitto + kontrasti | rubric.json |
| 2.12. | Kuvateksti harmaa tummalla (moduulin oletusväri vaalealle sivulle) | Moduulin tekstivärit tulevat sivun muuttujista | page_rules: kontrasti merkinnöille | compare README |
| 2.12. | Sama otsikko kahdesti samassa näkymässä | Ei toistuvaa otsikkoa näkymässä | page_rules: toistuvat h1–h3 | rubric.json |
| 2.12. | Toinen täytetty painike ("Avaa demo") ilman `.btn`-luokkaa | Täytetyt linkit = kehotuksia; yksi teksti per näkymä | page_rules: täytettyjen linkkien tekstit ≤ 1 | rubric.json |
| 2.12. | Sivun otsikko pelkkä brändi, kuvaus puuttui | Jokaisella sivulla kuvaava `<title>` ja `meta description` | page_rules: pituudet | rubric.json |
| 2.12. | Intron näppäinkuuntelija jäi päälle ja nieli välilyönnin, nuolet ja Enterin koko sivulta | Intro kuuntelee näppäimiä vain odotustilassa ja poistaa kuuntelijat laskeuduttuaan | brand-flight.test: ArrowDown/PageDown vierittää laskeutumisen jälkeen | brand-flight README |
| 2.12. | Pinned-hero-lento: sisältö saa näkyä vasta kun lento on perillä, mutta sitten kokonaan | Pinned-hero-lento valmistuu ennen sisältöä; sivu lukitaan vain lennon ajaksi | page_rules ajaa intron loppuun ja vaatii sitten tekstin opasiteetin ≥ 0,4; brand-flight.test: lukitus vapautuu | page_rules, rubric.json |
| 2.12. | Lentävä tähti oli perillä kaksi kertaa kohdelogoa suurempi | Header-logo ja lentävä logo samankokoiset perillä | brand-flight.test: tähden koko = kohteen leveys ±15 % | brand-flight README |
| 2.12. | Lennon päätepiste laskettiin kerran latauksessa | Kohde mitataan elävänä, myös koon muutoksessa kesken lennon | brand-flight.test: ikkunan koon muutos kesken lennon, rata päättyy kohteen keskelle ±3 px | brand-flight README |
| 2.12. | Koko näytön canvas DPR 2:lla: mobiilissa 4× CPU kaikki ruudut pitkiä | Canvas vain radan alueelle, valmis sprite päälle, mobiilissa DPR 1 | brand-flight.test: pitkät ruudut < 10 % (mediaani 5 ajosta) | playbook |
| 2.12. | Piilossa (opacity 0) oleva herosisältö maalattiin vasta paljastushetkellä → nykäys | Piilossa odottava sisältö pidetään rasteroituna (opacity-lattia 0,002) tai esidekoodataan | brand-flight.test: pitkät ruudut | tämä loki |
| 2.12. | Navigointi kesken intron jätti sivun lukituksi | Siirtymä ei koskaan estä navigointia: näkymän vaihto lopettaa intron heti | brand-flight.test: navigointi kesken lennon | brand-flight README |
| 2.12. | Testin oma MutationObserver vei ruutubudjetin, jota se mittasi | Instrumentointi kerää vain viitteet, analyysi ajon jälkeen | brand-flight.test | tämä loki |
| 2.12. | Ennen/jälkeen-vertailu ilman näppäimistöä; automaattikierto pyöri piilossakin | Vetäjä vain vertailussa: role=slider + nuolet/Home/End; animaatiosilmukka vain näkyvissä | page_rules: ei vetäjiä paitsi vertailussa (manuaalinen tarkistus, ks. rubric) | rubric.json |
| 2.12. | Piilotettu yläpalkki (opacity 0) jäi näppäimistöllä kohdistettavaksi | Piilotettu navigaatio `visibility:hidden` viiveellä | page_rules: ensimmäisen näkymän linkkien opasiteetti | playbook §b7 |
| 2.12. | Reduced motion -sääntö hävisi kaskadissa näkymäanimaatiolle (toistui v8:sta) | Ohitukset perussääntöjen jälkeen tai korkeampi spesifisyys | page_rules: reduced-motion h1 opasiteetti 1 | SKILL.md 3b |
| 2.12. | Hero-kollaasin läpikuultava kääre (opacity) viiden oman kerroksen korttien päällä: joka ruudussa erillinen pinta → työpöydälläkin 17–36 % pitkiä ruutuja, "kohinaksi" luultu | Häivytettävän ryhmän lapset litteinä (ei will-change/animaatiota) häivytyksen ajan; ryhmä häivytetään yhtenä kerroksena | brand-flight.test: pitkät ruudut (desktop 0,5 %, mobiili 3 %) | tämä loki |
| 2.12. | Omistajan referenssistä puuttui `<!doctype>` ja viewport-meta: puhelimella sivu asettui 980 px leveäksi (quirks), testit eivät huomanneet koska ylivuoto mitattiin 980:tä vasten | Jokaisessa sivussa doctype + `width=device-width`; tuotu referenssi tarkistetaan ensin | page_rules: standards mode ja asettelun leveys = laitteen leveys (todistettu: kaatuu vanhalla versiolla) | SKILL.md 3b |
| 2.12. | Rakennuskohtauksen vaihetarrat Georgia-italicilla | Sivun omat tekstit sivun omalla groteskilla; serif-italic vain demoyritysten omassa ilmeessä | arvioija (ei konetarkistusta) | rubric.json |
