// @contexto INDICE.md · agents/skills/README.md
// reservation-form.test.ts — e2e de `<iswc-reservation-form>`: el alta y la edición de una reserva con la fecha,
// la hora, la mesa, el turno y el cliente. La pagina de prueba es `view/reservation-form/index.html`: siembra las
// reservas con el motor de DER (la base de datos del navegador).
//
//   W-RSFE-01  el formulario tiene los campos de la reserva (fecha, hora, mesa, turno y cliente).
//   W-RSFE-02  enviar sin nada escrito avisa de los campos que faltan y lleva el foco al primero.
//   W-RSFE-03  el formulario lleno avisa de la reserva que se envia.
//   W-RSFE-04  el formulario de edicion carga la reserva de la base de datos.
//   W-RSFE-05  con listas, la mesa, el turno y el cliente se eligen de una lista.
//   W-RSFE-06  la reserva enviada se guarda en la base de datos del navegador.
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/reservation-form/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** El texto de un nodo del shadow (si esta oculto, no cuenta). */
async function texto(selector: string, clase: string): Promise<string> {
  return pagina!.evaluate(([sel, nom]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodo = el?.shadowRoot?.querySelector(`.${nom}`) as HTMLElement | null;
    if (!nodo || nodo.hidden) return '';
    return nodo.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }, [selector, clase]);
}

/** El valor de un control del shadow (un input o un select). */
async function valor(selector: string, id: string): Promise<string> {
  return pagina!.evaluate(([sel, campo]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodo = el?.shadowRoot?.querySelector(`#${campo}`) as HTMLInputElement | null;
    return nodo?.value ?? '';
  }, [selector, id]);
}

/** Escribe en un control del shadow y avisa (el `input` o el `change`). */
async function escribir(selector: string, id: string, nuevo: string): Promise<void> {
  await pagina!.evaluate(([sel, campo, valorNuevo]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodo = el?.shadowRoot?.querySelector(`#${campo}`) as HTMLInputElement | null;
    if (!nodo) return;
    nodo.value = valorNuevo as string;
    nodo.dispatchEvent(new Event('input', { bubbles: true }));
    nodo.dispatchEvent(new Event('change', { bubbles: true }));
  }, [selector, id, nuevo]);
  await pagina!.waitForTimeout(150);
}

/** Elige una opcion de una lista del shadow y avisa. */
async function elegir(selector: string, id: string, nuevo: string): Promise<void> {
  await pagina!.evaluate(([sel, campo, valorNuevo]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodo = el?.shadowRoot?.querySelector(`#${campo}`) as HTMLSelectElement | null;
    if (!nodo) return;
    nodo.value = valorNuevo as string;
    nodo.dispatchEvent(new Event('change', { bubbles: true }));
  }, [selector, id, nuevo]);
  await pagina!.waitForTimeout(150);
}

/** Los errores que se ven en el formulario (los que no estan ocultos). */
async function errores(selector: string): Promise<string[]> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodos = Array.from(el?.shadowRoot?.querySelectorAll('.error') ?? []) as HTMLElement[];
    return nodos.filter((nodo) => !nodo.hidden).map((nodo) => nodo.textContent?.replace(/\s+/g, ' ').trim() ?? '');
  }, selector);
}

/** Los controles del formulario (los que se ven). */
async function controles(selector: string): Promise<string[]> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    return Array.from(el?.shadowRoot?.querySelectorAll('.control') ?? []).map((nodo) => (nodo as HTMLElement).id);
  }, selector);
}

/** Pulsa el boton de guardar del formulario. */
async function guardar(selector: string): Promise<void> {
  await pagina!.evaluate((sel) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const boton = el?.shadowRoot?.querySelector('button.guardar') as HTMLButtonElement | null;
    boton?.click();
  }, selector);
  await pagina!.waitForTimeout(400);
}

/** Las anotaciones del registro de la pagina. */
async function registro(): Promise<string[]> {
  return pagina!.evaluate(() => Array.from(document.querySelectorAll('#log li')).map((li) => li.textContent ?? ''));
}

