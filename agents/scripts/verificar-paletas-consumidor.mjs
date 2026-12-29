// @contexto INDICE.md · agents/skills/README.md
// verificar-paletas-consumidor.mjs — comprueba que las paletas de un plugin llegan al selector de un
// consumidor por CDN. Son las TRES comprobaciones del runbook `paletas-del-plugin-en-el-consumidor`:
//   1. el `palettes.json` publicado en el SHA pineado trae el catálogo completo (las propias con su `init`);
//   2. el selector del consumidor lista esas paletas;
//   3. al elegir una de ellas, la elección sigue tras recargar.
// Con `--url` hace las tres; sin `--url`, solo la primera.
//   node agents/scripts/verificar-paletas-consumidor.mjs --pin <sha40> [--repo usuario/repo] [--url <url>]
// Códigos: 0 todo bien · 1 algo falla · 2 uso incorrecto.
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const valor = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? String(args[i + 1] ?? '') : '';
};
const flag = (name) => args.includes(`--${name}`);
const usage = 'uso: node agents/scripts/verificar-paletas-consumidor.mjs --pin <sha40> [--repo usuario/repo] [--url <url del consumidor>] [--navegador <ruta>] [--salida <fichero.json>]';

if (flag('ayuda') || flag('help')) {
  console.log(usage);
  process.exit(0);
}
const pin = valor('pin');
if (!/^[0-9a-f]{40}$/.test(pin)) {
  console.error(`falta --pin con 40 hex (${usage})`);
  process.exit(2);
}
const repo = valor('repo') || 'Jeff-Aporta/iswc-ui-kit';
const url = valor('url');
const navegador = valor('navegador');
const salida = valor('salida');
// El prefijo del plugin lo declara su manifiesto (dist/cdn/plugin.json): no se adivina.
let prefijo = 'iswu-';
try {
  prefijo = JSON.parse(readFileSync('dist/cdn/plugin.json', 'utf8')).prefijo ?? prefijo;
} catch { /* sin manifiesto local: se usa el prefijo por defecto */ }
const reporte = { pin, repo, prefijo, url: url || null, catalogo: null, selector: null, errores: [] };

// 1. El catálogo publicado en ese SHA (ruta fija: dist/cdn/palettes.json, junto a plugin.json).
const cdn = `https://cdn.jsdelivr.net/gh/${repo}@${pin}/dist/cdn/palettes.json`;

/** Las paletas del kit (también llevan `init`) en el pin que declara el `deno.json` del plugin en ese SHA. */
async function kitPalettes() {
  const config = await fetch(`https://cdn.jsdelivr.net/gh/${repo}@${pin}/deno.json`);
  if (!config.ok) throw new Error(`deno.json del plugin: HTTP ${config.status}`);
  const kit = /is-webcomponents@([0-9a-f]{40})\//.exec(await config.text())?.[1];
  if (!kit) throw new Error('el deno.json del plugin no fija el kit a un SHA');
  const res = await fetch(`https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@${kit}/src/styles/palettes.json`);
  if (!res.ok) throw new Error(`paletas del kit: HTTP ${res.status}`);
  return new Set((await res.json()).map((p) => p.value));
}

try {
  const res = await fetch(cdn);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const lista = await res.json();
  const delKit = await kitPalettes();
  const propias = lista.filter((p) => typeof p.value === 'string' && p.value.startsWith(prefijo));
  reporte.catalogo = {
    url: cdn,
    entradas: lista.length,
    conInit: lista.filter((p) => p.init).length,
    bases: lista.filter((p) => !p.variante).length,
    variantes: lista.filter((p) => p.variante).length,
    propias: propias.length,
    sinPrefijo: lista.filter((p) => !delKit.has(p.value) && !String(p.value).startsWith(prefijo)).map((p) => p.value),
  };
  if (reporte.catalogo.sinPrefijo.length) reporte.errores.push(`paletas que no son del kit ni llevan el prefijo del plugin: ${reporte.catalogo.sinPrefijo.join(', ')}`);
  if (!reporte.catalogo.conInit) reporte.errores.push('el catálogo publicado no trae ninguna paleta con `init`');
} catch (e) {
  reporte.errores.push(`no se pudo leer el catálogo publicado: ${e instanceof Error ? e.message : String(e)}`);
}

