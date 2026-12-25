// @contexto INDICE.md · agents/skills/README.md
// palette-selector-ajustar.test.ts — e2e del panel «Ajustar» del selector de paletas y de `<iswc-palette-adjust>`.
// Página de prueba: `view/segment-picker/` (lleva el `<iswc-palette-selector>` del pie y las paletas del kit declaradas).
//
//   W-ADJ-01  «Ajustar» muestra el editor; mover el brillo del fondo cambia `--iswc-bg-page` de la página
//   W-ADJ-02  el brillo es relativo al tema: el mismo valor aclara en light y oscurece en dark
//   W-ADJ-03  recargar conserva el ajuste (por paleta) y «Restablecer» lo borra
//   W-ADJ-04  una variante (con `variante` e `init.panda`) va agrupada bajo su base y al elegirla se aplica Panda
//   W-ADJ-05  al abrir «Ajustar» el panel crece y se recoloca: sigue entero en la ventana, con el selector en cualquier borde
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { type Browser } from 'playwright';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/segment-picker/index.html', BASE).href;

type Pagina = Awaited<ReturnType<Browser['newPage']>>;
let navegador: Browser | null = null;
let pagina: Pagina | null = null;

async function abrir(): Promise<Pagina> {
  const contexto = await navegador!.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await contexto.newPage();
  await p.goto(PAGINA, { waitUntil: 'load' });
  await esperarSelector(p);
  return p;
}

async function esperarSelector(p: Pagina): Promise<void> {
  await p.waitForFunction(() => !!document.querySelector('iswc-palette-selector')?.shadowRoot?.querySelector('[role="option"]'), null, { timeout: 40_000 });
}

/** Luminancia aproximada (0..255) del fondo de la página (`--iswc-bg-page` resuelto). */
async function brilloPagina(p: Pagina): Promise<number> {
  return p.evaluate(() => {
    const e = document.createElement('div');
    e.style.background = 'var(--iswc-bg-page)';
    document.body.appendChild(e);
    const c = getComputedStyle(e).backgroundColor;
    e.remove();
    const cv = document.createElement('canvas');
    cv.width = 1;
    cv.height = 1;
    const g = cv.getContext('2d', { colorSpace: 'srgb' })!;
    g.fillStyle = c;
    g.fillRect(0, 0, 1, 1);
    const [r, gg, b] = g.getImageData(0, 0, 1, 1).data;
    return 0.2126 * r! + 0.7152 * gg! + 0.0722 * b!;
  });
}

async function abrirAjustar(p: Pagina): Promise<void> {
  await p.evaluate(() => {
    const s = document.querySelector('iswc-palette-selector') as HTMLElement & { open(): void };
    s.scrollIntoView();
    s.open();
    (s.shadowRoot!.querySelector('.adjust-toggle') as HTMLElement).click();
  });
  await p.waitForFunction(() => !!document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelector('iswc-palette-adjust')?.shadowRoot?.querySelector('[data-campo="lum"]'), null, { timeout: 20_000 });
}

/** Fija el brillo del fondo con el teclado del rango (End = +100). */
async function brilloBg(p: Pagina, tecla: 'End' | 'Home'): Promise<void> {
  await p.evaluate(() => {
    const ed = document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelector('iswc-palette-adjust')!;
    const r = ed.shadowRoot!.querySelector('iswc-color-range[data-campo="lum"]') as HTMLElement;
    (r.shadowRoot!.querySelector('[role="slider"]') as HTMLElement).focus();
  });
  await p.keyboard.press(tecla);
  await p.waitForTimeout(150);
}

async function tema(p: Pagina, t: 'light' | 'dark'): Promise<void> {
  await p.evaluate((x) => { document.documentElement.dataset.theme = x; }, t);
  await p.waitForTimeout(100);
}

