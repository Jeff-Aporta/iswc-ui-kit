// @contexto INDICE.md · agents/skills/README.md
// branch-selector.test.ts — e2e de `<iswc-branch-selector>`: la jerarquía de la cadena (cadena, zona y local),
// la búsqueda, el aviso del alcance de los datos y la elección guardada en la base de datos del navegador.
// La página de prueba es `view/branch-selector/index.html`: siembra los locales con el motor de DER.
//
//   W-BS-01  el selector pinta la jerarquía (la cadena, sus zonas y sus locales) y el camino del nodo activo.
//   W-BS-02  al elegir un local se avisa (con su camino y su alcance) y el aviso del alcance lo dice.
//   W-BS-03  la búsqueda deja solo los locales que coinciden (con sus antecesores).
//   W-BS-04  la elección se guarda en la base de datos del navegador.
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/branch-selector/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Las opciones de la lista (el nombre, el código y el tipo de cada nodo). */
async function opciones(id = 'selector'): Promise<{ nombre: string; codigo: string; tipo: string }[]> {
  return pagina!.evaluate((piezaId) => {
    const pieza = document.querySelector(`#${piezaId}`) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const raiz = pieza?.shadowRoot;
    if (!raiz) return [];
    return [...raiz.querySelectorAll('.opcion')].map((opcion) => ({
      nombre: (opcion.querySelector('.opcion-nombre')?.textContent ?? '').trim(),
      codigo: (opcion.querySelector('.opcion-codigo')?.textContent ?? '').trim(),
      tipo: opcion.getAttribute('data-tipo') ?? '',
    }));
  }, id);
}

/** El camino de la cabecera y el texto del aviso del alcance. */
async function cabecera(id = 'selector'): Promise<{ ruta: string; alcance: string }> {
  return pagina!.evaluate((piezaId) => {
    const pieza = document.querySelector(`#${piezaId}`) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const raiz = pieza?.shadowRoot;
    if (!raiz) return { ruta: '', alcance: '' };
    return {
      ruta: (raiz.querySelector('.ruta')?.textContent ?? '').trim(),
      alcance: (raiz.querySelector('.alcance-texto')?.textContent ?? '').trim(),
    };
  }, id);
}

/** Elige un nodo de la lista (por su nombre). */
async function elegir(nombre: string, id = 'selector'): Promise<void> {
  await pagina!.evaluate(([nombreBuscado, piezaId]) => {
    const pieza = document.querySelector(`#${piezaId}`) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const raiz = pieza?.shadowRoot;
    const radio = [...(raiz?.querySelectorAll('.opcion-input') ?? [])].find((input) => {
      const etiqueta = input.closest('.opcion');
      return (etiqueta?.querySelector('.opcion-nombre')?.textContent ?? '').trim() === nombreBuscado;
    });
    (radio as HTMLInputElement | undefined)?.click();
  }, [nombre, id] as const);
}

/** Escribe en la búsqueda. */
async function buscar(texto: string, id = 'selector'): Promise<void> {
  await pagina!.evaluate(([textoBuscado, piezaId]) => {
    const pieza = document.querySelector(`#${piezaId}`) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const control = pieza?.shadowRoot?.querySelector('.filtro-control') as HTMLInputElement | null;
    if (!control) return;
    control.value = textoBuscado;
    control.dispatchEvent(new Event('input', { bubbles: true }));
  }, [texto, id] as const);
}

/** Los eventos que ha soltado la página. */
async function eventos(): Promise<{ tipo: string; id?: string; local?: string; jerarquia?: string[]; alcance?: string }[]> {
  return pagina!.evaluate(() => (globalThis as { eventosLocales?: { tipo: string; id?: string; local?: string; jerarquia?: string[]; alcance?: string }[] }).eventosLocales ?? []);
}

/** La fila de la seleccion en la base de datos del navegador. */
async function seleccionEnBase(): Promise<{ local_id?: string } | null> {
  return pagina!.evaluate(async () => {
    const leer = (globalThis as { leerSeleccionDemo?: () => Promise<{ local_id?: string }[]> }).leerSeleccionDemo;
    if (!leer) return null;
    const filas = await leer();
    return filas[0] ?? null;
  });
}

/** Espera a que el selector haya pintado sus opciones. */
async function esperarOpciones(cantidad: number, ms = 20_000): Promise<number> {
  const fin = Date.now() + ms;
  let total = 0;
  while (Date.now() < fin) {
    total = (await opciones()).length;
    if (total >= cantidad) return total;
    await new Promise((r) => setTimeout(r, 150));
  }
  return total;
}

