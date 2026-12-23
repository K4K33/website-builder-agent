# Julkaisusuunnitelma: uusi sivusto osoitteeseen kaurivo.com

Laadittu 23.12.2026. **Vain suunnitelma.** Renderiin, `docs/kaurivo/`-kansioon tai verkkotunnukseen ei ole koskettu. Render ja kaurivo.com luettiin vain katseluna.

## 1. Lähtötilanne (tarkistettu 23.12.2026)

| Asia | Nyt |
|---|---|
| Palvelu | Render, staattinen sivusto `kaurivo-site` (`srv-dc28vtks728c73bs7050`) |
| Lähde | haara `main`, julkaistava kansio `website-builder-agent/website-builder-agent/docs/kaurivo`, rakennuskomento `echo Kaurivo` |
| Automaattijulkaisu | asetuksissa päällä. Viimeisin julkaisu on kuitenkin 24.11.2026 (rajapinnan kautta), vaikka `main` on sen jälkeen muuttunut. Älä luota kumpaankaan suuntaan: kytke pois ennen yhdistämistä. |
| Ympäristömuuttujat | ei yhtään |
| Toinen kopio | GitHub Pages julkaisee saman `docs/`-kansion osoitteessa `k4k33.github.io/website-builder-agent/kaurivo/` **jokaisesta `main`-haaran muutoksesta** (`.github/workflows/static.yml`) |

Tärkeä havainto: **hallinnan oikea koti on GitHub Pages, ei kaurivo.com.** `crm.js` ja `kaurivo-admin.js` ohjaavat kirjautumisen sinne, ja reposta löytyvä palvelinkoodi (skannaus, demojen käynnistys, päivittäinen push) hyväksyy pyynnöt vain osoitteesta `k4k33.github.io`. Kun `docs/kaurivo/` jää ennalleen, hallinta jatkaa siellä toimintaansa riippumatta kaurivo.comin vaihdosta.

## 2. Mitä katoaisi, jos kansio vain vaihdettaisiin

| Osoite kaurivo.comissa | Mikä se on | Säilytys |
|---|---|---|
| `/admin/` | Asiakashallinta, Supabase-kirjautuminen | Kopioidaan sellaisenaan. Käytä edelleen Pages-osoitetta (ks. yllä). |
| `/demos/<nimi>/` | 34 asiakas- ja kokeiludemoa sekä `_shared` | Kopioidaan sellaisenaan. Lähetetyt linkit eivät saa katketa. `/demos/` itsessään on jo nyt 404. |
| `/owner-previews/<nimi>/` | 3 omistajan esikatselua | Kopioidaan sellaisenaan |
| `/demo-review/` | Lomake: asiakkaan toiveet demosta, FormSubmit | Kopioidaan sellaisenaan |
| `/feedback/` | Asiakaspalaute kertakutsulla, Supabase | Kopioidaan sellaisenaan. **Ei ollut listallasi, mutta katoaisi myös.** |
| `/thanks/` | FormSubmit-lomakkeiden kiitossivu | Kopioidaan sellaisenaan |
| `/lab/editorial/`, `/lab/service/` | Vanhat kokeilut | Kopioidaan sellaisenaan |
| `/assets/` | Edellisten tyylit ja skriptit | Kopioidaan. Ei törmää uuden sivuston kansioihin (`img`, `fonts`, `vendor`, `engine`, `demot`). |
| `/contact/`-lomake | Lähettää suoraan sivulta FormSubmitin kautta Gmailiin | Säilyy: uusi `/yhteys.html` lähettää FormSubmitilla osoitteeseen hello@kaurivo.com. Osoite on vahvistettava FormSubmitissa ennen vaihtoa (kohta 6). |
| EN/FI-kielivalinta | Englanninkieliset tekstit (`i18n.js`) | Jää pois omistajan päätöksellä 23.12.2026. |
| `/work/`, `/about/`, `/faq/` | Omat sivut | Sisältö on uusilla sivuilla, ohjaus kohdassa 3 |
| `/backend/…`, `/README.md`, `/qa_offline.py`, muut `.md` | Tietokantakaavioita ja sisäisiä ohjeita, jotka ovat **nyt julkisesti auki** kaurivo.comissa | Ei kopioida. Samat tiedostot ovat julkisessa repossa, joten tämä ei salaa mitään, mutta ne eivät kuulu yrityksen sivustolle. |

GitHubin automaatiot viittaavat `docs/kaurivo/`-kansioon ja Pages-osoitteisiin, eivät kaurivo.comiin. Ne eivät muutu, kun kansio jää paikalleen.

## 3. Uudelleenohjaukset

Renderissä: Redirects/Rewrites, tyyppi Redirect (301). Render ohjaa vain, jos osoitteessa **ei** ole tiedostoa. Siksi vanhoja `services/`-, `contact/`- jne. kansioita ei kopioida.

