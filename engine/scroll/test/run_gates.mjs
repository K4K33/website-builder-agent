// Build pipeline gates (owner 8.12.2026): page_rules, hero_dna and experience on every page of a site, result bound to the site's hash.
//   node engine/scroll/test/run_gates.mjs build/<slug>/site        runs all gates, writes build/<slug>/gates.json, exit 1 on any FAIL
//   node engine/scroll/test/run_gates.mjs --stop-hook              Claude Code Stop hook: blocks the end of a turn while a changed site has no passing run
// Pages: every *.html directly in the site folder (demos in subfolders are judged by portfolio.test). index.html is the home page.
// experience.test: all gates (a-l) on pages that load module H (engine/experience/xp.js); k and l (every motion declared,
// one e-mail address shown once) on every page. layout_rules (A1-A5: rows, colour switches, contrast, small text, repeated
// demos) on every page; composition: text place, one dominant heading, text mass, calm CTA, section gaps, demo repetition, mood pictures (kierros 4); typography_hierarchy: heading/body ratio, ≤3 text levels, one-sentence intro, character budgets, proximity (kierros 6); page_hierarchy: one display text, heading ladder, list names, clipped text, a quiet section (kierros 8); load: first-load weight and reveals only after their images load (owner 11.12.); no_forms: no picture or demo frame with form fields (owner 10.12.); design_notes: build/<slug>/design-notes.md records 3 inspirations, choice and adaptation per section; details: side-by-side top line, FAQ lines, one card interaction; signature: exactly one signature moment (kierros 11).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), HERE = fileURLToPath(new URL('./', import.meta.url));
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const siteSha = site => { const h = createHash('sha256'); for (const f of walk(site).sort()) { h.update(relative(site, f)); h.update(readFileSync(f)); } return h.digest('hex'); };
const stampOf = site => join(dirname(site), 'gates.json');

if (process.argv[2] === '--stop-hook') {
  let input = {}; try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { /* no input: still check */ }
  const build = join(ROOT, 'build'), todo = [];
  for (const slug of existsSync(build) ? readdirSync(build) : []) {
    const site = join(build, slug, 'site'); if (!existsSync(join(site, 'index.html'))) continue;
    const stamp = existsSync(stampOf(site)) ? JSON.parse(readFileSync(stampOf(site), 'utf8')) : null;
    // shortcut: a site without any run counts only if touched in the last 12 h, so old builds made before this gate do not block; drop once every build has a stamp
    if (!stamp && Date.now() - Math.max(...walk(site).map(f => statSync(f).mtimeMs)) > 12 * 3600e3) continue;
    const why = !stamp ? 'porttiajoa ei ole tehty' : stamp.site_sha256 !== siteSha(site) ? 'sivusto muuttui viimeisen porttiajon jälkeen' : stamp.pass !== true ? `viimeisin porttiajo epäonnistui (${stamp.runs.filter(r => r.exit).map(r => r.gate).join(', ')})` : '';
    if (why) todo.push(`${relative(ROOT, site)}: ${why}`);
  }
  if (todo.length && !input.stop_hook_active) console.log(JSON.stringify({ decision: 'block', reason: `Ei hyväksyttyä porttiajoa: ${todo.join('; ')}. Aja: node engine/scroll/test/run_gates.mjs ${todo[0].split(':')[0]} ja korjaa FAIL-rivit ennen raporttia (tulos build/<slug>/gates.json).` }));
  else if (todo.length) console.log(JSON.stringify({ systemMessage: `Ei hyväksyttyä porttiajoa: ${todo.join('; ')} (run_gates.mjs). Älä raportoi sivustoa valmiiksi.` }));
  process.exit(0);
}

