// @contexto INDICE.md · agents/skills/README.md
// controles-polares.test.ts — e2e de `<iswc-angle-dial>` y `<iswc-color-range>` (página de prueba `view/controles-polares/`).
//
//   W-POL-01  dial: el arrastre con el ratón cambia el valor, emite iswc-input y iswc-change, y aria-valuenow lo sigue
//   W-POL-02  dial: teclado (flechas ±1, Shift ±15, Home/End) y aria-valuenow
//   W-POL-03  dial: táctil (toque) fija el valor; invert cambia el sentido; la pista pinta el degradado pasado
//   W-POL-04  rango: arrastre y teclado (±1, Shift ±10, Home/End) con eventos y aria-valuenow
//   W-POL-05  rango: invert cambia el sentido del puntero y de las flechas; la superficie muestra el degradado pasado
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { type Browser } from 'playwright';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/controles-polares/index.html', BASE).href;

type Navegador = Browser;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;
let tactil: Pagina | null = null;

async function abrir(conTacto: boolean): Promise<Pagina> {
  const contexto = await navegador!.newContext(conTacto ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1000, height: 800 } });
  const p = await contexto.newPage();
  await p.goto(PAGINA, { waitUntil: 'load' });
  await p.waitForFunction(() => !!document.querySelector('iswc-angle-dial')?.shadowRoot?.querySelector('[role="slider"]') && !!document.querySelector('iswc-color-range')?.shadowRoot?.querySelector('[role="slider"]'), null, { timeout: 40_000 });
  await p.evaluate(() => {
    for (const el of Array.from(document.querySelectorAll('iswc-angle-dial, iswc-color-range'))) {
      const reg: string[] = [];
      (el as HTMLElement & { _log: string[] })._log = reg;
      el.addEventListener('iswc-input', () => reg.push('input'));
      el.addEventListener('iswc-change', () => reg.push('change'));
    }
  });
  return p;
}

/** Valor, aria-valuenow y eventos de un control por su id. */
async function leer(p: Pagina, id: string): Promise<{ value: number; aria: string; log: string[] }> {
  return p.evaluate((i) => {
    const el = document.getElementById(i) as HTMLElement & { value: number; _log: string[] };
    return { value: el.value, aria: el.shadowRoot!.querySelector('[role="slider"]')!.getAttribute('aria-valuenow') ?? '', log: [...el._log] };
  }, id);
}

/** Centro y radio (o caja) del control en coordenadas de la página. */
async function caja(p: Pagina, id: string, selector: string): Promise<{ x: number; y: number; w: number; h: number }> {
  return p.evaluate(({ i, sel }) => {
    const el = document.getElementById(i)!;
    el.scrollIntoView({ block: 'center' });
    const r = el.shadowRoot!.querySelector(sel)!.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  }, { i: id, sel: selector });
}

async function enfocar(p: Pagina, id: string): Promise<void> {
  await p.evaluate((i) => (document.getElementById(i)!.shadowRoot!.querySelector('[role="slider"]') as HTMLElement).focus(), id);
}

