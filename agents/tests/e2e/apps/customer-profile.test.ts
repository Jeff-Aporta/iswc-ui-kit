// @contexto INDICE.md · agents/skills/README.md
// customer-profile.test.ts — e2e de `<iswc-customer-profile>`: la ficha del cliente con sus datos, el historial de
// compra, los canjes y el valor acumulado (las compras anuladas NO suman). La página de prueba es
// `view/customer-profile/index.html`: siembra los clientes, sus compras y sus canjes con el motor de DER.
//
//   W-CPE-01  la ficha pinta los datos del cliente y el valor acumulado (sin las compras anuladas).
//   W-CPE-02  el historial trae las compras del cliente, de la mas nueva a la mas antigua.
//   W-CPE-03  los canjes salen con su cupon y su valor.
//   W-CPE-04  elegir una compra avisa (el evento del componente).
//   W-CPE-05  la ficha sin base de datos se pinta con las propiedades.
//   W-CPE-06  un cliente que no existe dice que no hay cliente que mostrar.
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/customer-profile/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** El estado de una ficha (el cliente, el historial, los canjes y el valor acumulado). */
async function estado(selector: string): Promise<{ nombre: string; compras: number; canjes: number; valor: number; documento: string }> {
  return pagina!.evaluate((sel) => {
    const pieza = document.querySelector(sel) as (HTMLElement & {
      shadowRoot: ShadowRoot | null;
      profile?: { name: string; document: string } | null;
      orderCount?: number;
      redemptionCount?: number;
      totalValue?: number;
    }) | null;
    const documento = pieza?.shadowRoot?.querySelector('.document') as HTMLElement | null;
    return {
      nombre: pieza?.profile?.name ?? '',
      compras: pieza?.orderCount ?? 0,
      canjes: pieza?.redemptionCount ?? 0,
      valor: pieza?.totalValue ?? 0,
      documento: documento?.textContent?.trim() ?? '',
    };
  }, selector);
}

/** Las anotaciones del registro de la pagina. */
async function registro(): Promise<string[]> {
  return pagina!.evaluate(() => Array.from(document.querySelectorAll('#log li')).map((li) => li.textContent ?? ''));
}

/** El texto visible de un selector dentro del shadow (los nodos ocultos no cuentan). */
async function texto(selector: string, clase: string): Promise<string> {
  return pagina!.evaluate((args) => {
    const pieza = document.querySelector(args.selector) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodo = pieza?.shadowRoot?.querySelector(args.clase) as HTMLElement | null;
    if (!nodo || nodo.hidden) return '';
    return nodo.textContent?.trim() ?? '';
  }, { selector, clase });
}

/** Pulsa el boton de una compra (la primera de la lista). */
async function elegirCompra(selector: string): Promise<boolean> {
  return pagina!.evaluate(async (sel) => {
    const pieza = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const boton = pieza?.shadowRoot?.querySelector('button.purchase-button') as HTMLButtonElement | null;
    if (!boton) return false;
    boton.click();
    await pieza.actualizacionCompleta;
    return true;
  }, selector);
}

