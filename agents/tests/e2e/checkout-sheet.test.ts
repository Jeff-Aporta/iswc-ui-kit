// @contexto INDICE.md · agents/skills/README.md
// checkout-sheet.test.ts — e2e de `<iswc-checkout-sheet>`: la hoja pinta el resumen, se elige la forma de pago, se
// aplica el descuento, se deja la propina, el total se recalcula y al cobrar avisa con `iswc-checkout-pay`. La página
// de prueba es `view/checkout-sheet/index.html`: siembra el estado con el motor de DER (la base de datos del navegador).
//
//   W-CS-04  la pagina pinta el consumo y el total, y las formas de pago.
//   W-CS-05  elegir la forma de pago cambia el estado y se guarda en la base de datos del navegador.
//   W-CS-06  el descuento baja el total y la propina lo sube.
//   W-CS-07  cobrar avisa con iswc-checkout-pay; en solo lectura no se cobra y sin consumo el boton esta deshabilitado.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/checkout-sheet/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** El resumen que se ve (el consumo, el descuento, la propina y el total). */
async function resumen(selector = '#principal'): Promise<{ consumo: string; descuento: string; propina: string; total: string }> {
  return pagina!.evaluate((sel) => {
    const hoja = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = hoja?.shadowRoot;
    const texto = (part: string): string => sombra?.querySelector(`[part="${part}"] .fila-valor`)?.textContent?.trim() ?? '';
    return { consumo: texto('resumen-consumo'), descuento: texto('resumen-descuento'), propina: texto('resumen-propina'), total: texto('resumen-total') };
  }, selector);
}

/** Las formas de pago que se ven (con su nombre y cuál está elegida). */
async function metodos(selector = '#principal'): Promise<{ id: string; nombre: string; elegida: boolean }[]> {
  return pagina!.evaluate((sel) => {
    const hoja = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = hoja?.shadowRoot;
    const items = Array.from(sombra?.querySelectorAll('.metodo') ?? []) as HTMLElement[];
    return items.map((item) => {
      const radio = item.querySelector('.metodo-radio') as HTMLInputElement | null;
      return {
        id: radio?.value ?? '',
        nombre: item.querySelector('.metodo-nombre')?.textContent?.trim() ?? '',
        elegida: radio?.checked ?? false,
      };
    });
  }, selector);
}

/** Espera a que la hoja termine de pintarse. */
async function esperarPintado(): Promise<void> {
  await pagina!.evaluate(() => (document.querySelector('#principal') as unknown as { actualizacionCompleta: Promise<boolean> }).actualizacionCompleta);
}

/** Vuelve a dejar la hoja como estaba (el principio de cada prueba). */
async function reiniciar(): Promise<void> {
  await pagina!.evaluate(() => (globalThis as unknown as { reiniciarCobro: () => Promise<void> }).reiniciarCobro());
  await esperarPintado();
}

/** Elige una forma de pago (pulsa su radio). */
async function elegirMetodo(id: string): Promise<void> {
  await pagina!.evaluate((valor) => {
    const hoja = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const radio = hoja?.shadowRoot?.querySelector(`.metodo-radio[value="${valor}"]`) as HTMLInputElement | null;
    radio?.click();
  }, id);
  await esperarPintado();
}

/** Escribe el descuento y lo aplica. */
async function aplicarDescuento(monto: string): Promise<void> {
  await pagina!.evaluate((valor) => {
    const hoja = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const campo = hoja?.shadowRoot?.querySelector('.descuento-campo') as HTMLInputElement | null;
    if (campo) {
      campo.value = valor;
      campo.dispatchEvent(new Event('input', { bubbles: true }));
    }
    const boton = hoja?.shadowRoot?.querySelector('[part="aplicar"]') as HTMLButtonElement | null;
    boton?.click();
  }, monto);
  await esperarPintado();
}

/** Elige un porcentaje de propina. */
async function elegirPropina(pct: string): Promise<void> {
  await pagina!.evaluate((valor) => {
    const hoja = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const lista = hoja?.shadowRoot?.querySelector('.propina-select') as HTMLSelectElement | null;
    if (!lista) return;
    lista.value = valor;
    lista.dispatchEvent(new Event('change', { bubbles: true }));
  }, pct);
  await esperarPintado();
}

/** Cobra (pulsa el botón de pagar). */
async function pagar(): Promise<void> {
  await pagina!.evaluate(() => {
    const hoja = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const boton = hoja?.shadowRoot?.querySelector('[part="pagar"]') as HTMLButtonElement | null;
    boton?.click();
  });
  await esperarPintado();
}

/** El último cambio que avisó la hoja. */
async function ultimoCambio(): Promise<{ accion: string; resumen: { total: number } } | null> {
  return pagina!.evaluate(() => (window as unknown as { ultimoCambio?: { accion: string; resumen: { total: number } } }).ultimoCambio ?? null);
}

/** El último pago que avisó la hoja. */
async function ultimoPago(): Promise<{ total: number; metodo: string; metodoNombre: string } | null> {
  return pagina!.evaluate(() => (window as unknown as { ultimoPago?: { total: number; metodo: string; metodoNombre: string } }).ultimoPago ?? null);
}

