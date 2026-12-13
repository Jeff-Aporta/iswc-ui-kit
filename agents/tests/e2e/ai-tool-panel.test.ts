// @contexto INDICE.md · agents/skills/README.md
// ai-tool-panel.test.ts — e2e de `<iswc-ai-tool>`: el botón de IA abre el panel de conversación y la
// respuesta trae su gráfico. La página de prueba es `view/ai-tool/index.html`: siembra la conversación
// en la base de datos del navegador (motor de DER: IndexedDB con `localStorage` como respaldo).
//
//   W-AI-01  el botón de IA abre el panel y la respuesta sembrada trae su gráfico.
//   W-AI-02  la pregunta llega, la respuesta se pinta con su gráfico y la conversación queda guardada.
//   W-AI-03  tras recargar, la conversación sigue ahí (con su gráfico).
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/ai-tool/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Los mensajes que se ven en el panel (los del hilo `#ia`, dentro de su sombra). */
function mensajesEnPantalla(): Promise<number> {
  return pagina!.evaluate(() => {
    const ia = document.querySelector('#ia');
    return ia?.shadowRoot?.querySelectorAll('.hilos .mensaje').length ?? 0;
  });
}

/** Las barras del gráfico del último mensaje. */
function barrasDelUltimoMensaje(): Promise<number> {
  return pagina!.evaluate(() => {
    const ia = document.querySelector('#ia');
    const mensajes = ia?.shadowRoot?.querySelectorAll('.hilos .mensaje') ?? [];
    const ultimo = mensajes[mensajes.length - 1];
    return ultimo ? ultimo.querySelectorAll('.grafico rect.marca').length : 0;
  });
}

/** La conversación guardada en la base de datos del navegador. */
function conversacionGuardada(): Promise<{ rol: string; texto: string }[]> {
  return pagina!.evaluate(async () => {
    const leer = (globalThis as { leerConversacion?: (clave?: string) => Promise<{ rol: string; texto: string }[]> }).leerConversacion;
    return leer ? await leer() : [];
  });
}

/** Espera a que el panel tenga los mensajes esperados. */
async function esperarMensajes(esperados: number, ms = 10_000): Promise<number> {
  const fin = Date.now() + ms;
  let actual = 0;
  while (Date.now() < fin) {
    actual = await mensajesEnPantalla();
    if (actual >= esperados) return actual;
    await new Promise((r) => setTimeout(r, 150));
  }
  return actual;
}

/** Abre el panel de la IA si no está abierto (el botón de abrir lo abre). */
async function abrirPanel(): Promise<void> {
  const abierto = await pagina!.evaluate(() => {
    const ia = document.querySelector('#ia') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    return !!ia?.shadowRoot?.querySelector('iswc-drawer[open]');
  });
  if (abierto) return;
  await pagina!.locator('#ia iswc-button.abrir').click();
  await pagina!.waitForSelector('#ia iswc-drawer[open]', { timeout: 30_000 });
}

