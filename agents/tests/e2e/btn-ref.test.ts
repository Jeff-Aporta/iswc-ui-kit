// @contexto INDICE.md · agents/skills/README.md
/**
 * btn-ref.test.ts — e2e del modo `picker` de `<iswc-btn-ref>` (Chromium headless).
 *
 * Abre la pagina de testing del componente (`view/btn-ref/index.html`, con los datos sembrados por el
 * motor DER del navegador) y comprueba el GOAL: busca por texto, muestra resultados, elige uno y emite
 * `iswc-btn-ref-pick`; con `allow-create` da de alta el texto tecleado y lo elige.
 *
 * El CDN se resuelve con el espejo local del gate (`scripts/gate/e2e/espejo-cdn.ts`): en una maquina
 * sin salida, el kit y el motor DER salen del checkout local, no de la red.
 */
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { type Browser, type Page } from 'playwright';
import { lanzarNavegador } from './navegador.ts';
import { enrutarCdn, prepararEspejo, servirParaLasPruebas } from '../../scripts/gate/e2e/espejo-cdn.ts';

const RAIZ = new URL('../../../', import.meta.url);
const PAGINA = 'view/btn-ref/index.html';

let navegador: Browser | null = null;
let servidor: { base: string; apagar: () => Promise<void> } | null = null;
let pagina: Page | null = null;

/** Espera a que el campo tenga resultados (la busqueda es asincrona). */
async function esperarResultados(pag: Page, id: string): Promise<void> {
  await pag.locator(`#${id} .option, #${id} .create`).first().waitFor({ state: 'attached', timeout: 15000 });
}

/** El texto del log de eventos de la pagina. */
const logDe = async (pag: Page): Promise<string> => (await pag.locator('#log').textContent()) ?? '';

export default definirPruebas([
  {
    nombre: 'W-BTN-E2E-01 el picker busca por texto, muestra resultados y elige uno (iswc-btn-ref-pick)',
    categoria: 'what',
    timeoutMs: 90000,
    async correr({ expect }) {
      const pag = pagina!;
      await pag.locator('#br input').fill('Ram');
      await esperarResultados(pag, 'br');
      const opciones = await pag.locator('#br .option').allTextContents();
      expect('hay resultados', opciones.length > 0, 'la lista no mostro resultados');
      expect('el resultado buscado', opciones.some((t) => t.includes('Ana Ramírez')), `opciones: ${opciones.join(' | ')}`);
      await pag.locator('#br .option', { hasText: 'Ana Ramírez' }).first().click();
      await pag.waitForTimeout(300);
      const log = await logDe(pag);
      expect('emite iswc-btn-ref-pick', log.includes('iswc-btn-ref-pick'), log);
      expect('el valor es la clave', log.includes('"value":"c1"'), log);
      const valor = await pag.locator('#br').getAttribute('value');
      expect('el campo guarda la clave', valor === 'c1', `value=${String(valor)}`);
      const pintado = await pag.locator('#br input').inputValue();
      expect('el campo pinta la etiqueta', pintado.includes('Ana Ramírez'), pintado);
    },
  },
  {
    nombre: 'W-BTN-E2E-02 el alta rapida crea la fila y la elige (iswc-btn-ref-create)',
    categoria: 'what',
    timeoutMs: 90000,
    async correr({ expect }) {
      const pag = pagina!;
      await pag.locator('#br input').fill('Cliente Nuevo');
      await pag.locator('#br .create').first().waitFor({ state: 'attached', timeout: 15000 }).catch(() => {});
      const hayAlta = await pag.locator('#br .create').count();
      expect('ofrece el alta rapida', hayAlta > 0, 'no aparecio la fila de alta rapida');
      await pag.locator('#br .create').first().click();
      await pag.waitForTimeout(500);
      const log = await logDe(pag);
      expect('emite iswc-btn-ref-create', log.includes('iswc-btn-ref-create'), log);
      expect('emite iswc-btn-ref-pick', log.includes('iswc-btn-ref-pick'), log);
      expect('la etiqueta es la nueva', log.includes('Cliente Nuevo'), log);
    },
  },
  {
    nombre: 'W-BTN-E2E-03 el campo obligatorio avisa y el de solo lectura no abre el picker',
    categoria: 'what',
    timeoutMs: 90000,
    async correr({ expect }) {
      const pag = pagina!;
      const invalido = await pag.locator('#br-requerido').evaluate((el) => (el as HTMLElement & { checkValidity(): boolean }).checkValidity());
      expect('el campo vacio es invalido', invalido === false, 'checkValidity dio true sin valor');
      await pag.locator('#br-lectura input').click();
      await pag.waitForTimeout(300);
      const abierto = await pag.locator('#br-lectura').getAttribute('aria-expanded');
      expect('el de solo lectura no abre', abierto !== 'true', `aria-expanded=${String(abierto)}`);
    },
  },
  {
    nombre: 'W-BTN-E2E-04 una busqueda anterior que termina tarde no pisa a la ultima',
    categoria: 'what',
    timeoutMs: 90000,
    async correr({ expect }) {
      const pag = pagina!;
      await pag.locator('#br').evaluate((el) => {
        const campo = el as HTMLElement & { motor: unknown; value: string; open: boolean };
        campo.open = false;
        let pedidas = 0;
        campo.motor = {
          // La primera (la que se pide al abrir) tarda y falla; las demas contestan enseguida.
          consultar: () => pedidas++ ? Promise.resolve([]) : new Promise((_ok, falla) => setTimeout(() => falla(new Error('tarde')), 1200)),
          obtener: () => Promise.resolve(null),
        };
        campo.value = '';
      });
      await pag.locator('#br input').blur();
      await pag.locator('#br input').fill('Cliente Tardio');
      await pag.locator('#br .create').first().waitFor({ state: 'attached', timeout: 15000 });
      await pag.waitForTimeout(1500);
      expect('sigue ofreciendo el alta', await pag.locator('#br .create').count() === 1, (await pag.locator('#br .create').allTextContents()).join(' | ') || 'la busqueda vieja borro la fila');
    },
  },
], {
  antes: async () => {
    // Servidor PROPIO (puerto libre): el del gate puede ser el de otro agente en la misma maquina.
    const espejo = await prepararEspejo();
    const ac = new AbortController();
    const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, servirParaLasPruebas(espejo, RAIZ.pathname));
    const base = `http://127.0.0.1:${srv.addr.port}/`;
    servidor = { base, apagar: async () => { ac.abort(); await srv.finished.catch(() => {}); } };
    navegador = await lanzarNavegador();
    pagina = await navegador.newPage();
    // Sin red, el CDN se sirve con el espejo local del kit (el mismo SHA pineado).
    if (espejo) await enrutarCdn(pagina, espejo, base);
    const fallos: string[] = [];
    pagina.on('pageerror', (e) => fallos.push(`pageerror: ${e.message}`));
    await pagina.goto(new URL(PAGINA, base).href, { waitUntil: 'load' });
    await pagina.waitForSelector('html[data-btn-ref-listo]', { timeout: 30000 });
    if (fallos.length) throw new Error(fallos.join(' | '));
  },
  despues: async () => {
    await navegador?.close();
    await servidor?.apagar();
  },
});
