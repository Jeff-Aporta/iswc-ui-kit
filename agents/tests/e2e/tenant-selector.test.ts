// @contexto INDICE.md · agents/skills/README.md
// tenant-selector.test.ts — e2e de `<iswc-tenant-selector>`: el selector del cliente activo muestra su JERARQUÍA
// (cadena › zona › local) y dice QUÉ DATOS CAMBIAN con él. La página de prueba es `view/tenant-selector/index.html`:
// siembra las cadenas, las zonas y los locales con el motor de DER (la base de datos del navegador).
//
//   W-TS-01  la página pinta el selector con el camino del cliente activo y con su alcance de datos.
//   W-TS-02  cada opción del desplegable dice qué datos cambian y va sangrada según su nivel.
//   W-TS-03  cambiar de cliente actualiza la jerarquía y el alcance, y el evento avisa del camino y del alcance.
//
// En una red restringida: `E2E_CHROMIUM_ARGS='--ignore-certificate-errors'` (flags extra del navegador de la prueba).
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/tenant-selector/index.html', BASE).href;
const ARGS_EXTRA = (Deno.env.get('E2E_CHROMIUM_ARGS') ?? '').split(' ').filter(Boolean);

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Lo que muestra el selector: el camino del cliente activo, su alcance y las opciones del desplegable. */
function estado(): Promise<{ jerarquia: string[]; alcance: string; tituloAlcance: string; opciones: { etiqueta: string; descripcion: string }[] }> {
  return pagina!.evaluate(() => {
    const el = document.querySelector('#selector') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    const sombra = el?.shadowRoot;
    const migas = Array.from(sombra?.querySelectorAll('iswc-breadcrumb-item') ?? []);
    const select = sombra?.querySelector('iswc-select');
    const opciones = Array.from(select?.children ?? []).filter((n) => n.tagName === 'ISWC-OPTION');
    const linea = sombra?.querySelector('.alcance');
    return {
      jerarquia: migas.map((m) => m.textContent?.trim() ?? ''),
      alcance: linea?.querySelector('.alcance-texto')?.textContent?.trim() ?? '',
      tituloAlcance: linea?.querySelector('.alcance-titulo')?.textContent?.trim() ?? '',
      opciones: opciones.map((o) => {
        const descripcion = o.querySelector(':scope > [slot="description"]')?.textContent?.trim() ?? '';
        const etiqueta = [...o.childNodes].filter((n) => !(n instanceof HTMLElement && n.hasAttribute('slot'))).map((n) => n.textContent ?? '').join('');
        return { etiqueta: etiqueta.trim(), descripcion };
      }),
    };
  });
}

/** Elige una opción del desplegable (como lo haría la persona: abrir el select y pulsar la opción). */
async function elegir(nombre: string): Promise<void> {
  await pagina!.click('#selector iswc-select .trigger');
  await pagina!.click(`#selector iswc-select [part="listbox"] [role="option"]:has-text("${nombre}")`);
}

export default definirPruebas([
  {
    nombre: 'W-TS-01 la página pinta el selector con el camino del cliente activo y con su alcance de datos',
    categoria: 'what',
    async correr({ expect }) {
      const datos = await estado();
      expect('el selector muestra el camino de la cadena a la zona y al local', datos.jerarquia.join(' › ') === 'Cadena Norte › Zona Centro › Local Centro', `jerarquia="${datos.jerarquia.join(' › ')}"`);
      expect('el alcance dice qué datos cambian', datos.alcance.includes('Solo este local'), `alcance="${datos.alcance}"`);
      expect('el alcance dice también el detalle', datos.alcance.includes('ventas, mesas y caja'), `alcance="${datos.alcance}"`);
      expect('el alcance tiene su título', datos.tituloAlcance === 'Alcance de datos', `titulo="${datos.tituloAlcance}"`);
    },
  },
  {
    nombre: 'W-TS-02 cada opción del desplegable dice qué datos cambian y va sangrada según su nivel',
    categoria: 'what',
    async correr({ expect }) {
      const datos = await estado();
      expect('el desplegable trae todas las opciones', datos.opciones.length === 6, `opciones=${datos.opciones.length}`);
      const cadena = datos.opciones.find((o) => o.etiqueta.includes('Cadena Norte'));
      expect('la opción de la cadena no va sangrada', cadena?.etiqueta.startsWith('Cadena'), `etiqueta="${cadena?.etiqueta}"`);
      const zona = datos.opciones.find((o) => o.etiqueta.includes('Zona Centro'));
      expect('la opción de la zona va sangrada', zona?.etiqueta.startsWith('— '), `etiqueta="${zona?.etiqueta}"`);
      const local = datos.opciones.find((o) => o.etiqueta.includes('Local Centro'));
      expect('la opción del local va más sangrada', (local?.etiqueta.match(/—/g) ?? []).length === 2, `etiqueta="${local?.etiqueta}"`);
      expect('cada opción dice qué datos cambian', zona?.descripcion.includes('Los locales de la zona') ?? false, `descripcion="${zona?.descripcion}"`);
      expect('la descripción dice también el detalle', zona?.descripcion.includes('4 locales') ?? false, `descripcion="${zona?.descripcion}"`);
    },
  },
  {
    nombre: 'W-TS-03 cambiar de cliente actualiza la jerarquía y el alcance y el evento avisa',
    categoria: 'what',
    async correr({ expect }) {
      await elegir('Local Sur');
      await pagina!.waitForFunction(() => document.querySelector('#log')?.textContent?.includes('l3') ?? false, null, { timeout: 10_000 });
      const datos = await estado();
      expect('el nuevo cliente muestra su propio camino', datos.jerarquia.join(' › ') === 'Cadena Sur › Local Sur', `jerarquia="${datos.jerarquia.join(' › ')}"`);
      expect('el nuevo cliente muestra su alcance', datos.alcance.includes('Solo este local'), `alcance="${datos.alcance}"`);
      const registro = await pagina!.evaluate(() => document.querySelector('#log')?.textContent ?? '');
      expect('el evento avisa del camino', registro.includes('Cadena Sur › Local Sur'), `registro="${registro}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true, args: ARGS_EXTRA });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-tenant-selector-ready'), null, { timeout: 20_000 });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
