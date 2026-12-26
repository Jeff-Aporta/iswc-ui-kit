// @contexto INDICE.md · src/js/components/iswu/actions/split-button.md
// split-button.test.ts — e2e de `<iswc-split-button>`: dos mitades que se leen como un solo boton.
//
//   W-SPL-01  las dos mitades se tocan, miden lo mismo y solo se redondean por fuera.
//   W-SPL-02  la accion principal y el menu avisan cada uno por su lado; elegir cierra el menu.
//   W-SPL-03  apagado o cargando no abre el menu; sin variantes queda la accion sola.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/split-bill/index.html', BASE).href;

type Pagina = Awaited<ReturnType<Awaited<ReturnType<typeof lanzarNavegador>>['newPage']>>;

/** Monta un boton limpio en la pagina del kit y corre la prueba. */
async function conBoton(correr: (p: Pagina) => Promise<void>): Promise<void> {
  const navegador = await lanzarNavegador();
  try {
    const p = await navegador.newPage();
    await p.goto(PAGINA, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => 'iswcLoader' in globalThis, null, { timeout: 60_000 });
    await p.evaluate(async () => {
      const w = globalThis as unknown as { iswcLoader: { load: (...t: string[]) => Promise<unknown> }; oido: string[] };
      await w.iswcLoader.load('iswc-split-button', 'iswc-dropdown-item');
      const caja = document.createElement('div');
      caja.id = 'caja';
      caja.style.cssText = 'position:fixed;inset:auto auto 40px 40px;z-index:9';
      caja.innerHTML = '<iswc-split-button color="brand" menu-label="Variantes">Mejorar<iswc-dropdown-item slot="menu" value="corto">Más corto</iswc-dropdown-item><iswc-dropdown-item slot="menu" value="formal">Más formal</iswc-dropdown-item></iswc-split-button>';
      document.body.append(caja);
      w.oido = [];
      const b = caja.firstElementChild!;
      b.addEventListener('iswc-click', () => w.oido.push('click'));
      b.addEventListener('iswc-select', (e) => w.oido.push((e as CustomEvent<{ item: HTMLElement }>).detail.item.getAttribute('value') ?? ''));
    });
    await p.waitForFunction(() => !!document.querySelector('#caja iswc-split-button')?.shadowRoot?.querySelector('.abre')?.shadowRoot?.querySelector('button'));
    await correr(p);
  } finally {
    await navegador.close();
  }
}

const oido = (p: Pagina): Promise<string[]> => p.evaluate(() => (globalThis as unknown as { oido: string[] }).oido);
const abierto = (p: Pagina): Promise<boolean> => p.evaluate(() => (document.querySelector('#caja iswc-split-button') as unknown as { open: boolean }).open);
const pulsa = (p: Pagina, mitad: 'principal' | 'abre'): Promise<void> => p.locator(`#caja iswc-split-button .${mitad} button`).click();

export default definirPruebas([
  {
    nombre: 'W-SPL-01 las dos mitades se ven como un solo boton',
    categoria: 'what',
    timeoutMs: 90_000,
    correr: ({ expect }) => conBoton(async (p) => {
      const m = await p.evaluate(() => {
        const s = document.querySelector('#caja iswc-split-button')!.shadowRoot!;
        const [a, b] = ['.principal', '.abre'].map((q) => s.querySelector(q)!.shadowRoot!.querySelector('button')!) as [HTMLElement, HTMLElement];
        const [ra, rb] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
        const [ca, cb] = [getComputedStyle(a), getComputedStyle(b)];
        return { hueco: Math.abs(rb.left - ra.right), alto: Math.abs(ra.height - rb.height), dentro: [ca.borderTopRightRadius, cb.borderTopLeftRadius], fuera: [ca.borderTopLeftRadius, cb.borderTopRightRadius], fondo: ca.backgroundColor === cb.backgroundColor };
      });
      expect('se tocan', m.hueco < 1, String(m.hueco));
      expect('miden lo mismo de alto', m.alto < 1, String(m.alto));
      expect('por dentro no hay esquinas', m.dentro.every((r) => r === '0px'), m.dentro.join());
      expect('por fuera si', m.fuera.every((r) => r !== '0px'), m.fuera.join());
      expect('mismo color', m.fondo);
    }),
  },
  {
    nombre: 'W-SPL-02 la accion y el menu avisan por separado',
    categoria: 'what',
    timeoutMs: 90_000,
    correr: ({ expect }) => conBoton(async (p) => {
      await pulsa(p, 'principal');
      expect('la accion avisa una vez', (await oido(p)).join() === 'click', (await oido(p)).join());
      await pulsa(p, 'abre');
      expect('abrir el menu no es la accion', await abierto(p) && (await oido(p)).length === 1);
      await p.locator('#caja iswc-dropdown-item[value="formal"]').click();
      expect('dice cual se eligio', (await oido(p)).join() === 'click,formal', (await oido(p)).join());
      expect('y se cierra', !await abierto(p));
    }),
  },
  {
    nombre: 'W-SPL-03 apagado no abre y sin variantes queda la accion sola',
    categoria: 'what',
    timeoutMs: 90_000,
    correr: ({ expect }) => conBoton(async (p) => {
      const r = await p.evaluate(async () => {
        const b = document.querySelector('#caja iswc-split-button') as HTMLElement & { open: boolean; show: () => void };
        const visto: boolean[] = [];
        for (const a of ['disabled', 'loading']) { b.setAttribute(a, ''); b.show(); visto.push(b.open); b.removeAttribute(a); }
        b.querySelectorAll('[slot="menu"]').forEach((x) => x.remove());
        await new Promise((ok) => setTimeout(ok, 100));
        return { visto, menu: getComputedStyle(b.shadowRoot!.querySelector('iswc-dropdown')!).display };
      });
      expect('no se abre', !r.visto.includes(true), r.visto.join());
      expect('sin menu', r.menu === 'none', r.menu);
    }),
  },
]);
