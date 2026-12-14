// @contexto INDICE.md · agents/skills/README.md
// medir-carga.mjs — la cascada de carga de una pagina de la LIB, en Chromium LOCAL (el navegador de Playwright).
//
//   deno task medir -- [--url=<ruta>] [--json=<ruta>] [--warm] [--corridas=<n>] [--espera=<ms>]
//
//   --url      pagina a medir, relativa a la raiz del repo (def. `view/demo/index.html`).
//   --warm     segunda visita en el MISMO contexto (cache HTTP caliente). Sin la bandera, solo la visita en frio.
//   --corridas  repeticiones (def. 1).
//   --espera   ms que se sigue observando tras el hito (def. 3000).
//   --json     escribe el resumen en esa ruta.
//
// Mide: peticiones, fallos, tiempo hasta `data-app-ready` (hito de «lista»), DCL, FCP, LCP, CLS, long tasks y el
// desglose por tipo de recurso. Son las medidas que pide el plan de optimizacion (peso, nº de peticiones, tiempo a
// `data-app-ready` y long tasks), con la cache fria y caliente.
//
// POR QUE NO se reutiliza aqui `agents/scripts/medir-carga.mjs` del kit: ese script mide con EDGE (`channel:
// 'msedge'`) y este nodo (VPS) no lo tiene. Se reutilizan sus ideas y sus medidas; la propuesta al kit (el autor la
// aprueba) es que acepte `--navegador=chromium` para los nodos sin Edge.
import { createServer } from 'node:http';
import { writeFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import process from 'node:process';
import { chromium } from 'playwright';
import { esTexto, ficheroDelEspejo, prepararEspejo, reescribirCdn, tipoDe } from './gate/e2e/espejo-cdn.ts';

const RAIZ = resolve(import.meta.dirname, '..', '..');

/** Opciones desde argv (`--clave=valor` o `--bandera`). */
function opcionesDeArgv(argv) {
  const out = {};
  for (const arg of argv) {
    const m = /^--([^=]+)(?:=(.*))?$/.exec(arg);
    if (!m) continue;
    out[m[1]] = m[2] ?? true;
  }
  return out;
}

const opc = opcionesDeArgv(process.argv.slice(2));
const pagina = String(opc.url ?? 'view/demo/index.html');
const esperas = Number(opc.espera ?? 3000);
const corridas = Math.max(1, Number(opc.corridas ?? 1));

/** Marca el instante en que la pagina dice «lista» (`data-app-ready` en el `<html>`). */
const ESPIA_HITO = () => {
  window.__hito = 0;
  const mirar = () => {
    if (document.documentElement && document.documentElement.hasAttribute('data-app-ready')) {
      window.__hito = performance.now();
      window.clearInterval(window.__ticker);
      return true;
    }
    return false;
  };
  if (!mirar()) window.__ticker = window.setInterval(mirar, 2);
};

/**
 * El servidor de las pruebas NO manda `cache-control` (servir sin cache es lo seguro para las e2e), asi que aqui se
 * levanta el MISMO servidor (el espejo del CDN y el repo local, el codigo es el de las e2e) con `max-age=600` (como
 * Pages): sin eso, la visita «caliente» no seria el cache del navegador.
 */
async function servir() {
  const espejo = await prepararEspejo();
  if (espejo) console.log(`[medir] espejo local del CDN (${espejo.bases.length} bases)`);
  const server = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const local = espejo ? ficheroDelEspejo(espejo, url.pathname) : null;
    let cuerpo;
    let tipo;
    if (local) {
      tipo = tipoDe(local);
      cuerpo = esTexto(local) ? new TextEncoder().encode(reescribirCdn(await Deno.readTextFile(local))) : await Deno.readFile(local);
    } else {
      const ruta = join(RAIZ, decodeURIComponent(url.pathname));
      if (!existsSync(ruta) || !statSync(ruta).isFile) {
        res.writeHead(404, { 'content-type': 'text/plain' });
        res.end('no encontrado');
        return;
      }
      tipo = tipoDe(ruta);
      cuerpo = /\.(html|mjs|js|css|json)$/.test(ruta)
        ? new TextEncoder().encode(reescribirCdn(await Deno.readTextFile(ruta)))
        : await Deno.readFile(ruta);
    }
    res.writeHead(200, {
      'content-type': tipo,
      'content-length': cuerpo.length,
      'cache-control': 'public, max-age=600',
      'access-control-allow-origin': '*',
    });
    res.end(cuerpo);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ server, puerto: server.address().port })));
}

