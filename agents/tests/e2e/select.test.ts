// @contexto INDICE.md · agents/skills/README.md
// select.test.ts — e2e de `<iswc-select>`: la opción seleccionada se marca con el realce (SIN icono de check),
// el panel se abre al ancho del texto más largo sin pasar del tope y el texto largo se envuelve (nunca con
// puntos suspensivos). La página de prueba es `view/select/index.html`.
//
//   W-SEL-E01  la opción seleccionada se marca con el realce y no lleva icono de check.
//   W-SEL-E02  el panel no es más angosto que el disparador ni más ancho que el tope (15.625em).
//   W-SEL-E03  la opción larga se lee entera: se envuelve y no se corta con puntos suspensivos.
//   W-SEL-E04  la opción puede llevar un icono en medio del texto.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/select/index.html', BASE).href;
/** Tope del panel en em del host (el token por defecto del componente). */
const TOPE_EM = 15.625;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

type Fila = {
  valor: string;
  texto: string;
  marcada: boolean;
  /** El color de fondo de la fila (el realce se ve en que NO es transparente). */
  fondo: string;
  conCheck: boolean;
  conIcono: boolean;
  iconoEnMedio: boolean;
  scroll: number;
  cliente: number;
  altoLinea: number;
  alto: number;
  puntos: boolean;
};

type Panel = {
  ancho: number;
  anchoDisparador: number;
  tope: number;
  filas: Fila[];
  titulo: string;
};

/** Abre el select y lee su panel (el listbox vive en el shadow, en el top layer). */
async function abrir(selector: string): Promise<Panel> {
  // El listbox vive en un dialog modal (top layer): si queda abierto, bloquea el clic siguiente.
  await pagina!.keyboard.press('Escape');
  await pagina!.waitForTimeout(150);
  await pagina!.locator(`${selector} .trigger`).click();
  await pagina!.waitForTimeout(300);
  return pagina!.evaluate((sel) => {
    const host = document.querySelector(sel) as HTMLElement;
    const sombra = host.shadowRoot!;
    const lista = sombra.querySelector('.listbox') as HTMLElement;
    const fondoLista = getComputedStyle(lista).backgroundColor;
    const em = parseFloat(getComputedStyle(host).fontSize) || 16;
    const filas = Array.from(lista.querySelectorAll('.option')).map((fila) => {
      const el = fila as HTMLElement;
      const sinMarca = Array.from(lista.querySelectorAll('.option')).filter((f) => f.getAttribute('aria-selected') !== 'true');
      const fondoPlano = sinMarca.length ? getComputedStyle(sinMarca[0] as HTMLElement).backgroundColor : fondoLista;
      const etiqueta = el.querySelector('.option-label') as HTMLElement;
      const estilos = getComputedStyle(etiqueta);
      const icono = etiqueta.querySelector('iswc-icon');
      const nodos = Array.from(etiqueta.childNodes);
      const antesDelIcono = icono ? nodos.slice(0, nodos.indexOf(icono)).map((n) => n.textContent ?? '').join('').trim() : '';
      const despuesDelIcono = icono ? nodos.slice(nodos.indexOf(icono) + 1).map((n) => n.textContent ?? '').join('').trim() : '';
      return {
        valor: el.dataset['index'] ?? '',
        texto: etiqueta.textContent?.trim() ?? '',
        marcada: el.getAttribute('aria-selected') === 'true',
        fondo: getComputedStyle(el).backgroundColor,
        conRealce: getComputedStyle(el).backgroundColor !== fondoPlano,
        conCheck: el.querySelector('iswc-icon[icon="mdi:check"]') != null,
        conIcono: icono != null,
        iconoEnMedio: antesDelIcono.length > 0 && despuesDelIcono.length > 0,
        scroll: etiqueta.scrollWidth,
        cliente: etiqueta.clientWidth,
        altoLinea: parseFloat(estilos.lineHeight) || 16,
        alto: etiqueta.getBoundingClientRect().height,
        puntos: estilos.textOverflow === 'ellipsis' || estilos.whiteSpace === 'nowrap',
      };
    });
    return {
      ancho: lista.getBoundingClientRect().width,
      anchoDisparador: (sombra.querySelector('.base') as HTMLElement).getBoundingClientRect().width,
      tope: 15.625 * em,
      filas,
      titulo: (sombra.querySelector('.trigger') as HTMLElement).getAttribute('title') ?? '',
    };
  }, selector);
}

