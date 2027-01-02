# Fontit (ITF Free Font License, Fontshare)

Tiedostoja ei commitoida. Tarkistettu uudelleen 19.12.2026 (ITF FFL 2.0, 17.8.2026, kopio LICENSE-ITF-FFL.txt):
- Sallittu: itse hostaus omalla palvelimella omalle sivustolle (@font-face), kohta 01.
- Sallittu: tallennus ja jakaminen organisaation sisällä, kohta 01.
- Kielletty: jakelu repositorion tai julkisesti saatavilla olevan palvelimen kautta, kohta 02. Tämä repo on julkinen.
- Kielletty: osajoukotus ja muotomuunnos ilman lupaa, kohdat 02 ja 05.

**Omistajan päätös 19.12.2026: vaihtoehto 1.** Julkaisuvaiheessa fontit ladataan suoraan Fontsharesta tuotantopalvelimelle. Repoon niitä ei commitoida; tämän kansion paikallinen kopio on vain esikatselua varten (`.gitignore`: `*.woff2`).

Vaihtoehdot olivat: (1) pidä fontit poissa reposta ja lataa ne julkaisuvaiheessa suoraan Fontsharesta tuotantopalvelimelle; (2) siirrä fontit yksityiseen repoon tai muuhun sisäiseen tallennukseen; (3) pyydä ITF:ltä kirjallinen lupa julkiseen repoon.

Hae tiedostot paikallisesti tähän kansioon:

```
tanker-regular https://cdn.fontshare.com/wf/ATKS7EHYU4PKFTXRA4UFAHPY7XS75QMY/OYTCFLQCR7FVKK7FIO7TCJPY4YG22I3S/GKSURDSYOFIC3Y6F5SMWSENDSAB2YMKC
melodrama-bold https://cdn.fontshare.com/wf/FMIFUSZQKVN6G2NCRCXK5TPTKXYXKKL4/O66D3TBMFNXSQZEQQPR3PJJVE3NRVCMA/DNLDXNUKJAOEZM6YJM654QGAZ3EXZIXD
melodrama-variable https://cdn.fontshare.com/wf/LC7IMMWVM27SA7ALSOK4NI36ZAQ55VBY/FNO72OGA42HOJR66E5WCXLYW2ONKD6RY/YDIY5IEHM22WUOHX7EQUCQJQULHZUNOV
new-title-bold https://cdn.fontshare.com/wf/RUPLN7ETJ6MND2KR3BO5MQQ5XG47FRAO/ZV6CZUVQRWZR5TH7RGIADBYXIAGPJEKL/NCFOWRF5DO2XK4WGL3JGFVC4VVD2GXLY
new-title-variable https://cdn.fontshare.com/wf/I4HE5VRMUUQT2NN3CP4EAQPABPLFBSL2/T7PW55Z4NGUO5UFYA3ICXUCXJNCKJ3CH/JSD4VOU4UFQMJWNYYTPSIJNGJF72ETZY
array-wide https://cdn.fontshare.com/wf/V53YESOWYHBUNRPDB3QFLMVKNMB6BRHT/BZTHQEU54BMF7N2Z6P3HZPM5DJ3WYKKB/HU6RK3235LIDCC3OMCBSE6JYJ4OS5FSR
array-semibold-wide https://cdn.fontshare.com/wf/DSANEM3KIIR7IXN4VX6EKUD4F7XOGKK2/QOLMLC5QOSGYNFXUP4ZW37PMF3TWYKN7/UVB4QMHQ4S3AW3BLSY5UCVAUUR3X3HNX
array-bold-wide https://cdn.fontshare.com/wf/ELTV7SLXR6JBBDHIXTPIUNKRTJWXENBC/IITZGLZLU6SE47TIUWFMT7V5CNTXNRU3/QDDNC5ZGCUFBHQWMPEDCBDMNMQSIVJAQ
nippo-bold https://cdn.fontshare.com/wf/AFAHDMOVBCROSSGE5GOSMLJMR75FYHZP/MX7VPGBDFGT7ERCST2IAA4LH5KO7BZNK/B3C3BZREKEN22Q6DYVZUXV3W4RJM63VW
satoshi-variable https://cdn.fontshare.com/wf/NWBQYJIM7GCZ5XWD7D26ARB3VDY55ZRT/K63EV2KZIGKLE7RANQ2U42S6SVHU5RJ7/X6XYTKIVDUW7GZTZPZNN4EUM5KH54KHF
panchang-600.woff2 https://cdn.fontshare.com/wf/VFK4WJ2ASLGVJIGPTOYHEAIT3DW643RW/6EOQ664MDO34ATBE2MF2I4O67G7EU7JM/5CZKGRVOJ2H4RNXBVGN3P4FD5ZWCYM54.woff2
panchang-700.woff2 https://cdn.fontshare.com/wf/47WQXPVBB5FZSBSKG7EM3GTGOVFM5BBT/ODED7M7ROA7KYKTD3MYSN4KKO6JVXBQE/EE3DYKUPHF3W5SWXFO53CRP5KMNTTNTH.woff2
```

Jokaiseen URL:iin lisätään tarvittaessa pääte .woff2. Lisenssi: LICENSE-ITF-FFL.txt.

`hinta-bold.woff`: Familjen Grotesk Bold (OFL), vain hintojen 18 merkkiä, perheen nimi "Kaurivo Hinta". Tehty: `tools/hintafontti.js` ja `tools/hintafontti.py`.
