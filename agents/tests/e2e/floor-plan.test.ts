// @contexto INDICE.md · agents/skills/README.md
// floor-plan.test.ts — e2e de `<iswc-floor-plan>`: el plano del salón con las MESAS ARRASTRABLES, su ESTADO y su
// SECTOR, y el FILTRO por sector. La página de prueba es `view/floor-plan/index.html`: siembra las mesas del
// salón con el motor de DER (la base de datos del navegador).
//
//   W-FP-01  el plano pinta las mesas con su número, su estado y su sector.
//   W-FP-02  el filtro por sector deja ver solo las mesas de ese sector y avisa.
//   W-FP-03  arrastrar una mesa la mueve (y el evento avisa del movimiento).
//   W-FP-04  un clic en la mesa pasa su estado al siguiente (y el evento avisa).
//   W-FP-05  la base de datos del navegador recuerda la posición de la mesa.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/floor-plan/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

type Mesa = { id: string; numero: string; estado: string; sector: string; texto: string; left: string; top: string };

/** Las mesas que se ven en el plano (lo que el usuario tiene delante). */
function mesas(): Promise<Mesa[]> {
  return pagina!.evaluate(() => {
    const plano = document.querySelector('#plano') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    const nodos = Array.from(plano?.shadowRoot?.querySelectorAll('.mesa') ?? []);
    return nodos.map((n) => {
      const el = n as HTMLElement;
      return {
        id: el.getAttribute('data-id') ?? '',
        numero: el.querySelector('.numero')?.textContent?.trim() ?? '',
        estado: el.getAttribute('data-estado') ?? '',
        sector: el.getAttribute('data-sector') ?? '',
        texto: el.textContent?.trim() ?? '',
        left: el.style.left,
        top: el.style.top,
      };
    });
  });
}

/** Las pastillas del filtro por sector (con la que está puesta). */
function filtros(): Promise<{ sector: string; texto: string; pressed: string }[]> {
  return pagina!.evaluate(() => {
    const plano = document.querySelector('#plano') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    const chips = Array.from(plano?.shadowRoot?.querySelectorAll('.chip') ?? []);
    return chips.map((c) => {
      const el = c as HTMLElement;
      return {
        sector: el.getAttribute('data-sector') ?? '',
        texto: el.textContent?.trim() ?? '',
        pressed: el.getAttribute('aria-pressed') ?? '',
      };
    });
  });
}

/** La línea que dice cuántas mesas quedan con el filtro puesto. */
function resumen(): Promise<string> {
  return pagina!.evaluate(() => {
    const plano = document.querySelector('#plano') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    return plano?.shadowRoot?.querySelector('.resumen')?.textContent?.trim() ?? '';
  });
}

/** El registro de eventos de la página (lo que ve la persona). */
function log(): Promise<string> {
  return pagina!.evaluate(() => document.querySelector('#log')?.textContent ?? '');
}

/** Pulsa la pastilla de un sector del filtro. */
async function filtrarPor(sector: string): Promise<void> {
  await pagina!.click(`#plano .chip[data-sector="${sector}"]`);
}

/** Arrastra una mesa con el puntero (como lo haría el camarero). */
async function arrastrar(id: string, dx: number, dy: number): Promise<void> {
  const mesa = pagina!.locator(`#plano .mesa[data-id="${id}"]`);
  const caja = await mesa.boundingBox();
  if (!caja) throw new Error(`la mesa ${id} no se ve`);
  const x = caja.x + caja.width / 2;
  const y = caja.y + caja.height / 2;
  await pagina!.mouse.move(x, y);
  await pagina!.mouse.down();
  await pagina!.mouse.move(x + dx, y + dy, { steps: 10 });
  await pagina!.mouse.up();
}

/** La posición de una mesa (en % del plano; la base de datos la guarda entera). */
function posicion(mesa: Mesa | undefined): number {
  return Math.round(Number.parseFloat(mesa?.left ?? '0'));
}

/** Espera a que el plano esté pintado. */
async function esperarPlano(): Promise<void> {
  await pagina!.waitForFunction(() => document.documentElement.hasAttribute('data-floor-plan-ready'), null, { timeout: 20_000 });
  await pagina!.waitForFunction(() => {
    const plano = document.querySelector('#plano') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    return (plano?.shadowRoot?.querySelectorAll('.mesa').length ?? 0) > 0;
  }, null, { timeout: 20_000 });
}

