// @contexto INDICE.md · agents/skills/README.md
// cash-session.test.ts — e2e de `<iswc-cash-session>`: el turno se abre con su efectivo inicial, muestra los
// movimientos del turno, calcula el efectivo esperado y se cierra con el cierre X y el cierre Z (y avisa cuando el
// turno no se puede abrir ni cerrar). La página de prueba es `view/cash-session/index.html`: siembra la sesión y los
// movimientos con el motor de DER (la base de datos del navegador).
//
//   W-CSE-01  la pagina pinta el turno con sus movimientos y el efectivo esperado.
//   W-CSE-02  abrir el turno deja el efectivo inicial y avisa (iswc-cash-open).
//   W-CSE-03  el cierre X cierra el turno y avisa con el resumen (iswc-cash-close-x).
//   W-CSE-04  el cierre Z cierra el turno con la lectura de las cajas (iswc-cash-close-z).
//   W-CSE-05  un turno que no se puede abrir ni cerrar avisa (iswc-cash-blocked) y no cambia de estado.
//   W-CSE-06  la apertura del turno se guarda en la base de datos del navegador.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/cash-session/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

type Resumen = {
  opening: number;
  sales: number;
  payments: number;
  cashIn: number;
  cashOut: number;
  expected: number;
  counted: number;
  difference: number;
};

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Lo que muestra el turno (su estado, sus movimientos y sus totales). */
async function turno(selector = '#principal'): Promise<{ estado: string; movimientos: number; esperado: string; diferencia: string; resumen: Resumen }> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { status: string; turnMovements: unknown[]; summary: Resumen }) | null;
    const sombra = el?.shadowRoot;
    const esperado = sombra?.querySelector('.total[data-clave="expected"] .total-valor')?.textContent?.trim() ?? '';
    const diferencia = sombra?.querySelector('.diferencia')?.textContent?.trim() ?? '';
    return {
      estado: el?.status ?? '',
      movimientos: el?.turnMovements.length ?? 0,
      esperado,
      diferencia,
      resumen: el?.summary ?? ({} as Resumen),
    };
  }, selector);
}

/** Las anotaciones del registro de la pagina. */
async function registro(): Promise<string[]> {
  return pagina!.evaluate(() => Array.from(document.querySelectorAll('#log li')).map((li) => li.textContent ?? ''));
}

/** Espera a que el componente termine de pintarse. */
async function esperarPintado(selector = '#principal'): Promise<void> {
  await pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as unknown as { actualizacionCompleta: Promise<boolean> };
    return el.actualizacionCompleta;
  }, selector);
}

/** Vuelve a dejar el turno como estaba (el principio de cada prueba). */
async function reiniciar(): Promise<void> {
  await pagina!.evaluate(() => (globalThis as unknown as { reiniciarCaja: () => Promise<void> }).reiniciarCaja());
  await esperarPintado();
}

/** El último evento del componente: lo guarda la pagina para que la e2e lo lea. */
async function ultimoEvento(): Promise<Record<string, unknown> | null> {
  return pagina!.evaluate(() => (globalThis as unknown as { ultimoEventoCaja?: unknown }).ultimoEventoCaja ?? null);
}

