// @contexto INDICE.md · src/js/components/iswu/navigation/list-query.md
// list-query.test.ts — e2e de la consulta de una lista, en `view/list-query/index.html` (una consulta de mentira sobre 23 productos).
//
//   W-LQ-01  buscar, filtrar, ordenar y pasar de página cambian la lista; quitarlo todo conserva lo buscado.
//   W-LQ-02  a 375 y 1320 px el panel cabe, no se desplaza de lado, se usa con el teclado y Escape lo cierra.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { lanzarNavegador } from './navegador.ts';

const PAGE = new URL('view/list-query/index.html', Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/').href;
type Browser = Awaited<ReturnType<typeof lanzarNavegador>>;
type Page = Awaited<ReturnType<Awaited<ReturnType<Browser['newContext']>>['newPage']>>;

async function open(width: number, run: (p: Page) => Promise<void>): Promise<void> {
  const browser = await lanzarNavegador();
  try {
    const p = await (await browser.newContext({ viewport: { width, height: 820 } })).newPage();
    await p.goto(PAGE, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => document.documentElement.hasAttribute('data-list-query-ready'), null, { timeout: 60_000 });
    await run(p);
  } finally {
    await browser.close();
  }
}

/** Espera a que la lista empiece por un producto y a que haya tantos en total. */
const shows = (p: Page, first: string, total: number): Promise<boolean> => p.waitForFunction(([name, n]) =>
  document.querySelector('#items li')?.textContent?.startsWith(`${name} $`) && (document.querySelector('#query') as HTMLElement & { total: number }).total === n, [first, total] as const, { timeout: 5_000 }).then(() => true, () => false);

export default definirPruebas([
  {
    nombre: 'W-LQ-01 buscar, filtrar, ordenar y pasar de pagina cambian la lista',
    categoria: 'what',
    timeoutMs: 120_000,
    async correr({ expect, eq }) {
      await open(1320, async (p) => {
        expect('entra con todo', await shows(p, 'Hamburguesa 1', 23));
        await p.locator('#query iswc-pagination').locator('iswc-button.pagina').nth(1).click();
        expect('la página 2', await shows(p, 'Bebida 6', 23));
        await p.locator('#query input').first().fill('burg');
        await p.keyboard.press('Enter');
        expect('buscar vuelve a la primera página', await shows(p, 'Hamburguesa 1', 12));
        await p.locator('#query #trigger').click();
        await p.locator('#query [data-filter=price] input').first().fill('5000');
        await p.keyboard.press('Tab');
        expect('el rango estrecha', await shows(p, 'Hamburguesa 5', 10));
        await p.locator('#query iswc-tab').nth(1).click();
        await p.locator('#query [data-sort="-price"]').click();
        expect('de mayor a menor', await shows(p, 'Hamburguesa 23', 10));
        eq('el botón dice cuántos', (await p.locator('#query iswc-badge.count').textContent())?.trim(), '2');
        await p.locator('#query [data-clear]').click();
        expect('quitarlo todo conserva lo buscado', await shows(p, 'Hamburguesa 1', 12));
        eq('y vacía el campo', await p.locator('#query [data-filter=price] input').first().inputValue(), '');
      });
    },
  },
  {
    nombre: 'W-LQ-02 el panel cabe, no se desplaza de lado y se usa con el teclado',
    categoria: 'what',
    timeoutMs: 120_000,
    async correr({ expect }) {
      for (const width of [375, 1320]) {
        await open(width, async (p) => {
          await p.locator('#query #trigger').focus();
          await p.keyboard.press('Enter');
          const field = p.locator('#query [data-filter=price] input').nth(1);
          await field.waitFor({ state: 'visible', timeout: 5_000 });
          await field.focus();
          const box = await p.evaluate(() => {
            const panel = document.querySelector('#query')!.shadowRoot!.querySelector('.panel')!;
            const r = panel.getBoundingClientRect();
            return { left: r.left, right: r.right, wide: panel.scrollWidth - panel.clientWidth, page: document.documentElement.scrollWidth - innerWidth };
          });
          expect(`${width}: cabe entero`, box.left >= 0 && box.right <= width && box.wide <= 1 && box.page <= 0, JSON.stringify(box));
          await p.keyboard.press('Escape');
          expect(`${width}: Escape lo cierra`, await field.waitFor({ state: 'hidden', timeout: 5_000 }).then(() => true, () => false));
        });
      }
    },
  },
]);