export default definirPruebas([
  {
    nombre: 'W-FP-01 el plano pinta las mesas con su número, su estado y su sector',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await mesas();
      expect('el plano pinta las seis mesas del salón', lista.length === 6, `mesas=${lista.length}`);
      const m2 = lista.find((m) => m.id === 'm2');
      expect('la mesa 2 muestra su número', m2?.numero === '2', `numero="${m2?.numero}"`);
      expect('la mesa 2 muestra su estado', m2?.estado === 'ocupada', `estado="${m2?.estado}"`);
      expect('la mesa 2 dice su estado en el texto', m2?.texto.includes('ocupada') ?? false, `texto="${m2?.texto}"`);
      expect('la mesa 2 dice su sector', m2?.sector === 'terraza', `sector="${m2?.sector}"`);
      const m6 = lista.find((m) => m.id === 'm6');
      expect('la mesa 6 está en el otro sector', m6?.sector === 'barra', `sector="${m6?.sector}"`);
      expect('la mesa 6 está reservada', m6?.estado === 'reservada', `estado="${m6?.estado}"`);
      const chips = await filtros();
      expect('el filtro ofrece todos los sectores', chips.map((c) => c.sector).join(',') === ',terraza,barra', `chips=${chips.map((c) => c.sector).join(',')}`);
    },
  },
  {
    nombre: 'W-FP-02 el filtro por sector deja ver solo las mesas de ese sector y avisa',
    categoria: 'what',
    async correr({ expect }) {
      await filtrarPor('barra');
      await pagina!.waitForFunction(() => {
        const plano = document.querySelector('#plano') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
        return (plano?.shadowRoot?.querySelectorAll('.mesa').length ?? 0) === 3;
      }, null, { timeout: 10_000 });
      const lista = await mesas();
      expect('solo quedan las mesas de la barra', lista.every((m) => m.sector === 'barra'), `sectores=${lista.map((m) => m.sector).join(',')}`);
      expect('la pastilla del sector queda pulsada', (await filtros()).find((c) => c.sector === 'barra')?.pressed === 'true', 'no queda pulsada');
      expect('el resumen dice cuántas mesas quedan', (await resumen()).includes('3 de 6'), `resumen="${await resumen()}"`);
      expect('el evento avisa del filtro', (await log()).includes('filtro: barra'), `log="${await log()}"`);
      await filtrarPor('');
      await pagina!.waitForFunction(() => {
        const plano = document.querySelector('#plano') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
        return (plano?.shadowRoot?.querySelectorAll('.mesa').length ?? 0) === 6;
      }, null, { timeout: 10_000 });
    },
  },
  {
    nombre: 'W-FP-03 arrastrar una mesa la mueve y el evento avisa del movimiento',
    categoria: 'what',
    async correr({ expect }) {
      const antes = (await mesas()).find((m) => m.id === 'm1');
      await arrastrar('m1', 120, 0);
      await pagina!.waitForFunction(() => document.querySelector('#log')?.textContent?.includes('movida: m1') ?? false, null, { timeout: 10_000 });
      const despues = (await mesas()).find((m) => m.id === 'm1');
      expect('la mesa 1 se movió a la derecha', antes?.left !== despues?.left, `left: ${antes?.left} → ${despues?.left}`);
      expect('el evento avisa de la mesa movida', (await log()).includes('movida: m1'), `log="${await log()}"`);
      expect('el evento avisa de la posición', (await log()).includes('x='), `log="${await log()}"`);
    },
  },
  {
    nombre: 'W-FP-04 un clic en la mesa pasa su estado al siguiente y el evento avisa',
    categoria: 'what',
    async correr({ expect }) {
      const antes = (await mesas()).find((m) => m.id === 'm3');
      expect('la mesa 3 está reservada', antes?.estado === 'reservada', `estado="${antes?.estado}"`);
      await pagina!.click('#plano .mesa[data-id="m3"]');
      await pagina!.waitForFunction(() => document.querySelector('#log')?.textContent?.includes('estado: m3') ?? false, null, { timeout: 10_000 });
      const despues = (await mesas()).find((m) => m.id === 'm3');
      expect('la mesa 3 pasa a libre', despues?.estado === 'libre', `estado="${despues?.estado}"`);
      expect('el evento avisa del estado nuevo', (await log()).includes('reservada → libre'), `log="${await log()}"`);
    },
  },
  {
    nombre: 'W-FP-05 la base de datos del navegador recuerda la posición de la mesa',
    categoria: 'what',
    async correr({ expect }) {
      const antes = (await mesas()).find((m) => m.id === 'm1');
      const m3Antes = (await mesas()).find((m) => m.id === 'm3');
      await pagina!.reload({ waitUntil: 'load' });
      await esperarPlano();
      // El plano pinta primero la semilla y después la base de datos: se espera a que llegue la posición.
      await pagina!.waitForFunction((x) => {
        const plano = document.querySelector('#plano') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const mesa = plano?.shadowRoot?.querySelector('.mesa[data-id="m1"]') as HTMLElement | null;
        const left = Number.parseFloat(mesa?.style.left ?? '0');
        return Number.isFinite(left) && Math.abs(left - x) < 1;
      }, posicion(antes), { timeout: 15_000 }).catch(() => {});
      const despues = (await mesas()).find((m) => m.id === 'm1');
      expect('la mesa 1 sigue movida tras recargar', posicion(antes) === posicion(despues), `left: ${antes?.left} → ${despues?.left}`);
      const m3 = (await mesas()).find((m) => m.id === 'm3');
      expect('la mesa 3 conserva su estado tras recargar', m3?.estado === m3Antes?.estado, `estado="${m3?.estado}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await esperarPlano();
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
