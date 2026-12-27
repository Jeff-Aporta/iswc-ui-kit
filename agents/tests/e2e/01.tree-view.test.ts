// @contexto INDICE.md · agents/skills/README.md
/**
 * 01.tree-view.test.ts — `iswc-tree-view`: la mesa se mueve de sector arrastrándola y conserva su estado.
 *
 *   W-TV-01  el arrastre con el puntero mueve la mesa de sector y su estado sigue con ella
 *   W-TV-02  la base de datos del navegador (motor de DER) recuerda el cambio al recargar
 *
 * La prueba abre `view/tree-view/index.html` (la pagina de prueba del componente) en Chromium headless.
 * El servidor de las pruebas sirve el kit desde el espejo local cuando esta maquina no tiene red
 * (el mismo SHA pineado): el contenido es el mismo, solo cambia de donde sale.
 */
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/tree-view/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** El estado del arbol que ve la pagina (id → padre, estado y pastilla). */
function estado(): Promise<Record<string, { padre: string | null; estado: string | null; chip: string | null }>> {
  return pagina!.evaluate(() => {
    const vista = document.querySelector('iswc-tree-view');
    const arbol = vista?.shadowRoot?.querySelector('iswc-tree');
    const items = Array.from(arbol?.querySelectorAll('iswc-tree-item') ?? []) as HTMLElement[];
    const info: Record<string, { padre: string | null; estado: string | null; chip: string | null }> = {};
    for (const item of items) {
      const id = item.getAttribute('id') ?? '';
      const padreEl = item.parentElement;
      const padre = padreEl && padreEl.tagName.toLowerCase() === 'iswc-tree-item' ? padreEl.getAttribute('id') : null;
      const chip = item.querySelector('iswc-tag');
      info[id] = { padre, estado: item.getAttribute('data-estado'), chip: chip?.textContent?.trim() ?? null };
    }
    return info;
  });
}

/** Espera a que el componente diga que ya escribio todo en la base (nunca un tiempo fijo: con la maquina cargada se queda corto). */
async function waitUntilSaved(): Promise<void> {
  await pagina!.evaluate(() => (document.querySelector('iswc-tree-view') as HTMLElement & { whenSaved(): Promise<void> }).whenSaved());
}

/** Espera a que el arbol este pintado. */
async function esperarArbol(): Promise<void> {
  await pagina!.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 20_000 });
  await pagina!.waitForFunction(() => {
    const vista = document.querySelector('iswc-tree-view');
    const arbol = vista?.shadowRoot?.querySelector('iswc-tree');
    return (arbol?.querySelectorAll('iswc-tree-item').length ?? 0) > 0;
  }, null, { timeout: 20_000 });
}

export default definirPruebas([
  {
    nombre: 'W-TV-01 el arrastre mueve la mesa de sector y conserva su estado',
    categoria: 'what',
    async correr({ expect }) {
      const antes = await estado();
      expect('la mesa 1 empieza en la terraza', antes['m1']?.padre === 'terraza', `padre: ${antes['m1']?.padre}`);
      expect('la mesa 1 esta ocupada', antes['m1']?.estado === 'ocupada', `estado: ${antes['m1']?.estado}`);

      // El arrastre es el del arbol (`reorderable`): la mesa 1 se suelta dentro del sector «barra».
      const origen = pagina!.locator('iswc-tree-view iswc-tree-item#m1');
      const destino = pagina!.locator('iswc-tree-view iswc-tree-item#barra');
      const caja = await destino.boundingBox();
      await origen.dragTo(destino, { targetPosition: { x: 20, y: Math.floor((caja?.height ?? 20) / 2) } });

      const despues = await estado();
      expect('la mesa 1 esta ahora en la barra', despues['m1']?.padre === 'barra', `padre: ${despues['m1']?.padre}`);
      expect('la mesa 1 conserva su estado', despues['m1']?.estado === 'ocupada', `estado: ${despues['m1']?.estado}`);
      expect('la pastilla de estado sigue con la mesa', despues['m1']?.chip === 'ocupada', `pastilla: ${despues['m1']?.chip}`);
    },
  },
  {
    nombre: 'W-TV-02 la base de datos del navegador recuerda el cambio',
    categoria: 'what',
    async correr({ expect }) {
      await waitUntilSaved();
      await pagina!.reload({ waitUntil: 'load' });
      await esperarArbol();
      // El arbol nace del HTML del autor y el motor pinta lo guardado un poco despues: se espera a que lo guardado llegue.
      await pagina!.waitForFunction(() => {
        const arbol = document.querySelector('iswc-tree-view')?.shadowRoot?.querySelector('iswc-tree');
        return arbol?.querySelector('iswc-tree-item#m1')?.parentElement?.getAttribute('id') === 'barra';
      }, null, { timeout: 10_000 }).catch(() => null);
      const estadoTras = await estado();
      expect('la mesa 1 sigue en la barra tras recargar', estadoTras['m1']?.padre === 'barra', `padre: ${estadoTras['m1']?.padre}`);
      expect('la mesa 1 sigue ocupada tras recargar', estadoTras['m1']?.estado === 'ocupada', `estado: ${estadoTras['m1']?.estado}`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await esperarArbol();
    // El motor guarda el arbol del autor al arrancar: se espera a que termine antes de arrastrar.
    await waitUntilSaved();
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
