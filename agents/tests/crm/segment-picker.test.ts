// @contexto INDICE.md · agents/skills/README.md
// segment-picker.test.ts — la prueba del selector de audiencia (`<iswc-segment-picker>`): su registro en la LIB, sus
// cuatro archivos y las reglas del selector (limpiar los grupos y los segmentos, el criterio que esta a la vista y la
// audiencia que se elige).
//
//   W-SEG-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-SEG-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-SEG-03  los grupos y los segmentos se limpian (JSON, array, repetidos y los que no valen).
//   W-SEG-04  el criterio que esta a la vista y la audiencia que se elige.
//   W-SEG-05  la pieza REUSA el campo del catalogo y su pagina de prueba existe.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  CRITERIOS,
  criterionOf,
  filterGroups,
  filterSegments,
  findGroup,
  findSegment,
  isNoInclusivo,
  normalizeGroups,
  normalizeSegments,
  selectionOf,
} from '../../../src/js/components/iswu/crm/utils/segment-picker.ts';
import { readPage } from '../read-page.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'crm');

/** El codigo del componente (para leer como se construye). */
const codigo = (): string => readFileSync(join(CARPETA, 'segment-picker.ts'), 'utf8');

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
    nombre: 'W-SEG-01 el selector de audiencia es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-segment-picker'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-segment-picker'] === 'js/components/iswu/crm/segment-picker', `ruta="${RUTAS['iswc-segment-picker'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-segment-picker');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('crm/segment-picker.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-SEG-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['segment-picker.ts', 'segment-picker.scss', 'segment-picker.md', 'segment-picker.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'segment-picker.json'), 'utf8')) as { $schema?: string; tag?: string; category?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-segment-picker', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha es de la categoria crm', ficha.category === 'crm', `categoria="${ficha.category ?? ''}"`);
      expect('la ficha declara la carga', ficha.events?.some((e) => e.name === 'iswc-segment-load') ?? false, 'falta iswc-segment-load');
      expect('la ficha declara el cambio', ficha.events?.some((e) => e.name === 'iswc-segment-change') ?? false, 'falta iswc-segment-change');
      const md = Deno.readTextFileSync(join(CARPETA, 'segment-picker.md'), 'utf8');
      expect('la ficha .md tiene el frontmatter del tag', md.includes('tag: iswc-segment-picker'), 'falta el frontmatter');
      expect('la ficha .md documenta los estados', md.includes('### Custom states'), 'falta la tabla de estados');
      expect('la ficha .md documenta los eventos', md.includes('iswc-segment-change'), 'falta la tabla de eventos');
    },
  },
  {
    nombre: 'W-SEG-03 los grupos y los segmentos se limpian (JSON, array, repetidos y los que no valen)',
    categoria: 'what',
    correr({ expect }) {
      const delJson = normalizeGroups('[{"id":"G-1","name":"Frecuentes","description":"Compraron hace poco","clients":120}]');
      expect('el JSON de los grupos se lee', delJson.length === 1, `grupos=${delJson.length}`);
      expect('el grupo guarda la descripcion', delJson[0]?.description === 'Compraron hace poco', `descripcion="${delJson[0]?.description ?? ''}"`);
      expect('el grupo guarda los clientes', delJson[0]?.clients === 120, `clientes=${delJson[0]?.clients ?? 0}`);
      const enEspanol = normalizeGroups({ id: 'G-2', nombre: 'VIP', descripcion: 'Gastan mucho', clientes: 18 });
      expect('un objeto que no es un array no es una lista', enEspanol.length === 0, `grupos=${enEspanol.length}`);
      const grupos = normalizeGroups([{ id: 'G-2', nombre: 'VIP', descripcion: 'Gastan mucho', clientes: 18 }]);
      expect('las claves en español tambien valen', grupos[0]?.name === 'VIP' && grupos[0]?.clients === 18, `grupo=${JSON.stringify(grupos[0] ?? null)}`);
      expect('un grupo sin nombre ni id no existe', normalizeGroups([{ clients: 3 }]).length === 0, 'existe');
      expect('un grupo repetido se queda uno', normalizeGroups([{ id: 'G-1', name: 'A' }, { id: 'G-1', name: 'B' }]).length === 1, `grupos=${normalizeGroups([{ id: 'G-1', name: 'A' }, { id: 'G-1', name: 'B' }]).length}`);
      expect('un JSON roto deja la lista vacia', normalizeGroups('{no es json').length === 0, 'hay grupos');
      const segmentos = normalizeSegments([{ id: 'S-1', name: 'Compra alta', criterion: '3 o más visitas en 30 días' }]);
      expect('los segmentos se limpian', segmentos.length === 1 && segmentos[0]?.criterion === '3 o más visitas en 30 días', `segmentos=${JSON.stringify(segmentos)}`);
      expect('un segmento sin id ni nombre no existe', normalizeSegments([{ criterion: 'x' }]).length === 0, 'existe');
      expect('un segmento repetido se queda uno', normalizeSegments([{ id: 'S-1' }, { id: 'S-1' }]).length === 1, 'quedan dos');
    },
  },
  {
    nombre: 'W-SEG-04 el criterio que esta a la vista y la audiencia que se elige',
    categoria: 'what',
    correr({ expect }) {
      expect('los tres criterios son los del plan', CRITERIOS.length === 3 && CRITERIOS.includes('grupo') && CRITERIOS.includes('segmento') && CRITERIOS.includes('no-inclusivo'), `criterios=${CRITERIOS.join(',')}`);
      expect('un criterio que no existe es grupo', criterionOf('inventado') === 'grupo', 'no es grupo');
      expect('el criterio que no incluye a nadie se reconoce', isNoInclusivo('no-inclusivo'), 'no se reconoce');
      const grupos = normalizeGroups([{ id: 'G-1', name: 'Frecuentes', description: 'Compraron hace poco', clients: 120 }]);
      const segmentos = normalizeSegments([{ id: 'S-1', name: 'Compra alta', criterion: '3 o más visitas en 30 días' }]);
      const porGrupo = selectionOf('grupo', 'G-1', grupos, segmentos);
      expect('el grupo elegido trae su nombre', porGrupo?.name === 'Frecuentes', `nombre="${porGrupo?.name ?? ''}"`);
      expect('el grupo elegido trae su criterio', porGrupo?.criterion === 'Compraron hace poco', `criterio="${porGrupo?.criterion ?? ''}"`);
      const porSegmento = selectionOf('segmento', 'S-1', grupos, segmentos);
      expect('el segmento elegido trae su criterio', porSegmento?.criterion === '3 o más visitas en 30 días', `criterio="${porSegmento?.criterion ?? ''}"`);
      expect('sin id no hay audiencia', selectionOf('grupo', '', grupos, segmentos) === null, 'hay audiencia');
      expect('un id que no existe no hay audiencia', selectionOf('grupo', 'G-9', grupos, segmentos) === null, 'hay audiencia');
      const ninguno = selectionOf('no-inclusivo', '', grupos, segmentos);
      expect('la audiencia que no incluye a nadie no tiene id', ninguno?.id === '' && ninguno?.type === 'no-inclusivo', `audiencia=${JSON.stringify(ninguno ?? null)}`);
      expect('el filtro busca por nombre', filterGroups(grupos, 'frec').length === 1, 'no encuentra');
      expect('el filtro busca por descripcion', filterGroups(grupos, 'compraron').length === 1, 'no encuentra');
      expect('el filtro del segmento busca por criterio', filterSegments(segmentos, 'visitas').length === 1, 'no encuentra');
      expect('un filtro que no encuentra deja la lista vacia', filterGroups(grupos, 'zzz').length === 0, 'hay grupos');
      expect('el grupo se busca por id', findGroup(grupos, 'G-1')?.name === 'Frecuentes', 'no se encuentra');
      expect('el segmento se busca por id', findSegment(segmentos, 'S-1')?.name === 'Compra alta', 'no se encuentra');
    },
  },
  {
    nombre: 'W-SEG-05 la pieza REUSA el campo del catalogo y su pagina de prueba existe',
    categoria: 'what',
    correr({ expect }) {
      const fuente = codigo();
      expect('el motor de DER se pide por el alias del import map', fuente.includes("'@der/navegador'"), 'no pide el motor por el alias');
      expect('la pieza declara sus entidades', fuente.includes("plural: 'grupo_cliente'") && fuente.includes("plural: 'segmento'"), 'no declara las entidades');
      expect('la pagina de prueba existe', existsSync(join(RAIZ, 'view', 'segment-picker', 'index.html')), 'falta view/segment-picker/index.html');
      const indice = readPage(join(RAIZ, 'view', 'index.html'));
      expect('la pagina de prueba esta en el indice', indice.includes('segment-picker/'), 'falta el enlace en view/index.html');
      const pagina = readPage(join(RAIZ, 'view', 'segment-picker', 'index.html'));
      expect('la pagina siembra con el motor de DER', pagina.includes("import('@der/navegador')"), 'no siembra los datos');
      expect('la pagina declara las mismas entidades', pagina.includes("plural: 'grupo_cliente'") && pagina.includes("plural: 'segmento'"), 'no declara las entidades');
    },
  },
]);
