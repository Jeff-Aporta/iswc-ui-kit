// @contexto INDICE.md · agents/skills/README.md
// paneles-viewport.test.ts — e2e de los paneles flotantes: al abrirse, quedan COMPLETOS dentro de la
// ventana (el motor del kit los voltea o los desplaza) y, si no caben de alto, hacen scroll interno.
// La página de prueba es `view/paneles-viewport/index.html`.
//
//   W-PV-01  el panel pegado a cada borde de la ventana queda entero dentro de ella (390 y 1280 px).
//   W-PV-05  un globo nunca se ve antes de estar colocado (ni la primera vez).
//   W-PV-02  un panel más alto que la ventana se recorta y hace scroll interno.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/paneles-viewport/index.html', BASE).href;
/** Las ventanas en las que se mide. */
const VENTANAS = [
  { ancho: 390, alto: 844 },
  { ancho: 1280, alto: 800 },
];
/** Los cuatro bordes: el disparador va pegado a cada esquina. */
const ESQUINAS = ['sup-izq', 'sup-der', 'inf-izq', 'inf-der'];

type Navegador = Awaited<ReturnType<typeof lanzarNavegador>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** El rect del panel abierto (el listbox vive en el shadow, en el top layer). */
async function rectPanel(selector: string): Promise<{ left: number; top: number; right: number; bottom: number; alto: number; scroll: number; cliente: number }> {
  return pagina!.evaluate((sel) => {
    const host = document.querySelector(sel) as HTMLElement;
    const lista = (host.shadowRoot!.querySelector('.listbox') as HTMLElement);
    const r = lista.getBoundingClientRect();
    return {
      left: r.left,
      top: r.top,
      right: r.right,
      bottom: r.bottom,
      alto: r.height,
      scroll: lista.scrollHeight,
      cliente: lista.clientHeight,
    };
  }, selector);
}

/** Abre el panel de un disparador (el listbox vive en un dialog modal del top layer). */
async function abrir(selector: string): Promise<void> {
  await pagina!.keyboard.press('Escape');
  await pagina!.waitForTimeout(150);
  await pagina!.locator(`${selector} .trigger`).click();
  await pagina!.waitForTimeout(300);
}

/** El rect del menu de contexto abierto (el panel vive en el shadow). */
async function rectContextMenu(): Promise<{ left: number; top: number; right: number; bottom: number }> {
  return pagina!.evaluate(() => {
    const host = document.querySelector('#menu-inf-der') as HTMLElement;
    const panel = host.shadowRoot!.querySelector('.panel') as HTMLElement;
    const r = panel.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  });
}

/** El rect del mega-menu abierto (el panel vive en el shadow). */
async function rectMegaMenu(): Promise<{ left: number; top: number; right: number; bottom: number }> {
  return pagina!.evaluate(() => {
    const host = document.querySelector('#mega-inf-izq') as HTMLElement;
    const panel = host.shadowRoot!.querySelector('.panel') as HTMLElement;
    const r = panel.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  });
}

