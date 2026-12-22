// @contexto INDICE.md · agents/skills/README.md
/**
 * app-shell-dev.test.ts — el shell en MODO DEV: el pie trae la fila de herramientas (el botón que
 * borra la memoria guardada de la app) sin que la app haga nada.
 *
 *   W-ASD-11  servida en 127.0.0.1 (modo dev) el pie trae la fila con el <iswc-prefs-clear>
 *   W-ASD-12  con `?dev=0` (override) la fila no aparece y el pie se oculta
 *   W-ASD-13  al pulsar el botón se borran las claves de preferencias
 *
 * La prueba abre `view/app-shell-dev/index.html` (la página de prueba del shell) en Chromium headless.
 */
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/app-shell-dev/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Abre la página (con la query que se le pase) y espera a que el shell esté montado. */
async function abrir(query = ''): Promise<void> {
  await pagina!.goto(`${PAGINA}${query}`, { waitUntil: 'load' });
  await pagina!.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 20_000 });
  await pagina!.waitForFunction(() => {
    const shell = document.querySelector('iswc-app-shell') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    return !!shell?.shadowRoot;
  }, null, { timeout: 20_000 });
}

/** Lo que se ve del pie del shell: si está la fila de dev, si trae el botón y si el pie se ve. */
function pie(): Promise<{ fila: boolean; boton: boolean; pieVisible: boolean }> {
  return pagina!.evaluate(() => {
    const shell = document.querySelector('iswc-app-shell') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = shell?.shadowRoot ?? null;
    const fila = sombra?.querySelector('.dev-tools') as HTMLElement | null;
    const pieEl = sombra?.querySelector('.footer') as HTMLElement | null;
    return {
      fila: !!fila && !fila.hidden,
      boton: !!fila?.querySelector('iswc-prefs-clear'),
      pieVisible: !!pieEl && !pieEl.hidden,
    };
  });
}

/** Pulsa el botón del <iswc-prefs-clear> (el de dentro del shadow del shell). */
async function pulsarBoton(): Promise<void> {
  // El botón real (el `button` de dentro del `iswc-button`, que vive en otro shadow): se espera a
  // que exista antes de pulsarlo, para que la carrera del tag que se carga perezoso no lo?.
  const boton = pagina!.locator('iswc-app-shell iswc-prefs-clear iswc-button button').first();
  await boton.waitFor({ state: 'attached', timeout: 20_000 });
  await boton.click({ force: true });
}

export default definirPruebas([
  {
    nombre: 'W-ASD-11 servida en 127.0.0.1 el pie trae la fila de dev con el boton',
    categoria: 'what',
    async correr({ expect }) {
      await abrir();
      const estado = await pie();
      expect('el pie trae la fila de dev', estado.fila, 'no hay fila');
      expect('la fila trae el boton que borra la memoria', estado.boton, 'no hay boton');
      expect('el pie se ve (la app no trae slot footer)', estado.pieVisible, 'el pie sigue oculto');
    },
  },
  {
    nombre: 'W-ASD-12 con ?dev=0 la fila no aparece y el pie se oculta',
    categoria: 'what',
    async correr({ expect }) {
      await abrir('?dev=0');
      const estado = await pie();
      expect('el pie NO trae la fila de dev', !estado.fila, 'la fila sigue ahí');
      expect('el pie NO trae el boton', !estado.boton, 'el boton sigue ahí');
      expect('el pie se oculta (no hay slot footer)', !estado.pieVisible, 'el pie sigue visible');
    },
  },
  {
    nombre: 'W-ASD-13 al pulsar el boton se borran las claves de preferencias',
    categoria: 'what',
    async correr({ expect }) {
      await abrir();
      await pagina!.evaluate(() => {
        localStorage.setItem('iswc:prueba-dev', 'memoria de prueba');
      });
      const antes = await pagina!.evaluate(() => localStorage.getItem('iswc:prueba-dev'));
      expect('la clave de prueba esta puesta', antes === 'memoria de prueba', `valor=${antes ?? '(nada)'}`);
      await pagina!.waitForFunction(() => !!customElements.get('iswc-prefs-clear'), null, { timeout: 20_000 });
      const recarga = pagina!.waitForEvent('load', { timeout: 20_000 }).catch(() => null);
      await pulsarBoton();
      await recarga;
      await pagina!.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 20_000 });
      const despues = await pagina!.evaluate(() => localStorage.getItem('iswc:prueba-dev'));
      expect('la clave de preferencias se borro', despues === null, `valor=${despues ?? '(nada)'}`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