export default definirPruebas([
  {
    nombre: 'W-SEL-E01 la opcion seleccionada se marca con el realce y no lleva icono de check',
    categoria: 'what',
    async correr({ expect }) {
      const panel = await abrir('#sel');
      expect('el panel pinta las tres opciones', panel.filas.length === 3, `filas=${panel.filas.length}`);
      const conCheck = panel.filas.filter((f) => f.conCheck);
      expect('ninguna opcion lleva el icono de check', conCheck.length === 0, `con check=${conCheck.length}`);
      const marcadas = panel.filas.filter((f) => f.marcada);
      expect('la opcion elegida queda marcada', marcadas.length === 1, `marcadas=${marcadas.length}`);
      expect('la opcion marcada se distingue con el realce', marcadas[0]?.conRealce === true, `realce=${marcadas[0]?.conRealce}`);
      const sinRealce = panel.filas.filter((f) => !f.marcada && f.conRealce);
      expect('las demas opciones no llevan el realce', sinRealce.length === 0, `con realce=${sinRealce.length}`);
      expect('el disparador lleva el texto entero en el title', panel.titulo === 'Oliver Hansen', `titulo="${panel.titulo}"`);
    },
  },
  {
    nombre: 'W-SEL-E02 el panel no es mas angosto que el disparador ni mas ancho que el tope',
    categoria: 'what',
    async correr({ expect }) {
      const panel = await abrir('#corto');
      expect('el panel no es mas angosto que el disparador', panel.ancho >= panel.anchoDisparador - 1, `ancho=${panel.ancho} disparador=${panel.anchoDisparador}`);
      expect('el panel no pasa del tope', panel.ancho <= panel.tope + 1, `ancho=${panel.ancho} tope=${panel.tope}`);
    },
  },
  {
    nombre: 'W-SEL-E03 la opcion larga se lee entera: se envuelve y no se corta con puntos suspensivos',
    categoria: 'what',
    async correr({ expect }) {
      const panel = await abrir('#sel');
      const larga = panel.filas.find((f) => f.texto.startsWith('Una opción con un texto'));
      expect('la opcion larga esta en el panel', larga != null, `filas=${panel.filas.map((f) => f.texto).join(' | ')}`);
      expect('la opcion larga no se corta con puntos suspensivos', larga?.puntos === false, `puntos=${larga?.puntos}`);
      expect('la opcion larga no desborda su caja', (larga?.scroll ?? 0) <= (larga?.cliente ?? 0) + 1, `scroll=${larga?.scroll} cliente=${larga?.cliente}`);
      expect('la opcion larga ocupa mas de una linea', (larga?.alto ?? 0) > (larga?.altoLinea ?? 0) * 1.5, `alto=${larga?.alto} linea=${larga?.altoLinea}`);
      expect('la opcion larga conserva el texto entero', (larga?.texto ?? '').endsWith('varias líneas'), `texto="${larga?.texto ?? ''}"`);
    },
  },
  {
    nombre: 'W-SEL-E04 la opcion puede llevar un icono en medio del texto',
    categoria: 'what',
    async correr({ expect }) {
      const panel = await abrir('#sel');
      const conIcono = panel.filas.find((f) => f.conIcono);
      expect('una opcion lleva icono', conIcono != null, `filas=${panel.filas.map((f) => f.texto).join(' | ')}`);
      expect('el icono esta en medio del texto', conIcono?.iconoEnMedio === true, `texto="${conIcono?.texto ?? ''}"`);
      expect('el texto de la opcion con icono se lee entero', (conIcono?.texto ?? '').includes('Verde'), `texto="${conIcono?.texto ?? ''}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 20_000 });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
