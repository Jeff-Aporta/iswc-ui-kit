// @contexto INDICE.md · agents/skills/README.md
// batch-bar.test.ts — e2e de `<iswc-batch-bar>` sobre `view/batch-bar/index.html`, con capturas a 1320, 768 y 375 px, clara y
// oscura, en `.tmp/capturas/batch-bar-<ancho>-<modo>.png`.
//
//   W-BB-E1  dice cuántos hay y apaga la acción que no aplica.
//   W-BB-E2  elegir una acción avisa cuál.
//   W-BB-E3  el teclado recorre los botones y Escape suelta; sin nada elegido la barra no se ve.
//   W-BB-E4  a 1320, 768 y 375 px, clara y oscura, nada se sale ni se recorta y soltar sigue junto al conteo; con movimiento reducido no se anima.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/batch-bar/index.html', BASE).href;
const ESPERA = 25_000;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

async function abrir(): Promise<void> {
  await pagina!.goto(PAGINA, { waitUntil: 'load' });
  await pagina!.waitForFunction(
    () => document.documentElement.hasAttribute('data-batch-bar-ready') && !!document.querySelector('#lote')?.shadowRoot?.querySelector('iswc-button[data-accion]'),
    null,
    { timeout: ESPERA },
  );
}

/** Lo que se ve en una barra. */
function barra(id: string) {
  return pagina!.evaluate((sel) => {
    const host = document.querySelector<HTMLElement>(sel)!;
    const raiz = host.shadowRoot!;
    return {
      cuantos: raiz.querySelector('.cuantos')?.textContent?.trim() ?? '',
      apagadas: Array.from(raiz.querySelectorAll('iswc-button[data-accion][disabled]')).map((b) => b.getAttribute('data-accion')).join(),
      visible: host.getBoundingClientRect().height > 0,
    };
  }, `#${id}`);
}

export default definirPruebas([
  {
    nombre: 'W-BB-E1 la barra dice cuántos hay y apaga la acción que no aplica',
    categoria: 'what',
    async correr({ expect }) {
      await abrir();
      const tres = await barra('lote');
      const uno = await barra('uno');
      expect('dice tres', tres.cuantos === '3 elegidos', tres.cuantos);
      expect('con tres no se puede abrir', tres.apagadas === 'abrir', tres.apagadas);
      expect('con uno no se puede unir', uno.apagadas === 'unir', uno.apagadas);
    },
  },
  {
    nombre: 'W-BB-E2 elegir una acción de la barra avisa cuál',
    categoria: 'what',
    async correr({ expect }) {
      await abrir();
      await pagina!.locator('#lote iswc-button[data-accion="mover"]').click();
      const log = await pagina!.locator('#log li').first().textContent();
      expect('avisa la acción y la cantidad', log === 'acción: mover · 3', String(log));
    },
  },
  {
    nombre: 'W-BB-E3 la barra se recorre con el teclado y Escape suelta',
    categoria: 'what',
    async correr({ expect }) {
      await abrir();
      await pagina!.locator('#lote iswc-button[data-accion="mover"]').focus();
      await pagina!.keyboard.press('ArrowRight');
      await pagina!.keyboard.press('Enter');
      const log = await pagina!.locator('#log li').first().textContent();
      expect('la flecha salta la apagada', log === 'acción: unir · 3', String(log));
      await pagina!.keyboard.press('Escape');
      await pagina!.waitForFunction(() => document.querySelector<HTMLElement>('#lote')!.getBoundingClientRect().height === 0, null, { timeout: ESPERA });
      expect('soltar avisa', (await pagina!.locator('#log li').first().textContent()) === 'soltar', 'no avisó');
    },
  },
  {
    nombre: 'W-BB-E4 la barra cabe a 1320, 768 y 375 px, clara y oscura, y respeta el movimiento reducido',
    categoria: 'what',
    async correr({ expect }) {
      await Deno.mkdir('.tmp/capturas', { recursive: true });
      await pagina!.emulateMedia({ reducedMotion: 'reduce' });
      for (const ancho of [1320, 768, 375]) {
        await pagina!.setViewportSize({ width: ancho, height: 720 });
        await abrir();
        for (const modo of ['light', 'dark']) {
          await pagina!.evaluate((m) => document.documentElement.setAttribute('data-theme', m), modo);
          const r = await pagina!.evaluate(() => {
            const raiz = document.querySelector('#lote')!.shadowRoot!;
            const base = raiz.querySelector<HTMLElement>('.base')!;
            const marco = base.getBoundingClientRect();
            const fuera = Array.from(raiz.querySelectorAll('iswc-button')).filter((b) => {
              const c = b.getBoundingClientRect();
              return c.left < marco.left - 1 || c.right > marco.right + 1;
            }).length;
            const centro = (e: Element) => { const c = e.getBoundingClientRect(); return c.top + c.height / 2; };
            const sueltas = Array.from(document.querySelectorAll('iswc-batch-bar')).filter((h) => {
              const sombra = h.shadowRoot!;
              return Math.abs(centro(sombra.querySelector('.soltar')!) - centro(sombra.querySelector('.cuantos')!)) > 2;
            }).map((h) => h.id).join();
            return { fuera, sueltas, desborde: document.documentElement.scrollWidth - innerWidth, animacion: getComputedStyle(base).animationName };
          });
          expect(`${ancho} ${modo}: ningún botón se sale`, r.fuera === 0, `fuera=${r.fuera}`);
          expect(`${ancho} ${modo}: soltar no queda solo en otra línea`, r.sueltas === '', `barras=${r.sueltas}`);
          expect(`${ancho} ${modo}: la página no se desborda`, r.desborde <= 0, `desborde=${r.desborde}`);
          expect(`${ancho} ${modo}: sin animación`, r.animacion === 'none', r.animacion);
          await pagina!.screenshot({ path: `.tmp/capturas/batch-bar-${ancho}-${modo}.png`, fullPage: true });
        }
      }
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    pagina = await (await navegador.newContext()).newPage();
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