export default definirPruebas([
  {
    nombre: 'W-BS-01 el selector pinta la jerarquia (cadena, zona y local) y el camino del nodo activo',
    categoria: 'what',
    async correr({ expect }) {
      const total = await esperarOpciones(6);
      expect('el selector pinta los seis nodos', total === 6, `opciones=${total}`);
      const lista = await opciones();
      const cadena = lista.find((opcion) => opcion.nombre === 'Cadena Norte');
      const zona = lista.find((opcion) => opcion.nombre === 'Zona Centro');
      const local = lista.find((opcion) => opcion.nombre === 'Local Centro');
      expect('la cadena esta pintada', !!cadena, `lista=${JSON.stringify(lista)}`);
      expect('la cadena es de tipo cadena', cadena?.tipo === 'cadena', `tipo="${cadena?.tipo ?? ''}"`);
      expect('la zona esta pintada', !!zona, `lista=${JSON.stringify(lista)}`);
      expect('la zona es de tipo zona', zona?.tipo === 'zona', `tipo="${zona?.tipo ?? ''}"`);
      expect('el local esta pintado', !!local, `lista=${JSON.stringify(lista)}`);
      expect('el local es de tipo local', local?.tipo === 'local', `tipo="${local?.tipo ?? ''}"`);
      expect('el local lleva su codigo', local?.codigo === 'SUC-03', `codigo="${local?.codigo ?? ''}"`);
      const cab = await cabecera();
      expect('el camino dice la cadena y el local', cab.ruta.includes('Cadena Norte') && cab.ruta.includes('Local Centro'), `ruta="${cab.ruta}"`);
    },
  },
  {
    nombre: 'W-BS-02 al elegir un local se avisa con su camino y su alcance',
    categoria: 'what',
    async correr({ expect }) {
      await esperarOpciones(6);
      await elegir('Local Estación');
      await pagina!.waitForTimeout(400);
      const eventosLocales = await eventos();
      const cambio = eventosLocales.find((evento) => evento.tipo === 'change' && evento.local === 'l-3');
      expect('el cambio se avisa', !!cambio, `eventos=${JSON.stringify(eventosLocales)}`);
      expect('el aviso lleva el camino', (cambio?.jerarquia ?? []).join(' > ') === 'Cadena Norte > Zona Norte > Local Estación', `jerarquia=${(cambio?.jerarquia ?? []).join(' > ')}`);
      expect('el aviso lleva el alcance', (cambio?.alcance ?? '').includes('solo este local'), `alcance="${cambio?.alcance ?? ''}"`);
      const cab = await cabecera();
      expect('el aviso del alcance lo dice', cab.alcance.includes('solo este local'), `alcance="${cab.alcance}"`);
      expect('el aviso del alcance dice el detalle', cab.alcance.includes('ventas y delivery'), `alcance="${cab.alcance}"`);
      const cabZona = await cabecera();
      expect('el camino se actualiza', cabZona.ruta.includes('Zona Norte'), `ruta="${cabZona.ruta}"`);
    },
  },
  {
    nombre: 'W-BS-03 la busqueda deja solo los locales que coinciden (con sus antecesores)',
    categoria: 'what',
    async correr({ expect }) {
      await esperarOpciones(6);
      await buscar('plaza');
      await pagina!.waitForTimeout(400);
      const lista = await opciones();
      const nombres = lista.map((opcion) => opcion.nombre);
      expect('la busqueda deja el local que coincide', nombres.includes('Local Plaza'), `nombres=${nombres.join(',')}`);
      expect('la busqueda deja la zona del local', nombres.includes('Zona Centro'), `nombres=${nombres.join(',')}`);
      expect('la busqueda deja la cadena', nombres.includes('Cadena Norte'), `nombres=${nombres.join(',')}`);
      expect('la busqueda quita los otros locales', !nombres.includes('Local Estación'), `nombres=${nombres.join(',')}`);
      await buscar('');
      await pagina!.waitForTimeout(400);
      const todas = await opciones();
      expect('sin busqueda vuelven todos', todas.length === 6, `opciones=${todas.length}`);
    },
  },
  {
    nombre: 'W-BS-04 la eleccion se guarda en la base de datos del navegador',
    categoria: 'what',
    async correr({ expect }) {
      await esperarOpciones(6);
      await elegir('Local Plaza');
      await pagina!.waitForTimeout(600);
      const fila = await seleccionEnBase();
      expect('la eleccion queda en la base de datos', fila?.local_id === 'l-2', `local_id="${fila?.local_id ?? ''}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-selector-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(500);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
