"""Kirjoittaa palvelut.html:n: sama sisältö (pilotin palvelut.html) kolmena typografiaversiona. python3 tools/palvelut.py"""
P = [(['Yrityssivu'], 'Etusivu, palvelut ja yhteystiedot.'),
     (['Laajempi', 'sivusto'], '4\u2060–\u20608 sivua, työnäytteet ja tarjouspyyntö tai ajanvaraus.'),
     (['Vanhan sivun', 'uudistus'], 'Nimi ja värit säilyvät, muu uudistuu.'),
     (['Ylläpito'], 'Muutokset, kun palvelut, hinnat tai aukioloajat muuttuvat.')]
O = 'Mikä näistä sopii sinulle?'
# Rivin leveys / kirjainkoko New Titlessä, mitattu tools/leveydet.js:llä: jokainen rivi täyttää palstan ilman JavaScriptiä
L = dict(l.split('\t') for l in open(__file__.replace('palvelut.py', 'leveydet.tsv'), encoding='utf-8').read().splitlines())
v1 = '\n'.join(f'<li{" class=ala" if set(n[-1]) & set("ypgjq") else ""}><h3>{"".join(f"""<span style="--l:{L[r]}">{r} </span>""" for r in n)}</h3><p>{t}</p></li>' for n, t in P)
v2 = ' '.join(f'<li><h3>{" ".join(n)}</h3> <p>{t}</p></li>' for n, t in P)
v3 = '\n'.join(f'<li><h3>{"".join(f"<span>{r} </span>" for r in n)}</h3><p>{t}</p></li>' for n, t in P)
html = f'''<!DOCTYPE html>
<html lang="fi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Kaurivo – palvelulista, kolme versiota</title>
<meta name="claude:search" content="Kaurivon palvelulistan kolme typografiaversiota allekkain: täysleveä juliste, yhtenäinen tekstikappale ja porrastettu leveä kirjain. Sama sisältö, eri ladonta.">
<meta name="robots" content="noindex">
<link rel="stylesheet" href="tyyli.css">
<link rel="stylesheet" href="palvelut.css">
</head>
<body class="lista">
<main>
<section class="v1" id="v1" aria-labelledby="o1"><small>Versio 1</small><h2 id="o1">{O}</h2><ul>
{v1}
</ul></section>
<section class="v2" id="v2" aria-labelledby="o2"><small>Versio 2</small><h2 id="o2">{O}</h2><ul>
{v2}
</ul></section>
<section class="v3" id="v3" aria-labelledby="o3"><small>Versio 3</small><h2 id="o3">{O}</h2><ul>
{v3}
</ul></section>
</main>
<p class="takaisin"><a href="index.html">Takaisin heroon</a></p>
</body>
</html>
'''
open(__file__.replace('tools/palvelut.py', 'palvelut.html'), 'w', encoding='utf-8').write(html)
