// Self-test for layout_rules.test.mjs (A1-A5), design_notes.test.mjs and page_rules' text-on-picture panel rule: good fixtures pass, each broken one fails its own check.
//   node engine/scroll/test/rules.selftest.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), L = 'engine/scroll/test/fixtures/layout/', N = 'engine/scroll/test/fixtures/notes/';
const node = (t, a) => spawnSync(process.execPath, [fileURLToPath(new URL(t, import.meta.url)), ...a], { encoding: 'utf8', cwd: ROOT });
let bad = 0; const say = (ok, m) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${m}`); if (!ok) bad++; };
const fails = r => r.stdout.split('\n').filter(l => l.startsWith('FAIL'));
// page_rules: own hero per view (owner 11.12.: same type allowed with another composition)
{ const H = 'engine/scroll/test/fixtures/heroes/', hl = r => r.stdout.split('\n').find(l => l.includes('its own hero')) || '';
  const ok = node('./page_rules.test.mjs', [H + 'a.html', 'a.html', 'b.html']), dup = node('./page_rules.test.mjs', [H + 'a.html', 'a.html', 'c.html']);
  say(hl(ok).startsWith('PASS'), `heroes a+b (H20 hajautettu, H20 lomake) pass the own-hero rule${hl(ok) ? '' : ' (no line)'}`);
  say(hl(dup).startsWith('FAIL'), `heroes a+c (H20 hajautettu twice) fail the own-hero rule${hl(dup) ? '' : ' (no line)'}`); }
const g = node('./layout_rules.test.mjs', [L + 'good.html', 'good.html']);
say(g.status === 0, `layout good.html passes A1-A4 at 390 and 1440${g.status ? '\n' + fails(g).join('\n') : ''}`);
for (const a of ['A1', 'A2', 'A3', 'A4']) { const r = node('./layout_rules.test.mjs', [L + 'good.html', `bad-${a}.html`, '--only', a]); const hit = fails(r).filter(l => l.includes(` ${a}:`)); say(r.status === 1 && hit.length > 0, `bad-${a}.html fails ${a}${hit[0] ? ': ' + hit[0].slice(6, 160) : ' (did not fail)'}`); }
for (const [f, a] of [['A2-one', 'A2'], ['A2-picture', 'A2'], ['A2b', 'A2b'], ['A2c', 'A2c']]) { const r = node('./layout_rules.test.mjs', [L + 'good.html', `bad-${f}.html`, '--only', 'A2']); const own = fails(r), hit = own.filter(l => l.includes(` ${a}:`)); say(hit.length > 0 && hit.length === own.length, `bad-${f}.html fails only ${a}${hit[0] ? ': ' + hit[0].slice(6, 160) : ' (did not fail)'}`); }
const a5 = node('./layout_rules.test.mjs', [L + 'good.html', 'bad-A5-1.html', 'bad-A5-2.html', 'bad-A5-3.html', '--only', 'A5', '--widths', '1440']);
say(a5.status === 1 && fails(a5).some(l => l.includes('A5:')), 'bad-A5 (same demo on 3 pages) fails A5');
const ok = node('./design_notes.test.mjs', [N + 'good/site/index.html', 'index.html']);
say(ok.status === 0, `notes good passes${ok.status ? '\n' + fails(ok).join('\n') : ''}`);
const nb = fails(node('./design_notes.test.mjs', [N + 'bad/site/index.html', 'index.html']));
for (const [k, m] of [['3 library inspirations', 'under 3 inspirations'], ['another industry', 'no other industry'], ['choice', 'choice not the page code'], ['why the choice', 'no reason'], ['adaptation covers', 'adaptation incomplete'], ['row composition', 'row outside UKK/form'], ['has a design-notes block', 'section without notes']])
  say(nb.some(l => l.includes(k)), `notes bad fails: ${m}`);
const cp = fails(node('./design_notes.test.mjs', [N + 'copy/site/index.html', 'index.html']));
say(cp.some(l => l.includes('Perustelu samalle')), 'notes copy (same sequence as another build, no reason) fails');
// page_rules: an opaque panel excuses text on a picture only if it covers the text and is stacked above the picture
const pr = node('./page_rules.test.mjs', ['engine/scroll/test/fixtures/panel-bad.html', 'a']), ov = fails(pr).find(l => l.includes('declared text-free')) || '';
say(ov.includes('Alla jäävä') && ov.includes('Pieni tausta') && !ov.includes('Paneeli peittää'), `panel-bad: panel under the picture and too-small panel fail, covering panel passes${ov ? ': ' + ov.slice(6, 220) : ' (did not fail)'}`);
// page_rules: the empty-area rule on an 8 px grid (owner 14.12.) still fails genuinely empty sections, exactly as the old 24 px grid did
for (const g of ['8', '24']) { const r = node('./page_rules.test.mjs', ['engine/scroll/test/fixtures/empty-grid.html', 'a', '--empty-grid', g]), l = fails(r).filter(x => x.includes('% empty'));
  say(l.length > 0 && l.every(x => x.includes('tyhja70') && x.includes('tyhja65') && x.includes('tekstityhja') && !x.includes('tiivis55')), `empty-grid ${g} px: 70 %, 65 % and one-line sections fail, 55 % passes${l[0] ? ': ' + l[0].slice(6, 200) : ' (no line)'}`); }
// page_rules: AI pictures need a visible mention (owner 27.12.: one as the last text of the page); alt or hidden text and a mention in the middle fail
{ const A = 'engine/scroll/test/fixtures/ai/', p = ['ok.html', 'bad-hidden.html', 'bad-middle.html'], l = node('./page_rules.test.mjs', [A + p[0], ...p]).stdout.split('\n').filter(x => x.includes('AI pictures'));
  for (const f of p) { const own = l.filter(x => x.includes(` ${f}@`)), want = f === 'ok.html' ? 'PASS' : 'FAIL'; say(own.length > 0 && own.every(x => x.startsWith(want)), `ai/${f}: the picture rule gives ${want}${own.length ? '' : ' (no line)'}`); } }
// no_forms: pictures with form fields, undeclared screenshots, the Kuura booking form and fields inside a demo frame fail
const F = 'engine/scroll/test/fixtures/forms/', fg = node('./no_forms.test.mjs', [F + 'index.html', 'index.html']);
say(fg.status === 0, `forms good passes (live form outside frames, declared screenshot)${fg.status ? '\n' + fails(fg).join('\n') : ''}`);
const fb = fails(node('./no_forms.test.mjs', [F + 'index.html', 'bad.html'])).join('\n');
for (const [k, m] of [['Kuura booking', 'kuura-varaus'], ['"form": true)', 'form:true screenshot'], ['declares "form"', 'undeclared screenshot'], ['inside a demo frame', 'input in a frame']])
  say(fb.includes(k), `forms bad fails: ${m}`);
console.log(bad ? `\n${bad} FAILED` : '\nALL PASS'); process.exit(bad ? 1 : 0);
