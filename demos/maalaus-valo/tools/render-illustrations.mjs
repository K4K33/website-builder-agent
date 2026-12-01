// Renders demos/maalaus-valo/img/julkisivu-{ennen,jalkeen}.webp with headless Chromium.
// Run: node demos/maalaus-valo/tools/render-illustrations.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // global install: ESM import ignores NODE_PATH
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('.', import.meta.url));
const src = readFileSync(here + 'facade.js', 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<canvas id=c width=1600 height=1000></canvas>');
await page.addScriptTag({ content: src });
for (const [state, name] of [['before', 'ennen'], ['after', 'jalkeen']]) {
  const url = await page.evaluate(s => { const c = document.getElementById('c'); drawFacade(c, s); return c.toDataURL('image/webp', 0.86); }, state);
  writeFileSync(here + `../img/julkisivu-${name}.webp`, Buffer.from(url.split(',')[1], 'base64'));
}
await browser.close();
console.log('ok');
