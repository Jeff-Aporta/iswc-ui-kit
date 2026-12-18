// @contexto INDICE.md · agents/skills/README.md
// offline-indicator.test.ts — e2e de `<iswc-offline-indicator>`: el estado de conexion (en linea, caida o forzado) y
// el aviso del riesgo de perder informacion. La pagina de prueba es `view/offline-indicator/index.html`: siembra el
// estado con el motor de DER (la base de datos del navegador).
//
//   W-OFI-01  la pastilla muestra el estado de conexion de cada variante.
//   W-OFI-02  el aviso de riesgo sale cuando no hay conexion y hay pendientes.
//   W-OFI-03  sin conexion y sin pendientes NO hay aviso (no se pierde nada).
//   W-OFI-04  el estado se recuerda en la base de datos del navegador.
//   W-OFI-05  el boton de modo avion pone y quita el modo avion (y avisa).
//   W-OFI-06  el aviso propio (el slot) sustituye al texto del componente.
//   W-OFI-07  el estado que pone la app se recuerda en la base de datos del navegador.
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/offline-indicator/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** El texto de un nodo del shadow (si esta oculto, no cuenta). */
async function texto(selector: string, clase: string): Promise<string> {
  return pagina!.evaluate(([sel, nom]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodo = el?.shadowRoot?.querySelector(`.${nom}`) as HTMLElement | null;
    if (!nodo || nodo.hidden) return '';
    return nodo.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }, [selector, clase]);
}

/** El texto del aviso: el del slot si lo hay, y si no el que pone el componente. */
async function aviso(selector: string): Promise<string> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const slot = el?.shadowRoot?.querySelector('slot[name="aviso"]') as HTMLSlotElement | null;
    if (!slot) return '';
    const proyectado = slot.assignedNodes({ flatten: true }).map((nodo) => nodo.textContent?.trim() ?? '').join(' ').trim();
    return proyectado || slot.textContent?.replace(/\s+/g, ' ').trim() || '';
  }, selector);
}

/** El estado que se ve (el atributo del shadow). */
async function estado(selector: string): Promise<string> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    return el?.shadowRoot?.querySelector('.base')?.getAttribute('data-estado') ?? '';
  }, selector);
}

/** Pulsa el boton de modo avion del shadow. */
async function alternarAvion(selector: string): Promise<void> {
  await pagina!.evaluate((sel) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const boton = el?.shadowRoot?.querySelector('button.forzar') as HTMLButtonElement | null;
    boton?.click();
  }, selector);
  await pagina!.waitForTimeout(300);
}

/** Las anotaciones del registro de la pagina. */
async function registro(): Promise<string[]> {
  return pagina!.evaluate(() => Array.from(document.querySelectorAll('#log li')).map((li) => li.textContent ?? ''));
}

