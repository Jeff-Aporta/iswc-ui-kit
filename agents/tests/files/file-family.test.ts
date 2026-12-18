// @contexto INDICE.md · agents/skills/README.md
// file-family.test.ts — ver y editar ficheros tiene UNA puerta (grupo 15 del plan del ecosistema).
// `iswc-file-view` (ver) e `iswc-file-edit` (editar) son las unicas entradas publicas de la familia:
// las dos son la MISMA pieza con distinto modo (el motor comun vive en `utils/dispatcher.ts`). Las hojas
// por tipo (`iswc-txt-view`, `iswc-txt-edit`, `iswc-csv-view`, `iswc-csv-edit`, `iswc-docx-view`,
// `iswc-pptx-view`) son PIEZAS INTERNAS del despachador: su tag sigue enrutando (el puente minimo de los
// nombres viejos) y conserva su ficha y su demo, pero ya no son componentes publicos.
//
//   W-FF-01  la familia tiene una sola puerta publica (iswc-file-view e iswc-file-edit)
//   W-FF-02  las hojas por tipo son internas (no publicas) y conservan su ficha y su demo
//   W-FF-03  las hojas internas tienen ruta publicada (el despachador las carga con import() dinamico)
//   W-FF-04  el motor del despacho es UNA sola implementacion (las dos puertas no tienen copia)
//   W-FF-05  cada tipo de archivo se despacha a su hoja interna
//   W-FF-06  la ficha de cada hoja interna dice que lo es
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES, TAGS_ALIAS } from '../../../src/js/kit-tags.ts';
import { resolveDispatch } from '../../../src/js/components/iswm/files/utils/mime-map.ts';
import { SOURCES } from '../../../src/utils/sources.ts';
import { fuenteDe } from '../rutas.ts';

const Root = Deno.cwd();

/** Las entradas publicas de la familia de ficheros. */
const PUBLICAS = ['iswc-file-view', 'iswc-file-edit'];

/** Las hojas por tipo de VISTA: piezas internas del despachador (grupo 15 del plan). */
const Sheets = ['iswc-txt-view', 'iswc-csv-view', 'iswc-docx-view', 'iswc-pptx-view'];

/** Las hojas de EDICION: no son de este grupo (el plan deja el editor de texto en el grupo 16). */
const SHEETS_EDIT = ['iswc-txt-edit', 'iswc-csv-edit'];

