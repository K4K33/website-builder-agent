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
await page.setContent('<canvas id=c width=2400 height=1500></canvas>');
await page.addScriptTag({ content: src });
for (const [state, name, type] of [['before', 'ennen', 'webp'], ['primed', 'pohjamaalattu', 'webp'], ['after', 'jalkeen', 'webp'], ['trimmask', 'listat-maski', 'png']]) {
  const url = await page.evaluate(([s, t]) => { const c = document.getElementById('c'); c.getContext('2d').clearRect(0, 0, c.width, c.height); drawFacade(c, s); return c.toDataURL('image/' + t, 0.86); }, [state, type]);
  writeFileSync(here + `../img/julkisivu-${name}.${type}`, Buffer.from(url.split(',')[1], 'base64'));
}
await browser.close();
console.log('ok');
