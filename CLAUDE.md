# Kaurivo – Claude Coden rakennusympäristö

Työskentele suomeksi. Koodi, muuttujat ja tiedostonimet voivat olla englantia.
Sovelluskoodi on kansiossa `website-builder-agent/website-builder-agent/` (APP).

## Ensin luettavat
1. `AGENTS.md` (juuri) – projektin säännöt, ei saa ohittaa.
2. `website-builder-agent/website-builder-agent/docs/KAURIVO_MESTARI_PROMPT.md` – voimassa oleva master-prompt. Lue ennen jokaista rakennusta, älä muistista.
3. Tarvittaessa: `APP/docs/KAURIVO_VISUAL_PLAYBOOK.md`, `KAURIVO_COLOUR_GUIDE.md`, `KAURIVO_3D_PREMIUM_MOTION_STANDARD_20261109.md`, `QUALITY.md`.

## Laatustandardit (tiivistelmä – master-prompt voittaa ristiriidassa)
- **EI PALKKIMAISUUTTA (omistaja 24.12.2026, tärkein sääntö; Kaurivon sivu ja kaikki asiakasdemot).** Koko sivu on yksi yhtenäinen kokonaisuus.
  - Tumma ja vaalea lohko eivät vuorottele, eikä osioiden välillä ole yhtään kovaa taustanvaihtoa.
  - Osio vaihtuu sisällön, mittakaavan, tilan, valon tai liikkeen avulla. Mallit: `docs/animation-references/hero/` (H1, H4, H5) ja kaurivo-build 1e.
  - Yläpalkki ei erotu omana kaistaleenaan, eikä sisältö näy sen läpi.
  - Ei viivarivejä eikä kortteja. Poikkeukset vain UKK ja lomake.
  - Kuvan tai ilmeen hyväksyminen ei ole lupa poiketa tästä. Poikkeus pyydetään omistajalta erikseen nimeltä.
  - Portti: `layout_rules` A2, A2b ja A2c (mitataan kuvakaappauksista). Kaatuva A2 korjataan; sitä ei kirjata "vanhaksi viaksi" eikä ohiteta.
- **Ei palikoita eikä kortteja.** Ei kolmen kortin rivejä, ei toistuvaa kortti/lohko-rytmiä, ei turhia 01/02/03-numeroita, nuolikoristeita tai vastakohtapareja.
- **Ei geneeristä AI-tyyliä.** Ei pastelli-beige/pinkkiä, serif-italic-sanapareja, tummaa jättiotsikkoa + koristeympyrää, jaettua split-heroa oletuksena, eikä valohaloja valokuvan päällä.
- **Luonnollinen suomi.** Yrityksen äänellä asiakkaalle. Ei konekäännösmäisiä otsikoita; otsikon pitää kertoa juuri tämän yrityksen palvelusta.
- **Yksilöllinen art direction.** Brändin ydin ja yrityksen omat kuvat ensin, sitten sommittelu. Eri sivutyypeillä eri ensimmäinen näkymä. Vertaa kolmeen aiempaan Kaurivo-demoon, ettei kaava toistu.
- **Scroll-animaatio koko sivulle.** Natiivi vieritys säilyy (ei scroll-jackia); liike palvelee sisältöä; `prefers-reduced-motion` ja luettava staattinen varaversio pakollisia.
- **Ei keksittyjä logoja, referenssejä, henkilöitä, arvosteluja, hintoja eikä tilaajia.** Puuttuva tieto = aineistopyyntö/HOLD, ei täytettä. Vain käyttöoikeudeltaan selvät kuvat; keksityn monogrammin esittäminen logona on kielletty.
- Yksi kokonaisarvosana x/10 vain riippumattoman arvion jälkeen; oma arvio ei ole hyväksyntä.

## Rajat (aina)
- Ei julkaisua, deployta, sähköpostin lähetystä, CRM-merkintöjä tai maksullisia palveluita/API-kutsuja ilman käyttäjän hyväksyntää.
- Ei asiakkaalle näytettävää linkkiä ilman `utils/demo_origin_gate.py`- ja `utils/release_safety.py`-näyttöä samalle versiolle. Puuttuva näyttö = HOLD.
- Rakennuksen tulosteet vain `build/<slug>/` (ei commitoida ilman pyyntöä).
- Raportoi: tarkastettu / muutettu / testattu / ei tehty / tarvittava hyväksyntä. Älä väitä testattua, mitä ei ajettu.

## Työkalut
Node + Playwright (`require('playwright')`, chromium valmiina; älä asenna uudelleen). Python-Playwright ei asennettu.
Rakennus: skill `kaurivo-build`.