export default definirPruebas([
  {
    nombre: 'W-PV-01 el panel pegado a cada borde queda entero dentro de la ventana',
    categoria: 'what',
    async correr({ expect }) {
      for (const ventana of VENTANAS) {
        await pagina!.setViewportSize({ width: ventana.ancho, height: ventana.alto });
        await pagina!.waitForTimeout(200);
        for (const esquina of ESQUINAS) {
          await abrir(`#${esquina}`);
          const r = await rectPanel(`#${esquina}`);
          const etiqueta = `${ventana.ancho}px ${esquina}`;
          expect(`${etiqueta}: el panel no se sale por la izquierda`, r.left >= -0.5, `left=${r.left}`);
          expect(`${etiqueta}: el panel no se sale por la derecha`, r.right <= ventana.ancho + 0.5, `right=${r.right} ventana=${ventana.ancho}`);
          expect(`${etiqueta}: el panel no se sale por arriba`, r.top >= -0.5, `top=${r.top}`);
          expect(`${etiqueta}: el panel no se sale por abajo`, r.bottom <= ventana.alto + 0.5, `bottom=${r.bottom} ventana=${ventana.alto}`);
          expect(`${etiqueta}: el panel tiene alto`, r.alto > 0, `alto=${r.alto}`);
        }
      }
    },
  },
  {
    nombre: 'W-PV-03 el menu de contexto pegado a cada borde queda entero dentro de la ventana',
    categoria: 'what',
    async correr({ expect }) {
      for (const ventana of VENTANAS) {
        await pagina!.setViewportSize({ width: ventana.ancho, height: ventana.alto });
        await pagina!.waitForTimeout(200);
        const puntos = [
          { nombre: 'arriba-izq', x: 2, y: 2 },
          { nombre: 'arriba-der', x: ventana.ancho - 2, y: 2 },
          { nombre: 'abajo-izq', x: 2, y: ventana.alto - 2 },
          { nombre: 'abajo-der', x: ventana.ancho - 2, y: ventana.alto - 2 },
        ];
        for (const punto of puntos) {
          await pagina!.evaluate((p) => {
            const menu = document.querySelector('#menu-inf-der') as unknown as { openAt: (x: number, y: number) => void };
            menu.openAt(p.x, p.y);
          }, punto);
          await pagina!.waitForTimeout(250);
          const r = await rectContextMenu();
          const etiqueta = `${ventana.ancho}px ${punto.nombre}`;
          expect(`${etiqueta}: el menu no se sale por la izquierda`, r.left >= -0.5, `left=${r.left}`);
          expect(`${etiqueta}: el menu no se sale por la derecha`, r.right <= ventana.ancho + 0.5, `right=${r.right}`);
          expect(`${etiqueta}: el menu no se sale por arriba`, r.top >= -0.5, `top=${r.top}`);
          expect(`${etiqueta}: el menu no se sale por abajo`, r.bottom <= ventana.alto + 0.5, `bottom=${r.bottom}`);
          await pagina!.evaluate(() => {
            const menu = document.querySelector('#menu-inf-der') as unknown as { close: () => void };
            menu.close();
          });
          await pagina!.waitForTimeout(100);
        }
      }
    },
  },
  {
    nombre: 'W-PV-04 el mega-menu pegado al borde queda entero dentro de la ventana',
    categoria: 'what',
    async correr({ expect }) {
      for (const ventana of VENTANAS) {
        await pagina!.setViewportSize({ width: ventana.ancho, height: ventana.alto });
        await pagina!.waitForTimeout(200);
        // Cierra lo que deje abierto la prueba anterior: un select abierto pone su
        // lista en el top layer y se traga el clic del mega-menu.
        await pagina!.keyboard.press('Escape');
        await pagina!.waitForTimeout(150);
        await pagina!.locator('#mega-inf-izq .trigger').click();
        await pagina!.waitForTimeout(300);
        const r = await rectMegaMenu();
        const etiqueta = `${ventana.ancho}px mega-menu`;
        expect(`${etiqueta}: el panel no se sale por la izquierda`, r.left >= -0.5, `left=${r.left}`);
        expect(`${etiqueta}: el panel no se sale por la derecha`, r.right <= ventana.ancho + 0.5, `right=${r.right}`);
        expect(`${etiqueta}: el panel no se sale por arriba`, r.top >= -0.5, `top=${r.top}`);
        expect(`${etiqueta}: el panel no se sale por abajo`, r.bottom <= ventana.alto + 0.5, `bottom=${r.bottom}`);
        await pagina!.keyboard.press('Escape');
        await pagina!.waitForTimeout(150);
      }
    },
  },
  {
    nombre: 'W-PV-05 el globo solo se ve cuando ya esta en su sitio, tambien la primera vez',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.setViewportSize({ width: 1280, height: 800 });
      await pagina!.keyboard.press('Escape');
      const vistos = await pagina!.evaluate(async () => {
        const boton = document.querySelector('#con-globo')!.getBoundingClientRect();
        const host = document.querySelector('#globo')!;
        const popup = host.shadowRoot!.querySelector('iswc-floating')!.shadowRoot!.querySelector<HTMLElement>('.popup')!;
        host.setAttribute('open', '');
        const lejos: string[] = [];
        let visible = 0;
        const fin = performance.now() + 1500;
        while (performance.now() < fin) {
          await new Promise(requestAnimationFrame);
          if (popup.hidden || getComputedStyle(popup).visibility !== 'visible') continue;
          visible++;
          const r = popup.getBoundingClientRect();
          if (r.left < boton.right || Math.abs(r.top - boton.top) > 60) lejos.push(`${Math.round(r.left)},${Math.round(r.top)}`);
        }
        return { visible, lejos };
      });
      expect('el globo llega a verse', vistos.visible > 5, `cuadros=${vistos.visible}`);
      expect('nunca se ve fuera de su sitio', vistos.lejos.length === 0, vistos.lejos.slice(0, 4).join(' | '));
    },
  },
  {
    nombre: 'W-PV-02 un panel mas alto que la ventana se recorta y hace scroll interno',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.setViewportSize({ width: 390, height: 400 });
      await pagina!.waitForTimeout(200);
      await abrir('#muchas');
      const r = await rectPanel('#muchas');
      expect('el panel no se sale por abajo', r.bottom <= 400.5, `bottom=${r.bottom}`);
      expect('el panel no se sale por arriba', r.top >= -0.5, `top=${r.top}`);
      expect('el panel hace scroll interno', r.scroll > r.cliente + 1, `scroll=${r.scroll} cliente=${r.cliente}`);
    },
  },
], {
  antes: async () => {
    navegador = await lanzarNavegador();
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 20_000 });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
