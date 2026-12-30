// @contexto INDICE.md · src/js/components/iswu/actions/dropdown.md
// desplegable-lado.test.ts — e2e: un desplegable se abre del lado que se le pide.
//
//   W-DLA-01  si cabe entero en el lado pedido, sale ahi (aunque a los lados haya mas hueco) y `bottom` va centrado.
//   W-DLA-02  si no cabe, se vuelca y sigue dentro de la ventana.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/split-bill/index.html', BASE).href;

type Caja = { x: number; y: number; w: number; h: number };
type Medida = { boton: Caja; panel: Caja; lado: string };

/** Abre un desplegable con su boton a `alto` px del borde de arriba, en el centro, y mide los dos. */
async function medir(lado: string, alto: number): Promise<Medida> {
  const navegador = await lanzarNavegador();
  try {
    const p = await navegador.newPage({ viewport: { width: 1200, height: 900 } });
    await p.goto(PAGINA, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => 'iswcLoader' in globalThis, null, { timeout: 60_000 });
    await p.evaluate(async ([donde, top]) => {
      await (globalThis as unknown as { iswcLoader: { load: (...t: string[]) => Promise<unknown> } }).iswcLoader.load('iswc-dropdown', 'iswc-dropdown-item');
      const caja = document.createElement('div');
      caja.id = 'caja';
      caja.style.cssText = `position:fixed;left:530px;top:${top}px;z-index:9`;
      caja.innerHTML = `<iswc-dropdown placement="${donde}"><button slot="trigger" style="width:140px;height:40px">Abrir</button>${'<iswc-dropdown-item>Una opción</iswc-dropdown-item>'.repeat(6)}</iswc-dropdown>`;
      document.body.append(caja);
    }, [lado, String(alto)] as const);
    await p.waitForFunction(() => !!document.querySelector('#caja iswc-dropdown')?.shadowRoot?.querySelector('.menu'));
    await p.locator('#caja button').click();
    await p.waitForTimeout(600);
    return await p.evaluate(() => {
      const d = document.querySelector('#caja iswc-dropdown')!;
      const menu = d.shadowRoot!.querySelector<HTMLElement>('.menu')!;
      const caja = (e: Element): Caja => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
      return { boton: caja(d.querySelector('button')!), panel: caja(menu), lado: menu.dataset.currentPlacement ?? '' };
    });
  } finally {
    await navegador.close();
  }
}

export default definirPruebas([
  {
    nombre: 'W-DLA-01 si cabe en el lado pedido, se abre ahi',
    categoria: 'what',
    timeoutMs: 90_000,
    correr: async ({ expect }) => {
      const m = await medir('bottom', 430);
      const dice = JSON.stringify(m);
      expect('hay panel', m.panel.h > 60, dice);
      expect('sale debajo del boton', m.panel.y >= m.boton.y + m.boton.h - 1, dice);
      expect('y centrado con el', Math.abs(m.panel.x + m.panel.w / 2 - (m.boton.x + m.boton.w / 2)) < 2, dice);
    },
  },
  {
    nombre: 'W-DLA-02 si no cabe, se vuelca sin salirse',
    categoria: 'what',
    timeoutMs: 90_000,
    correr: async ({ expect }) => {
      const m = await medir('bottom', 850);
      const dice = JSON.stringify(m);
      expect('hay panel', m.panel.h > 60, dice);
      expect('no queda debajo', m.lado !== 'bottom', dice);
      expect('cabe entero en la ventana', m.panel.y >= 0 && m.panel.y + m.panel.h <= 900 && m.panel.x >= 0 && m.panel.x + m.panel.w <= 1200, dice);
    },
  },
]);
