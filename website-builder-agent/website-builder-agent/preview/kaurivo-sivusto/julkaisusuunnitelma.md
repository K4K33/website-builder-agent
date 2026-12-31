# Julkaisusuunnitelma: uusi sivusto osoitteeseen kaurivo.com

Laadittu 23.12.2026, päivitetty 25.12.2026 uuteen ilmeeseen sekä 29.12.2026 julkaisuharjoituksen ja 30.12.2026 julkaisun jälkeen. **Uusi sivusto on ollut kaurivo.comissa 30.12.2026 klo 16.17 alkaen** (kohta 6C, tulokset `raportti.md`). Automaattijulkaisu on pois: haaraan viety muutos näkyy kaurivo.comissa vasta, kun se julkaistaan erikseen omistajan luvalla. `docs/kaurivo/`-kansioon tai verkkotunnukseen ei ole koskettu. Julkaisu, vaihto ja paluu harjoiteltiin 29.12.2026 kahdella erillisellä Render-sivustolla (kohta 6).

## 1. Lähtötilanne ennen vaihtoa (tarkistettu 23.12.2026)

| Asia | Ennen vaihtoa |
|---|---|
| Palvelu | Render, staattinen sivusto `kaurivo-site` (`srv-dc28vtks728c73bs7050`) |
| Lähde | haara `main`, julkaistava kansio `website-builder-agent/website-builder-agent/docs/kaurivo`, rakennuskomento `echo Kaurivo` |
| Automaattijulkaisu | **30.12.2026 alkaen pois päältä.** Sitä ennen asetuksissa päällä. Viimeisin julkaisu on kuitenkin 24.11.2026 (rajapinnan kautta), vaikka `main` on sen jälkeen muuttunut. Älä luota kumpaankaan suuntaan: kytke pois ennen yhdistämistä. |
| Ympäristömuuttujat | ei yhtään |
| Toinen kopio | GitHub Pages julkaisee saman `docs/`-kansion osoitteessa `k4k33.github.io/website-builder-agent/kaurivo/` **jokaisesta `main`-haaran muutoksesta** (`.github/workflows/static.yml`) |

Tärkeä havainto: **hallinnan oikea koti on GitHub Pages, ei kaurivo.com.** `crm.js` ja `kaurivo-admin.js` ohjaavat kirjautumisen sinne, ja reposta löytyvä palvelinkoodi (skannaus, demojen käynnistys, päivittäinen push) hyväksyy pyynnöt vain osoitteesta `k4k33.github.io`. Kun `docs/kaurivo/` jää ennalleen, hallinta jatkaa siellä toimintaansa riippumatta kaurivo.comin vaihdosta.

## 2. Mitä katoaisi, jos kansio vain vaihdettaisiin

| Osoite kaurivo.comissa | Mikä se on | Säilytys |
|---|---|---|
| `/admin/` | Asiakashallinta, Supabase-kirjautuminen | Kopioidaan sellaisenaan. Käytä edelleen Pages-osoitetta (ks. yllä). |
| `/demos/<nimi>/` | 34 asiakas- ja kokeiludemoa sekä `_shared` | Kopioidaan sellaisenaan. Lähetetyt linkit eivät saa katketa. `/demos/` itsessään on jo nyt 404. |
| `/owner-previews/<nimi>/` | 3 omistajan esikatselua | Kopioidaan sellaisenaan |
| `/demo-review/` | Lomake: asiakkaan toiveet demosta, FormSubmit | Kopioidaan. Ainoa muutos: `julkaise.sh` vaihtaa vastaanottajaksi hello@kaurivo.com (omistaja 25.12.2026). |
| `/feedback/` | Asiakaspalaute kertakutsulla, Supabase | Kopioidaan sellaisenaan. **Ei ollut listallasi, mutta katoaisi myös.** |
| `/thanks/` | FormSubmit-lomakkeiden kiitossivu | Kopioidaan sellaisenaan |
| `/lab/editorial/`, `/lab/service/` | Vanhat kokeilut | Kopioidaan sellaisenaan |
| `/assets/` | Edellisten tyylit ja skriptit | Kopioidaan. Ei törmää uuden sivuston kansioihin (`img`, `fonts`, `vendor`, `engine`, `demot`). |
| Kolme vanhaa demoa: `kukkakauppa-villiviini-v1`, `verhoomo-kudelma-v1`, `visan-pyorahuolto-v1` | Hakevat tyylinsä GitHub Pages -polusta `/website-builder-agent/kaurivo/…` | Ovat kaurivo.comissa rikki **jo nyt**, Pages-osoitteessa toimivat. Kopioidaan sellaisinaan. Korjaantuvat ohjauksella `/website-builder-agent/kaurivo/*` (kohta 3). |
| `/contact/`-lomake | Lähettää suoraan sivulta FormSubmitin kautta Gmailiin | Säilyy: uusi `/yhteys.html` lähettää FormSubmitilla osoitteeseen hello@kaurivo.com. Osoite on vahvistettu FormSubmitissa, ja testiviesti tuli perille 26.12.2026. |
| EN/FI-kielivalinta | Englanninkieliset tekstit (`i18n.js`) | Jää pois omistajan päätöksellä 23.12.2026. |
| `/work/`, `/about/`, `/faq/` | Omat sivut | Sisältö on uusilla sivuilla, ohjaus kohdassa 3 |
| `/backend/…`, `/README.md`, `/qa_offline.py`, muut `.md` | Tietokantakaavioita ja sisäisiä ohjeita, jotka ovat **nyt julkisesti auki** kaurivo.comissa | Ei kopioida. Samat tiedostot ovat julkisessa repossa, joten tämä ei salaa mitään, mutta ne eivät kuulu yrityksen sivustolle. |

