// Self-test for the kierros 13 gates (owner 17.12.2026): good fixtures pass, each bad fixture fails its own rule (negative tests).
//   node engine/scroll/test/k13.selftest.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), T = f => fileURLToPath(new URL(f, import.meta.url));
const F = 'engine/scroll/test/fixtures/';
const gate = (file, fix, extra = []) => spawnSync(process.execPath, [T('./' + file), F + fix, fix.endsWith('/index.html') ? 'index.html' : fix.split('/').pop(), ...extra], { encoding: 'utf8', cwd: ROOT });
let bad = 0; const say = (ok, m) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${m}`); if (!ok) bad++; };
const fails = r => r.stdout.split('\n').filter(l => l.startsWith('FAIL'));
const cases = [
  // [gate file, fixture, extra args, expected needle (null = must pass), what]
  ['nav_menu.test.mjs', 'nav/good-hamburger.html', ['--style', 'hamburger'], null, 'hamburger: name, 44 px, icon contrast, full-screen menu, trap, Esc'],
  ['nav_menu.test.mjs', 'nav/good-inline.html', ['--style', 'inline'], null, 'inline: names, 44 px, contrast, Tab'],
  ['nav_menu.test.mjs', 'nav/bad-noname.html', ['--style', 'hamburger'], 'N1 name', 'button without a name'],
  ['nav_menu.test.mjs', 'nav/bad-small.html', ['--style', 'hamburger'], 'N2 size', 'button 32x32'],
  ['nav_menu.test.mjs', 'nav/bad-lowicon.html', ['--style', 'hamburger'], 'N3 contrast', 'dark icon on a dark bar'],
  ['nav_menu.test.mjs', 'nav/bad-notrap.html', ['--style', 'hamburger'], 'N5 trap', 'focus leaves the open menu'],
  ['nav_menu.test.mjs', 'nav/bad-noesc.html', ['--style', 'hamburger'], 'N6 Esc', 'Escape does not close'],
  ['nav_menu.test.mjs', 'nav/bad-inline-contrast.html', ['--style', 'inline'], 'N3 contrast', 'pale inline links'],
  ['nav_menu.test.mjs', 'nav/bad-inline-small.html', ['--style', 'inline'], 'N2 size', 'inline links 24 px tall'],
  ['decor_shadow.test.mjs', 'shadow/good.html', [], null, 'focus glow, inset accent bar and 1 px ring are allowed'],
  ['decor_shadow.test.mjs', 'shadow/bad-img.html', [], 'F1 rendered', 'soft shadow under an image'],
  ['decor_shadow.test.mjs', 'shadow/bad-hover.html', [], 'F2 states', 'glow on hover'],
  ['decor_shadow.test.mjs', 'shadow/bad-glow.html', [], 'F1 rendered', 'text glow'],
  ['decor_shadow.test.mjs', 'shadow/bad-radial.html', [], 'F1 rendered', 'blurred radial gradient behind the page'],
  ['signature.test.mjs', 'signature/scrub-good/index.html', [], null, 'scroll-bound K: frames, landing, no capture, restore, static fallback'],
  ['signature.test.mjs', 'signature/scrub-capture/index.html', [], 'S3 no capture', 'wheel captured with preventDefault'],
  ['signature.test.mjs', 'signature/scrub-miss/index.html', [], 'lands on the bar logo', 'bar logo box with another aspect: the mark misses it'],
  ['signature.test.mjs', 'signature/scrub-time/index.html', [], 'S4 restore', 'time-based motion instead of scroll state'],
  ['text_stage.test.mjs', 'stage/good.html', [], null, 'one lead sentence, one short support, 3-item list, FAQ exempt, room per view'],
  ['text_stage.test.mjs', 'stage/bad-lead.html', [], 'T1 lead', 'lead of two sentences'],
  ['text_stage.test.mjs', 'stage/bad-support.html', [], 'T2 support', 'two support texts'],
  ['text_stage.test.mjs', 'stage/bad-long.html', [], 'T2 support', 'support of 17 words'],
  ['text_stage.test.mjs', 'stage/bad-list.html', [], 'T3 lists', 'five-item list'],
  ['text_stage.test.mjs', 'stage/bad-order.html', [], 'T5 order', 'support revealed before its lead'],
  ['text_stage.test.mjs', 'stage/bad-view.html', [], 'T4 viewport', 'sections packed tight: too many words and blocks in view'],
];
for (const [file, fix, extra, needle, what] of cases) {
  const r = gate(file, fix, extra), f = fails(r);
  if (!needle) say(r.status === 0, `${file} ${fix} passes (${what})${r.status ? '\n' + f.join('\n') + (r.stderr || '').slice(-600) : ''}`);
  else { const hit = f.find(l => l.includes(needle)); say(r.status === 1 && !!hit, `${file} ${fix} fails ${needle} (${what})${hit ? ': ' + hit.slice(6, 140) : ' (did not fail)' + (r.stderr || '').slice(-400)}`); }
}
console.log(bad ? `\n${bad} FAILED` : '\nALL PASS'); process.exit(bad ? 1 : 0);
