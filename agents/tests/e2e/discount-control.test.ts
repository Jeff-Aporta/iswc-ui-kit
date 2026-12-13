// @contexto INDICE.md · agents/skills/README.md
// discount-control.test.ts — e2e de `<iswc-discount-control>`: los DESCUENTOS Y PROMOCIONES que aplican a un
// importe, la APLICACIÓN de uno y el CÁLCULO del importe del descuento y del total. La página de prueba es
// `view/discount-control/index.html`: siembra los descuentos en la base de datos del navegador (motor de DER).
//
//   W-DC-E1  la lista muestra los descuentos con su valor y dice los que no son aplicables.
//   W-DC-E2  aplicar un descuento por porcentaje calcula el importe del descuento y el total.
//   W-DC-E3  aplicar un descuento por monto fijo calcula lo que descuenta.
//   W-DC-E4  quitar el descuento deja el total como estaba.
//   W-DC-E5  la base de datos del navegador recuerda el descuento aplicado.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/discount-control/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

type Descuento = { id: string; nombre: string; valor: string; disabled: boolean; checked: string; motivo: string };
type Resumen = { importe: number; descuento: number; total: number };

/** Los descuentos que se ven en la lista. */
function descuentos(): Promise<Descuento[]> {
  return pagina!.evaluate(() => {
    const control = document.querySelector('#descuentos') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    const nodos = Array.from(control?.shadowRoot?.querySelectorAll('.discount') ?? []);
    return nodos.map((n) => {
      const el = n as HTMLButtonElement;
      return {
        id: el.getAttribute('data-id') ?? '',
        nombre: el.querySelector('.name')?.textContent?.trim() ?? '',
        valor: el.querySelector('.value')?.textContent?.trim() ?? '',
        disabled: el.disabled,
        checked: el.getAttribute('aria-checked') ?? '',
        motivo: el.querySelector('.reason')?.textContent?.trim() ?? '',
      };
    });
  });
}

/** El resumen (el importe, el descuento y el total). */
function resumen(): Promise<Resumen> {
  return pagina!.evaluate(() => {
    const control = document.querySelector('#descuentos') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    const leer = (sel: string): number => Number(control?.shadowRoot?.querySelector(sel)?.getAttribute('data-amount') ?? '0');
    const descuento = Number(control?.shadowRoot?.querySelector('[data-discount]')?.getAttribute('data-discount') ?? '0');
    const total = Number(control?.shadowRoot?.querySelector('[data-total]')?.getAttribute('data-total') ?? '0');
    return { importe: leer('[data-amount]'), descuento, total };
  });
}

/** El registro de eventos de la pagina (lo que ve la persona). */
function log(): Promise<string> {
  return pagina!.evaluate(() => document.querySelector('#log')?.textContent ?? '');
}

/** Espera a que el control este pintado con los descuentos. */
async function esperarControl(): Promise<void> {
  await pagina!.waitForFunction(() => document.documentElement.hasAttribute('data-discount-control-ready'), null, { timeout: 20_000 });
  await pagina!.waitForFunction(() => {
    const control = document.querySelector('#descuentos') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    return (control?.shadowRoot?.querySelectorAll('.discount').length ?? 0) > 0;
  }, null, { timeout: 20_000 });
}

