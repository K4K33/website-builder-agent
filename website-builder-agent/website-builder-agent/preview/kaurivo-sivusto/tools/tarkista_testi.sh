#!/usr/bin/env bash
# Todistaa, että tarkista.py pysäyttää rakennuksen: rikkoo dist/-kansion kopion yksi vika kerrallaan. Ajo onnistuneen julkaise.sh:n jälkeen.
set -euo pipefail
S="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
aja() { python3 "$S/tools/tarkista.py" "$1" "${2:-$S/ohjaukset.csv}" "$S/../../docs/kaurivo" admin assets demos demo-review feedback lab owner-previews thanks 2>&1; }
koe() { # nimi, odotettu viesti, rikkova komento kopion sisällä, toinen ohjaustaulukko
  local d="$T/$((++n))" u; cp -R "$S/dist" "$d"; (cd "$d" && eval "$3")
  if u="$(aja "$d" "${4:-}")"; then echo "FAIL $1: meni läpi"; virhe=1; elif grep -qF "$2" <<<"$u"; then echo "PASS $1"; else echo "FAIL $1: väärä syy: $u"; virhe=1; fi
}
n=0; virhe=0
aja "$S/dist" && echo "PASS ehjä dist"
koe "luonnos" "teksti on kesken: Luonnos" "sed -i 's/Tietosi ja/Luonnos ja/' tietosuoja.html"
koe "omistaja" "teksti on kesken: [Omistaja" "sed -i 's/Tietosi ja/[Omistaja täydentää]/' tietosuoja.html"
koe "maininta puuttuu" "prosessi.html: maininta esimerkeistä" "sed -i 's/Esimerkkiyritykset ovat[^<]*//' prosessi.html"
koe "maininta ei viimeisenä" "palvelut.html: maininta esimerkeistä" "sed -i 's#havainnekuvia.</p>#havainnekuvia.</p><p>Muuta</p>#' palvelut.html"
koe "maininta kahdesti" "demot/siru.html: maininta esimerkeistä" "sed -i 's#<main id=\"sisalto\">#&<p>Esimerkkiyritykset ovat kuvitteellisia ja kuvat havainnekuvia.</p>#' demot/siru.html"
koe "vanha merkintä" "index.html: vanha havainnekuvamerkintä" "sed -i 's#</main>#<p>Havainnekuva, kuvitteellinen yritys</p>&#' index.html"
koe "fontti puuttuu" "fontti puuttuu: satoshi" "rm fonts/satoshi-variable.woff2"
koe "fontin tilalla virhesivu" "ei ole fonttitiedosto" "echo '<html>' > fonts/new-title-bold.woff2"
koe "linkki poikki" "yhteys.html: linkki poikki: /hinta.html" "sed -i 's#/hinnat.html#/hinta.html#' yhteys.html"
koe "ankkuri poikki" "kohtaa ei ole: /hinnat.html#ehdot" "sed -i 's/id=\"ehdot\"//' hinnat.html"
koe "kuva puuttuu" "linkki poikki" "rm img/poyta.webp"
koe "moduuli puuttuu" "linkki poikki: ./nayttamo.js" "rm nayttamo.js"
koe "iframen demo puuttuu" "linkki poikki: /demot/kuura.html" "rm demot/kuura.html"
koe "CSS:n kuva puuttuu" "site.css: linkki poikki" "rm img/rae.png"
koe "kansio puuttuu" "säilytettävä kansio puuttuu: feedback" "mv feedback pois"
koe "demo tyhjä" "säilytettävä sivu puuttuu: demos/kuusivaara-v1" "rm demos/kuusivaara-v1/index.html"
koe "vanha tiedosto muuttunut" "vanha tiedosto muuttunut: feedback/index.html" "echo >> feedback/index.html"
koe "demotoiveet Gmailiin" "vanha tiedosto muuttunut: demo-review/index.html" "sed -i 's#co/hello@kaurivo.com#co/hello.kaurivo@gmail.com#' demo-review/index.html"
koe "vanhan demon tyyli poikki" "linkki poikki: /website-builder-agent/kaurivo/demos/visan-pyorahuolto-v1/assets/style.css" "rm demos/visan-pyorahuolto-v1/assets/style.css"
koe "vanha osoite varattu" "ohjaus /services/ ei toimi" "mkdir services; cp hinnat.html services/index.html"
sed '$d' "$S/ohjaukset.csv" > "$T/vajaa.csv"
koe "asetustiedosto jäljessä" "render-harjoitus.yaml: ohjaukset eivät ole samat" true "$T/vajaa.csv"
koe "vaihdon asetustiedosto jäljessä" "render-julkaisu.yaml: ohjaukset eivät ole samat" true "$T/vajaa.csv"
sed '$a /lab/service,/hinnat.html,Redirect' "$S/ohjaukset.csv" > "$T/lisa.csv"
koe "paluutiedosto jäljessä" "render-paluu.yaml: /lab/service ei palaa" true "$T/lisa.csv"
exit $virhe