export default definirPruebas([
  {
    nombre: 'W-OFI-01 la pastilla muestra el estado de conexion de cada variante',
    categoria: 'what',
    async correr({ expect }) {
      expect('el de en linea dice en linea', (await texto('#en-linea', 'etiqueta')).includes('En línea'), `texto="${await texto('#en-linea', 'etiqueta')}"`);
      expect('el de la caida dice sin conexion', (await texto('#caida', 'etiqueta')).includes('Sin conexión'), `texto="${await texto('#caida', 'etiqueta')}"`);
      expect('el del modo avion dice modo avion', (await texto('#avion', 'etiqueta')).includes('Modo avión'), `texto="${await texto('#avion', 'etiqueta')}"`);
      expect('el estado de la caida es offline', (await estado('#caida')) === 'offline', `estado="${await estado('#caida')}"`);
      expect('el estado del modo avion es forced', (await estado('#avion')) === 'forced', `estado="${await estado('#avion')}"`);
      expect('el numero de pendientes se ve', (await texto('#caida', 'pendientes')).includes('2'), `texto="${await texto('#caida', 'pendientes')}"`);
    },
  },
  {
    nombre: 'W-OFI-02 el aviso de riesgo sale cuando no hay conexion y hay pendientes',
    categoria: 'what',
    async correr({ expect }) {
      const caida = await aviso('#caida');
      expect('la caida avisa del riesgo', caida.includes('pueden perderse'), `aviso="${caida}"`);
      const avion = await aviso('#avion');
      expect('el modo avion avisa del riesgo', avion.includes('no sincroniza'), `aviso="${avion}"`);
    },
  },
  {
    nombre: 'W-OFI-03 sin conexion y sin pendientes no hay aviso',
    categoria: 'what',
    async correr({ expect }) {
      expect('en linea no hay aviso', (await aviso('#en-linea')) === '', `aviso="${await aviso('#en-linea')}"`);
      expect('el aviso esta oculto', (await texto('#en-linea', 'aviso')) === '', `aviso="${await texto('#en-linea', 'aviso')}"`);
      const pendientes = await texto('#en-linea', 'pendientes');
      expect('en linea no hay pendientes', pendientes === '', `pendientes="${pendientes}"`);
    },
  },
  {
    nombre: 'W-OFI-04 el estado se recuerda en la base de datos del navegador',
    categoria: 'what',
    async correr({ expect }) {
      expect('el indicador guardado sale en caida', (await estado('#guardado')) === 'offline', `estado="${await estado('#guardado')}"`);
      const filas = await pagina!.evaluate(async () => {
        const leer = (globalThis as unknown as { leerConexionDemo?: () => Promise<Record<string, unknown>[]> }).leerConexionDemo;
        return leer ? await leer() : [];
      });
      expect('la base de datos tiene la fila del estado', filas.length === 1, `filas=${filas.length}`);
      expect('la fila guardada esta en caida', filas[0]?.['estado'] === 'offline', `estado="${filas[0]?.['estado'] ?? ''}"`);
      expect('la fila guardada tiene los pendientes', Number(filas[0]?.['pendientes']) === 3, `pendientes="${filas[0]?.['pendientes'] ?? ''}"`);
      const log = await registro();
      expect('el indicador avisa de la carga', log.some((linea) => linea.includes('carga: estado=offline')), `log="${log.join(' | ')}"`);
    },
  },
  {
    nombre: 'W-OFI-05 el boton de modo avion pone y quita el modo avion',
    categoria: 'what',
    async correr({ expect }) {
      await alternarAvion('#en-linea');
      expect('el boton pone el modo avion', (await estado('#en-linea')) === 'forced', `estado="${await estado('#en-linea')}"`);
      const log = await registro();
      expect('el cambio avisa', log.some((linea) => linea.includes('cambio: estado=forced')), `log="${log.join(' | ')}"`);
      await alternarAvion('#en-linea');
      expect('el boton quita el modo avion', (await estado('#en-linea')) === 'online', `estado="${await estado('#en-linea')}"`);
    },
  },
  {
    nombre: 'W-OFI-06 el aviso propio (el slot) sustituye al texto del componente',
    categoria: 'what',
    async correr({ expect }) {
      const propio = await aviso('#con-aviso');
      expect('sale el texto de la app', propio.includes('se guardan en el dispositivo'), `aviso="${propio}"`);
    },
  },
  {
    nombre: 'W-OFI-07 el estado que pone la app se recuerda en la base de datos',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.evaluate(() => {
        const el = document.querySelector('#propio') as (HTMLElement & Record<string, unknown>) | null;
        if (!el) return;
        el['pendientes'] = 6;
      });
      await pagina!.waitForTimeout(600);
      const filas = await pagina!.evaluate(async () => {
        const leer = (globalThis as unknown as { leerConexionPropiaDemo?: () => Promise<Record<string, unknown>[]> }).leerConexionPropiaDemo;
        return leer ? await leer() : [];
      });
      expect('la base guarda los pendientes que puso la app', Number(filas[0]?.['pendientes']) === 6, `pendientes="${filas[0]?.['pendientes'] ?? ''}"`);
      const pendientes = await texto('#propio', 'pendientes');
      expect('la pastilla muestra los pendientes nuevos', pendientes.includes('6'), `texto="${pendientes}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-offline-indicator-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(600);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
