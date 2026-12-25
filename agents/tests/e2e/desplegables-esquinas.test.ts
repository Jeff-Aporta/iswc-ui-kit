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
import { lanzarNavegador } from './browser.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGE_URL = new URL('view/desplegables-esquinas/index.html', BASE).href;
/** Las ventanas en las que se mide (las del plan: 320, 390 y 1440 px). */
const SIZES = [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
];
/** Las cuatro esquinas: el disparador va pegado a cada una. */
const CORNERS = ['sup-izq', 'sup-der', 'inf-izq', 'inf-der'];
/** El disparador en el MEDIO: el caso en el que el panel no cabe en ningun lado (aun asi no se sale). */
const CENTER = ['centro'];
/** Los cuatro desplegables del kit (el identificador del host y el panel que se mide). */
type Component = { name: string; host: string; panel: string };
const COMPONENTS: Component[] = [
  { name: 'desplegable', host: '#desplegable', panel: 'menu' },
  { name: 'selector', host: '#selector', panel: 'listbox' },
  { name: 'popover', host: '#popover', panel: 'popup' },
  { name: 'globo', host: '#globo', panel: 'popup' },
];
/** Los paneles que son mas altos que el hueco: tienen que recortarse y hacer scroll interno. */
const TALL_COMPONENTS: Component[] = [
  { name: 'desplegable-height', host: '#desplegable-height', panel: 'menu' },
  { name: 'selector-height', host: '#selector-height', panel: 'listbox' },
  { name: 'popover-height', host: '#popover-height', panel: 'popup' },
];

type Browser = Awaited<ReturnType<typeof lanzarNavegador>>;
type Page = Awaited<ReturnType<Browser['newPage']>>;

let browser: Browser | null = null;
let page: Page | null = null;

/** El rect del panel abierto, el de la caja que lo rodea y el tamaño de la ventana (en CSS px). */
type Measure = { left: number; top: number; right: number; bottom: number; width: number; height: number; vw: number; vh: number; overflows: boolean; clips: boolean };

/**
 * Mide el panel del componente: el `.menu` del desplegable, el `.listbox` del selector y el `.popup`
 * del `iswc-floating` (el panel flotante y el globo). Dice tambien si la caja de alrededor recorta
 * (su `overflow` es `hidden`).
 */
async function measurePanel(component: Component): Promise<Measure> {
  return page!.evaluate((c) => {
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
    let overflows = false;
    const visitar = (raiz: ParentNode): void => {
      for (const e of Array.from(raiz.querySelectorAll('*'))) {
        const st = getComputedStyle(e);
        if (/auto|scroll/.test(st.overflowY) && e.scrollHeight > e.clientHeight + 1) overflows = true;
        const hr = (e as HTMLElement).shadowRoot;
        if (hr) visitar(hr);
      }
    };
    // Se recorre el shadow del componente entero: el contenido que hace scroll puede vivir dentro del
    // panel (el que el panel flotante recorta) y no ser su descendiente en el arbol del DOM.
    visitar(host.shadowRoot!);
    if (panel.scrollHeight > panel.clientHeight + 1) overflows = true;
    return {
      left: r.left, top: r.top, right: r.right, bottom: r.bottom,
      width: r.width, height: r.height,
      vw: window.innerWidth, vh: window.innerHeight,
      overflows,
      clips: getComputedStyle(grupo).overflow === 'hidden',
    };
  }, component);
}

/** Coloca el disparador en la esquina y en el componente que se va a medir. */
async function place(component: string, corner: string): Promise<void> {
  await page!.evaluate((d) => {
    document.documentElement.dataset.component = d.component;
    document.documentElement.dataset.corner = d.corner;
  }, { component, corner });
  await page!.waitForTimeout(80);
}

/**
 * Abre el componente indicado (el disparador vive en la caja de la esquina). Se abre por su API
 * publica (el atributo `open`) y se espera a que el panel tenga tamano (si no lo tiene, la medicion
 * lo dira).
 */
async function openPanel(component: Component): Promise<void> {
  await page!.evaluate((h) => {
    const el = document.querySelector(h) as (HTMLElement & { hide?: () => void });
    el.removeAttribute('open');
    el.hide?.();
  }, component.host);
  await page!.waitForTimeout(80);
  await page!.evaluate((h) => document.querySelector(h)!.setAttribute('open', ''), component.host);
  await page!.waitForFunction((c) => {
    const host = document.querySelector(c.host) as HTMLElement;
    let panel: HTMLElement | null = null;
    if (c.panel === 'popup') {
      const flotante = host.shadowRoot!.querySelector('iswc-floating') as HTMLElement;
      panel = flotante.shadowRoot!.querySelector('.popup') as HTMLElement;
    } else {
      panel = host.shadowRoot!.querySelector(`.${c.panel}`) as HTMLElement;
    }
    return panel.getBoundingClientRect().height > 0;
  }, component, { timeout: 5_000 }).catch(() => null);
  await page!.waitForTimeout(120);
}

/** Cierra lo que quede abierto. */
async function closePanel(): Promise<void> {
  await page!.evaluate(() => {
    const hosts = ['#desplegable', '#desplegable-height', '#selector', '#selector-height', '#popover', '#popover-height', '#globo'];
    for (const h of hosts) {
      const el = document.querySelector(h) as (HTMLElement & { hide?: () => void }) | null;
      if (!el) continue;
      el.removeAttribute('open');
      el.hide?.();
    }
  });
  await page!.keyboard.press('Escape');
  await page!.waitForTimeout(80);
}

