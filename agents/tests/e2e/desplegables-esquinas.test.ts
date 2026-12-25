// @contexto INDICE.md · agents/skills/README.md
// desplegables-esquinas.test.ts — e2e de los desplegables del kit en las CUATRO esquinas de la ventana:
// el desplegable (`iswc-dropdown`), el selector (`iswc-select`), el panel flotante (`iswc-popover`) y el
// globo (`iswc-tooltip`) se voltean o se desplazan para verse COMPLETOS dentro de la pantalla: nunca
// cortados por el borde de la ventana ni por la caja con `overflow: hidden` que rodea al disparador.
// Cuando el panel es mas alto que el hueco que hay junto al disparador, se recorta a ese hueco y hace
// scroll interno (nunca se sale). La pagina de prueba es `view/desplegables-esquinas/index.html`.
//
//   W-DE-01  el desplegable pegado a cada esquina no se sale de la pantalla.
//   W-DE-02  el selector pegado a cada esquina no se sale de la pantalla.
//   W-DE-03  el panel flotante pegado a cada esquina no se sale de la pantalla.
//   W-DE-04  el globo pegado a cada esquina no se sale de la pantalla.
//   W-DE-05  un panel mas alto que el hueco se recorta y hace scroll interno (tampoco se sale).
//   W-DE-06  con el zoom del 200 % ningun desplegable se sale de la pantalla.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/desplegables-esquinas/index.html', BASE).href;
/** Las ventanas en las que se mide (las del plan: 320, 390 y 1440 px). */
const VENTANAS = [
  { ancho: 320, alto: 568 },
  { ancho: 390, alto: 844 },
  { ancho: 1440, alto: 900 },
];
/** Las cuatro esquinas: el disparador va pegado a cada una. */
const ESQUINAS = ['sup-izq', 'sup-der', 'inf-izq', 'inf-der'];
/** El disparador en el MEDIO: el caso en el que el panel no cabe en ningun lado (aun asi no se sale). */
const CENTRO = ['centro'];
/** Los cuatro desplegables del kit (el identificador del host y el panel que se mide). */
type Componente = { nombre: string; host: string; panel: string };
const COMPONENTES: Componente[] = [
  { nombre: 'desplegable', host: '#desplegable', panel: 'menu' },
  { nombre: 'selector', host: '#selector', panel: 'listbox' },
  { nombre: 'popover', host: '#popover', panel: 'popup' },
  { nombre: 'globo', host: '#globo', panel: 'popup' },
];
/** Los paneles que son mas altos que el hueco: tienen que recortarse y hacer scroll interno. */
const COMPONENTES_ALTOS: Componente[] = [
  { nombre: 'desplegable-alto', host: '#desplegable-alto', panel: 'menu' },
  { nombre: 'selector-alto', host: '#selector-alto', panel: 'listbox' },
  { nombre: 'popover-alto', host: '#popover-alto', panel: 'popup' },
];

type Navegador = Awaited<ReturnType<typeof lanzarNavegador>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** El rect del panel abierto, el de la caja que lo rodea y el tamaño de la ventana (en CSS px). */
type Medida = {
  left: number; top: number; right: number; bottom: number;
  ancho: number; alto: number;
  vw: number; vh: number;
  desborda: boolean;
  recorta: boolean;
};

/**
 * Mide el panel del componente: el `.menu` del desplegable, el `.listbox` del selector y el `.popup`
 * del `iswc-floating` (el panel flotante y el globo). Dice tambien si la caja de alrededor recorta
 * (su `overflow` es `hidden`).
 */
