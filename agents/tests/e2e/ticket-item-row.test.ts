// @contexto INDICE.md · agents/skills/README.md
// ticket-item-row.test.ts — e2e de `<iswc-ticket-item-row>`: la LÍNEA DE COMANDA con el plato, la cantidad, la nota
// de cocción EN ROJO y el estado de preparación. La página de prueba es `view/ticket-item-row/index.html`: siembra
// las líneas con el motor de DER (la base de datos del navegador).
//
//   W-TIRE-01  la linea pintada dice el plato, la cantidad y la nota de coccion.
//   W-TIRE-02  la nota de coccion va en rojo.
//   W-TIRE-03  la linea muestra el estado de preparacion (los tres estados se ven).
//   W-TIRE-04  el boton cambia el estado y lo guarda en la base de datos.
//   W-TIRE-05  la linea sin plato avisa (no hay fila).
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/ticket-item-row/index.html', BASE).href;

/** El tiempo que se espera a que la página (o la línea) esté lista (la máquina puede ir cargada). */
const ESPERA = 25_000;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

type Linea = { id: string; cantidad: string; plato: string; nota: string; notaColor: string; estado: string; estadoAttr: string };

/** La línea que se ve (lo que el usuario tiene delante). */
function linea(selector: string): Promise<Linea> {
  return pagina!.evaluate((sel) => {
    const fila = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = fila?.shadowRoot;
    if (!sombra) return { id: '', cantidad: '', plato: '', nota: '', notaColor: '', estado: '', estadoAttr: '' };
    const visible = (nombre: string): string => {
      const nodo = sombra.querySelector(`.${nombre}`) as HTMLElement | null;
      if (!nodo || nodo.hidden) return '';
      return nodo.textContent?.trim() ?? '';
    };
    const nota = sombra.querySelector('.nota') as HTMLElement | null;
    return {
      id: sombra.querySelector('.fila')?.getAttribute('data-id') ?? '',
      cantidad: visible('cantidad'),
      plato: visible('plato'),
      nota: visible('nota'),
      notaColor: nota ? getComputedStyle(nota).color : '',
      estado: visible('estado'),
      estadoAttr: sombra.querySelector('.fila')?.getAttribute('data-estado') ?? '',
    };
  }, selector);
}

/**
 * Pulsa el boton del estado pedido (si esta deshabilitado, primero se pulsa otro que no lo este: el
 * boton del estado actual no se repite).
 */
async function pulsarEstado(selector: string, estado: string): Promise<void> {
  for (let intento = 0; intento < 4; intento += 1) {
    const accion = await pagina!.evaluate(({ sel, est }) => {
      const fila = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
      const botones = Array.from(fila?.shadowRoot?.querySelectorAll('.acciones button') ?? []) as HTMLButtonElement[];
      const objetivo = botones.find((b) => b.getAttribute('data-estado') === est);
      if (!objetivo) return 'falta';
      if (!objetivo.disabled) return 'listo';
      const otro = botones.find((b) => !b.disabled);
      if (!otro) return 'nadie';
      otro.click();
      return 'cambia';
    }, { sel: selector, est: estado });
    if (accion === 'listo') {
      await pagina!.click(`${selector} .acciones button[data-estado="${estado}"]`);
      return;
    }
    if (accion === 'falta' || accion === 'nadie') throw new Error(`no se pudo pulsar el estado ${estado}: ${accion}`);
    await pagina!.waitForTimeout(300);
  }
  throw new Error(`no se pudo pulsar el estado ${estado}`);
}

/** La última anotación del registro (lo que ve la persona). */
function ultimoLog(): Promise<string> {
  return pagina!.evaluate(() => {
    const items = document.querySelectorAll('#log li');
    return items.length ? items[0].textContent?.trim() ?? '' : '';
  });
}

/** Espera a que la página esté lista y la línea pintada. */
async function esperarLinea(): Promise<void> {
  await pagina!.waitForFunction(() => document.documentElement.hasAttribute('data-ticket-item-row-ready'), null, { timeout: ESPERA });
  await pagina!.waitForFunction(() => {
    const fila = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    return (fila?.shadowRoot?.querySelector('.plato')?.textContent?.trim() ?? '') !== '';
  }, null, { timeout: ESPERA });
}

