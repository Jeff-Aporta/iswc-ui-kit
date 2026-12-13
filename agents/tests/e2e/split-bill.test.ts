// @contexto INDICE.md · agents/skills/README.md
// split-bill.test.ts — e2e de `<iswc-split-bill>`: la cuenta se divide en partes iguales (que suman exactamente el
// total) o por monto (cada persona escribe lo que paga), lo que falta se dice y se puede completar, y el estado se
// guarda en la base de datos del navegador. La página de prueba es `view/split-bill/index.html`: siembra los comensales
// y las cuentas de ejemplo con el motor de DER (la base de datos del navegador).
//
//   W-SBE-01  la página pinta las cuentas sembradas y el reparto igual suma exactamente el total.
//   W-SBE-02  en modo monto, lo que escribe cada persona manda y el componente dice lo que falta.
//   W-SBE-03  el botón de completar reparte lo que falta y el total queda repartido entero.
//   W-SBE-04  el estado del reparto se guarda en la base de datos del navegador.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/split-bill/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

type Parte = { nombre: string; monto: number };

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** El reparto que se ve (las partes de cada persona) y el último evento. */
async function reparto(selector = '#principal'): Promise<{ partes: Parte[]; asignado: number; pendiente: number; evento: unknown }> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { reparto: Parte[]; asignado: number; pendiente: number }) | null;
    const evento = (window as unknown as { ultimoEventoSplit?: unknown }).ultimoEventoSplit;
    return { partes: el?.reparto ?? [], asignado: el?.asignado ?? NaN, pendiente: el?.pendiente ?? NaN, evento: evento ?? null };
  }, selector);
}

/** Espera a que el componente termine de pintarse. */
async function esperarPintado(selector = '#principal'): Promise<void> {
  await pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as unknown as { actualizacionCompleta: Promise<boolean> };
    return el.actualizacionCompleta;
  }, selector);
}

/** Vuelve a dejar las cuentas como estaban (el principio de cada prueba). */
async function reiniciar(): Promise<void> {
  await pagina!.evaluate(() => (globalThis as unknown as { reiniciarSplit: () => void }).reiniciarSplit());
  await esperarPintado();
}

/** Elige el modo del reparto (el botón del shadow). */
async function elegirModo(modo: 'equal' | 'amount', selector = '#principal'): Promise<void> {
  await pagina!.evaluate(([sel, valor]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    el?.shadowRoot?.querySelector(`.modo[data-modo="${valor}"]`)?.click();
  }, [selector, modo] as const);
  await esperarPintado(selector);
}

/** Escribe el importe de una persona (como la persona: el campo del catálogo). */
async function escribirMonto(indice: number, texto: string, selector = '#principal'): Promise<void> {
  const campos = pagina!.locator(`${selector} iswc-money-input input`);
  await campos.nth(indice).fill(texto);
  await esperarPintado(selector);
}

