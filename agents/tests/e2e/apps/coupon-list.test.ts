// @contexto INDICE.md · agents/skills/README.md
// coupon-list.test.ts — e2e de `<iswc-coupon-list>`: la lista muestra los cupones con su vigencia, su estado y sus
// usos, el historial de canje de cada uno, y filtra por estado y por codigo. La pagina de prueba es
// `view/coupon-list/index.html`: siembra los cupones y los canjes con el motor de DER (la base de datos del
// navegador).
//
//   W-CPNE-01  la pagina muestra los cupones de la base con su estado, su vigencia y sus usos.
//   W-CPNE-02  el filtro por estado y el buscador dejan solo los cupones que se piden.
//   W-CPNE-03  picar un codigo avisa del cupon.
//   W-CPNE-04  el historial de canje sale del cupon y la lista vacia avisa.
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/coupon-list/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Los cupones de la lista (el codigo, el estado, la vigencia y los usos). */
async function cupones(selector: string): Promise<{ codigo: string; estado: string; vigencia: string; usos: string; beneficio: string }[]> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = el?.shadowRoot;
    if (!sombra) return [];
    return Array.from(sombra.querySelectorAll('.cupon')).map((cupon) => ({
      codigo: cupon.getAttribute('data-codigo') ?? '',
      estado: cupon.getAttribute('data-estado') ?? '',
      vigencia: cupon.querySelector('.vigencia')?.textContent?.trim() ?? '',
      usos: cupon.querySelector('.usos')?.textContent?.trim() ?? '',
      beneficio: cupon.querySelector('.beneficio')?.textContent?.trim() ?? '',
    }));
  }, selector);
}

/** El resumen de la lista (cuantos cupones hay y cuantos se ven). */
async function resumen(selector: string): Promise<string> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    return el?.shadowRoot?.querySelector('.resumen')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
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

/** Los canjes del historial de un cupon (la fecha, el cliente, el valor y el estado). */
async function canjes(selector: string, codigo: string): Promise<{ fecha: string; cliente: string; valor: string; estado: string }[]> {
  return pagina!.evaluate(([sel, code]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const cupon = el?.shadowRoot?.querySelector(`.cupon[data-codigo="${code}"]`);
    const detalles = cupon?.querySelector('details');
    if (detalles) (detalles as HTMLDetailsElement).open = true;
    return Array.from(cupon?.querySelectorAll('.canje') ?? []).map((canje) => ({
      fecha: canje.querySelector('.canje-fecha')?.textContent?.trim() ?? '',
      cliente: canje.querySelector('.canje-cliente')?.textContent?.trim() ?? '',
      valor: canje.querySelector('.canje-valor')?.textContent?.trim() ?? '',
      estado: canje.querySelector('.canje-estado')?.textContent?.trim() ?? '',
    }));
  }, [selector, codigo]);
}

/** El valor de un control del filtro (la lista o el buscador). */
async function valorFiltro(selector: string, control: string): Promise<string> {
  return pagina!.evaluate(([sel, id]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodo = el?.shadowRoot?.querySelector(`#${id}`) as HTMLInputElement | null;
    return nodo?.value ?? '';
  }, [selector, control]);
}

/** Cambia el valor de un control del filtro (la lista o el buscador) y avisa. */
async function cambiarFiltro(selector: string, control: string, valor: string): Promise<void> {
  await pagina!.evaluate(([sel, id, nuevo]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodo = el?.shadowRoot?.querySelector(`#${id}`) as HTMLInputElement | null;
    if (!nodo) return;
    nodo.value = nuevo as string;
    nodo.dispatchEvent(new Event('input', { bubbles: true }));
    nodo.dispatchEvent(new Event('change', { bubbles: true }));
  }, [selector, control, valor]);
  await pagina!.waitForTimeout(300);
}