export default definirPruebas([
  {
    nombre: 'W-POL-01 dial: el arrastre con el raton cambia el valor y avisa',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      const c = await caja(p, 'dial', '.dial');
      const cx = c.x + c.w / 2;
      const cy = c.y + c.h / 2;
      await p.mouse.move(cx, cy - c.h / 2 + 4);
      await p.mouse.down();
      await p.mouse.move(cx + c.w / 2 - 4, cy, { steps: 6 });
      const durante = await leer(p, 'dial');
      expect('a las 3 en punto el valor es ~90', Math.abs(durante.value - 90) <= 2, `value=${durante.value}`);
      expect('aria-valuenow sigue al valor', durante.aria === String(durante.value), `aria=${durante.aria}`);
      expect('emitio iswc-input durante el arrastre', durante.log.includes('input'), `log=${durante.log.join(',')}`);
      await p.mouse.move(cx, cy + c.h / 2 - 4, { steps: 6 });
      await p.mouse.up();
      const fin = await leer(p, 'dial');
      expect('abajo es ~180', Math.abs(fin.value - 180) <= 2, `value=${fin.value}`);
      expect('al soltar emitio iswc-change', fin.log.includes('change'), `log=${fin.log.join(',')}`);
    },
  },
  {
    nombre: 'W-POL-02 dial: teclado (flechas, Shift, Home y End)',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      await p.evaluate(() => { (document.getElementById('dial') as HTMLElement & { value: number }).value = 100; });
      await enfocar(p, 'dial');
      await p.keyboard.press('ArrowRight');
      expect('→ suma 1', (await leer(p, 'dial')).value === 101, `value=${(await leer(p, 'dial')).value}`);
      await p.keyboard.press('Shift+ArrowRight');
      expect('Shift+→ suma 15', (await leer(p, 'dial')).value === 116, `value=${(await leer(p, 'dial')).value}`);
      await p.keyboard.press('ArrowLeft');
      expect('← resta 1', (await leer(p, 'dial')).value === 115, `value=${(await leer(p, 'dial')).value}`);
      await p.keyboard.press('Home');
      expect('Home va al minimo', (await leer(p, 'dial')).value === 0, `value=${(await leer(p, 'dial')).value}`);
      await p.keyboard.press('End');
      const f = await leer(p, 'dial');
      expect('End va al maximo y aria lo dice', f.value === 360 && f.aria === '360', `value=${f.value} aria=${f.aria}`);
    },
  },
  {
    nombre: 'W-POL-03 dial: toque, invert y pista con el degradado',
    categoria: 'what',
    async correr({ expect }) {
      const t = tactil!;
      const c = await caja(t, 'dial', '.dial');
      await t.touchscreen.tap(c.x + c.w - 6, c.y + c.h / 2);
      const toque = await leer(t, 'dial');
      expect('el toque a la derecha fija ~90', Math.abs(toque.value - 90) <= 3, `value=${toque.value}`);
      const ci = await caja(t, 'dialInv', '.dial');
      await t.touchscreen.tap(ci.x + ci.w - 6, ci.y + ci.h / 2);
      const inv = await leer(t, 'dialInv');
      expect('con invert, el mismo toque da ~270', Math.abs(inv.value - 270) <= 3, `value=${inv.value}`);
      const pista = await t.evaluate(() => getComputedStyle(document.getElementById('dial')!.shadowRoot!.querySelector('.track')!).backgroundImage);
      expect('la pista pinta el degradado conico', pista.includes('conic-gradient'), `pista=${pista}`);
      const neg = await t.evaluate(() => {
        const d = document.getElementById('dialNeg') as HTMLElement & { value: number };
        d.value = -90;
        return d.shadowRoot!.querySelector('[role="slider"]')!.getAttribute('aria-valuemin');
      });
      expect('el rango -180..180 expone aria-valuemin -180', neg === '-180', `min=${neg}`);
    },
  },
  {
    nombre: 'W-POL-04 rango: arrastre y teclado con eventos',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      const c = await caja(p, 'rango', '.range');
      await p.mouse.move(c.x + 2, c.y + c.h / 2);
      await p.mouse.down();
      await p.mouse.move(c.x + c.w * 0.75, c.y + c.h / 2, { steps: 6 });
      const d = await leer(p, 'rango');
      expect('al 75% de la barra el valor es ~50', Math.abs(d.value - 50) <= 2, `value=${d.value}`);
      expect('aria-valuenow lo sigue', d.aria === String(d.value), `aria=${d.aria}`);
      await p.mouse.up();
      expect('al soltar emitio iswc-change', (await leer(p, 'rango')).log.includes('change'), 'sin change');
      await enfocar(p, 'rango');
      await p.keyboard.press('Home');
      expect('Home va a -100', (await leer(p, 'rango')).value === -100, `value=${(await leer(p, 'rango')).value}`);
      await p.keyboard.press('Shift+ArrowRight');
      expect('Shift+→ suma 10', (await leer(p, 'rango')).value === -90, `value=${(await leer(p, 'rango')).value}`);
      await p.keyboard.press('ArrowRight');
      expect('→ suma 1', (await leer(p, 'rango')).value === -89, `value=${(await leer(p, 'rango')).value}`);
      await p.keyboard.press('End');
      expect('End va a 100', (await leer(p, 'rango')).value === 100, `value=${(await leer(p, 'rango')).value}`);
    },
  },
  {
    nombre: 'W-POL-05 rango: invert cambia el sentido y la superficie muestra el degradado',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      const c = await caja(p, 'rangoInv', '.range');
      await p.mouse.click(c.x + c.w * 0.75, c.y + c.h / 2);
      const v = await leer(p, 'rangoInv');
      expect('con invert, al 75% de la barra el valor es ~-50', Math.abs(v.value + 50) <= 2, `value=${v.value}`);
      await enfocar(p, 'rangoInv');
      await p.keyboard.press('Home');
      await p.keyboard.press('ArrowRight');
      expect('con invert, → resta (desde el minimo se queda en el minimo)', (await leer(p, 'rangoInv')).value === -100, `value=${(await leer(p, 'rangoInv')).value}`);
      await p.keyboard.press('ArrowLeft');
      expect('con invert, ← suma', (await leer(p, 'rangoInv')).value === -99, `value=${(await leer(p, 'rangoInv')).value}`);
      const [normal, inverso] = await p.evaluate(() => ['rango', 'rangoInv'].map((i) => getComputedStyle(document.getElementById(i)!.shadowRoot!.querySelector('.track')!).backgroundImage));
      expect('la superficie es un degradado', normal.includes('linear-gradient') && inverso.includes('linear-gradient'), `normal=${normal}`);
      expect('invert invierte la direccion del degradado', normal !== inverso, 'mismo degradado');
    },
  },
], {
  antes: async () => {
    navegador = await lanzarNavegador();
    pagina = await abrir(false);
    tactil = await abrir(true);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
    tactil = null;
  },
});
