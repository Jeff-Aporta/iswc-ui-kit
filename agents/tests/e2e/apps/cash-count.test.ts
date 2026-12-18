// @contexto INDICE.md · agents/skills/README.md
// cash-count.test.ts — e2e de `<iswc-cash-count>`: cuenta el efectivo por denominación, muestra la diferencia con
// lo esperado y cierra el conteo SOLO si la diferencia está justificada. La página de prueba es
// `view/cash-count/index.html`: siembra los conteos con el motor de DER (la base de datos del navegador).
//
//   W-CCE-01  la tabla trae una fila por denominación (con lo esperado y lo contado).
//   W-CCE-02  contar una denominación actualiza el total y avisa.
//   W-CCE-03  el cierre con diferencia y sin justificación se bloquea (y no se guarda nada).
//   W-CCE-04  con la justificación, el conteo se cierra, avisa y se guarda en la base de datos.
//   W-CCE-05  el conteo que cuadra se cierra sin justificación.
//   W-CCE-06  el conteo ya cerrado sale cerrado.
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/cash-count/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** El estado del componente (el estado, los totales y el aviso). */
async function estado(selector: string): Promise<{ status: string; total: number; esperado: number; diferencia: number; aviso: string; cerrado: boolean; conteo: string }> {
  return pagina!.evaluate((sel) => {
    const pieza = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null; status?: string; totalCounted?: number; totalExpected?: number; difference?: number; closed?: boolean; counts?: unknown }) | null;
    const aviso = pieza?.shadowRoot?.querySelector('.aviso') as HTMLElement | null;
    return {
      status: pieza?.status ?? '',
      total: pieza?.totalCounted ?? 0,
      esperado: pieza?.totalExpected ?? 0,
      diferencia: pieza?.difference ?? 0,
      aviso: aviso?.textContent?.trim() ?? '',
      cerrado: pieza?.closed ?? false,
      conteo: JSON.stringify(pieza?.counts ?? {}),
    };
  }, selector);
}

/** Las anotaciones del registro de la pagina. */
async function registro(): Promise<string[]> {
  return pagina!.evaluate(() => Array.from(document.querySelectorAll('#log li')).map((li) => li.textContent ?? ''));
}

/** Los conteos guardados en la base de datos del navegador. */
async function conteos(): Promise<Record<string, unknown>[]> {
  return pagina!.evaluate(async () => {
    const leer = (globalThis as unknown as { leerConteos?: () => Promise<Record<string, unknown>[]> }).leerConteos;
    return leer ? await leer() : [];
  });
}

/** Escribe una cantidad en la fila de una denominación (como si la escribiera la persona). */
async function contar(selector: string, denominacion: number, cantidad: number): Promise<boolean> {
  return pagina!.evaluate(async (args) => {
    const escribir = (globalThis as unknown as { escribirEnCampo?: (id: string, valor: { denominacion: number; cantidad: number }) => Promise<boolean> }).escribirEnCampo;
    return (await escribir?.(args.selector, { denominacion: args.denominacion, cantidad: args.cantidad })) ?? false;
  }, { selector, denominacion, cantidad });
}

/** Escribe la justificación (como si la escribiera la persona). */
async function justificar(selector: string, texto: string): Promise<boolean> {
  return pagina!.evaluate(async (args) => {
    const escribir = (globalThis as unknown as { escribirJustificacion?: (id: string, texto: string) => Promise<boolean> }).escribirJustificacion;
    return (await escribir?.(args.selector, args.texto)) ?? false;
  }, { selector, texto });
}

/** Pulsa el botón de cerrar el conteo. */
async function cerrar(selector: string): Promise<boolean> {
  return pagina!.evaluate(async (sel) => {
    const press = (globalThis as unknown as { cerrarConteo?: (id: string) => Promise<boolean> }).cerrarConteo;
    return (await press?.(sel)) ?? false;
  }, selector);
}

