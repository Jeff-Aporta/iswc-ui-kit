// @contexto INDICE.md · agents/skills/README.md
/**
 * consolidations.test.ts — e2e de las piezas consolidadas (Chromium headless, Playwright determinista).
 *
 * Abre `view/consolidations/index.html` y comprueba el GOAL de cada consolidacion (PROFUNDA.md §3 y §7):
 *
 *   W-CON-E2E-01  la paginacion numerica pinta los numeros, marca la actual y cambia de pagina (iswc-page-change).
 *   W-CON-E2E-02  el modo `range` pinta el resumen de filas y el alias `iswc-pager` es la MISMA pieza en `prev-next`.
 *   W-CON-E2E-03  el modo `prev-next` emite `iswc-pager-navigate` con el lado pulsado.
 *   W-CON-E2E-04  el progreso es una pieza: el anillo, la barra (`shape="bar"`) y el alias `iswc-progress-bar`.
 *   W-CON-E2E-05  la identidad es una pieza: el avatar saca las iniciales del nombre y la persona lo monta dentro.
 *   W-CON-E2E-06  la persona toma sus datos en ingles (name, username, detail) y sigue leyendo los viejos (alias).
 *
 * El CDN se resuelve con el espejo local del gate (`scripts/gate/e2e/cdn-mirror.ts`).
 */
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { type Browser, type Page } from 'playwright';
import { launchBrowser } from '../browser.ts';
import { enrutarCdn, prepareMirror, serveForTheTests } from '../../../scripts/gate/e2e/cdn-mirror.ts';

const Root = new URL('../../../..', import.meta.url);
const PAGINA = 'view/consolidations/index.html';

let navegador: Browser | null = null;
let servidor: { base: string; apagar: () => Promise<void> } | null = null;
let pagina: Page | null = null;

/** El texto del log de eventos de la pagina. */
const logOf = async (pag: Page): Promise<string> => (await pag.locator('#log').textContent()) ?? '';

/** Si la clase del alias hereda de la clase de la pieza canonica (la misma pieza, no una copia). */
const inheritsOf = (pag: Page, alias: string, canonico: string): Promise<boolean> =>
  pag.evaluate(([a, c]) => {
    const classAlias = customElements.get(a);
    const classCanonical = customElements.get(c);
    return !!classAlias && !!classCanonical && classAlias.prototype instanceof classCanonical;
  }, [alias, canonico]);

