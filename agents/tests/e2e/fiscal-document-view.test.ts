// @contexto INDICE.md · agents/skills/README.md
// fiscal-document-view.test.ts — e2e de `<iswc-fiscal-document-view>`: el componente muestra el documento
// fiscal (el QR, el folio, el CUFE y los datos del emisor) y deja imprimirlo (o reimprimirlo). La pagina de
// prueba es `view/fiscal-document-view/index.html`: siembra los documentos con el motor de DER (la base de
// datos del navegador).
//
//   W-FDVE-01  la pagina muestra el folio, el CUFE y los datos del emisor.
//   W-FDVE-02  el detalle y los totales del documento salen bien.
//   W-FDVE-03  el QR se pinta con el texto del documento.
//   W-FDVE-04  el boton de imprimir avisa (y el documento se puede reimprimir).
//   W-FDVE-05  el documento anulado lo dice y el vacio avisa.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/fiscal-document-view/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Los datos de la hoja de un componente (el folio, el CUFE, el estado y el texto). */
async function hoja(selector: string): Promise<{ folio: string; cufe: string; estado: string; texto: string }> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = el?.shadowRoot;
    const base = sombra?.querySelector('.base');
    return {
      folio: base?.getAttribute('data-folio') ?? '',
      cufe: base?.getAttribute('data-cufe') ?? '',
      estado: base?.getAttribute('data-estado') ?? '',
      texto: base?.textContent?.replace(/\s+/g, ' ').trim() ?? '',
    };
  }, selector);
}

/** Las lineas del detalle de un componente. */
async function lineas(selector: string): Promise<{ id: string; descripcion: string; cantidad: string; valor: string }[]> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = el?.shadowRoot;
    if (!sombra) return [];
    return Array.from(sombra.querySelectorAll('.item[data-id]')).map((fila) => ({
      id: fila.getAttribute('data-id') ?? '',
      descripcion: fila.querySelector('.item-descripcion')?.textContent?.trim() ?? '',
      cantidad: fila.querySelector('.item-cantidad')?.textContent?.trim() ?? '',
      valor: fila.querySelector('.item-valor')?.textContent?.trim() ?? '',
    }));
  }, selector);
}

/** Los totales de un componente (el subtotal, el impuesto y el total). */
async function totales(selector: string): Promise<{ subtotal: string; impuesto: string; total: string }> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = el?.shadowRoot;
    const dd = (nombre: string) => sombra?.querySelector(`[data-${nombre}]`)?.getAttribute(`data-${nombre}`) ?? '';
    return {
      subtotal: dd('subtotal'),
      impuesto: dd('impuesto'),
      total: dd('total'),
    };
  }, selector);
}

/** El texto de una parte del shadow (por su clase). */
async function textoDe(selector: string, clase: string): Promise<string> {
  return pagina!.evaluate(([sel, cls]) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    return el?.shadowRoot?.querySelector(cls as string)?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }, [selector, clase]);
}

/** El QR de un componente (el texto que codifica y si el SVG ya salio). */
async function qr(selector: string): Promise<{ valor: string; svg: boolean }> {
  // El generador del QR se carga por CDN (asíncrono): se espera a que el SVG aparezca en vez de
  // mirar de golpe (la prueba era intermitente según cuánto tardase el CDN).
  await pagina!.waitForFunction((sel) => {
    const el = document.querySelector(sel as string) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const codigo = el?.shadowRoot?.querySelector('iswc-qrcode') as (HTMLElement & { shadowRoot?: ShadowRoot | null }) | null;
    return !!codigo?.shadowRoot?.querySelector('svg');
  }, selector, { timeout: 20_000 }).catch(() => undefined);
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const codigo = el?.shadowRoot?.querySelector('iswc-qrcode') as (HTMLElement & { shadowRoot?: ShadowRoot | null }) | null;
    return {
      valor: codigo?.getAttribute('value') ?? '',
      svg: Boolean(codigo?.shadowRoot?.querySelector('svg')),
    };
  }, selector);
}

/** Las anotaciones del registro de la pagina. */
async function registro(): Promise<string[]> {
  return pagina!.evaluate(() => Array.from(document.querySelectorAll('#log li')).map((li) => li.textContent ?? ''));
}