export default definirPruebas([
  {
    nombre: 'W-ADJ-05 el panel sigue entero en la ventana al crecer con «Ajustar»',
    categoria: 'what',
    async correr({ expect }) {
      navegador ??= await lanzarNavegador();
      for (const [width, height] of [[1280, 620], [390, 700], [320, 480]] as const) {
        const p = await (await navegador.newContext({ viewport: { width, height } })).newPage();
        await p.goto(PAGINA, { waitUntil: 'load' });
        await esperarSelector(p);
        for (const borde of ['top:4px;left:4px', 'top:4px;right:4px', 'bottom:4px;left:4px', 'bottom:4px;right:4px']) {
          await p.evaluate((css) => {
            const s = document.querySelector('iswc-palette-selector') as HTMLElement & { close?(): void };
            if (!s.shadowRoot!.querySelector<HTMLElement>('.panel')!.hidden) document.body.click();
            document.body.appendChild(s);
            s.style.cssText = `position:fixed;${css};z-index:9999`;
            const caja = s.shadowRoot!.querySelector<HTMLElement>('.adjust')!;
            if (!caja.hidden) s.shadowRoot!.querySelector<HTMLElement>('.adjust-toggle')!.click();
          }, borde);
          await abrirAjustar(p);
          await p.waitForTimeout(300);
          const r = await p.evaluate(() => {
            const raiz = document.querySelector('iswc-palette-selector')!.shadowRoot!;
            const b = raiz.querySelector('.panel')!.getBoundingClientRect();
            return { x: b.left, y: b.top, dx: innerWidth - b.right, dy: innerHeight - b.bottom, alto: b.height, ajuste: raiz.querySelector('.adjust')!.getBoundingClientRect().height };
          });
          expect(`${width}x${height} en ${borde}`, r.alto > 0 && Math.min(r.x, r.y, r.dx, r.dy) >= -0.5 && r.ajuste >= 80, JSON.stringify(r));
        }
        await p.context().close();
      }
    },
  },
  {
    nombre: 'W-ADJ-01 Ajustar muestra el editor y el brillo cambia el fondo de la pagina',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      await tema(p, 'light');
      const antes = await brilloPagina(p);
      await abrirAjustar(p);
      const hay = await p.evaluate(() => document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelectorAll('iswc-palette-adjust')[0]!.shadowRoot!.querySelectorAll('iswc-angle-dial, iswc-color-range').length);
      expect('el editor trae dials y rangos', hay >= 3, `controles=${hay}`);
      await brilloBg(p, 'Home');
      const menos = await brilloPagina(p);
      expect('brillo -100 oscurece el fondo en light', menos < antes - 20, `antes=${antes} menos=${menos}`);
    },
  },
  {
    nombre: 'W-ADJ-02 el brillo es relativo al tema (light y dark van en sentido contrario)',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      await tema(p, 'light');
      await brilloBg(p, 'End');
      const claro = await brilloPagina(p);
      await tema(p, 'dark');
      const oscuro = await brilloPagina(p);
      expect('+100 en light llega a casi blanco', claro > 235, `light=${claro}`);
      expect('+100 en dark llega a casi negro', oscuro < 25, `dark=${oscuro}`);
    },
  },
  {
    nombre: 'W-ADJ-03 recargar conserva el ajuste y Restablecer lo borra',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      await tema(p, 'light');
      await p.reload({ waitUntil: 'load' });
      await esperarSelector(p);
      await p.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
      await p.waitForSelector('style[data-iswc-perfil-usuario]', { state: 'attached', timeout: 8000 }).catch(() => null);
      expect('tras recargar el ajuste sigue aplicado', await p.evaluate(() => !!document.head.querySelector('style[data-iswc-perfil-usuario]')), 'sin la hoja del ajuste');
      await abrirAjustar(p);
      await p.evaluate(() => {
        const ed = document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelector('iswc-palette-adjust')!;
        (ed.shadowRoot!.querySelector('[part="reset"]') as HTMLElement).click();
      });
      await p.waitForTimeout(200);
      expect('Restablecer quita la hoja', await p.evaluate(() => !document.head.querySelector('style[data-iswc-perfil-usuario]')), 'la hoja sigue');
      expect('Restablecer borra lo guardado', await p.evaluate(() => !(localStorage.getItem('iswc:app-cfg') ?? '').includes('perfil-')), 'perfil- sigue en app-cfg');
    },
  },
  {
    nombre: 'W-ADJ-04 una variante va bajo su base y al elegirla se aplica Panda',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      await p.evaluate(async (url) => {
        const reg = await import(url);
        document.querySelector('iswc-palette-selector')!.setAttribute('con-plugins', '');
        const base = { value: 'zz-base', label: 'ZZ Base', family: 'zz', origin: '', mood: '', h: 120, s: '50%', b: '40%' };
        reg.registrarPaletas('t/zz', [base, { ...base, value: 'zz-noche', label: 'Noche', variante: 'zz-base', init: { panda: true, bg: { lum: -20 } } }]);
      }, '@jeff-aporta/iswc-base/styles/palette-registry.min.mjs');
      const orden = await p.evaluate(() => [...document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelectorAll('[role="option"]')].map((o) => (o as HTMLElement).dataset.palette));
      const i = orden.indexOf('zz-base');
      expect('la variante va justo despues de su base', i >= 0 && orden[i + 1] === 'zz-noche', `orden=${orden.slice(Math.max(0, i - 1), i + 3).join(',')}`);
      await p.evaluate(() => {
        const s = document.querySelector('iswc-palette-selector')!;
        (s.shadowRoot!.querySelector('[data-palette="zz-noche"]') as HTMLElement).click();
      });
      await p.waitForTimeout(200);
      expect('elegir la variante activa Panda', await p.evaluate(() => document.documentElement.hasAttribute('data-panda')), 'sin data-panda');
    },
  },
], {
  antes: async () => {
    navegador = await lanzarNavegador();
    pagina = await abrir();
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
