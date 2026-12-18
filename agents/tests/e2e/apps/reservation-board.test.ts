// @contexto INDICE.md · agents/skills/README.md
// reservation-board.test.ts — e2e de `<iswc-reservation-board>`: la agenda del día con su estado, su filtro
// y la ficha de la reserva elegida (y el cambio de estado). La página de prueba es
// `view/reservation-board/index.html`: siembra las reservas con el motor de DER.
//
//   W-RSB-01  la agenda pinta las reservas del día (con su hora, su mesa y su estado) y no las de otro día.
//   W-RSB-02  el filtro por estado deja solo las reservas de ese estado.
//   W-RSB-03  al elegir una reserva se abre su ficha (cliente, fecha, hora, mesa, turno y estado).
//   W-RSB-04  desde la ficha se cancela la reserva: cambia el estado, se avisa y queda en la base de datos.
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/reservation-board/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Las filas de la agenda (la hora, el cliente, la mesa y el estado de cada reserva). */
async function filas(): Promise<{ hora: string; cliente: string; mesa: string; estado: string }[]> {
  return pagina!.evaluate(() => {
    const pieza = document.querySelector('#agenda') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const raiz = pieza?.shadowRoot;
    if (!raiz) return [];
    return [...raiz.querySelectorAll('.fila')].map((fila) => ({
      hora: (fila.querySelector('.fila-hora')?.textContent ?? '').trim(),
      cliente: (fila.querySelector('.fila-cliente')?.textContent ?? '').trim(),
      mesa: (fila.querySelector('.fila-mesa')?.textContent ?? '').trim(),
      estado: (fila.querySelector('.fila-estado')?.textContent ?? '').trim(),
    }));
  });
}

/** La ficha de la reserva: si está abierta y qué dice. */
async function ficha(): Promise<{ abierta: boolean; titulo: string; datos: string }> {
  return pagina!.evaluate(() => {
    const pieza = document.querySelector('#agenda') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const raiz = pieza?.shadowRoot;
    const caja = raiz?.querySelector('.ficha') as HTMLElement | null;
    if (!caja) return { abierta: false, titulo: '', datos: '' };
    const datos = [...caja.querySelectorAll('.ficha-etiqueta')].map((dt, i) => {
      const dd = caja.querySelectorAll('.ficha-valor')[i];
      return `${(dt.textContent ?? '').trim()}: ${(dd?.textContent ?? '').trim()}`;
    });
    return {
      abierta: true,
      titulo: (caja.querySelector('.ficha-titulo')?.textContent ?? '').trim(),
      datos: datos.join(' | '),
    };
  });
}

/** El filtro por estado (el `select` del shadow). */
async function filtraPorEstado(estado: string): Promise<void> {
  await pagina!.evaluate((valor) => {
    const pieza = document.querySelector('#agenda') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const select = pieza?.shadowRoot?.querySelector('.filtro-control') as HTMLSelectElement | null;
    if (!select) return;
    select.value = valor;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }, estado);
}

/** Elige una reserva de la lista (por su cliente). */
async function elegir(cliente: string): Promise<void> {
  await pagina!.evaluate((nombre) => {
    const pieza = document.querySelector('#agenda') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const raiz = pieza?.shadowRoot;
    const boton = [...(raiz?.querySelectorAll('.fila-boton') ?? [])].find((b) => (b.textContent ?? '').includes(nombre));
    (boton as HTMLElement | undefined)?.click();
  }, cliente);
}

/** Los eventos que ha soltado la página. */
async function eventos(): Promise<{ tipo: string; id?: string; estado?: string }[]> {
  return pagina!.evaluate(() => (globalThis as { eventosReservas?: { tipo: string; id?: string; estado?: string }[] }).eventosReservas ?? []);
}

/** La fila de la reserva en la base de datos del navegador. */
async function filaEnBase(id: string): Promise<{ estado?: string } | null> {
  return pagina!.evaluate(async (codigo) => {
    const leer = (globalThis as { leerReservasDemo?: () => Promise<{ id: string; estado?: string }[]> }).leerReservasDemo;
    if (!leer) return null;
    const filas = await leer();
    return filas.find((f) => f.id === codigo) ?? null;
  }, id);
}

/** Espera a que la agenda haya pintado sus reservas. */
async function esperarFilas(cantidad: number, ms = 20_000): Promise<number> {
  const fin = Date.now() + ms;
  let total = 0;
  while (Date.now() < fin) {
    total = (await filas()).length;
    if (total >= cantidad) return total;
    await new Promise((r) => setTimeout(r, 150));
  }
  return total;
}

