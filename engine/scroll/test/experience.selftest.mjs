// Self-test for experience.test.mjs: the test project page passes, each broken page fails its own gate.
//   node engine/scroll/test/experience.selftest.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const T = fileURLToPath(new URL('./experience.test.mjs', import.meta.url)), F = 'engine/scroll/test/fixtures/xp/good.html';
const run = (...a) => spawnSync(process.execPath, [T, F, ...a], { encoding: 'utf8', cwd: fileURLToPath(new URL('../../../', import.meta.url)) });
let bad = 0; const say = (ok, m) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${m}`); if (!ok) bad++; };
const good = run('good.html', '--widths', '390,1440');
say(good.status === 0, `good.html (test project) passes a-g at 390 and 1440${good.status ? '\n' + good.stdout.split('\n').filter(l => l.startsWith('FAIL')).join('\n') : ''}`);
for (const g of 'abcdefg') {
  const r = run(`bad-${g}.html`, '--widths', '1440', '--only', g);
  const hit = r.stdout.split('\n').filter(l => l.startsWith('FAIL') && l.includes(` ${g}: `));
  say(r.status === 1 && hit.length > 0, `bad-${g}.html fails gate ${g}${hit.length ? ': ' + hit[0].slice(6, 150) : ' (did not fail)'}`);
}
console.log(bad ? `\n${bad} FAILED` : '\nALL PASS'); process.exit(bad ? 1 : 0);