Säilyvistä 284 tiedostosta 280 on samoja kuin nyt kaurivo.comissa (tiivisteet verrattu 25.12.2026). Neljä on uudempia: `assets/i18n.js`, `demo-review/`, `feedback/` ja `thanks/` sisältävät haarassa jo tehdyn alv-korjauksen, joka tulee julkisuuteen vaihdon mukana.

GitHubin automaatiot viittaavat `docs/kaurivo/`-kansioon ja Pages-osoitteisiin, eivät kaurivo.comiin. Ne eivät muutu, kun kansio jää paikalleen.

## 3. Uudelleenohjaukset

Asetustiedosto vie rivit Renderiin (kohta 6). Käsin: palvelu → Redirects/Rewrites → Add Rule. Sama taulukko on tiedostossa `ohjaukset.csv`, josta `julkaise.sh` tarkistaa, että jokainen kohde on olemassa ja lähdeosoite vapaa. Muuta taulukkoa siellä. Redirect on Renderissä pysyvä ohjaus (301).

| Source | Destination | Action |
|---|---|---|
| `/services` | `/palvelut.html` | Redirect |
| `/services/` | `/palvelut.html` | Redirect |
| `/services.html` | `/palvelut.html` | Redirect |
| `/process` | `/prosessi.html` | Redirect |
| `/process/` | `/prosessi.html` | Redirect |
| `/process.html` | `/prosessi.html` | Redirect |
| `/contact` | `/yhteys.html` | Redirect |
| `/contact/` | `/yhteys.html` | Redirect |
| `/contact.html` | `/yhteys.html` | Redirect |
| `/faq` | `/hinnat.html` | Redirect |
| `/faq/` | `/hinnat.html` | Redirect |
| `/faq.html` | `/hinnat.html` | Redirect |
| `/about` | `/yhteys.html` | Redirect |
| `/about/` | `/yhteys.html` | Redirect |
| `/work` | `/palvelut.html` | Redirect |
| `/work/` | `/palvelut.html` | Redirect |
| `/privacy` | `/tietosuoja.html` | Redirect |
| `/privacy/` | `/tietosuoja.html` | Redirect |
| `/website-builder-agent/kaurivo/*` | `/*` | Redirect |

- Render ohjaa vain, jos osoitteessa **ei** ole tiedostoa. Siksi vanhoja `services/`-, `contact/`- jne. kansioita ei kopioida. Kansio ei estä ohjausta osoitteesta ilman loppuviivaa.
- **`/hinnat` ja `/hinnat/` eivät tarvitse ohjausta.** Render palvelee tiedoston `x.html` myös osoitteissa `/x` ja `/x/` (todettu kaurivo.comista 25.12.2026: `/index/` ja `/admin/index/` vastaavat 200). Sivun viittaukset alkavat siksi julkaisuversiossa juuresta; muuten `/hinnat/` näkyisi ilman tyylejä.
- Kauttaviivallinen ja kauttaviivaton osoite ovat taulukossa molemmat. Harjoituksessa kaikki ohjautuivat oikein, myös `*`-rivi.

