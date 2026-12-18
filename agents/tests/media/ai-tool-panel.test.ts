// @contexto INDICE.md · agents/skills/README.md
// ai-tool-panel.test.ts — guardián del API del panel de conversación con gráficas (`iswc-ai-tool`):
// el botón de IA abre el panel y la respuesta trae su gráfico.
//
//   W-IA-A1  el componente expone el API del panel (props, métodos, eventos y parts).
//   W-IA-A2  la conversación es del motor de DER (CDN con SHA pinado) y el gráfico del motor del kit.
//   W-IA-A3  la ficha (.md) y la ficha de la galería (.json) documentan el API nuevo.
//   W-IA-A4  el componente tiene su página de prueba (con datos sembrados) y su e2e.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { e2eDe } from '../rutas.ts';

const Root = Deno.cwd();
const leer = (ruta: string): Promise<string | null> => Deno.readTextFile(join(Root, ruta)).catch(() => null);

export default definirPruebas([
  {
    nombre: 'W-IA-A1 el componente expone el API del panel de conversación',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer('src/js/components/iswm/media/ai/ai-tool.ts')) ?? '';
      expect('el componente existe', ts !== '', 'no se lee ai-tool.ts');
      expect('prop panel', ts.includes('panel: false'), 'no declara la prop panel');
      expect('prop titulo', ts.includes('titulo:'), 'no declara la prop titulo');
      expect('prop grafico', ts.includes("grafico: 'barras'"), 'no declara la prop grafico');
      expect('prop modo', ts.includes("modo: 'tool'"), 'no declara la prop modo');
      expect('prop base', ts.includes("base: 'iswc-ia'"), 'no declara la prop base');
      expect('prop clave', ts.includes("clave: 'principal'"), 'no declara la prop clave');
      expect('el botón que abre el panel', ts.includes("part: 'abrir'"), 'no pinta el botón');
      expect('el panel es un cajón', ts.includes("'iswc-drawer'"), 'no usa el cajón del kit');
      expect('la lista de mensajes', ts.includes("part: 'hilos'"), 'no pinta la lista de mensajes');
      expect('cada mensaje', ts.includes("part: 'mensaje'"), 'no pinta los mensajes');
      expect('la región viva de la conversación', ts.includes("role: 'log'"), 'la conversación no es una región viva');
      expect('abrir el panel', ts.includes('abrir(): void'), 'no abre el panel');
      expect('cerrar el panel', ts.includes('cerrar(): void'), 'no cierra el panel');
      expect('la respuesta de la app', ts.includes('answer(') && ts.includes('get responder()'), 'no expone la respuesta (ni el alias viejo)');
      expect('la pregunta del panel', ts.includes('#preguntar()'), 'no pregunta');
      expect('el evento de la pregunta', ts.includes("'iswc-ai-pregunta'"), 'no emite el evento de la pregunta');
      expect('el evento de la respuesta', ts.includes("'iswc-ai-answer'"), 'no emite el evento de la respuesta');
      expect('el estado de pensando', ts.includes("this.t('iaPensando')"), 'no pinta el estado de pensando');
      const schemas = (await leer('src/js/components/iswm/media/schemas.ts')) ?? '';
      expect('los eventos están tipados', schemas.includes("'iswc-ai-pregunta'") && schemas.includes("'iswc-ai-answer'"), 'faltan tipos de eventos');
      expect('la serie está tipada', schemas.includes('export type AiSeries'), 'falta el tipo de la serie');
      expect('el mensaje está tipado', schemas.includes('export type AiMessage'), 'falta el tipo del mensaje');
    },
  },
  {
    nombre: 'W-IA-A2 la conversación es del motor de DER y el gráfico del motor del kit',
    categoria: 'what',
    async correr({ expect }) {
      const datos = (await leer('src/js/components/iswm/media/utils/ai-conversation.ts')) ?? '';
      expect('el módulo de la conversación existe', datos !== '', 'no se lee ai-conversation.ts');
      expect('el motor de DER es el compartido', datos.includes('engineDer('), 'no usa el motor compartido');
      expect('la entidad es «mensajes»', datos.includes("plural: 'mensajes'"), 'no declara la entidad mensajes');
      expect('lee la conversación', datos.includes('export async function listMessages'), 'no lee la conversación');
      expect('guarda el mensaje', datos.includes('export async function saveMessage'), 'no guarda el mensaje');
      const motor = (await leer('src/js/base/der-browser.ts')) ?? '';
      expect('el motor compartido abre el DER por CDN', motor.includes("import('@der/navegador')"), 'no importa el motor de DER');
      const grafico = (await leer('src/js/components/iswm/media/utils/ai-chart.ts')) ?? '';
      expect('el módulo del gráfico existe', grafico !== '', 'no se lee ai-chart.ts');
      expect('el gráfico usa el motor del kit', grafico.includes('core/svg-chart-engine.min.mjs'), 'no usa el motor de gráficas del kit');
      expect('el gráfico se lee con su aria-label', grafico.includes("'aria-label'"), 'el gráfico no tiene aria-label');
      const build = (await leer('src/utils/build.ts')) ?? '';
      expect('el módulo queda externo', build.includes("externos: ['@der/navegador']"), 'el módulo no se declara externo');
      expect('el import map declara el alias', build.includes("importMap: { '@der/navegador': URL_DER_BROWSER }"), 'el import map no declara el alias');
      expect('el SHA está fijado (40 hex)', /DER@[0-9a-f]{40}\//.test(build), 'el pin de DER no es un SHA de 40 hex');
    },
  },
  {
    nombre: 'W-IA-A3 la ficha del componente y la de la galería documentan el panel',
    categoria: 'what',
    async correr({ expect }) {
      const md = (await leer('src/js/components/iswm/media/ai/ai-tool.md')) ?? '';
      expect('la ficha explica el panel', md.includes('panel de conversación'), 'no explica el panel');
      expect('la ficha documenta el atributo panel', md.includes('| `panel` |'), 'no documenta el atributo panel');
      expect('la ficha documenta el atributo grafico', md.includes('| `grafico` |'), 'no documenta el atributo grafico');
      expect('la ficha documenta el atributo modo', md.includes('| `modo` |'), 'no documenta el atributo modo');
      expect('la ficha documenta el evento de la pregunta', md.includes('iswc-ai-pregunta'), 'no documenta el evento');
      expect('la ficha documenta el evento de la respuesta', md.includes('iswc-ai-answer'), 'no documenta el evento');
      expect('la ficha documenta el método responder', md.includes('answer({ texto, series })'), 'no documenta el método');
      const json = (await leer('src/js/components/iswm/media/ai/ai-tool.json')) ?? '';
      expect('la ficha de la galería declara los eventos', json.includes('iswc-ai-pregunta') && json.includes('iswc-ai-answer'), 'no declara los eventos');
      expect('la ficha de la galería tiene el control del panel', json.includes('props:panel'), 'no tiene el control del panel');
    },
  },
  {
    nombre: 'W-IA-A4 el componente tiene su página de prueba (con datos sembrados) y su e2e',
    categoria: 'what',
    async correr({ expect }) {
      expect('la página de prueba existe', existsSync(join(Root, 'view/ai-tool/index.html')), 'no existe view/ai-tool/index.html');
      const pagina = (await leer('view/ai-tool/index.html')) ?? '';
      expect('la página siembra con el motor de DER', pagina.includes("import('@der/navegador')"), 'no siembra con el motor de DER');
      expect('la página pinta el botón de IA', pagina.includes('iswc-ai-tool'), 'no pinta el componente');
      expect('la página siembra la conversación', pagina.includes("clave: 'principal'"), 'no siembra la conversación');
      expect('la página responde a la pregunta', pagina.includes("'iswc-ai-pregunta'"), 'no escucha la pregunta');
      const indice = (await leer('view/index.html')) ?? '';
      expect('el índice enlaza la página', indice.includes('ai-tool/'), 'el índice no enlaza la página');
      expect('la e2e existe', existsSync(e2eDe('ai-tool-panel')), 'no existe la e2e');
    },
  },
], {
  antes: async () => {
    // Nada que preparar: las pruebas miran el código y los ficheros.
  },
});
