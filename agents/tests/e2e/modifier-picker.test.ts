// @contexto INDICE.md · agents/skills/README.md
// modifier-picker.test.ts — e2e de `<iswc-modifier-picker>`: los EXTRAS de un producto, el MÍNIMO y el MÁXIMO de
// extras que se pueden elegir, la NOTA por ítem y el PRECIO que suma al producto. La página de prueba es
// `view/modifier-picker/index.html`: siembra los extras en la base de datos del navegador (motor de DER).
//
//   W-MP-E1  la lista muestra los extras con su precio y el que no está disponible está desactivado.
//   W-MP-E2  elegir un extra suma su precio al del producto.
//   W-MP-E3  la nota del ítem se escribe, se avisa y se guarda.
//   W-MP-E4  el máximo manda: no se pueden elegir más extras de los que permite.
//   W-MP-E5  el mínimo manda: sin llegar a él no se puede confirmar.
//   W-MP-E6  la base de datos del navegador recuerda lo elegido y su nota.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/modifier-picker/index.html', BASE).href;

/** El tiempo que se espera a que la página (o el selector) esté listo (la máquina puede ir cargada). */
const ESPERA = 25_000;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

type Extra = { id: string; nombre: string; precio: string; marcado: boolean; deshabilitado: boolean; tieneNota: boolean };
type Resumen = { producto: number; extras: number; total: number };

/** Los extras que se ven en la lista del selector dado. */
function extras(selectorId = '#extras'): Promise<Extra[]> {
  return pagina!.evaluate((id) => {
    const selector = document.querySelector(id) as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    const nodos = Array.from(selector?.shadowRoot?.querySelectorAll('.extra') ?? []);
    return nodos.map((n) => {
      const fila = n as HTMLElement;
      const casilla = fila.querySelector('.check') as HTMLInputElement | null;
      return {
        id: fila.getAttribute('data-id') ?? '',
        nombre: fila.querySelector('.name')?.textContent?.trim() ?? '',
        precio: fila.querySelector('.price')?.textContent?.trim() ?? '',
        marcado: casilla?.checked ?? false,
        deshabilitado: casilla?.disabled ?? false,
        tieneNota: fila.querySelector('.note') != null,
      };
    });
  }, selectorId);
}

/** El resumen (el precio del producto, el de los extras y el total). */
function resumen(selectorId = '#extras'): Promise<Resumen> {
  return pagina!.evaluate((id) => {
    const selector = document.querySelector(id) as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    const raiz = selector?.shadowRoot;
    const producto = Number(raiz?.querySelector('[data-product-price]')?.getAttribute('data-product-price') ?? '0');
    const suma = Number(raiz?.querySelector('[data-extra-total]')?.getAttribute('data-extra-total') ?? '0');
    const total = Number(raiz?.querySelector('[data-total]')?.getAttribute('data-total') ?? '0');
    return { producto, extras: suma, total };
  }, selectorId);
}

/** La línea que se anuncia (el mínimo, el máximo y los extras elegidos). */
function estado(selectorId = '#extras'): Promise<string> {
  return pagina!.evaluate((id) => {
    const selector = document.querySelector(id) as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    return selector?.shadowRoot?.querySelector('.status')?.textContent?.trim() ?? '';
  }, selectorId);
}

/** Si el botón de confirmar está activo. */
function confirmarActivo(selectorId = '#extras'): Promise<boolean> {
  return pagina!.evaluate((id) => {
    const selector = document.querySelector(id) as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    const boton = selector?.shadowRoot?.querySelector('.apply') as HTMLButtonElement | null;
    return boton ? !boton.disabled : false;
  }, selectorId);
}

/** La ÚLTIMA anotación del registro (lo que acaba de ver la persona). */
function ultimoLog(): Promise<string> {
  return pagina!.evaluate(() => document.querySelector('#log')?.firstElementChild?.textContent?.trim() ?? '');
}

/** Espera a que el selector esté pintado con los extras. */
async function esperarSelector(): Promise<void> {
  await pagina!.waitForFunction(() => document.documentElement.hasAttribute('data-modifier-picker-ready'), null, { timeout: ESPERA });
  await pagina!.waitForFunction(() => {
    const selector = document.querySelector('#extras') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    return (selector?.shadowRoot?.querySelectorAll('.extra').length ?? 0) > 0;
  }, null, { timeout: ESPERA });
}

