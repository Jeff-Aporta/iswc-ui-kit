// @contexto INDICE.md · agents/skills/README.md
// segment-picker.test.ts — e2e de `<iswc-segment-picker>`: el selector de audiencia (grupo, segmento o no inclusivo)
// con el criterio a la vista. La página de prueba es `view/segment-picker/index.html`: siembra los grupos de
// clientes y los segmentos con el motor de DER.
//
//   W-SPE-01  la pieza ofrece los tres criterios y enseña el criterio a la vista.
//   W-SPE-02  elegir un grupo deja la audiencia en la pieza y avisa (el evento del componente).
//   W-SPE-03  con el criterio de segmento se ven los segmentos y SU criterio.
//   W-SPE-04  el criterio «no inclusivo» no incluye a nadie.
//   W-SPE-05  la pieza sin base de datos se pinta con las propiedades.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/segment-picker/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** El estado del selector (el criterio, las cuentas y la audiencia elegida). */
async function estado(selector: string): Promise<{
  criterio: string;
  grupos: number;
  segmentos: number;
  value: string;
  seleccion: { type: string; id: string; name: string; criterion: string } | null;
}> {
  return pagina!.evaluate((sel) => {
    const pieza = document.querySelector(sel) as (HTMLElement & {
      shadowRoot: ShadowRoot | null;
      criterion?: string;
      groupCount?: number;
      segmentCount?: number;
      value?: string;
      selection?: { type: string; id: string; name: string; criterion: string } | null;
    }) | null;
    return {
      criterio: pieza?.criterion ?? '',
      grupos: pieza?.groupCount ?? 0,
      segmentos: pieza?.segmentCount ?? 0,
      value: pieza?.value ?? '',
      seleccion: pieza?.selection ?? null,
    };
  }, selector);
}

/** El texto visible de un selector dentro del shadow (los nodos ocultos no cuentan). */
async function texto(selector: string, clase: string): Promise<string> {
  return pagina!.evaluate((args) => {
    const pieza = document.querySelector(args.selector) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodo = pieza?.shadowRoot?.querySelector(args.clase) as HTMLElement | null;
    if (!nodo || nodo.hidden) return '';
    return nodo.textContent?.trim() ?? '';
  }, { selector, clase });
}

/** Elige un criterio (un radio del grupo de criterios). */
async function elegirCriterio(selector: string, valor: string): Promise<boolean> {
  return pagina!.evaluate(async (args) => {
    const pieza = document.querySelector(args.selector) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const input = pieza?.shadowRoot?.querySelector(`input[name="criterio"][value="${args.valor}"]`) as HTMLInputElement | null;
    if (!input) return false;
    input.click();
    await pieza.actualizacionCompleta;
    return true;
  }, { selector, valor });
}

/** Elige una opcion de la lista (un radio de la audiencia). */
async function elegirOpcion(selector: string, valor: string): Promise<boolean> {
  return pagina!.evaluate(async (args) => {
    const pieza = document.querySelector(args.selector) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const input = pieza?.shadowRoot?.querySelector(`input[name="audiencia"][value="${args.valor}"]`) as HTMLInputElement | null;
    if (!input) return false;
    input.click();
    await pieza.actualizacionCompleta;
    return true;
  }, { selector, valor });
}

/** Cuantas opciones tiene la lista. */
async function opciones(selector: string): Promise<string[]> {
  return pagina!.evaluate((sel) => {
    const pieza = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    return Array.from(pieza?.shadowRoot?.querySelectorAll('li.option') ?? []).map((li) => li.getAttribute('data-id') ?? '');
  }, selector);
}

/** Las anotaciones del registro de la pagina. */
async function registro(): Promise<string[]> {
  return pagina!.evaluate(() => Array.from(document.querySelectorAll('#log li')).map((li) => li.textContent ?? ''));
}

