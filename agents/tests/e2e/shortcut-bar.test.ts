// @contexto INDICE.md · src/js/components/iswu/navigation/shortcut-bar.md
// shortcut-bar.test.ts — e2e de `<iswc-shortcut-bar>` y `<iswc-shortcut-editor>`: cada gesto, con ratón, dedo y teclado.
//
//   W-NAV-01  la barra lateral con 1, 5, 6, 12 y 30 accesos: nada se pierde, «Más» lista lo que no cabe y nada se desplaza.
//   W-NAV-02  clic derecho en un acceso o en una zona libre: el menú que toca; quitar avisa con la lista nueva.
//   W-NAV-03  con teclado: tecla de menú y Mayús+F10 abren el menú, las flechas pasean y quitar se anuncia.
//   W-NAV-04  toque sostenido: abre el mismo menú sin disparar el enlace, y si el dedo se mueve no abre.
//   W-NAV-05  la barra inferior del teléfono: 4 y «Más», cajón con el resto, y con 5 o menos salen todos.
//   W-NAV-06  a 320, 375 y 768 px nada se corta y los toques miden 44 px; se esconde con teclado abierto o en un chat.
//   W-NAV-07  el editor con ratón: botón de la esquina, arrastrar de un lado a otro, reordenar y el tope.
//   W-NAV-08  el editor con el dedo: sostener y arrastrar mueve; moverse sin sostener no.
//   W-NAV-09  el editor con teclado: flechas, Intro, Alt y flechas, anunciado, con el foco en su sitio.
//   W-NAV-10  deshacer, volver a los de la empresa y para quién se edita.
//   W-NAV-11  desde la barra: «Editar accesos directos» abre el editor y lo editado llega a la barra.
//   W-NAV-12  la letra y las marcas contrastan (>= 4,5:1) en claro, oscuro y panda; lo oculto por permiso se conserva.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { contraste } from './color.ts';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/split-bill/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof lanzarNavegador>>;
type Contexto = Awaited<ReturnType<Navegador['newContext']>>;
type Pagina = Awaited<ReturnType<Contexto['newPage']>>;
type Aviso = { tipo: string; detail: Record<string, unknown> };
type Cfg = { n?: number; fijados?: number; max?: number; ancho?: number; alto?: number; tacto?: boolean; modo?: string; atributos?: string };

const ICONOS = ['forum-outline', 'ticket-outline', 'poll', 'account-box-outline', 'credit-card-outline', 'domain', 'star-outline', 'text-box-outline', 'bug-outline'];

/** Los accesos de prueba: el primero es «chat»; los demás, «a1», «a2»… */
const accesos = (n: number): unknown[] => Array.from({ length: n }, (_, i) => ({
  key: i === 0 ? 'chat' : `a${i}`,
  title: i === 0 ? 'Conversaciones' : `Acceso ${i}`,
  icon: ICONOS[i % ICONOS.length],
  href: i === 2 ? '#destino' : '',
  badge: i === 0 ? 0 : false,
}));

const llaves = (n: number): string[] => accesos(n).map((a) => (a as { key: string }).key);

/** Monta la barra (o el editor) en una página del kit y corre la prueba. */
async function conPieza(tag: 'iswc-shortcut-bar' | 'iswc-shortcut-editor', cfg: Cfg, correr: (p: Pagina) => Promise<void>): Promise<void> {
  const navegador = await lanzarNavegador();
  try {
    const { ancho = 900, alto = 700, tacto = false } = cfg;
    const contexto = await navegador.newContext({ viewport: { width: ancho, height: alto }, hasTouch: tacto, isMobile: false });
    const p = await contexto.newPage();
    await p.goto(PAGINA, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => 'iswcLoader' in globalThis, null, { timeout: 60_000 });
    const n = cfg.n ?? 6;
    const fijados = cfg.fijados ?? n;
    await p.evaluate(async ({ tag, items, pinned, cfg }) => {
      const w = globalThis as unknown as { iswcLoader: { load: (...t: string[]) => Promise<unknown> }; avisos: Aviso[] };
      await w.iswcLoader.load(tag);
      const caja = document.createElement('div');
      caja.id = 'caja';
      const lateral = tag === 'iswc-shortcut-bar' && cfg.modo !== 'bottom';
      caja.style.cssText = lateral
        ? `position:fixed;inset-block-start:0;inset-inline-start:0;block-size:${cfg.alto ?? 420}px;display:flex;z-index:9999`
        : tag === 'iswc-shortcut-editor'
          ? 'position:fixed;inset:0;z-index:9999;overflow:auto;padding:20px;background:var(--iswc-bg-page);color:var(--iswc-text-page)'
          : 'position:fixed;inset:0;z-index:9998;background:var(--iswc-bg-page);color:var(--iswc-text-page)';
      const el = document.createElement(tag) as HTMLElement & Record<string, unknown>;
      el.id = 'pieza';
      el.items = items;
      el.pinned = pinned;
      el.locked = ['chat'];
      if (cfg.max) el.max = cfg.max;
      if (cfg.modo) el.setAttribute('mode', cfg.modo);
      for (const par of (cfg.atributos ?? '').split(' ').filter(Boolean)) el.setAttribute(par, '');
      el.current = 'a1';
      el.innerHTML = tag === 'iswc-shortcut-bar' ? '<button slot="footer" id="pie1" aria-label="Notificaciones">N</button><button slot="footer" id="pie2" aria-label="Cuenta">C</button>' : '';
      w.avisos = [];
      for (const tipo of ['iswc-pin-change', 'iswc-shortcut-open', 'iswc-pin-reset', 'iswc-scope-change', 'iswc-editor-close']) el.addEventListener(tipo, (e) => w.avisos.push({ tipo, detail: (e as CustomEvent).detail }));
      caja.append(el);
      document.body.append(caja);
      await (el as unknown as { actualizacionCompleta: Promise<unknown> }).actualizacionCompleta;
    }, { tag, items: accesos(n), pinned: llaves(fijados), cfg });
    await p.locator(`${tag} >> css=nav, section`).first().waitFor();
    await correr(p);
    await contexto.close();
  } finally {
    await navegador.close();
  }
}

