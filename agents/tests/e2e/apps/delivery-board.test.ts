// @contexto INDICE.md · agents/skills/README.md
// delivery-board.test.ts — e2e de `<iswc-delivery-board>`: la bandeja pinta una columna por estado con los
// pedidos y su canal, el botón de «Aceptar» mueve el pedido y lo guarda en la base de datos, y el pedido que
// llega se acepta solo. La página de prueba es `view/delivery-board/index.html`: siembra los pedidos con el
// motor de DER (la base de datos del navegador).
//
//   W-DBE-01  la pagina pinta las cuatro columnas con sus pedidos y su canal.
//   W-DBE-02  el boton de aceptar mueve el pedido a «en preparación» y lo guarda en la base de datos.
//   W-DBE-03  un pedido que llega se acepta solo (aceptación automática).
//   W-DBE-04  la bandeja filtrada por canal solo muestra ese canal.
//   W-DBE-05  la bandeja sin pedidos avisa.
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/delivery-board/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Las columnas de una bandeja (el nombre del estado y su contador). */
async function columnas(selector: string): Promise<{ titulo: string; cuenta: string }[]> {
  return pagina!.evaluate((sel) => {
    const bandeja = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = bandeja?.shadowRoot;
    if (!sombra) return [];
    return Array.from(sombra.querySelectorAll('.column')).map((c) => ({
      titulo: c.querySelector('.column-title')?.textContent?.trim() ?? '',
      cuenta: c.querySelector('.count')?.textContent?.trim() ?? '',
    }));
  }, selector);
}

/** Las tarjetas de una bandeja (el pedido, su canal y su cronómetro). */
async function tarjetas(selector: string): Promise<{ pedido: string; canal: string; cronometro: string; estado: string }[]> {
  return pagina!.evaluate((sel) => {
    const bandeja = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = bandeja?.shadowRoot;
    if (!sombra) return [];
    return Array.from(sombra.querySelectorAll('.card')).map((c) => ({
      pedido: c.getAttribute('data-order') ?? '',
      canal: c.querySelector('.channel')?.textContent?.trim() ?? '',
      cronometro: c.querySelector('.timer')?.textContent?.trim() ?? '',
      estado: c.getAttribute('data-state') ?? '',
    }));
  }, selector);
}

/** El estado de un pedido en la base de datos del navegador. */
async function estadoEnLaBase(id: string): Promise<string> {
  return pagina!.evaluate(async (pedido) => {
    const pedidos = await (globalThis as unknown as { leerPedidosDelivery: () => Promise<{ id: string; estado: string }[]> }).leerPedidosDelivery();
    return pedidos.find((p) => p.id === pedido)?.estado ?? '';
  }, id);
}

/** Las anotaciones del registro de la página. */
async function registro(): Promise<string[]> {
  return pagina!.evaluate(() => Array.from(document.querySelectorAll('#log li')).map((li) => li.textContent ?? ''));
}