const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(readFileSync(join(Root, 'view/demo/manifest.json'), 'utf8')) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-FF-01 la familia de ficheros tiene una sola puerta publica',
    categoria: 'what',
    correr({ expect }) {
      for (const tag of PUBLICAS) {
        expect(`${tag} es un componente publico`, APP_TAGS.includes(tag), 'no esta en APP_TAGS');
        expect(`${tag} tiene ruta`, !!ROUTES[tag], 'sin ruta publicada');
      }
      const familia = APP_TAGS.filter((t) => /^iswc-(txt|csv|docx|pptx)-view$/.test(t));
      expect('ninguna hoja de vista es una entrada publica', familia.length === 0, `hojas publicas de mas: ${familia.join(', ')}`);
      for (const tag of SHEETS_EDIT) {
        expect(`${tag} sigue siendo un componente publico`, APP_TAGS.includes(tag), 'no esta en APP_TAGS');
      }
    },
  },
  {
    nombre: 'W-FF-02 las hojas por tipo son internas y conservan su ficha y su demo',
    categoria: 'what',
    correr({ expect }) {
      const inCatalog = new Set(catalogo().map((e) => e.tag));
      for (const tag of Sheets) {
        expect(`${tag} es una pieza interna (no un componente publico)`, TAGS_ALIAS.includes(tag), 'no esta en TAGS_ALIAS');
        expect(`${tag} no es un componente publico`, !APP_TAGS.includes(tag), 'esta todavia en APP_TAGS');
        expect(`${tag} en el catalogo de la demo`, inCatalog.has(tag), 'falta su ficha y su demo');
        const md = readFileSync(join(Root, `src/${fuenteDe(tag)}.md`), 'utf8');
        expect(`${tag}.md dice que es interna`, md.includes('status: internal'), 'la ficha no la marca como interna');
        expect(`${tag}.md avisa de la fecha del puente`, md.includes('12-dic-2027'), 'la ficha no avisa de la fecha de retirada');
      }
    },
  },
  {
    nombre: 'W-FF-03 las hojas internas tienen ruta publicada (el despachador las carga bajo demanda)',
    categoria: 'what',
    correr({ expect }) {
      for (const tag of Sheets) {
        expect(`${tag} tiene ruta`, !!ROUTES[tag], 'sin ruta publicada');
      }
      expect('la puerta tiene su modulo', existsSync(join(Root, 'src/js/components/iswm/files/views/file-view.ts')), 'falta el modulo de la puerta');
    },
  },
  {
    nombre: 'W-FF-04 el motor del despacho es una sola implementacion',
    categoria: 'what',
    correr({ expect }) {
      for (const puerta of ['file-view', 'file-edit']) {
        const ts = readFileSync(join(Root, `src/${SOURCES[`iswc-${puerta}`] ?? `js/components/iswm/files/${puerta}`}.ts`), 'utf8');
        expect(`${puerta}.ts usa el motor comun`, /from '\.\.?\/?utils\/dispatcher\.js'/.test(ts), 'no importa el motor comun');
        expect(`${puerta}.ts no lleva copia del despacho`, !ts.includes('resolveDispatch('), 'tiene su propia copia del despacho');
        expect(`${puerta}.ts no lleva copia del mapa de hojas`, !ts.includes('import('), 'tiene su propia tabla de hojas');
      }
      expect('el motor comun existe', existsSync(join(Root, 'src/js/components/iswm/files/utils/dispatcher.ts')), 'falta el motor comun');
    },
  },
  {
    nombre: 'W-FF-05 cada tipo de archivo se despacha a su hoja interna',
    categoria: 'what',
    correr({ expect }) {
      const casos: { tipo: string; nombre: string; hoja: string | null; modo: 'view' | 'edit' }[] = [
        { tipo: 'text/plain', nombre: 'notas.txt', hoja: 'iswc-txt-view', modo: 'view' },
        { tipo: 'text/csv', nombre: 'datos.csv', hoja: 'iswc-csv-view', modo: 'view' },
        { tipo: 'application/pdf', nombre: 'informe.pdf', hoja: 'iswc-pdf-viewer', modo: 'view' },
        { tipo: '', nombre: 'plantilla.docx', hoja: 'iswc-docx-view', modo: 'view' },
        { tipo: '', nombre: 'charla.pptx', hoja: 'iswc-pptx-view', modo: 'view' },
        { tipo: 'text/plain', nombre: 'notas.txt', hoja: 'iswc-txt-edit', modo: 'edit' },
        { tipo: 'text/csv', nombre: 'datos.csv', hoja: 'iswc-csv-edit', modo: 'edit' },
        { tipo: 'application/pdf', nombre: 'informe.pdf', hoja: null, modo: 'edit' },
      ];
      for (const caso of casos) {
        const d = resolveDispatch({ type: caso.tipo, name: caso.nombre, src: null, mode: caso.modo });
        expect(`${caso.nombre} (${caso.modo}) -> ${caso.hoja}`, d.tag === caso.hoja, `despacha a ${d.tag}`);
        expect(`${caso.nombre} (${caso.modo}) sin soporte`, d.unsupported === (caso.hoja === null), 'el flag de no soportado no cuadra');
      }
    },
  },
  {
    nombre: 'W-FF-06 la ficha de cada hoja interna dice que lo es',
    categoria: 'what',
    correr({ expect }) {
      for (const tag of Sheets) {
        const ficha = JSON.parse(readFileSync(join(Root, `src/${fuenteDe(tag)}.json`), 'utf8')) as { description: string };
        expect(`${tag}.json lo dice`, ficha.description.includes('Hoja interna'), `la descripcion dice: ${ficha.description}`);
      }
    },
  },
]);
