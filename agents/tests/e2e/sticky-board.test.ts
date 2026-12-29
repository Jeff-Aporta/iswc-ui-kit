// @contexto INDICE.md · src/js/components/iswu/layout/sticky-board.md
// sticky-board.test.ts — e2e de `<iswc-sticky-note>` y `<iswc-sticky-board>`: lo que la persona ve y hace.
//
//   W-STK-01  el HTML de una nota se ve como texto.
//   W-STK-02  se edita en el sitio: salir guarda, Escape descarta y una nota no se queda en blanco.
//   W-STK-03  color, fijar, guardando, error con reintento y solo lectura.
//   W-STK-04  agregar: avisa cuando hay texto, conserva lo escrito si falla y en blanco no deja rastro.
//   W-STK-05  el orden se cambia con las flechas y arrastrando, y el foco se queda en el asa.
//   W-STK-06  borrar se deshace en su puesto, y pasado el plazo ya no.
//   W-STK-07  la letra contrasta (>= 4,5:1) con cada color en claro, oscuro y panda.
//   W-STK-08  a 375 px no se desborda y las acciones miden 44 px.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { contraste } from './color.ts';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/split-bill/index.html', BASE).href;

type Pagina = Awaited<ReturnType<Awaited<ReturnType<typeof lanzarNavegador>>['newPage']>>;
type Aviso = { tipo: string; detail: Record<string, unknown> };
type Tablero = HTMLElement & { notes: unknown[]; undoTime: number; patchNote(id: string, p: Record<string, unknown>): void; actualizacionCompleta: Promise<unknown> };

const NOTAS = [
  { id: 'f', text: 'Alérgico al maní.', pinned: true, author: 'Tatiana' },
  { id: 'a', text: '<b>uno</b><img src=x onerror="window.colado=1">', color: 'azul', author: 'Julián', when: '2026-01-02T15:00:00Z' },
  { id: 'b', text: 'dos', color: 'verde' },
  { id: 'c', text: 'tres', color: 'rosa' },
];

/** Monta un tablero limpio en una página del kit y corre la prueba. */
async function conTablero(correr: (p: Pagina) => Promise<void>, notas: unknown[] = NOTAS, ancho = 900): Promise<void> {
  const navegador = await lanzarNavegador();
  try {
    const p = await navegador.newPage({ viewport: { width: ancho, height: 900 } });
    await p.goto(PAGINA, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => 'iswcLoader' in globalThis, null, { timeout: 60_000 });
    await p.evaluate(async (notas) => {
      const w = globalThis as unknown as { iswcLoader: { load: (...t: string[]) => Promise<unknown> }; avisos: Aviso[] };
      await w.iswcLoader.load('iswc-sticky-board');
      const caja = document.createElement('div');
      caja.id = 'caja';
      caja.style.cssText = 'position:fixed;inset:0;z-index:9999;overflow:auto;padding:20px;background:var(--iswc-bg-page);color:var(--iswc-text-page)';
      const t = document.createElement('iswc-sticky-board') as Tablero;
      t.notes = notas;
      w.avisos = [];
      for (const tipo of ['add', 'change', 'order', 'remove', 'restore', 'retry']) t.addEventListener(`iswc-board-${tipo}`, (e) => w.avisos.push({ tipo, detail: (e as CustomEvent).detail }));
      t.addEventListener('iswc-note-change', () => w.avisos.push({ tipo: 'fuga', detail: {} }));
      caja.append(t);
      document.body.append(caja);
      await t.actualizacionCompleta;
    }, notas);
    await p.locator('iswc-sticky-board .add').waitFor();
    await correr(p);
  } finally {
    await navegador.close();
  }
}

const avisos = (p: Pagina): Promise<Aviso[]> => p.evaluate(() => (globalThis as unknown as { avisos: Aviso[] }).avisos);
const ultimo = async (p: Pagina): Promise<string> => JSON.stringify((await avisos(p)).at(-1) ?? null);
const orden = (p: Pagina): Promise<string> => p.evaluate(() => [...document.querySelector('iswc-sticky-board')!.shadowRoot!.querySelectorAll<HTMLElement>('.cell')].map((c) => c.dataset['id']).join());
const celda = (p: Pagina, id: string) => p.locator(`iswc-sticky-board .cell[data-id="${id}"]`);
const abrir = (p: Pagina, id: string): Promise<void> => celda(p, id).locator('.read').click();
const parchar = (p: Pagina, id: string, cambios: Record<string, unknown>): Promise<void> => p.evaluate(({ id, cambios }) => (document.querySelector('iswc-sticky-board') as Tablero).patchNote(id, cambios), { id, cambios });
/** Qué tiene el foco, bajando por los shadow. */
const foco = (p: Pagina): Promise<string> => p.evaluate(() => {
  let el = document.activeElement;
  let puesto = '';
  while (el?.shadowRoot?.activeElement) {
    el = el.shadowRoot.activeElement;
    puesto = el.closest<HTMLElement>('.cell')?.dataset['id'] ?? puesto;
  }
  return `${puesto}:${el?.className || el?.tagName.toLowerCase()}`;
});

