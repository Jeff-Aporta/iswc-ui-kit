// @contexto INDICE.md · agents/skills/README.md
// theme-toggle-contraste.test.ts — e2e del icono del interruptor de tema: su color sale del FONDO EFECTIVO
// donde está (con Panda el fondo de página va invertido), así que nunca queda casi negro sobre fondo oscuro.
//
//   W-TT-01  con claro y Panda el icono contrasta (>= 3:1) con el fondo donde está
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { type Browser } from 'playwright';
import { contraste } from './color.ts';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGE_URL = new URL('view/segment-picker/index.html', BASE).href;

type Page = Awaited<ReturnType<Browser['newPage']>>;
let navegador: Browser | null = null;
let page: Page | null = null;

export default definirPruebas([
  {
    nombre: 'W-TT-01 con claro y Panda el icono del tema contrasta con el fondo donde está',
    categoria: 'what',
    async correr({ expect }) {
      const p = page!;
      await p.evaluate(() => {
        document.documentElement.dataset.theme = 'light';
        document.documentElement.setAttribute('data-panda', '');
      });
      // Dos sitios con fondos opuestos: el pie, que pinta el suyo, y uno suelto sobre la página invertida.
      await p.evaluate(() => {
        const loose = document.createElement('div');
        loose.id = 'suelto';
        loose.style.cssText = 'background: var(--iswc-bg-page); color: var(--iswc-text-page)';
        loose.append(document.createElement('iswc-theme-toggle'));
        document.body.append(loose);
      });
      await p.waitForTimeout(600);
      for (const place of ['.iswc-pie', '#suelto']) {
        const r = await p.evaluate((place) => {
          const box = document.querySelector(place)!;
          const ico = box.querySelector('iswc-theme-toggle')?.shadowRoot?.querySelector('iswc-check-icon-button')?.shadowRoot?.querySelector('iswc-icon');
          return { color: ico ? getComputedStyle(ico).color : '', fondo: getComputedStyle(box).backgroundColor };
        }, place);
        expect(`${place}: el icono tiene color`, !!r.color, 'el icono no tiene color');
        const ratio = await contraste(p, r.color, r.fondo);
        expect(`${place}: el icono contrasta con el fondo efectivo (>= 3:1)`, ratio >= 3, `contraste=${ratio.toFixed(2)} icono=${r.color} fondo=${r.fondo}`);
      }
    },
  },
], {
  antes: async () => {
    navegador = await lanzarNavegador();
    const contexto = await navegador.newContext({ viewport: { width: 1280, height: 900 } });
    page = await contexto.newPage();
    await page.goto(PAGE_URL, { waitUntil: 'load' });
    await page.waitForFunction(() => !!customElements.get('iswc-theme-toggle'), null, { timeout: 40_000 });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    page = null;
  },
});
