// @contexto INDICE.md · src/js/components/iswu/feedback/balance-bars.md
// balance-price.test.ts — e2e del precio con equivalente, los saldos y la duración permitida de una franja.
//
//   W-BPE-01  los saldos: cada barra sale de su lado, con la misma escala, y el lector oye el sentido.
//   W-BPE-02  el precio: escribe importe, moneda y equivalente; sin importe no dice nada.
//   W-BPE-03  la franja: con teclado y escribiendo, la duración no sale de su límite; un valor de fuera queda inválido.
//   W-BPE-04 y 05  a 320 px, en claro (04) y en oscuro (05): nada se sale y la letra contrasta (>= 4,5:1).
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { contraste } from './color.ts';
import { lanzarNavegador } from './navegador.ts';

const PAGINA = new URL('view/split-bill/index.html', Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/').href;
type Navegador = Awaited<ReturnType<typeof lanzarNavegador>>;
type Pagina = Awaited<ReturnType<Awaited<ReturnType<Navegador['newContext']>>['newPage']>>;

const PIEZAS = `
  <iswc-balance-bars negative-label="Recibió de más" positive-label="Le deben" current="a"
    items='[{"key":"a","label":"Norte","value":100},{"key":"b","label":"Cafetal","value":0},{"key":"c","label":"Costa","value":-50}]'></iswc-balance-bars>
  <iswc-price amount="30" currency="USD" suffix="al mes" alt-amount="119700" alt-currency="COP" alt-suffix="hoy"></iswc-price>
  <iswc-time-range-dial style="--iswc-dial-size:16em" start="08:00" end="18:00" step="60" min-minutes="480" max-minutes="840"></iswc-time-range-dial>`;

async function conPiezas(ancho: number, tema: string, correr: (p: Pagina) => Promise<void>): Promise<void> {
  const navegador = await lanzarNavegador();
  try {
    const p = await (await navegador.newContext({ viewport: { width: ancho, height: 760 }, locale: 'es-CO' })).newPage();
    await p.goto(PAGINA, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => 'iswcLoader' in globalThis, null, { timeout: 60_000 });
    await p.evaluate(async ({ html, tema }) => {
      document.documentElement.dataset.theme = tema;
      document.documentElement.lang = 'es-CO';
      const L = (globalThis as unknown as { iswcLoader: { load(t: string): Promise<unknown> } }).iswcLoader;
      for (const t of ['iswc-balance-bars', 'iswc-price', 'iswc-time-range-dial']) await L.load(t);
      document.body.innerHTML = `<main style="padding:16px;display:grid;gap:24px;background:var(--iswc-bg)">${html}</main>`;
      await new Promise((r) => setTimeout(r, 600));
    }, { html: PIEZAS, tema });
    await correr(p);
  } finally {
    await navegador.close();
  }
}

export default definirPruebas([
  {
    nombre: 'W-BPE-01 cada barra sale de su lado, con la misma escala, y se entiende sin verla',
    categoria: 'what',
    async correr({ expect }) {
      await conPiezas(900, 'light', async (p) => {
        const f = await p.evaluate(() => [...document.querySelector('iswc-balance-bars')!.shadowRoot!.querySelectorAll<HTMLElement>('.row')].map((r) => {
          const t = r.querySelector('.track')!.getBoundingClientRect(), b = r.querySelector('.bar')!.getBoundingClientRect();
          return { texto: r.querySelector('.value')!.textContent, ancho: b.width, izq: b.left - t.left, der: t.right - b.right, medio: t.width / 2, actual: r.getAttribute('aria-current') };
        }));
        expect('la positiva va a la derecha', f[0]!.izq >= f[0]!.medio - 1, JSON.stringify(f[0]));
        expect('la negativa va a la izquierda', f[2]!.der >= f[2]!.medio - 1, JSON.stringify(f[2]));
        expect('la de 50 mide la mitad que la de 100', Math.abs(f[2]!.ancho / f[0]!.ancho - .5) < .03, `${f[2]!.ancho} / ${f[0]!.ancho}`);
        expect('el cero no tiene barra', f[1]!.ancho === 0);
        expect('el sentido va en el texto', f[0]!.texto === '+100, Le deben' && f[2]!.texto === '\u221250, Recibió de más', `${f[0]!.texto} | ${f[2]!.texto}`);
        expect('solo una fila es la actual', f.map((x) => x.actual ?? '').join() === 'true,,');
      });
    },
  },
  {
    nombre: 'W-BPE-02 el precio escribe importe, moneda y equivalente, y sin importe calla',
    categoria: 'what',
    async correr({ expect }) {
      await conPiezas(900, 'light', async (p) => {
        const leer = (): Promise<string> => p.evaluate(async () => { await new Promise((r) => setTimeout(r, 120)); const b = document.querySelector('iswc-price')!.shadowRoot!.querySelector('.base') as HTMLElement; return !b.checkVisibility() ? '' : b.innerText.replace(/\s+/g, ' ').trim(); });
        const poner = (n: string, v: string): Promise<void> => p.evaluate(([n, v]) => document.querySelector('iswc-price')!.setAttribute(n!, v!), [n, v]);
        expect('completo', await leer() === '30 USD al mes ≈ 119.700 COP hoy', await leer());
        await poner('zero-label', 'Gratis');
        await poner('amount', '0');
        expect('en cero dice Gratis', await leer() === 'Gratis al mes', await leer());
        await poner('amount', '');
        expect('sin importe no dice nada', await leer() === '', await leer());
      });
    },
  },
  {
    nombre: 'W-BPE-03 la duración de la franja no sale de su límite',
    categoria: 'what',
    async correr({ expect }) {
      await conPiezas(900, 'light', async (p) => {
        const valor = (): Promise<string> => p.evaluate(() => (document.querySelector('iswc-time-range-dial') as unknown as { value: string }).value);
        const fin = p.locator('iswc-time-range-dial .handle-end');
        await fin.focus();
        for (let i = 0; i < 7; i++) await p.keyboard.press('ArrowRight');
        expect('hacia arriba se frena en 14 h', await valor() === '08:00-22:00', await valor());
        for (let i = 0; i < 12; i++) await p.keyboard.press('ArrowLeft');
        expect('hacia abajo se frena en 8 h', await valor() === '08:00-16:00', await valor());
        const campo = p.locator('iswc-time-range-dial .c-in-end');
        await campo.fill('09:00');
        await campo.press('Enter');
        expect('escribirlo tampoco lo salta', await valor() === '08:00-16:00', await valor());
        const validez = await p.evaluate(() => { const d = document.querySelector('iswc-time-range-dial') as HTMLElement & { checkValidity(): boolean }; d.setAttribute('end', '10:00'); const corto = d.checkValidity(); d.setAttribute('end', '18:00'); return [corto, d.checkValidity()]; });
        expect('un valor de fuera queda inválido y uno bueno no', validez.join() === 'false,true', validez.join());
      });
    },
  },
  // Una prueba por tema: cada una abre su navegador y los dos no caben en el plazo de una sola.
  ...[['W-BPE-04', 'light', 'claro'], ['W-BPE-05', 'dark', 'oscuro']].map(([id, tema, nombreTema]) => ({
    nombre: `${id} a 320 px, en ${nombreTema}, nada se sale y la letra contrasta`,
    categoria: 'what' as const,
    async correr({ expect }: { expect: (que: string, ok: boolean, detalle?: string) => void }) {
        await conPiezas(320, tema!, async (p) => {
          const r = await p.evaluate(() => {
            const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
            const rgb = (v: string): string => { c.clearRect(0, 0, 1, 1); c.fillStyle = v; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return `rgb(${d[0]}, ${d[1]}, ${d[2]})`; };
            const fondo = rgb(getComputedStyle(document.querySelector('main')!).backgroundColor);
            const de = (t: string, s: string): { s: string; color: string; fondo: string } => { const e = document.querySelector(t)!.shadowRoot!.querySelector(s)!; const fila = e.closest('.row[aria-current]'); return { s, color: rgb(getComputedStyle(e).color), fondo: fila ? rgb(getComputedStyle(fila).backgroundColor) : fondo }; };
            return { sobra: document.documentElement.scrollWidth - innerWidth, textos: [de('iswc-balance-bars', '.name'), de('iswc-balance-bars', '.value'), de('iswc-balance-bars', '.head'), de('iswc-price', '.amount'), de('iswc-price', '.alt')] };
          });
          expect(`${tema}: nada se sale`, r.sobra <= 0, String(r.sobra));
          for (const t of r.textos) {
            const c = await contraste(p, t.color, t.fondo);
            expect(`${tema}: ${t.s} contrasta`, c >= 4.5, `${c.toFixed(2)} ${t.color} sobre ${t.fondo}`);
          }
          const dir = Deno.env.get('BPE_CAPTURAS');
          if (dir) await p.screenshot({ path: `${dir}/bpe-${tema}.png` });
        });
    },
  })),
]);
