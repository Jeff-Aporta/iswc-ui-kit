// @contexto INDICE.md · agents/skills/README.md
// fiscal-document-list.test.ts — e2e de `<iswc-fiscal-document-list>`: el historial muestra los documentos (el folio,
// el tipo, la fecha, el estado y el importe) y los filtra por fecha, por tipo y por estado. La pagina de prueba es
// `view/fiscal-document-list/index.html`: siembra los documentos con el motor de DER (la base de datos del navegador).
//
//   W-FDLE-01  la pagina muestra los documentos de la base, del mas reciente al mas viejo.
//   W-FDLE-02  el filtro de fecha deja solo los documentos del rango.
//   W-FDLE-03  el filtro de tipo y el de estado dejan solo los documentos que se piden.
//   W-FDLE-04  picar un folio avisa del documento.
//   W-FDLE-05  el historial vacio avisa y el pie suma lo que se ve.
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/fiscal-document-list/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Las filas de un componente (el folio, el tipo, la fecha, el estado y el importe). */
async function filas(selector: string): Promise<{ folio: string; tipo: string; fecha: string; estado: string; total: string }[]> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = el?.shadowRoot;
    if (!sombra) return [];
    return Array.from(sombra.querySelectorAll('.fila')).map((fila) => ({
      folio: fila.getAttribute('data-folio') ?? '',
      tipo: fila.querySelector('.tipo')?.textContent?.trim() ?? '',
      fecha: fila.querySelector('.fecha')?.textContent?.trim() ?? '',
      estado: fila.querySelector('.estado')?.textContent?.trim() ?? '',
      total: fila.querySelector('.total')?.textContent?.trim() ?? '',
    }));
  }, selector);
}

/** El resumen del historial (cuantos documentos hay y cuantos se ven). */
async function resumen(selector: string): Promise<string> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    return el?.shadowRoot?.querySelector('.resumen')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }, selector);
}

/** La suma del pie (los importes de lo que se ve). */
async function pie(selector: string): Promise<string> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    return el?.shadowRoot?.querySelector('.pie-total')?.getAttribute('data-total') ?? '';
  }, selector);
}

/** El texto del aviso de lista vacia (si esta oculto, no cuenta). */
async function vacio(selector: string): Promise<string> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodo = el?.shadowRoot?.querySelector('.vacio') as HTMLElement | null;
    if (!nodo || nodo.hidden) return '';
    return nodo.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }, selector);
}

/** El valor de un control del filtro (la fecha o la lista). */
async function valorFiltro(selector: string, control: string): Promise<string> {
  return pagina!.evaluate(([sel, id]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodo = el?.shadowRoot?.querySelector(`#${id}`) as HTMLInputElement | null;
    return nodo?.value ?? '';
  }, [selector, control]);
}

/** Cambia el valor de un control del filtro (la fecha o la lista) y avisa. */
async function cambiarFiltro(selector: string, control: string, valor: string): Promise<void> {
  await pagina!.evaluate(([sel, id, nuevo]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodo = el?.shadowRoot?.querySelector(`#${id}`) as HTMLInputElement | null;
    if (!nodo) return;
    nodo.value = nuevo as string;
    nodo.dispatchEvent(new Event('change', { bubbles: true }));
  }, [selector, control, valor]);
  await pagina!.waitForTimeout(250);
}

/** Quita los filtros (el boton de limpiar). */
async function limpiar(selector: string): Promise<void> {
  await pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const boton = el?.shadowRoot?.querySelector('.limpiar') as HTMLButtonElement | null;
    boton?.click();
  }, selector);
  await pagina!.waitForTimeout(250);
}

/** Las anotaciones del registro de la pagina. */
async function registro(): Promise<string[]> {
  return pagina!.evaluate(() => Array.from(document.querySelectorAll('#log li')).map((li) => li.textContent ?? ''));
}

