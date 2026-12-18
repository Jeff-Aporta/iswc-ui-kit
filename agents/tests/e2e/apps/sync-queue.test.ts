// @contexto INDICE.md · agents/skills/README.md
// sync-queue.test.ts — e2e de `<iswc-sync-queue>`: la cola muestra lo pendiente de sincronizar en ORDEN DE
// SALIDA (el primero sale primero), el que fallo sale con su error y con el boton de reintentar, y el reintento
// lo devuelve al final de la cola y suma un intento. La pagina de prueba es `view/sync-queue/index.html`: siembra
// los pendientes con el motor de DER (la base de datos del navegador).
//
//   W-SQE-01  la pagina muestra los pendientes de la base en orden de salida.
//   W-SQE-02  el que fallo sale con su error y con el boton de reintentar.
//   W-SQE-03  reintentar devuelve el pendiente al final de la cola, suma un intento y avisa.
//   W-SQE-04  sin nada pendiente la cola avisa que todo esta sincronizado.
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/sync-queue/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Los pendientes de la cola (el id, el estado, la posicion y los intentos). */
async function cola(selector: string): Promise<{ id: string; estado: string; posicion: string; intentos: string; error: string; reintentar: boolean }[]> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = el?.shadowRoot;
    if (!sombra) return [];
    return Array.from(sombra.querySelectorAll('.item')).map((item) => {
      const boton = item.querySelector('.reintentar') as HTMLElement | null;
      return {
        id: item.getAttribute('data-id') ?? '',
        estado: item.getAttribute('data-estado') ?? '',
        posicion: item.querySelector('.posicion')?.textContent?.trim() ?? '',
        intentos: item.querySelector('.intentos')?.textContent?.trim() ?? '',
        error: item.querySelector('.error')?.textContent?.trim() ?? '',
        reintentar: !!boton && !boton.hasAttribute('hidden'),
      };
    });
  }, selector);
}

/** El conteo de la cabecera (cuantos pendientes hay y cuantos con error). */
async function conteo(selector: string): Promise<string> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    return el?.shadowRoot?.querySelector('.conteo')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }, selector);
}

/** El aviso de cola vacia (si esta oculto, no cuenta). */
async function vacio(selector: string): Promise<string> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodo = el?.shadowRoot?.querySelector('.vacio') as HTMLElement | null;
    if (!nodo || nodo.hidden) return '';
    const aviso = nodo.querySelector('iswc-empty-state') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const titulo = aviso?.shadowRoot?.querySelector('.titulo')?.textContent?.trim() ?? '';
    const texto = aviso?.shadowRoot?.querySelector('.texto')?.textContent?.trim() ?? '';
    return `${titulo} ${texto}`.replace(/\s+/g, ' ').trim();
  }, selector);
}

/** Las anotaciones del registro de la pagina. */
async function registro(): Promise<string[]> {
  return pagina!.evaluate(() => Array.from(document.querySelectorAll('#log li')).map((li) => li.textContent ?? ''));
}

/** Vuelve a sembrar la cola y a cargarla (el estado como estaba antes del caso). */
async function reiniciarCola(selector: string): Promise<void> {
  await pagina!.evaluate(async (sel) => {
    const sembrar = (globalThis as unknown as { sembrarSync?: () => Promise<void> }).sembrarSync;
    if (sembrar) await sembrar();
    const el = document.querySelector(sel as string) as (HTMLElement & { reload?: () => Promise<void> }) | null;
    await el?.reload?.();
  }, selector);
  await pagina!.waitForTimeout(500);
}

/** Pica el boton de reintentar de un pendiente. */
async function reintentar(selector: string, id: string): Promise<void> {
  await pagina!.evaluate(([sel, codigo]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const boton = el?.shadowRoot?.querySelector(`.item[data-id="${codigo}"] .reintentar`) as HTMLElement | null;
    boton?.click();
  }, [selector, id]);
  await pagina!.waitForTimeout(500);
}

