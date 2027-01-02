// Self-test for details.test.mjs (D1 top line, D2 FAQ lines, D4 card fx) and signature.test.mjs (S1-S5): good fixtures pass,
// each bad fixture fails its own rule (negative tests).   node engine/scroll/test/details.selftest.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), T = f => fileURLToPath(new URL(f, import.meta.url));
const D = 'engine/scroll/test/fixtures/details/', G = 'engine/scroll/test/fixtures/signature/';
const det = f => spawnSync(process.execPath, [T('./details.test.mjs'), D + f, f, '--widths', '390,1440'], { encoding: 'utf8', cwd: ROOT });
const sig = (dir, pages) => spawnSync(process.execPath, [T('./signature.test.mjs'), G + dir + '/index.html', ...pages], { encoding: 'utf8', cwd: ROOT });
let bad = 0; const say = (ok, m) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${m}`); if (!ok) bad++; };
const fails = r => r.stdout.split('\n').filter(l => l.startsWith('FAIL'));
let g = det('good.html'); say(g.status === 0, `details good.html passes (aligned row, marked [data-stagger] row, even FAQ lines, zoom card, still picture link)${g.status ? '\n' + fails(g).join('\n') : ''}`);
for (const [f, rule, needle] of [['bad-stagger.html', 'D1 unmarked stagger', 'D1 top line'], ['bad-faq.html', 'D2 last FAQ row without its line', 'D2 FAQ lines'],
  ['bad-fx-two.html', 'D4 second interaction (caption reveal + fade)', 'exactly one element changes'], ['bad-fx-two.html', 'D4 content revealed on hover', 'content unchanged'],
  ['bad-fx-shift.html', 'D4 layout shift on hover', 'no layout shift'], ['bad-link-hover.html', 'D4 undeclared hover on a picture link', 'no undeclared hover interaction'],
  ['bad-fx-reduce.html', 'D4 transition with reduced motion', 'no transition with reduced motion']]) {
  const r = det(f), hit = fails(r).find(l => l.includes(needle));
  say(r.status === 1 && !!hit, `details ${f} fails ${rule}${hit ? ': ' + hit.slice(6, 150) : ' (did not fail)'}`);
}
g = sig('good', ['index.html']); say(g.status === 0, `signature good passes (one signature, plays once, restored scroll, reduced motion)${g.status ? '\n' + fails(g).join('\n') : ''}`);
for (const [dir, pages, rule, needle] of [['zero', ['index.html'], 'S1 no signature', 'S1'], ['two', ['index.html', 'b.html'], 'S1 two signatures', 'S1'],
  ['scrollskip', ['index.html'], 'S4 skipped by the restored scroll on reload', 'S4']]) {
  const r = sig(dir, pages), hit = fails(r).find(l => l.includes(needle));
  say(r.status === 1 && !!hit, `signature ${dir} fails ${rule}${hit ? ': ' + hit.slice(6, 150) : ' (did not fail)'}`);
}
console.log(bad ? `\n${bad} FAILED` : '\nALL PASS'); process.exit(bad ? 1 : 0);