const site = process.argv[2] && join(process.cwd(), process.argv[2]);
if (!site || !existsSync(join(site, 'index.html'))) { console.error('usage: node engine/scroll/test/run_gates.mjs <site dir with index.html> | --stop-hook'); process.exit(2); }
const rel = relative(ROOT, site);
if (rel.startsWith('..')) { console.error('the site must be inside the repository (the gates serve it from the repo root)'); process.exit(2); }
const pages = readdirSync(site).filter(f => f.endsWith('.html')).sort((a, b) => (b === 'index.html') - (a === 'index.html'));
const xp = pages.filter(p => /engine\/experience\/xp\.js/.test(readFileSync(join(site, p), 'utf8')));
const home = join(rel, 'index.html'), sha = siteSha(site), runs = [];
const run = (name, file, args) => {
  console.log(`\n== ${name}: ${args.join(' ')}`);
  const r = spawnSync(process.execPath, [join(HERE, file), home, ...args], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64e6 });
  const fails = (r.stdout || '').split('\n').filter(l => l.startsWith('FAIL'));
  const ex = [...new Set((r.stdout || '').split('\n').filter(l => l.startsWith('EXEMPT')))]; // j-temporary (owner 14.12.): a pass with an exemption is never a plain pass
  process.stdout.write((fails.length ? fails.join('\n') + '\n' : ex.length ? `PASS vapautuksella\n` : `ALL PASS\n`) + (ex.length ? ex.join('\n') + '\n' : '')); if (r.status && !fails.length) process.stdout.write((r.stderr || '').slice(-2000));
  runs.push({ gate: name, args, exit: r.status, fails: fails.slice(0, 40), ...(ex.length ? { exemptions: ex } : {}) });
};
run('page_rules', 'page_rules.test.mjs', [...pages, '--widths', '768']); // 768 added 14.12. (owner): tablet width in every width-based gate
run('hero_dna', 'hero_dna.test.mjs', pages);
if (xp.length) run('experience a-l', 'experience.test.mjs', [...xp, '--widths', '390,768,1100,1366,1440,1920']);
run('layout_rules A1-A5', 'layout_rules.test.mjs', [...pages, '--widths', '390,768,1440']);
run('design_notes', 'design_notes.test.mjs', pages);
run('no_forms', 'no_forms.test.mjs', pages);
run('load (first-load weight, image-ready reveals)', 'load.test.mjs', pages);
run('composition (A1 calm, A2 text place/one heading/mass, A3 demo repetition/mood pictures)', 'composition.test.mjs', [...pages, '--widths', '390,768,1100,1440,1920']);
run('typography_hierarchy (ratio, max 3 levels, one-sentence intro, char budgets, no twin paragraphs, heading-intro proximity)', 'typography_hierarchy.test.mjs', [...pages, '--widths', '390,768,1100,1440,1920']);
run('page_hierarchy (one display, heading ladder, list names, no clipped text, a quiet section)', 'page_hierarchy.test.mjs', [...pages, '--widths', '390,768,1100,1366,1440,1920']);
run('details (D1 side-by-side top line, D2 FAQ lines, D4 one card interaction)', 'details.test.mjs', [...pages, '--widths', '390,768,1100,1366,1440,1920']);
run('nav_menu (kierros 13: chosen nav style works by name, size, contrast, keyboard)', 'nav_menu.test.mjs', [...pages, '--widths', '390,768,1440']);
const demos = existsSync(join(site, 'demot')) ? readdirSync(join(site, 'demot')).filter(f => f.endsWith('.html')).map(f => 'demot/' + f) : [];
run('decor_shadow (kierros 13: no soft shadows, glows or blurred gradients; site and demos)', 'decor_shadow.test.mjs', [...pages, ...demos, '--widths', '390,768,1440']);
// kierros 13 B: T4 (words and blocks per view) waits for the owner's approval of its limits; it is measured and reported, not gated
run('text_stage (kierros 13: one lead sentence, <= 1 short support, lists <= 4, support after lead)', 'text_stage.test.mjs', [...pages, '--widths', '390,768,1440', '--only', 'T1,T2,T3,T5']);
run('signature (exactly one signature moment, plays once, reduced motion)', 'signature.test.mjs', pages);
run('proof (only measured numbers from build data, no unsourced claims, reviews or logos)', 'proof.test.mjs', pages);
run('demo_shots (demo pictures not half empty, every text a label or from a marked research source)', 'demo_shots.test.mjs', pages);
run('experience k,l (every page)', 'experience.test.mjs', [...pages, '--only', 'k,l', '--widths', '390,768,1440']);
// kierros 12 (omistaja 16.12.): example demos differ (palette, heading font, hero) and each has one keyboard-usable interaction that reads without JS
if (existsSync(join(site, 'demot')) && readdirSync(join(site, 'demot')).filter(f => f.endsWith('.html')).length >= 2) run('demo_variety (V1 palette, V2 font, V3 hero, V4 one interaction, V5 no-JS)', 'demo_variety.test.mjs', []);
const pass = runs.every(r => r.exit === 0), exemptions = [...new Set(runs.flatMap(r => r.exemptions || []))];
const label = !pass ? 'GATES FAIL' : exemptions.length ? `GATES PASS vapautuksella (${exemptions.map(e => e.replace(/^EXEMPT\s+/, '').split(':')[0]).join('; ')})` : 'GATES PASS';
// an exemption never releases the client link on its own: that still needs demo_origin_gate + release_safety evidence and the owner's approval
writeFileSync(stampOf(site), JSON.stringify({ site: rel, site_sha256: sha, pages, module_h_pages: xp, pass, result: label, ...(exemptions.length ? { exemptions, client_link: 'HOLD: vapautus ei yksin vapauta asiakaslinkkiä (vaatii demo_origin_gate- ja release_safety-näytön sekä omistajan hyväksynnän)' } : {}), at: new Date().toISOString(), runs }, null, 1));
console.log(`\n${label} (${relative(ROOT, stampOf(site))})`);
process.exit(pass ? 0 : 1);
