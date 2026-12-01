# Kaurivo – scroll-animaatioiden playbook

Rakentajalle (myös Gemma/Qwen): **älä keksi animaatiota itse**. Valitse moduuli päätöspuusta
(`engine/scroll/decision-tree.json`), kopioi sen README:n HTML-pohja ja täytä vain parametrit ja tekstit.
Jos mikään haara ei sovi, valinta on "ei animaatiota" – se on hyväksytty, laadukas lopputulos.

Jokainen moduuli: teksti DOMissa, natiivi vieritys (ei kaappausta), `prefers-reduced-motion` → staattinen
lopputila, ei JS:ää → luettava staattinen sivu. Testi: `node engine/scroll/test/modules.test.mjs <sivu>`.

## Päätöspuu (lyhyesti; kone-luettava versio: `engine/scroll/decision-tree.json`)

1. Haluaako yritys rauhallisen, asiallisen sivun, tai onko kuvia alle 2 laadukasta? → **ei scroll-kohtausta** (vain E, kun se on valmis).
2. Onko yrityksellä aito **ennen + jälkeen -kuvapari samasta kuvakulmasta** (maalaus, julkisivu, lattia, piha, siivous)? → **A paint-reveal**.
3. Onko yksi terävä, iso kuva (≥ 1600 px leveä), jossa on 2–4 näyttämisen arvoista kohtaa? → **B pinned scene / kamerakierros**.
4. Rakentava toimiala (kylpyhuone, keittiö, saneeraus) eikä aitoja vaihekuvia? → C (proseduraalinen 3D, kehityksessä), muuten ei kohtausta.
5. Muut: ei kohtausta; tavallinen sisäänajo (E, kehityksessä).

Enintään **yksi** pinned-kohtaus per sivu. Kaksi peräkkäistä sticky-osiota väsyttää ja pidentää sivua.

---

## B – Pinned scene (kamerakierros)

**Mitä toimii**
- Kamera liikkuu, *pysähtyy*, ja vasta pysähdyksessä tulee merkki + kuvateksti. Pysähdys = kaksi samanlaista keyframea. Ilman pysähdyksiä kierros tuntuu esittelyvideolta, jota ei ehdi lukea.
- Pehmennys kahdessa kerroksessa: keyframejen välillä smoothstep (ease-in-out, koska liike tapahtuu ruudulla) + vierityksen lerp (0.12/60 fps). Hiiren rulla ei nyi.
- Merkit sijoitetaan kuvakoordinaatteina (0..1) ja ne seuraavat kameraa erillisessä kerroksessa, joten teksti ei skaalaudu eikä sumene.
- Merkkiteksti kääntyy automaattisesti oikealle / vasemmalle / pisteen yläpuolelle, jotta se pysyy ruudulla 390 px leveydellä.
- Kuvateksti alhaalla tumman liukuväriverhon päällä, ei laatikossa.

**Mitä EI toimi (havaittu testeissä)**
- Zoom 2.2–2.4: 1600 px kuva pikselöityi 1440 px näytöllä. → Moottori rajaa zoomin kuvan todelliseen resoluutioon (`maxUpscale` 1.25). Älä yritä kiertää isommalla zoomilla; hanki isompi kuva tai käytä pienempää zoomia.
- Kohdistus kuvan reunaan (esim. y = 0.8): kamera puristuu reunaan ja ruutuun jää maata/taivasta. Valitse kohteet, jotka eivät ole aivan reunassa, tai hyväksy rajaus.
- Pitkä merkkiteksti mobiilissa leikkautui kummaltakin puolelta → ratkaistu "above"-sijoituksella, mutta pidä merkit lyhyinä (≤ 30 merkkiä).
- Reduced-motion-tilassa kapealla näytöllä merkkien tekstit menivät päällekkäin → staattisessa mobiilinäkymässä näytetään vain pisteet; kuvatekstit kertovat saman.
- "Havainnekuva"-merkintä vain ensimmäisessä kuvatekstissä katosi vierittäessä → oma `.k-pin__note`, näkyy koko kohtauksen ajan.

**Milloin käyttää**: kuntokartoitus, valmiin työn yksityiskohdat (liitokset, listat, pinnat), yksi iso työmaakuva, tuote jossa on 2–4 eroa.
**Milloin EI**: kuva alle ~1600 px tai pehmeä; kohtia vain 1 (käytä tavallista kuvaa); kuvassa ihmisiä kasvot näkyvissä (zoomaus tuntuu tungettelevalta); sivulla jo toinen pinned-kohtaus; asiakas haluaa rauhallisen sivun.

**Testattu** (Chromium/Playwright, oikea vieritys: hiiren rulla 1440×900, sormiveto CDP:n touch-tapahtumilla 390×844):
p seuraa vieritystä 0/0.25/0.5/0.75/1 (virhe < 0.06), ei vaakavieritystä, ei konsolivirheitä, reduced-motion staattinen ja kaikki tekstit näkyvissä, 4× CPU-hidastuksella ei yli 50 ms ruutuja. Fyysisellä puhelimella **ei testattu**.