export default definirPruebas([
  {
    nombre: 'W-CSE-01 la pagina pinta el turno con sus movimientos y el efectivo esperado',
    categoria: 'what',
    async correr({ expect }) {
      const datos = await turno();
      expect('el turno trae sus cinco movimientos', datos.movimientos === 5, `movimientos=${datos.movimientos}`);
      expect('el efectivo esperado es el inicial mas las ventas mas los ingresos menos los egresos', datos.resumen.expected === 170000, `esperado=${datos.resumen.expected}`);
      expect('las ventas en efectivo se suman', datos.resumen.sales === 125000, `ventas=${datos.resumen.sales}`);
      expect('los pagos con tarjeta no son efectivo', datos.resumen.payments === 40000, `pagos=${datos.resumen.payments}`);
      expect('el esperado sale pintado', datos.esperado.includes('170'), `esperado="${datos.esperado}"`);
      const movimientos = await pagina!.evaluate(() => {
        const el = document.querySelector('#principal') as HTMLElement & { shadowRoot: ShadowRoot | null };
        return Array.from(el.shadowRoot?.querySelectorAll('.movimiento') ?? []).map((m) => m.getAttribute('data-tipo') ?? '');
      });
      expect('los movimientos salen con su clase', movimientos.join(',') === 'sale,sale,payment,in,out', `movimientos=${movimientos.join(',')}`);
    },
  },
  {
    nombre: 'W-CSE-02 abrir el turno deja el efectivo inicial y avisa',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await pagina!.evaluate(() => {
        (globalThis as unknown as { ultimoEventoCaja: unknown }).ultimoEventoCaja = null;
        const turno = document.querySelector('#principal') as HTMLElement & { addEventListener: (t: string, f: (e: Event) => void) => void };
        turno.addEventListener('iswc-cash-open', (e) => {
          (globalThis as unknown as { ultimoEventoCaja: unknown }).ultimoEventoCaja = (e as CustomEvent).detail;
        });
      });
      await pagina!.locator('#principal .boton-abrir').click();
      await esperarPintado();
      const datos = await turno();
      expect('el turno queda abierto', datos.estado === 'open', `estado="${datos.estado}"`);
      const evento = (await ultimoEvento()) as { shift?: string; register?: string; opening?: number } | null;
      expect('el evento avisa del turno', evento?.shift === 'T-1', `evento=${JSON.stringify(evento)}`);
      expect('el evento avisa de la caja', evento?.register === 'C-1', `evento=${JSON.stringify(evento)}`);
      expect('el evento avisa del efectivo inicial', evento?.opening === 50000, `evento=${JSON.stringify(evento)}`);
    },
  },
  {
    nombre: 'W-CSE-03 el cierre X cierra el turno y avisa con el resumen',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await pagina!.evaluate(() => {
        (globalThis as unknown as { ultimoEventoCaja: unknown }).ultimoEventoCaja = null;
        const turno = document.querySelector('#principal') as HTMLElement & { addEventListener: (t: string, f: (e: Event) => void) => void };
        turno.addEventListener('iswc-cash-close-x', (e) => {
          (globalThis as unknown as { ultimoEventoCaja: unknown }).ultimoEventoCaja = (e as CustomEvent).detail;
        });
      });
      await pagina!.evaluate(() => {
        const turno = document.querySelector('#principal') as HTMLElement & { abrir: () => boolean };
        turno.abrir();
      });
      await esperarPintado();
      await pagina!.locator('#principal .boton-x').click();
      await esperarPintado();
      const datos = await turno();
      expect('el turno queda cerrado con X', datos.estado === 'closedX', `estado="${datos.estado}"`);
      const evento = (await ultimoEvento()) as { shift?: string; summary?: Resumen } | null;
      expect('el evento avisa del turno', evento?.shift === 'T-1', `evento=${JSON.stringify(evento)}`);
      expect('el evento avisa del efectivo esperado', evento?.summary?.expected === 170000, `evento=${JSON.stringify(evento)}`);
      const log = await registro();
      expect('el registro anota el cierre X', log.some((linea) => linea.includes('cierre X')), `log="${log.join(' | ')}"`);
    },
  },
  {
    nombre: 'W-CSE-04 el cierre Z cierra el turno con la lectura de las cajas',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await pagina!.evaluate(() => {
        (globalThis as unknown as { ultimoEventoCaja: unknown }).ultimoEventoCaja = null;
        const turno = document.querySelector('#principal') as HTMLElement & { addEventListener: (t: string, f: (e: Event) => void) => void };
        turno.addEventListener('iswc-cash-close-z', (e) => {
          (globalThis as unknown as { ultimoEventoCaja: unknown }).ultimoEventoCaja = (e as CustomEvent).detail;
        });
      });
      await pagina!.evaluate(() => {
        const turno = document.querySelector('#principal') as HTMLElement & { abrir: () => boolean };
        turno.abrir();
      });
      await esperarPintado();
      await pagina!.evaluate(() => {
        const turno = document.querySelector('#principal') as HTMLElement & { cerrarZ: (r: { register: string; counted: number }[]) => boolean };
        turno.cerrarZ([{ register: 'C-1', counted: 90000 }, { register: 'C-2', counted: 80000 }]);
      });
      await esperarPintado();
      const datos = await turno();
      expect('el turno queda cerrado con Z', datos.estado === 'closedZ', `estado="${datos.estado}"`);
      const evento = (await ultimoEvento()) as { registers?: { register: string; counted: number }[]; summary?: Resumen } | null;
      expect('el evento avisa de las cajas leidas', evento?.registers?.length === 2, `evento=${JSON.stringify(evento)}`);
      expect('el evento avisa del efectivo contado', evento?.summary?.counted === 170000, `evento=${JSON.stringify(evento)}`);
      const log = await registro();
      expect('el registro anota el cierre Z', log.some((linea) => linea.includes('cierre Z')), `log="${log.join(' | ')}"`);
    },
  },
  {
    nombre: 'W-CSE-05 un turno que no se puede abrir ni cerrar avisa y no cambia de estado',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await pagina!.evaluate(() => {
        (globalThis as unknown as { ultimoEventoCaja: unknown }).ultimoEventoCaja = null;
        for (const turno of document.querySelectorAll('iswc-cash-session')) {
          turno.addEventListener('iswc-cash-blocked', (e) => {
            (globalThis as unknown as { ultimoEventoCaja: unknown }).ultimoEventoCaja = (e as CustomEvent).detail;
          });
        }
      });
      // El turno sin movimientos esta abierto: no se puede cerrar.
      await pagina!.locator('#vacio .boton-x').click();
      await esperarPintado('#vacio');
      const vacio = await turno('#vacio');
      expect('el turno sin movimientos sigue abierto', vacio.estado === 'open', `estado="${vacio.estado}"`);
      const evento = (await ultimoEvento()) as { reason?: string } | null;
      expect('el evento avisa del motivo', typeof evento?.reason === 'string' && evento.reason.length > 0, `evento=${JSON.stringify(evento)}`);
      const log = await registro();
      expect('el registro anota el bloqueo', log.some((linea) => linea.includes('bloqueado')), `log="${log.join(' | ')}"`);
    },
  },
  {
    nombre: 'W-CSE-06 la apertura del turno se guarda en la base de datos del navegador',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await pagina!.evaluate(() => {
        const turno = document.querySelector('#principal') as HTMLElement & { abrir: () => boolean };
        turno.abrir();
      });
      await esperarPintado();
      await pagina!.waitForTimeout(300);
      const filas = await pagina!.evaluate(async () => {
        const leer = (globalThis as unknown as { leerSesionesCaja: () => Promise<Record<string, unknown>[]> }).leerSesionesCaja;
        return await leer();
      });
      const fila = filas.find((f) => String(f['id'] ?? '') === 'T-1');
      expect('la sesion guardada existe', fila != null, `filas=${JSON.stringify(filas)}`);
      expect('la sesion guardada sale abierta', String(fila?.['estado'] ?? '') === 'open', `estado=${fila?.['estado']}`);
      expect('la sesion guardada tiene el efectivo inicial', Number(fila?.['efectivoInicial'] ?? 0) === 50000, `inicial=${fila?.['efectivoInicial']}`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-cash-session-ready'), null, { timeout: 20_000 });
    await esperarPintado();
    await pagina.evaluate(() => {
      (globalThis as unknown as { ultimoEventoCaja: unknown }).ultimoEventoCaja = null;
    });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