| Vanha | Uusi |
|---|---|
| `/services`, `/services/`, `/services.html` | `/palvelut.html` |
| `/process`, `/process/`, `/process.html` | `/prosessi.html` |
| `/hinnat`, `/hinnat/` | `/hinnat.html` |
| `/contact`, `/contact/`, `/contact.html` | `/yhteys.html` |
| `/faq`, `/faq/`, `/faq.html` | `/hinnat.html` (yleisimmät kysymykset ovat siellä) |
| `/about`, `/about/` | `/yhteys.html` ("Hei, olen Kaarlo") |
| `/work`, `/work/` | `/palvelut.html` (demojen esittely) |
| `/privacy`, `/privacy/` | `/tietosuoja.html` |

Harjoituspalvelussa tarkistettava: tarvitseeko kauttaviivallinen ja kauttaviivaton osoite oman sääntönsä, ja palveleeko Render osoitteen `/hinnat` suoraan tiedostosta `hinnat.html`. Dokumentaatio ei kerro kumpaakaan.

## 4. Hakukoneet ja jakaminen

Tehty 23.12.2026 `gen.py`:hyn, kaikki yhdestä vakiosta `https://kaurivo.com`. 404-sivu on hyväksytty 24.12.2026, jakokuva odottaa hyväksyntää:

- **canonical** joka sivulle: etusivu `https://kaurivo.com/`, muut `https://kaurivo.com/<sivu>.html`. Demot ovat jo `noindex`.
- **og ja twitter:** `og:title`, `og:description` (sivun nykyinen otsikko ja kuvaus, ei uusia tekstejä), `og:type=website`, `og:url`, `og:locale=fi_FI`, `og:site_name=Kaurivo`, `og:image`, `twitter:card=summary_large_image`.
- **Jakokuva** 1200 × 630, tehdään tabletti-näyttämöstä samalla työkalulla kuin muut tablettikuvat. Tarvitsee hyväksyntäsi, koska siinä näkyy Salonki Siru: merkintä "Havainnekuva, kuvitteellinen yritys" mukaan.
- **sitemap.xml:** kuusi sivua: `/`, `/palvelut.html`, `/prosessi.html`, `/hinnat.html`, `/yhteys.html`, `/tietosuoja.html`.
- **robots.txt:** nykyinen pohjana, eli estot säilyvät (`/admin/`, `/demo-review/`, `/feedback/`, `/thanks/`, `/demos/`, `/owner-previews/`, `/lab/`), `/backend/` poistuu, sitemap-rivi säilyy. `/demot/`-kansiota **ei** estetä: estettynä hakukone ei näkisi demojen `noindex`-merkintää.
- **404.html:** nyt pelkkä "Not Found". Oma sivu tarvitsee uuden tekstin, joten ehdotan sen erikseen. Harjoituspalvelussa tarkistetaan, palveleeko Render `404.html`-tiedoston itse.
- Julkaisun jälkeen: sitemap Google Search Consoleen (tarvitsee sinun tilisi).

GitHub Pages jättää vanhan sivuston näkyviin omaan osoitteeseensa. Sen canonical osoittaa kaurivo.comiin, ja ohjaukset vievät siitä uusille sivuille, joten hakukoneongelmaa ei pitäisi tulla.

## 5. Rakennus

Uusi komento (esim. `preview/kaurivo-sivusto/julkaise.sh`, ei vielä tehty) kokoaa kaiken uuteen kansioon `dist/`, jota ei commitoida:

1. Hae `new-title-bold` ja `satoshi-variable` Fontsharesta (`fonts/README.md`). Jos haku epäonnistuu, rakennus pysähtyy ja vanha sivusto jää näkyviin.
2. Aja `python3 gen.py`. Osoite tulee muuttujasta `KAURIVO_OSOITE`, ei koskaan reposta.
3. Kopioi sivut, `site.css`, skriptit ja kansiot `img`, `fonts`, `vendor`, `engine`, `demot`. Pois jäävät `tools/`, `parts/`, `gen.py` ja `.md`-tiedostot. Fonttien lisenssit mukaan.
4. Kopioi `docs/kaurivo/`-kansiosta vain: `admin assets demos demo-review feedback lab owner-previews thanks`.
5. Kopioi `sitemap.xml`, `robots.txt` ja `404.html`, jotka `gen.py` kirjoittaa.
6. Tarkista ja pysäytä virheeseen: selosteessa ei lue "Luonnos" eikä "[Omistaja", fontit ovat paikalla, jokaisella säilytettävällä sivulla on `index.html`, eikä mikään sisäinen linkki ole poikki.

## 6. Vaiheet Renderissä

**Ennen aloitusta tarvitaan:** postiosoite, lupasi julkaisuun ja päätökset kohdasta 9.

