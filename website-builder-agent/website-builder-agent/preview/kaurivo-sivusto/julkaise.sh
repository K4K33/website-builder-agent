#!/usr/bin/env bash
# Kokoaa julkaistavan sivuston kansioon dist/. Ei julkaise mitään. Ajo: RENDER=true KAURIVO_OSOITE=... bash julkaise.sh
# Kaikki tehdään väliaikaisessa kopiossa, joten postiosoite ei päädy commitoitaviin sivuihin. Virheessä dist/ jää puuttumaan.
set -euo pipefail
S="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VANHA="$S/../../docs/kaurivo"
SAILYVAT="admin assets demos demo-review feedback lab owner-previews thanks"
seis() { echo "JULKAISU PYSÄYTETTY: $*" >&2; exit 1; }

T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
rm -rf "$S/dist"; mkdir "$T/dist"; cd "$T/dist"

# Uusi sivusto: gen.py kirjoittaa sivut, sitemapin, robotsin ja 404:n
cp -R "$S"/{img,vendor,engine,demot,parts,gen.py,site.css,sivut.css,site.js,painallus.js,paluu.js,alku.js,prosessi.js,kohtaus.js,nayttamo.js,loppu.js,loppu.css,pyyhkaisy.js} .
python3 gen.py
rm -rf parts gen.py

# Fontit: repossa olevat avoimet fontit ja lisenssit, kaksi ITF-fonttia suoraan Fontsharesta (fonts/README.md)
mkdir fonts; cp "$S"/fonts/{LICENSE-*.txt,*-latin-*.woff2,hinta-bold.woff} fonts/
for f in new-title-bold satoshi-variable; do
  url="$(awk -v f="$f" '$1 == f { print $2 }' "$S/fonts/README.md")"
  curl --fail --silent --show-error --location --retry 3 --max-time 60 -o "fonts/$f.woff2" "$url.woff2" || seis "fontin $f haku epäonnistui"
done

# Vanhan sivuston säilyvät osoitteet sellaisinaan
for k in $SAILYVAT; do
  [ -d "$VANHA/$k" ] || seis "säilytettävä kansio puuttuu: docs/kaurivo/$k"
  [ ! -e "$k" ] || seis "uudella sivustolla on jo kansio $k"
  cp -R "$VANHA/$k" .
done
# Ainoa muutos vanhoihin tiedostoihin: demotoiveet yrityksen omaan sähköpostiin (omistaja 25.12.2026). tarkista.py vaatii muun olevan samaa.
sed -i 's#formsubmit.co/hello.kaurivo@gmail.com#formsubmit.co/hello@kaurivo.com#' demo-review/index.html

python3 "$S/tools/tarkista.py" "$T/dist" "$S/ohjaukset.csv" "$VANHA" $SAILYVAT
mv "$T/dist" "$S/dist"
echo "Valmis: $S/dist ($(find "$S/dist" -type f | wc -l) tiedostoa)"
