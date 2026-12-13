// @contexto INDICE.md · agents/skills/README.md
// ticket-preview.test.ts — e2e de `<iswc-ticket-preview>`: el ticket pinta la comanda sembrada con sus ítems,
// sus notas y sus totales, pide la impresión y avisa de los dos momentos. La página de prueba es
// `view/ticket-preview/index.html`: siembra las comandas con el motor de DER (la base de datos del navegador).
//
//   W-TPE-01  la pagina pinta la comanda sembrada: los items, sus notas y la cabecera.
//   W-TPE-02  los totales son el subtotal, el descuento, la propina y el total.
//   W-TPE-03  el boton de imprimir pide la impresion y avisa.
//   W-TPE-04  la comanda de la entrega trae solo sus items.
//   W-TPE-05  el ticket vacio avisa y el que no es imprimible no trae el boton.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/ticket-preview/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

type ItemVista = {
  cantidad: string;
  nombre: string;
  comensal: string;
  importe: string;
  nota: string;
};

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Los ítems que se ven en un ticket. */
async function items(selector: string): Promise<ItemVista[]> {
  return pagina!.evaluate((sel) => {
    const ticket = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = ticket?.shadowRoot;
    if (!sombra) return [];
    const filas = Array.from(sombra.querySelectorAll('.item')) as HTMLElement[];
    return filas.map((fila) => ({
      cantidad: fila.querySelector('.item-cantidad')?.textContent?.trim() ?? '',
      nombre: fila.querySelector('.item-texto')?.textContent?.trim() ?? '',
      comensal: fila.querySelector('.item-comensal')?.textContent?.trim() ?? '',
      importe: fila.querySelector('.item-importe')?.textContent?.trim() ?? '',
      nota: '',
    }));
  }, selector);
}

/** Las notas de los ítems (la fila de nota que va debajo). */
async function notas(selector: string): Promise<string[]> {
  return pagina!.evaluate((sel) => {
    const ticket = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = ticket?.shadowRoot;
    if (!sombra) return [];
    return Array.from(sombra.querySelectorAll('.item-nota')).map((n) => n.textContent?.trim() ?? '');
  }, selector);
}

/** Los totales que se ven (el subtotal, el descuento, la propina y el total). */
async function totales(selector: string): Promise<{ subtotal: string; descuento: string; propina: string; total: string }> {
  return pagina!.evaluate((sel) => {
    const ticket = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = ticket?.shadowRoot;
    const texto = (part: string): string => sombra?.querySelector(`[part="${part}"] .total-valor`)?.textContent?.trim() ?? '';
    return { subtotal: texto('subtotal'), descuento: texto('descuento'), propina: texto('propina'), total: texto('total') };
  }, selector);
}