export default definirPruebas([
  {
    nombre: 'W-RSB-01 la agenda pinta las reservas del dia con su hora, su mesa y su estado',
    categoria: 'what',
    async correr({ expect }) {
      const total = await esperarFilas(4);
      expect('la agenda pinta las reservas del dia', total === 4, `filas=${total}`);
      const lista = await filas();
      const ana = lista.find((f) => f.cliente.includes('Ana Ruiz'));
      expect('la reserva de Ana esta pintada', !!ana, `lista=${JSON.stringify(lista)}`);
      expect('la reserva lleva su hora', ana?.hora === '19:30', `hora="${ana?.hora ?? ''}"`);
      expect('la reserva lleva su mesa', ana?.mesa === 'Mesa 7', `mesa="${ana?.mesa ?? ''}"`);
      expect('la reserva lleva su estado', ana?.estado === 'Confirmada', `estado="${ana?.estado ?? ''}"`);
      expect('las reservas van por hora', lista[0]?.hora === '13:00', `primera="${lista[0]?.hora ?? ''}"`);
      expect('las reservas de otro dia no salen', !lista.some((f) => f.cliente.includes('Carlos')), 'sale una reserva de otro dia');
    },
  },
  {
    nombre: 'W-RSB-02 el filtro por estado deja solo las reservas de ese estado',
    categoria: 'what',
    async correr({ expect }) {
      await esperarFilas(4);
      await filtraPorEstado('confirmada');
      await pagina!.waitForTimeout(300);
      const lista = await filas();
      expect('el filtro deja solo las confirmadas', lista.length === 2, `filas=${lista.length}`);
      expect('las que quedan son las confirmadas', lista.every((f) => f.estado === 'Confirmada'), `lista=${JSON.stringify(lista)}`);
      await filtraPorEstado('');
      await pagina!.waitForTimeout(300);
      const todas = await filas();
      expect('el filtro vacio deja todas', todas.length === 4, `filas=${todas.length}`);
    },
  },
  {
    nombre: 'W-RSB-03 al elegir una reserva se abre su ficha',
    categoria: 'what',
    async correr({ expect }) {
      await esperarFilas(4);
      await elegir('Ana Ruiz');
      await pagina!.waitForTimeout(300);
      const abierta = await ficha();
      expect('la ficha esta abierta', abierta.abierta, 'la ficha no se abre');
      expect('la ficha se titula con el cliente', abierta.titulo.includes('Ana Ruiz'), `titulo="${abierta.titulo}"`);
      expect('la ficha tiene la fecha', abierta.datos.includes('Fecha'), `datos="${abierta.datos}"`);
      expect('la ficha tiene la hora', abierta.datos.includes('19:30'), `datos="${abierta.datos}"`);
      expect('la ficha tiene la mesa', abierta.datos.includes('Mesa 7'), `datos="${abierta.datos}"`);
      expect('la ficha tiene el turno', abierta.datos.includes('Turno'), `datos="${abierta.datos}"`);
      expect('la ficha tiene el estado', abierta.datos.includes('Confirmada'), `datos="${abierta.datos}"`);
      const eventosReservas = await eventos();
      expect('el evento de la reserva se emite', eventosReservas.some((e) => e.tipo === 'open'), `eventos=${JSON.stringify(eventosReservas)}`);
      const foco = await pagina!.evaluate(() => {
        const pieza = document.querySelector('#agenda') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const activo = pieza?.shadowRoot?.activeElement as HTMLElement | null;
        return activo?.className ?? '';
      });
      expect('el foco pasa al titulo de la ficha', foco.includes('ficha-titulo'), `foco="${foco}"`);
    },
  },
  {
    nombre: 'W-RSB-04 desde la ficha se cancela la reserva y queda en la base de datos',
    categoria: 'what',
    async correr({ expect }) {
      await esperarFilas(4);
      await elegir('Sara Gómez');
      await pagina!.waitForTimeout(300);
      await pagina!.evaluate(() => {
        const pieza = document.querySelector('#agenda') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const raiz = pieza?.shadowRoot;
        const acciones = [...(raiz?.querySelectorAll('.ficha-accion') ?? [])];
        const cancelar = acciones.find((b) => (b.textContent ?? '').includes('Cancelar'));
        (cancelar as HTMLElement | undefined)?.click();
      });
      await pagina!.waitForTimeout(400);
      const lista = await filas();
      const sara = lista.find((f) => f.cliente.includes('Sara Gómez'));
      expect('la reserva queda cancelada', sara?.estado === 'Cancelada', `estado="${sara?.estado ?? ''}"`);
      const eventosReservas = await eventos();
      expect('el cambio de estado se avisa', eventosReservas.some((e) => e.tipo === 'change' && e.estado === 'cancelada'), `eventos=${JSON.stringify(eventosReservas)}`);
      const inBase = await filaEnBase('r-1');
      expect('el estado queda en la base de datos', inBase?.estado === 'cancelada', `estado="${inBase?.estado ?? ''}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-agenda-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(500);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