/** Una visita: mide la cascada de carga desde el hito de «lista». */
async function medir(url, contexto, cache) {
  const peticiones = [];
  const fallos = [];
  const paginaPlay = await contexto.newPage();
  await paginaPlay.addInitScript(ESPIA_HITO);
  paginaPlay.on('request', (req) => peticiones.push({ url: req.url(), tipo: req.resourceType() }));
  paginaPlay.on('requestfailed', (req) => fallos.push(req.url()));
  await paginaPlay.goto(url, { waitUntil: 'load' });
  await paginaPlay.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 30_000 });
  const hito = await paginaPlay.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const pintado = performance.getEntriesByType('paint').find((p) => p.name === 'first-contentful-paint');
    return {
      hito: window.__hito || 0,
      dcl: nav ? nav.domContentLoadedEventEnd : 0,
      fcp: pintado ? pintado.startTime : 0,
    };
  });
  const vitals = await paginaPlay.evaluate(async (ms) => {
    const largos = [];
    const observador = new PerformanceObserver((lista) => {
      for (const e of lista.getEntries()) largos.push(e.duration);
    });
    try {
      observador.observe({ entryTypes: ['longtask'] });
    } catch { /* el navegador no lo tiene */ }
    await new Promise((r) => setTimeout(r, ms));
    observador.disconnect();
    const lcp = performance.getEntriesByType('largest-contentful-paint').at(-1);
    let cls = 0;
    for (const e of performance.getEntriesByType('layout-shift')) if (!e.hadRecentInput) cls += e.value;
    return {
      longTasks: largos.length,
      msLongTasks: Math.round(largos.reduce((a, b) => a + b, 0)),
      lcp: lcp ? Math.round(lcp.startTime) : 0,
      cls: Math.round(cls * 1000) / 1000,
    };
  }, esperas);
  const recursos = await paginaPlay.evaluate(() => performance.getEntriesByType('resource').map((r) => ({
    tipo: r.initiatorType,
    transferido: r.transferSize,
    decodificado: r.decodedBodySize,
  })));
  const tipos = {};
  for (const p of peticiones) tipos[p.tipo] = (tipos[p.tipo] ?? 0) + 1;
  const transferido = recursos.reduce((a, r) => a + (r.transferido || 0), 0);
  const decodificado = recursos.reduce((a, r) => a + (r.decodificado || 0), 0);
  await paginaPlay.close();
  return {
    cache,
    peticiones: peticiones.length,
    recursos: recursos.length,
    transferido,
    decodificado,
    fallos: fallos.length,
    tipos,
    ...hito,
    ...vitals,
  };
}

const { server, puerto } = await servir();
const base = `http://127.0.0.1:${puerto}/`;
const url = new URL(pagina, base).href;
const navegador = await chromium.launch({ headless: true });
const resumen = [];
try {
  for (let i = 0; i < corridas; i++) {
    const contexto = await navegador.newContext();
    resumen.push(await medir(url, contexto, 'frio'));
    if (opc.warm) {
      // La visita caliente es la MISMA sesion con la cache ya llena (el navegador no vuelve a pedir lo que tiene).
      resumen.push(await medir(url, contexto, 'caliente'));
    }
    await contexto.close();
  }
} finally {
  await navegador.close();
  server.close();
}

const linea = (r) => ({
  cache: r.cache,
  peticiones: r.peticiones,
  recursos: r.recursos,
  transferido: r.transferido,
  decodificado: r.decodificado,
  fallos: r.fallos,
  dcl: Math.round(r.dcl),
  hito: Math.round(r.hito),
  fcp: Math.round(r.fcp),
  lcp: r.lcp,
  cls: r.cls,
  longTasks: r.longTasks,
  msLongTasks: r.msLongTasks,
  tipos: r.tipos,
});
const salida = resumen.map(linea);
console.log(`[medir] ${pagina} (${base})`);
for (const r of salida) {
  console.log(`  ${r.cache.padEnd(8)} peticiones=${r.peticiones} recursos=${r.recursos} transferido=${(r.transferido / 1024).toFixed(1)}KB decodificado=${(r.decodificado / 1024).toFixed(1)}KB fallos=${r.fallos} dcl=${r.dcl}ms hito=${r.hito}ms fcp=${r.fcp}ms lcp=${r.lcp}ms cls=${r.cls} longTasks=${r.longTasks} (${r.msLongTasks}ms) tipos=${JSON.stringify(r.tipos)}`);
}
if (opc.json) {
  writeFileSync(String(opc.json), `${JSON.stringify({ pagina, url, salida }, null, 2)}\n`);
  console.log(`[medir] resumen en ${opc.json}`);
}