export default definirPruebas([
  {
    nombre: 'W-SBE-01 la página pinta las cuentas sembradas y el reparto igual suma exactamente el total',
    categoria: 'what',
    async correr({ expect }) {
      const ejemplos = await pagina!.evaluate(() => {
        const campos = Array.from(document.querySelectorAll('#ejemplos iswc-split-bill'));
        return campos.map((c) => ({
          total: Number(c.getAttribute('total') ?? '0'),
          personas: Number(c.getAttribute('people') ?? '0'),
          partes: (c as unknown as { reparto: Parte[] }).reparto,
        }));
      });
      expect('la página pinta las tres cuentas sembradas', ejemplos.length === 3, `ejemplos=${ejemplos.length}`);
      const pesos = ejemplos.find((e) => e.total === 180000);
      expect('la cuenta en pesos trae sus cuatro personas', pesos?.partes.length === 4, `partes=${pesos?.partes.length}`);
      const suma = (pesos?.partes ?? []).reduce((total, parte) => total + parte.monto, 0);
      expect('las partes suman exactamente el total', suma === 180000, `suma=${suma}`);
      const principal = await reparto('#principal');
      expect('la cuenta de la casa trae una parte por persona', principal.partes.length === 4, `partes=${principal.partes.length}`);
      expect('la suma de las partes es el total', principal.partes.reduce((total, parte) => total + parte.monto, 0) === 180000, `partes=${principal.partes.map((p) => p.monto).join(',')}`);
      expect('en partes iguales no falta nada', principal.pendiente === 0, `pendiente=${principal.pendiente}`);
      expect('las personas tienen nombre', principal.partes[0]?.nombre === 'Ana', `nombre=${principal.partes[0]?.nombre}`);
    },
  },
  {
    nombre: 'W-SBE-02 en modo monto, lo que escribe cada persona manda y el componente dice lo que falta',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await elegirModo('amount');
      await escribirMonto(0, '50000');
      const datos = await reparto('#principal');
      expect('el importe escrito es el de la persona', datos.partes[0]?.monto === 50000, `monto=${datos.partes[0]?.monto}`);
      expect('lo que falta es el total menos lo escrito', datos.pendiente === 130000, `pendiente=${datos.pendiente}`);
      expect('lo asignado es lo escrito', datos.asignado === 50000, `asignado=${datos.asignado}`);
      const evento = datos.evento as { mode?: string; pendiente?: number } | null;
      expect('el evento avisa del modo', evento?.mode === 'amount', `evento=${JSON.stringify(evento)}`);
      expect('el evento avisa de lo que falta', evento?.pendiente === 130000, `evento=${JSON.stringify(evento)}`);
      const registro = await pagina!.evaluate(() => document.querySelector('#log')?.textContent ?? '');
      expect('el registro anota el cambio', registro.includes('falta 130000'), `registro="${registro}"`);
    },
  },
  {
    nombre: 'W-SBE-03 el botón de completar reparte lo que falta y el total queda repartido entero',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await elegirModo('amount');
      await escribirMonto(0, '50000');
      await pagina!.evaluate(() => {
        const el = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        el?.shadowRoot?.querySelector('[part="completar"]')?.click();
      });
      await esperarPintado();
      const datos = await reparto('#principal');
      expect('no queda nada pendiente', datos.pendiente === 0, `pendiente=${datos.pendiente}`);
      expect('el total queda repartido entero', datos.partes.reduce((total, parte) => total + parte.monto, 0) === 180000, `partes=${datos.partes.map((p) => p.monto).join(',')}`);
      expect('lo que ya estaba no se toca', datos.partes[0]?.monto === 50000, `monto=${datos.partes[0]?.monto}`);
    },
  },
  {
    nombre: 'W-SBE-04 el estado del reparto se guarda en la base de datos del navegador',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await elegirModo('amount');
      await escribirMonto(0, '60000');
      const filas = await pagina!.evaluate(async () => {
        const leer = (globalThis as unknown as { leerRepartosSplit: () => Promise<Record<string, unknown>[]> }).leerRepartosSplit;
        return await leer();
      });
      const estado = filas.find((fila) => String(fila['id'] ?? '') === 'estado');
      expect('el estado se guardó', estado != null, `filas=${JSON.stringify(filas)}`);
      expect('el estado guarda el modo', String(estado?.['modo'] ?? '') === 'amount', `modo=${estado?.['modo']}`);
      expect('el estado guarda los importes', String(estado?.['montos'] ?? '').startsWith('60000'), `montos=${estado?.['montos']}`);
      expect('el estado guarda las personas', Number(estado?.['personas'] ?? 0) === 4, `personas=${estado?.['personas']}`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-split-bill-ready'), null, { timeout: 20_000 });
    await esperarPintado();
    // El último evento del componente: lo guarda la página para que la e2e lo lea.
    await pagina.evaluate(() => {
      (window as unknown as { ultimoEventoSplit: unknown }).ultimoEventoSplit = null;
      for (const campo of document.querySelectorAll('iswc-split-bill')) {
        campo.addEventListener('iswc-split-bill-change', (e) => {
          (window as unknown as { ultimoEventoSplit: unknown }).ultimoEventoSplit = (e as CustomEvent).detail;
        });
      }
    });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