export default definirPruebas([
  {
    nombre: 'W-FDLE-01 la pagina muestra los documentos de la base, del mas reciente al mas viejo',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await filas('#principal');
      expect('hay cuatro documentos', lista.length === 4, `filas=${lista.length}`);
      expect('el primero es el mas reciente', lista[0]?.folio === 'F-004', `folio="${lista[0]?.folio ?? ''}"`);
      expect('el ultimo es el mas viejo', lista[3]?.folio === 'F-001', `folio="${lista[3]?.folio ?? ''}"`);
      expect('sale el tipo del documento', lista[0]?.tipo === 'Factura electronica', `tipo="${lista[0]?.tipo ?? ''}"`);
      expect('sale la fecha de emision', lista[0]?.fecha === '2026-12-13 09:05', `fecha="${lista[0]?.fecha ?? ''}"`);
      expect('sale el estado del documento', lista[1]?.estado === 'emitido', `estado="${lista[1]?.estado ?? ''}"`);
      expect('sale el importe del documento', (lista[0]?.total ?? '').includes('25.000'), `total="${lista[0]?.total ?? ''}"`);
      const cuenta = await resumen('#principal');
      expect('el resumen cuenta los documentos', cuenta.includes('4 documentos'), `resumen="${cuenta}"`);
    },
  },
  {
    nombre: 'W-FDLE-02 el filtro de fecha deja solo los documentos del rango',
    categoria: 'what',
    async correr({ expect }) {
      await limpiar('#principal');
      await cambiarFiltro('#principal', 'desde', '2026-12-12');
      let lista = await filas('#principal');
      expect('el filtro deja los dos ultimos', lista.length === 2, `filas=${lista.length}`);
      expect('el primero es el del dia', lista[0]?.folio === 'F-004', `folio="${lista[0]?.folio ?? ''}"`);
      const control = await valorFiltro('#principal', 'desde');
      expect('el control de fecha queda con el valor', control === '2026-12-12', `valor="${control}"`);
      const log = await registro();
      expect('el filtro avisa de lo que se ve', log.some((linea) => linea.includes('filtro:') && linea.includes('2 visibles')), `log="${log.join(' | ')}"`);
      await limpiar('#principal');
      lista = await filas('#principal');
      expect('limpiar devuelve los cuatro', lista.length === 4, `filas=${lista.length}`);
    },
  },
  {
    nombre: 'W-FDLE-03 el filtro de tipo y el de estado dejan solo los documentos que se piden',
    categoria: 'what',
    async correr({ expect }) {
      await limpiar('#principal');
      await cambiarFiltro('#principal', 'tipo', 'Nota de credito');
      let lista = await filas('#principal');
      expect('el filtro de tipo deja la nota de credito', lista.length === 1, `filas=${lista.length}`);
      expect('la que queda es la nota de credito', lista[0]?.folio === 'F-002', `folio="${lista[0]?.folio ?? ''}"`);
      await limpiar('#principal');
      await cambiarFiltro('#principal', 'estado', 'anulado');
      lista = await filas('#principal');
      expect('el filtro de estado deja el anulado', lista.length === 1, `filas=${lista.length}`);
      expect('la que queda es la anulada', lista[0]?.folio === 'F-002', `folio="${lista[0]?.folio ?? ''}"`);
      await limpiar('#principal');
      const listaFinal = await filas('#principal');
      expect('limpiar devuelve los cuatro', listaFinal.length === 4, `filas=${listaFinal.length}`);
    },
  },
  {
    nombre: 'W-FDLE-04 picar un folio avisa del documento',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.evaluate(() => {
        const el = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const boton = el?.shadowRoot?.querySelector('.folio-boton') as HTMLButtonElement | null;
        boton?.click();
      });
      await pagina!.waitForTimeout(300);
      const log = await registro();
      expect('la seleccion avisa del folio', log.some((linea) => linea.includes('selecciona: F-004')), `log="${log.join(' | ')}"`);
      expect('la seleccion avisa del estado', log.some((linea) => linea.includes('selecciona: F-004 · pendiente')), `log="${log.join(' | ')}"`);
    },
  },
  {
    nombre: 'W-FDLE-05 el historial vacio avisa y el pie suma lo que se ve',
    categoria: 'what',
    async correr({ expect }) {
      const aviso = await vacio('#vacio');
      expect('el historial que no hay avisa', aviso.includes('No hay documentos fiscales'), `aviso="${aviso}"`);
      const avisoFiltro = await vacio('#filtrado');
      expect('el historial filtrado avisa de los filtros', avisoFiltro.includes('No hay documentos con estos filtros'), `aviso="${avisoFiltro}"`);
      const suma = await pie('#principal');
      expect('el pie suma los cuatro importes', suma === '214080', `suma="${suma}"`);
      await limpiar('#principal');
      await cambiarFiltro('#principal', 'estado', 'anulado');
      const sumaFiltrada = await pie('#principal');
      expect('el pie suma solo lo que se ve', sumaFiltrada === '45000', `suma="${sumaFiltrada}"`);
      await limpiar('#principal');
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-fiscal-document-list-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(800);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