/** Las aserciones de un panel: dentro de la size, con tamaño y sin que la caja lo recorte. */
function assertPanel(measure: Measure, label: string, expect: (name: string, ok: boolean, detail?: string) => void): void {
  expect(`${label}: el panel no se sale por la izquierda`, measure.left >= -0.5, `left=${measure.left}`);
  expect(`${label}: el panel no se sale por la derecha`, measure.right <= measure.vw + 0.5, `right=${measure.right} size=${measure.vw}`);
  expect(`${label}: el panel no se sale por arriba`, measure.top >= -0.5, `top=${measure.top}`);
  expect(`${label}: el panel no se sale por abajo`, measure.bottom <= measure.vh + 0.5, `bottom=${measure.bottom} size=${measure.vh}`);
  expect(`${label}: el panel tiene tamaño`, measure.width > 0 && measure.height > 0, `width=${measure.width} height=${measure.height}`);
  expect(`${label}: la caja de alrededor clips (overflow hidden)`, measure.clips, `overflow=${measure.clips}`);
}

/** La prueba de un componente en las cuatro esquinas y en las tres sizes. */
async function measureInCorners(
  component: Component,
  sizes: { width: number; height: number }[],
  corners: string[],
  expect: (name: string, ok: boolean, detail?: string) => void,
): Promise<void> {
  for (const size of sizes) {
    await page!.setViewportSize({ width: size.width, height: size.height });
    await page!.waitForTimeout(150);
    for (const corner of corners) {
      await place(component.name, corner);
      await openPanel(component);
      const measure = await measurePanel(component);
      assertPanel(measure, `${component.name} ${size.width}px ${corner}`, expect);
      await closePanel();
    }
  }
}

export default definirPruebas([
  {
    name: 'W-DE-01 el desplegable pegado a cada corner no se sale de la pantalla',
    categoria: 'what',
    async correr({ expect }) {
      await measureInCorners(COMPONENTS[0], SIZES, CORNERS, expect);
    },
  },
  {
    name: 'W-DE-02 el selector pegado a cada corner no se sale de la pantalla',
    categoria: 'what',
    async correr({ expect }) {
      await measureInCorners(COMPONENTS[1], SIZES, CORNERS, expect);
    },
  },
  {
    name: 'W-DE-03 el panel flotante pegado a cada corner no se sale de la pantalla',
    categoria: 'what',
    async correr({ expect }) {
      await measureInCorners(COMPONENTS[2], SIZES, CORNERS, expect);
    },
  },
  {
    name: 'W-DE-04 el globo pegado a cada corner no se sale de la pantalla',
    categoria: 'what',
    async correr({ expect }) {
      await measureInCorners(COMPONENTS[3], SIZES, CORNERS, expect);
    },
  },
  {
    name: 'W-DE-05 un panel mas height que el hueco se clips y hace scroll interno',
    categoria: 'what',
    async correr({ expect }) {
      // Con el disparador en el MEDIO el panel no cabe en ningun lado: se recorta al hueco que queda
      // (el que hay a cada lado del disparador) y su contenido hace scroll interno.
      for (const component of TALL_COMPONENTS) {
        for (const size of [{ width: 320, height: 568 }, { width: 390, height: 844 }]) {
          await page!.setViewportSize({ width: size.width, height: size.height });
          await page!.waitForTimeout(150);
          for (const corner of CENTER) {
            await place(component.name, corner);
            await openPanel(component);
            const measure = await measurePanel(component);
            const label = `${component.name} ${size.width}px ${corner}`;
            assertPanel(measure, label, expect);
            expect(`${label}: el panel hace scroll interno`, measure.overflows, 'el contenido no hace scroll');
            await closePanel();
          }
        }
      }
    },
  },
  {
    name: 'W-DE-06 con el zoom del 200 % ningun desplegable se sale de la pantalla',
    categoria: 'what',
    async correr({ expect }) {
      // El zoom del navegador se emula con las medidas del dispositivo: la size CSS se encoge a la
      // mitad y cada pixel CSS se dibuja en dos pixeles reales (igual que un zoom del 200 %).
      const cdp = await page!.context().newCDPSession(page!);
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 1440 / 2, height: 900 / 2, deviceScaleFactor: 2, mobile: false,
      });
      await page!.waitForTimeout(250);
      for (const component of [...COMPONENTS, ...TALL_COMPONENTS]) {
        for (const corner of CORNERS) {
          await place(component.name, corner);
          await openPanel(component);
          const measure = await measurePanel(component);
          assertPanel(measure, `zoom 200 % ${component.name} ${corner}`, expect);
          await closePanel();
        }
      }
      await cdp.send('Emulation.clearDeviceMetricsOverride');
    },
  },
], {
  antes: async () => {
    browser = await lanzarNavegador();
    const contexto = await browser.newContext();
    page = await contexto.newPage();
    await page.goto(PAGE_URL, { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 20_000 });
    await page.waitForFunction(() => document.documentElement.dataset.desplegablesListo === '1', null, { timeout: 20_000 });
  },
  despues: async () => {
    await browser?.close().catch(() => {});
    browser = null;
    page = null;
  },
});