export default definirPruebas([
  {
    nombre: 'W-TIRE-01 la linea pintada dice el plato, la cantidad y la nota de coccion',
    categoria: 'what',
    async correr({ expect }) {
      const l = await linea('#principal');
      expect('la linea dice el plato', l.plato === 'Lomo a la parrilla', `plato="${l.plato}"`);
      expect('la linea dice la cantidad', l.cantidad === '2', `cantidad="${l.cantidad}"`);
      expect('la linea dice la nota', l.nota === 'Término medio, sin cebolla', `nota="${l.nota}"`);
      expect('la linea trae su identificador', l.id === 'i1', `id="${l.id}"`);
    },
  },
  {
    // Re-sembrada (13-dic-2026): el color de la nota se calcula en oklch (el token del
    // contexto) y la prueba lo leia como si fuera rgb. Ahora el navegador lo pinta en un
    // lienzo de 1x1 y se leen sus canales RGB: da igual en que espacio se escriba el color.
    nombre: 'W-TIRE-02 la nota de coccion va en rojo',
    categoria: 'what',
    async correr({ expect }) {
      const l = await linea('#principal');
      expect('la nota tiene color', l.notaColor !== '', `color="${l.notaColor}"`);
      // El CSS del componente llega despues de la sombra: hasta que carga, el color de
      // la nota es el heredado (no el rojo de la nota de coccion).
      await pagina!.waitForFunction(() => {
        const fila = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const sombra = fila?.shadowRoot;
        if (!sombra) return false;
        const hojas = [...sombra.querySelectorAll('link')].filter((hoja) => (hoja as HTMLLinkElement).rel === 'stylesheet');
        if (!hojas.length) return true;
        return hojas.every((hoja) => (hoja as HTMLLinkElement).sheet !== null);
      }, null, { timeout: ESPERA });
      const canales = await pagina!.evaluate(() => {
        const fila = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const nota = fila?.shadowRoot?.querySelector('.nota') as HTMLElement | null;
        if (!nota) return { r: 0, g: 0, b: 0 };
        const lienzo = document.createElement('canvas');
        lienzo.width = 1;
        lienzo.height = 1;
        const ctx = lienzo.getContext('2d');
        if (!ctx) return { r: 0, g: 0, b: 0 };
        ctx.fillStyle = getComputedStyle(nota).color;
        ctx.fillRect(0, 0, 1, 1);
        const pixeles = ctx.getImageData(0, 0, 1, 1).data;
        return { r: pixeles[0], g: pixeles[1], b: pixeles[2] };
      });
      expect('el rojo de la nota es el mayor', canales.r > canales.g && canales.r > canales.b, `rgb=${canales.r},${canales.g},${canales.b}`);
    },
  },
  {
    nombre: 'W-TIRE-03 la linea muestra el estado de preparacion (los tres estados se ven)',
    categoria: 'what',
    async correr({ expect }) {
      const pendiente = await linea('#pendiente');
      expect('la linea pendiente lo dice', pendiente.estado === 'Pendiente', `estado="${pendiente.estado}"`);
      expect('la linea pendiente lo marca', pendiente.estadoAttr === 'pendiente', `estado="${pendiente.estadoAttr}"`);
      const preparando = await linea('#preparando');
      expect('la linea preparando lo dice', preparando.estado === 'Preparando', `estado="${preparando.estado}"`);
      expect('la linea preparando lo marca', preparando.estadoAttr === 'preparando', `estado="${preparando.estadoAttr}"`);
      const listo = await linea('#listo');
      expect('la linea lista lo dice', listo.estado === 'Listo', `estado="${listo.estado}"`);
      expect('la linea lista lo marca', listo.estadoAttr === 'listo', `estado="${listo.estadoAttr}"`);
    },
  },
  {
    nombre: 'W-TIRE-04 el boton cambia el estado y lo guarda en la base de datos',
    categoria: 'what',
    async correr({ expect }) {
      // La corrida anterior pudo dejar la línea en otro estado (el botón de ese estado quedaría
      // deshabilitado): se pulsa el que haga falta hasta llegar a «preparando».
      await pulsarEstado('#principal', 'preparando');
      await pagina!.waitForFunction(() => {
        const fila = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        return (fila?.shadowRoot?.querySelector('.fila')?.getAttribute('data-estado') ?? '') === 'preparando';
      }, null, { timeout: ESPERA });
      await pulsarEstado('#principal', 'listo');
      await pagina!.waitForFunction(() => {
        const fila = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        return (fila?.shadowRoot?.querySelector('.fila')?.getAttribute('data-estado') ?? '') === 'listo';
      }, null, { timeout: ESPERA });
      const anotacion = await ultimoLog();
      expect('el aviso dice el estado nuevo', anotacion.includes('listo'), `log="${anotacion}"`);
      expect('el aviso dice la linea', anotacion.includes('i1'), `log="${anotacion}"`);
      const guardado = await pagina!.evaluate(async () => {
        const filas = await globalThis.leerItemsItemRow();
        return filas.find((f) => f['id'] === 'i1')?.['estado'] ?? '';
      });
      expect('el estado queda guardado en la base de datos', guardado === 'listo', `estado="${guardado}"`);
    },
  },
  {
    nombre: 'W-TIRE-05 la linea sin plato avisa (no hay fila)',
    categoria: 'what',
    async correr({ expect }) {
      const aviso = await pagina!.evaluate(() => {
        const fila = document.querySelector('#vacia') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const sombra = fila?.shadowRoot;
        const nodo = sombra?.querySelector('.vacio') as HTMLElement | null;
        return { oculto: nodo?.hidden ?? true, texto: nodo?.textContent?.trim() ?? '', filas: sombra?.querySelectorAll('.fila').length ?? 0 };
      });
      expect('la linea vacia avisa', aviso.oculto === false && aviso.texto.length > 0, `texto="${aviso.texto}"`);
      expect('la linea vacia no pinta fila', aviso.filas === 0, `filas=${aviso.filas}`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await esperarLinea();
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
