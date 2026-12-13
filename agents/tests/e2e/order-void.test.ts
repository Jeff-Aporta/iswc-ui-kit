// @contexto INDICE.md · agents/skills/README.md
// order-void.test.ts — e2e de `<iswc-order-void>`: la anulacion de una orden cerrada con el motivo obligatorio,
// el aviso y el reinicio de sus pagos. La pagina de prueba es `view/order-void/index.html`: siembra el estado
// con el motor de DER (la base de datos del navegador).
//
//   W-OV-01  la orden cerrada muestra sus pagos y el aviso de lo que va a pasar.
//   W-OV-02  sin motivo la orden NO se anula (el motivo es obligatorio).
//   W-OV-03  con motivo la orden se anula y sus pagos vuelven a pendiente.
//   W-OV-04  la anulacion se guarda en la base de datos del navegador.
//   W-OV-05  una orden abierta no se puede anular.
//   W-OV-06  la orden ya anulada (de la base de datos) se ve anulada al cargar.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/order-void/index.html', BASE).href;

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

/** El estado que se ve de un pago (el primero, el segundo…). */
async function estadoPago(selector: string, indice: number): Promise<string> {
  return pagina!.evaluate(([sel, i]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const pagos = el?.shadowRoot?.querySelectorAll('.pago .pago-estado') ?? [];
    return (pagos[i as number]?.textContent ?? '').trim();
  }, [selector, indice]);
}

/** La forma de pago que se ve. */
async function metodoPago(selector: string, indice: number): Promise<string> {
  return pagina!.evaluate(([sel, i]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const pagos = el?.shadowRoot?.querySelectorAll('.pago .pago-metodo') ?? [];
    return (pagos[i as number]?.textContent ?? '').trim();
  }, [selector, indice]);
}

/** El estado del boton de anular (`disabled` o ''). */
async function estadoBoton(selector: string): Promise<{ texto: string; deshabilitado: boolean }> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const boton = el?.shadowRoot?.querySelector('button.anular') as HTMLButtonElement | null;
    return { texto: (boton?.textContent ?? '').trim(), deshabilitado: !!boton?.disabled };
  }, selector);
}

/** Escribe el motivo en el campo del shadow (el `iswc-input` de dentro). */
async function escribirMotivo(selector: string, valor: string): Promise<void> {
  await pagina!.evaluate(([sel, texto]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const campo = el?.shadowRoot?.querySelector('iswc-input') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const input = campo?.shadowRoot?.querySelector('input') as HTMLInputElement | null;
    if (!input) return;
    input.value = texto as string;
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  }, [selector, valor]);
  await pagina!.waitForTimeout(200);
}

/** Pulsa el boton de anular del shadow. */
async function pulsar(selector: string): Promise<void> {
  await pagina!.evaluate((sel) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const boton = el?.shadowRoot?.querySelector('button.anular') as HTMLButtonElement | null;
    boton?.click();
  }, selector);
  await pagina!.waitForTimeout(400);
}

/** Las anotaciones del registro de la pagina. */
async function registro(): Promise<string[]> {
  return pagina!.evaluate(() => Array.from(document.querySelectorAll('#log li')).map((li) => li.textContent ?? ''));
}