export default definirPruebas([
  {
    nombre: 'W-SQE-01 la pagina muestra los pendientes de la base en orden de salida',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await cola('#principal');
      expect('hay tres pendientes', lista.length === 3, `pendientes=${lista.length}`);
      expect('sale primero el mas viejo', lista[0]?.id === 'S-1', `id="${lista[0]?.id ?? ''}"`);
      expect('sale el segundo el que le sigue', lista[1]?.id === 'S-2', `id="${lista[1]?.id ?? ''}"`);
      expect('sale el ultimo el mas nuevo', lista[2]?.id === 'S-3', `id="${lista[2]?.id ?? ''}"`);
      expect('la posicion se ve', lista[0]?.posicion === '1', `posicion="${lista[0]?.posicion ?? ''}"`);
      expect('sale el numero de intentos', (lista[0]?.intentos ?? '').length > 0, 'sin intentos');
      const cuenta = await conteo('#principal');
      expect('el conteo cuenta los pendientes', cuenta.includes('3 pendientes'), `conteo="${cuenta}"`);
      expect('el conteo avisa de los que fallaron', cuenta.includes('1 con error'), `conteo="${cuenta}"`);
    },
  },
  {
    nombre: 'W-SQE-02 el que fallo sale con su error y con el boton de reintentar',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await cola('#principal');
      const fallo = lista.find((item) => item.id === 'S-3');
      expect('el que fallo sale con error', fallo?.estado === 'error', `estado="${fallo?.estado ?? ''}"`);
      expect('el que fallo dice su mensaje', (fallo?.error ?? '').includes('La pasarela no respondio'), `error="${fallo?.error ?? ''}"`);
      expect('el que fallo tiene boton de reintentar', fallo?.reintentar === true, 'sin boton');
      expect('los que estan a la espera no tienen boton', lista.filter((item) => item.estado === 'pendiente').every((item) => !item.reintentar), 'alguno lo tiene');
      expect('el que fallo lleva sus intentos', (fallo?.intentos ?? '').includes('2'), `intentos="${fallo?.intentos ?? ''}"`);
    },
  },
  {
    nombre: 'W-SQE-03 reintentar devuelve el pendiente al final de la cola, suma un intento y avisa',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciarCola('#principal');
      await reintentar('#principal', 'S-3');
      const lista = await cola('#principal');
      expect('el reintentado queda al final', lista[lista.length - 1]?.id === 'S-3', `ultimo="${lista[lista.length - 1]?.id ?? ''}"`);
      expect('los demas no se mueven', lista[0]?.id === 'S-1' && lista[1]?.id === 'S-2', 'se movieron');
      expect('el reintentado queda a la espera', lista[lista.length - 1]?.estado === 'pendiente', `estado="${lista[lista.length - 1]?.estado ?? ''}"`);
      expect('el reintentado suma un intento', (lista[lista.length - 1]?.intentos ?? '').includes('3'), `intentos="${lista[lista.length - 1]?.intentos ?? ''}"`);
      expect('el reintentado ya no tiene boton', lista[lista.length - 1]?.reintentar === false, 'lo tiene');
      const log = await registro();
      expect('el reintento avisa', log.some((linea) => linea.includes('reintento: S-3') && linea.includes('3 intentos')), `log="${log.join(' | ')}"`);
      const cuenta = await conteo('#principal');
      expect('el conteo ya no dice que hay errores', !cuenta.includes('con error'), `conteo="${cuenta}"`);
    },
  },
  {
    nombre: 'W-SQE-04 sin nada pendiente la cola avisa que todo esta sincronizado',
    categoria: 'what',
    async correr({ expect }) {
      const aviso = await vacio('#vacio');
      expect('la cola vacia avisa', aviso.includes('Todo sincronizado'), `aviso="${aviso}"`);
      const deProps = await cola('#props');
      expect('la cola de las propiedades sale', deProps.length === 2, `pendientes=${deProps.length}`);
      expect('la cola de las propiedades va en orden de salida', deProps[0]?.id === 'P-1', `id="${deProps[0]?.id ?? ''}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-sync-queue-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(800);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