export default definirPruebas([
  {
    nombre: 'W-CON-E2E-01 la paginacion numerica marca la actual y cambia de pagina (iswc-page-change)',
    categoria: 'what',
    timeoutMs: 90000,
    async correr({ expect }) {
      const pag = pagina!;
      const numeros = pag.locator('#pag-numeros iswc-button.pagina');
      const cuantos = await numeros.count();
      expect('pinta un boton por pagina', cuantos === 12, `botones: ${cuantos}`);
      const actual = await pag.locator('#pag-numeros iswc-button[aria-current="page"]').first().textContent();
      expect('marca la pagina actual', (actual ?? '').trim() === '3', `actual: ${String(actual)}`);
      await numeros.nth(4).click();
      await pag.waitForTimeout(300);
      const log = await logOf(pag);
      expect('emite iswc-page-change con la pagina 5', log.includes('iswc-page-change {"page":5}'), log);
      const pagina5 = await pag.locator('#pag-numeros').getAttribute('page');
      expect('el atributo page sigue al clic', pagina5 === '5', `page=${String(pagina5)}`);
    },
  },
  {
    nombre: 'W-CON-E2E-02 el modo range resume las filas y el alias iswc-pager es la misma pieza en prev-next',
    categoria: 'what',
    timeoutMs: 90000,
    async correr({ expect }) {
      const pag = pagina!;
      const resumen = (await pag.locator('#pag-rango .rango-texto').textContent()) ?? '';
      expect('el resumen dice el rango y el total', /1\D+30\D+106/.test(resumen), `resumen: ${resumen}`);
      const modo = await pag.locator('#pager-alias').getAttribute('mode');
      expect('el alias queda en prev-next', modo === 'prev-next', `mode=${String(modo)}`);
      const herencia = await inheritsOf(pag, 'iswc-pager', 'iswc-pagination');
      expect('el alias hereda de la pieza canonica', herencia, 'iswc-pager no hereda de iswc-pagination');
      const titulos = await pag.locator('#pager-alias .title').allTextContents();
      expect('el alias pinta los dos titulos', titulos.join('|') === 'Instalacion|Componentes', titulos.join('|'));
    },
  },
  {
    nombre: 'W-CON-E2E-03 el modo prev-next emite iswc-pager-navigate con el lado pulsado',
    categoria: 'what',
    timeoutMs: 90000,
    async correr({ expect }) {
      const pag = pagina!;
      await pag.locator('#pag-hoja .side.next').click();
      await pag.waitForTimeout(300);
      const log = await logOf(pag);
      expect('emite iswc-pager-navigate hacia next', log.includes('iswc-pager-navigate {"direction":"next","href":""}'), log);
    },
  },
  {
    nombre: 'W-CON-E2E-04 el progreso es una pieza: anillo, barra y el alias iswc-progress-bar',
    categoria: 'what',
    timeoutMs: 90000,
    async correr({ expect }) {
      const pag = pagina!;
      const visible = (sel: string, parte: string) => pag.locator(sel).evaluate((el, p) => {
        const nodo = el.shadowRoot?.querySelector(`[part="${p}"]`) as HTMLElement | null;
        return nodo ? { oculto: nodo.hidden, valor: nodo.getAttribute('aria-valuenow') } : null;
      }, parte);
      const anillo = await visible('#prog-anillo', 'progress-ring');
      expect('el anillo se ve con su valor', anillo?.oculto === false && anillo.valor === '40', JSON.stringify(anillo));
      const barra = await visible('#prog-barra', 'progress-bar');
      expect('la barra se ve con su valor', barra?.oculto === false && barra.valor === '65', JSON.stringify(barra));
      const alias = await visible('#prog-alias', 'progress-bar');
      expect('el alias pinta la barra', alias?.oculto === false && alias.valor === '80', JSON.stringify(alias));
      const forma = await pag.locator('#prog-alias').getAttribute('shape');
      expect('el alias fija la forma bar', forma === 'bar', `shape=${String(forma)}`);
      const herencia = await inheritsOf(pag, 'iswc-progress-bar', 'iswc-progress-ring');
      expect('el alias hereda de la pieza canonica', herencia, 'iswc-progress-bar no hereda de iswc-progress-ring');
    },
  },
  {
    nombre: 'W-CON-E2E-05 la identidad es una pieza: el avatar saca las iniciales y la persona lo monta',
    categoria: 'what',
    timeoutMs: 90000,
    async correr({ expect }) {
      const pag = pagina!;
      const iniciales = await pag.locator('#avatar').evaluate((el) => el.shadowRoot?.querySelector('[part="initials"]')?.textContent ?? '');
      expect('el avatar pinta las iniciales del nombre', iniciales.trim() === 'AR', `iniciales: ${iniciales}`);
      const internal = await pag.locator('#persona').evaluate((el) => {
        const av = el.shadowRoot?.querySelector('iswc-avatar');
        return av ? (av.shadowRoot?.querySelector('[part="initials"]')?.textContent ?? '') : null;
      });
      expect('la persona monta el avatar con las mismas iniciales', internal?.trim() === 'AR', `interno: ${String(internal)}`);
    },
  },
  {
    nombre: 'W-CON-E2E-06 la persona toma sus datos en ingles y sigue leyendo los viejos (alias)',
    categoria: 'what',
    timeoutMs: 90000,
    async correr({ expect }) {
      const pag = pagina!;
      const datos = await pag.evaluate(() => {
        const leer = (el: Element): { nombre: string; detalle: string } => {
          const sombra = (el as HTMLElement).shadowRoot;
          return {
            nombre: (sombra?.querySelector('[part="name"]')?.textContent ?? '').trim(),
            detalle: (sombra?.querySelector('[part="detail"]')?.textContent ?? '').trim(),
          };
        };
        const nuevo = document.createElement('iswc-person');
        nuevo.setAttribute('name', 'Ana Gestora');
        nuevo.setAttribute('username', 'ana');
        nuevo.setAttribute('detail', 'Gestora');
        const viejo = document.createElement('iswc-person');
        viejo.setAttribute('nombre', 'Luis Vega');
        viejo.setAttribute('usuario', 'luis');
        viejo.setAttribute('detalle', 'Cajero');
        const ambos = document.createElement('iswc-person');
        ambos.setAttribute('nombre', 'Nombre viejo');
        ambos.setAttribute('name', 'Nombre nuevo');
        ambos.setAttribute('detalle', 'Detalle viejo');
        ambos.setAttribute('detail', 'Detalle nuevo');
        const caja = document.createElement('div');
        caja.append(nuevo, viejo, ambos);
        document.body.appendChild(caja);
        return { nuevo: leer(nuevo), viejo: leer(viejo), ambos: leer(ambos) };
      });
      expect('la persona muestra el nombre en ingles', datos.nuevo.nombre === 'Ana Gestora', JSON.stringify(datos.nuevo));
      expect('la persona muestra el detalle en ingles', datos.nuevo.detalle === 'Gestora', JSON.stringify(datos.nuevo));
      expect('la persona sigue leyendo el nombre viejo', datos.viejo.nombre === 'Luis Vega', JSON.stringify(datos.viejo));
      expect('la persona sigue leyendo el detalle viejo', datos.viejo.detalle === 'Cajero', JSON.stringify(datos.viejo));
      expect('el nombre canonico gana al viejo', datos.ambos.nombre === 'Nombre nuevo', JSON.stringify(datos.ambos));
      expect('el detalle canonico gana al viejo', datos.ambos.detalle === 'Detalle nuevo', JSON.stringify(datos.ambos));
    },
  },
], {
  antes: async () => {
    // Servidor PROPIO (puerto libre): el del gate puede ser el de otro agente en la misma maquina.
    const espejo = await prepareMirror();
    const ac = new AbortController();
    const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, serveForTheTests(espejo, Root.pathname));
    const base = `http://127.0.0.1:${srv.addr.port}/`;
    servidor = { base, apagar: async () => { ac.abort(); await srv.finished.catch(() => {}); } };
    navegador = await launchBrowser();
    pagina = await navegador.newPage();
    if (espejo) await enrutarCdn(pagina, espejo, base);
    const failures: string[] = [];
    pagina.on('pageerror', (e) => failures.push(`pageerror: ${e.message}`));
    await pagina.goto(new URL(PAGINA, base).href, { waitUntil: 'load' });
    await pagina.waitForSelector('html[data-consolidaciones-listo]', { timeout: 30000 });
    if (failures.length) throw new Error(failures.join(' | '));
  },
  despues: async () => {
    await navegador?.close();
    await servidor?.apagar();
  },
});
