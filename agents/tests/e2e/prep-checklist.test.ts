// @contexto INDICE.md · agents/skills/README.md
// prep-checklist.test.ts — e2e de `<iswc-prep-checklist>`: el checklist de preparación de un plato se lee de la receta
// (la base de datos del navegador), los puntos ya hechos salen marcados, marcar un punto lo guarda y avisa del cambio.
// La página de prueba es `view/prep-checklist/index.html`: siembra las recetas y sus puntos con el motor de DER.
//
//   W-PCE-01  la página pinta la receta leída de la base, con el plato y sus puntos, y los hechos marcados.
//   W-PCE-02  marcar un punto lo marca en pantalla, avisa del cambio y lo anota el registro.
//   W-PCE-03  el marcado de un punto se guarda en la base de datos del navegador.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/prep-checklist/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

type Punto = { id: string; text: string; done: boolean; order: number };

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** El checklist que se ve (sus puntos y su avance). */
async function checklist(selector = '#principal'): Promise<{ puntos: Punto[]; done: number; total: number; plato: string; evento: unknown }> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { checklist: Punto[]; progress: { done: number; total: number }; plate: string }) | null;
    const evento = (window as unknown as { ultimoEventoPrep?: unknown }).ultimoEventoPrep;
    return {
      puntos: el?.checklist ?? [],
      done: el?.progress.done ?? NaN,
      total: el?.progress.total ?? NaN,
      plato: el?.plate ?? '',
      evento: evento ?? null,
    };
  }, selector);
}

/** Espera a que el componente termine de pintarse. */
async function esperarPintado(selector = '#principal'): Promise<void> {
  await pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as unknown as { actualizacionCompleta: Promise<boolean> };
    return el.actualizacionCompleta;
  }, selector);
}

/** Vuelve a dejar la receta como estaba (el principio de cada prueba). */
async function reiniciar(): Promise<void> {
  await pagina!.evaluate(() => (globalThis as unknown as { reiniciarPrep: () => Promise<void> }).reiniciarPrep());
  await esperarPintado();
}

export default definirPruebas([
  {
    nombre: 'W-PCE-01 la pagina pinta la receta leida de la base, con el plato y sus puntos, y los hechos marcados',
    categoria: 'what',
    async correr({ expect }) {
      const datos = await checklist();
      expect('el componente pinta el nombre del plato', datos.plato === 'Hamburguesa completa', `plato="${datos.plato}"`);
      expect('la receta trae sus cuatro puntos', datos.total === 4, `total=${datos.total}`);
      expect('los puntos salen en el orden de la receta', datos.puntos.map((p) => p.order).join(',') === '1,2,3,4', `orden=${datos.puntos.map((p) => p.order).join(',')}`);
      expect('el punto ya hecho sale marcado', datos.puntos.find((p) => p.id === 'h1')?.done === true, `puntos=${JSON.stringify(datos.puntos)}`);
      expect('el avance cuenta los hechos', datos.done === 1, `done=${datos.done}`);
      const casillas = await pagina!.locator('#principal input[type="checkbox"]').count();
      expect('cada punto tiene su casilla', casillas === 4, `casillas=${casillas}`);
      const marcada = await pagina!.locator('#principal input[type="checkbox"]').nth(0).isChecked();
      expect('la casilla del punto hecho sale marcada', marcada, 'la casilla no esta marcada');
    },
  },
  {
    nombre: 'W-PCE-02 marcar un punto lo marca en pantalla, avisa del cambio y lo anota el registro',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await pagina!.locator('#principal input[type="checkbox"]').nth(1).click();
      await esperarPintado();
      const datos = await checklist();
      expect('el punto marcado queda hecho', datos.puntos.find((p) => p.id === 'h2')?.done === true, `puntos=${JSON.stringify(datos.puntos)}`);
      expect('el avance suma el punto marcado', datos.done === 1, `done=${datos.done}`);
      const evento = datos.evento as { point?: string; done?: boolean; doneCount?: number; total?: number } | null;
      expect('el evento avisa del punto que cambio', evento?.point === 'h2', `evento=${JSON.stringify(evento)}`);
      expect('el evento avisa de que quedo hecho', evento?.done === true, `evento=${JSON.stringify(evento)}`);
      expect('el evento avisa del avance', evento?.doneCount === 1 && evento?.total === 4, `evento=${JSON.stringify(evento)}`);
      const registro = await pagina!.evaluate(() => {
        const items = document.querySelectorAll('#log li');
        return items.length ? (items[0]?.textContent ?? '') : '';
      });
      expect('el registro anota el cambio', registro.includes('h2') && registro.includes('hecho'), `registro="${registro}"`);
    },
  },
  {
    nombre: 'W-PCE-03 el marcado de un punto se guarda en la base de datos del navegador',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await pagina!.locator('#principal input[type="checkbox"]').nth(2).click();
      await esperarPintado();
      const filas = await pagina!.evaluate(async () => {
        const leer = (globalThis as unknown as { leerPuntosPrep: () => Promise<Record<string, unknown>[]> }).leerPuntosPrep;
        return await leer();
      });
      const punto = filas.find((fila) => String(fila['id'] ?? '') === 'h3');
      expect('el punto guardado existe', punto != null, `filas=${JSON.stringify(filas)}`);
      expect('el punto guardado sale hecho', Number(punto?.['hecho'] ?? 0) === 1, `hecho=${punto?.['hecho']}`);
      const otros = filas.find((fila) => String(fila['id'] ?? '') === 'h2');
      expect('los demas puntos no se tocan', Number(otros?.['hecho'] ?? 0) === 0, `hecho=${otros?.['hecho']}`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-prep-checklist-ready'), null, { timeout: 20_000 });
    await esperarPintado();
    // El último evento del componente: lo guarda la página para que la e2e lo lea.
    await pagina.evaluate(() => {
      (window as unknown as { ultimoEventoPrep: unknown }).ultimoEventoPrep = null;
      for (const lista of document.querySelectorAll('iswc-prep-checklist')) {
        lista.addEventListener('iswc-prep-checklist-change', (e) => {
          (window as unknown as { ultimoEventoPrep: unknown }).ultimoEventoPrep = (e as CustomEvent).detail;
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