/** Deja el selector como estaba al principio (desmarca lo que haya marcado y borra las notas): cada prueba arranca igual. */
async function reiniciar(selectorId = '#extras'): Promise<void> {
  const notas = await pagina!.evaluate((id) => {
    const selector = document.querySelector(id) as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    return Array.from(selector?.shadowRoot?.querySelectorAll('.note') ?? []).map((n) => (n as HTMLInputElement).getAttribute('data-id') ?? '');
  }, selectorId);
  for (const id of notas) await pagina!.fill(`${selectorId} .extra[data-id="${id}"] .note`, '');
  const marcados = await pagina!.evaluate((id) => {
    const selector = document.querySelector(id) as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    return Array.from(selector?.shadowRoot?.querySelectorAll('.check') ?? [])
      .filter((c) => (c as HTMLInputElement).checked)
      .map((c) => (c as HTMLInputElement).getAttribute('data-id') ?? '');
  }, selectorId);
  for (const id of marcados) await pagina!.click(`${selectorId} .extra[data-id="${id}"] .check`);
  await pagina!.waitForFunction((id) => {
    const selector = document.querySelector(id) as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    return Array.from(selector?.shadowRoot?.querySelectorAll('.check') ?? []).every((c) => !(c as HTMLInputElement).checked);
  }, selectorId, { timeout: ESPERA });
}

/** Espera a que el registro diga que hay tantos extras elegidos como se pide. */
async function esperarElegidos(cuántos: number): Promise<void> {
  await pagina!.waitForFunction((n) => {
    const ultimo = document.querySelector('#log')?.firstElementChild?.textContent ?? '';
    return ultimo.includes(`elegidos: ${n}`);
  }, cuántos, { timeout: ESPERA });
}

