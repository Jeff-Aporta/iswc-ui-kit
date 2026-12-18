// @contexto INDICE.md · agents/skills/README.md
// shift-prices.test.ts — e2e de `<iswc-shift-prices>`: el componente lista las reglas de precio por turno o
// franja, avisa de las que se solapan y, al aplicar una, calcula el total que queda. La página de prueba es
// `view/shift-prices/index.html`: siembra las reglas con el motor de DER (la base de datos del navegador).
//
//   W-SPE-01  la pagina lista las reglas con su ambito y su valor.
//   W-SPE-02  las reglas que se solapan se avisan (la lista y el registro).
//   W-SPE-03  aplicar una regla calcula el total que queda.
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/shift-prices/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Las filas de la lista de reglas (el identificador, el nombre, la ambito, el valor y el aviso de solape). */
async function filas(selector: string): Promise<{ id: string; nombre: string; ambito: string; valor: string; solape: boolean; pulsado: string }[]> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = el?.shadowRoot;
    if (!sombra) return [];
    return Array.from(sombra.querySelectorAll('.fila[data-id]')).map((f) => ({
      id: f.getAttribute('data-id') ?? '',
      nombre: f.querySelector('.nombre')?.textContent?.trim() ?? '',
      ambito: f.querySelector('.ambito')?.textContent?.trim() ?? '',
      valor: f.querySelector('.valor')?.textContent?.trim() ?? '',
      solape: (f.querySelector('.solape')?.textContent?.trim() ?? '') !== '',
      pulsado: f.querySelector('.regla')?.getAttribute('aria-pressed') ?? '',
    }));
  }, selector);
}

/** El resumen del componente (el importe, la regla aplicada y el total). */
async function resumen(selector: string): Promise<{ base: string; regla: string; total: string }> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = el?.shadowRoot;
    const dd = (nombre: string) => sombra?.querySelector(`dd[data-${nombre}]`)?.getAttribute(`data-${nombre}`) ?? '';
    return {
      base: dd('base'),
      regla: dd('rule'),
      total: dd('total'),
    };
  }, selector);
}

/** Las anotaciones del registro de la pagina. */
async function registro(): Promise<string[]> {
  return pagina!.evaluate(() => Array.from(document.querySelectorAll('#log li')).map((li) => li.textContent ?? ''));
}

export default definirPruebas([
  {
    nombre: 'W-SPE-01 la pagina lista las reglas con su ambito y su valor',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await filas('#principal');
      expect('hay cinco reglas en la lista', lista.length === 5, `filas=${lista.length}`);
      const happy = lista.find((f) => f.id === 'P-HH');
      expect('la regla del happy hour sale en la lista', happy != null, `filas=${lista.map((f) => f.id).join(',')}`);
      expect('la regla trae su nombre', happy?.nombre === 'Happy hour', `nombre="${happy?.nombre ?? ''}"`);
      expect('la ambito dice la franja', (happy?.ambito ?? '').includes('16:00') && (happy?.ambito ?? '').includes('18:00'), `ambito="${happy?.ambito ?? ''}"`);
      expect('el valor dice el porcentaje', (happy?.valor ?? '').includes('20'), `valor="${happy?.valor ?? ''}"`);
      const consumo = lista.find((f) => f.id === 'P-T1');
      expect('la regla del turno dice el turno', (consumo?.ambito ?? '').includes('T1'), `ambito="${consumo?.ambito ?? ''}"`);
      expect('la regla del turno dice el precio', (consumo?.valor ?? '').includes('45.000'), `valor="${consumo?.valor ?? ''}"`);
    },
  },
  {
    nombre: 'W-SPE-02 las reglas que se solapan se avisan (la lista y el registro)',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await filas('#principal');
      const happy = lista.find((f) => f.id === 'P-HH');
      const happyLargo = lista.find((f) => f.id === 'P-HH2');
      const consumo = lista.find((f) => f.id === 'P-T1');
      const vencida = lista.find((f) => f.id === 'P-VIEJA');
      expect('las dos franjas que se tocan se avisan', happy?.solape === true && happyLargo?.solape === true, `happy=${happy?.solape} largo=${happyLargo?.solape}`);
      expect('las dos reglas del mismo turno se avisan', consumo?.solape === true, `solape=${consumo?.solape}`);
      expect('la regla que no se solapa no se avisa', vencida?.solape === false, `solape=${vencida?.solape}`);
      const log = await registro();
      expect('el registro anota el solape', log.some((linea) => linea.includes('solape: 6')), `log="${log.join(' | ')}"`);
      const aviso = await pagina!.evaluate(() => {
        const el = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        return el?.shadowRoot?.querySelector('.aviso')?.textContent?.trim() ?? '';
      });
      expect('el aviso dice cuantas reglas se solapan', aviso.includes('4'), `aviso="${aviso}"`);
    },
  },
  {
    nombre: 'W-SPE-03 aplicar una regla calcula el total que queda',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.evaluate(() => {
        const el = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const boton = el?.shadowRoot?.querySelector('.fila[data-id="P-T1"] .regla') as HTMLButtonElement | null;
        boton?.click();
      });
      await pagina!.waitForTimeout(400);
      const antes = await resumen('#principal');
      expect('el importe base es el que se cobra', antes.base === '50000', `base="${antes.base}"`);
      expect('la regla aplicada es la del turno', antes.regla === 'P-T1', `regla="${antes.regla}"`);
      expect('el total es el precio de la regla', antes.total === '45000', `total="${antes.total}"`);
      const lista = await filas('#principal');
      const consumo = lista.find((f) => f.id === 'P-T1');
      expect('el boton de la regla aplicada sale pulsado', consumo?.pulsado === 'true', `pulsado="${consumo?.pulsado ?? ''}"`);
      const log = await registro();
      expect('el registro anota la regla aplicada', log.some((linea) => linea.includes('aplica: P-T1') && linea.includes('45000')), `log="${log.join(' | ')}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-shift-prices-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(500);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
