// @contexto INDICE.md · agents/skills/README.md
/**
 * harness.ts — Playwright estándar de las apps iswc (UI como caja negra, DETERMINISTA).
 *
 * El gate no usa IA: opera la página con utilidades que atraviesan shadow roots, porque el
 * locator de CSS no los atraviesa. Lo que no es UI (API, datos) se verifica con los
 * controladores de cliente de la app, nunca con `fetch` a mano.
 *
 * Uso en `tests/e2e/<NN>.<tema>.test.ts`:
 *
 *   import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
 *   import { abrir, enSombra } from '../../../scripts/gate/e2e/harness.ts';
 *   let s: Awaited<ReturnType<typeof abrir>>;
 *   export default definirPruebas([
 *     { nombre: 'bienvenida W-CAT-02 título', categoria: 'what', async correr({ expect }) {
 *       expect('título', (await enSombra(s.page, ['iswu-app', 'iswu-hola', '#titulo', 'h1'], 'text')) === 'Hola mundo');
 *       expect('sin errores de consola', s.errores().length === 0, s.errores().join(' | '));
 *     } },
 *   ], { antes: async () => { s = await abrir('index.html'); }, despues: async () => { await s?.cerrar(); } });
 *
 * Reglas: cada prueba afirma algo o se salta con motivo (nunca un verde vacío); se limpia lo que se
 * crea; sin claves de IA: el navegador del sistema es lo único que hace falta.
 */
import { chromium, type Browser, type Page } from 'playwright';

/** Edge del sistema: nunca el Chrome del usuario (regla del repo: siempre Edge). */
const RUTAS_EDGE = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/microsoft-edge',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
];
const rutaEdge = (): string | undefined => RUTAS_EDGE.find((r) => { try { return Deno.statSync(r).isFile; } catch { return false; } });

/**
 * Abre la ruta (relativa a la raíz de la app) y espera a que el arranque marque `data-app-ready`.
 */
export async function abrir(ruta = 'index.html') {
  const base = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
  const executablePath = rutaEdge();
  const browser: Browser = await chromium.launch({
    headless: Deno.env.get('E2E_HEADLESS') !== 'false',
    ...(executablePath ? { executablePath } : { channel: 'msedge' }),
  });
  const contexto = await browser.newContext();
  const page = await contexto.newPage();
  const errores: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  await page.goto(new URL(ruta, base).href, { waitUntil: 'load' });
  // La app marca `data-app-ready` al terminar el arranque (o a los 6 s por su watchdog).
  await esperar(page, () => document.documentElement.hasAttribute('data-app-ready'), 15_000);
  return {
    page,
    errores: () => [...errores],
    cerrar: async () => {
      await contexto.close().catch(() => {});
      await browser.close().catch(() => {});
    },
  };
}

/** Sondea `cond` en la página hasta que sea verdadera (timeout en ms). */
export async function esperar(page: Page, cond: () => boolean, timeoutMs = 10_000): Promise<void> {
  const fin = Date.now() + timeoutMs;
  while (Date.now() < fin) {
    if (await page.evaluate((c: string) => Boolean(new Function(`return (${c})()`)()), cond.toString())) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`harness: no se cumplió en ${timeoutMs} ms: ${cond.toString().slice(0, 120)}`);
}

/**
 * Atraviesa shadow roots: `ruta` = selectores encadenados (cada uno dentro del shadow del anterior).
 * `que`: 'text' (textContent recortado) | 'existe' | 'click' (dispara click en el elemento).
 */
export function enSombra(page: Page, ruta: string[], que: 'text' | 'existe' | 'click' = 'existe'): Promise<string | boolean | null> {
  return page.evaluate(({ ruta, que }) => {
    let nodo: Element | null = null;
    let raiz: ParentNode = document;
    for (const sel of ruta) {
      nodo = raiz.querySelector(sel);
      if (!nodo) return que === 'existe' ? false : null;
      raiz = (nodo as Element & { shadowRoot: ShadowRoot | null }).shadowRoot ?? nodo;
    }
    if (que === 'click') {
      (nodo as HTMLElement).click();
      return true;
    }
    return que === 'text' ? (nodo?.textContent ?? '').trim() : true;
  }, { ruta, que });
}
