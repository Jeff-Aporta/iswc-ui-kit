// @contexto INDICE.md · agents/skills/README.md
// integration-catalog.test.ts — e2e de `<iswc-integration-catalog>`: el catálogo de integraciones filtrable por pais,
// por categoria y por estado, con la ficha de cada integracion. La pagina de prueba es
// `view/integration-catalog/index.html`: siembra las integraciones con el motor de DER (la base de datos del
// navegador).
//
//   W-INC-01  el catalogo muestra una ficha por integracion (con el proveedor y el estado).
//   W-INC-02  el filtro por pais deja solo las integraciones de ese pais.
//   W-INC-03  el filtro por categoria deja solo las de esa categoria.
//   W-INC-04  el filtro por estado deja solo las de ese estado.
//   W-INC-05  los filtros son acumulativos (pais y estado a la vez).
//   W-INC-06  elegir una ficha avisa de la integracion elegida.
//   W-INC-07  sin integraciones avisa, y con un filtro que no deja nada avisa que ninguna lo pasa.
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/integration-catalog/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Las fichas que se ven (el id de cada integracion). */
async function fichas(selector: string): Promise<string[]> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    return Array.from(el?.shadowRoot?.querySelectorAll('li.ficha') ?? []).map((nodo) => (nodo as HTMLElement).dataset['id'] ?? '');
  }, selector);
}

/** El proveedor de cada ficha que se ve. */
async function proveedores(selector: string): Promise<string[]> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    return Array.from(el?.shadowRoot?.querySelectorAll('.proveedor') ?? []).map((nodo) => (nodo.textContent ?? '').trim());
  }, selector);
}

/** El texto de un nodo del shadow (si esta oculto, no cuenta). */
async function texto(selector: string, clase: string): Promise<string> {
  return pagina!.evaluate(([sel, nom]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodo = el?.shadowRoot?.querySelector(`.${nom}`) as HTMLElement | null;
    if (!nodo || nodo.hidden) return '';
    return nodo.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }, [selector, clase]);
}

/** Elige un valor de uno de los filtros (la lista del shadow). */
async function filtrar(selector: string, campo: string, valor: string): Promise<void> {
  await pagina!.evaluate(([sel, id, nuevo]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodo = el?.shadowRoot?.querySelector(`#${id}`) as HTMLSelectElement | null;
    if (!nodo) return;
    nodo.value = nuevo as string;
    nodo.dispatchEvent(new Event('change', { bubbles: true }));
  }, [selector, campo, valor]);
  await pagina!.waitForTimeout(200);
}

/** Pone un filtro por la propiedad (sin pasar por la lista). */
async function ponerFiltro(selector: string, campo: string, valor: string): Promise<void> {
  await pagina!.evaluate(([sel, nombre, nuevo]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & Record<string, unknown>) | null;
    if (!el) return;
    el[nombre as string] = nuevo as string;
  }, [selector, campo, valor]);
  await pagina!.waitForTimeout(200);
}

/** Elige una ficha (la primera que se ve). */
async function elegirFicha(selector: string): Promise<void> {
  await pagina!.evaluate((sel) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const tarjeta = el?.shadowRoot?.querySelector('iswc-card') as HTMLElement | null;
    tarjeta?.click();
  }, selector);
  await pagina!.waitForTimeout(300);
}

/** Las anotaciones del registro de la pagina. */
async function registro(): Promise<string[]> {
  return pagina!.evaluate(() => Array.from(document.querySelectorAll('#log li')).map((li) => li.textContent ?? ''));
}