async function medir(componente: Componente): Promise<Medida> {
  return pagina!.evaluate((c) => {
    const host = document.querySelector(c.host) as HTMLElement;
    let panel: HTMLElement | null = null;
    if (c.panel === 'popup') {
      const flotante = host.shadowRoot!.querySelector('iswc-floating') as HTMLElement;
      panel = flotante.shadowRoot!.querySelector('.popup') as HTMLElement;
    } else {
      panel = host.shadowRoot!.querySelector(`.${c.panel}`) as HTMLElement;
    }
    const r = panel.getBoundingClientRect();
    const grupo = document.querySelector('#grupo') as HTMLElement;
    // El scroll interno: el que hace el panel o el de dentro (el panel flotante recorta el suyo y el
    // contenido hace scroll dentro de el). Se busca en todo el arbol del panel (con sus shadow roots).
    let desborda = false;
    const visitar = (raiz: ParentNode): void => {
      for (const e of Array.from(raiz.querySelectorAll('*'))) {
        const st = getComputedStyle(e);
        if (/auto|scroll/.test(st.overflowY) && e.scrollHeight > e.clientHeight + 1) desborda = true;
        const hr = (e as HTMLElement).shadowRoot;
        if (hr) visitar(hr);
      }
    };
    // Se recorre el shadow del componente entero: el contenido que hace scroll puede vivir dentro del
    // panel (el que el panel flotante recorta) y no ser su descendiente en el arbol del DOM.
    visitar(host.shadowRoot!);
    if (panel.scrollHeight > panel.clientHeight + 1) desborda = true;
    return {
      left: r.left, top: r.top, right: r.right, bottom: r.bottom,
      ancho: r.width, alto: r.height,
      vw: window.innerWidth, vh: window.innerHeight,
      desborda,
      recorta: getComputedStyle(grupo).overflow === 'hidden',
    };
  }, componente);
}

/** Coloca el disparador en la esquina y en el componente que se va a medir. */
async function situar(componente: string, esquina: string): Promise<void> {
  await pagina!.evaluate((d) => {
    document.documentElement.dataset.componente = d.componente;
    document.documentElement.dataset.esquina = d.esquina;
  }, { componente, esquina });
  await pagina!.waitForTimeout(80);
}

/**
 * Abre el componente indicado (el disparador vive en la caja de la esquina). Se abre por su API
 * publica (el atributo `open`) y se espera a que el panel tenga tamano (si no lo tiene, la medicion
 * lo dira).
 */
async function abrir(componente: Componente): Promise<void> {
  await pagina!.evaluate((h) => {
    const el = document.querySelector(h) as (HTMLElement & { hide?: () => void });
    el.removeAttribute('open');
    el.hide?.();
  }, componente.host);
  await pagina!.waitForTimeout(80);
  await pagina!.evaluate((h) => document.querySelector(h)!.setAttribute('open', ''), componente.host);
  await pagina!.waitForFunction((c) => {
    const host = document.querySelector(c.host) as HTMLElement;
    let panel: HTMLElement | null = null;
    if (c.panel === 'popup') {
      const flotante = host.shadowRoot!.querySelector('iswc-floating') as HTMLElement;
      panel = flotante.shadowRoot!.querySelector('.popup') as HTMLElement;
    } else {
      panel = host.shadowRoot!.querySelector(`.${c.panel}`) as HTMLElement;
    }
    return panel.getBoundingClientRect().height > 0;
  }, componente, { timeout: 5_000 }).catch(() => null);
  await pagina!.waitForTimeout(120);
}

/** Cierra lo que quede abierto. */
async function cerrar(): Promise<void> {
  await pagina!.evaluate(() => {
    const hosts = ['#desplegable', '#desplegable-alto', '#selector', '#selector-alto', '#popover', '#popover-alto', '#globo'];
    for (const h of hosts) {
      const el = document.querySelector(h) as (HTMLElement & { hide?: () => void }) | null;
      if (!el) continue;
      el.removeAttribute('open');
      el.hide?.();
    }
  });
  await pagina!.keyboard.press('Escape');
  await pagina!.waitForTimeout(80);
}

/** Las aserciones de un panel: dentro de la ventana, con tamaño y sin que la caja lo recorte. */
function afirmar(medida: Medida, etiqueta: string, expect: (nombre: string, ok: boolean, detalle?: string) => void): void {
  expect(`${etiqueta}: el panel no se sale por la izquierda`, medida.left >= -0.5, `left=${medida.left}`);
  expect(`${etiqueta}: el panel no se sale por la derecha`, medida.right <= medida.vw + 0.5, `right=${medida.right} ventana=${medida.vw}`);
  expect(`${etiqueta}: el panel no se sale por arriba`, medida.top >= -0.5, `top=${medida.top}`);
  expect(`${etiqueta}: el panel no se sale por abajo`, medida.bottom <= medida.vh + 0.5, `bottom=${medida.bottom} ventana=${medida.vh}`);
  expect(`${etiqueta}: el panel tiene tamaño`, medida.ancho > 0 && medida.alto > 0, `ancho=${medida.ancho} alto=${medida.alto}`);
  expect(`${etiqueta}: la caja de alrededor recorta (overflow hidden)`, medida.recorta, `overflow=${medida.recorta}`);
}

