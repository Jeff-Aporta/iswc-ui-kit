// @contexto INDICE.md · agents/skills/README.md
// catalog-grid.test.ts — e2e de `<iswc-catalog-grid>`: la grilla pinta los productos sembrados con su precio,
// MARCA el agotado, filtra por texto y avisa de lo que elige. La página de prueba es
// `view/catalog-grid/index.html`: siembra las categorías y los productos con el motor de DER (la base de datos
// del navegador).
//
//   W-CGE-01  la página pinta los productos sembrados, con su precio y su categoría.
//   W-CGE-02  el agotado se marca y su botón no se puede usar.
//   W-CGE-03  escribir un texto filtra la grilla y avisa del filtro.
//   W-CGE-04  elegir un producto avisa con su identificador y su nombre.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/catalog-grid/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Las tarjetas que se ven en la grilla principal (con su nombre, su precio y su estado). */
async function tarjetas(selector: string): Promise<{ id: string; nombre: string; precio: string; agotado: boolean; deshabilitado: boolean }[]> {
  return pagina!.evaluate((sel) => {
    const grilla = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = grilla?.shadowRoot;
    if (!sombra) return [];
    const items = Array.from(sombra.querySelectorAll('.item')) as HTMLElement[];
    return items.map((item) => ({
      id: item.getAttribute('data-id') ?? '',
      nombre: item.querySelector('.item-name')?.textContent?.trim() ?? '',
      precio: item.querySelector('.item-price')?.textContent?.trim() ?? '',
      agotado: item.querySelector('.item-badge') != null,
      deshabilitado: (item.querySelector('.item-action') as HTMLButtonElement | null)?.disabled ?? false,
    }));
  }, selector);
}

/** Escribe en el campo de filtro de la grilla (el input nativo del <iswc-input> de dentro). */
async function escribir(selector: string, texto: string): Promise<void> {
  const input = pagina!.locator(`${selector} input`).first();
  await input.fill(texto);
}

export default definirPruebas([
  {
    nombre: 'W-CGE-01 la pagina pinta los productos sembrados, con su precio y su categoria',
    categoria: 'what',
    async correr({ expect }) {
      const items = await tarjetas('#principal');
      expect('la grilla pinta los seis productos sembrados', items.length === 6, `items=${items.length}`);
      const bandeja = items.find((i) => i.id === 'p1');
      expect('el producto trae su nombre', bandeja?.nombre === 'Bandeja de mariscos', `nombre="${bandeja?.nombre ?? ''}"`);
      expect('el producto trae su precio con la moneda', /32[.\s]?000/.test(bandeja?.precio ?? ''), `precio="${bandeja?.precio ?? ''}"`);
      const sopa = items.find((i) => i.id === 'p3');
      expect('el agotado esta en la lista', sopa != null, `ids=${items.map((i) => i.id).join(',')}`);
    },
  },
  {
    nombre: 'W-CGE-02 el agotado se marca y su boton no se puede usar',
    categoria: 'what',
    async correr({ expect }) {
      const items = await tarjetas('#principal');
      const sopa = items.find((i) => i.id === 'p3');
      expect('el agotado lleva la marca', sopa?.agotado === true, `agotado=${sopa?.agotado}`);
      expect('el boton del agotado esta deshabilitado', sopa?.deshabilitado === true, `deshabilitado=${sopa?.deshabilitado}`);
      const bandeja = items.find((i) => i.id === 'p1');
      expect('el producto con existencias no lleva la marca', bandeja?.agotado === false, `agotado=${bandeja?.agotado}`);
      expect('el boton del producto con existencias se puede usar', bandeja?.deshabilitado === false, `deshabilitado=${bandeja?.deshabilitado}`);
      const soloAgotado = await tarjetas('#agotado');
      expect('la grilla del agotado solo pinta el agotado', soloAgotado.length === 1 && soloAgotado[0]?.id === 'p3', `ids=${soloAgotado.map((i) => i.id).join(',')}`);
    },
  },
  {
    nombre: 'W-CGE-03 escribir un texto filtra la grilla y avisa del filtro',
    categoria: 'what',
    async correr({ expect }) {
      await escribir('#principal', 'mariscos');
      const items = await tarjetas('#principal');
      expect('la grilla deja solo el producto que coincide', items.length === 1 && items[0]?.id === 'p1', `items=${items.length}`);
      const evento = await pagina!.evaluate(() => (window as unknown as { ultimoFiltro?: { search: string; count: number } }).ultimoFiltro ?? null);
      expect('el componente avisa del filtro', evento?.search === 'mariscos', `evento=${JSON.stringify(evento)}`);
      expect('el aviso dice cuantos quedan', evento?.count === 1, `evento=${JSON.stringify(evento)}`);
      await escribir('#principal', '');
      const todas = await tarjetas('#principal');
      expect('al borrar el filtro vuelven todos los productos', todas.length === 6, `items=${todas.length}`);
    },
  },
  {
    nombre: 'W-CGE-04 elegir un producto avisa con su identificador y su nombre',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.evaluate(() => {
        (window as unknown as { ultimaPeticion?: unknown }).ultimaPeticion = null;
        const grilla = document.querySelector('#principal');
        grilla?.addEventListener('iswc-catalog-pick', (e) => {
          (window as unknown as { ultimaPeticion?: unknown }).ultimaPeticion = (e as CustomEvent).detail;
        });
      });
      await pagina!.evaluate(() => {
        const grilla = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const boton = grilla?.shadowRoot?.querySelector('.item[data-id="p6"] .item-action') as HTMLButtonElement | null;
        boton?.click();
      });
      const peticion = await pagina!.evaluate(() => (window as unknown as { ultimaPeticion?: { id: string; producto: { nombre: string } } }).ultimaPeticion ?? null);
      expect('el aviso trae el identificador del producto', peticion?.id === 'p6', `peticion=${JSON.stringify(peticion)}`);
      expect('el aviso trae el producto', peticion?.producto?.nombre === 'Limonada de la casa', `peticion=${JSON.stringify(peticion)}`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-catalog-grid-ready'), null, { timeout: 20_000 });
    // Los últimos eventos: los guarda la pagina para que la e2e los lea.
    await pagina.evaluate(() => {
      const ventana = window as unknown as { ultimoFiltro?: unknown; ultimaPeticion?: unknown };
      ventana.ultimoFiltro = null;
      ventana.ultimaPeticion = null;
      for (const grilla of document.querySelectorAll('iswc-catalog-grid')) {
        grilla.addEventListener('iswc-catalog-filter', (e) => {
          ventana.ultimoFiltro = (e as CustomEvent).detail;
        });
        grilla.addEventListener('iswc-catalog-pick', (e) => {
          ventana.ultimaPeticion = (e as CustomEvent).detail;
        });
      }
    });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