const conBarra = (cfg: Cfg, correr: (p: Pagina) => Promise<void>) => conPieza('iswc-shortcut-bar', cfg, correr);
const conEditor = (cfg: Cfg, correr: (p: Pagina) => Promise<void>) => conPieza('iswc-shortcut-editor', cfg, correr);

const avisos = (p: Pagina): Promise<Aviso[]> => p.evaluate(() => (globalThis as unknown as { avisos: Aviso[] }).avisos);
const ultimo = async (p: Pagina): Promise<Aviso | null> => (await avisos(p)).at(-1) ?? null;
const ultimaLista = async (p: Pagina): Promise<string> => ((await ultimo(p))?.detail['pinned'] as string[] | undefined)?.join() ?? '';
const raiz = (p: Pagina, js: string): Promise<unknown> => p.evaluate(`(() => { const r = document.querySelector('#pieza').shadowRoot; return (${js})(r); })()`);

/** Lo que se ve en la barra, en su orden. */
const enBarra = async (p: Pagina): Promise<string> => await raiz(p, `(r) => [...r.querySelectorAll('.items > .item:not([data-more])')].map((b) => b.dataset.key).join()`) as string;
const hayMas = async (p: Pagina): Promise<boolean> => await raiz(p, `(r) => !r.querySelector('.more').hidden`) as boolean;
const menuAbierto = async (p: Pagina): Promise<string> => await raiz(p, `(r) => { const m = r.querySelector('.menu'); return m.hasAttribute('open') ? [...m.querySelectorAll('.item')].map((i) => i.dataset.value).join() : ''; }`) as string;
const item = (p: Pagina, key: string) => p.locator(`#pieza .items .item[data-key="${key}"]`);

/** Qué tiene el foco, bajando por los shadow. */
const foco = (p: Pagina): Promise<string> => p.evaluate(() => {
  let el = document.activeElement;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  return `${el?.getAttribute?.('data-key') ?? ''}:${el?.className || el?.tagName.toLowerCase()}`;
});

/** El dedo, por el protocolo del navegador: da `pointerType: touch` de verdad. */
const sesiones = new WeakMap<Pagina, Awaited<ReturnType<Contexto['newCDPSession']>>>();
async function dedo(p: Pagina, tipo: 'touchStart' | 'touchMove' | 'touchEnd', x?: number, y?: number): Promise<void> {
  let sesion = sesiones.get(p);
  if (!sesion) {
    sesion = await p.context().newCDPSession(p);
    sesiones.set(p, sesion);
  }
  await sesion.send('Input.dispatchTouchEvent', { type: tipo, touchPoints: tipo === 'touchEnd' ? [] : [{ x: x ?? 0, y: y ?? 0, id: 1 }] });
}
async function centro(p: Pagina, selector: string): Promise<[number, number]> {
  const caja = await p.locator(selector).first().boundingBox();
  if (!caja) throw new Error(`sin caja: ${selector}`);
  return [caja.x + caja.width / 2, caja.y + caja.height / 2];
}

// ── el editor ─────────────────────────────────────────────────

const ordenEditor = async (p: Pagina, zona: 'bar' | 'free'): Promise<string> => await raiz(p, `(r) => [...r.querySelectorAll('[data-zone="${zona}"] .cell')].map((c) => c.dataset.cell).join()`) as string;
const tile = (p: Pagina, key: string) => p.locator(`#pieza .tile[data-key="${key}"]`);
const aviso = (p: Pagina): Promise<string> => raiz(p, `(r) => r.querySelector('.notice').textContent`) as Promise<string>;

async function arrastrar(p: Pagina, de: string, a: string): Promise<void> {
  const [x0, y0] = await centro(p, de);
  const [x1, y1] = await centro(p, a);
  await p.mouse.move(x0, y0);
  await p.mouse.down();
  await p.mouse.move(x0 + 12, y0 + 12, { steps: 3 });
  await p.mouse.move(x1, y1, { steps: 8 });
  await p.mouse.up();
}

/** Espera a que la página deje de deslizarse: mientras se mueve, el navegador no deja frenar el gesto siguiente. */
const quieta = (p: Pagina): Promise<void> => p.evaluate(() => new Promise<void>((listo) => {
  const parar = (): void => {
    removeEventListener('scroll', otra, true);
    listo();
  };
  let reloj = setTimeout(parar, 400);
  function otra(): void {
    clearTimeout(reloj);
    reloj = setTimeout(parar, 400);
  }
  addEventListener('scroll', otra, true);
}));