// 2 y 3. El selector del consumidor: lista, elige y sobrevive a la recarga.
if (url) {
  try {
    const { chromium } = await import('playwright');
    const navegadorUi = await chromium.launch({ headless: true, ...(navegador ? { executablePath: navegador } : {}) });
    const pagina = await navegadorUi.newPage({ viewport: { width: 1440, height: 900 } });
    pagina.on('pageerror', (e) => reporte.errores.push(`error de pagina: ${String(e.message).slice(0, 160)}`));
    await pagina.goto(url, { waitUntil: 'load' });
    await pagina.waitForFunction(() => !!document.querySelector('iswc-palette-selector')?.shadowRoot?.querySelector('[role="option"]'), null, { timeout: 60000 });
    await pagina.waitForTimeout(1200);
    const lista = await pagina.evaluate(() => {
      const ops = [...document.querySelector('iswc-palette-selector').shadowRoot.querySelectorAll('[role="option"]')];
      return ops.map((o) => ({ valor: o.dataset.palette ?? '', variante: o.dataset.variante ?? '' }));
    });
    const propia = lista.find((o) => o.valor.startsWith(prefijo) && !o.variante);
    if (!propia) reporte.errores.push('el selector no lista ninguna paleta propia del plugin');
    let elegida = null;
    let persistente = null;
    if (propia) {
      await pagina.evaluate((valor) => {
        const opt = [...document.querySelector('iswc-palette-selector').shadowRoot.querySelectorAll('[role="option"]')].find((o) => o.dataset.palette === valor);
        opt.click();
      }, propia.valor);
      await pagina.waitForTimeout(800);
      elegida = await pagina.evaluate(() => ({
        dataPalette: document.documentElement.dataset.palette ?? '',
        cfg: localStorage.getItem('iswc:app-cfg') ?? '',
      }));
      await pagina.reload({ waitUntil: 'load' });
      await pagina.waitForFunction(() => !!document.querySelector('iswc-palette-selector')?.shadowRoot?.querySelector('[role="option"]'), null, { timeout: 60000 });
      await pagina.waitForTimeout(1000);
      persistente = await pagina.evaluate(() => ({
        dataPalette: document.documentElement.dataset.palette ?? '',
        cfg: localStorage.getItem('iswc:app-cfg') ?? '',
        activa: [...document.querySelector('iswc-palette-selector').shadowRoot.querySelectorAll('[role="option"]')].find((o) => o.getAttribute('aria-selected') === 'true')?.dataset.palette ?? '',
      }));
      if (elegida.dataPalette !== propia.valor) reporte.errores.push(`al elegir ${propia.valor} el html quedo con ${elegida.dataPalette}`);
      if (persistente.activa !== propia.valor) reporte.errores.push(`tras recargar la paleta elegida es ${persistente.activa} (se esperaba ${propia.valor})`);
    }
    reporte.selector = {
      opciones: lista.length,
      bases: lista.filter((o) => !o.variante).length,
      variantes: lista.filter((o) => o.variante).length,
      propias: lista.filter((o) => o.valor.startsWith(prefijo)).length,
      elegida: propia?.valor ?? null,
      aplicada: elegida,
      trasRecargar: persistente,
    };
    await navegadorUi.close();
  } catch (e) {
    reporte.errores.push(`no se pudo comprobar el selector: ${e instanceof Error ? e.message : String(e)}`);
  }
}

const texto = JSON.stringify(reporte, null, 2);
if (salida) writeFileSync(salida, `${texto}\n`);
console.log(texto);
process.exit(reporte.errores.length ? 1 : 0);