## 4. Hakukoneet ja jakaminen

Tehty 23.12.2026 `gen.py`:hyn, kaikki yhdestä vakiosta `https://kaurivo.com`. 404-sivu ja jakokuva on hyväksytty 24.12.2026:

- **canonical** joka sivulle: etusivu `https://kaurivo.com/`, muut `https://kaurivo.com/<sivu>.html`. Demot ovat jo `noindex`.
- **og ja twitter:** `og:title`, `og:description` (sivun nykyinen otsikko ja kuvaus, ei uusia tekstejä), `og:type=website`, `og:url`, `og:locale=fi_FI`, `og:site_name=Kaurivo`, `og:image`, `twitter:card=summary_large_image`.
- **Jakokuva** 1200 × 630, tehdään tabletti-näyttämöstä samalla työkalulla kuin muut tablettikuvat. Hyväksytty 24.12.2026. Siinä näkyy Salonki Siru: merkintä "Havainnekuva, kuvitteellinen yritys" mukaan.
- **sitemap.xml:** kuusi sivua: `/`, `/palvelut.html`, `/prosessi.html`, `/hinnat.html`, `/yhteys.html`, `/tietosuoja.html`.
- **robots.txt:** nykyinen pohjana, eli estot säilyvät (`/admin/`, `/demo-review/`, `/feedback/`, `/thanks/`, `/demos/`, `/owner-previews/`, `/lab/`), `/backend/` poistuu, sitemap-rivi säilyy. `/demot/`-kansiota **ei** estetä: estettynä hakukone ei näkisi demojen `noindex`-merkintää.
- **404.html:** nyt pelkkä "Not Found". Oma sivu on tehty ja hyväksytty 24.12.2026. Harjoituksessa Render näytti sen itse puuttuvissa osoitteissa ja vastasi tilalla 404.
- Julkaisun jälkeen: sitemap Google Search Consoleen (tarvitsee sinun tilisi).

GitHub Pages jättää vanhan sivuston näkyviin omaan osoitteeseensa. Sen canonical osoittaa kaurivo.comiin, ja ohjaukset vievät siitä uusille sivuille, joten hakukoneongelmaa ei pitäisi tulla.

## 5. Rakennus

`julkaise.sh` kokoaa kaiken kansioon `dist/`, jota ei commitoida (`.gitignore`). Se tekee työn väliaikaisessa kopiossa, joten postiosoite ei koskaan päädy commitoitaviin sivuihin, ja `dist/` syntyy vain, jos kaikki tarkistukset menevät läpi.

1. Kopioi sivujen lähteet ja ajaa `gen.py`:n. Osoite tulee muuttujasta `KAURIVO_OSOITE`, ei koskaan reposta.
2. Hakee `new-title-bold`- ja `satoshi-variable`-fontit Fontsharesta (osoitteet `fonts/README.md`) ja kopioi repon avoimet fontit ja lisenssit.
3. Kopioi `docs/kaurivo/`-kansiosta `admin assets demos demo-review feedback lab owner-previews thanks`.
4. `tools/tarkista.py` tarkistaa tuloksen. Rakennus pysähtyy, ja vanha sivusto jää näkyviin, jos
   - selosteessa tai muulla uudella sivulla lukee "Luonnos" tai "[Omistaja"
   - fontti puuttuu tai sen tilalla on muu tiedosto
   - sisäinen linkki, ankkuri, kuva, tyyli, skripti, iframe tai ohjaus on poikki
   - säilytettävä kansio tai jonkin vanhan demon `index.html` puuttuu
   - säilytettävä tiedosto eroaa `docs/kaurivo/`-kansiosta. Ainoa sallittu ero on demotoivelomakkeen vastaanottaja.

Julkaistavaan kansioon tulevat uudesta sivustosta: `index`, `palvelut`, `prosessi`, `hinnat`, `yhteys`, `tietosuoja` ja `404` (`.html`), `site.css`, `sivut.css`, `loppu.css`, `site.js`, `painallus.js`, `alku.js`, `prosessi.js`, `pyyhkaisy.js`, `loppu.js`, `kohtaus.js`, `nayttamo.js`, `sitemap.xml`, `robots.txt` sekä kansiot `img`, `fonts`, `vendor`, `engine` ja `demot`. Pois jäävät `tools/`, `parts/`, `gen.py`, `.md`-tiedostot ja käytöstä jäänyt `hero.js`. Yhteensä 407 tiedostoa, noin 7 Mt.

