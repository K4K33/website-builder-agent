// Self-test for page_hierarchy.test.mjs: good.html passes, each bad page fails its own rule (negative tests).
//   node engine/scroll/test/page_hierarchy.selftest.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const T = fileURLToPath(new URL('./page_hierarchy.test.mjs', import.meta.url)), D = 'engine/scroll/test/fixtures/page_hierarchy/';
const run = f => spawnSync(process.execPath, [T, D + f, f, '--widths', '390,1440'], { encoding: 'utf8', cwd: fileURLToPath(new URL('../../../', import.meta.url)) });
let bad = 0; const say = (ok, m) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${m}`); if (!ok) bad++; };
for (const f of ['good.html', 'good-dominant.html', 'good-uniform.html', 'good-faq-end.html']) { const g = run(f); say(g.status === 0, `${f} passes${g.status ? '\n' + g.stdout.split('\n').filter(l => l.startsWith('FAIL')).join('\n') : ''}`); }
for (const [f, rule, needle] of [['bad-levels.html', 'P1 levels', 'heading levels'], ['bad-ladder.html', 'P2 ladder', 'level '], ['bad-display.html', 'P3 display', 'only the hero is display'],
  ['bad-closing.html', 'P3 closing', 'closing 1'], ['bad-big.html', 'P4 big', 'headings >='], ['bad-list.html', 'P5 lists', 'list name dominates'],
  ['bad-clip.html', 'P6 clip', 'no clipped'], ['bad-quiet.html', 'P7 quiet', 'a quiet section'],
  // misuse of the [data-dominant] exemption: unmarked big text, a marked heading, a marked long text all still count
  ['bad-quiet-mask.html', 'P7 unmarked big text', 'a quiet section'], ['bad-quiet-domhead.html', 'P7 marked heading', 'a quiet section'], ['bad-quiet-domlong.html', 'P7 marked long text', 'a quiet section'],
  // kierros 9: one size is allowed only exactly (±2 px) and with a closing >= 1.4 x; nearly equal or no distinct closing fails
  ['bad-quiet-near.html', 'P7 nearly equal 64/57', 'one size ±2 px'], ['bad-quiet-noclose.html', 'P7 one size, closing not distinct', 'so the closing'],
  // kierros 10: a FAQ/form is no closing: the front page without a closing call to action fails, a FAQ marked [data-closing] fails
  ['bad-front-noclose.html', 'front page without a closing', 'the front page ends with a closing'], ['bad-closing-faq.html', 'FAQ marked as closing', 'marks a FAQ or form']]) {
  const r = run(f), hit = r.stdout.split('\n').find(l => l.startsWith('FAIL') && l.includes(needle));
  say(r.status === 1 && !!hit, `${f} fails ${rule}${hit ? ': ' + hit.slice(6, 160) : ' (did not fail)'}`);
}
console.log(bad ? `\n${bad} FAILED` : '\nALL PASS'); process.exit(bad ? 1 : 0);
