// @contexto INDICE.md · agents/skills/README.md
// media-assign.test.ts — e2e de `<iswc-media-assign>`: la imagen de cada producto (o de cada nodo de la jerarquía)
// con su GALERÍA y su VISTA PREVIA, y el guardado en la base de datos del navegador. La página de prueba es
// `view/media-assign/index.html`: siembra los productos, las secciones y las imágenes con el motor de DER.
//
//   W-MA-01  la página pinta la galería de imágenes y la vista previa del objetivo seleccionado.
//   W-MA-02  un producto sin imagen propia hereda la de su sección (y la vista previa lo dice).
//   W-MA-03  asignar una imagen la guarda en la base de datos del navegador y el evento avisa.
//   W-MA-04  en modo jerarquía los objetivos son las secciones y la imagen la heredan sus descendientes.
//   W-MA-05  las variantes sin imágenes y sin objetivos avisan.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/media-assign/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof lanzarNavegador>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Lo que muestra un asignador: sus objetivos, su galería y su vista previa. */
function estado(selector: string): Promise<{
  objetivos: { id: string; nombre: string; presionado: boolean }[];
  galeria: { id: string; titulo: string; presionada: boolean }[];
  previa: { alt: string; pie: string; visible: boolean };
}> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    const sombra = el?.shadowRoot;
    const objetivos = [...(sombra?.querySelectorAll('[part="lista-objetivos"] button.objetivo') ?? [])];
    const imagenes = [...(sombra?.querySelectorAll('[part="rejilla"] button.imagen') ?? [])];
    const previa = sombra?.querySelector('[part="previa-imagen"]') as HTMLImageElement | null;
    const pie = sombra?.querySelector('[part="pie"]');
    return {
      objetivos: objetivos.map((o) => ({
        id: (o as HTMLElement).dataset.objetivo ?? '',
        nombre: (o.querySelector('.objetivo-nombre')?.textContent ?? '').trim(),
        presionado: o.getAttribute('aria-pressed') === 'true',
      })),
      galeria: imagenes.map((i) => ({
        id: (i as HTMLElement).dataset.imagen ?? '',
        titulo: (i.querySelector('.imagen-titulo')?.textContent ?? '').trim(),
        presionada: i.getAttribute('aria-pressed') === 'true',
      })),
      previa: {
        alt: previa?.getAttribute('alt') ?? '',
        pie: (pie?.textContent ?? '').trim(),
        visible: !!previa && !previa.hasAttribute('hidden'),
      },
    };
  }, selector);
}

/** Elige un objetivo de la lista (como lo haría la persona: pulsar el producto o la sección). */
async function elegirObjetivo(selector: string, id: string): Promise<void> {
  await pagina!.click(`${selector} [part="lista-objetivos"] button.objetivo[data-objetivo="${id}"]`);
}

/** Elige una imagen de la galería (como lo haría la persona: pulsar la miniatura). */
async function elegirImagen(selector: string, id: string): Promise<void> {
  await pagina!.click(`${selector} [part="rejilla"] button.imagen[data-imagen="${id}"]`);
}