Kokeilu paikallisesti (**vain testiosoitteella**): `RENDER=true KAURIVO_OSOITE=Testiosoite bash julkaise.sh`. Sen jälkeen `bash tools/tarkista_testi.sh` todistaa, että tarkistus pysäyttää viat.

## 6. Vaiheet Renderissä

**A. Harjoitus: tehty 29.12.2026 omistajan luvalla ("Tee harjoitus Renderiin")**

Sivusto `kaurivo-sivusto-harjoitus-2vib` (`srv-dcppgecipgvc73bisvkg`), https://kaurivo-sivusto-harjoitus-2vib.onrender.com. Se luotiin Render Blueprintillä (`exs-dcppg64s728c73cuil30`) tiedostosta `render-harjoitus.yaml`: haara `claude/upbeat-curie-mlma7h`, automaattijulkaisu ja synkronointi pois, testiosoite, `noindex` kaikkialla ja 19 ohjausta. Rakennus kesti noin puoli minuuttia.

- `tools/julkaisutesti.py` meni läpi: 591 osoitetta samaa sisältöä kuin paikallinen `dist/`, 33 ohjausta 301, puuttuvat osoitteet 404 ja oma sivu, tekstitiedostot pakattuina, http ohjaa https:ään. Nykyiseen kaurivo.comiin sama testi kaatuu, kuten pitää.
- Kymmenen sivua ilman virheitä, ulkoisia hakuja tai vaakavieritystä: Chromium ja WebKit 390×660 ja 1440×900. Firefox samoin, paitsi 3D: täällä ei ole näytönohjainta, joten se näyttää litteän varakuvan. Toimintotestit menivät läpi harjoitussivustoa vasten. Napautuksen vasteesta on havainto `raportti.md`:ssä.
- Latausrajat pitävät HTTP/2:lla: etusivu 97,7 ja 495 kt (vähennetty liike 99,3 kt), Palvelut 95,6 ja 467, Työprosessi 99,5 ja 225, Hinnat 90,6 ja 67. HTTP/1.1:llä otsakkeita ei pakata, ja etusivu on 101,5 kt ja Työprosessi 103,8 kt. Mittaa siksi täydellä Chromiumilla (`channel: 'chromium'`).
- Sivunvaihto hitaassa mobiiliverkossa (150 ms, 1,6 Mbit/s, prosessori 4x hidastettuna) 0,41–0,48 s.
- Omistaja kokeili sivustoa omalla puhelimellaan 29.12.2026: "Harjoitus toimii".
- Ei testattu: lomakkeen lähetys ja jakokuva (sen osoite on kaurivo.comissa, joten se näkyy vasta vaihdon jälkeen).

Sivusto pysyy versiossa 246b660d, kunnes se julkaistaan uudelleen. Sulje se vasta omistajan luvalla.

**B. Vaihdon ja paluun harjoitus: tehty 29.12.2026 omistajan luvalla ("Harjoittele vaihto")**

Toinen erillinen sivusto `kaurivo-vaihto-harjoitus` (`srv-dcppt9ks728c73cvju7g`), https://kaurivo-vaihto-harjoitus.onrender.com. Se luotiin vanhalla sivustolla ja vanhoilla asetuksilla, otettiin Blueprintin `exs-dcppvv7b9u1s738br27g` hallintaan (`adopt`), vaihdettiin uuteen kolme kertaa ja palautettiin vanhaan kahdesti. Osoitteita kysyttiin noin kolme kertaa sekunnissa muissa vaiheissa paitsi ensimmäisessä vaihdossa.

| Vaihe | Hyväksynnästä valmiiseen | Mitä kävijä näki sillä välin |
|---|---|---|
| Vaihto uuteen | 31–37 s | Vanhaa sivustoa. Vain kauttaviivattomat vanhat osoitteet (`/services`) antoivat 404:n noin 25 s, koska ohjaukset tulevat voimaan heti. |
| Paluu vanhaan | 12 s | Uutta sivustoa. Vanhat osoitteet (`/services`, `/services/`) olivat tyhjiä noin 12 s. |
| Jäänteiden poisto | 27 s | Ei katkoa: kaikki 120 uutta tiedostoa vastasivat koko ajan. |

