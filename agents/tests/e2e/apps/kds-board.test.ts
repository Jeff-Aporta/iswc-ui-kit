// @contexto INDICE.md · agents/skills/README.md
// kds-board.test.ts — e2e de `<iswc-kds-board>`: el tablero pinta una columna por estación con sus comandas,
// el cronómetro, la alerta de retraso y el botón de «listo», y suena el timbre cuando llega un pedido nuevo.
// La página de prueba es `view/kds-board/index.html`: siembra las comandas con el motor de DER (la base de datos
// del navegador).
//
//   W-KBE-01  la pagina pinta una columna por estacion con sus comandas y sus items.
//   W-KBE-02  el cronometro cuenta los minutos y la comanda retrasada avisa.
//   W-KBE-03  el boton de listo saca la comanda de la columna y la guarda en la base de datos.
//   W-KBE-04  un pedido nuevo suena el timbre.
//   W-KBE-05  el tablero sin comandas avisa.
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/kds-board/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Las columnas del tablero (el nombre de cada estación). */
async function columnas(selector: string): Promise<string[]> {
  return pagina!.evaluate((sel) => {
    const tablero = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = tablero?.shadowRoot;
    if (!sombra) return [];
    return Array.from(sombra.querySelectorAll('.column-title')).map((n) => n.textContent?.trim() ?? '');
  }, selector);
}

/** Los tickets de una columna (la comanda, el plato, la cantidad y la nota). */
async function tickets(selector: string, estacion?: string): Promise<{ orden: string; dishes: string; cantidad: string; nota: string; cronometro: string; alerta: string }[]> {
  return pagina!.evaluate(({ sel, est }) => {
    const tablero = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = tablero?.shadowRoot;
    if (!sombra) return [];
    const columnas = Array.from(sombra.querySelectorAll('.column'));
    const columna = est ? columnas.find((c) => c.querySelector('.column-title')?.textContent?.trim() === est) : columnas[0];
    if (!columna) return [];
    return Array.from(columna.querySelectorAll('.ticket')).map((t) => ({
      orden: t.getAttribute('data-order') ?? '',
      dishes: Array.from(t.querySelectorAll('.item-name')).map((n) => n.textContent?.trim() ?? '').join(', '),
      cantidad: t.querySelector('.item-quantity')?.textContent?.trim() ?? '',
      nota: t.querySelector('.item-note')?.textContent?.trim() ?? '',
      cronometro: t.querySelector('.stopwatch')?.textContent?.trim() ?? '',
      alerta: t.querySelector('.alert')?.textContent?.trim() ?? '',
    }));
  }, { sel: selector, est: estacion });
}

/** El registro de la pagina (lo que ve la persona). */
async function registro(): Promise<string> {
  return pagina!.evaluate(() => document.querySelector('#log')?.textContent ?? '');
}

