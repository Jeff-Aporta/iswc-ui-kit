// @contexto INDICE.md · agents/skills/README.md
// tips-input.test.ts — e2e de `<iswc-tips-input>`: la propina se puede elegir POR PORCENTAJE (con los
// porcentajes sugeridos) o POR MONTO, y en los dos casos se calcula sobre el consumo. La página de prueba es
// `view/tips-input/index.html`: siembra los consumos de ejemplo con el motor de DER (la base de datos del
// navegador).
//
//   W-TIE-01  la página pinta el componente con los consumos sembrados (con su moneda y sus decimales).
//   W-TIE-02  elegir un porcentaje sugerido calcula la propina sobre el consumo y avisa del valor.
//   W-TIE-03  en modo monto, el importe escrito manda y el porcentaje sale del consumo.
//   W-TIE-04  cambiar el consumo recalcula la propina.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/tips-input/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

type Detalle = {
  mode: 'percent' | 'amount';
  percent: number;
  amount: number;
  base: number;
  total: number;
  currency: string;
  decimals: number;
  formatted: string;
};

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** El estado del componente: el valor, el porcentaje y el último evento. */
function estado(selector: string): Promise<{ valor: number; porcentaje: number; total: number; evento: Detalle | null }> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { amount: number; percent: number; total: number }) | null;
    const evento = (window as unknown as { ultimoEventoTips?: Detalle }).ultimoEventoTips;
    return { valor: el?.amount ?? NaN, porcentaje: el?.percent ?? NaN, total: el?.total ?? NaN, evento: evento ?? null };
  }, selector);
}

/** Escribe en el campo (como la persona: el input del componente). */
async function escribir(selector: string, texto: string): Promise<void> {
  const input = pagina!.locator(`${selector} input`).first();
  await input.fill(texto);
}

export default definirPruebas([
  {
    nombre: 'W-TIE-01 la página pinta el componente con los consumos sembrados (con su moneda y sus decimales)',
    categoria: 'what',
    async correr({ expect }) {
      const ejemplos = await pagina!.evaluate(() => {
        const campos = Array.from(document.querySelectorAll('#ejemplos iswc-tips-input'));
        return campos.map((c) => ({
          base: Number(c.getAttribute('base') ?? '0'),
          moneda: c.getAttribute('currency') ?? '',
          decimales: c.getAttribute('decimals') ?? '',
          valor: (c as unknown as { amount: number }).amount,
        }));
      });
      expect('la página pinta los tres consumos sembrados', ejemplos.length === 3, `ejemplos=${ejemplos.length}`);
      const pesos = ejemplos.find((e) => e.moneda === 'COP');
      expect('el consumo en pesos trae sus decimales', pesos?.decimales === '0', `decimales="${pesos?.decimales ?? ''}"`);
      expect('el consumo en pesos vale lo sembrado', pesos?.base === 85000 || pesos?.base === 180000, `base=${pesos?.base}`);
      const dolares = ejemplos.find((e) => e.moneda === 'USD');
      expect('el consumo en dólares trae dos decimales', dolares?.decimales === '2', `decimales="${dolares?.decimales ?? ''}"`);
      expect('la propina por defecto es el 10 % del consumo', Math.abs((pesos?.valor ?? 0) - (pesos?.base ?? 0) * 0.1) < 0.01, `valor=${pesos?.valor}`);
    },
  },
  {
    nombre: 'W-TIE-02 elegir un porcentaje sugerido calcula la propina sobre el consumo y avisa del valor',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.evaluate(() => {
        const campo = document.querySelector('#principal') as HTMLElement;
        campo.setAttribute('base', '85000');
        campo.setAttribute('currency', 'COP');
        campo.setAttribute('decimals', '0');
      });
      const botones = pagina!.locator('#principal .sugerencia');
      expect('el componente ofrece los porcentajes sugeridos', await botones.count() >= 3, `botones=${await botones.count()}`);
      await botones.nth(1).click();
      const datos = await estado('#principal');
      expect('la propina es el porcentaje elegido sobre el consumo', datos.valor === 12750, `valor=${datos.valor}`);
      expect('el porcentaje es el elegido', datos.porcentaje === 15, `porcentaje=${datos.porcentaje}`);
      expect('el total es el consumo con la propina', datos.total === 97750, `total=${datos.total}`);
      expect('el evento avisa del valor', datos.evento?.amount === 12750, `evento=${JSON.stringify(datos.evento)}`);
      expect('el evento trae el modo', datos.evento?.mode === 'percent', `evento=${JSON.stringify(datos.evento)}`);
      const registro = await pagina!.evaluate(() => document.querySelector('#log')?.textContent ?? '');
      expect('el registro anota el cambio', registro.includes('15 %'), `registro="${registro}"`);
    },
  },
  {
    nombre: 'W-TIE-03 en modo monto, el importe escrito manda y el porcentaje sale del consumo',
    categoria: 'what',
    async correr({ expect }) {
      await escribir('#monto', '10000');
      const datos = await estado('#monto');
      expect('la propina es el importe escrito', datos.valor === 10000, `valor=${datos.valor}`);
      expect('el porcentaje sale del consumo', datos.porcentaje === 11.8, `porcentaje=${datos.porcentaje}`);
      expect('el total es el consumo con la propina', datos.total === 95000, `total=${datos.total}`);
      expect('el evento avisa del importe', datos.evento?.amount === 10000, `evento=${JSON.stringify(datos.evento)}`);
      expect('el evento avisa del modo', datos.evento?.mode === 'amount', `evento=${JSON.stringify(datos.evento)}`);
    },
  },
  {
    nombre: 'W-TIE-04 cambiar el consumo recalcula la propina',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.evaluate(() => {
        const campo = document.querySelector('#porcentaje') as HTMLElement;
        campo.setAttribute('base', '85000');
        campo.setAttribute('percent', '15');
      });
      const antes = await estado('#porcentaje');
      expect('la propina es el 15 % del consumo', antes.valor === 12750, `valor=${antes.valor}`);
      await pagina!.evaluate(() => {
        const campo = document.querySelector('#porcentaje') as HTMLElement;
        campo.setAttribute('base', '170000');
      });
      const despues = await estado('#porcentaje');
      expect('la propina se recalcula sobre el consumo nuevo', despues.valor === 25500, `valor=${despues.valor}`);
      expect('el total se recalcula', despues.total === 195500, `total=${despues.total}`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-tips-input-ready'), null, { timeout: 20_000 });
    // El último evento del componente: lo guarda la página para que la e2e lo lea.
    await pagina.evaluate(() => {
      (window as unknown as { ultimoEventoTips: unknown }).ultimoEventoTips = null;
      for (const campo of document.querySelectorAll('iswc-tips-input')) {
        campo.addEventListener('iswc-tips-change', (e) => {
          (window as unknown as { ultimoEventoTips: unknown }).ultimoEventoTips = (e as CustomEvent).detail;
        });
      }
    });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
