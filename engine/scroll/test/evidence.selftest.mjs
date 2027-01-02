// Self-test for demo_shots.test.mjs (E1 empty, E2 source, E3 whole lines) proof.test.mjs (P1-P3) the load.test.mjs measure.json snapshot and demo_variety.test.mjs (V1-V4) (stale snapshot fails): good fixtures pass, each bad fixture
// fails its own rule (negative tests).   node engine/scroll/test/evidence.selftest.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), T = f => fileURLToPath(new URL(f, import.meta.url));
const run = (test, dir, page) => spawnSync(process.execPath, [T(test), `engine/scroll/test/fixtures/${dir}/site/index.html`, page], { encoding: 'utf8', cwd: ROOT });
let bad = 0; const say = (ok, m) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${m}`); if (!ok) bad++; };
const fails = r => r.stdout.split('\n').filter(l => l.startsWith('FAIL'));
for (const [test, dir, page] of [['./demo_shots.test.mjs', 'demo_shots', 'hyva.html'], ['./proof.test.mjs', 'proof', 'good.html'], ['./proof.test.mjs', 'proof', 'index.html'], ['./demo_variety.test.mjs', 'demo_variety/good', 'index.html']]) {
  const g = run(test, dir, page); say(g.status === 0, `${dir} ${page} passes${g.status ? '\n' + fails(g).join('\n') + g.stderr.slice(-400) : ''}`); }
for (const [test, dir, page, rule, needle] of [
  ['./demo_shots.test.mjs', 'demo_shots', 'slogan.html', 'E2 stock slogan ("Ruoka vuodenajan mukaan.")', 'stock slogan'],
  ['./demo_shots.test.mjs', 'demo_shots', 'lahteeton.html', 'E2 sentence without a source', 'no source'],
  ['./demo_shots.test.mjs', 'demo_shots', 'vaaralahde.html', 'E2 source that is no research row', 'is no row of research.md'],
  ['./demo_shots.test.mjs', 'demo_shots', 'tyhja.html', 'E1 half-empty picture', 'E1'],
  ['./demo_shots.test.mjs', 'demo_shots', 'leikattu.html', 'E3 crop edge through a text line', 'E3'],
  ['./proof.test.mjs', 'proof', 'bad-number.html', 'P1 number differs from build data', 'P1'],
  ['./proof.test.mjs', 'proof', 'bad-loose.html', 'P1 proof number without data-measure', 'number without data-measure'],
  ['./proof.test.mjs', 'proof', 'bad-claim.html', 'P2 unsourced satisfaction claim', 'P2'],
  ['./proof.test.mjs', 'proof', 'bad-quote.html', 'P3 testimonial without a source', 'P3'],
  ['./proof.test.mjs', 'proof', 'bad-logos.html', 'P3 client logo wall', 'P3'],
  ['./proof.test.mjs', 'proof', 'bad-stars.html', 'P3 star rating', 'P3'],
  ['./demo_variety.test.mjs', 'demo_variety/bg', 'index.html', 'V1 near-identical backgrounds', 'V1'],
  ['./demo_variety.test.mjs', 'demo_variety/font', 'index.html', 'V2 same heading font', 'V2'],
  ['./demo_variety.test.mjs', 'demo_variety/hero', 'index.html', 'V3 same hero', 'V3: different hero'],
  ['./demo_variety.test.mjs', 'demo_variety/noix', 'index.html', 'V4 demo without an interaction', 'V4'],
  ['./demo_variety.test.mjs', 'demo_variety/twoix', 'index.html', 'V4 demo with two interactions', 'V4'],
  ['./load.test.mjs', 'measure', 'index.html', 'measure.json snapshot no longer true (413 kB recorded, page ~1 kB)', 'snapshot still holds']]) {
  const r = run(test, dir, page), hit = fails(r).find(l => l.includes(needle));
  say(r.status === 1 && !!hit, `${dir} ${page} fails ${rule}${hit ? ': ' + hit.slice(6, 150) : ' (did not fail)'}`);
}
console.log(bad ? `\n${bad} FAILED` : '\nALL PASS'); process.exit(bad ? 1 : 0);
