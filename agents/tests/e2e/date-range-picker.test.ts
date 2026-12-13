// @contexto INDICE.md · agents/skills/README.md
/**
 * date-range-picker.test.ts — e2e del calendario de rango (`<iswc-date-range-picker>`, Chromium headless).
 *
 * Abre la pagina de testing del componente (`view/date-range-picker/index.html`) y comprueba el GOAL:
 * los meses del rango van en UN scroll continuo (vertical u horizontal), el encabezado del mes queda fijo,
 * aparece el separador de año y el rango se elige entre meses distintos (incluso cruzando el año).
 *
 * El CDN se resuelve con el espejo local del gate (`agents/scripts/gate/e2e/espejo-cdn.ts`): en una maquina
 * sin salida, el kit sale del checkout local, no de la red.
 */
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { type Browser, type Page } from 'playwright';
import { lanzarNavegador } from './navegador.ts';
import { enrutarCdn, prepararEspejo, servirParaLasPruebas } from '../../scripts/gate/e2e/espejo-cdn.ts';

const RAIZ = new URL('../../../', import.meta.url);
const PAGINA = 'view/date-range-picker/index.html';

let navegador: Browser | null = null;
let servidor: { base: string; apagar: () => Promise<void> } | null = null;
let pagina: Page | null = null;

/** Los meses del componente (los de su propio shadow, no los de los calendarios de dentro). */
const meses = async (pag: Page, id: string): Promise<string[]> => pag.evaluate((selector: string) => {
  const el = document.querySelector(selector);
  const sr = el?.shadowRoot;
  if (!sr) return [];
  return [...sr.querySelectorAll('[part="month"]')].map((n) => (n as HTMLElement).dataset.month ?? '');
}, `#${id}`);

/** El encabezado del mes que queda pegado al borde del scroll. */
const encabezado = async (pag: Page, id: string): Promise<string> => pag.evaluate((selector: string) => {
  const el = document.querySelector(selector);
  const sr = el?.shadowRoot;
  const scroll = sr?.querySelector('.scroll');
  if (!sr || !scroll) return '';
  const visible = [...sr.querySelectorAll('[part="month"]')].filter((n) => {
    const head = n.querySelector('[part="month-header"]');
    return head ? head.getBoundingClientRect().bottom > scroll.getBoundingClientRect().top + 2 : false;
  });
  return visible[0]?.querySelector('[part="month-header"]')?.textContent ?? '';
}, `#${id}`);

/** Las barras de navegacion que quedan dentro de los meses (tienen que ser cero). */
const barrasDeNavegacion = async (pag: Page, id: string): Promise<number> => pag.evaluate((selector: string) => {
  const el = document.querySelector(selector);
  const sr = el?.shadowRoot;
  if (!sr) return -1;
  let total = 0;
  for (const picker of sr.querySelectorAll('iswc-date-picker')) {
    for (const nav of picker.shadowRoot?.querySelectorAll('.nav') ?? []) {
      if (nav.getBoundingClientRect().height > 0) total += 1;
    }
  }
  return total;
}, `#${id}`);

