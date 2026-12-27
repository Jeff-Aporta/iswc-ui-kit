// @contexto INDICE.md · agents/skills/README.md
// adaptive-menu.test.ts — e2e de `<iswc-adaptive-menu>`: el menú que se adapta al TIPO DE PUNTERO (no al ancho)
// y las nuevas variables de carga de `<iswc-figure>`.
//
//   W-AM-01  con ratón: aparece «Más», lo que no cabe pasa al desplegable (slot=mas y role=menuitem) y la fila NO desplaza.
//   W-AM-02  con teclado: el foco entra en «Más», ArrowDown abre y enfoca el primero, flechas/Home/End mueven, Escape cierra y devuelve el foco.
//   W-AM-03  con pantalla táctil: no hay «Más», todos los enlaces en la fila y la fila se desplaza (scrollWidth > clientWidth).
//   W-AM-04  el cambio en caliente del puntero (ratón -> táctil) cambia el modo (data-modo), saca el desplegable y avisa con `iswc-adaptive-mode`.
//   W-AM-05  al ensanchar la ventana, los enlaces vuelven a la fila (nadie en el desplegable).
//   W-AM-07  repartido y sin tocar nada, el menú se queda quieto (no se reparte en cada cuadro).
//   W-AM-06  `<iswc-figure>` pasa srcset, sizes, fetchpriority y loading a su <img> interna.
//
// El puntero se emula por CDP (`Emulation.setEmulatedMedia` con las funciones `hover`, `pointer` y `any-pointer`)
// y con la emulación del táctil (`Emulation.setTouchEmulationEnabled`), además del contexto del navegador
// (el ratón: `hasTouch:false`; el táctil: `hasTouch:true`).
//
// MEDIDO en Chromium (Playwright 1.64): el puntero PRINCIPAL (`(hover: hover) and (pointer: fine)`) lo fija
// el CONTEXTO al crearlo y ya no cambia; `Emulation.setEmulatedMedia` IGNORA esas funciones; y la primera
// llamada a `Emulation.setTouchEmulationEnabled` deja el puntero principal en grueso para siempre. Por eso
// el cambio EN CALIENTE se prueba de ratón a táctil (el sentido que el navegador permite) y el resto de
// punteros se fija con el contexto.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA_MENU = new URL('view/adaptive-menu/index.html', BASE).href;
const PAGINA_FIGURA = new URL('view/rendimiento/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Contexto = Awaited<ReturnType<Navegador['newContext']>>;
type Pagina = Awaited<ReturnType<Contexto['newPage']>>;

let navegador: Navegador | null = null;

/** Abre la página del menú y espera a que el componente esté listo. */
async function abrirMenu(contexto: Contexto): Promise<Pagina> {
  const pagina = await contexto.newPage();
  await pagina.goto(PAGINA_MENU, { waitUntil: 'load' });
  await pagina.waitForFunction(() => document.documentElement.dataset.menuReady === '1', null, { timeout: 30_000 });
  return pagina;
}

/**
 * Emula el tipo de puntero por CDP. Chromium decide el puntero PRINCIPAL al crear el contexto
 * (`(hover: hover) and (pointer: fine)`), así que el cambio en caliente se hace con la emulación del
 * táctil (`(any-pointer: coarse)`), que sí se puede alternar en vivo.
 */
async function emularPuntero(contexto: Contexto, pagina: Pagina, tipo: 'raton' | 'tactil'): Promise<void> {
  const cdp = await contexto.newCDPSession(pagina);
  const funciones = tipo === 'raton'
    ? [{ name: 'hover', value: 'hover' }, { name: 'pointer', value: 'fine' }, { name: 'any-pointer', value: 'fine' }]
    : [{ name: 'hover', value: 'none' }, { name: 'pointer', value: 'coarse' }, { name: 'any-pointer', value: 'coarse' }];
  await cdp.send('Emulation.setEmulatedMedia', { features: funciones });
  if (tipo === 'tactil') await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true });
}

