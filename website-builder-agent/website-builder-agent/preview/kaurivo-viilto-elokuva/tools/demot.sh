#!/bin/sh
# Kopioi esimerkkidemot sivuston sisään (arvio 2p M6: linkit eivät saa osoittaa sivuston ulkopuolelle).
# Lähde preview/kaurivo-claude pysyy muuttamattomana; demojen suhteelliset polut (../img, ../engine, ../index.html) toimivat sellaisinaan.
# Aja kansiossa kaurivo-viilto: sh tools/demot.sh
set -e; L=../kaurivo-claude
mkdir -p demot img/ai engine/experience
cp $L/demot/*.html demot/
cp $L/engine/experience/xp.css $L/engine/experience/xp.js engine/experience/
cp $L/img/favicon.svg img/
for f in $(grep -ohE '\.\./img/ai/[^"]+' $L/demot/*.html | sort -u); do cp "$L/${f#../}" img/ai/; done
# Demojen fontit: OFL-lisensoituja (lisenssit mukana), sallittu julkisessa repossa toisin kuin Fontshare-fontit.
for f in $(grep -ohE '\.\./fonts/[a-z0-9-]+\.woff2' $L/demot/*.html | sort -u); do cp "$L/${f#../}" fonts/; done
for n in barlow barlow-condensed familjen-grotesk fraunces karla public-sans; do cp $L/fonts/LICENSE-$n.txt fonts/; done