export default definirPruebas([
  {
    nombre: 'W-DC-E1 la lista muestra los descuentos con su valor y dice los que no son aplicables',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await descuentos();
      expect('la lista pinta los cuatro descuentos', lista.length === 4, `descuentos=${lista.length}`);
      const promo = lista.find((d) => d.id === 'promo-casa');
      expect('el descuento por porcentaje muestra su nombre', promo?.nombre === 'Promo de la casa', `nombre="${promo?.nombre}"`);
      expect('el descuento por porcentaje muestra su valor', promo?.valor === '10 %', `valor="${promo?.valor}"`);
      expect('el descuento por porcentaje es aplicable', promo?.disabled === false, 'esta desactivado');
      const bienvenida = lista.find((d) => d.id === 'bienvenida');
      expect('el descuento con minimo esta desactivado', bienvenida?.disabled === true, 'no esta desactivado');
      expect('el descuento con minimo dice por que', (bienvenida?.motivo ?? '').includes('Faltan'), `motivo="${bienvenida?.motivo}"`);
      const cerrada = lista.find((d) => d.id === 'cerrada');
      expect('el descuento no vigente esta desactivado', cerrada?.disabled === true, 'no esta desactivado');
      expect('el descuento no vigente dice que no esta vigente', (cerrada?.motivo ?? '').includes('vigente'), `motivo="${cerrada?.motivo}"`);
      const vacio = await pagina!.evaluate(() => {
        const control = document.querySelector('#vacio') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
        return control?.shadowRoot?.querySelector('.empty')?.textContent?.trim() ?? '';
      });
      expect('sin descuentos se ve el estado vacio', vacio.includes('No hay descuentos'), `vacio="${vacio}"`);
    },
  },
  {
    nombre: 'W-DC-E2 aplicar un descuento por porcentaje calcula el importe del descuento y el total',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.click('#descuentos .discount[data-id="promo-casa"]');
      await pagina!.waitForFunction(() => document.querySelector('#log')?.textContent?.includes('aplicado: Promo de la casa') ?? false, null, { timeout: 10_000 });
      const suma = await resumen();
      expect('el importe base es el de la pagina', suma.importe === 125000, `importe=${suma.importe}`);
      expect('el descuento es la decima parte', suma.descuento === 12500, `descuento=${suma.descuento}`);
      expect('el total es el importe menos el descuento', suma.total === 112500, `total=${suma.total}`);
      const lista = await descuentos();
      expect('el descuento puesto queda marcado', lista.find((d) => d.id === 'promo-casa')?.checked === 'true', 'no queda marcado');
      expect('el evento avisa del descuento', (await log()).includes('descuento=12500'), `log="${await log()}"`);
      expect('el evento avisa del total', (await log()).includes('total=112500'), `log="${await log()}"`);
    },
  },
  {
    nombre: 'W-DC-E3 aplicar un descuento por monto fijo calcula lo que descuenta',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.click('#descuentos .discount[data-id="quince"]');
      await pagina!.waitForFunction(() => document.querySelector('#log')?.textContent?.includes('aplicado: Quince de delivery') ?? false, null, { timeout: 10_000 });
      const suma = await resumen();
      expect('el descuento por monto descuenta su monto', suma.descuento === 15000, `descuento=${suma.descuento}`);
      expect('el total descuenta el monto', suma.total === 110000, `total=${suma.total}`);
    },
  },
  {
    nombre: 'W-DC-E4 quitar el descuento deja el total como estaba',
    categoria: 'what',
    async correr({ expect }) {
      // La prueba es independiente: si no hay ningun descuento puesto (el boton de quitar solo se
      // habilita con uno aplicado), se pone uno antes de quitarlo.
      const sinDescuento = await pagina!.evaluate(() => {
        const control = document.querySelector('#descuentos') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const boton = control?.shadowRoot?.querySelector('.remove') as HTMLButtonElement | null;
        return boton?.disabled ?? true;
      });
      if (sinDescuento) {
        await pagina!.click('#descuentos .discount[data-id="promo-casa"]');
        await pagina!.waitForTimeout(500);
      }
      await pagina!.click('#descuentos .remove');
      await pagina!.waitForFunction(() => document.querySelector('#log')?.textContent?.includes('quitado') ?? false, null, { timeout: 10_000 });
      const suma = await resumen();
      expect('el descuento queda en cero', suma.descuento === 0, `descuento=${suma.descuento}`);
      expect('el total vuelve al importe', suma.total === 125000, `total=${suma.total}`);
      const lista = await descuentos();
      expect('ningun descuento queda marcado', lista.every((d) => d.checked === 'false'), `marcados=${lista.map((d) => d.checked).join(',')}`);
    },
  },
  {
    nombre: 'W-DC-E5 la base de datos del navegador recuerda el descuento aplicado',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.click('#descuentos .discount[data-id="promo-casa"]');
      await pagina!.waitForFunction(() => document.querySelector('#log')?.textContent?.includes('aplicado: Promo de la casa') ?? false, null, { timeout: 10_000 });
      await pagina!.reload({ waitUntil: 'load' });
      await esperarControl();
      const lista = await descuentos();
      expect('el descuento sigue puesto tras recargar', lista.find((d) => d.id === 'promo-casa')?.checked === 'true', 'no sigue puesto');
      const suma = await resumen();
      expect('el descuento sigue calculado tras recargar', suma.descuento === 12500, `descuento=${suma.descuento}`);
      expect('el total sigue calculado tras recargar', suma.total === 112500, `total=${suma.total}`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await esperarControl();
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
