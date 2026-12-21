// @contexto INDICE.md · agents/skills/README.md
// media-carga.test.ts — e2e de la CARGA de imágenes: una foto que todavía no llegó no deja un hueco de 0 px,
// y una lámina del carrusel no entra vacía. Las fotos las sirve la propia prueba (con `page.route`) y las
// retiene a voluntad, así el estado «cargando» se ve de verdad, sin depender de la red.
//
//   W-MC-E1  una figura con `ratio` ocupa su alto mientras la foto carga (y lo conserva al llegar).
//   W-MC-E2  una figura sin `ratio` también reserva alto mientras carga; al llegar toma la proporción real.
//   W-MC-E3  el carrusel pide la foto de la lámina siguiente ANTES de mostrarla (con `loading="lazy"`).
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('__prueba-media-carga.html', BASE).href;
const ESPERA = 25_000;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Fotos pedidas (por nombre) y las que la prueba retiene sin responder. */
const pedidas: string[] = [];
const retenidas = new Map<string, () => void>();

/** Una foto 800×400 (proporción 2:1, distinta del 16/9 de reserva). */
const FOTO = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400"><rect width="800" height="400" fill="#888"/></svg>';

function paginaDePrueba(): string {
  const demo = Deno.readTextFileSync('view/demo/index.html');
  const importmap = demo.match(/<script type="importmap">[\s\S]*?<\/script>/)?.[0] ?? '';
  const mod = (rel: string) => new URL(`dist/cdn/js/components/${rel}.min.mjs`, BASE).href;
  const laminas = [0, 1, 2, 3, 4]
    .map((i) => `<iswc-carousel-item><iswc-figure loading="lazy" ratio="16/9" src="/foto/lamina-${i}.svg" alt="lámina ${i}"></iswc-figure></iswc-carousel-item>`)
    .join('');
  return `<!doctype html><html data-theme="dark"><head>${importmap}
<script type="module">
  await import('${mod('iswu/navigation/carousel')}');
  await import('${mod('iswm/media/figure')}');
  document.documentElement.setAttribute('data-listo', '');
</script></head><body style="margin:0">
  <div id="zona" style="width:640px"></div>
  <iswc-carousel id="car" style="width:3000px">${laminas}</iswc-carousel>
</body></html>`;
}

/** Alto y ancho de la imagen visible de una figura. */
function caja(id: string): Promise<{ alto: number; ancho: number; cargando: boolean }> {
  return pagina!.evaluate((id) => {
    const fig = document.getElementById(id)!;
    const ti = fig.shadowRoot!.querySelector('iswc-theme-img')!;
    const r = ti.shadowRoot!.querySelector('img')!.getBoundingClientRect();
    return { alto: Math.round(r.height), ancho: Math.round(r.width), cargando: ti.hasAttribute('data-loading') };
  }, id);
}

/** Pone una figura nueva en la zona de pruebas. */
async function figura(id: string, foto: string, ratio: string | null): Promise<void> {
  await pagina!.evaluate(({ id, foto, ratio }) => {
    const f = document.createElement('iswc-figure');
    f.id = id;
    f.setAttribute('variant', 'plain');
    if (ratio) f.setAttribute('ratio', ratio);
    f.setAttribute('src', `/foto/${foto}.svg`);
    document.getElementById('zona')!.append(f);
  }, { id, foto, ratio });
}

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default definirPruebas([
  {
    nombre: 'W-MC-E1 una figura con ratio ocupa su alto mientras la foto carga',
    categoria: 'what',
    async correr({ expect }) {
      retenidas.set('con-ratio', () => {});
      await figura('f1', 'con-ratio', '16/9');
      await esperar(300);
      const mientras = await caja('f1');
      expect('la foto sigue cargando', mientras.cargando, 'ya no está cargando');
      expect('mientras carga mide 16/9 del ancho', Math.abs(mientras.alto - mientras.ancho * 9 / 16) <= 2, `alto=${mientras.alto} ancho=${mientras.ancho}`);
      retenidas.get('con-ratio')!();
      await pagina!.waitForFunction(() => !document.getElementById('f1')!.shadowRoot!.querySelector('iswc-theme-img')!.hasAttribute('data-loading'), null, { timeout: ESPERA });
      const despues = await caja('f1');
      expect('al llegar conserva el alto pedido', Math.abs(despues.alto - mientras.alto) <= 2, `antes=${mientras.alto} despues=${despues.alto}`);
    },
  },
  {
    nombre: 'W-MC-E2 una figura sin ratio reserva alto mientras carga y luego toma la proporción real',
    categoria: 'what',
    async correr({ expect }) {
      retenidas.set('sin-ratio', () => {});
      await figura('f2', 'sin-ratio', null);
      await esperar(300);
      const mientras = await caja('f2');
      expect('la foto sigue cargando', mientras.cargando, 'ya no está cargando');
      expect('mientras carga no mide 0', mientras.alto > 100, `alto=${mientras.alto}`);
      retenidas.get('sin-ratio')!();
      await pagina!.waitForFunction(() => !document.getElementById('f2')!.shadowRoot!.querySelector('iswc-theme-img')!.hasAttribute('data-loading'), null, { timeout: ESPERA });
      const despues = await caja('f2');
      expect('al llegar toma la proporción de la foto (2:1)', Math.abs(despues.alto - despues.ancho / 2) <= 2, `alto=${despues.alto} ancho=${despues.ancho}`);
    },
  },
  {
    nombre: 'W-MC-E3 el carrusel pide la foto de la lámina siguiente antes de mostrarla',
    categoria: 'what',
    async correr({ expect }) {
      const pedida = (i: number) => pedidas.includes(`lamina-${i}`);
      expect('al arrancar ya pidió la lámina 1 (la siguiente)', pedida(1), `pedidas=${pedidas.join(',')}`);
      expect('al arrancar no pidió la lámina 3 (lejana)', !pedida(3), `pedidas=${pedidas.join(',')}`);
      await pagina!.evaluate(() => { (document.getElementById('car') as HTMLElement & { active: number }).active = 2; });
      await esperar(500);
      expect('en la lámina 2 ya pidió la 3 (la siguiente)', pedida(3), `pedidas=${pedidas.join(',')}`);
      expect('en la lámina 2 aún no pidió la 4', !pedida(4), `pedidas=${pedidas.join(',')}`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext({ viewport: { width: 800, height: 1000 } });
    pagina = await contexto.newPage();
    const html = paginaDePrueba();
    await pagina.route(PAGINA, (r) => r.fulfill({ contentType: 'text/html', body: html }));
    await pagina.route('**/foto/*.svg', (r) => {
      const nombre = new URL(r.request().url()).pathname.split('/').pop()!.replace('.svg', '');
      pedidas.push(nombre);
      const responder = () => r.fulfill({ contentType: 'image/svg+xml', body: FOTO }).catch(() => {});
      if (retenidas.has(nombre)) retenidas.set(nombre, responder);
      else responder();
    });
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-listo'), null, { timeout: ESPERA });
    await esperar(800);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