export default definirPruebas([
  {
    nombre: 'W-NAV-01 la barra lateral con 1, 5, 6, 12 y 30 accesos',
    categoria: 'what',
    timeoutMs: 240_000,
    correr: async ({ expect }) => {
      for (const [n, fijados] of [[1, 1], [5, 5], [6, 6], [12, 12], [30, 12]] as const) {
        await conBarra({ n, fijados, alto: 360 }, async (p) => {
          const cuando = `${n} accesos`;
          const vistos = (await enBarra(p)).split(',').filter(Boolean);
          const caben = await raiz(p, `(r) => { const c = r.querySelector('.items'); return [c.scrollHeight <= c.clientHeight + 1, c.clientHeight]; }`) as [boolean, number];
          expect(`${cuando}: la barra no se desplaza`, caben[0], String(caben[1]));
          const mas = await hayMas(p);
          expect(`${cuando}: «Más» sale solo si falta algo`, mas === (vistos.length < n), `${vistos.length} vistos, más=${mas}`);
          if (n === 1) expect('con uno no hay «Más»', !mas);
          expect(`${cuando}: «chat» va primero`, vistos[0] === 'chat', vistos.join());
          if (mas) {
            await p.locator('#pieza .more').click();
            const lista = (await menuAbierto(p)).split(',').filter((v) => v.startsWith('open:')).map((v) => v.slice(5));
            expect(`${cuando}: «Más» lista exactamente lo que no cabe`, [...vistos, ...lista].sort().join() === llaves(n).sort().join(), `${vistos.join()} | ${lista.join()}`);
            expect(`${cuando}: «Más» ofrece editar`, (await menuAbierto(p)).endsWith('edit'));
            await p.keyboard.press('Escape');
          }
          const pie = await p.locator('#pie1').boundingBox();
          expect(`${cuando}: el pie sigue al fondo`, !!pie && pie.y > 250, JSON.stringify(pie));
        });
      }
    },
  },
  {
    nombre: 'W-NAV-02 clic derecho en un acceso y en una zona libre',
    categoria: 'what',
    timeoutMs: 120_000,
    correr: ({ expect }) => conBarra({ n: 5, fijados: 4 }, async (p) => {
      await item(p, 'a1').click({ button: 'right' });
      expect('un acceso suelto: quitar y editar', await menuAbierto(p) === 'remove,edit', await menuAbierto(p));
      const aparte = await raiz(p, `(r) => { const e = r.querySelector('.menu .item[data-value="edit"]'); const o = r.querySelector('.menu .item[data-value="remove"]'); return [e.previousElementSibling?.tagName, e.textContent.trim(), getComputedStyle(e).color !== getComputedStyle(o).color]; }`) as [string, string, boolean];
      expect('editar va aparte: una raya encima, su nombre corto y el color de la marca', aparte[0] === 'HR' && aparte[1] === 'Editar' && aparte[2], aparte.join());
      await p.keyboard.press('Escape');
      await item(p, 'chat').click({ button: 'right' });
      expect('Conversaciones: solo editar', await menuAbierto(p) === 'edit', await menuAbierto(p));
      await p.keyboard.press('Escape');
      const caja = await p.locator('#pieza nav > .items').boundingBox();
      await p.mouse.click(caja!.x + caja!.width / 2, caja!.y + caja!.height - 6, { button: 'right' });
      expect('zona libre: solo editar', await menuAbierto(p) === 'edit', await menuAbierto(p));
      await p.keyboard.press('Escape');
      await item(p, 'a2').click({ button: 'right' });
      await p.locator('#pieza .menu .item[data-value="remove"]').click();
      const a = await ultimo(p);
      expect('quitar avisa con la lista nueva', a?.tipo === 'iswc-pin-change' && JSON.stringify(a.detail) === '{"pinned":["chat","a1","a3"],"key":"a2","action":"remove","scope":"me"}', JSON.stringify(a));
      expect('y la barra ya no lo muestra', await enBarra(p) === 'chat,a1,a3', await enBarra(p));
      expect('sale en «Más»', await hayMas(p));
      expect('quitar lo dice', (await raiz(p, `(r) => r.querySelector('.notice').textContent`) as string).includes('Acceso 2'));
      await item(p, 'a1').click();
      expect('abrir un acceso avisa', (await ultimo(p))?.tipo === 'iswc-shortcut-open' && (await ultimo(p))?.detail['key'] === 'a1');
      await raiz(p, `(r) => { r.querySelector('.menu').close?.(); }`);
    }),
  },
  {
    nombre: 'W-NAV-03 con teclado: tecla de menú, Mayús+F10, flechas y quitar',
    categoria: 'what',
    timeoutMs: 120_000,
    correr: ({ expect }) => conBarra({ n: 5, fijados: 5 }, async (p) => {
      await item(p, 'a1').focus();
      await p.keyboard.press('ArrowDown');
      expect('la flecha baja al siguiente', await foco(p) === 'a2:item', await foco(p));
      await p.keyboard.press('End');
      expect('Fin va al último', (await foco(p)).startsWith('a4:'), await foco(p));
      await p.keyboard.press('Home');
      expect('Inicio va al primero', (await foco(p)).startsWith('chat:'), await foco(p));
      await p.keyboard.press('ArrowDown');
      await p.keyboard.press('Shift+F10');
      expect('Mayús+F10 abre el menú del acceso', await menuAbierto(p) === 'remove,edit', await menuAbierto(p));
      await p.keyboard.press('Escape');
      expect('Escape devuelve el foco al acceso', await foco(p) === 'a1:item', await foco(p));
      await p.keyboard.press('ContextMenu');
      expect('la tecla de menú también', await menuAbierto(p) === 'remove,edit', await menuAbierto(p));
      await p.keyboard.press('Enter');
      expect('con Intro se quita lo primero del menú', await ultimaLista(p) === 'chat,a2,a3,a4', await ultimaLista(p));
      expect('se anuncia', (await aviso(p)).includes('Acceso 1'), await aviso(p));
      await item(p, 'chat').focus();
      await p.keyboard.press('Shift+F10');
      expect('Conversaciones: solo editar', await menuAbierto(p) === 'edit', await menuAbierto(p));
      await p.keyboard.press('Escape');
    }),
  },
  {
    nombre: 'W-NAV-04 toque sostenido',
    categoria: 'what',
    timeoutMs: 120_000,
    correr: ({ expect }) => conBarra({ n: 5, fijados: 5, tacto: true }, async (p) => {
      await p.evaluate(() => { location.hash = ''; });
      const [x, y] = await centro(p, '#pieza .item[data-key="a2"]');
      await dedo(p, 'touchStart', x, y);
      await p.waitForTimeout(250);
      expect('a los 250 ms todavía no', await menuAbierto(p) === '', await menuAbierto(p));
      await p.waitForTimeout(450);
      expect('a los 700 ms abre el menú del acceso', await menuAbierto(p) === 'remove,edit', await menuAbierto(p));
      await dedo(p, 'touchEnd');
      await p.waitForTimeout(150);
      const hash = await p.evaluate(() => location.hash);
      expect('no disparó el enlace', hash === '' && !(await avisos(p)).some((a) => a.tipo === 'iswc-shortcut-open'), `${hash} ${JSON.stringify(await avisos(p))}`);
      await p.locator('#pieza .menu .item[data-value="remove"]').tap();
      expect('y quitar con el dedo funciona', await ultimaLista(p) === 'chat,a1,a3,a4', await ultimaLista(p));
      const [x2, y2] = await centro(p, '#pieza .item[data-key="a1"]');
      await dedo(p, 'touchStart', x2, y2);
      await p.waitForTimeout(150);
      await dedo(p, 'touchMove', x2 + 30, y2 + 30);
      await p.waitForTimeout(600);
      await dedo(p, 'touchEnd');
      expect('si el dedo se mueve no abre', await menuAbierto(p) === '', await menuAbierto(p));
      const [x3, y3] = await centro(p, '#pieza .item[data-key="a3"]');
      await dedo(p, 'touchStart', x3, y3);
      await dedo(p, 'touchEnd');
      await p.waitForTimeout(100);
      expect('un toque corto abre el acceso', (await ultimo(p))?.tipo === 'iswc-shortcut-open' && (await ultimo(p))?.detail['key'] === 'a3', JSON.stringify(await ultimo(p)));
    }),
  },
  {
    nombre: 'W-NAV-05 la barra inferior del teléfono',
    categoria: 'what',
    timeoutMs: 240_000,
    correr: async ({ expect }) => {
      await conBarra({ n: 12, fijados: 12, ancho: 375, alto: 700, tacto: true }, async (p) => {
        expect('con 375 px es inferior', await raiz(p, `(r) => r.host.getAttribute('data-layout')`) === 'bottom');
        expect('cuatro y «Más»', await enBarra(p) === 'chat,a1,a2,a3' && await hayMas(p), await enBarra(p));
        const pos = await p.locator('#pieza').boundingBox();
        expect('pegada abajo y a lo ancho', !!pos && Math.abs(pos.y + pos.height - 700) < 2 && pos.width === 375, JSON.stringify(pos));
        expect('el pie no sale', !(await p.locator('#pie1').isVisible()));
        await p.locator('#pieza .more').tap();
        await p.waitForTimeout(500);
        const hoja = await raiz(p, `(r) => { const d = r.querySelector('.sheet'); return [d.hasAttribute('open'), [...d.querySelectorAll('.tile')].map((t) => t.dataset.key).join(), !d.querySelector('.edit-button').hidden]; }`) as [boolean, string, boolean];
        expect('el cajón inferior abre', hoja[0]);
        expect('lista el resto', hoja[1] === 'a4,a5,a6,a7,a8,a9,a10,a11', hoja[1]);
        expect('y ofrece editar', hoja[2]);
        await p.locator('#pieza .sheet .tile[data-key="a5"]').tap();
        expect('un acceso del cajón se abre', (await ultimo(p))?.detail['key'] === 'a5', JSON.stringify(await ultimo(p)));
      });
      for (const [n, esperado, mas] of [[5, 'chat,a1,a2,a3,a4', false], [3, 'chat,a1,a2', false], [6, 'chat,a1,a2,a3', true]] as const) {
        await conBarra({ n, fijados: n, ancho: 375, alto: 700 }, async (p) => {
          expect(`${n} fijados: ${esperado}`, await enBarra(p) === esperado, await enBarra(p));
          expect(`${n} fijados: «Más» ${mas ? 'sale' : 'no sale'}`, await hayMas(p) === mas);
        });
      }
      await conBarra({ n: 5, fijados: 3, ancho: 375, alto: 700 }, async (p) => {
        expect('algo sin fijar saca «Más» aunque quepa todo', await hayMas(p) && await enBarra(p) === 'chat,a1,a2');
      });
    },
  },
  {
    nombre: 'W-NAV-06 a 320, 375 y 768 px nada se corta y los toques miden 44 px',
    categoria: 'what',
    timeoutMs: 240_000,
    correr: async ({ expect }) => {
      for (const ancho of [320, 375, 768]) {
        await conBarra({ n: 30, fijados: 12, ancho, alto: 640, modo: ancho === 768 ? 'side' : undefined }, async (p) => {
          const m = await p.evaluate(() => {
            const barra = document.querySelector('#pieza')!;
            const s = barra.shadowRoot!;
            const chicos = [...s.querySelectorAll<HTMLElement>('.items .item:not([hidden])')].map((b) => ({ b: b.dataset['key'] ?? 'mas', r: b.getBoundingClientRect() })).filter(({ r }) => r.width < 43.5 || r.height < 43.5).map(({ b, r }) => `${b} ${r.width}x${r.height}`);
            const fuera = [...s.querySelectorAll<HTMLElement>('.items .item:not([hidden])')].filter((b) => { const r = b.getBoundingClientRect(); return r.left < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5; }).length;
            return { sobra: Math.max(document.querySelector('#caja')!.scrollWidth - document.querySelector('#caja')!.clientWidth, barra.scrollWidth - barra.clientWidth), chicos, fuera, rotulos: [...s.querySelectorAll<HTMLElement>('.items .item .label')].filter((l) => getComputedStyle(l).position === 'static' && l.scrollWidth > l.clientWidth + 1 && getComputedStyle(l).textOverflow !== 'ellipsis').length };
          });
          expect(`${ancho} px: sin desborde horizontal`, m.sobra <= 0, String(m.sobra));
          expect(`${ancho} px: los accesos miden 44 px`, m.chicos.length === 0, m.chicos.join());
          expect(`${ancho} px: nada fuera de la ventana`, m.fuera === 0, String(m.fuera));
          expect(`${ancho} px: los rótulos largos se recortan con puntos`, m.rotulos === 0, String(m.rotulos));
        });
      }
      await conBarra({ n: 6, ancho: 375, alto: 700 }, async (p) => {
        await p.evaluate(() => { (document.querySelector('#pieza') as HTMLElement & { concealed: boolean }).concealed = true; });
        await p.waitForTimeout(100);
        expect('dentro de un chat se esconde', !(await p.locator('#pieza nav > .items').isVisible()));
        await p.evaluate(() => { (document.querySelector('#pieza') as HTMLElement & { concealed: boolean }).concealed = false; });
        await p.waitForTimeout(100);
        expect('al salir vuelve', await p.locator('#pieza nav > .items').isVisible());
        await p.evaluate(() => {
          Object.defineProperty(globalThis.visualViewport!, 'height', { configurable: true, value: innerHeight - 300 });
          globalThis.visualViewport!.dispatchEvent(new Event('resize'));
        });
        await p.waitForTimeout(150);
        expect('con el teclado abierto se esconde', !(await p.locator('#pieza nav > .items').isVisible()));
        await p.evaluate(() => {
          Object.defineProperty(globalThis.visualViewport!, 'height', { configurable: true, value: innerHeight });
          globalThis.visualViewport!.dispatchEvent(new Event('resize'));
        });
        await p.waitForTimeout(150);
        expect('al cerrarlo vuelve', await p.locator('#pieza nav > .items').isVisible());
      });
      await conBarra({ n: 6, alto: 360 }, async (p) => {
        const antes = await enBarra(p);
        await p.evaluate(() => { (document.querySelector('#caja') as HTMLElement).style.blockSize = '170px'; });
        await p.waitForTimeout(300);
        const bajo = await enBarra(p);
        expect('una ventana baja manda lo que no cabe a «Más»', bajo.split(',').length < antes.split(',').length && await hayMas(p), `${antes} -> ${bajo}`);
        const cabe = await raiz(p, `(r) => { const c = r.querySelector('.items'); return c.scrollHeight <= c.clientHeight + 1; }`);
        expect('y la barra sigue sin desplazarse', cabe === true);
        await p.evaluate(() => { (document.querySelector('#caja') as HTMLElement).style.blockSize = '360px'; });
        await p.waitForTimeout(300);
        expect('al crecer, vuelven', await enBarra(p) === antes, await enBarra(p));
      });
    },
  },
  {
    nombre: 'W-NAV-07 el editor con ratón',
    categoria: 'what',
    timeoutMs: 180_000,
    correr: ({ expect }) => conEditor({ n: 8, fijados: 4, ancho: 420 }, async (p) => {
      expect('arriba lo fijado y abajo lo demás', await ordenEditor(p, 'bar') === 'chat,a1,a2,a3' && await ordenEditor(p, 'free') === 'a4,a5,a6,a7');
      expect('la cuenta', (await raiz(p, `(r) => r.querySelector('[part="count"]').textContent`)) === '4 de 12');
      await tile(p, 'a4').click();
      expect('el botón de la esquina fija', await ordenEditor(p, 'bar') === 'chat,a1,a2,a3,a4' && await ultimaLista(p) === 'chat,a1,a2,a3,a4', await ordenEditor(p, 'bar'));
      expect('el foco sigue en el acceso', await foco(p) === 'a4:tile', await foco(p));
      await tile(p, 'a1').click();
      expect('y quita', await ordenEditor(p, 'free') === 'a1,a5,a6,a7', await ordenEditor(p, 'free'));
      await arrastrar(p, '#pieza .tile[data-key="a5"]', '#pieza .tile[data-key="a2"]');
      expect('arrastrar de «Sin fijar» a la barra lo pone en su puesto', await ordenEditor(p, 'bar') === 'chat,a5,a2,a3,a4', await ordenEditor(p, 'bar'));
      await arrastrar(p, '#pieza .tile[data-key="a4"]', '#pieza .tile[data-key="a5"]');
      expect('reordenar dentro de la barra', await ordenEditor(p, 'bar') === 'chat,a4,a5,a2,a3', await ordenEditor(p, 'bar'));
      await arrastrar(p, '#pieza .tile[data-key="a3"]', '#pieza .tile[data-key="chat"]');
      expect('nadie pasa por delante de Conversaciones', (await ordenEditor(p, 'bar')).startsWith('chat,a3'), await ordenEditor(p, 'bar'));
      await arrastrar(p, '#pieza .tile[data-key="a2"]', '#pieza [data-zone="free"] .head');
      expect('soltar en «Sin fijar» lo quita', !(await ordenEditor(p, 'bar')).includes('a2') && (await ordenEditor(p, 'free')).includes('a2'), await ordenEditor(p, 'bar'));
      await arrastrar(p, '#pieza .tile[data-key="chat"]', '#pieza .tile[data-key="a6"]');
      expect('Conversaciones no se arrastra', (await ordenEditor(p, 'bar')).startsWith('chat,'), await ordenEditor(p, 'bar'));
      await arrastrar(p, '#pieza .tile[data-key="a6"]', '#pieza [data-zone="bar"] .head');
      expect('soltar en la barra lo manda al final', (await ordenEditor(p, 'bar')).endsWith(',a6'), await ordenEditor(p, 'bar'));
      expect('el último aviso trae la lista entera', (await ultimaLista(p)).split(',').pop() === 'a6', await ultimaLista(p));
    }),
  },
  {
    nombre: 'W-NAV-07b el tope de la barra apaga lo de agregar y dice por qué',
    categoria: 'what',
    timeoutMs: 120_000,
    correr: ({ expect }) => conEditor({ n: 14, fijados: 12, ancho: 420 }, async (p) => {
      expect('doce en la barra', (await ordenEditor(p, 'bar')).split(',').length === 12);
      const estado = await raiz(p, `(r) => ({ pista: !r.querySelector('.zone.free .hint').hidden, apagado: [...r.querySelectorAll('[data-zone="free"] .tile')].every((t) => t.getAttribute('aria-disabled') === 'true' && t.title.includes('12')), cuenta: r.querySelector('[part="count"]').textContent })`) as { pista: boolean; apagado: boolean; cuenta: string };
      expect('lo dice a la vista', estado.pista);
      expect('los de agregar se apagan y el título dice por qué', estado.apagado);
      expect('12 de 12', estado.cuenta === '12 de 12', estado.cuenta);
      const van = (await avisos(p)).length;
      // Está apagado: se toca igual, para ver que no hace nada (sin `force` se espera a que se encienda).
      await tile(p, 'a12').click({ force: true });
      await arrastrar(p, '#pieza .tile[data-key="a13"]', '#pieza .tile[data-key="a2"]');
      expect('no entra ninguno más y no avisa', (await ordenEditor(p, 'bar')).split(',').length === 12 && (await avisos(p)).length === van, await ordenEditor(p, 'bar'));
      await tile(p, 'a11').click();
      await tile(p, 'a12').click();
      expect('al quitar uno, se puede agregar', (await ordenEditor(p, 'bar')).split(',').includes('a12'), await ordenEditor(p, 'bar'));
    }),
  },
  {
    nombre: 'W-NAV-08 el editor con el dedo',
    categoria: 'what',
    timeoutMs: 180_000,
    correr: ({ expect }) => conEditor({ n: 8, fijados: 4, ancho: 375, tacto: true }, async (p) => {
      const [x0, y0] = await centro(p, '#pieza .tile[data-key="a6"]');
      const [x1, y1] = await centro(p, '#pieza .tile[data-key="a1"]');
      await dedo(p, 'touchStart', x0, y0);
      await dedo(p, 'touchMove', x0 + 40, y0 - 40);
      await dedo(p, 'touchMove', x1, y1);
      await dedo(p, 'touchEnd');
      await p.waitForTimeout(200);
      expect('moverse sin sostener no arrastra', await ordenEditor(p, 'bar') === 'chat,a1,a2,a3', await ordenEditor(p, 'bar'));
      // Ese gesto desplaza la página: se espera a que pare y se vuelve a medir.
      await quieta(p);
      const [x2, y2] = await centro(p, '#pieza .tile[data-key="a6"]');
      const [x3, y3] = await centro(p, '#pieza .tile[data-key="a1"]');
      await dedo(p, 'touchStart', x2, y2);
      await p.waitForTimeout(450);
      for (let paso = 1; paso <= 8; paso++) await dedo(p, 'touchMove', x2 + ((x3 - x2) * paso) / 8, y2 + ((y3 - y2) * paso) / 8);
      await dedo(p, 'touchEnd');
      await p.waitForTimeout(200);
      expect('sostener y arrastrar lo pone en su puesto', await ordenEditor(p, 'bar') === 'chat,a6,a1,a2,a3', await ordenEditor(p, 'bar'));
      expect('y avisa', await ultimaLista(p) === 'chat,a6,a1,a2,a3', await ultimaLista(p));
      await tile(p, 'a6').tap();
      expect('tocar la esquina quita', await ordenEditor(p, 'bar') === 'chat,a1,a2,a3', await ordenEditor(p, 'bar'));
      const sobra = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect('a 375 px no se desborda', sobra <= 0, String(sobra));
    }),
  },
  {
    nombre: 'W-NAV-09 el editor con teclado',
    categoria: 'what',
    timeoutMs: 120_000,
    correr: ({ expect }) => conEditor({ n: 7, fijados: 4, ancho: 420 }, async (p) => {
      await tile(p, 'a2').focus();
      await p.keyboard.press('Alt+ArrowLeft');
      expect('Alt y flecha mueve un puesto', await ordenEditor(p, 'bar') === 'chat,a2,a1,a3', await ordenEditor(p, 'bar'));
      expect('lo anuncia con su puesto', await aviso(p) === 'Acceso 2, puesto 2 de 4', await aviso(p));
      expect('el foco se queda en el acceso', await foco(p) === 'a2:tile', await foco(p));
      await p.keyboard.press('Alt+ArrowLeft');
      expect('no pasa de Conversaciones', await ordenEditor(p, 'bar') === 'chat,a2,a1,a3', await ordenEditor(p, 'bar'));
      await p.keyboard.press('Alt+End');
      expect('Alt y Fin lo lleva al final', await ordenEditor(p, 'bar') === 'chat,a1,a3,a2', await ordenEditor(p, 'bar'));
      await p.keyboard.press('Alt+ArrowRight');
      expect('en el último no hace nada', await ordenEditor(p, 'bar') === 'chat,a1,a3,a2');
      await p.keyboard.press('ArrowDown');
      expect('la flecha sola pasea', await foco(p) === 'a4:tile', await foco(p));
      await p.keyboard.press('Enter');
      expect('Intro fija', await ordenEditor(p, 'bar') === 'chat,a1,a3,a2,a4', await ordenEditor(p, 'bar'));
      expect('lo anuncia', (await aviso(p)).includes('fijado'), await aviso(p));
      expect('el foco se queda', await foco(p) === 'a4:tile', await foco(p));
      await p.keyboard.press('Space');
      expect('Espacio quita', await ordenEditor(p, 'free') === 'a4,a5,a6', await ordenEditor(p, 'free'));
      expect('y el foco sigue en él', await foco(p) === 'a4:tile', await foco(p));
      await tile(p, 'chat').focus();
      await p.keyboard.press('Enter');
      await p.keyboard.press('Alt+ArrowRight');
      expect('Conversaciones no se quita ni se mueve', (await ordenEditor(p, 'bar')).startsWith('chat,'), await ordenEditor(p, 'bar'));
      const etiqueta = await tile(p, 'chat').getAttribute('aria-label');
      expect('y dice que es fijo', etiqueta?.includes('siempre visible') === true, String(etiqueta));
    }),
  },
  {
    nombre: 'W-NAV-10 deshacer, volver a los de la empresa y para quién',
    categoria: 'what',
    timeoutMs: 120_000,
    correr: ({ expect }) => conEditor({ n: 6, fijados: 3, ancho: 420, atributos: 'can-company show-reset' }, async (p) => {
      expect('sin cambios no hay deshacer', !(await p.locator('#pieza .undo').isVisible()));
      await tile(p, 'a4').click();
      expect('tras un cambio, deshacer', await p.locator('#pieza .undo button').isVisible());
      await p.locator('#pieza .undo button').click();
      expect('deshacer devuelve la lista', await ordenEditor(p, 'bar') === 'chat,a1,a2', await ordenEditor(p, 'bar'));
      const a = await ultimo(p);
      expect('y avisa', a?.tipo === 'iswc-pin-change' && a.detail['action'] === 'undo' && (a.detail['pinned'] as string[]).join() === 'chat,a1,a2', JSON.stringify(a));
      expect('ya no hay más que deshacer', !(await p.locator('#pieza .undo').isVisible()));
      await p.locator('#pieza .reset').click();
      expect('volver a los de la empresa avisa', (await ultimo(p))?.tipo === 'iswc-pin-reset' && (await ultimo(p))?.detail['scope'] === 'me', JSON.stringify(await ultimo(p)));
      await p.getByLabel('Para toda la empresa').check();
      expect('para toda la empresa avisa', (await ultimo(p))?.tipo === 'iswc-scope-change' && (await ultimo(p))?.detail['scope'] === 'company', JSON.stringify(await ultimo(p)));
      await tile(p, 'a5').click();
      expect('y lo que se edita sale marcado para la empresa', (await ultimo(p))?.detail['scope'] === 'company', JSON.stringify(await ultimo(p)));
      await p.getByLabel('Para mí').check();
      await tile(p, 'a5').click();
      expect('y para mí, también', (await ultimo(p))?.detail['scope'] === 'me', JSON.stringify(await ultimo(p)));
    }),
  },
  {
    nombre: 'W-NAV-11 desde la barra se abre el editor y lo editado llega a la barra',
    categoria: 'what',
    timeoutMs: 180_000,
    correr: async ({ expect }) => {
      for (const [ancho, modo] of [[900, 'side'], [375, 'bottom']] as const) {
        await conBarra({ n: 8, fijados: 4, ancho, alto: 700, tacto: modo === 'bottom', atributos: 'show-reset' }, async (p) => {
          await item(p, 'a1').click({ button: 'right' });
          await p.locator('#pieza .menu .item[data-value="edit"]').click();
          await p.waitForTimeout(500);
          const cajon = await raiz(p, `(r) => { const d = r.querySelector('.editor'); const e = d.querySelector('iswc-shortcut-editor'); const caja = d.shadowRoot.querySelector('.drawer').getBoundingClientRect(); return [d.hasAttribute('open'), !!e, caja.width, caja.left]; }`) as [boolean, boolean, number, number];
          expect(`${modo}: el editor abre`, cajon[0] && cajon[1]);
          if (modo === 'bottom') expect('en el teléfono ocupa la pantalla', cajon[2] >= ancho - 1, String(cajon[2]));
          else expect('en escritorio es un cajón a la derecha', cajon[2] < ancho / 2 && cajon[3] > ancho / 2, `${cajon[2]} ${cajon[3]}`);
          const pie = await raiz(p, `(r) => { const d = r.querySelector('.editor'); const e = d.querySelector('iswc-shortcut-editor').shadowRoot; const caja = (s) => e.querySelector(s).getBoundingClientRect(); const c = d.shadowRoot.querySelector('.drawer').getBoundingClientRect(); const [f, v, l] = [caja('.foot'), caja('.reset'), caja('.done')]; return [Math.abs(c.bottom - f.bottom), Math.abs(c.width - f.width), Math.abs(v.top - l.top), l.left - v.right]; }`) as [number, number, number, number];
          expect(`${modo}: el pie queda pegado abajo, de borde a borde`, pie[0] <= 2 && pie[1] <= 24, pie.join());
          expect(`${modo}: volver a los de la empresa y Listo, en una misma línea sin pisarse`, pie[2] <= 1 && pie[3] >= 0, pie.join());
          await p.locator('#pieza iswc-shortcut-editor .tile[data-key="a5"]').click();
          const a = await ultimo(p);
          expect(`${modo}: el aviso del editor sale por la barra`, a?.tipo === 'iswc-pin-change' && (a.detail['pinned'] as string[]).join() === 'chat,a1,a2,a3,a5', JSON.stringify(a));
          await p.locator('#pieza iswc-shortcut-editor .done').click();
          await p.waitForTimeout(500);
          expect(`${modo}: Listo lo cierra`, await raiz(p, `(r) => !r.querySelector('.editor').hasAttribute('open')`) === true);
          const vistos = (await enBarra(p)).split(',');
          expect(`${modo}: la barra ya tiene lo nuevo`, modo === 'bottom' ? vistos.join() === 'chat,a1,a2,a3' : vistos.includes('a5'), vistos.join());
        });
      }
    },
  },
  {
    nombre: 'W-NAV-12 contraste, marcas de aviso y lo que la persona no ve',
    categoria: 'what',
    timeoutMs: 180_000,
    correr: async ({ expect }) => {
      await conBarra({ n: 6, fijados: 6, alto: 600 }, async (p) => {
        await p.evaluate(() => {
          const b = document.querySelector('#pieza') as HTMLElement & { items: Record<string, unknown>[] };
          b.items = b.items.map((i) => (i['key'] === 'chat' ? { ...i, badge: 3 } : i['key'] === 'a5' ? { ...i, badge: true } : i));
        });
        await p.waitForTimeout(200);
        for (const [tema, panda] of [['light', false], ['dark', false], ['light', true], ['dark', true]] as const) {
          await p.evaluate(({ tema, panda }) => {
            document.documentElement.dataset['theme'] = tema;
            document.documentElement.toggleAttribute('data-panda', panda);
          }, { tema, panda });
          await p.waitForTimeout(400);
          const c = await p.evaluate(() => {
            const s = document.querySelector('#pieza')!.shadowRoot!;
            const de = (q: string) => { const e = s.querySelector<HTMLElement>(q)!; const st = getComputedStyle(e); return { color: st.color, fondo: st.backgroundColor }; };
            return { actual: de('.item[aria-current="page"]'), normal: de('.item[data-key="chat"]'), nav: getComputedStyle(s.querySelector('nav')!).backgroundColor, marca: de('.item[data-key="chat"] .badge') };
          });
          const cuando = `${tema}${panda ? ' panda' : ''}`;
          for (const [que, color, fondo] of [['acceso actual', c.actual.color, c.actual.fondo], ['acceso', c.normal.color, c.nav], ['marca', c.marca.color, c.marca.fondo]] as const) {
            const r = await contraste(p, color, fondo);
            expect(`${cuando} ${que} >= 4,5:1`, r >= 4.5, r.toFixed(2));
          }
        }
        const marcas = await raiz(p, `(r) => [r.querySelector('.item[data-key="chat"] .badge').textContent, r.querySelector('.item[data-key="chat"]').getAttribute('aria-label')]`) as string[];
        expect('el aviso muestra su número y se lee', marcas[0] === '3' && marcas[1]!.includes('con avisos'), marcas.join('|'));
      });
      await conBarra({ n: 7, fijados: 7, alto: 360 }, async (p) => {
        await p.evaluate(() => {
          const b = document.querySelector('#pieza') as HTMLElement & { items: Record<string, unknown>[]; pinned: string[]; max: number };
          b.pinned = ['chat', 'a1', 'oculto', 'a2', 'a3', 'a4', 'a5', 'a6'];
          b.items = b.items.map((i) => (i['key'] === 'a6' ? { ...i, badge: true } : i));
        });
        await p.waitForTimeout(300);
        expect('lo oculto no se ve', !(await enBarra(p)).includes('oculto'));
        expect('si lo que tiene aviso está en «Más», «Más» lleva la marca', await raiz(p, `(r) => !r.querySelector('.more .badge').hidden && r.querySelector('.more').getAttribute('aria-label').includes('avisos')`) === true);
        await item(p, 'a1').click({ button: 'right' });
        await p.locator('#pieza .menu .item[data-value="remove"]').click();
        expect('al quitar, lo oculto se conserva', (await ultimaLista(p)).split(',').includes('oculto') && !(await ultimaLista(p)).includes('a1'), await ultimaLista(p));
      });
    },
  },
]);
