// @contexto INDICE.md · agents/skills/README.md
// full-calendar-reservations.test.ts — e2e de `<iswc-full-calendar>`: el calendario abre la ficha de la
// reserva y marca la mesa con la «R». La página de prueba es `view/full-calendar/index.html`: siembra
// las reservas en la base de datos del navegador (motor de DER).
//
//   W-CAL-01  la reserva se pinta en el calendario con la «R» y su mesa.
//   W-CAL-02  al pinchar la reserva se abre su ficha (cliente, fecha, hora, mesa y estado).
//   W-CAL-03  la mesa reservada queda marcada con la «R» (la lista de mesas del día) y al cancelar la
//             reserva la mesa deja de estar reservada (y el estado queda en la base de datos).
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';
import { lanzarNavegador } from './browser.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/full-calendar/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Las pastillas de reserva que pinta el calendario del mes (la «R», el texto y la etiqueta). */
async function pastillas(id: string): Promise<{ texto: string; marca: string; etiqueta: string }[]> {
  return pagina!.evaluate((selector) => {
    const el = document.querySelector(selector) as HTMLElement | null;
    const raiz = el?.shadowRoot;
    if (!raiz) return [];
    return [...raiz.querySelectorAll('.ev.res')].map((chip) => ({
      texto: (chip.textContent ?? '').trim(),
      marca: (chip.querySelector('.r-mark')?.textContent ?? '').trim(),
      etiqueta: chip.getAttribute('aria-label') ?? '',
    }));
  }, `#${id}`);
}

/** La ficha de la reserva: si está abierta y qué dice. */
async function ficha(): Promise<{ abierta: boolean; titulo: string; datos: string }> {
  return pagina!.evaluate(() => {
    const el = document.querySelector('iswc-full-calendar') as HTMLElement | null;
    const raiz = el?.shadowRoot;
    const caja = raiz?.querySelector('.ficha') as HTMLElement | null;
    if (!caja || caja.hasAttribute('hidden')) return { abierta: false, titulo: '', datos: '' };
    const datos = [...caja.querySelectorAll('dt')].map((dt, i) => {
      const dd = caja.querySelectorAll('dd')[i];
      return `${(dt.textContent ?? '').trim()}: ${(dd?.textContent ?? '').trim()}`;
    });
    return { abierta: true, titulo: (caja.querySelector('.ficha-titulo')?.textContent ?? '').trim(), datos: datos.join(' | ') };
  });
}

/** Las mesas reservadas que dice el calendario (la «R» del plano). */
async function mesasReservadas(): Promise<string[]> {
  return pagina!.evaluate(() => {
    const cal = (globalThis as { calMes?: { mesasReservadas(fecha?: string): string[] } }).calMes;
    return cal ? cal.mesasReservadas() : [];
  });
}

/** La fila de la reserva en la base de datos del navegador. */
async function fila(id: string): Promise<{ estado?: string; mesa?: string } | null> {
  return pagina!.evaluate(async (codigo) => {
    const leer = (globalThis as { leerReservasDemo?: () => Promise<{ id: string; estado?: string; mesa?: string }[]> }).leerReservasDemo;
    if (!leer) return null;
    const filas = await leer();
    return filas.find((f) => f.id === codigo) ?? null;
  }, id);
}

/** Espera a que el calendario haya pintado sus reservas. */
async function esperarPastillas(cantidad: number, ms = 20_000): Promise<number> {
  const fin = Date.now() + ms;
  let total = 0;
  while (Date.now() < fin) {
    total = (await pastillas('cal-mes')).length;
    if (total >= cantidad) return total;
    await new Promise((r) => setTimeout(r, 150));
  }
  return total;
}

