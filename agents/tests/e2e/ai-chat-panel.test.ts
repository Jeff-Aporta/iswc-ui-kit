// @contexto INDICE.md · agents/skills/README.md
// ai-chat-panel.test.ts — e2e de `<iswc-ai-chat-panel>`: la pregunta en lenguaje natural, la respuesta con el dato y el
// gráfico que lo respalda, y el panel de SOLO LECTURA (no escribe en la base de datos del navegador). La página de
// prueba es `view/ai-chat-panel/index.html`: siembra la conversación en la base de datos del navegador (motor de DER).
//
//   W-IAC-E1  el panel pinta la conversación leída: la pregunta y la respuesta con su gráfico.
//   W-IAC-E2  la pregunta en lenguaje natural se responde con el dato y el gráfico que lo respalda.
//   W-IAC-E3  el panel es de solo lectura: preguntar no escribe en la base de datos del navegador.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/ai-chat-panel/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Los mensajes que se ven en el panel (los del hilo, dentro de su sombra). */
function mensajesEnPantalla(): Promise<number> {
  return pagina!.evaluate(() => {
    const panel = document.querySelector('#panel');
    return panel?.shadowRoot?.querySelectorAll('.hilos .mensaje').length ?? 0;
  });
}

/** Las barras del gráfico del último mensaje. */
function barrasDelUltimoMensaje(): Promise<number> {
  return pagina!.evaluate(() => {
    const panel = document.querySelector('#panel');
    const mensajes = panel?.shadowRoot?.querySelectorAll('.hilos .mensaje') ?? [];
    const ultimo = mensajes[mensajes.length - 1];
    return ultimo ? ultimo.querySelectorAll('.grafico rect.marca').length : 0;
  });
}

/** La conversación guardada en la base de datos del navegador. */
function conversacionGuardada(): Promise<{ rol: string; texto: string }[]> {
  return pagina!.evaluate(async () => {
    const leer = (globalThis as { leerConversacionChat?: () => Promise<{ rol: string; texto: string }[]> }).leerConversacionChat;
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

/** Escribe la pregunta en el campo del panel. */
async function escribirPregunta(texto: string): Promise<void> {
  await pagina!.evaluate((valor: string) => {
    const panel = document.querySelector('#panel') as (HTMLElement & { shadowRoot: ShadowRoot }) | null;
    const campo = panel?.shadowRoot?.querySelector('iswc-input.pregunta') as (HTMLElement & { value: string }) | null;
    if (!campo) throw new Error('no hay campo de pregunta');
    campo.value = valor;
  }, texto);
}

export default definirPruebas([
  {
    nombre: 'W-IAC-E1 el panel pinta la conversación leída: la pregunta y la respuesta con su gráfico',
    categoria: 'what',
    async correr({ expect }) {
      const definido = await pagina!.evaluate(() => !!customElements.get('iswc-ai-chat-panel'));
      expect('el componente está definido', definido, 'el módulo del panel no se cargó');
      const mensajes = await esperarMensajes(2);
      expect('la conversación sembrada se ve', mensajes >= 2, `${mensajes} mensajes`);
      const grafico = await pagina!.evaluate(() => {
        const panel = document.querySelector('#panel');
        const svg = panel?.shadowRoot?.querySelector('.hilos .grafico svg');
        return svg ? { etiqueta: svg.getAttribute('aria-label') ?? '', barras: svg.querySelectorAll('rect.marca').length } : null;
      });
      expect('la respuesta trae su gráfico', !!grafico, 'la respuesta no pintó el gráfico');
      expect('el gráfico tiene las barras de la serie', grafico!.barras === 5, `${grafico!.barras} barras`);
      expect('el gráfico se lee con su descripción', grafico!.etiqueta.includes('Lun'), grafico!.etiqueta);
      const pregunta = await pagina!.evaluate(() => {
        const panel = document.querySelector('#panel');
        const primero = panel?.shadowRoot?.querySelector('.hilos .mensaje[data-rol="persona"] .frase');
        return primero?.textContent ?? '';
      });
      expect('la pregunta se ve', pregunta.includes('¿Cómo fueron las ventas de la semana?'), pregunta);
    },
  },
  {
    nombre: 'W-IAC-E2 la pregunta en lenguaje natural se responde con el dato y el gráfico que lo respalda',
    categoria: 'what',
    async correr({ expect }) {
      const antes = await mensajesEnPantalla();
      await escribirPregunta('¿Qué se sirvió hoy?');
      await pagina!.locator('#panel iswc-button.enviar').click();
      const mensajes = await esperarMensajes(antes + 2);
      expect('la pregunta y la respuesta se pintan', mensajes === antes + 2, `${mensajes} mensajes`);
      const texto = await pagina!.evaluate(() => {
        const panel = document.querySelector('#panel');
        const ultimo = panel?.shadowRoot?.querySelector('.hilos .mensaje:last-child .frase');
        return ultimo?.textContent ?? '';
      });
      expect('la respuesta trae el dato', texto.includes('42 platos'), texto);
      const barras = await barrasDelUltimoMensaje();
      expect('la respuesta trae el gráfico que la respalda', barras === 4, `${barras} barras`);
      const esperando = await pagina!.evaluate(() => {
        const panel = document.querySelector('#panel');
        return panel?.shadowRoot?.querySelectorAll('.hilos .esperando').length ?? 0;
      });
      expect('el estado de «pensando» ya no está', esperando === 0, `${esperando} avisos`);
    },
  },
  {
    nombre: 'W-IAC-E3 el panel es de solo lectura: preguntar no escribe en la base de datos del navegador',
    categoria: 'what',
    async correr({ expect }) {
      const antes = await conversacionGuardada();
      expect('la conversación guardada está', antes.length === 2, `${antes.length} mensajes`);
      const pintados = await mensajesEnPantalla();
      await escribirPregunta('¿Y los postres?');
      await pagina!.locator('#panel iswc-button.enviar').click();
      await esperarMensajes(pintados + 2);
      const despues = await conversacionGuardada();
      expect('el panel no escribió en la base de datos', despues.length === antes.length, `${despues.length} mensajes`);
      expect('lo que se pregunta no se guardó', !despues.some((m) => m.texto.includes('¿Y los postres?')), JSON.stringify(despues));
    },
  },
], {
  antes: async () => {
    navegador = await lanzarNavegador();
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-ai-chat-panel-ready'), null, { timeout: 20_000 });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
