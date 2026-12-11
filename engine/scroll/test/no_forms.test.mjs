// No form fields in pictures (owner 10.12.2026): a page must not show a picture or a demo frame with form fields
// (input/select-like boxes), and never the Kuura booking form. Static check, no browser.
//   node engine/scroll/test/no_forms.test.mjs <site>/index.html page.html [page.html ...]
// - every screenshot the page uses (a path with /shots/) must declare "form": true|false in the meta.json next to it;
//   undeclared = FAIL, so a new screenshot has to be looked at and classified before it can be used
// - "form": true, or a file name with "kuura-varaus" = FAIL
// - an element with data-demo-frame must not contain <input>, <select> or <textarea>
// Demo sites in subfolders (demot/) are not pages of the site and are not checked.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';

const [home, ...pages] = process.argv.slice(2);
if (!home || !pages.length) { console.error('usage: node no_forms.test.mjs <site/index.html> <page.html> [...]'); process.exit(2); }
const site = dirname(home);
let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };
const metas = {};
const metaOf = dir => (metas[dir] ??= existsSync(join(dir, 'meta.json')) ? JSON.parse(readFileSync(join(dir, 'meta.json'), 'utf8')) : {});

// the element that carries data-demo-frame, from its start tag to its matching end tag
const frames = html => {
  const out = [];
  for (const m of html.matchAll(/data-demo-frame/g)) {
    const start = html.lastIndexOf('<', m.index), tag = html.slice(start + 1).match(/^\w+/)[0];
    const re = new RegExp(`<${tag}\\b|</${tag}>`, 'g'); re.lastIndex = start; let depth = 0, end = html.length;
    for (let t; (t = re.exec(html));) { depth += t[0][1] === '/' ? -1 : 1; if (!depth) { end = re.lastIndex; break; } }
    out.push(html.slice(start, end));
  }
  return out;
};

for (const p of pages) {
  const html = readFileSync(join(site, p), 'utf8');
  const srcs = [...html.matchAll(/\b(?:src|srcset)="([^"]+)"/g)].flatMap(m => m[1].split(',').map(s => s.trim().split(/\s+/)[0]));
  const named = [...new Set(srcs.filter(s => /kuura-varaus/i.test(s)).map(s => basename(s)))];
  check(!named.length, `${p} no Kuura booking form picture${named.length ? ' - ' + named.join(', ') : ''}`);
  const formShots = [], undeclared = [];
  for (const s of new Set(srcs.filter(s => /(^|\/)shots\//.test(s)))) {
    const f = join(site, s), key = basename(s).replace(/\.\w+$/, ''), e = metaOf(dirname(f))[key];
    if (e?.form === true) formShots.push(key); else if (typeof e?.form !== 'boolean') undeclared.push(key);
  }
  check(!formShots.length, `${p} no screenshot with form fields (meta.json "form": true)${formShots.length ? ' - ' + formShots.join(', ') : ''}`);
  check(!undeclared.length, `${p} every screenshot declares "form": true|false in its meta.json${undeclared.length ? ' - ' + undeclared.join(', ') : ''}`);
  const live = frames(html).filter(f => /<(input|select|textarea)\b/i.test(f)).map(f => (f.match(/data-depicts="([^"]{0,50})/) || [, f.slice(0, 50)])[1]);
  check(!live.length, `${p} no form fields inside a demo frame${live.length ? ' - ' + live.join(' | ') : ''}`);
}
console.log(failures ? `\n${failures} FAILED` : '\nALL PASS');
process.exit(failures ? 1 : 0);