/** El id del control que tiene el foco. */
async function foco(): Promise<string> {
  return pagina!.evaluate(() => {
    const activo = document.activeElement as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    return activo?.shadowRoot?.activeElement?.id ?? '';
  });
}

export default definirPruebas([
  {
    nombre: 'W-RSFE-01 el formulario tiene los campos de la reserva',
    categoria: 'what',
    async correr({ expect }) {
      const ids = await controles('#alta');
      expect('el formulario tiene la fecha', ids.includes('campo-fecha'), `ids="${ids.join(',')}"`);
      expect('el formulario tiene la hora', ids.includes('campo-hora'), `ids="${ids.join(',')}"`);
      expect('el formulario tiene la mesa', ids.includes('campo-mesa'), `ids="${ids.join(',')}"`);
      expect('el formulario tiene el turno', ids.includes('campo-turno'), `ids="${ids.join(',')}"`);
      expect('el formulario tiene el cliente', ids.includes('campo-cliente'), `ids="${ids.join(',')}"`);
      expect('el formulario tiene los comensales', ids.includes('campo-personas'), `ids="${ids.join(',')}"`);
      expect('el formulario tiene las notas', ids.includes('campo-notas'), `ids="${ids.join(',')}"`);
      const titulo = await texto('#alta', 'titulo');
      expect('el titulo dice que es un alta', titulo === 'Nueva reserva', `titulo="${titulo}"`);
    },
  },
  {
    nombre: 'W-RSFE-02 enviar sin nada escrito avisa de los campos que faltan',
    categoria: 'what',
    async correr({ expect }) {
      await guardar('#alta');
      const avisos = await errores('#alta');
      expect('avisa de los cinco campos que faltan', avisos.length === 5, `avisos=${avisos.length}`);
      expect('avisa de que la fecha es obligatoria', avisos.some((aviso) => aviso.includes('obligatorio')), `avisos="${avisos.join(' | ')}"`);
      const resumen = await texto('#alta', 'resumen');
      expect('el resumen dice cuantos faltan', resumen.includes('5'), `resumen="${resumen}"`);
      const activo = await foco();
      expect('el foco va al primer campo con error', activo === 'campo-fecha', `foco="${activo}"`);
      const log = await registro();
      expect('el registro avisa de los campos', log.some((linea) => linea.includes('invalido:') && linea.includes('fecha')), `log="${log.join(' | ')}"`);
    },
  },
  {
    nombre: 'W-RSFE-03 el formulario lleno avisa de la reserva que se envia',
    categoria: 'what',
    async correr({ expect }) {
      await escribir('#alta', 'campo-fecha', '2026-12-20');
      await escribir('#alta', 'campo-hora', '20:00');
      await escribir('#alta', 'campo-mesa', '3');
      await escribir('#alta', 'campo-turno', 'Noche');
      await escribir('#alta', 'campo-cliente', 'Ana Ruiz');
      await escribir('#alta', 'campo-personas', '4');
      await guardar('#alta');
      const log = await registro();
      expect('el registro avisa del envio', log.some((linea) => linea.includes('envia: alta')), `log="${log.join(' | ')}"`);
      expect('el registro avisa de la fecha y la hora', log.some((linea) => linea.includes('2026-12-20 20:00')), `log="${log.join(' | ')}"`);
      expect('el registro avisa de la mesa', log.some((linea) => linea.includes('mesa 3')), `log="${log.join(' | ')}"`);
      expect('el registro avisa del cliente', log.some((linea) => linea.includes('Ana Ruiz')), `log="${log.join(' | ')}"`);
    },
  },
  {
    nombre: 'W-RSFE-04 el formulario de edicion carga la reserva de la base de datos',
    categoria: 'what',
    async correr({ expect }) {
      const titulo = await texto('#edicion', 'titulo');
      expect('el titulo dice que es una edicion', titulo === 'Editar reserva', `titulo="${titulo}"`);
      const fecha = await valor('#edicion', 'campo-fecha');
      expect('la fecha es la de la reserva', fecha === '2026-12-18', `fecha="${fecha}"`);
      const hora = await valor('#edicion', 'campo-hora');
      expect('la hora es la de la reserva', hora === '19:30', `hora="${hora}"`);
      const mesa = await valor('#edicion', 'campo-mesa');
      expect('la mesa es la de la reserva', mesa === '5', `mesa="${mesa}"`);
      const cliente = await valor('#edicion', 'campo-cliente');
      expect('el cliente es el de la reserva', cliente === 'Ana Ruiz', `cliente="${cliente}"`);
    },
  },
  {
    nombre: 'W-RSFE-05 con listas, la mesa, el turno y el cliente se eligen de una lista',
    categoria: 'what',
    async correr({ expect }) {
      const opciones = await pagina!.evaluate(() => {
        const el = document.querySelector('#listas') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const mesa = el?.shadowRoot?.querySelector('#campo-mesa') as HTMLSelectElement | null;
        const turno = el?.shadowRoot?.querySelector('#campo-turno') as HTMLSelectElement | null;
        const cliente = el?.shadowRoot?.querySelector('#campo-cliente') as HTMLSelectElement | null;
        return {
          mesa: Array.from(mesa?.options ?? []).map((opcion) => opcion.value),
          turno: Array.from(turno?.options ?? []).map((opcion) => opcion.value),
          cliente: Array.from(cliente?.options ?? []).map((opcion) => opcion.value),
        };
      });
      expect('la lista de mesas ofrece las mesas', opciones.mesa.join(',') === 'M-2,M-5,M-8', `mesas="${opciones.mesa.join(',')}"`);
      expect('la lista de turnos ofrece los turnos', opciones.turno.join(',') === 'T-AM,T-NO', `turnos="${opciones.turno.join(',')}"`);
      expect('la lista de clientes ofrece los clientes', opciones.cliente.join(',') === 'C-1,C-2', `clientes="${opciones.cliente.join(',')}"`);
      await elegir('#listas', 'campo-mesa', 'M-8');
      const mesa = await valor('#listas', 'campo-mesa');
      expect('la mesa elegida se queda', mesa === 'M-8', `mesa="${mesa}"`);
      const log = await registro();
      expect('el cambio avisa', log.some((linea) => linea.includes('cambia: mesa = M-8')), `log="${log.join(' | ')}"`);
    },
  },
  {
    nombre: 'W-RSFE-06 la reserva enviada se guarda en la base de datos del navegador',
    categoria: 'what',
    async correr({ expect }) {
      await escribir('#guarda', 'campo-fecha', '2026-12-21');
      await escribir('#guarda', 'campo-hora', '12:30');
      await escribir('#guarda', 'campo-mesa', '9');
      await escribir('#guarda', 'campo-turno', 'Almuerzo');
      await escribir('#guarda', 'campo-cliente', 'Carla Diaz');
      await guardar('#guarda');
      const log = await registro();
      expect('el registro avisa del guardado', log.some((linea) => linea.includes('guarda: res-')), `log="${log.join(' | ')}"`);
      const filas = await pagina!.evaluate(async () => {
        const leer = (globalThis as unknown as { leerReservasDemo?: () => Promise<Record<string, unknown>[]> }).leerReservasDemo;
        if (!leer) return [];
        return await leer();
      });
      const guardada = filas.find((fila) => String(fila['cliente'] ?? '') === 'Carla Diaz');
      expect('la reserva esta en la base de datos', guardada != null, `filas=${filas.length}`);
      expect('la reserva guardada tiene la fecha', String(guardada?.['fecha'] ?? '') === '2026-12-21', `fecha="${guardada?.['fecha'] ?? ''}"`);
      expect('la reserva guardada tiene la hora', String(guardada?.['hora'] ?? '') === '12:30', `hora="${guardada?.['hora'] ?? ''}"`);
      expect('la reserva guardada tiene la mesa', String(guardada?.['mesa'] ?? '') === '9', `mesa="${guardada?.['mesa'] ?? ''}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-reservation-form-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(600);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