- **Hallintaan otto ja vaihto kannattaa tehdä erikseen.** Ensimmäisellä kerralla ne tehtiin yhdessä. Render julkaisi silloin kahdesti: ensimmäinen rakennus kaatui (vanha haara, uusi kansio), toinen meni läpi, mutta palvelun asetukseen jäi vanha kansio, ja seuraava julkaisu olisi tuonut vanhan sivuston takaisin. Kun palvelu oli jo hallinnassa, vaihto ja paluu tarvitsivat kumpikin vain yhden julkaisun ja asetukset olivat heti oikein.
- **Render jättää edellisen version tiedostot näkyviin**, Renderin mukaan siksi, ettei vanhaa sivua katsova kävijä saa 404:ää. Vaihdon jälkeen suorat tiedosto-osoitteet, kuten `/hinnat/index.html` (vanhat hinnat) ja `/backend/schema.sql`, aukesivat yhä. "Clear build cache & deploy" poisti ne kaikki.
- **Render ei poista ohjauksia Blueprintillä**, vain lisää ja muuttaa. Ohjaus voittaa kansion, kun osoite on ilman loppuviivaa: ensimmäisen paluun jälkeen `/services` vei yhä uuteen sivuun. Siksi `render-paluu.yaml` kääntää seitsemän ohjausta takaisin vanhoihin sivuihin, ja `tarkista.py` valvoo, että se pysyy ohjaustaulukon tasalla.
- `KAURIVO_OSOITE` säilyi joka vaiheessa. Vaihdon ja jäänteiden poiston jälkeen tarkistuslista meni kokonaan läpi. Paluun jälkeen kaikki 531 vanhaa osoitetta olivat ennallaan, ja 29 osoitetta vastasi samoin kuin kaurivo.com.
- Ei testattu: vaihto oikealla verkkotunnuksella (se voi olla vain yhdessä palvelussa) ja Rollback-painike (Clauden työkaluissa ei ole sitä). Hallintaan otto ilman vaihtoa tehtiin 30.12.2026 suoraan oikeassa palvelussa (6C).

Sivustolla on nyt uusi versio. Sulje se vasta omistajan luvalla.

**C. Vaihto nykyisessä palvelussa: tehty 30.12.2026**

1. Omistaja lisää `KAURIVO_OSOITE`-muuttujan itse palveluun `kaurivo-site` (Environment → **Save only**, muut vaihtoehdot julkaisevat heti). Osoitetta ei kirjoiteta chattiin eikä repoon. **Tehty 30.12.2026, mutta nimeksi tuli `KAURIVO_OSOIT`.** Omistajan päätöksellä ("Käytä nykyistä nimeä") `render-julkaisu.yaml` lukee kummankin nimen, joten nimeä ei tarvitse korjata. Ilman osoitetta rakennus pysähtyy.
2. **Hallintaan otto: tehty 30.12.2026 omistajan luvalla ("Valmistele julkaisu").** Blueprint `kaurivo-site` (`exs-dcqgbid9el5s738vh3g0`), tiedosto `render-paluu.yaml`, valinta `adopt`, synkronointi pois. Suunnitelmassa muuttuivat vain automaattijulkaisu (pois) ja seitsemän ohjausta, ei verkkotunnus. Uutta julkaisua ei syntynyt: käytössä on yhä `dep-dc2tpnmi0phs73bs8nm0`. 531 vanhaa osoitetta vastasi samoin ennen ja jälkeen, 2 520 haussa muutoksen aikana ei ollut katkoa, ja `www`- ja `http`-osoitteet ohjaavat kuten ennen. Uusi suunnitelma: ei muutoksia.
3. **Vaihto: tehty 30.12.2026 omistajan luvalla ("Nimi korjattu, julkaise" ja "Käytä nykyistä nimeä").** Blueprintin `exs-dcqgbid9el5s738vh3g0` tiedostoksi vaihdettiin `render-julkaisu.yaml`. Suunnitelmassa muuttuivat vain haara, rakennuskomento, kansio, `PYTHON_VERSION` ja ohjaukset, ei verkkotunnus. Versio `bc8f9af2`, julkaisu `dep-dcqh4prl550s73bq5kr0`, 29 s. Kaksi Blueprintiä ei voi käyttää samaa tiedostoa (Render vastasi virheellä 500), joten harjoituksen `render-vaihto.yaml` nimettiin uudelleen.
4. **Tarkistus: tehty 30.12.2026.** Kohdan 7 lista huomautti vain kolmesta jäänteestä, ja uudessa suunnitelmassa ei ollut muutoksia.
5. **Tekemättä, siirtyi 31.12.2026:** poista jäänteet: Manual Deploy → **Clear build cache & deploy**. Se julkaisee haaran uusimman version, joten se tehdään vasta, kun omistaja on hyväksynyt uuden lomakkeen julkaisun (`raportti.md`). Aja lista uudelleen: ei yhtään vikaa.

