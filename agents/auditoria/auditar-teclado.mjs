// Auditoría de teclado de los componentes base (patrones WAI-ARIA y el control nativo).
// Uso: deno run -A agents/auditoria/auditar-teclado.mjs --kit=<sha40> [--url=http://127.0.0.1:4300]
import { chromium } from 'npm:playwright@^1.62.1';
import { usarLocal } from './_local.mjs';
const arg = Object.fromEntries(Deno.args.map((a) => a.replace(/^--/, '').split('=')));
const url = arg.url ?? 'http://127.0.0.1:4300';
const nav = await chromium.launch();
const res = [];
const ok = (tag, caso, bien, detalle = '') => res.push({ tag, caso, bien, detalle });

async function montar(tag) {
  const pag = await nav.newPage({ viewport: { width: 1280, height: 800 } });
  await usarLocal(pag, url, arg);
  await pag.goto(`${url}/agents/auditoria/contraste.html?kit=${arg.kit}&modo=montar&solo=${tag}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await pag.waitForFunction(() => window.__montado, null, { timeout: 240000, polling: 500 });
  await pag.waitForTimeout(2500);
  return pag;
}
const valor = (pag, sel) => pag.evaluate((s) => { const e = document.querySelector(s); return e ? String(e.value ?? e.getAttribute('value') ?? '') : null; }, sel);
const abierto = (pag, sel) => pag.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; if ('open' in e) return !!e.open; const p = e.shadowRoot?.querySelector('[role=listbox],[role=menu],dialog,[part~=listbox],[part~=panel]'); return !!p && p.getBoundingClientRect().height > 4; }, sel);
const enfocar = (pag, sel) => pag.evaluate((s) => { const e = document.querySelector(s); e.focus(); return document.activeElement === e || e.matches(':focus-within'); }, sel);
const foco = (pag) => pag.evaluate(() => { let a = document.activeElement; while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement; return a ? a.tagName.toLowerCase() + (a.getAttribute('role') ? `[${a.getAttribute('role')}]` : '') : null; });

// select / combobox
for (const tag of ['iswc-select', 'iswc-combobox']) {
  const pag = await montar(tag);
  const sel = `main ${tag}:not([disabled]):not([multiple])`;
  if (!(await pag.$(sel))) { ok(tag, 'montaje', false, 'no hay instancia simple'); await pag.close(); continue; }
  await enfocar(pag, sel);
  if (tag === 'iswc-select') { await pag.keyboard.press('ArrowDown'); await pag.waitForTimeout(250); }
  const v0 = await valor(pag, sel);
  await pag.keyboard.press('ArrowDown');
  await pag.waitForTimeout(250);
  const v1 = await valor(pag, sel), ab1 = await abierto(pag, sel);
  if (tag === 'iswc-select') ok(tag, 'cerrado + ↓ cambia la opción sin abrir', v1 !== v0 && !ab1, `valor ${v0}→${v1}, abierto=${ab1}`);
  else ok(tag, '↓ abre la lista o mueve la opción', ab1 || v1 !== v0, `valor ${v0}→${v1}, abierto=${ab1}`);
  await pag.keyboard.press('ArrowUp');
  await pag.waitForTimeout(250);
  if (tag === 'iswc-select') ok(tag, 'cerrado + ↑ vuelve a la opción anterior', (await valor(pag, sel)) === v0 || ab1, `valor→${await valor(pag, sel)}`);
  if (await abierto(pag, sel)) { await pag.keyboard.press('Escape'); await pag.waitForTimeout(200); }
  await enfocar(pag, sel);
  await pag.keyboard.press(tag === 'iswc-select' ? 'Enter' : 'Alt+ArrowDown');
  await pag.waitForTimeout(350);
  ok(tag, (tag === 'iswc-select' ? 'Enter' : 'Alt+↓') + ' abre', !!(await abierto(pag, sel)));
  const va = await valor(pag, sel);
  await pag.keyboard.press('ArrowDown');
  await pag.keyboard.press('ArrowDown');
  await pag.keyboard.press('Enter');
  await pag.waitForTimeout(300);
  const vb = await valor(pag, sel);
  ok(tag, 'abierto: ↓↓ + Enter elige otra opción y cierra', vb !== va && !(await abierto(pag, sel)), `valor ${va}→${vb}`);
  await enfocar(pag, sel);
  await pag.keyboard.press(tag === 'iswc-select' ? 'Enter' : 'Alt+ArrowDown');
  await pag.waitForTimeout(300);
  await pag.keyboard.press('Escape');
  await pag.waitForTimeout(300);
  const f = await foco(pag);
  ok(tag, 'Esc cierra y el foco vuelve al control', !(await abierto(pag, sel)) && !!f && !/^body/.test(f), `foco=${f}`);
  if (tag === 'iswc-select') {
    await enfocar(pag, sel);
    const letra = await pag.evaluate((s) => { const o = [...document.querySelector(s).querySelectorAll('iswc-option')]; const cur = document.querySelector(s).value; const otra = o.find((x) => x.value !== cur && x.textContent.trim()); return otra ? [otra.textContent.trim()[0], otra.value] : null; }, sel);
    if (letra) { await pag.keyboard.type(letra[0]); await pag.waitForTimeout(400); const vl = await valor(pag, sel); ok(tag, 'escribir una letra salta a esa opción', vl === letra[1] || (await abierto(pag, sel)), `letra ${letra[0]} → ${vl}`); }
  }
  await pag.close();
}
// radio-group, tab-group, slider, checkbox, switch, dropdown, button-group
const simples = [
  ['iswc-radio-group', 'main iswc-radio-group:not([disabled])', ['ArrowDown', 'ArrowRight'], 'value'],
  ['iswc-slider', 'main iswc-slider:not([disabled])', ['ArrowRight', 'PageUp', 'End'], 'value'],
  ['iswc-checkbox', 'main iswc-checkbox:not([disabled]):not([readonly])', [' '], 'checked'],
  ['iswc-switch', 'main iswc-switch:not([disabled]):not([readonly])', [' '], 'checked'],
];
for (const [tag, sel, teclas, prop] of simples) {
  const pag = await montar(tag);
  if (!(await pag.$(sel))) { ok(tag, 'montaje', false); await pag.close(); continue; }
  for (const k of teclas) {
    await enfocar(pag, sel);
    const a = await pag.evaluate(([s, p]) => String(document.querySelector(s)[p]), [sel, prop]);
    await pag.keyboard.press(k === ' ' ? 'Space' : k);
    await pag.waitForTimeout(250);
    const b = await pag.evaluate(([s, p]) => String(document.querySelector(s)[p]), [sel, prop]);
    ok(tag, `${k === ' ' ? 'Espacio' : k} cambia ${prop}`, a !== b, `${a}→${b}`);
  }
  await pag.close();
}
{ const tag = 'iswc-tab-group'; const pag = await montar(tag);
  const r = await pag.evaluate(async () => { const g = document.querySelector('main iswc-tab-group'); const tabs = [...g.querySelectorAll('iswc-tab:not([disabled])')]; tabs[0].focus(); tabs[0].click?.(); return tabs.length; });
  const antes = await foco(pag);
  await pag.keyboard.press('ArrowRight');
  await pag.waitForTimeout(250);
  const sel = await pag.evaluate(() => { const g = document.querySelector('main iswc-tab-group'); const t = [...g.querySelectorAll('iswc-tab')]; return t.findIndex((x) => x.hasAttribute('active') || x.getAttribute('aria-selected') === 'true' || x.matches(':focus')); });
  ok(tag, '→ pasa a la pestaña siguiente', sel === 1, `índice=${sel} de ${r}`);
  await pag.close();
  }
{ const tag = 'iswc-dropdown'; const pag = await montar(tag);
  await pag.evaluate(() => { const d = document.querySelector('main iswc-dropdown'); const t = d.querySelector('[slot=trigger]') ?? d; t.focus(); });
  await pag.keyboard.press('Enter');
  await pag.waitForTimeout(350);
  const ab = await pag.evaluate(() => document.querySelector('main iswc-dropdown').open);
  await pag.keyboard.press('ArrowDown');
  await pag.waitForTimeout(200);
  const f1 = await foco(pag);
  ok(tag, 'Enter abre y ↓ lleva el foco a un ítem', ab && /item|menuitem|option/.test(f1 ?? ''), `abierto=${ab} foco=${f1}`);
  await pag.keyboard.press('Escape');
  await pag.waitForTimeout(250);
  const f2 = await foco(pag), ab2 = await pag.evaluate(() => document.querySelector('main iswc-dropdown').open);
  ok(tag, 'Esc cierra y devuelve el foco al disparador', !ab2 && !/^body/.test(f2 ?? 'body'), `foco=${f2}`);
  await pag.close();
  }
await nav.close();
await Deno.writeTextFile(new URL('./teclado-resultado.json', import.meta.url), JSON.stringify(res, null, 1));
for (const r of res) console.log(`${r.bien ? '✔' : '✘'} ${r.tag}: ${r.caso} ${r.detalle}`);
console.log(`TOTAL ${res.filter((r) => !r.bien).length} fallas de ${res.length}`);