/** Lo que el componente muestra: el modo, el desplegable y los enlaces (de la fila y del desplegable). */
async function estado(pagina: Pagina, id = 'menu'): Promise<{ modo: string; masVisible: boolean; items: { texto: string; slot: string; role: string }[]; desbordados: number; scrollWidth: number; clientWidth: number; desplazable: boolean }> {
  return await pagina.evaluate((idMenu) => {
    const pieza = document.querySelector(`iswc-adaptive-menu#${idMenu}`) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const raiz = pieza?.shadowRoot;
    const lista = raiz?.querySelector<HTMLElement>('.lista');
    const mas = raiz?.querySelector<HTMLElement>('.mas');
    const hijos = [...(pieza?.children ?? [])].filter((n) => n instanceof HTMLElement);
    if (lista) lista.scrollLeft = 9999;
    const desplazable = (lista?.scrollLeft ?? 0) > 0;
    if (lista) lista.scrollLeft = 0;
    return {
      modo: pieza?.getAttribute('data-modo') ?? '',
      masVisible: !!mas && !mas.hasAttribute('hidden'),
      items: hijos.map((n) => ({ texto: (n.textContent ?? '').trim(), slot: n.getAttribute('slot') ?? '', role: n.getAttribute('role') ?? '' })),
      desbordados: hijos.filter((n) => n.getAttribute('slot') === 'mas').length,
      scrollWidth: lista?.scrollWidth ?? 0,
      clientWidth: lista?.clientWidth ?? 0,
      desplazable,
    };
  }, id);
}

/** El foco actual: dentro del shadow (el botón «Más») o en la luz (un enlace del desplegable). */
async function foco(pagina: Pagina): Promise<{ luz: string; sombra: string }> {
  return await pagina.evaluate(() => {
    const pieza = document.querySelector('iswc-adaptive-menu#menu');
    const activo = document.activeElement;
    const dentro = activo && activo !== pieza && pieza?.contains(activo) ? activo : null;
    const sombra = pieza?.shadowRoot?.activeElement ?? null;
    return {
      luz: dentro ? `${dentro.tagName.toLowerCase()}:${(dentro.textContent ?? '').trim()}` : '',
      sombra: sombra ? `${sombra.tagName.toLowerCase()}:${sombra.className}` : '',
    };
  });
}

/** Los cambios de modo que ha avisado el componente. */
async function modos(pagina: Pagina): Promise<string[]> {
  return await pagina.evaluate(() => ((globalThis as { eventosMenu?: { mode: string }[] }).eventosMenu ?? []).map((e) => e.mode));
}

/** El botón «Más» (dentro del shadow del componente). */
function botonMas(pagina: Pagina) {
  return pagina.locator('iswc-adaptive-menu#menu button.mas-boton');
}

