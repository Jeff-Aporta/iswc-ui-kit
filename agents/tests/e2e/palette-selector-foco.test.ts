// @contexto INDICE.md · agents/skills/README.md
// palette-selector-foco.test.ts — e2e del foco del buscador y del teclado del selector de paletas (y de la paleta de comandos,
// que sigue la misma regla única de `src/js/base/foco-buscador.ts`). Página de prueba: `view/segment-picker/` (lleva el
// `<iswc-palette-selector>` del pie).
//
//   W-PSK-01  móvil (hasTouch/isMobile): tras abrir tocando, el foco NO está en el buscador sino en la lista; ↓ mueve la opción
//   W-PSK-02  escritorio: tras abrir con clic, el buscador SÍ tiene el foco
//   W-PSK-03  móvil abierto con el teclado (Enter sobre el trigger): el buscador SÍ tiene el foco
//   W-PSK-04  trigger cerrado con foco: ↓ cambia value, data-palette de <html> y emite iswc-palette-change; ↑ vuelve; el panel sigue cerrado
//   W-PSK-05  en la última paleta ↓ no cambia; Home/End van a la primera/última; la elección se anuncia en una región aria-live
//   W-PSK-06  con el panel abierto las flechas navegan la lista (no cambian la paleta al instante)
//   W-PSK-07  paleta de comandos: en móvil no toma el foco el buscador al abrir; en escritorio sí; con el atajo en móvil, sí
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { type Browser } from 'playwright';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/segment-picker/index.html', BASE).href;
const PALETA = new URL('dist/cdn/js/components/iswu/overlays/command-palette.min.mjs', BASE).href;

type Navegador = Browser;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let movil: Pagina | null = null;
let escritorio: Pagina | null = null;

/** Abre una página con su contexto (móvil táctil o escritorio) y espera al selector del pie. */
async function abrir(tactil: boolean): Promise<Pagina> {
  const contexto = await navegador!.newContext(tactil
    ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }
    : { viewport: { width: 1280, height: 800 } });
  const p = await contexto.newPage();
  await p.goto(PAGINA, { waitUntil: 'load' });
  await p.waitForFunction(() => {
    const s = document.querySelector('iswc-palette-selector') as (HTMLElement & { shadowRoot: ShadowRoot | null; palettes?: unknown[] }) | null;
    return !!s?.shadowRoot?.querySelector('[role="option"]');
  }, null, { timeout: 40_000 });
  return p;
}

/** El elemento con foco atravesando los shadow roots: etiqueta, clase y data-palette. */
async function foco(p: Pagina): Promise<{ tag: string; clase: string; palette: string; role: string }> {
  return p.evaluate(() => {
    let a: Element | null = document.activeElement;
    while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
    const e = a as HTMLElement | null;
    return { tag: e?.tagName.toLowerCase() ?? '', clase: e?.className?.toString() ?? '', palette: e?.dataset?.palette ?? '', role: e?.getAttribute('role') ?? '' };
  });
}

const esBuscador = (f: { tag: string; clase: string }) => f.tag === 'input' && f.clase.includes('search');

/** El estado del selector: value, data-palette del <html>, panel abierto y texto de la región viva. */
async function estado(p: Pagina): Promise<{ value: string; html: string; abierto: boolean; vivo: string }> {
  return p.evaluate(() => {
    const s = document.querySelector('iswc-palette-selector') as (HTMLElement & { value: string; shadowRoot: ShadowRoot }) | null;
    const panel = s?.shadowRoot.querySelector('.panel') as HTMLElement | null;
    return {
      value: s?.value ?? '',
      html: document.documentElement.dataset.palette ?? '',
      abierto: !!panel && !panel.hidden,
      vivo: s?.shadowRoot.querySelector('.live')?.textContent ?? '',
    };
  });
}

/** Los values de las opciones visibles, en el orden de la lista. */
async function lista(p: Pagina): Promise<string[]> {
  return p.evaluate(() => {
    const s = document.querySelector('iswc-palette-selector') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    return Array.from(s!.shadowRoot.querySelectorAll<HTMLElement>('[role="option"]')).filter((o) => !o.hidden && !(o.parentElement as HTMLElement).hidden).map((o) => o.dataset.palette ?? '');
  });
}