export default definirPruebas([
  {
    nombre: 'W-INC-01 el catalogo muestra una ficha por integracion',
    categoria: 'what',
    async correr({ expect }) {
      const ids = await fichas('#catalogo');
      expect('hay una ficha por integracion', ids.length === 6, `fichas=${ids.length}`);
      expect('la primera ficha es la de Rappi', ids[0] === 'INT-01', `ids="${ids.join(',')}"`);
      const nombres = await proveedores('#catalogo');
      expect('la ficha lleva el nombre del proveedor', nombres.includes('Mercado Pago'), `nombres="${nombres.join(' | ')}"`);
      const conteo = await texto('#catalogo', 'conteo');
      expect('el conteo dice cuantas se ven de cuantas hay', conteo.includes('6 de 6'), `conteo="${conteo}"`);
    },
  },
  {
    nombre: 'W-INC-02 el filtro por pais deja solo las de ese pais',
    categoria: 'what',
    async correr({ expect }) {
      await filtrar('#catalogo', 'filtro-pais', 'CO');
      const ids = await fichas('#catalogo');
      expect('el filtro deja tres fichas', ids.length === 3, `fichas=${ids.length}`);
      expect('el filtro deja las de Colombia', ids.join(',') === 'INT-01,INT-02,INT-03', `ids="${ids.join(',')}"`);
      const conteo = await texto('#catalogo', 'conteo');
      expect('el conteo avisa del filtro', conteo.includes('3 de 6'), `conteo="${conteo}"`);
      const log = await registro();
      expect('el filtro avisa', log.some((linea) => linea.includes('filtra: pais=CO')), `log="${log.join(' | ')}"`);
      await filtrar('#catalogo', 'filtro-pais', '');
    },
  },
  {
    nombre: 'W-INC-03 el filtro por categoria deja solo las de esa categoria',
    categoria: 'what',
    async correr({ expect }) {
      await filtrar('#catalogo', 'filtro-categoria', 'delivery');
      const ids = await fichas('#catalogo');
      expect('el filtro deja las de delivery', ids.join(',') === 'INT-01,INT-04', `ids="${ids.join(',')}"`);
      await filtrar('#catalogo', 'filtro-categoria', '');
    },
  },
  {
    nombre: 'W-INC-04 el filtro por estado deja solo las de ese estado',
    categoria: 'what',
    async correr({ expect }) {
      await filtrar('#catalogo', 'filtro-estado', 'error');
      const ids = await fichas('#catalogo');
      expect('el filtro deja las que tienen error', ids.join(',') === 'INT-03', `ids="${ids.join(',')}"`);
      await filtrar('#catalogo', 'filtro-estado', '');
    },
  },
  {
    nombre: 'W-INC-05 los filtros son acumulativos',
    categoria: 'what',
    async correr({ expect }) {
      await filtrar('#filtrado', 'filtro-estado', 'activa');
      const ids = await fichas('#filtrado');
      expect('con pais y estado solo queda la que pasa los dos', ids.join(',') === 'INT-01', `ids="${ids.join(',')}"`);
      await filtrar('#filtrado', 'filtro-estado', '');
    },
  },
  {
    nombre: 'W-INC-06 elegir una ficha avisa de la integracion elegida',
    categoria: 'what',
    async correr({ expect }) {
      await elegirFicha('#catalogo');
      const log = await registro();
      expect('el registro avisa de la integracion elegida', log.some((linea) => linea.includes('elige: Rappi (CO)')), `log="${log.join(' | ')}"`);
    },
  },
  {
    nombre: 'W-INC-07 sin integraciones avisa, y con un filtro que no deja nada tambien',
    categoria: 'what',
    async correr({ expect }) {
      const vacio = await texto('#vacio', 'vacio');
      expect('el catalogo vacio avisa que no hay integraciones', vacio.includes('No hay integraciones'), `vacio="${vacio}"`);
      await ponerFiltro('#vacio', 'pais', 'CO');
      const filtrado = await texto('#vacio', 'vacio');
      expect('con un filtro que no deja nada avisa que ninguna lo pasa', filtrado.includes('Ninguna integración'), `vacio="${filtrado}"`);
      await ponerFiltro('#vacio', 'pais', '');
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-integration-catalog-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(600);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
