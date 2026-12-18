// @contexto INDICE.md · agents/skills/README.md
// courier-list.test.ts — e2e de `<iswc-courier-list>`: la lista pinta los repartidores con su estado, su carga
// asignada y su último punto, los ordena y filtra por estado, avisa cuando no hay repartidores y avisa cuando se
// elige uno. La página de prueba es `view/courier-list/index.html`: siembra los repartidores con el motor de DER
// (la base de datos del navegador).
//
//   W-CLE-01  la pagina pinta los repartidores con su estado, su carga y su ultimo punto.
//   W-CLE-02  los libres van primero (y el que mas carga va antes).
//   W-CLE-03  la lista filtrada por estado solo muestra ese estado.
//   W-CLE-04  la lista sin repartidores avisa.
//   W-CLE-05  elegir un repartidor avisa (iswc-courier-select).
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/courier-list/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Las filas de una lista (el repartidor, su estado, su carga y su ultimo punto). */
async function filas(selector: string): Promise<{ id: string; nombre: string; estado: string; carga: string; ultimoPunto: string; ago: string }[]> {
  return pagina!.evaluate((sel) => {
    const lista = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = lista?.shadowRoot;
    if (!sombra) return [];
    return Array.from(sombra.querySelectorAll('.courier')).map((f) => ({
      id: f.getAttribute('data-courier') ?? '',
      nombre: f.querySelector('.name')?.textContent?.trim() ?? '',
      estado: f.getAttribute('data-state') ?? '',
      carga: f.querySelector('.load-value')?.textContent?.trim() ?? '',
      ultimoPunto: f.querySelector('.last-point-value')?.textContent?.trim() ?? '',
      ago: f.querySelector('.ago')?.textContent?.trim() ?? '',
    }));
  }, selector);
}

/** Las anotaciones del registro de la pagina. */
async function registro(): Promise<string[]> {
  return pagina!.evaluate(() => Array.from(document.querySelectorAll('#log li')).map((li) => li.textContent ?? ''));
}

export default definirPruebas([
  {
    nombre: 'W-CLE-01 la pagina pinta los repartidores con su estado, su carga y su ultimo punto',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await filas('#principal');
      expect('están los cuatro repartidores', lista.length === 4, `filas=${lista.length}`);
      const rosa = lista.find((f) => f.id === 'R-1');
      expect('el repartidor sale con su nombre', rosa?.nombre === 'Rosa', `nombre="${rosa?.nombre ?? ''}"`);
      expect('el repartidor sale con su estado', rosa?.estado === 'available', `estado="${rosa?.estado ?? ''}"`);
      expect('el repartidor sale con su carga', (rosa?.carga ?? '').includes('2'), `carga="${rosa?.carga ?? ''}"`);
      expect('el repartidor sale con su ultimo punto', (rosa?.ultimoPunto ?? '').includes('Cra 45 # 12-30'), `punto="${rosa?.ultimoPunto ?? ''}"`);
      expect('el ultimo punto dice hace cuanto', (rosa?.ago ?? '').includes('hace'), `ago="${rosa?.ago ?? ''}"`);
      const jordan = lista.find((f) => f.id === 'R-2');
      expect('el repartidor ocupado sale con su estado', jordan?.estado === 'busy', `estado="${jordan?.estado ?? ''}"`);
      const nena = lista.find((f) => f.id === 'R-4');
      expect('el repartidor fuera de linea sale con su estado', nena?.estado === 'offline', `estado="${nena?.estado ?? ''}"`);
    },
  },
  {
    nombre: 'W-CLE-02 los libres van primero (y el que mas carga va antes)',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await filas('#principal');
      expect('el primero es un repartidor libre', lista[0]?.estado === 'available', `estado="${lista[0]?.estado ?? ''}"`);
      expect('el ultimo es el que esta fuera de linea', lista[3]?.estado === 'offline', `estado="${lista[3]?.estado ?? ''}"`);
      const libres = lista.filter((f) => f.estado === 'available');
      expect('hay un repartidor libre', libres.length === 1, `libres=${libres.length}`);
    },
  },
  {
    nombre: 'W-CLE-03 la lista filtrada por estado solo muestra ese estado',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await filas('#libres');
      expect('solo sale el repartidor libre', lista.length === 1, `filas=${lista.length}`);
      expect('el repartidor que sale es el libre', lista[0]?.id === 'L-1', `id="${lista[0]?.id ?? ''}"`);
      expect('el repartidor ocupado no sale', !lista.some((f) => f.id === 'L-2'), `ids=${lista.map((f) => f.id).join(',')}`);
    },
  },
  {
    nombre: 'W-CLE-04 la lista sin repartidores avisa',
    categoria: 'what',
    async correr({ expect }) {
      const aviso = await pagina!.evaluate(() => {
        const lista = document.querySelector('#vacio') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const sombra = lista?.shadowRoot;
        const nodo = sombra?.querySelector('.empty') as HTMLElement | null;
        return { oculto: nodo?.hidden ?? true, texto: nodo?.textContent?.trim() ?? '' };
      });
      expect('la lista vacía avisa', aviso.oculto === false && aviso.texto.length > 0, `texto="${aviso.texto}"`);
    },
  },
  {
    nombre: 'W-CLE-05 elegir un repartidor avisa (iswc-courier-select)',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.evaluate(() => {
        const lista = document.querySelector('#props') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const boton = lista?.shadowRoot?.querySelector('.courier[data-courier="P-1"] .pick') as HTMLButtonElement | null;
        boton?.click();
      });
      await pagina!.waitForTimeout(300);
      const log = await registro();
      expect('el registro anota la elección', log.some((linea) => linea.includes('elegido: P-1')), `log="${log.join(' | ')}"`);
      expect('el registro anota el estado', log.some((linea) => linea.includes('elegido: P-1') && linea.includes('available')), `log="${log.join(' | ')}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-courier-list-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(500);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