export default definirPruebas([
  {
    nombre: 'W-MP-E1 la lista muestra los extras con su precio y el que no esta disponible esta desactivado',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      const lista = await extras();
      expect('la lista pinta los cuatro extras', lista.length === 4, `extras=${lista.length}`);
      const queso = lista.find((x) => x.id === 'queso');
      expect('el extra muestra su nombre', queso?.nombre === 'Queso extra', `nombre="${queso?.nombre}"`);
      // El precio sale con el formateador de moneda del kit: los miles van separados ('3.000,00 COP').
      expect('el extra muestra su precio', (queso?.precio ?? '').replace(/[^\d]/g, '').includes('3000'), `precio="${queso?.precio}"`);
      expect('el extra no marcado no tiene nota', queso?.tieneNota === false, 'tiene nota sin estar elegido');
      const picante = lista.find((x) => x.id === 'picante');
      expect('el extra que no esta disponible esta desactivado', picante?.deshabilitado === true, 'no esta desactivado');
      const vacio = await pagina!.evaluate(() => {
        const selector = document.querySelector('#vacio') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
        return selector?.shadowRoot?.querySelector('.empty')?.textContent?.trim() ?? '';
      });
      expect('sin extras se ve el estado vacio', vacio.includes('No hay extras'), `vacio="${vacio}"`);
      expect('sin extras el boton de confirmar esta desactivado', (await confirmarActivo()) === false, 'esta activo');
      expect('sin extras se avisa el minimo que falta', (await estado()).includes('Elige al menos'), `estado="${await estado()}"`);
    },
  },
  {
    nombre: 'W-MP-E2 elegir un extra suma su precio al del producto',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await pagina!.click('#extras .extra[data-id="queso"] .check');
      await esperarElegidos(1);
      const suma = await resumen();
      expect('el precio del producto es el de la pagina', suma.producto === 25000, `producto=${suma.producto}`);
      expect('los extras suman lo que cuestan', suma.extras === 3000, `extras=${suma.extras}`);
      expect('el total es el producto con los extras', suma.total === 28000, `total=${suma.total}`);
      const lista = await extras();
      expect('el extra elegido queda marcado', lista.find((x) => x.id === 'queso')?.marcado === true, 'no queda marcado');
      expect('el extra elegido tiene su nota', lista.find((x) => x.id === 'queso')?.tieneNota === true, 'no tiene nota');
      expect('el evento avisa del total', (await ultimoLog()).includes('total=28000'), `log="${await ultimoLog()}"`);
    },
  },
  {
    nombre: 'W-MP-E3 la nota del item se escribe, se avisa y se guarda',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await pagina!.click('#extras .extra[data-id="queso"] .check');
      await esperarElegidos(1);
      await pagina!.fill('#extras .extra[data-id="queso"] .note', 'sin cebolla');
      await pagina!.waitForFunction(() => (document.querySelector('#log')?.firstElementChild?.textContent ?? '').includes('sin cebolla'), null, { timeout: ESPERA });
      expect('la nota se avisa', (await ultimoLog()).includes('sin cebolla'), `log="${await ultimoLog()}"`);
      const filas = await pagina!.evaluate(async () => {
        const leer = (globalThis as unknown as { leerSeleccionDemo?: () => Promise<Record<string, unknown>[]> }).leerSeleccionDemo;
        return leer ? await leer() : [];
      });
      const fila = filas.find((f) => f['extraId'] === 'queso');
      expect('la nota se guarda en la base de datos', fila?.['note'] === 'sin cebolla', `nota="${fila?.['note'] ?? ''}"`);
    },
  },
  {
    nombre: 'W-MP-E4 el maximo manda: no se pueden elegir mas extras de los que permite',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await pagina!.click('#extras .extra[data-id="queso"] .check');
      await esperarElegidos(1);
      await pagina!.click('#extras .extra[data-id="bacon"] .check');
      await esperarElegidos(2);
      await pagina!.click('#extras .extra[data-id="huevo"] .check');
      await pagina!.waitForTimeout(600);
      const lista = await extras();
      expect('el tercer extra no queda marcado', lista.find((x) => x.id === 'huevo')?.marcado === false, 'queda marcado');
      const suma = await resumen();
      expect('los extras siguen siendo los dos primeros', suma.extras === 7500, `extras=${suma.extras}`);
      expect('el total no cambia', suma.total === 32500, `total=${suma.total}`);
      expect('se avisa el maximo', (await estado()).includes('máximo'), `estado="${await estado()}"`);
    },
  },
  {
    nombre: 'W-MP-E5 el minimo manda: sin llegar a el no se puede confirmar',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      expect('sin el minimo el boton esta desactivado', (await confirmarActivo()) === false, 'esta activo');
      await pagina!.click('#extras .extra[data-id="queso"] .check');
      await esperarElegidos(1);
      expect('con el minimo cumplido el boton esta activo', (await confirmarActivo()) === true, 'no esta activo');
      await pagina!.click('#extras .apply');
      await pagina!.waitForFunction(() => (document.querySelector('#log')?.firstElementChild?.textContent ?? '').includes('confirmados'), null, { timeout: ESPERA });
      expect('el evento avisa de los extras confirmados', (await ultimoLog()).includes('Queso extra'), `log="${await ultimoLog()}"`);
      expect('el evento avisa del total', (await ultimoLog()).includes('total=28000'), `log="${await ultimoLog()}"`);
    },
  },
  {
    nombre: 'W-MP-E6 la base de datos del navegador recuerda lo elegido y su nota',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await pagina!.click('#extras .extra[data-id="queso"] .check');
      await esperarElegidos(1);
      await pagina!.fill('#extras .extra[data-id="queso"] .note', 'sin cebolla');
      await pagina!.waitForFunction(() => (document.querySelector('#log')?.firstElementChild?.textContent ?? '').includes('sin cebolla'), null, { timeout: ESPERA });
      await pagina!.reload({ waitUntil: 'load' });
      await esperarSelector();
      const lista = await extras();
      expect('el extra sigue elegido tras recargar', lista.find((x) => x.id === 'queso')?.marcado === true, 'no sigue elegido');
      const suma = await resumen();
      expect('los extras siguen calculados tras recargar', suma.extras === 3000, `extras=${suma.extras}`);
      expect('el total sigue calculado tras recargar', suma.total === 28000, `total=${suma.total}`);
      const nota = await pagina!.evaluate(() => {
        const selector = document.querySelector('#extras') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
        const campo = selector?.shadowRoot?.querySelector('.extra[data-id="queso"] .note') as HTMLInputElement | null;
        return campo?.value ?? '';
      });
      expect('la nota sigue puesta tras recargar', nota === 'sin cebolla', `nota="${nota}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await esperarSelector();
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