/** Quita los filtros (el boton de limpiar). */
async function limpiar(selector: string): Promise<void> {
  await pagina!.evaluate((sel) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const boton = el?.shadowRoot?.querySelector('.limpiar') as HTMLButtonElement | null;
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
    nombre: 'W-CPNE-01 la pagina muestra los cupones de la base con su estado, su vigencia y sus usos',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await cupones('#principal');
      expect('hay cinco cupones', lista.length === 5, `cupones=${lista.length}`);
      const porCodigo = new Map(lista.map((cupon) => [cupon.codigo, cupon]));
      expect('el cupon vigente sale activo', porCodigo.get('BIENVENIDA20')?.estado === 'activo', `estado="${porCodigo.get('BIENVENIDA20')?.estado ?? ''}"`);
      expect('el cupon sin usos sale agotado', porCodigo.get('NAVIDAD50')?.estado === 'agotado', `estado="${porCodigo.get('NAVIDAD50')?.estado ?? ''}"`);
      expect('el cupon pasado de fecha sale vencido', porCodigo.get('VERANO15')?.estado === 'vencido', `estado="${porCodigo.get('VERANO15')?.estado ?? ''}"`);
      expect('el cupon que aun no empieza sale programado', porCodigo.get('INVIERNO30')?.estado === 'programado', `estado="${porCodigo.get('INVIERNO30')?.estado ?? ''}"`);
      expect('el cupon pausado sale pausado', porCodigo.get('PAUSA10')?.estado === 'pausado', `estado="${porCodigo.get('PAUSA10')?.estado ?? ''}"`);
      expect('sale la vigencia del cupon', (porCodigo.get('BIENVENIDA20')?.vigencia ?? '').includes('2026-12-01'), `vigencia="${porCodigo.get('BIENVENIDA20')?.vigencia ?? ''}"`);
      expect('sale el uso del cupon', (porCodigo.get('BIENVENIDA20')?.usos ?? '').includes('3 de 100'), `usos="${porCodigo.get('BIENVENIDA20')?.usos ?? ''}"`);
      expect('sale el beneficio del cupon', (porCodigo.get('BIENVENIDA20')?.beneficio ?? '').includes('20'), `beneficio="${porCodigo.get('BIENVENIDA20')?.beneficio ?? ''}"`);
      const cuenta = await resumen('#principal');
      expect('el resumen cuenta los cupones', cuenta.includes('5 cupones'), `resumen="${cuenta}"`);
    },
  },
  {
    nombre: 'W-CPNE-02 el filtro por estado y el buscador dejan solo los cupones que se piden',
    categoria: 'what',
    async correr({ expect }) {
      await limpiar('#principal');
      await cambiarFiltro('#principal', 'estado', 'vencido');
      let lista = await cupones('#principal');
      expect('el filtro de estado deja el vencido', lista.length === 1, `cupones=${lista.length}`);
      expect('la que queda es la vencida', lista[0]?.codigo === 'VERANO15', `codigo="${lista[0]?.codigo ?? ''}"`);
      const control = await valorFiltro('#principal', 'estado');
      expect('el control de estado queda con el valor', control === 'vencido', `valor="${control}"`);
      await limpiar('#principal');
      await cambiarFiltro('#principal', 'busqueda', 'navi');
      lista = await cupones('#principal');
      expect('el buscador deja el cupon que se busca', lista.length === 1, `cupones=${lista.length}`);
      expect('la que queda es la buscada', lista[0]?.codigo === 'NAVIDAD50', `codigo="${lista[0]?.codigo ?? ''}"`);
      const log = await registro();
      expect('el filtro avisa de lo que se ve', log.some((linea) => linea.includes('filtro:') && linea.includes('1 visibles')), `log="${log.join(' | ')}"`);
      await limpiar('#principal');
      lista = await cupones('#principal');
      expect('limpiar devuelve los cinco', lista.length === 5, `cupones=${lista.length}`);
    },
  },
  {
    nombre: 'W-CPNE-03 picar un codigo avisa del cupon',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.evaluate(() => {
        const el = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const boton = el?.shadowRoot?.querySelector('.cupon[data-codigo="BIENVENIDA20"] .codigo-boton') as HTMLButtonElement | null;
        boton?.click();
      });
      await pagina!.waitForTimeout(300);
      const log = await registro();
      expect('la seleccion avisa del codigo', log.some((linea) => linea.includes('selecciona: BIENVENIDA20')), `log="${log.join(' | ')}"`);
      expect('la seleccion avisa del estado', log.some((linea) => linea.includes('selecciona: BIENVENIDA20 · activo')), `log="${log.join(' | ')}"`);
      expect('la seleccion avisa de los usos', log.some((linea) => linea.includes('3 usos')), `log="${log.join(' | ')}"`);
    },
  },
  {
    nombre: 'W-CPNE-04 el historial de canje sale del cupon y la lista vacia avisa',
    categoria: 'what',
    async correr({ expect }) {
      const delActivo = await canjes('#principal', 'BIENVENIDA20');
      expect('el cupon activo tiene dos canjes', delActivo.length === 2, `canjes=${delActivo.length}`);
      expect('el canje va del mas nuevo al mas antiguo', delActivo[0]?.fecha.includes('2026-12-12') ?? false, `fecha="${delActivo[0]?.fecha ?? ''}"`);
      expect('el canje dice el cliente', delActivo[0]?.cliente === 'CLI-2', `cliente="${delActivo[0]?.cliente ?? ''}"`);
      // El importe sale con el formateador de moneda del kit: los miles van separados ('3.500,00 COP').
      expect('el canje dice el valor', (delActivo[0]?.valor ?? '').replace(/[^\d]/g, '').includes('3500'), `valor="${delActivo[0]?.valor ?? ''}"`);
      const delAgotado = await canjes('#principal', 'NAVIDAD50');
      expect('el cupon agotado tiene su canje', delAgotado.length === 1, `canjes=${delAgotado.length}`);
      const delProgramado = await canjes('#principal', 'INVIERNO30');
      expect('el cupon sin canjes no tiene historial', delProgramado.length === 0, `canjes=${delProgramado.length}`);
      const aviso = await vacio('#vacio');
      expect('la lista que no hay avisa', aviso.includes('No hay cupones'), `aviso="${aviso}"`);
      const avisoFiltro = await vacio('#filtrado');
      expect('la lista filtrada avisa de los filtros', avisoFiltro.includes('No hay cupones con estos filtros'), `aviso="${avisoFiltro}"`);
      const deProps = await cupones('#props');
      expect('la lista de las propiedades sale', deProps.length === 1 && deProps[0]?.codigo === 'PROP10', `cupones=${deProps.length}`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-coupon-list-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(800);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
