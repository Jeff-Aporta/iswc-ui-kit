// @contexto INDICE.md · agents/skills/README.md
// tree-orden.test.ts — e2e de `<iswc-tree>`: el orden de la carta se rearrange (arrastre o teclado)
// y SE GUARDA en la base de datos del navegador (motor de DER: IndexedDB con `localStorage` como
// respaldo). La página de prueba es `view/tree/index.html`: siembra las categorías con el motor de DER.
//
//   W-TREE-01  la página pinta las categorías sembradas y el árbol es reordenable (y guarda el orden).
//   W-TREE-02  el orden se rearrange (teclado: Alt + flechas), el árbol avisa, el orden queda guardado
//               en la base de datos del navegador y tras recargar vuelve igual.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/tree/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Los ids de los items del árbol, en el orden en que se ven. */
function ordenEnPantalla(): Promise<string[]> {
  return pagina!.evaluate(() => [...document.querySelectorAll('#caja iswc-tree-item')].map((i) => i.getAttribute('id') ?? ''));
}

/** El orden guardado en la base de datos del navegador (la tabla del árbol). */
function ordenGuardado(): Promise<string[] | null> {
  return pagina!.evaluate(async () => {
    const leer = (globalThis as { leerOrdenGuardado?: () => Promise<string[] | null> }).leerOrdenGuardado;
    return leer ? await leer() : null;
  });
}

/** Mueve el primer item una posición abajo (Alt + flecha abajo). */
async function moverAbajo(): Promise<void> {
  await pagina!.evaluate(() => {
    const item = document.querySelector('#caja iswc-tree-item');
    if (!item) throw new Error('no hay items en el árbol');
    (item as HTMLElement).focus();
    item.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true, composed: true }));
  });
}

/** Espera a que el orden de la pantalla sea el esperado (la restauración es asíncrona). */
async function esperarOrden(esperado: string[], ms = 10_000): Promise<string[]> {
  const fin = Date.now() + ms;
  let actual: string[] = [];
  while (Date.now() < fin) {
    actual = await ordenEnPantalla();
    if (actual.join('|') === esperado.join('|')) return actual;
    await new Promise((r) => setTimeout(r, 150));
  }
  return actual;
}

export default definirPruebas([
  {
    nombre: 'W-TREE-01 la página de prueba pinta las categorías sembradas con el motor de DER',
    categoria: 'what',
    async correr({ expect }) {
      const ids = await ordenEnPantalla();
      expect('las categorías están pintadas', ids.length === 4, ids.join(', '));
      expect('la primera es «bebidas»', ids[0] === 'bebidas', ids.join(', '));
      const datos = await pagina!.evaluate(() => {
        const arbol = document.querySelector('#caja iswc-tree');
        return {
          reordenable: arbol?.hasAttribute('reorderable') ?? false,
          guardado: arbol?.getAttribute('store-key') ?? '',
          definido: !!customElements.get('iswc-tree'),
        };
      });
      expect('el árbol está definido', datos.definido, 'el módulo del árbol no se cargó');
      expect('el árbol es reordenable', datos.reordenable, 'falta el atributo reorderable');
      expect('el árbol guarda el orden', datos.guardado === 'carta-demo', `store-key="${datos.guardado}"`);
    },
  },
  {
    nombre: 'W-TREE-02 el orden se rearrange, se guarda y tras recargar vuelve igual',
    categoria: 'what',
    async correr({ expect }) {
      const antes = await ordenEnPantalla();
      const annonce = pagina!.evaluate(() => new Promise<string>((ok) => {
        const arbol = document.querySelector('#caja iswc-tree');
        if (!arbol) return ok('');
        arbol.addEventListener('iswc-tree-reorder', (e) => ok((e as CustomEvent<{ order: string[] }>).detail.order.join('|')), { once: true });
        setTimeout(() => ok(''), 5000);
      }));
      await moverAbajo();
      // El primer item baja una posición: el segundo pasa a ser el primero.
      const esperado = [antes[1]!, antes[0]!, ...antes.slice(2)];
      const despues = await esperarOrden(esperado);
      expect('el item baja una posición', despues.join('|') === esperado.join('|'), despues.join(', '));
      const detalle = await annonce;
      expect('el árbol avisa del movimiento', detalle === esperado.join('|'), `detalle="${detalle}"`);
      const guardado = await ordenGuardado();
      expect('el orden está en la base de datos del navegador', Array.isArray(guardado), `guardado=${JSON.stringify(guardado)}`);
      expect('el orden guardado es el de la pantalla', (guardado ?? []).join('|') === esperado.join('|'), `${JSON.stringify(guardado)}`);
      await pagina!.reload({ waitUntil: 'load' });
      await pagina!.waitForFunction(() => document.documentElement.hasAttribute('data-tree-ready'), null, { timeout: 20_000 });
      const recargado = await esperarOrden(esperado);
      expect('tras recargar el orden vuelve igual', recargado.join('|') === esperado.join('|'), `${recargado.join(', ')} vs ${esperado.join(', ')}`);
    },
  },
  {
    nombre: 'W-TREE-03 el arrastre mueve el item y el orden se guarda',
    categoria: 'what',
    async correr({ expect }) {
      const antes = await ordenEnPantalla();
      const origen = pagina!.locator('#caja iswc-tree-item').first();
      const destino = pagina!.locator('#caja iswc-tree-item').nth(2);
      await origen.dragTo(destino, { targetPosition: { x: 10, y: 2 } });
      // El item soltado antes del tercero: el segundo pasa a ser el primero.
      const esperado = [antes[1]!, antes[0]!, ...antes.slice(2)];
      const despues = await esperarOrden(esperado);
      expect('el arrastre mueve el item', despues.join('|') === esperado.join('|'), despues.join(', '));
      const guardado = await ordenGuardado();
      expect('el arrastre también se guarda', (guardado ?? []).join('|') === esperado.join('|'), JSON.stringify(guardado));
    },
  },
], {
  antes: async () => {
    navegador = await lanzarNavegador();
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-tree-ready'), null, { timeout: 20_000 });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