/** Enfoca el trigger y deja el panel cerrado; cuenta los eventos de cambio de paleta. */
async function prepararTrigger(p: Pagina): Promise<void> {
  await p.evaluate(() => {
    const s = document.querySelector('iswc-palette-selector') as (HTMLElement & { close(): void; shadowRoot: ShadowRoot }) | null;
    s!.close();
    (window as unknown as { __cambios: string[] }).__cambios = [];
    s!.addEventListener('iswc-palette-change', (e) => (window as unknown as { __cambios: string[] }).__cambios.push((e as CustomEvent).detail.value));
    (s!.shadowRoot.querySelector('.trigger') as HTMLElement).focus();
  });
}

const cambios = (p: Pagina) => p.evaluate(() => (window as unknown as { __cambios: string[] }).__cambios ?? []);

/** Pulsa una tecla y deja pasar el microtask del anuncio. */
async function tecla(p: Pagina, k: string): Promise<void> {
  await p.keyboard.press(k);
  await p.waitForTimeout(80);
}

export default definirPruebas([
  {
    nombre: 'W-PSK-01 movil: al abrir tocando el foco no esta en el buscador y las flechas mueven la opcion',
    categoria: 'what',
    async correr({ expect }) {
      const p = movil!;
      await p.evaluate(() => (document.querySelector('iswc-palette-selector') as HTMLElement & { close(): void }).close());
      expect('el navegador es tactil (pointer coarse)', await p.evaluate(() => matchMedia('(pointer: coarse)').matches), 'el contexto no emula el puntero tactil');
      await p.evaluate(() => (document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelector('.trigger') as HTMLElement).scrollIntoView());
      const caja = await p.evaluate(() => {
        const r = document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelector('.trigger')!.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      });
      await p.touchscreen.tap(caja.x, caja.y);
      await p.waitForTimeout(250);
      expect('el panel se abrio', (await estado(p)).abierto, 'el toque no abrio el panel');
      const f = await foco(p);
      expect('el foco NO esta en el buscador', !esBuscador(f), `foco=${f.tag}.${f.clase}`);
      expect('el foco esta en una opcion de la lista', f.role === 'option', `foco=${f.tag} role=${f.role}`);
      await p.keyboard.press('ArrowDown');
      const g = await foco(p);
      expect('↓ mueve la opcion activa', g.role === 'option' && g.palette !== f.palette, `antes=${f.palette} despues=${g.palette}`);
      expect('el foco sigue fuera del buscador', !esBuscador(g), `foco=${g.tag}.${g.clase}`);
    },
  },
  {
    nombre: 'W-PSK-02 escritorio: al abrir con clic el buscador tiene el foco',
    categoria: 'what',
    async correr({ expect }) {
      const p = escritorio!;
      await p.evaluate(() => (document.querySelector('iswc-palette-selector') as HTMLElement & { close(): void }).close());
      expect('el navegador es de puntero fino', await p.evaluate(() => matchMedia('(pointer: fine)').matches), 'el contexto no es de puntero fino');
      const caja = await p.evaluate(() => {
        const r = document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelector('.trigger')!.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      });
      await p.mouse.click(caja.x, caja.y);
      await p.waitForTimeout(250);
      expect('el panel se abrio', (await estado(p)).abierto, 'el clic no abrio el panel');
      const f = await foco(p);
      expect('el buscador tiene el foco', esBuscador(f), `foco=${f.tag}.${f.clase}`);
    },
  },
  {
    nombre: 'W-PSK-03 movil abierto con el teclado: el buscador tiene el foco',
    categoria: 'what',
    async correr({ expect }) {
      const p = movil!;
      await prepararTrigger(p);
      await p.keyboard.press('Enter');
      await p.waitForTimeout(250);
      expect('Enter sobre el trigger abre el panel', (await estado(p)).abierto, 'Enter no abrio el panel');
      const f = await foco(p);
      expect('abierto con teclado el buscador toma el foco', esBuscador(f), `foco=${f.tag}.${f.clase}`);
      await p.keyboard.press('Escape');
    },
  },
  {
    nombre: 'W-PSK-04 trigger cerrado: ↓ y ↑ cambian la paleta (value, data-palette y evento) sin abrir el panel',
    categoria: 'what',
    async correr({ expect }) {
      const p = escritorio!;
      await prepararTrigger(p);
      const orden = await lista(p);
      const antes = await estado(p);
      const i = orden.indexOf(antes.value || antes.html);
      expect('la paleta activa esta en la lista', i >= 0 && i < orden.length - 1, `i=${i} total=${orden.length}`);
      await tecla(p, 'ArrowDown');
      const e1 = await estado(p);
      expect('↓ elige la siguiente de la lista', e1.value === orden[i + 1], `value=${e1.value} esperada=${orden[i + 1]}`);
      expect('↓ aplica data-palette en <html>', e1.html === orden[i + 1], `html=${e1.html}`);
      expect('↓ no abre el panel', !e1.abierto, 'el panel se abrio');
      expect('↓ emite iswc-palette-change', (await cambios(p)).at(-1) === orden[i + 1], `eventos=${(await cambios(p)).join(',')}`);
      await tecla(p, 'ArrowUp');
      const e2 = await estado(p);
      expect('↑ vuelve a la anterior', e2.html === (antes.value || antes.html), `value=${e2.value}`);
      expect('↑ emite el evento', (await cambios(p)).at(-1) === (antes.value || antes.html), `eventos=${(await cambios(p)).join(',')}`);
    },
  },
  {
    nombre: 'W-PSK-05 en la ultima ↓ no cambia, Home/End saltan y la eleccion se anuncia',
    categoria: 'what',
    async correr({ expect }) {
      const p = escritorio!;
      await prepararTrigger(p);
      const orden = await lista(p);
      await tecla(p, 'End');
      expect('End va a la ultima', (await estado(p)).value === orden.at(-1), `value=${(await estado(p)).value}`);
      const n = (await cambios(p)).length;
      await tecla(p, 'ArrowDown');
      expect('en la ultima ↓ no cambia ni da la vuelta', (await estado(p)).value === orden.at(-1) && (await cambios(p)).length === n, `value=${(await estado(p)).value}`);
      await tecla(p, 'Home');
      const e = await estado(p);
      expect('Home va a la primera', e.value === orden[0], `value=${e.value}`);
      const n2 = (await cambios(p)).length;
      await tecla(p, 'ArrowUp');
      expect('en la primera ↑ no cambia ni da la vuelta', (await estado(p)).value === orden[0] && (await cambios(p)).length === n2, `value=${(await estado(p)).value}`);
      expect('la eleccion se anuncia en la region aria-live', e.vivo.trim().length > 0, `vivo="${e.vivo}"`);
      const live = await p.evaluate(() => document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelector('.live')?.getAttribute('aria-live'));
      expect('la region es polite', live === 'polite', `aria-live=${live}`);
    },
  },
  {
    nombre: 'W-PSK-06 con el panel abierto las flechas navegan la lista sin cambiar la paleta',
    categoria: 'what',
    async correr({ expect }) {
      const p = escritorio!;
      await prepararTrigger(p);
      const antes = (await estado(p)).value;
      await p.keyboard.press('Enter');
      await p.waitForTimeout(250);
      expect('Enter abre el panel', (await estado(p)).abierto, 'no abrio');
      await p.keyboard.press('ArrowDown');
      await p.keyboard.press('ArrowDown');
      const e = await estado(p);
      expect('las flechas con el panel abierto no cambian la paleta', e.value === antes && e.abierto, `value=${e.value} abierto=${e.abierto}`);
      await p.keyboard.press('Escape');
    },
  },
  {
    nombre: 'W-PSK-07 paleta de comandos: en movil no saca el teclado al abrir; en escritorio si',
    categoria: 'what',
    async correr({ expect }) {
      for (const [nombre, p, esperaBuscador, conTeclado] of [['movil', movil!, false, false], ['escritorio', escritorio!, true, false], ['movil con atajo', movil!, true, true]] as const) {
        const f = await p.evaluate(async (args) => {
          await import(args.url);
          await customElements.whenDefined('iswc-command-palette');
          document.querySelectorAll('iswc-command-palette').forEach((n) => n.remove());
          const cp = document.createElement('iswc-command-palette') as HTMLElement & { open(t?: boolean): void; close(): void; commands: unknown };
          document.body.appendChild(cp);
          cp.commands = [{ id: 'a', title: 'Alfa' }, { id: 'b', title: 'Beta' }];
          cp.open(args.conTeclado);
          await new Promise((r) => setTimeout(r, 200));
          let a: Element | null = document.activeElement;
          while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
          const el = a as HTMLElement | null;
          const res = { tag: el?.tagName.toLowerCase() ?? '', role: el?.getAttribute('role') ?? '', buscador: el?.tagName === 'INPUT' };
          cp.close();
          cp.remove();
          return res;
        }, { url: PALETA, conTeclado });
        expect(`${nombre}: el buscador ${esperaBuscador ? 'tiene' : 'NO tiene'} el foco`, f.buscador === esperaBuscador, `foco=${f.tag}`);
      }
    },
  },
], {
  antes: async () => {
    navegador = await lanzarNavegador();
    movil = await abrir(true);
    escritorio = await abrir(false);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    movil = null;
    escritorio = null;
  },
});