export default definirPruebas([
  {
    nombre: 'W-CCE-01 la tabla trae una fila por denominación (con lo esperado y lo contado)',
    categoria: 'what',
    async correr({ expect }) {
      const tabla = await pagina!.evaluate(() => {
        const pieza = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const filas = Array.from(pieza?.shadowRoot?.querySelectorAll('tr.linea') ?? []);
        return filas.map((fila) => ({
          esperado: fila.querySelector('.esperado')?.textContent?.trim() ?? '',
          contado: (fila.querySelector('input.contado-campo') as HTMLInputElement | null)?.value ?? '',
          etiqueta: fila.querySelector('.denominacion-etiqueta')?.textContent?.trim() ?? '',
        }));
      });
      expect('hay una fila por denominación', tabla.length === 3, `filas=${tabla.length}`);
      expect('la fila trae lo esperado', tabla[0]?.esperado === '2', `esperado="${tabla[0]?.esperado ?? ''}"`);
      expect('la fila trae el campo de lo contado', tabla[0]?.contado === '0', `contado="${tabla[0]?.contado ?? ''}"`);
      expect('la fila trae la etiqueta de la denominación', tabla[0]?.etiqueta === 'billete de 50.000', `etiqueta="${tabla[0]?.etiqueta ?? ''}"`);
    },
  },
  {
    nombre: 'W-CCE-02 contar una denominación actualiza el total y avisa',
    categoria: 'what',
    async correr({ expect }) {
      const escrito = await contar('#principal', 50000, 3);
      await pagina!.waitForTimeout(200);
      expect('la cantidad se escribe en el campo', escrito, 'el campo no salio');
      const estado1 = await estado('#principal');
      expect('el total contado sube', estado1.total === 150000, `total=${estado1.total}`);
      expect('la diferencia es lo contado menos lo esperado', estado1.diferencia === -100000, `diferencia=${estado1.diferencia}`);
      const log = await registro();
      expect('el registro anota el conteo', log.some((linea) => linea.includes('contado: 50000')), `log="${log.join(' | ')}"`);
    },
  },
  {
    nombre: 'W-CCE-03 el cierre con diferencia y sin justificacion se bloquea (y no se guarda nada)',
    categoria: 'what',
    async correr({ expect }) {
      const escrito = await contar('#con-diferencia', 50000, 3);
      await pagina!.waitForTimeout(200);
      expect('la cantidad se escribe en el campo', escrito, 'el campo no salio');
      expect('el cierre se pulsa', await cerrar('#con-diferencia'), 'el boton no salio');
      await pagina!.waitForTimeout(200);
      const estado1 = await estado('#con-diferencia');
      expect('la cantidad contada manda en el total', estado1.total === 150000, `total=${estado1.total} · conteo=${estado1.conteo}`);
      expect('el conteo se bloquea', estado1.status === 'blocked', `estado="${estado1.status}"`);
      expect('la pieza pide la justificacion', estado1.aviso.toLowerCase().includes('justificación'), `aviso="${estado1.aviso}"`);
      const log = await registro();
      expect('el registro anota el bloqueo', log.some((linea) => linea.includes('bloqueado: T-2')), `log="${log.join(' | ')}"`);
      const guardados = await conteos();
      expect('el conteo NO se guarda', !guardados.some((fila) => String(fila['id'] ?? '') === 'T-2'), `ids=${guardados.map((f) => String(f['id'] ?? '')).join(',')}`);
    },
  },
  {
    nombre: 'W-CCE-04 con la justificacion, el conteo se cierra, avisa y se guarda en la base de datos',
    categoria: 'what',
    async correr({ expect }) {
      // El conteo cuenta sus denominaciones (el caso es independiente de los demas).
      expect('la cantidad se escribe en el campo', await contar('#con-cierre', 50000, 3), 'el campo no salio');
      await pagina!.waitForTimeout(200);
      expect('la justificacion se escribe', await justificar('#con-cierre', 'sobró un billete de 50.000'), 'el campo no salio');
      await pagina!.waitForTimeout(200);
      expect('el cierre se pulsa', await cerrar('#con-cierre'), 'el boton no salio');
      await pagina!.waitForTimeout(400);
      const estado1 = await estado('#con-cierre');
      expect('el conteo se cierra', estado1.status === 'closed', `estado="${estado1.status}"`);
      expect('el conteo guardado lleva lo contado', estado1.total === 150000, `total=${estado1.total} · conteo=${estado1.conteo} · cerrado=${estado1.cerrado}`);
      const log = await registro();
      expect('el registro anota el cierre', log.some((linea) => linea.includes('cerrado: T-4')), `log="${log.join(' | ')}"`);
      const guardados = await conteos();
      const fila = guardados.find((f) => String(f['id'] ?? '') === 'T-4');
      expect('el conteo cerrado se guarda', fila != null, `ids=${guardados.map((f) => String(f['id'] ?? '')).join(',')}`);
      expect('el conteo guardado queda cerrado', String(fila?.['estado'] ?? '') === 'cerrado', `estado="${fila?.['estado'] ?? ''}"`);
      expect('el conteo guardado lleva la justificacion', String(fila?.['justificacion'] ?? '').includes('sobró un billete'), `justificacion="${fila?.['justificacion'] ?? ''}"`);
      expect('el conteo guardado lleva el total contado', Number(fila?.['totalContado'] ?? 0) === 150000, `total=${fila?.['totalContado'] ?? 0}`);
      expect('el conteo guardado lleva la diferencia', Number(fila?.['diferencia'] ?? 0) === -50000, `diferencia=${fila?.['diferencia'] ?? 0}`);
    },
  },
  {
    nombre: 'W-CCE-05 el conteo que cuadra se cierra sin justificacion',
    categoria: 'what',
    async correr({ expect }) {
      expect('la cantidad se escribe en el campo', await contar('#principal', 50000, 2), 'el campo no salio');
      expect('la cantidad se escribe en el campo', await contar('#principal', 20000, 5), 'el campo no salio');
      expect('la cantidad se escribe en el campo', await contar('#principal', 5000, 10), 'el campo no salio');
      await pagina!.waitForTimeout(200);
      const estado1 = await estado('#principal');
      expect('el conteo cuadra', estado1.diferencia === 0, `diferencia=${estado1.diferencia}`);
      expect('la pieza dice que el conteo cuadra', estado1.aviso.toLowerCase().includes('cuadra'), `aviso="${estado1.aviso}"`);
      expect('el cierre se pulsa', await cerrar('#principal'), 'el boton no salio');
      await pagina!.waitForTimeout(400);
      const estado2 = await estado('#principal');
      expect('el conteo se cierra', estado2.status === 'closed', `estado="${estado2.status}"`);
      const guardados = await conteos();
      const fila = guardados.find((f) => String(f['id'] ?? '') === 'T-1');
      expect('el conteo que cuadra se guarda', fila != null, `ids=${guardados.map((f) => String(f['id'] ?? '')).join(',')}`);
      expect('el conteo guardado queda sin diferencia', Number(fila?.['diferencia'] ?? 0) === 0, `diferencia=${fila?.['diferencia'] ?? 0}`);
    },
  },
  {
    nombre: 'W-CCE-06 el conteo ya cerrado sale cerrado',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.waitForTimeout(200);
      const estado1 = await estado('#cerrado');
      expect('el conteo ya cerrado sale cerrado', estado1.status === 'closed', `estado="${estado1.status}"`);
      expect('el conteo ya cerrado trae su total', estado1.total === 250000, `total=${estado1.total}`);
      const cerrada = await pagina!.evaluate(() => {
        const pieza = document.querySelector('#cerrado') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const boton = pieza?.shadowRoot?.querySelector('button.cerrar') as HTMLButtonElement | null;
        const campo = pieza?.shadowRoot?.querySelector('input.contado-campo') as HTMLInputElement | null;
        return { botonDeshabilitado: boton?.disabled ?? false, campoDeshabilitado: campo?.disabled ?? false };
      });
      expect('el boton de cerrar queda deshabilitado', cerrada.botonDeshabilitado, 'el boton sigue activo');
      expect('los campos quedan deshabilitados', cerrada.campoDeshabilitado, 'los campos siguen activos');
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-cash-count-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(500);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
