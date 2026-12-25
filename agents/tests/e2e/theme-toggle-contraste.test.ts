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
const PAGINA = new URL('view/segment-picker/index.html', BASE).href;

type Pagina = Awaited<ReturnType<Browser['newPage']>>;
let navegador: Browser | null = null;
let pagina: Pagina | null = null;

export default definirPruebas([
  {
    nombre: 'W-TT-01 con claro y Panda el icono del tema contrasta con el fondo donde está',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      await p.evaluate(() => {
        document.documentElement.dataset.theme = 'light';
        document.documentElement.setAttribute('data-panda', '');
      });
      await p.waitForTimeout(300);
      const r = await p.evaluate(() => {
        const tt = document.querySelector('iswc-theme-toggle');
        const ico = tt?.shadowRoot?.querySelector('iswc-check-icon-button')?.shadowRoot?.querySelector('iswc-icon');
        // El fondo efectivo: el de la página donde vive el control (el navegador lo resuelve a rgb).
        const muestra = document.createElement('div');
        muestra.style.background = 'var(--iswc-bg-page)';
        document.body.appendChild(muestra);
        const fondo = getComputedStyle(muestra).backgroundColor;
        muestra.remove();
        return { color: ico ? getComputedStyle(ico).color : '', fondo };
      });
      expect('el icono tiene color', !!r.color, 'el icono no tiene color');
      const ratio = await contraste(p, r.color, r.fondo);
      expect('el icono contrasta con el fondo efectivo (>= 3:1)', ratio >= 3, `contraste=${ratio.toFixed(2)} icono=${r.color} fondo=${r.fondo}`);
    },
  },
], {
  antes: async () => {
    navegador = await lanzarNavegador();
    const contexto = await navegador.newContext({ viewport: { width: 1280, height: 900 } });
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => !!customElements.get('iswc-theme-toggle'), null, { timeout: 40_000 });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
