// @contexto INDICE.md · agents/skills/README.md
// api-credentials.test.ts — e2e de `<iswc-api-credentials>`: la credencial de una integración se carga de la base de
// datos del navegador, va enmascarada, se guarda y AVISA SI LA COPIA FALLA. La página de prueba es
// `view/api-credentials/index.html`: siembra las integraciones y sus credenciales con el motor de DER.
//
//   W-AC-E1  la página pinta una credencial por integración y cada campo carga la suya (enmascarada).
//   W-AC-E2  guardar escribe la credencial en la base de datos del navegador y avisa del guardado.
//   W-AC-E3  si la copia falla, el componente avisa (aviso a la vista y el evento con ok: false).
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/api-credentials/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** El estado de un campo: su valor, si el campo va enmascarado y el ultimo evento. */
function estado(selector: string): Promise<{ valor: string; enmascarada: boolean; aviso: string; evento: { tipo?: string; ok?: boolean; integration?: string } | null }> {
  return pagina!.evaluate((sel) => {
    const el = document.querySelector(sel) as (HTMLElement & { value: string; shadowRoot: ShadowRoot | null }) | null;
    const input = el?.shadowRoot?.querySelector('iswc-input')?.shadowRoot?.getElementById('input') as HTMLInputElement | null;
    const aviso = el?.shadowRoot?.querySelector('[part="warning"]') as HTMLElement | null;
    const evento = (window as unknown as { ultimoEvento?: { tipo?: string; ok?: boolean; integration?: string } }).ultimoEvento;
    return {
      valor: el?.value ?? '',
      enmascarada: input?.getAttribute('type') === 'password',
      aviso: aviso?.textContent ?? '',
      evento: evento ?? null,
    };
  }, selector);
}

/** Escribe en el campo (como la persona: el input nativo del campo de dentro). */
async function escribir(selector: string, texto: string): Promise<void> {
  await pagina!.locator(`${selector} iswc-input input`).first().fill(texto);
}

export default definirPruebas([
  {
    nombre: 'W-AC-E1 la página pinta una credencial por integración y cada campo carga la suya (enmascarada)',
    categoria: 'what',
    async correr({ expect }) {
      const integraciones = await pagina!.evaluate(() => {
        const campos = Array.from(document.querySelectorAll('#ejemplos iswc-api-credentials'));
        return campos.map((c) => c.getAttribute('integration') ?? '');
      });
      expect('la página pinta las dos integraciones sembradas', integraciones.length === 2, `integraciones=${JSON.stringify(integraciones)}`);
      expect('está la de stripe', integraciones.includes('stripe'), `integraciones=${JSON.stringify(integraciones)}`);
      expect('está la de openai', integraciones.includes('openai'), `integraciones=${JSON.stringify(integraciones)}`);
      await pagina!.waitForFunction(() => {
        const el = document.querySelector('#ejemplo-stripe') as (HTMLElement & { value: string }) | null;
        return !!el?.value;
      }, null, { timeout: 10_000 });
      const stripe = await estado('#ejemplo-stripe');
      expect('el campo carga la credencial guardada', stripe.valor === 'sk_live_51ABCDEF234567890xyz', `valor="${stripe.valor}"`);
      expect('la credencial va enmascarada', stripe.enmascarada, 'el campo no es de tipo password');
      const vacia = await estado('#vacia');
      expect('una integracion sin guardar llega vacia', vacia.valor === '', `valor="${vacia.valor}"`);
    },
  },
  {
    nombre: 'W-AC-E2 guardar escribe la credencial en la base de datos del navegador y avisa del guardado',
    categoria: 'what',
    async correr({ expect }) {
      // La carga de la credencial guardada es asincrona: se espera a que el campo la tenga.
      await pagina!.waitForFunction(() => {
        const el = document.querySelector('#ejemplo-openai') as (HTMLElement & { value: string }) | null;
        return !!el?.value;
      }, null, { timeout: 10_000 });
      await escribir('#ejemplo-openai', 'sk-proj-nueva-1234567890');
      await pagina!.waitForFunction(() => {
        const el = document.querySelector('#ejemplo-openai') as (HTMLElement & { value: string }) | null;
        return el?.value === 'sk-proj-nueva-1234567890';
      }, null, { timeout: 10_000 });
      await pagina!.locator('#ejemplo-openai iswc-button#guardar').first().click();
      await pagina!.waitForFunction(() => (window as unknown as { ultimoEvento?: { tipo?: string } }).ultimoEvento?.tipo === 'save', null, { timeout: 10_000 });
      const filas = await pagina!.evaluate(async () => {
        const leer = (window as unknown as { leerCredenciales?: () => Promise<{ integracion: string; valor: string }[]> }).leerCredenciales;
        return leer ? await leer() : [];
      });
      const openai = filas.find((f) => f.integracion === 'openai');
      expect('la credencial nueva queda en la base de datos', openai?.valor === 'sk-proj-nueva-1234567890', `valor="${openai?.valor ?? ''}"`);
      const registro = await pagina!.evaluate(() => document.querySelector('#log')?.textContent ?? '');
      expect('el registro anota el guardado', registro.includes('guardada openai'), `registro="${registro}"`);
    },
  },
  {
    nombre: 'W-AC-E3 si la copia falla, el componente avisa (aviso a la vista y el evento con ok: false)',
    categoria: 'what',
    async correr({ expect }) {
      // La copia falla: ni el portapapeles ni el respaldo de execCommand.
      await pagina!.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: { writeText: () => Promise.reject(new Error('sin permiso')) },
        });
        (document as unknown as { execCommand: () => boolean }).execCommand = () => false;
        (window as unknown as { ultimoEvento: unknown }).ultimoEvento = null;
      });
      await pagina!.waitForFunction(() => {
        const el = document.querySelector('#ejemplo-stripe') as (HTMLElement & { value: string }) | null;
        return !!el?.value;
      }, null, { timeout: 10_000 });
      await pagina!.locator('#ejemplo-stripe iswc-copy-button button').first().click();
      await pagina!.waitForFunction(() => (window as unknown as { ultimoEvento?: { tipo?: string } }).ultimoEvento?.tipo === 'copy', null, { timeout: 10_000 });
      const datos = await estado('#ejemplo-stripe');
      expect('el aviso dice que la copia fallo', datos.aviso.includes('No se pudo copiar'), `aviso="${datos.aviso}"`);
      expect('el evento avisa del fallo', datos.evento?.ok === false, `evento=${JSON.stringify(datos.evento)}`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-api-credentials-ready'), null, { timeout: 20_000 });
    await pagina.evaluate(() => {
      (window as unknown as { ultimoEvento: unknown }).ultimoEvento = null;
    });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
