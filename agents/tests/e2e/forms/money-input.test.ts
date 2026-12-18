// @contexto INDICE.md · agents/skills/README.md
// money-input.test.ts — e2e de `<iswc-money-input>`: el campo de importe normaliza lo que se escribe,
// BLOQUEA la entrada no numérica y avisa del valor normalizado con `iswc-money-change`. La página de prueba
// es `view/money-input/index.html`: siembra las preferencias y los importes de ejemplo con el motor de DER
// (la base de datos del navegador).
//
//   W-MIE-01  la página pinta el campo con los importes sembrados (con su moneda y sus decimales).
//   W-MIE-02  escribir letras no cambia el importe (la entrada no numérica está bloqueada).
//   W-MIE-03  escribir un importe lo normaliza a sus decimales y avisa del valor con su moneda.
//   W-MIE-04  el código de la moneda va en UN solo adorno (nunca «COP 12500 COP»).
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/money-input/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** El estado del campo: el importe normalizado, el texto del campo y el último evento. */
function estado(selector: string): Promise<{ valor: number; texto: string; evento: { value: number; currency: string; decimals: number; formatted: string } | null }> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { value: number; text: string }) | null;
    const evento = (window as unknown as { lastEvent?: { value: number; currency: string; decimals: number; formatted: string } }).lastEvent;
    return { valor: el?.value ?? NaN, texto: el?.text ?? '', evento: evento ?? null };
  }, selector);
}

/** Escribe en el campo (como la persona: el input nativo del campo de dentro). */
async function escribir(selector: string, texto: string): Promise<void> {
  const input = pagina!.locator(`${selector} input`).first();
  await input.fill(texto);
}

export default definirPruebas([
  {
    nombre: 'W-MIE-01 la página pinta el campo con los importes sembrados (con su moneda y sus decimales)',
    categoria: 'what',
    async correr({ expect }) {
      const ejemplos = await pagina!.evaluate(() => {
        const campos = Array.from(document.querySelectorAll('#ejemplos iswc-money-input'));
        return campos.map((c) => ({
          etiqueta: c.getAttribute('label') ?? '',
          moneda: c.getAttribute('currency') ?? '',
          decimales: c.getAttribute('decimals') ?? '',
          valor: (c as unknown as { value: number }).value,
        }));
      });
      expect('la página pinta los tres importes sembrados', ejemplos.length === 3, `ejemplos=${ejemplos.length}`);
      const pesos = ejemplos.find((e) => e.moneda === 'COP');
      expect('el importe en pesos trae sus decimales', pesos?.decimales === '0', `decimales="${pesos?.decimales ?? ''}"`);
      expect('el importe en pesos vale lo sembrado', pesos?.valor === 125000, `valor=${pesos?.valor}`);
      const dollars = ejemplos.find((e) => e.moneda === 'USD' && e.decimales === '2');
      expect('el importe en dólares trae dos decimales', dollars != null, `ejemplos=${JSON.stringify(ejemplos)}`);
      expect('el importe en dólares vale lo sembrado', dollars?.valor === 12500.5, `valor=${dollars?.valor}`);
    },
  },
  {
    nombre: 'W-MIE-02 escribir letras no cambia el importe (la entrada no numérica está bloqueada)',
    categoria: 'what',
    async correr({ expect }) {
      await escribir('#ejemplo-i2', 'abc');
      const datos = await estado('#ejemplo-i2');
      expect('el campo no guarda las letras', !/[a-z]/i.test(datos.texto), `texto="${datos.texto}"`);
      expect('el importe sigue en cero', datos.valor === 0, `valor=${datos.valor}`);
      const registro = await pagina!.evaluate(() => document.querySelector('#log')?.textContent ?? '');
      expect('el registro no avisa de un importe con letras', !registro.includes('NaN'), `registro="${registro}"`);
    },
  },
  {
    nombre: 'W-MIE-03 escribir un importe lo normaliza a sus decimales y avisa del valor con su moneda',
    categoria: 'what',
    async correr({ expect }) {
      await escribir('#ejemplo-i2', '1234.5');
      const datos = await estado('#ejemplo-i2');
      expect('el importe queda normalizado', datos.valor === 1234.5, `valor=${datos.valor}`);
      expect('el campo avisa del valor normalizado', datos.evento?.value === 1234.5, `evento=${JSON.stringify(datos.evento)}`);
      expect('el evento trae la moneda', datos.evento?.currency === 'USD', `evento=${JSON.stringify(datos.evento)}`);
      expect('el evento trae los decimales', datos.evento?.decimals === 2, `evento=${JSON.stringify(datos.evento)}`);
      expect('el evento trae el importe con su moneda', /234[.,]50/.test(datos.evento?.formatted ?? ''), `formatted="${datos.evento?.formatted ?? ''}"`);
      const registro = await pagina!.evaluate(() => document.querySelector('#log')?.textContent ?? '');
      expect('el registro anota el cambio', registro.includes('1234.5'), `registro="${registro}"`);
    },
  },
  {
    nombre: 'W-MIE-04 el código de la moneda va en un solo adorno (nunca «COP 12500 COP»)',
    categoria: 'what',
    async correr({ expect }) {
      const adornos = await pagina!.evaluate(() => {
        const campos = Array.from(document.querySelectorAll('#ejemplos iswc-money-input'));
        return campos.map((campo) => {
          const internal = (campo as HTMLElement & { shadowRoot: ShadowRoot | null }).shadowRoot?.querySelector('iswc-input');
          return {
            moneda: (campo.getAttribute('currency') ?? '').toUpperCase(),
            prefix: internal?.getAttribute('prefix') ?? '',
            suffix: internal?.getAttribute('suffix') ?? '',
          };
        });
      });
      expect('la página tiene los campos con sus adornos', adornos.length === 3, `campos=${adornos.length}`);
      for (const decoration of adornos) {
        const apariciones = [decoration.prefix, decoration.suffix].filter((a) => a.includes(decoration.moneda)).length;
        expect(`el código ${decoration.moneda} va en un solo adorno`, apariciones === 1, `prefix="${decoration.prefix}" suffix="${decoration.suffix}"`);
        expect(`el adorno de delante no repite el código ${decoration.moneda}`, !decoration.prefix.includes(decoration.moneda), `prefix="${decoration.prefix}"`);
        expect(`el adorno de detrás trae el código ${decoration.moneda}`, decoration.suffix === decoration.moneda, `suffix="${decoration.suffix}"`);
      }
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-money-input-ready'), null, { timeout: 20_000 });
    // El último evento del campo: lo guarda la página para que la e2e lo lea.
    await pagina.evaluate(() => {
      (window as unknown as { lastEvent: unknown }).lastEvent = null;
      for (const campo of document.querySelectorAll('iswc-money-input')) {
        campo.addEventListener('iswc-money-change', (e) => {
          (window as unknown as { lastEvent: unknown }).lastEvent = (e as CustomEvent).detail;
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