export default definirPruebas([
  {
    nombre: 'W-DRP-E2E-01 el rango se ve en un scroll continuo vertical, con el encabezado del mes y el separador de año',
    categoria: 'what',
    timeoutMs: 90000,
    async correr({ expect }) {
      const pag = pagina!;
      const lista = await meses(pag, 'vertical');
      expect('hay meses en el recorrido', lista.length > 10, `meses=${lista.length}`);
      expect('el recorrido va en orden', lista.join(',') === [...lista].sort().join(','), lista.join(','));
      const separadores = await pag.evaluate(() => {
        const el = document.querySelector('#vertical');
        return el?.shadowRoot?.querySelectorAll('.year-sep').length ?? 0;
      });
      expect('hay separadores de año', separadores >= 1, `separadores=${separadores}`);
      const cabeza = await encabezado(pag, 'vertical');
      expect('el encabezado dice el mes y el año', /[a-zá-ú]+\s*\d{4}/i.test(cabeza), `encabezado="${cabeza}"`);
      const barras = await barrasDeNavegacion(pag, 'vertical');
      expect('los meses no traen barra de navegación', barras === 0, `barras=${barras}`);
      const scrolls = await pag.evaluate(() => {
        const el = document.querySelector('#vertical');
        return el?.shadowRoot?.querySelectorAll('.scroll').length ?? 0;
      });
      expect('hay un solo scroll', scrolls === 1, `scrolls=${scrolls}`);
    },
  },
  {
    nombre: 'W-DRP-E2E-02 el scroll vertical se desplaza y avisa del mes a la vista',
    categoria: 'what',
    timeoutMs: 90000,
    async correr({ expect }) {
      const pag = pagina!;
      const antes = await encabezado(pag, 'vertical');
      const avisosAntes = await pag.evaluate(() => document.querySelectorAll('#log li').length);
      await pag.evaluate(() => {
        const el = document.querySelector('#vertical');
        const scroll = el?.shadowRoot?.querySelector('.scroll');
        if (scroll) scroll.scrollTop = scroll.scrollHeight;
      });
      await pag.waitForTimeout(700);
      const despues = await encabezado(pag, 'vertical');
      expect('el mes a la vista cambia al desplazarse', despues !== '' && despues !== antes, `antes="${antes}" despues="${despues}"`);
      const avisosDespues = await pag.evaluate(() => document.querySelectorAll('#log li').length);
      expect('avisa del mes a la vista', avisosDespues > avisosAntes, `avisos=${avisosDespues}/${avisosAntes}`);
    },
  },
  {
    nombre: 'W-DRP-E2E-03 el rango se elige entre meses distintos y cruza el año',
    categoria: 'what',
    timeoutMs: 90000,
    async correr({ expect }) {
      const pag = pagina!;
      await pag.evaluate(() => document.querySelector('#cruza')?.removeAttribute('value'));
      const clicEn = async (iso: string): Promise<void> => {
        await pag.evaluate((fecha: string) => {
          const el = document.querySelector('#cruza');
          (el as (HTMLElement & { scrollToMonth?: (iso: string) => void }) | null)?.scrollToMonth?.(fecha);
        }, iso);
        const mes = iso.slice(0, 7);
        const dia = pag.locator(`#cruza iswc-date-picker[month="${mes}"] button.day[data-iso="${iso}"]`);
        await dia.waitFor({ state: 'visible', timeout: 20000 });
        await dia.click();
        await pag.waitForTimeout(250);
      };
      await clicEn('2026-12-20');
      await clicEn('2027-03-05');
      const valor = await pag.locator('#cruza').getAttribute('value');
      expect('el rango cruza el año', valor === '2026-12-20/2027-03-05', `value=${String(valor)}`);
      const enRango = await pag.evaluate(() => {
        const el = document.querySelector('#cruza');
        return el?.shadowRoot?.querySelectorAll('[part="month"][data-in-range]').length ?? 0;
      });
      expect('los meses del rango se pintan', enRango >= 2, `meses en rango=${enRango}`);
    },
  },
  {
    nombre: 'W-DRP-E2E-04 los límites acotan el rango (min/max corto) y el horizontal va en fila',
    categoria: 'what',
    timeoutMs: 90000,
    async correr({ expect }) {
      const pag = pagina!;
      const corto = await meses(pag, 'corto');
      expect('el rango corto trae dos meses', corto.length === 2, `meses=${corto.join(',')}`);
      expect('son julio y agosto', corto.join(',') === '2026-07,2026-08', corto.join(','));
      const horizontal = await pag.evaluate(() => {
        const el = document.querySelector('#horizontal');
        const sr = el?.shadowRoot;
        const months = sr?.querySelector('.months');
        const scroll = sr?.querySelector('.scroll');
        if (!months || !scroll) return { flex: '', ancho: false };
        return { flex: getComputedStyle(months).flexDirection, ancho: scroll.scrollWidth > scroll.clientWidth };
      });
      expect('el horizontal va en fila', horizontal.flex === 'row', `flex-direction=${horizontal.flex}`);
      expect('el horizontal se desplaza de lado a lado', horizontal.ancho === true, 'no hay recorrido horizontal');
    },
  },
  {
    nombre: 'W-DRP-E2E-05 al abrir, el mes actual queda alineado arriba del recorrido',
    categoria: 'what',
    timeoutMs: 90000,
    async correr({ expect }) {
      const pag = pagina!;
      // La pagina se recarga: el recorrido tiene que abrirse solo, con el mes
      // actual alineado arriba (otra prueba pudo dejar el scroll abajo).
      await pag.reload({ waitUntil: 'load' });
      await pag.waitForSelector('html[data-date-range-picker-ready]', { timeout: 30000 });
      await pag.waitForTimeout(800);
      const visto = await pag.evaluate(() => {
        const el = document.querySelector('#vertical');
        const sr = el?.shadowRoot;
        const scroll = sr?.querySelector('.scroll');
        if (!sr || !scroll) return { mes: '', esperado: '' };
        const arriba = scroll.getBoundingClientRect().top;
        const primero = [...sr.querySelectorAll('[part="month"]')].find((m) => {
          const head = m.querySelector('[part="month-header"]');
          if (!head) return false;
          const r = head.getBoundingClientRect();
          return r.bottom > arriba + 2 && r.top < arriba + 80;
        });
        const hoy = new Date();
        return {
          mes: primero?.getAttribute('data-month') ?? '',
          esperado: `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`,
        };
      });
      expect('el mes visible al abrir es el mes actual', visto.mes === visto.esperado, `mes=${visto.mes} esperado=${visto.esperado}`);
      const alto = await pag.evaluate(() => {
        const el = document.querySelector('#vertical');
        const scroll = el?.shadowRoot?.querySelector('.scroll');
        return scroll ? scroll.clientHeight : 0;
      });
      expect('el recorrido muestra mas de un mes', alto > 320, `alto=${alto}`);
    },
  },
  {
    nombre: 'W-DRP-E2E-06 el tinte del rango va solo en los dias dentro del rango y la banda cruza la separacion',
    categoria: 'what',
    timeoutMs: 90000,
    async correr({ expect }) {
      const pag = pagina!;
      await pag.evaluate(() => {
        const el = document.querySelector('#cruza');
        (el as (HTMLElement & { scrollToMonth?: (iso: string) => void }) | null)?.scrollToMonth?.('2027-01-15');
      });
      await pag.waitForTimeout(600);
      const info = await pag.evaluate(() => {
        const el = document.querySelector('#cruza');
        const sr = el?.shadowRoot;
        const mes = sr?.querySelector('[part="month"][data-month="2027-01"]');
        if (!mes) return null;
        const picker = mes.querySelector('iswc-date-picker');
        const root = picker?.shadowRoot;
        const dias = [...(root?.querySelectorAll('.day[data-in-range]') ?? [])] as HTMLElement[];
        const ultimo = dias[dias.length - 1];
        const banda = ultimo ? getComputedStyle(ultimo, '::before') : null;
        const base = sr?.querySelector('.base');
        const cabeza = mes.querySelector('[part="month-header"]');
        return {
          panel: getComputedStyle(mes).backgroundColor,
          cabecera: cabeza ? getComputedStyle(cabeza).backgroundColor : '',
          fondo: base ? getComputedStyle(base).backgroundColor : '',
          dias: dias.length,
          banda: banda ? banda.backgroundColor : '',
          separacion: banda ? banda.insetInlineStart : '',
        };
      });
      expect('el mes completo en rango esta montado', info !== null, 'no hay mes');
      expect('el panel del mes no esta tintado', info!.panel === 'rgba(0, 0, 0, 0)', `fondo=${info!.panel}`);
      expect('el encabezado del mes no esta tintado', info!.cabecera === info!.fondo, `cabecera=${info!.cabecera} fondo=${info!.fondo}`);
      expect('los dias del rango llevan banda', info!.dias > 25 && info!.banda !== 'rgba(0, 0, 0, 0)', `dias=${info!.dias} banda=${info!.banda}`);
      expect('la banda cruza la separacion entre dias', parseFloat(info!.separacion) < 0, `separacion=${info!.separacion}`);
    },
  },
], {
  antes: async () => {
    // Servidor PROPIO (puerto libre): el del gate puede ser el de otro agente en la misma maquina.
    const espejo = await prepararEspejo();
    const ac = new AbortController();
    const srv = Deno.serve({ port: 0, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, servirParaLasPruebas(espejo, RAIZ.pathname));
    const base = `http://127.0.0.1:${srv.addr.port}/`;
    servidor = { base, apagar: async () => { ac.abort(); await srv.finished.catch(() => {}); } };
    navegador = await lanzarNavegador();
    pagina = await navegador.newPage();
    // Sin red, el CDN se sirve con el espejo local del kit (el mismo SHA pineado).
    if (espejo) await enrutarCdn(pagina, espejo, base);
    const fallos: string[] = [];
    pagina.on('pageerror', (e) => fallos.push(`pageerror: ${e.message}`));
    await pagina.goto(new URL(PAGINA, base).href, { waitUntil: 'load' });
    await pagina.waitForSelector('html[data-date-range-picker-ready]', { timeout: 30000 });
    await pagina.waitForTimeout(500);
    if (fallos.length) throw new Error(fallos.join(' | '));
  },
  despues: async () => {
    await navegador?.close();
    await servidor?.apagar();
  },
});