export default definirPruebas([
  {
    nombre: 'W-AI-01 el botón de IA abre el panel y la respuesta trae su gráfico',
    categoria: 'what',
    async correr({ expect }) {
      const definido = await pagina!.evaluate(() => !!customElements.get('iswc-ai-tool'));
      expect('el componente está definido', definido, 'el módulo de la IA no se cargó');
      const boton = pagina!.locator('#ia iswc-button.abrir');
      expect('el botón de IA está', await boton.count() === 1, 'no se pintó el botón');
      await boton.click();
      await pagina!.waitForSelector('#ia iswc-drawer[open]', { timeout: 15_000 });
      const abierto = await pagina!.evaluate(() => {
        const ia = document.querySelector('#ia');
        return !!ia?.shadowRoot?.querySelector('iswc-drawer[open]');
      });
      expect('el panel está abierto', abierto, 'el panel no se abrió');
      const expandido = await pagina!.evaluate(() => {
        const ia = document.querySelector('#ia');
        return ia?.shadowRoot?.querySelector('iswc-button.abrir')?.getAttribute('aria-expanded') ?? '';
      });
      expect('el botón dice que el panel está abierto', expandido === 'true', `aria-expanded="${expandido}"`);
      const mensajes = await esperarMensajes(2);
      expect('la conversación sembrada se ve', mensajes === 2, `${mensajes} mensajes`);
      const grafico = await pagina!.evaluate(() => {
        const ia = document.querySelector('#ia');
        const svg = ia?.shadowRoot?.querySelector('.hilos .grafico svg');
        return svg ? { etiqueta: svg.getAttribute('aria-label') ?? '', barras: svg.querySelectorAll('rect.marca').length } : null;
      });
      expect('la respuesta trae su gráfico', !!grafico, 'la respuesta no pintó el gráfico');
      expect('el gráfico tiene las barras de la serie', grafico!.barras === 5, `${grafico!.barras} barras`);
      expect('el gráfico se lee con su descripción', grafico!.etiqueta.includes('Lun'), grafico!.etiqueta);
    },
  },
  {
    nombre: 'W-AI-02 la pregunta se responde con su gráfico y la conversación se guarda',
    categoria: 'what',
    async correr({ expect }) {
      await abrirPanel();
      await pagina!.evaluate(() => {
        const ia = document.querySelector('#ia') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
        const campo = ia?.shadowRoot?.querySelector('iswc-input.pregunta') as (HTMLElement & { value: string }) | null;
        if (!campo) throw new Error('no hay campo de pregunta');
        campo.value = '¿Qué se sirvió hoy?';
      });
      await pagina!.locator('#ia iswc-button.enviar').click();
      const mensajes = await esperarMensajes(4);
      expect('la pregunta y la respuesta se pintan', mensajes === 4, `${mensajes} mensajes`);
      const barras = await barrasDelUltimoMensaje();
      expect('la respuesta trae su gráfico', barras === 4, `${barras} barras`);
      const guardado = await conversacionGuardada();
      expect('la conversación está en la base de datos del navegador', guardado.length === 4, `${guardado.length} mensajes`);
      expect('la pregunta está guardada', guardado.some((m) => m.rol === 'persona' && m.texto.includes('¿Qué se sirvió hoy?')), JSON.stringify(guardado));
      expect('la respuesta está guardada', guardado.some((m) => m.rol === 'asistente' && m.texto.includes('Bandeja Paisa')), JSON.stringify(guardado));
    },
  },
  {
    nombre: 'W-AI-03 tras recargar, la conversación sigue ahí con su gráfico',
    categoria: 'what',
    async correr({ expect }) {
      // La prueba es independiente: si la pregunta no esta escrita (la escribio otro test), se escribe
      // aqui; si el panel esta cerrado, se abre.
      await abrirPanel();
      if ((await mensajesEnPantalla()) < 4) {
        await pagina!.evaluate(() => {
          const ia = document.querySelector('#ia') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
          const campo = ia?.shadowRoot?.querySelector('iswc-input.pregunta') as (HTMLElement & { value: string }) | null;
          if (!campo) throw new Error('no hay campo de pregunta');
          campo.value = '¿Qué se sirvió hoy?';
        });
        await pagina!.locator('#ia iswc-button.enviar').click();
        await esperarMensajes(4);
      }
      await pagina!.reload({ waitUntil: 'load' });
      await pagina!.waitForFunction(() => document.documentElement.hasAttribute('data-ai-tool-ready'), null, { timeout: 20_000 });
      await pagina!.locator('#ia iswc-button.abrir').click();
      await pagina!.waitForSelector('#ia iswc-drawer[open]', { timeout: 15_000 });
      const mensajes = await esperarMensajes(4);
      expect('la conversación sigue pintada', mensajes === 4, `${mensajes} mensajes`);
      const barras = await barrasDelUltimoMensaje();
      expect('la respuesta guardada sigue con su gráfico', barras === 4, `${barras} barras`);
    },
  },
], {
  antes: async () => {
    navegador = await lanzarNavegador();
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-ai-tool-ready'), null, { timeout: 20_000 });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
