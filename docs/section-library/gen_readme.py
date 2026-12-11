# Regeneroi README.md:n osiotaulukot sections.json-tiedostosta: python3 docs/section-library/gen_readme.py
import json, pathlib
here = pathlib.Path(__file__).parent
s = json.loads((here / 'sections.json').read_text())
readme = (here / 'README.md').read_text().split('## Sommittelusanasto')[0].split('## Osiotyypit')[0].rstrip()
out = [readme, '', '## Sommittelusanasto', '', 'Sivulla `data-composition="<id>"`. **rivi** = sallittu vain käytännön osioissa (UKK, lomake).', '', '| id | sommittelu | rivi |', '|---|---|---|']
out += [f"| {k} | {v['what']} | {'**kyllä**' if v['row'] else ''} |" for k, v in s['_compositions'].items()]
out += ['', '## Osiotyypit', '', '| koodi | nimi | periaate (mitä tekee katsojalle) | tunnelmat | sommittelut | toimineet herot | laatu |', '|---|---|---|---|---|---|---|']
for k, v in s.items():
    if k.startswith('_'): continue
    heroes = '**rajattu**: vain `data-reason`-perustelulla' if v.get('restricted') else ('kaikki (vapautettu)' if v['heroes'] == ['*'] else ', '.join(v['heroes']))
    name = v['name'] + (' *(käytännön osio)*' if v.get('practical') else '')
    out.append(f"| {k} | {name} | {v.get('principle', '')} {v['what']} | {', '.join(v.get('moods', []))} | {', '.join(v.get('compositions', []))} | {heroes} | {v.get('good', '')} |")
(here / 'README.md').write_text('\n'.join(out) + '\n')
