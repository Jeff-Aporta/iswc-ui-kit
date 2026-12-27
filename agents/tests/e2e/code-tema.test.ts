// @contexto INDICE.md · agents/skills/README.md
// code-tema.test.ts — e2e del tema de <iswc-code>: sale de la superficie donde está, no del documento.
//
//   W-CODE-T-01  con Panda, dentro de un papel, el bloque sigue el tema del papel (en claro y en oscuro)
//   W-CODE-T-02  una tarjeta con su propio `color-scheme` manda sobre el tema de la página
//   W-CODE-T-03  al cambiar el modo de la página el bloque se vuelve a pintar
//   W-CODE-T-04  el código en línea, sin fondo propio, se lee sobre la superficie que tiene debajo
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { type Browser } from 'playwright';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGE_URL = new URL('view/segment-picker/index.html', BASE).href;

type Page = Awaited<ReturnType<Browser['newPage']>>;
let browser: Browser | null = null;
let page: Page | null = null;

/** Pone el modo de la página y devuelve el fondo del bloque de cada tarjeta. */
function backgrounds(p: Page, theme: 'light' | 'dark', panda: boolean): Promise<Record<string, string>> {
  return p.evaluate(({ theme, panda }) => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.toggleAttribute('data-panda', panda);
    document.dispatchEvent(new CustomEvent('iswc-theme-change'));
    const read = (id: string) => getComputedStyle(document.querySelector(`#${id} iswc-code`)!).getPropertyValue('--iswc-code-bg').trim();
    return { paper: read('card-paper'), light: read('card-light'), dark: read('card-dark') };
  }, { theme, panda });
}

export default definirPruebas([
  {
    nombre: 'W-CODE-T-01 con Panda el bloque dentro de un papel sigue el tema del papel',
    categoria: 'what',
    async correr({ expect }) {
      for (const theme of ['light', 'dark'] as const) {
        const r = await backgrounds(page!, theme, true);
        expect(`papel ${theme} con Panda: preset ${theme}`, r.light !== r.dark && r.paper === r[theme], `papel=${r.paper} claro=${r.light} oscuro=${r.dark}`);
      }
    },
  },
  {
    nombre: 'W-CODE-T-02 la tarjeta con su propio color-scheme manda sobre la pagina',
    categoria: 'what',
    async correr({ expect }) {
      for (const theme of ['light', 'dark'] as const) {
        for (const panda of [false, true]) {
          const r = await backgrounds(page!, theme, panda);
          expect(`pagina ${theme}, panda=${panda}: la tarjeta clara y la oscura difieren`, !!r.light && r.light !== r.dark, `claro=${r.light} oscuro=${r.dark}`);
        }
      }
    },
  },
  {
    nombre: 'W-CODE-T-03 al cambiar el modo de la pagina el bloque se vuelve a pintar',
    categoria: 'what',
    async correr({ expect }) {
      const light = await backgrounds(page!, 'light', false);
      const dark = await backgrounds(page!, 'dark', false);
      expect('el papel cambia con la pagina', light.paper === light.light && dark.paper === dark.dark, `claro=${light.paper} oscuro=${dark.paper}`);
    },
  },
  {
    nombre: 'W-CODE-T-04 el codigo en linea se lee sobre la superficie que tiene debajo',
    categoria: 'what',
    async correr({ expect }) {
      for (const theme of ['light', 'dark'] as const) {
        const ratio = await page!.evaluate(async (theme) => {
          document.documentElement.dataset.theme = theme;
          document.documentElement.removeAttribute('data-panda');
          document.dispatchEvent(new CustomEvent('iswc-theme-change'));
          document.querySelector('#inline-case')?.remove();
          document.body.insertAdjacentHTML('beforeend', `<p id="inline-case" data-iswc-surface="paper" style="background: var(--iswc-bg-elev)">hola <iswc-code mode="inline" theme="brand-mono" readonly value="limit">limit</iswc-code></p>`);
          const box = document.querySelector<HTMLElement>('#inline-case')!;
          const code = box.querySelector('iswc-code')!;
          for (let i = 0; i < 100 && !code.shadowRoot?.querySelector('.editor-host')?.textContent?.includes('limit'); i++) await new Promise((r) => setTimeout(r, 50));
          await new Promise((r) => setTimeout(r, 400));
          const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
          const luminance = (color: string): number => {
            canvas.fillStyle = color;
            canvas.fillRect(0, 0, 1, 1);
            const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
            return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
          };
          const [low, high] = [luminance(getComputedStyle(code).color), luminance(getComputedStyle(box).backgroundColor)].sort((x, y) => x - y);
          return (high! + 0.05) / (low! + 0.05);
        }, theme);
        expect(`${theme}: contrasta 4.5:1 o mas`, ratio >= 4.5, ratio.toFixed(2));
      }
    },
  },
], {
  antes: async () => {
    browser = await lanzarNavegador();
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    page = await context.newPage();
    await page.goto(PAGE_URL, { waitUntil: 'load' });
    await page.evaluate(() => {
      const card = (id: string, attrs: string) => `<div id="${id}" ${attrs}><iswc-code data-language="json" value='{"a": 1}'></iswc-code></div>`;
      document.body.insertAdjacentHTML('beforeend', card('card-paper', 'data-iswc-surface="paper"') + card('card-light', 'style="color-scheme: light"') + card('card-dark', 'style="color-scheme: dark"'));
    });
    await page.waitForFunction(() => [...document.querySelectorAll('iswc-code')].length >= 3 && [...document.querySelectorAll('iswc-code')].every((el) => (el as HTMLElement & { ready?: boolean }).ready), null, { timeout: 40_000 });
  },
  despues: async () => {
    await browser?.close().catch(() => {});
    browser = null;
    page = null;
  },
});