export default definirPruebas([
  {
    nombre: 'W-FDVE-01 la pagina muestra el folio, el CUFE y los datos del emisor',
    categoria: 'what',
    async correr({ expect }) {
      const datos = await hoja('#principal');
      expect('el folio es el de la base', datos.folio === 'F-001', `folio="${datos.folio}"`);
      expect('el CUFE es el de la base', datos.cufe === 'CUFE-1234-ABCD-5678', `cufe="${datos.cufe}"`);
      expect('el estado es el de la base', datos.estado === 'emitido', `estado="${datos.estado}"`);
      expect('sale el nombre del emisor', datos.texto.includes('Restaurante La Mesa'), `texto="${datos.texto}"`);
      expect('sale el NIT del emisor', datos.texto.includes('900123456-1'), `texto="${datos.texto}"`);
      expect('sale el nombre del receptor', datos.texto.includes('Ana Lopez'), `texto="${datos.texto}"`);
    },
  },
  {
    nombre: 'W-FDVE-02 el detalle y los totales del documento salen bien',
    categoria: 'what',
    async correr({ expect }) {
      const items = await lineas('#principal');
      expect('hay dos lineas', items.length === 2, `lineas=${items.length}`);
      expect('la primera linea es el almuerzo', items[0]?.descripcion === 'Almuerzo del dia', `descripcion="${items[0]?.descripcion ?? ''}"`);
      expect('la cantidad de la linea sale', items[0]?.cantidad === '2', `cantidad="${items[0]?.cantidad ?? ''}"`);
      const sumas = await totales('#principal');
      expect('el subtotal es la base', sumas.subtotal === '58000', `subtotal="${sumas.subtotal}"`);
      expect('el impuesto es el de las lineas', sumas.impuesto === '25080', `impuesto="${sumas.impuesto}"`);
      expect('el total es la base mas el impuesto', sumas.total === '83080', `total="${sumas.total}"`);
    },
  },
  {
    nombre: 'W-FDVE-03 el QR se pinta con el texto del documento',
    categoria: 'what',
    async correr({ expect }) {
      const codigo = await qr('#principal');
      expect('el QR codifica el XML del documento', codigo.valor === 'https://ejemplo.test/xml/F-001.xml', `valor="${codigo.valor}"`);
      expect('el QR dibuja su SVG', codigo.svg === true, 'svg');
      const caption = await textoDe('#principal', '.qr-caption');
      expect('el CUFE va escrito bajo el QR', caption.includes('CUFE-1234-ABCD-5678'), `caption="${caption}"`);
    },
  },
  {
    nombre: 'W-FDVE-04 el boton de imprimir avisa (y el documento se puede reimprimir)',
    categoria: 'what',
    async correr({ expect }) {
      const pulsar = async () => {
        await pagina!.evaluate(() => {
          const el = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
          const boton = el?.shadowRoot?.querySelector('.imprimir') as HTMLButtonElement | null;
          boton?.click();
        });
        await pagina!.waitForTimeout(300);
      };
      await pulsar();
      let log = await registro();
      expect('el registro anota la impresion', log.some((linea) => linea.includes('imprime: F-001')), `log="${log.join(' | ')}"`);
      await pulsar();
      log = await registro();
      expect('el documento se puede reimprimir', log.filter((linea) => linea.includes('imprime: F-001')).length === 2, `log="${log.join(' | ')}"`);
    },
  },
  {
    nombre: 'W-FDVE-05 el documento anulado lo dice y el vacio avisa',
    categoria: 'what',
    async correr({ expect }) {
      const anulado = await hoja('#anulado');
      expect('el folio es el del documento anulado', anulado.folio === 'F-002', `folio="${anulado.folio}"`);
      expect('el estado es anulado', anulado.estado === 'anulado', `estado="${anulado.estado}"`);
      const aviso = await textoDe('#anulado', '.aviso');
      expect('el aviso dice que esta anulado', aviso.includes('anulado'), `aviso="${aviso}"`);
      const vacio = await textoDe('#vacio', '.vacio');
      expect('el documento que no hay avisa', vacio.includes('No hay documento fiscal'), `vacio="${vacio}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-fiscal-document-view-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(800);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
