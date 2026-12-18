// @contexto INDICE.md · agents/skills/README.md
// delivery-zone-map.test.ts — e2e de `<iswc-delivery-zone-map>`: el mapa pinta el polígono de cada zona con su
// tarifa y, al elegir una zona, la dibuja (y avisa con su tarifa). La página de prueba es
// `view/delivery-zone-map/index.html`: siembra las zonas con el motor de DER (la base de datos del navegador).
//
//   W-DZME-01  la pagina pinta los poligonos de las zonas con su tarifa.
//   W-DZME-02  elegir una zona la dibuja (y avisa con su tarifa).
//   W-DZME-03  el mapa sin zonas avisa.
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/delivery-zone-map/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Las zonas que ve un mapa (el polígono, su nombre y su tarifa). */
async function zonas(selector: string): Promise<{ id: string; puntos: string; etiqueta: string }[]> {
  return pagina!.evaluate((sel) => {
    const mapa = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = mapa?.shadowRoot;
    if (!sombra) return [];
    return Array.from(sombra.querySelectorAll('.zona')).map((z) => ({
      id: z.getAttribute('data-zone') ?? '',
      puntos: z.querySelector('.poligono')?.getAttribute('points') ?? '',
      etiqueta: z.querySelector('.etiqueta')?.textContent?.trim() ?? '',
    }));
  }, selector);
}

/** Las filas de la lista de zonas (el nombre, la tarifa y si el botón está pulsado). */
async function filas(selector: string): Promise<{ id: string; nombre: string; tarifa: string; pulsado: string }[]> {
  return pagina!.evaluate((sel) => {
    const mapa = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = mapa?.shadowRoot;
    if (!sombra) return [];
    return Array.from(sombra.querySelectorAll('.fila')).map((f) => ({
      id: f.getAttribute('data-zone') ?? '',
      nombre: f.querySelector('.nombre')?.textContent?.trim() ?? '',
      tarifa: f.querySelector('.tarifa')?.textContent?.trim() ?? '',
      pulsado: f.querySelector('.boton')?.getAttribute('aria-pressed') ?? '',
    }));
  }, selector);
}

/** Las anotaciones del registro de la página. */
async function registro(): Promise<string[]> {
  return pagina!.evaluate(() => Array.from(document.querySelectorAll('#log li')).map((li) => li.textContent ?? ''));
}

export default definirPruebas([
  {
    nombre: 'W-DZME-01 la pagina pinta los poligonos de las zonas con su tarifa',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await zonas('#principal');
      expect('hay cuatro zonas dibujadas', lista.length === 4, `zonas=${lista.length}`);
      const norte = lista.find((z) => z.id === 'Z-NORTE');
      expect('la zona norte sale en el mapa', norte != null, `zonas=${lista.map((z) => z.id).join(',')}`);
      expect('el poligono tiene sus puntos', (norte?.puntos ?? '').includes('10,10'), `puntos="${norte?.puntos ?? ''}"`);
      expect('la etiqueta trae el nombre y la tarifa', (norte?.etiqueta ?? '').includes('Norte') && (norte?.etiqueta ?? '').includes('4.500'), `etiqueta="${norte?.etiqueta ?? ''}"`);
      const listaFilas = await filas('#principal');
      expect('la lista trae las cuatro zonas', listaFilas.length === 4, `filas=${listaFilas.length}`);
      const filaNorte = listaFilas.find((f) => f.id === 'Z-NORTE');
      expect('la fila trae el nombre', filaNorte?.nombre === 'Norte', `nombre="${filaNorte?.nombre ?? ''}"`);
      expect('la fila trae la tarifa', filaNorte?.tarifa.includes('4.500') ?? false, `tarifa="${filaNorte?.tarifa ?? ''}"`);
    },
  },
  {
    nombre: 'W-DZME-02 elegir una zona la dibuja (y avisa con su tarifa)',
    categoria: 'what',
    async correr({ expect }) {
      // La prueba es idempotente: si hay una zona elegida (un reintento), se quita antes de empezar.
      await pagina!.evaluate(() => {
        const mapa = document.querySelector('#principal') as (HTMLElement & { selected?: string }) | null;
        if (mapa) mapa.selected = '';
      });
      await pagina!.waitForTimeout(300);
      const antes = await pagina!.evaluate(() => {
        const mapa = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        return mapa?.shadowRoot?.querySelectorAll('.zona.elegida').length ?? 0;
      });
      expect('al principio no hay ninguna zona elegida', antes === 0, `elegidas=${antes}`);
      await pagina!.evaluate(() => {
        const mapa = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const boton = mapa?.shadowRoot?.querySelector('.fila[data-zone="Z-SUR"] .boton') as HTMLButtonElement | null;
        boton?.click();
      });
      await pagina!.waitForTimeout(500);
      const despues = await zonas('#principal');
      const sur = despues.find((z) => z.id === 'Z-SUR');
      expect('la zona elegida se dibuja', sur != null, `zonas=${despues.map((z) => z.id).join(',')}`);
      const elegida = await pagina!.evaluate(() => {
        const mapa = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const zona = mapa?.shadowRoot?.querySelector('.zona.elegida');
        return zona?.getAttribute('data-zone') ?? '';
      });
      expect('la zona elegida es la que se pinto', elegida === 'Z-SUR', `elegida="${elegida}"`);
      const listaFilas = await filas('#principal');
      const filaSur = listaFilas.find((f) => f.id === 'Z-SUR');
      expect('el boton de la zona elegida sale pulsado', filaSur?.pulsado === 'true', `pulsado="${filaSur?.pulsado ?? ''}"`);
      const log = await registro();
      expect('el registro anota la eleccion', log.some((linea) => linea.includes('zona: Z-SUR') && linea.includes('7000')), `log="${log.join(' | ')}"`);
    },
  },
  {
    nombre: 'W-DZME-03 el mapa sin zonas avisa',
    categoria: 'what',
    async correr({ expect }) {
      const aviso = await pagina!.evaluate(() => {
        const mapa = document.querySelector('#vacio') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const sombra = mapa?.shadowRoot;
        const nodo = sombra?.querySelector('.vacio') as HTMLElement | null;
        return { oculto: nodo?.hidden ?? true, texto: nodo?.textContent?.trim() ?? '' };
      });
      expect('el mapa vacio avisa', aviso.oculto === false && aviso.texto.length > 0, `texto="${aviso.texto}"`);
      const lista = await zonas('#vacio');
      expect('el mapa vacio no dibuja zonas', lista.length === 0, `zonas=${lista.length}`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-delivery-zone-map-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(500);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