/** `true` cuando el importe trae el numero (con o sin separador de miles). */
function traeNumero(texto: string, valor: number): boolean {
  const limpio = texto.replace(/[^\d]/g, '');
  return limpio === String(valor);
}

export default definirPruebas([
  {
    nombre: 'W-CS-04 la pagina pinta el consumo y el total, y las formas de pago',
    categoria: 'what',
    async correr({ expect }) {
      const suma = await resumen();
      expect('el consumo es el que se cobra', traeNumero(suma.consumo, 125000), `consumo="${suma.consumo}"`);
      expect('el total es el consumo mientras no hay descuento ni propina', traeNumero(suma.total, 125000), `total="${suma.total}"`);
      const formas = await metodos();
      expect('la hoja pinta las tres formas de pago', formas.length === 3, `metodos=${formas.length}`);
      expect('la primera forma de pago viene elegida', formas[0]?.elegida === true, JSON.stringify(formas));
      expect('las formas de pago tienen su nombre', formas[0]?.nombre === 'Efectivo', `nombre="${formas[0]?.nombre ?? ''}"`);
    },
  },
  {
    nombre: 'W-CS-05 elegir la forma de pago cambia el estado y se guarda en la base de datos del navegador',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await elegirMetodo('tarjeta');
      const formas = await metodos();
      expect('la forma de pago elegida cambia', formas.find((m) => m.id === 'tarjeta')?.elegida === true, JSON.stringify(formas));
      expect('la anterior deja de estar elegida', formas.find((m) => m.id === 'efectivo')?.elegida === false, JSON.stringify(formas));
      const cambio = await ultimoCambio();
      expect('la hoja avisa del cambio', cambio?.accion === 'metodo', `cambio=${JSON.stringify(cambio)}`);
      const guardada = await pagina!.evaluate(() => (globalThis as unknown as { leerCobro: () => Promise<Record<string, unknown>[]> }).leerCobro());
      expect('la forma de pago se guarda en la base de datos del navegador', guardada[0]?.['metodo'] === 'tarjeta', `fila=${JSON.stringify(guardada[0] ?? {})}`);
    },
  },
  {
    nombre: 'W-CS-06 el descuento baja el total y la propina lo sube',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await aplicarDescuento('10000');
      const conDescuento = await resumen();
      expect('el descuento se ve en el resumen', traeNumero(conDescuento.descuento, 10000), `descuento="${conDescuento.descuento}"`);
      expect('el total baja en el descuento', traeNumero(conDescuento.total, 115000), `total="${conDescuento.total}"`);
      await elegirPropina('10');
      const conPropina = await resumen();
      expect('la propina por porcentaje se ve en el resumen', traeNumero(conPropina.propina, 11500), `propina="${conPropina.propina}"`);
      expect('el total sube en la propina', traeNumero(conPropina.total, 126500), `total="${conPropina.total}"`);
      const cambio = await ultimoCambio();
      expect('la hoja avisa del cambio', cambio?.accion === 'propina', `cambio=${JSON.stringify(cambio)}`);
      expect('el aviso trae el total', cambio?.resumen.total === 126500, `cambio=${JSON.stringify(cambio)}`);
    },
  },
  {
    nombre: 'W-CS-07 cobrar avisa con iswc-checkout-pay; en solo lectura no se cobra y sin consumo el boton esta deshabilitado',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await elegirMetodo('transferencia');
      await pagar();
      const cobro = await ultimoPago();
      expect('cobrar avisa con el pago', cobro != null, 'no aviso');
      expect('el pago trae el total', cobro?.total === 125000, `pago=${JSON.stringify(cobro)}`);
      expect('el pago trae la forma de pago', cobro?.metodo === 'transferencia', `pago=${JSON.stringify(cobro)}`);
      expect('el pago trae el nombre de la forma de pago', cobro?.metodoNombre === 'Transferencia', `pago=${JSON.stringify(cobro)}`);

      const soloLectura = await pagina!.evaluate(() => {
        const hoja = document.querySelector('#lectura') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const boton = hoja?.shadowRoot?.querySelector('[part="pagar"]') as HTMLButtonElement | null;
        const radio = hoja?.shadowRoot?.querySelector('.metodo-radio') as HTMLInputElement | null;
        return { pagable: boton?.disabled ?? false, radioDeshabilitado: radio?.disabled ?? false };
      });
      expect('la hoja de solo lectura no deja cobrar', soloLectura.pagable === true, JSON.stringify(soloLectura));
      expect('la hoja de solo lectura no deja elegir la forma de pago', soloLectura.radioDeshabilitado === true, JSON.stringify(soloLectura));

      const vacio = await pagina!.evaluate(() => {
        const hoja = document.querySelector('#vacio') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const boton = hoja?.shadowRoot?.querySelector('[part="pagar"]') as HTMLButtonElement | null;
        return { pagable: boton?.disabled ?? false };
      });
      expect('sin consumo no se puede cobrar', vacio.pagable === true, JSON.stringify(vacio));
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-checkout-sheet-ready'), null, { timeout: 20_000 });
    await esperarPintado();
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