export default definirPruebas([
  {
    nombre: 'W-STK-01 el HTML de una nota se ve como texto',
    categoria: 'what',
    timeoutMs: 90_000,
    correr: ({ expect }) => conTablero(async (p) => {
      const texto = await celda(p, 'a').locator('.read').innerText();
      expect('sale tal cual', texto === NOTAS[1]!.text, texto);
      const colado = await p.evaluate(() => 'colado' in globalThis || !!document.querySelector('iswc-sticky-board')!.shadowRoot!.querySelector('iswc-sticky-note')!.shadowRoot!.querySelector('img, b'));
      expect('nada se ejecuta ni se crea', !colado);
      expect('las fijadas van primero', await orden(p) === 'f,a,b,c', await orden(p));
      expect('la fijada lo dice', (await celda(p, 'f').locator('.meta').innerText()) === 'Tatiana · fijada');
      expect('una fecha vieja sale con su año', (await celda(p, 'a').locator('.meta').innerText()).includes('2026'));
    }),
  },
  {
    nombre: 'W-STK-02 se edita en el sitio y salir guarda',
    categoria: 'what',
    timeoutMs: 90_000,
    correr: ({ expect }) => conTablero(async (p) => {
      await abrir(p, 'b');
      expect('el foco está en el campo', await foco(p) === 'b:textarea', await foco(p));
      await p.keyboard.type(' y medio');
      await celda(p, 'b').locator('.swatch[data-color="azul"]').click();
      expect('pintar no cierra la edición', await foco(p) === 'b:textarea', await foco(p));
      expect('pintar avisa', await ultimo(p) === '{"tipo":"change","detail":{"id":"b","changes":{"color":"azul"}}}', await ultimo(p));
      await p.locator('iswc-sticky-board h3').click();
      expect('salir guarda', await ultimo(p) === '{"tipo":"change","detail":{"id":"b","changes":{"text":"dos y medio"}}}', await ultimo(p));
      expect('y se ve', (await celda(p, 'b').locator('.read').innerText()) === 'dos y medio');
      const van = (await avisos(p)).length;
      await abrir(p, 'c');
      await p.keyboard.type('xx');
      await p.keyboard.press('Escape');
      expect('Escape descarta', (await celda(p, 'c').locator('.read').innerText()) === 'tres');
      expect('Escape devuelve el foco', await foco(p) === 'c:text read', await foco(p));
      await p.keyboard.press('Enter');
      await p.keyboard.press('Control+a');
      await p.keyboard.press('Delete');
      await p.keyboard.press('Control+Enter');
      expect('en blanco se queda como estaba', (await celda(p, 'c').locator('.read').innerText()) === 'tres');
      expect('y ninguno de los dos avisa', (await avisos(p)).length === van, await ultimo(p));
      expect('los sucesos de la nota no salen del tablero', !(await avisos(p)).some((a) => a.tipo === 'fuga'));
    }),
  },
  {
    nombre: 'W-STK-03 fijar, guardando, error con reintento y solo lectura',
    categoria: 'what',
    timeoutMs: 90_000,
    correr: ({ expect }) => conTablero(async (p) => {
      await abrir(p, 'c');
      await p.keyboard.type('!');
      await celda(p, 'c').locator('[part="pin"]').click();
      expect('fijar guarda también el texto', await ultimo(p) === '{"tipo":"change","detail":{"id":"c","changes":{"text":"tres!","pinned":true}}}', await ultimo(p));
      expect('sube con las fijadas', await orden(p) === 'f,c,a,b', await orden(p));
      await parchar(p, 'c', { saving: true });
      expect('dice que guarda', (await celda(p, 'c').locator('.status').innerText()) === 'Guardando…');
      expect('y lo marca', await celda(p, 'c').locator('.paper').getAttribute('aria-busy') === 'true');
      expect('sin reintentar todavía', !(await celda(p, 'c').locator('.retry').isVisible()));
      await parchar(p, 'c', { saving: false, error: 'Sin conexión' });
      expect('dice el error', (await celda(p, 'c').locator('.status').innerText()) === 'Sin conexión');
      await celda(p, 'c').locator('.retry').click();
      const r = (await avisos(p)).at(-1)!;
      expect('reintentar lleva la nota entera', r.tipo === 'retry' && (r.detail['note'] as { text: string }).text === 'tres!' && r.detail['isNew'] === false, JSON.stringify(r));
      await p.evaluate(() => document.querySelector('iswc-sticky-board')!.setAttribute('readonly', ''));
      const queda = await p.locator('iswc-sticky-board').locator('button:visible').allInnerTexts();
      expect('solo lectura: no hay agregar, asa ni edición', !queda.some((t) => t !== 'Reintentar'), queda.join('|'));
    }),
  },
  {
    nombre: 'W-STK-04 agregar conserva lo escrito aunque falle',
    categoria: 'what',
    timeoutMs: 90_000,
    correr: ({ expect }) => conTablero(async (p) => {
      expect('sin notas lo dice', await p.locator('iswc-sticky-board [part="empty"]').isVisible());
      await p.locator('iswc-sticky-board .add').click();
      expect('nace abierta', await foco(p) === 'new-1:textarea', await foco(p));
      await p.locator('iswc-sticky-board h3').click();
      await p.waitForFunction(() => !document.querySelector('iswc-sticky-board')!.shadowRoot!.querySelector('.cell'));
      expect('en blanco no deja rastro', (await avisos(p)).length === 0);
      await p.locator('iswc-sticky-board .add').click();
      await p.keyboard.type('nueva');
      await p.keyboard.press('Control+Enter');
      expect('avisa con su texto', await ultimo(p) === '{"tipo":"add","detail":{"id":"new-2","text":"nueva","color":"amarillo","pinned":false}}', await ultimo(p));
      await parchar(p, 'new-2', { error: 'Sin conexión' });
      await p.evaluate(() => { (document.querySelector('iswc-sticky-board') as Tablero).notes = [{ id: '9', text: 'otra' }]; });
      await celda(p, '9').waitFor();
      expect('un refresco no se la lleva', await orden(p) === 'new-2,9', await orden(p));
      await parchar(p, 'new-2', { id: '10', error: '' });
      await celda(p, '10').waitFor();
      expect('al guardarse toma su id', await orden(p) === '10,9', await orden(p));
    }, []),
  },
  {
    nombre: 'W-STK-05 el orden se cambia con teclado y arrastrando',
    categoria: 'what',
    timeoutMs: 90_000,
    correr: ({ expect }) => conTablero(async (p) => {
      await celda(p, 'a').locator('.handle').focus();
      await p.keyboard.press('ArrowRight');
      expect('la flecha la mueve', await orden(p) === 'f,b,a,c', await orden(p));
      expect('avisa con el orden entero', await ultimo(p) === '{"tipo":"order","detail":{"id":"a","ids":["f","b","a","c"]}}', await ultimo(p));
      expect('el foco sigue en el asa', await foco(p) === 'a:handle', await foco(p));
      expect('lo dice', (await p.locator('iswc-sticky-board .notice').innerText()) === 'Nota en el puesto 3 de 4');
      await p.keyboard.press('Home');
      expect('no pasa de las fijadas', await orden(p) === 'f,a,b,c', await orden(p));
      const caja = async (s: ReturnType<typeof celda>) => (await s.boundingBox())!;
      const asa = await caja(celda(p, 'c').locator('.handle'));
      const meta = await caja(celda(p, 'a'));
      const coger = async (): Promise<void> => {
        await p.mouse.move(asa.x + asa.width / 2, asa.y + asa.height / 2);
        await p.mouse.down();
        await p.mouse.move(meta.x + meta.width / 2, meta.y + meta.height / 2, { steps: 6 });
      };
      await coger();
      expect('marca dónde caería', await celda(p, 'a').getAttribute('data-target') !== null);
      await p.keyboard.press('Escape');
      await p.mouse.up();
      expect('Escape suelta sin mover', await orden(p) === 'f,a,b,c', await orden(p));
      await coger();
      await p.mouse.up();
      expect('arrastrar la mueve', await orden(p) === 'f,c,a,b', await orden(p));
    }),
  },
  {
    nombre: 'W-STK-06 borrar se deshace en su puesto',
    categoria: 'what',
    timeoutMs: 90_000,
    correr: ({ expect }) => conTablero(async (p) => {
      const borrar = async (id: string): Promise<void> => {
        await abrir(p, id);
        await celda(p, id).locator('[part="remove"]').click();
      };
      await borrar('b');
      expect('sale y avisa', await orden(p) === 'f,a,c' && await ultimo(p) === '{"tipo":"remove","detail":{"id":"b"}}', await ultimo(p));
      expect('el foco pasa a Deshacer', await foco(p) === ':button', await foco(p));
      await p.evaluate((n) => { (document.querySelector('iswc-sticky-board') as Tablero).notes = n; }, NOTAS);
      expect('un refresco no la revive', await orden(p) === 'f,a,c', await orden(p));
      await p.keyboard.press('Enter');
      expect('vuelve a su puesto', await orden(p) === 'f,a,b,c', await orden(p));
      expect('avisa que volvió', await ultimo(p) === '{"tipo":"restore","detail":{"id":"b"}}', await ultimo(p));
      expect('el foco vuelve a la nota', (await foco(p)).startsWith('b:'), await foco(p));
      await p.evaluate(() => { (document.querySelector('iswc-sticky-board') as Tablero).undoTime = 200; });
      await borrar('c');
      await p.waitForTimeout(500);
      expect('con el foco dentro, el tiempo se detiene', await p.locator('iswc-sticky-board .undo').isVisible());
      await p.mouse.move(1, 1);
      await celda(p, 'a').locator('.read').focus();
      await p.locator('iswc-sticky-board .undo').waitFor({ state: 'hidden', timeout: 3000 });
      expect('pasado el plazo sigue borrada', await orden(p) === 'f,a,b', await orden(p));
    }),
  },
  {
    nombre: 'W-STK-07 la letra contrasta en claro, oscuro y panda',
    categoria: 'what',
    timeoutMs: 120_000,
    correr: ({ expect }) => conTablero(async (p) => {
      for (const [tema, panda] of [['light', false], ['dark', false], ['light', true], ['dark', true]] as const) {
        await p.evaluate(({ tema, panda }) => {
          document.documentElement.dataset['theme'] = tema;
          document.documentElement.toggleAttribute('data-panda', panda);
        }, { tema, panda });
        await p.waitForTimeout(400);
        const notas = await p.evaluate(() => [...document.querySelector('iswc-sticky-board')!.shadowRoot!.querySelectorAll('iswc-sticky-note')].map((n) => {
          const s = n.shadowRoot!;
          const de = (q: string): string => getComputedStyle(s.querySelector(q)!).color;
          return { color: n.getAttribute('color') ?? 'amarillo', fondo: getComputedStyle(s.querySelector('.paper')!).backgroundColor, texto: de('.read'), meta: de('.meta') };
        }));
        expect(`${tema}${panda ? ' panda' : ''}: cuatro fondos distintos`, new Set(notas.map((n) => n.fondo)).size === 4);
        const fuera = await p.evaluate(() => {
          const s = document.querySelector('iswc-sticky-board')!.shadowRoot!;
          return { fondo: getComputedStyle(document.querySelector('#caja')!).backgroundColor, titulo: getComputedStyle(s.querySelector('h3')!).color, agregar: getComputedStyle(s.querySelector('.add')!).color };
        });
        for (const que of ['titulo', 'agregar'] as const) {
          const r = await contraste(p, fuera[que], fuera.fondo);
          expect(`${tema}${panda ? ' panda' : ''} ${que} >= 4,5:1`, r >= 4.5, r.toFixed(2));
        }
        for (const n of notas) {
          for (const que of ['texto', 'meta'] as const) {
            const r = await contraste(p, n[que], n.fondo);
            expect(`${tema}${panda ? ' panda' : ''} ${n.color} ${que} >= 4,5:1`, r >= 4.5, r.toFixed(2));
          }
        }
      }
    }),
  },
  {
    nombre: 'W-STK-08 a 375 px no se desborda y las acciones miden 44 px',
    categoria: 'what',
    timeoutMs: 90_000,
    correr: ({ expect }) => conTablero(async (p) => {
      await abrir(p, 'a');
      const m = await p.evaluate(() => {
        const caja = document.querySelector('#caja')!;
        const tablero = document.querySelector('iswc-sticky-board')!.shadowRoot!;
        const nota = tablero.querySelector('.cell[data-editing] iswc-sticky-note')!.shadowRoot!;
        const chicos = [...tablero.querySelectorAll<HTMLElement>('.add, .handle'), ...nota.querySelectorAll<HTMLElement>('.swatch, .tool:not([hidden])')]
          .map((b) => ({ b: b.className, r: b.getBoundingClientRect() })).filter(({ r }) => r.width > 0 && (r.width < 43.5 || r.height < 43.5)).map(({ b, r }) => `${b} ${r.width}x${r.height}`);
        return { sobra: caja.scrollWidth - caja.clientWidth, chicos };
      });
      expect('sin desborde', m.sobra <= 0, String(m.sobra));
      expect('todas miden 44 px', m.chicos.length === 0, m.chicos.join(' | '));
    }, NOTAS, 375),
  },
]);