export default definirPruebas([
  {
    nombre: 'W-KBE-01 la pagina pinta una columna por estacion con sus comandas y sus items',
    categoria: 'what',
    async correr({ expect }) {
      const cols = await columnas('#principal');
      expect('hay tres columnas', cols.length === 3, `columnas=${cols.length}`);
      expect('la primera columna es la parrilla', cols[0] === 'Parrilla', `columna="${cols[0] ?? ''}"`);
      expect('la segunda columna es los fritos', cols[1] === 'Fritos', `columna="${cols[1] ?? ''}"`);
      const lista = await tickets('#principal', 'Parrilla');
      expect('la parrilla tiene tres comandas', lista.length === 3, `tickets=${lista.length}`);
      expect('la comanda retrasada esta en la parrilla', lista.some((t) => t.orden === 'K-1042'), `ordenes=${lista.map((t) => t.orden).join(',')}`);
      const lomo = lista.find((t) => t.orden === 'K-1042');
      expect('el ticket trae su plato', lomo?.dishes.includes('Lomo a la parrilla') ?? false, `platos="${lomo?.dishes ?? ''}"`);
      expect('el ticket trae la cantidad', lomo?.cantidad === '2×', `cantidad="${lomo?.cantidad ?? ''}"`);
      expect('el ticket trae la nota de coccion', lomo?.nota.includes('Término medio') ?? false, `nota="${lomo?.nota ?? ''}"`);
    },
  },
  {
    nombre: 'W-KBE-02 el cronometro cuenta los minutos y la comanda retrasada avisa',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await tickets('#principal', 'Parrilla');
      const tarde = lista.find((t) => t.orden === 'K-1042');
      const nueva = lista.find((t) => t.orden === 'K-1043');
      expect('el cronometro de la comanda vieja cuenta doce minutos', tarde?.cronometro.startsWith('12:') ?? false, `cronometro="${tarde?.cronometro ?? ''}"`);
      expect('la comanda vieja avisa del retraso', (tarde?.alerta ?? '').includes('retraso'), `alerta="${tarde?.alerta ?? ''}"`);
      expect('la comanda nueva no avisa', (nueva?.alerta ?? '') === '', `alerta="${nueva?.alerta ?? ''}"`);
      expect('el cronometro de la comanda nueva cuenta dos minutos', nueva?.cronometro.startsWith('02:') ?? false, `cronometro="${nueva?.cronometro ?? ''}"`);
    },
  },
  {
    nombre: 'W-KBE-03 el boton de listo saca la comanda de la columna y la guarda en la base de datos',
    categoria: 'what',
    async correr({ expect }) {
      const antes = await tickets('#principal', 'Parrilla');
      expect('la parrilla tiene tres comandas antes', antes.length === 3, `tickets=${antes.length}`);
      await pagina!.evaluate(() => {
        const tablero = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const ticket = tablero?.shadowRoot?.querySelector('.ticket[data-order="K-1044"]') as HTMLElement | null;
        const boton = ticket?.querySelector('.ready') as HTMLButtonElement | null;
        boton?.click();
      });
      await pagina!.waitForTimeout(600);
      const despues = await tickets('#principal', 'Parrilla');
      expect('la comanda sale de la columna', despues.length === antes.length - 1, `tickets=${despues.length}`);
      expect('la comanda marcada no sale', !despues.some((t) => t.orden === 'K-1044'), `ordenes=${despues.map((t) => t.orden).join(',')}`);
      expect('las otras comandas siguen', despues.some((t) => t.orden === 'K-1042') && despues.some((t) => t.orden === 'K-1043'), `ordenes=${despues.map((t) => t.orden).join(',')}`);
      const log = await registro();
      expect('el registro anota el listo', log.includes('listo: K-1044'), `registro="${log}"`);
      const estado = await pagina!.evaluate(async () => {
        const comandas = await (globalThis as unknown as { leerComandasKds: () => Promise<{ id: string; estado: string }[]> }).leerComandasKds();
        return comandas.find((c) => c.id === 'K-1044')?.estado ?? '';
      });
      expect('la comanda queda guardada como lista', estado === 'listo', `estado="${estado}"`);
    },
  },
  {
    nombre: 'W-KBE-04 un pedido nuevo suena el timbre',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.evaluate(async () => {
        await (globalThis as unknown as {
          sembrarComandaKds: (fila: unknown) => Promise<void>;
        }).sembrarComandaKds({
          id: 'K-3001',
          mesa: 'Mesa 9',
          canal: 'Take away',
          enviadoEn: new Date().toISOString(),
          item: { id: 'i3001', comandaId: 'K-3001', nombre: 'Arepa de queso', estacionId: 'parrilla' },
        });
      });
      await pagina!.waitForTimeout(9000);
      const log = await registro();
      expect('el registro anota el timbre', log.includes('timbre:'), `registro="${log}"`);
      const lista = await tickets('#principal', 'Parrilla');
      expect('la comanda nueva sale en la columna', lista.some((t) => t.orden === 'K-3001'), `ordenes=${lista.map((t) => t.orden).join(',')}`);
    },
  },
  {
    nombre: 'W-KBE-05 el tablero sin comandas avisa',
    categoria: 'what',
    async correr({ expect }) {
      const aviso = await pagina!.evaluate(() => {
        const tablero = document.querySelector('#vacio') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const sombra = tablero?.shadowRoot;
        const nodo = sombra?.querySelector('.empty') as HTMLElement | null;
        return { oculto: nodo?.hidden ?? true, texto: nodo?.textContent?.trim() ?? '' };
      });
      expect('el tablero vacio avisa', aviso.oculto === false && aviso.texto.length > 0, `texto="${aviso.texto}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-kds-board-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(500);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
