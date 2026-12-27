// @contexto INDICE.md · agents/skills/README.md
// ai-chat-panel.test.ts — la prueba del panel de pregunta y respuesta (`<iswc-ai-chat-panel>`): su registro en la LIB, sus
// cuatro archivos, el reuso de la conversación y del gráfico (lo UNICO que hay) y su página de prueba.
//
//   W-IAC-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-IAC-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-IAC-03  el panel REUSA la conversacion y el grafico compartidos (no dibuja ni escribe por su cuenta).
//   W-IAC-04  el panel es de SOLO LECTURA: no escribe en la base de datos del navegador.
//   W-IAC-05  el componente tiene su pagina de prueba (con datos sembrados) y su e2e.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import { readPage } from '../read-page.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswm', 'media');

/** El codigo del componente (para leer como se construye). */
const codigo = (): string => readFileSync(join(CARPETA, 'ai-chat-panel.ts'), 'utf8');

/** El catalogo de la demo (la lista de fichas que la galeria pinta). */
const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(RAIZ, 'view', 'demo', 'manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-IAC-01 el panel de IA es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-ai-chat-panel'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-ai-chat-panel'] === 'js/components/iswm/media/ai-chat-panel', `ruta="${RUTAS['iswc-ai-chat-panel'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-ai-chat-panel');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('media/ai-chat-panel.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
      const build = readFileSync(join(RAIZ, 'src', 'utils', 'build.ts'), 'utf8');
      expect('la pagina de prueba esta en el build', build.includes("view/ai-chat-panel/index.html"), 'falta la pagina en el build');
    },
  },
  {
    nombre: 'W-IAC-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['ai-chat-panel.ts', 'ai-chat-panel.scss', 'ai-chat-panel.md', 'ai-chat-panel.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'ai-chat-panel.json'))) as { $schema?: string; tag?: string; category?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-ai-chat-panel', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha es de la categoria media', ficha.category === 'media', `categoria="${ficha.category ?? ''}"`);
      expect('la ficha declara la pregunta', ficha.events?.some((e) => e.name === 'iswc-ai-chat-question') ?? false, 'falta iswc-ai-chat-question');
      expect('la ficha declara la respuesta', ficha.events?.some((e) => e.name === 'iswc-ai-chat-answer') ?? false, 'falta iswc-ai-chat-answer');
      const md = Deno.readTextFileSync(join(CARPETA, 'ai-chat-panel.md'), 'utf8');
      expect('la ficha .md tiene el frontmatter del tag', md.includes('tag: iswc-ai-chat-panel'), 'falta el frontmatter');
      expect('la ficha .md documenta los estados', md.includes('### Custom states'), 'falta la tabla de estados');
      expect('la ficha .md documenta los eventos', md.includes('iswc-ai-chat-question'), 'falta la tabla de eventos');
      expect('la ficha .md documenta el metodo de respuesta', md.includes('responder({ texto, series })'), 'falta el metodo responder');
      expect('la ficha .md documenta que es de solo lectura', md.includes('solo lectura'), 'no dice que es de solo lectura');
    },
  },
  {
    nombre: 'W-IAC-03 el panel REUSA la conversacion y el grafico compartidos (no dibuja ni copia)',
    categoria: 'what',
    correr({ expect }) {
      const fuente = codigo();
      expect('el panel lee la conversacion compartida', fuente.includes("from './utils/ai-conversacion.js'") && fuente.includes('listarMensajes'), 'no usa la conversacion compartida');
      expect('el panel pinta el grafico con el motor del kit', fuente.includes("from './utils/ai-grafico.js'") && fuente.includes('graficoDe'), 'no usa el grafico compartido');
      expect('el panel no dibuja el grafico por su cuenta', !fuente.includes('createElementNS') && !fuente.includes('svgEl('), 'dibuja el grafico por su cuenta');
      expect('el panel no define su propia entidad', !fuente.includes('plural:') && !fuente.includes('schema:'), 'define su propia entidad');
      expect('los tipos del panel son los de la IA', fuente.includes("from './schemas.ts'"), 'no reusa los tipos compartidos');
      expect('el panel usa el molde reactivo del kit', fuente.includes('IswcReactive') && fuente.includes('render()'), 'no usa el molde reactivo');
    },
  },
  {
    nombre: 'W-IAC-04 el panel es de SOLO LECTURA: no escribe en la base de datos del navegador',
    categoria: 'what',
    correr({ expect }) {
      const fuente = codigo();
      expect('el panel no guarda mensajes', !fuente.includes('guardarMensaje'), 'guarda mensajes');
      expect('el panel no borra mensajes', !fuente.includes('borrarConversacion'), 'borra mensajes');
      expect('el panel no inserta filas', !fuente.includes('.insertar('), 'inserta filas');
      const md = Deno.readTextFileSync(join(CARPETA, 'ai-chat-panel.md'), 'utf8');
      expect('la ficha dice que es de solo lectura', md.toLowerCase().includes('solo lectura'), 'no lo dice');
      expect('la ficha dice que no escribe', md.includes('no escribe'), 'no lo dice');
    },
  },
  {
    nombre: 'W-IAC-05 el componente tiene su pagina de prueba (con datos sembrados) y su e2e',
    categoria: 'what',
    correr({ expect }) {
      expect('la pagina de prueba existe', existsSync(join(RAIZ, 'view', 'ai-chat-panel', 'index.html')), 'no existe view/ai-chat-panel/index.html');
      const pagina = readPage(join(RAIZ, 'view', 'ai-chat-panel', 'index.html'));
      expect('la pagina siembra con el motor de DER', pagina.includes("import('@der/navegador')"), 'no siembra con el motor de DER');
      expect('la pagina pinta el panel', pagina.includes('iswc-ai-chat-panel'), 'no pinta el componente');
      expect('la pagina siembra la conversacion', pagina.includes("clave: 'principal'"), 'no siembra la conversacion');
      expect('la pagina escucha la pregunta', pagina.includes("'iswc-ai-chat-question'"), 'no escucha la pregunta');
      expect('la pagina responde con el dato y la serie', pagina.includes('responder(') && pagina.includes('series'), 'no responde');
      const indice = readPage(join(RAIZ, 'view', 'index.html'));
      expect('el indice enlaza la pagina', indice.includes('ai-chat-panel/'), 'el indice no enlaza la pagina');
      expect('la e2e existe', existsSync(join(RAIZ, 'agents', 'tests', 'e2e', 'ai-chat-panel.test.ts')), 'no existe la e2e');
    },
  },
]);