Käsin ilman Blueprintiä: kytke automaattijulkaisu pois, vaihda haara, rakennuskomento ja kansio tiedoston `render-julkaisu.yaml` mukaisiksi, lisää `PYTHON_VERSION`, julkaise ja lisää ohjaukset vasta sitten. Asetuksen tallennus voi käynnistää julkaisun heti.

Vanhan sivuston viimeinen julkaisu on `dep-dc2tpnmi0phs73bs8nm0`.

**kaurivo.com rakennetaan nyt haarasta `claude/upbeat-curie-mlma7h`, joten haaraa ei saa poistaa.** `main`iin myöhemmin lisätyt asiakasdemot näkyvät kaurivo.comissa vasta, kun ne on tuotu haaraan ja julkaistu. Demojen rakentaja käyttää omaa palvelua (`kaurivo-auto-demos-2026`, haara `auto/kaurivo-demos`), joten vaihto ei koske sitä.

Haaraa ei tarvitse yhdistää `main`iin. Jos se yhdistetään, GitHub Pages julkaisee samalla `docs/kaurivo/`-kansion alv-korjaukset (13 tiedostoa), ja siihen tarvitaan oma lupasi.

**Lomakkeen vahvistus on tehty.** Omistaja aktivoi FormSubmitin, ja testiviesti tuli perille osoitteeseen hello@kaurivo.com 26.12.2026 (omistajan ilmoitus). FormSubmit voi pyytää vahvistuksen uudelleen kaurivo.comissa, joten yksi testi piti tehdä omistajan luvalla. **Testi 30.12.2026 klo 16.28: FormSubmit ei vastannut, ja samana päivänä sen osoite suljettiin** (`raportti.md`). Haarassa lomake käyttää omaa vastaanottoa: ennen julkaisua omistaja hyväksyy uudet tekstit ja tallentaa salasanan `SMTP_SALASANA` Supabaseen, ja sen jälkeen lähetetään omistajan luvalla yksi testiviesti. Käsin tehtävä poisto 12 kuukauden jälkeen koskee myös taulua `kaurivo_demo_requests`. Demotoivelomaketta uudella vastaanottajalla ei ole testattu.

## 7. Tarkistuslista vaihdon jälkeen
Rakenna sama versio paikallisesti ja aja `python3 tools/julkaisutesti.py https://kaurivo.com` heti vaihdon jälkeen ja uudelleen, kun jäänteet on poistettu (6C). Se tarkistaa sivut, ohjaukset, säilyvät osoitteet, 404:t ja pakkauksen sekä sen, ettei `noindex` ole päällä. Käsin jäävät osoite selosteessa, kirjautuminen, jakokuva ja lomake.
- Kuusi sivua vastaa 200, ja selosteessa on oikea osoite eikä "Luonnos".
- Jokainen kohdan 3 ohjaus: 301 oikeaan sivuun.
- `/admin/`, `/feedback/`, `/demo-review/`, `/thanks/`, kaikki `/demos/*/` ja `/owner-previews/*/`: 200 ja sama sisältö kuin ennen (tiivisteiden vertailu; `/demo-review/`-lomakkeen vastaanottaja saa erota).
- `/backend/schema.sql` ja `/README.md`: 404 jäänteiden poiston jälkeen.
- `sitemap.xml`, `robots.txt`, canonical ja jakokuva aukeavat.
- Tekstitiedostot tulevat pakattuina (latausrajat olettavat sen).
- Hallintaan kirjautuminen Pages-osoitteessa toimii.
- Lomakkeen testipyyntö tulee perille osoitteeseen hello@kaurivo.com.