export default definirPruebas([
  {
    nombre: 'W-DBE-01 la pagina pinta las cuatro columnas con sus pedidos y su canal',
    categoria: 'what',
    async correr({ expect }) {
      const cols = await columnas('#principal');
      expect('hay cuatro columnas', cols.length === 4, `columnas=${cols.length}`);
      expect('la primera columna es recibido', cols[0]?.titulo === 'Recibido', `titulo="${cols[0]?.titulo ?? ''}"`);
      expect('la segunda columna es en preparación', cols[1]?.titulo === 'En preparación', `titulo="${cols[1]?.titulo ?? ''}"`);
      expect('la tercera columna es en camino', cols[2]?.titulo === 'En camino', `titulo="${cols[2]?.titulo ?? ''}"`);
      expect('la cuarta columna es entregado', cols[3]?.titulo === 'Entregado', `titulo="${cols[3]?.titulo ?? ''}"`);
      expect('la columna de recibido tiene un pedido', cols[0]?.cuenta === '1', `cuenta="${cols[0]?.cuenta ?? ''}"`);
      expect('la columna de entregado tiene un pedido', cols[3]?.cuenta === '1', `cuenta="${cols[3]?.cuenta ?? ''}"`);
      const lista = await tarjetas('#principal');
      expect('están los cuatro pedidos', lista.length === 4, `tarjetas=${lista.length}`);
      const recibido = lista.find((t) => t.pedido === 'D-1001');
      expect('el pedido recibido sale en su columna', recibido?.estado === 'received', `estado="${recibido?.estado ?? ''}"`);
      expect('el pedido trae su canal', recibido?.canal === 'Web', `canal="${recibido?.canal ?? ''}"`);
      expect('el pedido trae su cronómetro', (recibido?.cronometro ?? '').startsWith('0'), `cronometro="${recibido?.cronometro ?? ''}"`);
      const entregado = lista.find((t) => t.pedido === 'D-1004');
      expect('el pedido entregado sale entregado', entregado?.estado === 'delivered', `estado="${entregado?.estado ?? ''}"`);
    },
  },
  {
    nombre: 'W-DBE-02 el boton de aceptar mueve el pedido a «en preparación» y lo guarda en la base de datos',
    categoria: 'what',
    async correr({ expect }) {
      // La prueba es idempotente: si el pedido ya está aceptado (un reintento), se repone en «recibido».
      if ((await estadoEnLaBase('D-1001')) !== 'recibido') {
        await pagina!.evaluate(async () => {
          await (globalThis as unknown as { reponerPedidoDelivery: (id: string, cambios: unknown) => Promise<void> }).reponerPedidoDelivery('D-1001', { estado: 'recibido', aceptadoEn: '' });
        });
        await pagina!.waitForTimeout(7000);
      }
      const antes = await tarjetas('#principal');
      expect('el pedido está en recibido antes', antes.some((t) => t.pedido === 'D-1001' && t.estado === 'received'), `estados=${antes.map((t) => t.estado).join(',')}`);
      await pagina!.evaluate(() => {
        const bandeja = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const boton = bandeja?.shadowRoot?.querySelector('.card[data-order="D-1001"] .accept') as HTMLButtonElement | null;
        boton?.click();
      });
      await pagina!.waitForTimeout(800);
      const despues = await tarjetas('#principal');
      expect('el pedido sale de recibido', !despues.some((t) => t.pedido === 'D-1001' && t.estado === 'received'), `estados=${despues.map((t) => t.estado).join(',')}`);
      expect('el pedido pasa a en preparación', despues.some((t) => t.pedido === 'D-1001' && t.estado === 'preparing'), `estados=${despues.map((t) => t.estado).join(',')}`);
      const log = await registro();
      expect('el registro anota la aceptación', log.some((linea) => linea.includes('aceptado: D-1001')), `log="${log.join(' | ')}"`);
      expect('el pedido queda guardado como preparado', (await estadoEnLaBase('D-1001')) === 'preparacion', `estado="${await estadoEnLaBase('D-1001')}"`);
    },
  },
  {
    nombre: 'W-DBE-03 un pedido que llega se acepta solo (aceptación automática)',
    categoria: 'what',
    async correr({ expect }) {
      const id = `D-9${Date.now()}`;
      await pagina!.evaluate(async (pedido) => {
        await (globalThis as unknown as { sembrarPedidoDelivery: (fila: unknown) => Promise<void> }).sembrarPedidoDelivery({
          id: pedido,
          canal: 'App',
          cliente: 'Nueva',
          direccion: 'Cra 9 # 9-09',
          zona: 'Centro',
        });
      }, id);
      await pagina!.waitForFunction(
        (pedido) => Array.from(document.querySelectorAll('#log li')).some((li) => (li.textContent ?? '').includes(`aceptado: ${pedido}`)),
        id,
        { timeout: 20_000 },
      );
      const log = await registro();
      expect('el registro anota la aceptación automática', log.some((linea) => linea.includes(`aceptado: ${id}`) && linea.includes('solo')), `log="${log.join(' | ')}"`);
      expect('el pedido queda guardado como preparado', (await estadoEnLaBase(id)) === 'preparacion', `estado="${await estadoEnLaBase(id)}"`);
      const lista = await tarjetas('#principal');
      expect('el pedido nuevo sale en la columna de preparación', lista.some((t) => t.pedido === id && t.estado === 'preparing'), `estados=${lista.map((t) => t.estado).join(',')}`);
    },
  },
  {
    nombre: 'W-DBE-04 la bandeja filtrada por canal solo muestra ese canal',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await tarjetas('#canal');
      expect('solo sale el pedido del canal', lista.length === 1, `tarjetas=${lista.length}`);
      expect('el pedido es del canal pedido', lista[0]?.canal === 'Web', `canal="${lista[0]?.canal ?? ''}"`);
      expect('el pedido del otro canal no sale', !lista.some((t) => t.pedido === 'D-3002'), `pedidos=${lista.map((t) => t.pedido).join(',')}`);
    },
  },
  {
    nombre: 'W-DBE-05 la bandeja sin pedidos avisa',
    categoria: 'what',
    async correr({ expect }) {
      const aviso = await pagina!.evaluate(() => {
        const bandeja = document.querySelector('#vacio') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const sombra = bandeja?.shadowRoot;
        const nodo = sombra?.querySelector('.empty') as HTMLElement | null;
        return { oculto: nodo?.hidden ?? true, texto: nodo?.textContent?.trim() ?? '' };
      });
      expect('la bandeja vacía avisa', aviso.oculto === false && aviso.texto.length > 0, `texto="${aviso.texto}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-delivery-board-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(500);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