export default definirPruebas([
  {
    nombre: 'W-CPE-01 la ficha pinta los datos del cliente y el valor acumulado (sin las compras anuladas)',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.waitForTimeout(300);
      const ficha = await estado('#principal');
      expect('la ficha muestra el nombre del cliente', ficha.nombre === 'Ana Restrepo', `nombre="${ficha.nombre}"`);
      expect('la ficha muestra el documento', ficha.documento === 'CC 1.234.567', `documento="${ficha.documento}"`);
      expect('la ficha tiene las tres compras del cliente', ficha.compras === 3, `compras=${ficha.compras}`);
      expect('el valor acumulado cuenta solo las compras pagadas', ficha.valor === 275000, `valor=${ficha.valor}`);
      const total = await texto('#principal', '.total-value');
      expect('el valor acumulado se ve', total !== '', 'no sale el valor');
    },
  },
  {
    nombre: 'W-CPE-02 el historial trae las compras del cliente, de la mas nueva a la mas antigua',
    categoria: 'what',
    async correr({ expect }) {
      const compras = await pagina!.evaluate(() => {
        const pieza = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        return Array.from(pieza?.shadowRoot?.querySelectorAll('li.purchase') ?? []).map((li) => ({
          id: li.getAttribute('data-id') ?? '',
          fecha: li.querySelector('.purchase-date')?.textContent?.trim() ?? '',
          total: li.querySelector('.purchase-total')?.textContent?.trim() ?? '',
        }));
      });
      expect('el historial trae tres compras', compras.length === 3, `compras=${compras.length}`);
      expect('la compra mas nueva va primero', compras[0]?.id === 'O-3', `primera=${compras[0]?.id ?? ''}`);
      expect('la compra trae su fecha', (compras[0]?.fecha ?? '') !== '', `fecha="${compras[0]?.fecha ?? ''}"`);
      expect('la compra trae su total', (compras[0]?.total ?? '') !== '', `total="${compras[0]?.total ?? ''}"`);
      const delOtro = await pagina!.evaluate(() => {
        const pieza = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        return Array.from(pieza?.shadowRoot?.querySelectorAll('li.purchase') ?? []).some((li) => li.getAttribute('data-id') === 'O-4');
      });
      expect('las compras de otro cliente no salen', !delOtro, 'sale una compra de otro cliente');
    },
  },
  {
    nombre: 'W-CPE-03 los canjes salen con su cupon y su valor',
    categoria: 'what',
    async correr({ expect }) {
      const canjes = await pagina!.evaluate(() => {
        const pieza = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        return Array.from(pieza?.shadowRoot?.querySelectorAll('li.redemption') ?? []).map((li) => ({
          cupon: li.querySelector('.redemption-coupon')?.textContent?.trim() ?? '',
          valor: li.querySelector('.redemption-value')?.textContent?.trim() ?? '',
        }));
      });
      expect('la ficha trae los dos canjes del cliente', canjes.length === 2, `canjes=${canjes.length}`);
      expect('el canje trae su cupon', canjes[0]?.cupon === 'VERANO-2026', `cupon="${canjes[0]?.cupon ?? ''}"`);
      expect('el canje trae su valor', (canjes[0]?.valor ?? '') !== '', `valor="${canjes[0]?.valor ?? ''}"`);
    },
  },
  {
    nombre: 'W-CPE-04 elegir una compra avisa (el evento del componente)',
    categoria: 'what',
    async correr({ expect }) {
      expect('se elige una compra', await elegirCompra('#principal'), 'no sale el boton de la compra');
      await pagina!.waitForTimeout(200);
      const log = await registro();
      expect('el registro anota la compra', log.some((linea) => linea.includes('compra: O-3')), `log="${log.join(' | ')}"`);
      expect('el registro anota la carga', log.some((linea) => linea.includes('cargado: C-1')), `log="${log.join(' | ')}"`);
    },
  },
  {
    nombre: 'W-CPE-05 la ficha sin base de datos se pinta con las propiedades',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.waitForTimeout(200);
      const ficha = await estado('#propiedades');
      expect('la ficha muestra el cliente de las propiedades', ficha.nombre === 'Marta Gómez', `nombre="${ficha.nombre}"`);
      expect('la ficha muestra la compra de las propiedades', ficha.compras === 1, `compras=${ficha.compras}`);
      expect('la ficha muestra el canje de las propiedades', ficha.canjes === 1, `canjes=${ficha.canjes}`);
      expect('la ficha muestra el valor de las propiedades', ficha.valor === 75000, `valor=${ficha.valor}`);
    },
  },
  {
    nombre: 'W-CPE-06 un cliente que no existe dice que no hay cliente que mostrar',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.waitForTimeout(200);
      const ficha = await estado('#inexistente');
      expect('la ficha no muestra cliente', ficha.nombre === '', `nombre="${ficha.nombre}"`);
      const aviso = await texto('#inexistente', '.name');
      expect('la ficha avisa que no hay cliente', aviso.toLowerCase().includes('no hay cliente'), `aviso="${aviso}"`);
      const vacio = await pagina!.evaluate(() => {
        const pieza = document.querySelector('#inexistente') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        return pieza?.matches(':state(empty)') ?? false;
      });
      expect('la ficha marca el estado vacio', vacio, 'no marca el estado');
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-customer-profile-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(500);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
