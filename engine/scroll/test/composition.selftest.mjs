// Self-test for composition.test.mjs: the good page passes, the bad page fails every rule (A1, A2a-c, A3).
//   node engine/scroll/test/composition.selftest.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const T = fileURLToPath(new URL('./composition.test.mjs', import.meta.url)), D = 'engine/scroll/test/fixtures/composition/';
const run = f => spawnSync(process.execPath, [T, D + f, f, '--widths', '1440'], { encoding: 'utf8', cwd: fileURLToPath(new URL('../../../', import.meta.url)) });
let bad = 0; const say = (ok, m) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${m}`); if (!ok) bad++; };
const g = run('good.html');
say(g.status === 0, `good.html passes${g.status ? '\n' + g.stdout.split('\n').filter(l => l.startsWith('FAIL')).join('\n') : ''}`);
const b = run('bad.html'), fails = b.stdout.split('\n').filter(l => l.startsWith('FAIL'));
for (const [rule, needle] of [['A2b heading', 'is the section heading'], ['A2b ratio', 'one dominant heading'], ['A2c mass', 'text mass'],
  ['A1 calm', 'call to action has room'], ['A1 gap', 'space above'], ['A3 repeat', 'demo "acme"'], ['A3 mood', 'has data-mood']])
  say(fails.some(l => l.includes(needle)), `bad.html fails ${rule}${fails.find(l => l.includes(needle)) ? ': ' + fails.find(l => l.includes(needle)).slice(6, 140) : ' (did not fail)'}`);
// A2a (kierros 9): content place, not heading place: all headings left is fine; content on one side in 3 sections in a row fails
{ const gs = run('good-side.html'), bs = run('bad-side.html'), hit = bs.stdout.split('\n').find(l => l.startsWith('FAIL') && l.includes('in a row'));
  say(gs.status === 0, `good-side.html (headings left, content left/right/wide) passes${gs.status ? '\n' + gs.stdout.split('\n').filter(l => l.startsWith('FAIL')).join('\n') : ''}`);
  say(!!hit, `bad-side.html (content left in 3 sections in a row) fails A2a${hit ? ': ' + hit.slice(6, 160) : ' (did not fail)'}`); }
// A3: a before/after pair counts once; a [data-compare] with three pictures is no pair and counts three times
{ const gc = run('good-compare.html'), bc = run('bad-compare.html'), hit = bc.stdout.split('\n').find(l => l.startsWith('FAIL') && l.includes('demo "acme"'));
  say(gc.status === 0, `good-compare.html (name + pair + one picture = 3) passes${gc.status ? '\n' + gc.stdout.split('\n').filter(l => l.startsWith('FAIL')).join('\n') : ''}`);
  say(!!hit, `bad-compare.html (name + three pictures in one [data-compare] = 4) fails A3${hit ? ': ' + hit.slice(6, 140) : ' (did not fail)'}`); }
console.log(bad ? `\n${bad} FAILED` : '\nALL PASS'); process.exit(bad ? 1 : 0);