export default definirPruebas([
  {
    nombre: 'W-AM-01 con raton aparece «Mas», lo que no cabe va al desplegable y la fila no desplaza',
    categoria: 'what',
    timeoutMs: 60_000,
    async correr({ expect }) {
      const contexto = await navegador!.newContext({ viewport: { width: 900, height: 800 }, hasTouch: false, isMobile: false });
      const pagina = await abrirMenu(contexto);
      await emularPuntero(contexto, pagina, 'raton');
      await pagina.waitForFunction(() => document.querySelector('iswc-adaptive-menu#menu')?.getAttribute('data-modo') === 'pointer', null, { timeout: 20_000 });
      const menu = await estado(pagina);
      expect('el menu decide el modo raton', menu.modo === 'pointer', `modo="${menu.modo}"`);
      expect('el desplegable «Mas» esta a la vista', menu.masVisible, 'el desplegable sigue oculto');
      expect('hay enlaces que no caben', menu.desbordados > 0, `desbordados=${menu.desbordados}`);
      const enDesplegable = menu.items.filter((i) => i.slot === 'mas');
      expect('los que no caben van con slot=mas', enDesplegable.length === menu.desbordados, `items=${JSON.stringify(menu.items)}`);
      expect('los que no caben son elementos de menu', enDesplegable.every((i) => i.role === 'menuitem'), `roles=${JSON.stringify(enDesplegable)}`);
      expect('la fila no desplaza con raton', !menu.desplazable, `la fila se desplazó (scrollWidth=${menu.scrollWidth} client=${menu.clientWidth})`);
      await contexto.close();
    },
  },
  {
    nombre: 'W-AM-02 con teclado: «Mas» abre, las flechas mueven el foco y Escape lo devuelve',
    categoria: 'what',
    timeoutMs: 60_000,
    async correr({ expect }) {
      const contexto = await navegador!.newContext({ viewport: { width: 900, height: 800 }, hasTouch: false, isMobile: false });
      const pagina = await abrirMenu(contexto);
      await emularPuntero(contexto, pagina, 'raton');
      await pagina.waitForFunction(() => document.querySelector('iswc-adaptive-menu#menu')?.getAttribute('data-modo') === 'pointer', null, { timeout: 20_000 });
      const boton = botonMas(pagina);
      await boton.focus();
      const antes = await boton.getAttribute('aria-expanded');
      expect('el boton «Mas» empieza cerrado', antes === 'false', `aria-expanded="${antes ?? ''}"`);
      await boton.press('ArrowDown');
      await pagina.waitForFunction(() => document.querySelector('iswc-adaptive-menu#menu')?.shadowRoot?.querySelector('.mas-boton')?.getAttribute('aria-expanded') === 'true', null, { timeout: 10_000 });
      const primero = await pagina.evaluate(() => {
        const pieza = document.querySelector('iswc-adaptive-menu#menu');
        const hijos = [...(pieza?.children ?? [])].filter((n) => n instanceof HTMLElement);
        return hijos.filter((n) => n.getAttribute('slot') === 'mas').map((n) => (n.textContent ?? '').trim());
      });
      const primerFoco = await foco(pagina);
      expect('ArrowDown abre el desplegable', primerFoco.luz !== '', `foco=${JSON.stringify(primerFoco)}`);
      expect('el foco esta en el primer enlace del desplegable', primerFoco.luz === `a:${primero[0] ?? ''}`, `foco=${primerFoco.luz} primero=${primero[0] ?? ''}`);
      await pagina.keyboard.press('ArrowDown');
      const segundoFoco = await foco(pagina);
      expect('ArrowDown baja al siguiente', segundoFoco.luz === `a:${primero[1] ?? ''}`, `foco=${segundoFoco.luz} segundo=${primero[1] ?? ''}`);
      await pagina.keyboard.press('ArrowUp');
      const vueltaFoco = await foco(pagina);
      expect('ArrowUp vuelve al anterior', vueltaFoco.luz === `a:${primero[0] ?? ''}`, `foco=${vueltaFoco.luz}`);
      await pagina.keyboard.press('End');
      const ultimoFoco = await foco(pagina);
      expect('End va al ultimo', ultimoFoco.luz === `a:${primero[primero.length - 1] ?? ''}`, `foco=${ultimoFoco.luz}`);
      await pagina.keyboard.press('Home');
      const primeroFoco = await foco(pagina);
      expect('Home va al primero', primeroFoco.luz === `a:${primero[0] ?? ''}`, `foco=${primeroFoco.luz}`);
      await pagina.keyboard.press('Escape');
      await pagina.waitForFunction(() => document.querySelector('iswc-adaptive-menu#menu')?.shadowRoot?.querySelector('.mas-boton')?.getAttribute('aria-expanded') === 'false', null, { timeout: 10_000 });
      const cerrado = await boton.getAttribute('aria-expanded');
      expect('Escape cierra el desplegable', cerrado === 'false', `aria-expanded="${cerrado ?? ''}"`);
      const focoDevuelto = await foco(pagina);
      expect('Escape devuelve el foco al boton', focoDevuelto.sombra.startsWith('button'), `foco=${JSON.stringify(focoDevuelto)}`);
      await contexto.close();
    },
  },
  {
    nombre: 'W-AM-03 con pantalla tactil no hay «Mas», todo en la fila y la fila se desplaza',
    categoria: 'what',
    timeoutMs: 60_000,
    async correr({ expect }) {
      const contexto = await navegador!.newContext({ viewport: { width: 900, height: 800 }, hasTouch: true, isMobile: true });
      const pagina = await abrirMenu(contexto);
      await emularPuntero(contexto, pagina, 'tactil');
      await pagina.waitForFunction(() => document.querySelector('iswc-adaptive-menu#menu')?.getAttribute('data-modo') === 'touch', null, { timeout: 20_000 });
      const menu = await estado(pagina);
      expect('el menu decide el modo tactil', menu.modo === 'touch', `modo="${menu.modo}"`);
      expect('no hay desplegable «Mas»', !menu.masVisible, 'el desplegable aparece');
      expect('todos los enlaces siguen en la fila', menu.desbordados === 0, `desbordados=${menu.desbordados}`);
      expect('la fila se desplaza con el dedo', menu.scrollWidth > menu.clientWidth, `scroll=${menu.scrollWidth} client=${menu.clientWidth}`);
      expect('la fila se puede desplazar', menu.desplazable, 'la fila no se desplaza');
      await contexto.close();
    },
  },
  {
    nombre: 'W-AM-04 el cambio en caliente del puntero cambia el modo y avisa con iswc-adaptive-mode',
    categoria: 'what',
    timeoutMs: 60_000,
    async correr({ expect }) {
      const contexto = await navegador!.newContext({ viewport: { width: 900, height: 800 }, hasTouch: false, isMobile: false });
      const pagina = await abrirMenu(contexto);
      await emularPuntero(contexto, pagina, 'raton');
      await pagina.waitForFunction(() => document.querySelector('iswc-adaptive-menu#menu')?.getAttribute('data-modo') === 'pointer', null, { timeout: 20_000 });
      const antes = await estado(pagina);
      expect('arranca en modo raton', antes.modo === 'pointer', `modo="${antes.modo}"`);
      expect('el desplegable «Mas» esta a la vista', antes.masVisible, 'el desplegable sigue oculto');
      await emularPuntero(contexto, pagina, 'tactil');
      await pagina.waitForFunction(() => document.querySelector('iswc-adaptive-menu#menu')?.getAttribute('data-modo') === 'touch', null, { timeout: 20_000 });
      const tactil = await estado(pagina);
      expect('el modo cambia a tactil en caliente', tactil.modo === 'touch', `modo="${tactil.modo}"`);
      expect('el desplegable «Mas» se esconde', !tactil.masVisible, 'el desplegable sigue a la vista');
      expect('todos los enlaces vuelven a la fila', tactil.desbordados === 0, `desbordados=${tactil.desbordados}`);
      const avisados = await modos(pagina);
      expect('el componente avisa del cambio de modo', avisados.includes('touch'), `avisos=${avisados.join(',')}`);
      await contexto.close();
    },
  },
  {
    nombre: 'W-AM-05 al ensanchar la ventana los enlaces vuelven a la fila',
    categoria: 'what',
    timeoutMs: 60_000,
    async correr({ expect }) {
      const contexto = await navegador!.newContext({ viewport: { width: 900, height: 800 }, hasTouch: false, isMobile: false });
      const pagina = await abrirMenu(contexto);
      await emularPuntero(contexto, pagina, 'raton');
      await pagina.waitForFunction(() => document.querySelector('iswc-adaptive-menu#menu')?.getAttribute('data-modo') === 'pointer', null, { timeout: 20_000 });
      await pagina.waitForFunction(() => (document.querySelector('iswc-adaptive-menu#menu')?.querySelectorAll('[slot="mas"]').length ?? 0) > 0, null, { timeout: 20_000 });
      const antes = await estado(pagina);
      expect('antes de ensanchar hay enlaces en el desplegable', antes.desbordados > 0, `desbordados=${antes.desbordados}`);
      await pagina.setViewportSize({ width: 2000, height: 800 });
      await pagina.waitForFunction(() => (document.querySelector('iswc-adaptive-menu#menu')?.querySelectorAll('[slot="mas"]').length ?? 0) === 0, null, { timeout: 20_000 });
      const despues = await estado(pagina);
      expect('todos los enlaces vuelven a la fila', despues.desbordados === 0, `desbordados=${despues.desbordados}`);
      expect('el desplegable «Mas» se esconde', !despues.masVisible, 'el desplegable sigue a la vista');
      await contexto.close();
    },
  },
  {
    nombre: 'W-AM-07 con enlaces en «Mas» y sin tocar nada, el menu se queda quieto',
    categoria: 'what',
    timeoutMs: 60_000,
    async correr({ expect }) {
      const contexto = await navegador!.newContext({ viewport: { width: 900, height: 800 }, hasTouch: false, isMobile: false });
      const pagina = await abrirMenu(contexto);
      await pagina.waitForFunction(() => (document.querySelector('iswc-adaptive-menu#menu')?.querySelectorAll('[slot="mas"]').length ?? 0) > 0, null, { timeout: 20_000 });
      const cambios = await pagina.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((r) => setTimeout(r, 500));
        let n = 0;
        const vigia = new MutationObserver((lista) => (n += lista.length));
        vigia.observe(document.querySelector('iswc-adaptive-menu#menu')!, { subtree: true, attributes: true, childList: true });
        await new Promise((r) => setTimeout(r, 1000));
        vigia.disconnect();
        return n;
      });
      expect('los enlaces no cambian solos', cambios === 0, `cambios=${cambios} en 1 s`);
      await contexto.close();
    },
  },
  {
    nombre: 'W-AM-06 iswc-figure pasa srcset, sizes, fetchpriority y loading a su imagen interna',
    categoria: 'what',
    timeoutMs: 60_000,
    async correr({ expect }) {
      const contexto = await navegador!.newContext({ viewport: { width: 900, height: 800 }, hasTouch: false, isMobile: false });
      const pagina = await contexto.newPage();
      await pagina.goto(PAGINA_FIGURA, { waitUntil: 'load' });
      await pagina.waitForFunction(() => document.documentElement.dataset.rendimientoReady === '1', null, { timeout: 30_000 });
      const imagen = await pagina.evaluate(() => {
        const pieza = document.querySelector('iswc-figure#figura');
        const tema = pieza?.shadowRoot?.querySelector('iswc-theme-img');
        const img = tema?.shadowRoot?.querySelector('img');
        if (!img) return null;
        return {
          srcset: img.getAttribute('srcset') ?? '',
          sizes: img.getAttribute('sizes') ?? '',
          fetchpriority: img.getAttribute('fetchpriority') ?? '',
          loading: img.getAttribute('loading') ?? '',
        };
      });
      expect('la figura tiene su imagen interna', !!imagen, 'no hay <img> en el shadow de la figura');
      expect('la imagen interna recibe el srcset', (imagen?.srcset ?? '').includes('cupcake.svg'), `srcset="${imagen?.srcset ?? ''}"`);
      expect('la imagen interna recibe el sizes', imagen?.sizes === '48px', `sizes="${imagen?.sizes ?? ''}"`);
      expect('la imagen interna recibe el fetchpriority', imagen?.fetchpriority === 'high', `fetchpriority="${imagen?.fetchpriority ?? ''}"`);
      expect('la imagen interna recibe el loading', imagen?.loading === 'eager', `loading="${imagen?.loading ?? ''}"`);
      await contexto.close();
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
  },
  despues: async () => {
    await navegador?.close();
    navegador = null;
  },
});