export default definirPruebas([
  {
    nombre: 'W-MA-01 la página pinta la galería de imágenes y la vista previa del objetivo seleccionado',
    categoria: 'what',
    async correr({ expect }) {
      const datos = await estado('#asignar');
      expect('la lista trae los productos', datos.objetivos.length === 3, `objetivos=${datos.objetivos.length}`);
      expect('el primer producto es el emplatado', datos.objetivos[0]?.nombre === 'Emplatado del día', `nombre="${datos.objetivos[0]?.nombre}"`);
      expect('el objetivo seleccionado está marcado', datos.objetivos[0]?.presionado === true, 'no está presionado');
      expect('la galería trae las tres imágenes', datos.galeria.length === 3, `imagenes=${datos.galeria.length}`);
      expect('la galería dice el título de cada imagen', datos.galeria[0]?.titulo === 'Emplatado', `titulo="${datos.galeria[0]?.titulo}"`);
      expect('la imagen asignada está marcada en la galería', datos.galeria[0]?.presionada === true, 'no está presionada');
      expect('la vista previa muestra la imagen del objetivo', datos.previa.alt === 'Emplatado', `alt="${datos.previa.alt}"`);
      expect('la vista previa dice que es suya', datos.previa.pie === 'Asignada a este objetivo', `pie="${datos.previa.pie}"`);
    },
  },
  {
    nombre: 'W-MA-02 un producto sin imagen propia hereda la de su sección',
    categoria: 'what',
    async correr({ expect }) {
      await elegirObjetivo('#asignar', 'p2');
      const datos = await estado('#asignar');
      expect('la vista previa muestra la imagen heredada', datos.previa.alt === 'Bebida', `alt="${datos.previa.alt}"`);
      expect('la vista previa dice de dónde viene', datos.previa.pie === 'Heredada de Entrantes', `pie="${datos.previa.pie}"`);
      expect('en la galería la imagen heredada aparece marcada', datos.galeria.find((g) => g.id === 'i2')?.presionada === true, 'no está presionada');
    },
  },
  {
    nombre: 'W-MA-03 asignar una imagen la guarda en la base de datos del navegador y el evento avisa',
    categoria: 'what',
    async correr({ expect }) {
      await elegirObjetivo('#asignar', 'p2');
      await elegirImagen('#asignar', 'i3');
      await pagina!.waitForFunction(() => document.querySelector('#log')?.textContent?.includes('p2') ?? false, null, { timeout: 10_000 });
      const datos = await estado('#asignar');
      expect('la vista previa muestra la imagen nueva', datos.previa.alt === 'Tarta', `alt="${datos.previa.alt}"`);
      expect('la vista previa dice que ahora es suya', datos.previa.pie === 'Asignada a este objetivo', `pie="${datos.previa.pie}"`);
      const registro = await pagina!.evaluate(() => document.querySelector('#log')?.textContent ?? '');
      expect('el evento avisa del objetivo y de la imagen', registro.includes('p2: i3 (propia)'), `registro="${registro}"`);
      const filas = await pagina!.evaluate(async () => await (globalThis as unknown as { leerAsignacionesMedia: () => Promise<unknown[]> }).leerAsignacionesMedia());
      const fila = (filas as { objetivo_id?: string; imagen_id?: string }[]).find((f) => f.objetivo_id === 'p2');
      expect('la asignación queda guardada en la base de datos del navegador', fila?.imagen_id === 'i3', `fila=${JSON.stringify(fila)}`);
    },
  },
  {
    nombre: 'W-MA-04 en modo jerarquía los objetivos son las secciones y la imagen la heredan sus descendientes',
    categoria: 'what',
    async correr({ expect }) {
      const datos = await estado('#jerarquia');
      expect('la lista trae las secciones', datos.objetivos.length === 3, `objetivos=${datos.objetivos.length}`);
      expect('la sección con nivel va sangrada', datos.objetivos[1]?.nombre.startsWith('— '), `nombre="${datos.objetivos[1]?.nombre}"`);
      expect('la sección con su imagen muestra esa imagen', datos.previa.alt === 'Bebida', `alt="${datos.previa.alt}"`);
      await elegirObjetivo('#jerarquia', 'c2');
      const hijo = await estado('#jerarquia');
      expect('la sección hija hereda la imagen de su madre', hijo.previa.alt === 'Bebida', `alt="${hijo.previa.alt}"`);
      expect('la vista previa dice de quién la hereda', hijo.previa.pie === 'Heredada de Entrantes', `pie="${hijo.previa.pie}"`);
    },
  },
  {
    nombre: 'W-MA-05 las variantes sin imágenes y sin objetivos avisan',
    categoria: 'what',
    async correr({ expect }) {
      const sinImagenes = await pagina!.evaluate(() => {
        const el = document.querySelector('#sin-imagenes') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
        return el?.shadowRoot?.querySelector('[part="vacio-galeria"]')?.textContent?.trim() ?? '';
      });
      expect('sin imágenes avisa', sinImagenes === 'Sin imágenes', `texto="${sinImagenes}"`);
      const sinObjetivos = await pagina!.evaluate(() => {
        const el = document.querySelector('#sin-objetivos') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
        return el?.shadowRoot?.querySelector('[part="vacio-objetivos"]')?.textContent?.trim() ?? '';
      });
      expect('sin objetivos avisa', sinObjetivos === 'Sin objetivos', `texto="${sinObjetivos}"`);
    },
  },
], {
  antes: async () => {
    navegador = await lanzarNavegador();
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-media-assign-ready'), null, { timeout: 20_000 });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