export default definirPruebas([
  {
    nombre: 'W-SPE-01 la pieza ofrece los tres criterios y enseña el criterio a la vista',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.waitForTimeout(300);
      const criterios = await pagina!.evaluate(() => {
        const pieza = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        return Array.from(pieza?.shadowRoot?.querySelectorAll('input[name="criterio"]') ?? []).map((input) => (input as HTMLInputElement).value);
      });
      expect('la pieza ofrece los tres criterios', criterios.length === 3, `criterios=${criterios.join(',')}`);
      expect('esta el grupo', criterios.includes('grupo'), `criterios=${criterios.join(',')}`);
      expect('esta el segmento', criterios.includes('segmento'), `criterios=${criterios.join(',')}`);
      expect('esta el no inclusivo', criterios.includes('no-inclusivo'), `criterios=${criterios.join(',')}`);
      const linea = await texto('#principal', '.criterion');
      expect('el criterio a la vista se lee', linea.toLowerCase().includes('criterio'), `linea="${linea}"`);
      const ficha = await estado('#principal');
      expect('la pieza leyo los tres grupos', ficha.grupos === 3, `grupos=${ficha.grupos}`);
      expect('la pieza leyo los tres segmentos', ficha.segmentos === 3, `segmentos=${ficha.segmentos}`);
      const opcionesDeLaLista = await opciones('#principal');
      expect('la lista muestra los grupos', opcionesDeLaLista.length === 3, `opciones=${opcionesDeLaLista.length}`);
    },
  },
  {
    nombre: 'W-SPE-02 elegir un grupo deja la audiencia en la pieza y avisa (el evento del componente)',
    categoria: 'what',
    async correr({ expect }) {
      expect('se elige el grupo VIP', await elegirOpcion('#principal', 'G-2'), 'no sale el boton del grupo');
      const ficha = await estado('#principal');
      expect('la pieza guarda el id elegido', ficha.value === 'G-2', `value="${ficha.value}"`);
      expect('la audiencia es el grupo', ficha.seleccion?.type === 'grupo', `tipo="${ficha.seleccion?.type ?? ''}"`);
      expect('la audiencia trae su nombre', ficha.seleccion?.name === 'VIP', `nombre="${ficha.seleccion?.name ?? ''}"`);
      const linea = await texto('#principal', '.criterion');
      expect('el criterio del grupo queda a la vista', linea.includes('Gastaron'), `linea="${linea}"`);
      let log = await registro();
      for (let i = 0; i < 60 && !(log.some((l) => l.includes('cargado: grupos 3')) && log.some((l) => l.includes('audiencia: grupo'))); i++) {
        await pagina!.waitForTimeout(250);
        log = await registro();
      }
      expect('el registro anota la audiencia', log.some((linea) => linea.includes('audiencia: grupo') && linea.includes('VIP')), `log="${log.join(' | ')}"`);
      expect('el registro anota la carga', log.some((linea) => linea.includes('cargado: grupos 3')), `log="${log.join(' | ')}"`);
    },
  },
  {
    nombre: 'W-SPE-03 con el criterio de segmento se ven los segmentos y SU criterio',
    categoria: 'what',
    async correr({ expect }) {
      expect('se elige el criterio de segmento', await elegirCriterio('#porSegmento', 'segmento'), 'no sale el criterio de segmento');
      const lista = await opciones('#porSegmento');
      expect('la lista muestra los segmentos', lista.length === 3, `opciones=${lista.length}`);
      expect('se elige el segmento de compra alta', await elegirOpcion('#porSegmento', 'S-1'), 'no sale el boton del segmento');
      const ficha = await estado('#porSegmento');
      expect('la pieza guarda el id del segmento', ficha.value === 'S-1', `value="${ficha.value}"`);
      expect('la audiencia es el segmento', ficha.seleccion?.type === 'segmento', `tipo="${ficha.seleccion?.type ?? ''}"`);
      const linea = await texto('#porSegmento', '.criterion');
      expect('el criterio del segmento queda a la vista', linea.includes('3 o más visitas'), `linea="${linea}"`);
      const criterioDeLaOpcion = await texto('#porSegmento', '.option-criterion');
      expect('cada segmento enseña su criterio', criterioDeLaOpcion.includes('visitas'), `criterio="${criterioDeLaOpcion}"`);
    },
  },
  {
    nombre: 'W-SPE-04 el criterio «no inclusivo» no incluye a nadie',
    categoria: 'what',
    async correr({ expect }) {
      expect('se elige el criterio no inclusivo', await elegirCriterio('#nada', 'no-inclusivo'), 'no sale el criterio no inclusivo');
      const lista = await opciones('#nada');
      expect('la audiencia que no incluye a nadie no tiene lista', lista.length === 0, `opciones=${lista.length}`);
      const aviso = await texto('#nada', '.note');
      expect('la pieza avisa que no incluye a nadie', aviso.toLowerCase().includes('no incluye a nadie'), `aviso="${aviso}"`);
      const ficha = await estado('#nada');
      expect('la audiencia es la que no incluye a nadie', ficha.seleccion?.type === 'no-inclusivo', `tipo="${ficha.seleccion?.type ?? ''}"`);
      const vacio = await pagina!.evaluate(() => {
        const pieza = document.querySelector('#nada') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        return pieza?.matches(':state(no-inclusivo)') ?? false;
      });
      expect('la pieza marca el estado no inclusivo', vacio, 'no marca el estado');
    },
  },
  {
    nombre: 'W-SPE-05 la pieza sin base de datos se pinta con las propiedades',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.waitForTimeout(200);
      const ficha = await estado('#propiedades');
      expect('la pieza muestra el grupo de las propiedades', ficha.grupos === 1, `grupos=${ficha.grupos}`);
      expect('la pieza muestra el segmento de las propiedades', ficha.segmentos === 1, `segmentos=${ficha.segmentos}`);
      const lista = await opciones('#propiedades');
      expect('la lista sale de las propiedades', lista.length === 1 && lista[0] === 'G-9', `opciones=${lista.join(',')}`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-segment-picker-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(500);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