/** La prueba de un componente en las cuatro esquinas y en las tres ventanas. */
async function medirEnEsquinas(
  componente: Componente,
  ventanas: { ancho: number; alto: number }[],
  esquinas: string[],
  expect: (nombre: string, ok: boolean, detalle?: string) => void,
): Promise<void> {
  for (const ventana of ventanas) {
    await pagina!.setViewportSize({ width: ventana.ancho, height: ventana.alto });
    await pagina!.waitForTimeout(150);
    for (const esquina of esquinas) {
      await situar(componente.nombre, esquina);
      await abrir(componente);
      const medida = await medir(componente);
      afirmar(medida, `${componente.nombre} ${ventana.ancho}px ${esquina}`, expect);
      await cerrar();
    }
  }
}

export default definirPruebas([
  {
    nombre: 'W-DE-01 el desplegable pegado a cada esquina no se sale de la pantalla',
    categoria: 'what',
    async correr({ expect }) {
      await medirEnEsquinas(COMPONENTES[0], VENTANAS, ESQUINAS, expect);
    },
  },
  {
    nombre: 'W-DE-02 el selector pegado a cada esquina no se sale de la pantalla',
    categoria: 'what',
    async correr({ expect }) {
      await medirEnEsquinas(COMPONENTES[1], VENTANAS, ESQUINAS, expect);
    },
  },
  {
    nombre: 'W-DE-03 el panel flotante pegado a cada esquina no se sale de la pantalla',
    categoria: 'what',
    async correr({ expect }) {
      await medirEnEsquinas(COMPONENTES[2], VENTANAS, ESQUINAS, expect);
    },
  },
  {
    nombre: 'W-DE-04 el globo pegado a cada esquina no se sale de la pantalla',
    categoria: 'what',
    async correr({ expect }) {
      await medirEnEsquinas(COMPONENTES[3], VENTANAS, ESQUINAS, expect);
    },
  },
  {
    nombre: 'W-DE-05 un panel mas alto que el hueco se recorta y hace scroll interno',
    categoria: 'what',
    async correr({ expect }) {
      // Con el disparador en el MEDIO el panel no cabe en ningun lado: se recorta al hueco que queda
      // (el que hay a cada lado del disparador) y su contenido hace scroll interno.
      for (const componente of COMPONENTES_ALTOS) {
        for (const ventana of [{ ancho: 320, alto: 568 }, { ancho: 390, alto: 844 }]) {
          await pagina!.setViewportSize({ width: ventana.ancho, height: ventana.alto });
          await pagina!.waitForTimeout(150);
          for (const esquina of CENTRO) {
            await situar(componente.nombre, esquina);
            await abrir(componente);
            const medida = await medir(componente);
            const etiqueta = `${componente.nombre} ${ventana.ancho}px ${esquina}`;
            afirmar(medida, etiqueta, expect);
            expect(`${etiqueta}: el panel hace scroll interno`, medida.desborda, 'el contenido no hace scroll');
            await cerrar();
          }
        }
      }
    },
  },
  {
    nombre: 'W-DE-06 con el zoom del 200 % ningun desplegable se sale de la pantalla',
    categoria: 'what',
    async correr({ expect }) {
      // El zoom del navegador se emula con las medidas del dispositivo: la ventana CSS se encoge a la
      // mitad y cada pixel CSS se dibuja en dos pixeles reales (igual que un zoom del 200 %).
      const cdp = await pagina!.context().newCDPSession(pagina!);
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 1440 / 2, height: 900 / 2, deviceScaleFactor: 2, mobile: false,
      });
      await pagina!.waitForTimeout(250);
      for (const componente of [...COMPONENTES, ...COMPONENTES_ALTOS]) {
        for (const esquina of ESQUINAS) {
          await situar(componente.nombre, esquina);
          await abrir(componente);
          const medida = await medir(componente);
          afirmar(medida, `zoom 200 % ${componente.nombre} ${esquina}`, expect);
          await cerrar();
        }
      }
      await cdp.send('Emulation.clearDeviceMetricsOverride');
    },
  },
], {
  antes: async () => {
    navegador = await lanzarNavegador();
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 20_000 });
    await pagina.waitForFunction(() => document.documentElement.dataset.desplegablesListo === '1', null, { timeout: 20_000 });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
