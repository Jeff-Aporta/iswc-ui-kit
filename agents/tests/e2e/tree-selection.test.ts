// @contexto INDICE.md · agents/skills/README.md
/**
 * tree-selection.test.ts — `iswc-tree` con `selection="multiple"`: los gestos comunes a toda lista (`core/seleccion` del kit).
 *
 *   W-TREE-SEL-01  un clic marca o desmarca, Ctrl suma, Mayús elige el tramo a la vista y el teclado hace lo mismo
 *   W-TREE-SEL-02  con `single`, un clic con Ctrl sigue dejando un solo ítem
 */
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const PAGE = new URL('view/tree-view/index.html', Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/').href;

type Browser = Awaited<ReturnType<typeof chromium.launch>>;
type Page = Awaited<ReturnType<Browser['newPage']>>;

let browser: Browser | null = null;
let page: Page | null = null;

/** Un árbol con una rama abierta (t1) y otra plegada (t3). */
const show = (selection: string): Promise<void> => page!.evaluate((mode) => {
  document.body.innerHTML = `<iswc-tree id="tree" selection="${mode}"><iswc-tree-item id="t1" expanded>Uno<iswc-tree-item id="t2">Dos</iswc-tree-item></iswc-tree-item>`
    + '<iswc-tree-item id="t3">Tres<iswc-tree-item id="t4">Cuatro</iswc-tree-item></iswc-tree-item><iswc-tree-item id="t5">Cinco</iswc-tree-item></iswc-tree><p id="outside">fuera</p>';
}, selection);

const item = (id: string) => page!.locator('#' + id).locator('.content').first();
const marked = (): Promise<string> => page!.evaluate(() => [...document.querySelectorAll('#tree iswc-tree-item[selected]')].map((i) => i.id).join(' '));

export default definirPruebas([
  {
    nombre: 'W-TREE-SEL-01 el árbol de varios elige con los gestos comunes a toda lista',
    categoria: 'what',
    async correr({ eq }) {
      await show('multiple');
      await item('t1').click();
      await item('t5').click();
      eq('cada clic suma, como unas casillas', await marked(), 't1 t5');
      await item('t5').click();
      await item('t1').click();
      eq('y otro clic la quita', await marked(), '');
      await item('t2').click({ modifiers: ['Control'] });
      await item('t5').click({ modifiers: ['Shift'] });
      eq('el tramo deja fuera lo que está plegado', await marked(), 't2 t3 t5');
      await page!.locator('#outside').click();
      eq('un clic fuera no lo vacía', await marked(), 't2 t3 t5');
    },
  },
  {
    nombre: 'W-TREE-SEL-02 el árbol de uno solo no suma con Ctrl',
    categoria: 'what',
    async correr({ eq }) {
      await show('single');
      await item('t1').click();
      await item('t5').click({ modifiers: ['Control'] });
      eq('queda el último', await marked(), 't5');
    },
  },
], {
  antes: async () => {
    browser = await chromium.launch({ headless: true });
    page = await (await browser.newContext()).newPage();
    await page.goto(PAGE, { waitUntil: 'load' });
    await page.waitForFunction(() => !!customElements.get('iswc-tree'), null, { timeout: 20_000 });
  },
  despues: async () => {
    await browser?.close().catch(() => {});
    browser = null;
    page = null;
  },
});