export default definirPruebas([
  {
    nombre: 'W-OV-01 la orden cerrada muestra sus pagos y el aviso',
    categoria: 'what',
    async correr({ expect }) {
      expect('sale el identificador de la orden', (await texto('#cerrada', 'orden-id')).includes('O-1'), `texto="${await texto('#cerrada', 'orden-id')}"`);
      expect('sale el estado de la orden', (await texto('#cerrada', 'estado')).includes('Cerrada'), `texto="${await texto('#cerrada', 'estado')}"`);
      expect('sale el pago de la orden', (await metodoPago('#cerrada', 0)).includes('tarjeta'), `metodo="${await metodoPago('#cerrada', 0)}"`);
      expect('el pago está pagado', (await estadoPago('#cerrada', 0)).includes('Pagado'), `estado="${await estadoPago('#cerrada', 0)}"`);
      expect('el aviso avisa del reinicio de los pagos', (await aviso('#cerrada')).includes('reinician'), `aviso="${await aviso('#cerrada')}"`);
      expect('el aviso avisa de que no se puede deshacer', (await aviso('#cerrada')).includes('deshacer'), `aviso="${await aviso('#cerrada')}"`);
    },
  },
  {
    nombre: 'W-OV-02 sin motivo la orden NO se anula',
    categoria: 'what',
    async correr({ expect }) {
      await pulsar('#cerrada');
      const log = await registro();
      expect('la pieza avisa de que falta el motivo', log.some((linea) => linea.includes('bloqueada:') && linea.includes('motivo')), `log="${log.join(' | ')}"`);
      expect('la orden sigue sin anular', !(await texto('#cerrada', 'estado')).includes('Anulada'), `estado="${await texto('#cerrada', 'estado')}"`);
      expect('el aviso sigue siendo el de aviso previo', (await aviso('#cerrada')).includes('reinician'), `aviso="${await aviso('#cerrada')}"`);
    },
  },
  {
    nombre: 'W-OV-03 con motivo la orden se anula y sus pagos vuelven a pendiente',
    categoria: 'what',
    async correr({ expect }) {
      await escribirMotivo('#cerrada', 'Error de cobro en la tarjeta');
      await pulsar('#cerrada');
      expect('la orden queda anulada', (await texto('#cerrada', 'estado')).includes('Anulada'), `estado="${await texto('#cerrada', 'estado')}"`);
      expect('el aviso dice el motivo', (await aviso('#cerrada')).includes('Error de cobro en la tarjeta'), `aviso="${await aviso('#cerrada')}"`);
      expect('el aviso dice que los pagos quedan reiniciados', (await aviso('#cerrada')).includes('pendiente'), `aviso="${await aviso('#cerrada')}"`);
      expect('el pago vuelve a pendiente', (await estadoPago('#cerrada', 0)).includes('Pendiente'), `estado="${await estadoPago('#cerrada', 0)}"`);
      const boton = await estadoBoton('#cerrada');
      expect('el boton dice que la orden ya está anulada', boton.texto.includes('anulada'), `texto="${boton.texto}"`);
      const log = await registro();
      expect('la pieza avisa de la anulacion', log.some((linea) => linea.includes('anulada:') && linea.includes('Error de cobro en la tarjeta')), `log="${log.join(' | ')}"`);
    },
  },
  {
    nombre: 'W-OV-04 la anulacion se guarda en la base de datos del navegador',
    categoria: 'what',
    async correr({ expect }) {
      // La prueba no depende de la anterior: anula la orden (si ya lo esta, la fila ya esta en la base).
      await escribirMotivo('#cerrada', 'Error de cobro en la tarjeta');
      await pulsar('#cerrada');
      const filas = await pagina!.evaluate(async () => {
        const leer = (globalThis as unknown as { leerAnulacionesDemo?: () => Promise<Record<string, unknown>[]> }).leerAnulacionesDemo;
        return leer ? await leer() : [];
      });
      const fila = filas.find((item) => String(item['orden'] ?? '') === 'O-1');
      expect('la base de datos tiene la anulacion de la orden', fila != null, `filas=${filas.length}`);
      expect('la anulacion guarda el motivo', String(fila?.['motivo'] ?? '') === 'Error de cobro en la tarjeta', `motivo="${fila?.['motivo'] ?? ''}"`);
      expect('la anulacion guarda la fecha', String(fila?.['anuladaEn'] ?? '').length > 0, 'sin fecha');
    },
  },
  {
    nombre: 'W-OV-05 una orden abierta no se puede anular',
    categoria: 'what',
    async correr({ expect }) {
      expect('la orden abierta se ve abierta', (await texto('#abierta', 'estado')).includes('Abierta'), `estado="${await texto('#abierta', 'estado')}"`);
      expect('el aviso dice que solo se anula una orden cerrada', (await aviso('#abierta')).includes('cerrada'), `aviso="${await aviso('#abierta')}"`);
      const boton = await estadoBoton('#abierta');
      expect('el boton esta deshabilitado', boton.deshabilitado, `texto="${boton.texto}"`);
    },
  },
  {
    nombre: 'W-OV-06 la orden ya anulada se ve anulada al cargar',
    categoria: 'what',
    async correr({ expect }) {
      expect('la orden de la base de datos esta anulada', (await texto('#anulada', 'estado')).includes('Anulada'), `estado="${await texto('#anulada', 'estado')}"`);
      expect('el aviso trae el motivo guardado', (await aviso('#anulada')).includes('Error en el cobro'), `aviso="${await aviso('#anulada')}"`);
      expect('el pago guardado ya esta en pendiente', (await estadoPago('#anulada', 0)).includes('Pendiente'), `estado="${await estadoPago('#anulada', 0)}"`);
      const log = await registro();
      expect('la pieza avisa de la carga', log.some((linea) => linea.includes('carga: orden=O-9 anulada=true')), `log="${log.join(' | ')}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-order-void-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(600);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
