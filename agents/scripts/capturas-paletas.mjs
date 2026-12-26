// @contexto agents/evidencias/paletas/README.md
// capturas-paletas.mjs — la hoja de contacto del catalogo: `view/paletas/` con cada paleta, una hoja en claro y otra en oscuro.
// Necesita el repo servido en local (`deno task serve`, puerto 4300): `deno run -A agents/scripts/capturas-paletas.mjs [base]`.
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = Deno.args[0] ?? 'http://127.0.0.1:4300/';
const OUT = 'agents/evidencias/paletas';
const palettes = JSON.parse(readFileSync('src/palettes.json', 'utf8'));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1240, height: 900 } });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
await page.goto(new URL('view/paletas/index.html', BASE).href, { waitUntil: 'load' });
await page.waitForSelector('html[data-app-ready]', { state: 'attached', timeout: 60_000 });
await page.waitForFunction(() => document.querySelector('.iswc-pie iswc-palette-selector')?.hasAttribute('palettes'));

const sheet = await browser.newPage({ viewport: { width: 1640, height: 900 } });
for (const [theme, name] of [['light', 'claro'], ['dark', 'oscuro']]) {
  const cells = [];
  for (const { value, label } of palettes) {
    await page.evaluate(({ value, theme }) => {
      document.documentElement.dataset.theme = theme;
      document.querySelector('.iswc-pie iswc-palette-selector').value = value;
    }, { value, theme });
    await page.waitForTimeout(250);
    const shot = await page.screenshot({ type: 'jpeg', quality: 80 });
    cells.push(`<figure><img src="data:image/jpeg;base64,${shot.toString('base64')}"><figcaption>${label} · ${value}</figcaption></figure>`);
  }
  await sheet.setContent(`<style>body{margin:16px;display:grid;grid-template-columns:repeat(5,1fr);gap:12px;font:14px system-ui}figure{margin:0}img{width:100%;display:block}</style>${cells.join('')}`);
  await sheet.waitForTimeout(500);
  writeFileSync(`${OUT}/contacto-${name}.jpg`, await sheet.screenshot({ type: 'jpeg', quality: 70, fullPage: true }));
}
await browser.close();
console.log(`[capturas] ${palettes.length} paletas en claro y oscuro · errores ${errors.length}${errors.length ? `: ${errors[0]}` : ''}`);
if (errors.length) Deno.exit(1);
