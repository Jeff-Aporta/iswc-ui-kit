// @contexto INDICE.md · agents/skills/README.md
// movimiento-reducido.test.ts — e2e: con `prefers-reduced-motion: reduce` ningún efecto decorativo anima y lo
// esencial sigue a la vista (is-webcomponents/agents/specs/diseno.md §4). Se mide en el navegador, con la
// preferencia emulada, lo que de verdad se mueve (`getAnimations()` del documento y de cada shadow root).
//
//   W-MR-E1  con reduce, el esqueleto de una imagen que carga queda quieto (y sin reduce, late: la prueba mide algo).
//   W-MR-E2  con reduce, el giro de «cargando» del botón sigue (es estado) pero lento: un ciclo de 2 s o más.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('__prueba-movimiento.html', BASE).href;
const ESPERA = 25_000;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;
type Medida = { esqueleto: number; giro: number[] };

let navegador: Navegador | null = null;
const medidas: Record<'reduce' | 'no-preference', Medida | null> = { reduce: null, 'no-preference': null };

function paginaDePrueba(): string {
  const demo = Deno.readTextFileSync('view/demo/index.html');
  const importmap = demo.match(/<script type="importmap">[\s\S]*?<\/script>/)?.[0] ?? '';
  const mod = (rel: string) => new URL(`dist/cdn/js/components/${rel}.min.mjs`, BASE).href;
  return `<!doctype html><html data-theme="dark"><head>${importmap}
<script type="module">
  await import('${mod('iswu/actions/button')}');
  await import('${mod('iswm/media/figure')}');
  document.documentElement.setAttribute('data-listo', '');
</script></head><body>
  <iswc-button id="b" loading>Guardando</iswc-button>
  <iswc-figure id="f" ratio="16/9" src="/foto/retenida.svg" alt="foto"></iswc-figure>
</body></html>`;
}

/** Abre la página con la preferencia dada y mide lo que se mueve. */
async function medir(pref: 'reduce' | 'no-preference'): Promise<Medida> {
  const contexto = await navegador!.newContext({ reducedMotion: pref });
  const pagina: Pagina = await contexto.newPage();
  const html = paginaDePrueba();
  await pagina.route(PAGINA, (r) => r.fulfill({ contentType: 'text/html', body: html }));
  await pagina.route('**/foto/*.svg', () => { /* retenida: la imagen sigue cargando */ });
  await pagina.goto(PAGINA, { waitUntil: 'domcontentloaded' });
  await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-listo'), null, { timeout: ESPERA });
  await pagina.waitForTimeout(600);
  const m = await pagina.evaluate(() => {
    // Cada shadow root tiene sus propias animaciones: se recorren todos.
    const raices: (Document | ShadowRoot)[] = [document];
    const bajar = (n: ParentNode) => n.querySelectorAll('*').forEach((e) => { if (e.shadowRoot) { raices.push(e.shadowRoot); bajar(e.shadowRoot); } });
    bajar(document);
    const anims = raices.flatMap((r) => r.getAnimations()).filter((a) => a.playState === 'running');
    const nombre = (a: Animation) => (a as CSSAnimation).animationName ?? '';
    const dur = (a: Animation) => Number(a.effect?.getTiming().duration ?? 0);
    return {
      esqueleto: anims.filter((a) => /shimmer/.test(nombre(a))).length,
      giro: anims.filter((a) => /spin/.test(nombre(a))).map(dur),
    };
  });
  await contexto.close();
  return m;
}

export default definirPruebas([
  {
    nombre: 'W-MR-E1 con reduce el esqueleto de una imagen que carga queda quieto',
    categoria: 'what',
    correr({ expect }) {
      const r = medidas.reduce!, n = medidas['no-preference']!;
      expect('sin reduce el esqueleto late (la prueba mide algo)', n.esqueleto > 0, `animaciones=${n.esqueleto}`);
      expect('con reduce el esqueleto no anima', r.esqueleto === 0, `animaciones=${r.esqueleto}`);
    },
  },
  {
    nombre: 'W-MR-E2 con reduce el giro de cargando sigue pero lento (2 s o mas por ciclo)',
    categoria: 'what',
    correr({ expect }) {
      const r = medidas.reduce!, n = medidas['no-preference']!;
      expect('el botón muestra que está cargando', r.giro.length > 0 && n.giro.length > 0, `reduce=${r.giro} normal=${n.giro}`);
      expect('con reduce cada ciclo dura 2 s o más', r.giro.every((d) => d >= 2000), `duraciones=${r.giro}`);
      expect('sin reduce gira más rápido', n.giro.every((d) => d < 2000), `duraciones=${n.giro}`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    medidas['no-preference'] = await medir('no-preference');
    medidas.reduce = await medir('reduce');
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
  },
});