**A. Harjoitus erillisellä palvelulla (kaurivo.com ei muutu)**
1. Luo uusi staattinen sivusto, esim. `kaurivo-sivusto-harjoitus`, haarasta `claude/upbeat-curie-mlma7h`. Automaattijulkaisu pois.
2. Rakennuskomento kohdasta 5, julkaistava kansio `…/preview/kaurivo-sivusto/dist`.
3. Muuttujat `PYTHON_VERSION` = `3.13.5` ja `KAURIVO_OSOITE`. Harjoituksessa testiarvo "Testiosoite", ei oikeaa osoitetta.
4. Otsake `X-Robots-Tag: noindex` poluille `/*`, jotta harjoitus ei päädy hakuun.
5. Lisää ohjaukset ja tarkista kohdan 7 lista onrender.com-osoitteessa, myös omalla puhelimellasi.

**B. Vaihto nykyisessä palvelussa**
1. Kytke `kaurivo-site`-palvelun automaattijulkaisu pois. Kirjaa muistiin nykyiset asetukset (kohta 1) ja nykyinen julkaisu `dep-dc2tpnmi0phs73bs8nm0`.
2. Lisää uudelleenohjaukset. Ne eivät vielä vaikuta, koska vanhoissa osoitteissa on tiedostot.
3. Vaihda haara, rakennuskomento ja julkaistava kansio sekä lisää muuttujat, nyt oikea osoite. Asetuksen tallennus voi käynnistää julkaisun heti, joten tee tämä vasta, kun olet valmis.
4. Julkaise ja aja tarkistuslista kaurivo.comissa.

Haaraa ei tarvitse yhdistää `main`iin. Jos se yhdistetään, GitHub Pages julkaisee samalla `docs/kaurivo/`-kansion alv-korjaukset (13 tiedostoa), ja siihen tarvitaan oma lupasi.

**Lomakkeen vahvistus (omistajan luvalla, ennen vaihetta B):** lähetä harjoitussivulta yksi testipyyntö, vahvista osoite FormSubmitin viestistä (Zoho, tarkista myös roskaposti) ja lähetä toinen testi. FormSubmit voi pyytää vahvistuksen uudelleen kaurivo.comissa, joten toista testi heti vaihdon jälkeen.

## 7. Tarkistuslista vaihdon jälkeen
- Kuusi sivua vastaa 200, ja selosteessa on oikea osoite eikä "Luonnos".
- Jokainen kohdan 3 ohjaus: 301 oikeaan sivuun.
- `/admin/`, `/feedback/`, `/demo-review/`, `/thanks/`, kaikki `/demos/*/` ja `/owner-previews/*/`: 200 ja sama sisältö kuin ennen (tiivisteiden vertailu).
- `/backend/schema.sql` ja `/README.md`: 404.
- `sitemap.xml`, `robots.txt`, canonical ja jakokuva aukeavat.
- Tekstitiedostot tulevat pakattuina (latausrajat olettavat sen).
- Hallintaan kirjautuminen Pages-osoitteessa toimii.
- Lomakkeen testipyyntö tulee perille osoitteeseen hello@kaurivo.com.

## 8. Paluu vanhaan
1. Render → `kaurivo-site` → Deploys → julkaisu `dep-dc2tpnmi0phs73bs8nm0` → **Rollback**. Vanha rakennus palautuu ilman uutta rakennusta, ja Render kytkee automaattijulkaisun pois.
2. Ohjauksia ei tarvitse poistaa: ne eivät palaudu, mutta vanhoissa osoitteissa on taas tiedostot, joten ne eivät vaikuta.
3. Palauta myös asetukset käsin (haara `main`, komento `echo Kaurivo`, kansio `…/docs/kaurivo`). Muuten seuraava julkaisu tuo uuden sivuston takaisin.
4. Uudet osoitteet (`/palvelut.html` jne.) antavat paluun jälkeen 404. Jos paluu on pysyvä, lisää käänteiset ohjaukset.

Render säilyttää Hobby-tasolla vain viisi edellistä rakennusta. **Tee harjoittelu siksi erillisellä palvelulla:** muuten kuudes yritys hävittäisi paluukohdan. Varalla on aina tämän luettelon kolmas tapa: uusi rakennus `docs/kaurivo/`-kansiosta, joka pysyy koskemattomana.

## 9. Päätettävä ennen julkaisua
1. Päätetty 23.12.2026: lomake lähettää FormSubmitilla, englanninkielinen versio jää pois.
2. Jakokuva: hyväksyntä.
3. 404-sivun teksti: hyväksytty 24.12.2026.
4. Postiosoite Renderiin.

Lähteet: Renderin dokumentaatio (redirects-rewrites, rollbacks, static-sites, python-version), luettu 23.12.2026.