export default definirPruebas([
  {
    nombre: 'W-CAL-01 la reserva se pinta en el calendario con la «R» y su mesa',
    categoria: 'what',
    async correr({ expect }) {
      const total = await esperarPastillas(2);
      expect('el calendario pinta las reservas', total >= 2, `pastillas=${total}`);
      const lista = await pastillas('cal-mes');
      const ana = lista.find((p) => p.texto.includes('Ana Ruiz'));
      expect('la reserva de Ana está pintada', !!ana, `lista=${JSON.stringify(lista)}`);
      expect('la reserva lleva la «R»', ana?.marca === 'R', `marca="${ana?.marca}"`);
      expect('la reserva lleva su mesa', (ana?.texto ?? '').includes('Mesa 7'), `texto="${ana?.texto}"`);
      expect('la «R» se anuncia como mesa reservada', (ana?.etiqueta ?? '').includes('Mesa reservada'), `etiqueta="${ana?.etiqueta}"`);
    },
  },
  {
    nombre: 'W-CAL-02 al pinchar la reserva se abre su ficha',
    categoria: 'what',
    async correr({ expect }) {
      // La prueba es independiente: espera a que las reservas estén pintadas.
      await esperarPastillas(2);
      await pagina!.evaluate(() => {
        const el = document.querySelector('iswc-full-calendar') as HTMLElement & { shadowRoot: ShadowRoot };
        const chip = [...el.shadowRoot.querySelectorAll('.ev.res')].find((c) => (c.textContent ?? '').includes('Ana Ruiz'));
        (chip as HTMLElement | undefined)?.click();
      });
      const abierta = await ficha();
      expect('la ficha está abierta', abierta.abierta, 'la ficha no se abre');
      expect('la ficha se titula', abierta.titulo.includes('Ficha'), `titulo="${abierta.titulo}"`);
      expect('la ficha tiene el cliente', abierta.datos.includes('Ana Ruiz'), `datos="${abierta.datos}"`);
      expect('la ficha tiene la fecha', abierta.datos.includes('Fecha'), `datos="${abierta.datos}"`);
      expect('la ficha tiene la hora', abierta.datos.includes('19:30'), `datos="${abierta.datos}"`);
      expect('la ficha tiene la mesa', abierta.datos.includes('Mesa 7'), `datos="${abierta.datos}"`);
      expect('la ficha tiene el estado', abierta.datos.includes('Confirmada'), `datos="${abierta.datos}"`);
      const eventos = await pagina!.evaluate(() => (globalThis as { eventosReservas?: { tipo: string }[] }).eventosReservas ?? []);
      expect('el evento de la reserva se emite', eventos.some((e) => e.tipo === 'reserva-click'), `eventos=${JSON.stringify(eventos)}`);
    },
  },
  {
    nombre: 'W-CAL-03 la mesa reservada queda marcada con la «R» y al cancelar deja de estarlo',
    categoria: 'what',
    async correr({ expect }) {
      // La página se recarga: vuelve a sembrar las reservas (la prueba las cancela).
      await pagina!.reload({ waitUntil: 'load' });
      await pagina!.waitForFunction(() => document.documentElement.hasAttribute('data-calendar-ready'), null, { timeout: 20_000 });
      await esperarPastillas(2);

      const mesas = await mesasReservadas();
      expect('el calendario dice las mesas reservadas del día', mesas.includes('Mesa 7'), `mesas=${JSON.stringify(mesas)}`);
      expect('la mesa de la reserva viva está', mesas.includes('Mesa 3'), `mesas=${JSON.stringify(mesas)}`);
      const eventos = await pagina!.evaluate(() => (globalThis as { eventosReservas?: { tipo: string; mesas?: string[] }[] }).eventosReservas ?? []);
      const avisos = eventos.filter((e) => e.tipo === 'mesas-reservadas');
      expect('el evento de las mesas reservadas se emite', avisos.length > 0, `eventos=${JSON.stringify(eventos)}`);
      const ultimo = avisos[avisos.length - 1];
      expect('el evento lleva las mesas', (ultimo?.mesas ?? []).includes('Mesa 7'), `eventos=${JSON.stringify(eventos)}`);

      // Cancelar la reserva desde su ficha: la mesa deja de estar reservada.
      await pagina!.evaluate(() => {
        const el = document.querySelector('iswc-full-calendar') as HTMLElement & { shadowRoot: ShadowRoot };
        const chip = [...el.shadowRoot.querySelectorAll('.ev.res')].find((c) => (c.textContent ?? '').includes('Ana Ruiz'));
        (chip as HTMLElement | undefined)?.click();
      });
      await pagina!.evaluate(() => {
        const el = document.querySelector('iswc-full-calendar') as HTMLElement & { shadowRoot: ShadowRoot };
        el.shadowRoot.querySelector('[data-accion="anular"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });
      await pagina!.waitForFunction(() => {
        const cal = (globalThis as { calMes?: { mesasReservadas(): string[] } }).calMes;
        return !!cal && !cal.mesasReservadas().includes('Mesa 7');
      }, null, { timeout: 10_000 });
      const trasCancelar = await mesasReservadas();
      expect('la mesa cancelada deja de estar reservada', !trasCancelar.includes('Mesa 7'), `mesas=${JSON.stringify(trasCancelar)}`);
      const filaReserva = await fila('r-1');
      expect('el estado queda en la base de datos del navegador', filaReserva?.estado === 'cancelada', `fila=${JSON.stringify(filaReserva)}`);
      const lista = await pastillas('cal-mes');
      const ana = lista.find((p) => p.texto.includes('Ana Ruiz'));
      expect('la reserva cancelada no lleva la «R»', ana?.marca === '', `marca="${ana?.marca}"`);
    },
  },
], {
  antes: async () => {
    navegador = await lanzarNavegador();
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-calendar-ready'), null, { timeout: 20_000 });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