## 8. Paluu vanhaan
1. **Asetustiedostolla, harjoituksessa 12 s:** vaihda Blueprintin tiedostoksi `render-paluu.yaml`, tarkista suunnitelma ja hyväksy. Sivusto, asetukset ja ohjaukset palaavat kerralla. Pyydä Claudelta: "Palauta vanha sivusto".
2. **Omistajan oma hätäkeino:** Render → `kaurivo-site` → Deploys → viimeisin `main`-haaran julkaisu → **Rollback**. Se palauttaa vain sivuston. Tee sen jälkeen myös kohta 1: muuten `/services` ja muut kauttaviivattomat osoitteet vievät yhä uusiin sivuihin, ja seuraava julkaisu tuo uuden sivuston takaisin.
3. **Älä tyhjennä välimuistia heti paluun jälkeen.** Selaimet voivat muistaa ohjaukset, ja jäänteinä näkyvät uudet sivut (`/palvelut.html` jne.) vastaavat niille 404:n sijaan. Jos paluu on pysyvä, lisää käänteiset ohjaukset ja tyhjennä vasta sitten.

Render säilyttää Hobby-tasolla vain viisi edellistä rakennusta, joten Rollback-kohde voi kadota. Asetustiedosto rakentaa vanhan sivuston aina uudelleen kansiosta `docs/kaurivo/`, joka pysyy koskemattomana.

## 9. Päätökset ja avoimet asiat
1. Päätetty 23.12.2026: englanninkielinen versio jää pois. Lomakkeen lähetys vaihtui 30.12.2026 FormSubmitista omaan vastaanottoon (haarassa, ei julkaistu).
2. Jakokuva: hyväksytty 24.12.2026.
3. 404-sivun teksti: hyväksytty 24.12.2026.
4. Tehty 30.12.2026: omistaja lisäsi postiosoitteen Renderiin, ja se näkyy julkaistussa selosteessa.
5. Päätetty 25.12.2026: seloste kertoo demotoive- ja asiakaspalautelomakkeesta, ja demotoiveet lähetetään osoitteeseen hello@kaurivo.com.
6. Päätetty 26.12.2026 ja lisätty selosteeseen: demotoiveet 12 kuukautta viimeisestä yhteydenpidosta (GDPR 6(1)(b) ja (f)), asiakaspalaute ja palautekutsut 12 kuukautta lähettämisestä (6(1)(f)). **Poisto tehdään käsin**, joten se tarvitsee toistuvan muistutuksen. Tietokannassa poistojärjestys on palaute, palautejonon rivi ja vasta sitten kutsu, koska edelliset viittaavat kutsuun.
7. **Avoin:** `/feedback/`-lomake ei toimi kaurivo.comissa, ei myöskään nyt: palvelinfunktio `kaurivo-feedback-submit` hyväksyy pyynnöt vain osoitteesta `https://k4k33.github.io` (todettu 25.12.2026, vastaus 403). Kutsulinkit vievät Pages-osoitteeseen, jossa lomake toimii ja linkittää vanhaan selosteeseen.
8. **Avoin:** sähköposteissa käytettävä demotoivelinkki vie Pages-kopioon, joka lähettää yhä Gmailiin. Kaurivo.comin kopio lähettää osoitteeseen hello@kaurivo.com mutta vie lähetyksen jälkeen Pagesin kiitossivulle (`_next`).
9. Päätetty 30.12.2026: omistaja antoi julkaisuluvan. Asiakasdemojen portteja (`demo_origin_gate`, `release_safety`) ei ole ajettu tälle sivustolle: ne vaativat kolmen konseptin kuvat ja riippumattoman arvion vähintään 9,5/10. Viimeisin riippumaton arvio on 24.12.2026 ja koskee vanhempaa versiota (6,9). Omistaja tiesi tämän ennen lupaa. **Avoin:** kahden harjoitussivuston sulkeminen tarvitsee luvan.
10. Päätetty 29.12.2026: omistaja hyväksyi koko uuden version ("Uusi versio kelpaa"). Sen jälkeen muuttuneet animaatioiden ajoitukset hän hyväksyi 30.12.2026 ("Ajoitukset kelpaavat").

Lähteet: Renderin dokumentaatio (redirects-rewrites, rollbacks, static-sites, python-version), luettu 23.12. ja 25.12.2026, sekä blueprint-spec, infrastructure-as-code ja configure-environment-variables, luettu 29.12.2026.