/** La cabecera que se ve (el titulo, la mesa y los comensales). */
async function cabecera(selector: string): Promise<{ titulo: string; texto: string }> {
  return pagina!.evaluate((sel) => {
    const ticket = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = ticket?.shadowRoot;
    return {
      titulo: sombra?.querySelector('[part="titulo"]')?.textContent?.trim() ?? '',
      texto: sombra?.querySelector('[part="datos"]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '',
    };
  }, selector);
}

/** `true` cuando el importe trae el numero (con o sin separador de miles). */
function traeNumero(texto: string, valor: number): boolean {
  return texto.replace(/[^\d]/g, '') === String(valor);
}

export default definirPruebas([
  {
    nombre: 'W-TPE-01 la pagina pinta la comanda sembrada: los items, sus notas y la cabecera',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await items('#principal');
      expect('el ticket pinta los tres items sembrados', lista.length === 3, `items=${lista.length}`);
      expect('el primer item es la bandeja', lista[0]?.nombre === 'Bandeja de mariscos', `nombre="${lista[0]?.nombre ?? ''}"`);
      expect('el item lleva su cantidad', lista[1]?.cantidad === '2', `cantidad="${lista[1]?.cantidad ?? ''}"`);
      expect('el item lleva su comensal', lista[1]?.comensal === 'Luis', `comensal="${lista[1]?.comensal ?? ''}"`);
      const notasItems = await notas('#principal');
      expect('la nota del item se imprime', notasItems.some((n) => n.includes('sin cebolla')), `notas=${JSON.stringify(notasItems)}`);
      const cab = await cabecera('#principal');
      expect('el titulo es la precuenta con su numero', cab.titulo.includes('Precuenta') && cab.titulo.includes('K-1042'), `titulo="${cab.titulo}"`);
      expect('la cabecera trae la mesa', cab.texto.includes('Mesa 7'), `datos="${cab.texto}"`);
      expect('la cabecera trae los comensales', cab.texto.includes('4 comensales'), `datos="${cab.texto}"`);
    },
  },
  {
    nombre: 'W-TPE-02 los totales son el subtotal, el descuento, la propina y el total',
    categoria: 'what',
    async correr({ expect }) {
      const t = await totales('#principal');
      expect('el subtotal es la suma de los items', traeNumero(t.subtotal, 112000), `subtotal="${t.subtotal}"`);
      expect('el descuento es el del item con descuento', traeNumero(t.descuento, 5000), `descuento="${t.descuento}"`);
      expect('la propina es la de la comanda', traeNumero(t.propina, 17000), `propina="${t.propina}"`);
      expect('el total es el subtotal menos el descuento mas la propina', traeNumero(t.total, 124000), `total="${t.total}"`);
    },
  },
  {
    nombre: 'W-TPE-03 el boton de imprimir pide la impresion y avisa',
    categoria: 'what',
    async correr({ expect }) {
      const antes = await pagina!.evaluate(() => (window as unknown as { __impresiones?: number }).__impresiones ?? 0);
      await pagina!.evaluate(() => {
        const ticket = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const boton = ticket?.shadowRoot?.querySelector('.imprimir') as HTMLButtonElement | null;
        boton?.click();
      });
      const despues = await pagina!.evaluate(() => (window as unknown as { __impresiones?: number }).__impresiones ?? 0);
      expect('el boton pide la impresion del navegador', despues === antes + 1, `impresiones=${despues}`);
      const registro = await pagina!.evaluate(() => document.querySelector('#log')?.textContent ?? '');
      expect('el registro anota la impresion', registro.includes('impresión'), `registro="${registro}"`);
    },
  },
  {
    nombre: 'W-TPE-04 la comanda de la entrega trae solo sus items',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await items('#entrega');
      expect('el ticket de la entrega trae un solo item', lista.length === 1, `items=${lista.length}`);
      expect('el item es el de la entrega', lista[0]?.nombre === 'Hamburguesa completa', `nombre="${lista[0]?.nombre ?? ''}"`);
      const cab = await cabecera('#entrega');
      expect('la cabecera es la de la entrega', cab.titulo.includes('K-1043'), `titulo="${cab.titulo}"`);
      const t = await totales('#entrega');
      expect('el total descuenta el ticket entero', traeNumero(t.total, 22000), `total="${t.total}"`);
    },
  },
  {
    nombre: 'W-TPE-05 el ticket vacio avisa y el que no es imprimible no trae el boton',
    categoria: 'what',
    async correr({ expect }) {
      const vacio = await pagina!.evaluate(() => {
        const ticket = document.querySelector('#vacio') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const sombra = ticket?.shadowRoot;
        const aviso = sombra?.querySelector('.vacio') as HTMLElement | null;
        return { oculto: aviso?.hidden ?? true, texto: aviso?.textContent?.trim() ?? '' };
      });
      expect('el ticket vacio avisa', vacio.oculto === false && vacio.texto.length > 0, `texto="${vacio.texto}"`);
      const acciones = await pagina!.evaluate(() => {
        const ticket = document.querySelector('#sin-imprimir') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const acciones = ticket?.shadowRoot?.querySelector('.acciones') as HTMLElement | null;
        return { oculto: acciones?.hidden ?? false, botones: ticket?.shadowRoot?.querySelectorAll('.imprimir').length ?? 0 };
      });
      expect('el ticket no imprimible esconde las acciones', acciones.oculto === true, `oculto=${acciones.oculto}`);
      expect('el ticket imprimible si trae el boton', (await pagina!.evaluate(() => {
        const ticket = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        return ticket?.shadowRoot?.querySelectorAll('.imprimir').length ?? 0;
      })) === 1, 'el ticket principal deberia traer el boton');
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-ticket-preview-ready'), null, { timeout: 20_000 });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
