// @contexto INDICE.md · agents/skills/iswc-foundation/SKILL.md
// branch-selector.test.ts — el selector de local (`<iswc-branch-selector>`): su registro en la LIB, sus
// cuatro archivos, la lógica de la jerarquía, de la búsqueda y del alcance, y los datos por el motor de DER.
//
//   W-BS-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-BS-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-BS-03  la jerarquia, la busqueda y el texto del alcance son los del multi-local.
//   W-BS-04  los datos de los locales son del motor de DER (CDN con SHA pinado) y hay pagina de prueba y e2e.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  localesOrdenados,
  localesVisibles,
  nivelDe,
  rutaDe,
  textoAlcance,
  tonoDeAlcance,
} from '../../../src/js/components/iswu/locales/utils/branch-selector.ts';
import { type Local } from '../../../src/js/components/iswu/locales/schemas.ts';
import { readPage } from '../read-page.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'locales');

/** El catalogo de la demo (la lista de fichas que la galeria pinta). */
const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(RAIZ, 'view', 'demo', 'manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

/** La cadena de la prueba (una cadena, dos zonas y tres locales). */
const LOCALES: Local[] = [
  { id: 'c-1', nombre: 'Cadena Norte', tipo: 'cadena', alcance: 'toda la cadena', datos: '12 locales' },
  { id: 'z-1', nombre: 'Zona Centro', tipo: 'zona', padreId: 'c-1', alcance: 'los locales de la zona', datos: '4 locales' },
  { id: 'z-2', nombre: 'Zona Norte', tipo: 'zona', padreId: 'c-1', alcance: 'los locales de la zona', datos: '8 locales' },
  { id: 'l-1', nombre: 'Local Centro', tipo: 'local', padreId: 'z-1', codigo: 'SUC-03', alcance: 'solo este local', datos: 'ventas, mesas y caja' },
  { id: 'l-2', nombre: 'Local Plaza', tipo: 'local', padreId: 'z-1', codigo: 'SUC-04', alcance: 'solo este local', datos: 'ventas y mesas' },
  { id: 'l-3', nombre: 'Local Estación', tipo: 'local', padreId: 'z-2', codigo: 'SUC-07', alcance: 'solo este local', datos: 'ventas y delivery' },
];

export default definirPruebas([
  {
    nombre: 'W-BS-01 el selector de local es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-branch-selector'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-branch-selector'] === 'js/components/iswu/locales/branch-selector', `ruta="${RUTAS['iswc-branch-selector'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-branch-selector');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('locales/branch-selector.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-BS-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['branch-selector.ts', 'branch-selector.scss', 'branch-selector.md', 'branch-selector.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'branch-selector.json'))) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-branch-selector', `tag="${ficha.tag ?? ''}"`);
      for (const evento of ['iswc-branch-load', 'iswc-branch-change']) {
        expect(`la ficha declara ${evento}`, ficha.events?.some((e) => e.name === evento) ?? false, `falta ${evento}`);
      }
      const md = Deno.readTextFileSync(join(CARPETA, 'branch-selector.md'));
      expect('la ficha del componente explica la jerarquia', md.includes('cadena → zona → local'), 'no explica la jerarquia');
      expect('la ficha del componente documenta el alcance', md.includes('alcance de los datos'), 'no documenta el alcance');
      expect('la ficha del componente documenta la busqueda', md.includes('búsqueda'), 'no documenta la busqueda');
    },
  },
  {
    nombre: 'W-BS-03 la jerarquia, la busqueda y el texto del alcance son los del multi-local',
    categoria: 'what',
    correr({ expect }) {
      const orden = localesOrdenados(LOCALES).map((local) => local.id);
      expect('la cadena va primero', orden[0] === 'c-1', `orden=${orden.join(',')}`);
      expect('despues va la primera zona', orden[1] === 'z-1', `orden=${orden.join(',')}`);
      expect('los locales van bajo su zona', orden.indexOf('l-1') > orden.indexOf('z-1') && orden.indexOf('l-1') < orden.indexOf('z-2'), `orden=${orden.join(',')}`);
      expect('los niveles son los de la jerarquia', nivelDe(LOCALES, 'l-1') === 2 && nivelDe(LOCALES, 'c-1') === 0, `nivel=${nivelDe(LOCALES, 'l-1')}`);
      expect('el camino va de la raiz al nodo', rutaDe(LOCALES, 'l-1').join(' > ') === 'Cadena Norte > Zona Centro > Local Centro', `ruta=${rutaDe(LOCALES, 'l-1').join(' > ')}`);
      const visibles = localesVisibles(LOCALES, 'plaza');
      expect('la busqueda deja el local que coincide', visibles.some((local) => local.id === 'l-2'), `visibles=${visibles.map((l) => l.id).join(',')}`);
      expect('la busqueda deja los antecesores', visibles.some((local) => local.id === 'z-1') && visibles.some((local) => local.id === 'c-1'), `visibles=${visibles.map((l) => l.id).join(',')}`);
      expect('la busqueda quita lo que no coincide', !visibles.some((local) => local.id === 'l-3'), `visibles=${visibles.map((l) => l.id).join(',')}`);
      expect('sin busqueda salen todos', localesVisibles(LOCALES, '').length === 6, `visibles=${localesVisibles(LOCALES, '').length}`);
      expect('el alcance junta el alcance y su detalle', textoAlcance('solo este local', 'ventas y mesas', 'defecto') === 'solo este local · ventas y mesas', `texto="${textoAlcance('solo este local', 'ventas y mesas', 'defecto')}"`);
      expect('el alcance usa el defecto cuando no hay dato', textoAlcance(undefined, undefined, 'solo este local') === 'solo este local', `texto="${textoAlcance(undefined, undefined, 'solo este local')}"`);
      expect('la cadena y la zona avisan', tonoDeAlcance('cadena') === 'warning' && tonoDeAlcance('zona') === 'warning', 'la cadena no avisa');
      expect('el local informa', tonoDeAlcance('local') === 'info', 'el local no informa');
    },
  },
  {
    nombre: 'W-BS-04 los datos de los locales son del motor de DER (CDN con SHA pinado) y hay pagina de prueba y e2e',
    categoria: 'what',
    correr({ expect }) {
      const componente = Deno.readTextFileSync(join(CARPETA, 'branch-selector.ts'));
      expect('el selector lee los locales', componente.includes('leerLocales('), 'no lee los locales');
      expect('el selector guarda la eleccion', componente.includes('guardarSeleccion('), 'no guarda la eleccion');
      expect('el selector usa el motor compartido', componente.includes("'./utils/branch-selector.js'"), 'no reusa el modulo de las reglas');
      const datos = Deno.readTextFileSync(join(RAIZ, 'src', 'js', 'components', 'iswu', 'locales', 'utils', 'branch-selector.ts'));
      expect('la entidad es «locales»', datos.includes("plural: 'locales'"), 'no declara la entidad locales');
      expect('el motor compartido se usa', datos.includes("'../../../../base/der-navegador.js'"), 'no reusa el motor compartido');
      expect('la entidad guarda la eleccion', datos.includes("plural: 'selecciones_local'"), 'no declara la tabla de la seleccion');
      const jerarquia = Deno.readTextFileSync(join(RAIZ, 'src', 'js', 'components', 'iswu', '_shared', 'jerarquia.ts'));
      expect('la jerarquia es la compartida', jerarquia.includes('export function jerarquiaDe'), 'no esta el modulo compartido');
      const motor = Deno.readTextFileSync(join(RAIZ, 'src', 'js', 'base', 'der-navegador.ts'));
      expect('el motor abre el DER por CDN', motor.includes("import('@der/navegador')"), 'no importa el motor de DER');
      const build = Deno.readTextFileSync(join(RAIZ, 'src', 'utils', 'build.ts'));
      expect('el modulo queda externo', build.includes("externos: ['@der/navegador']"), 'el modulo no se declara externo');
      expect('el import map declara el alias', build.includes("importMap: { '@der/navegador': URL_DER_NAVEGADOR }"), 'el import map no declara el alias');
      expect('el SHA esta fijado (40 hex)', /DER@[0-9a-f]{40}\//.test(build), 'el pin de DER no es un SHA de 40 hex');
      expect('la pagina de prueba existe', existsSync(join(RAIZ, 'view', 'branch-selector', 'index.html')), 'no existe view/branch-selector/index.html');
      const pagina = readPage(join(RAIZ, 'view', 'branch-selector', 'index.html'));
      expect('la pagina siembra con el motor de DER', pagina.includes("import('@der/navegador')"), 'no siembra con el motor de DER');
      expect('la pagina pinta el selector', pagina.includes('iswc-branch-selector'), 'no pinta el selector');
      expect('la pagina enlaza la base de datos', pagina.includes("selector.setAttribute('base', BASE)"), 'no pasa la base de datos');
      const indice = readPage(join(RAIZ, 'view', 'index.html'));
      expect('el indice enlaza la pagina', indice.includes('branch-selector/'), 'el indice no enlaza la pagina');
      expect('la e2e existe', existsSync(join(RAIZ, 'agents', 'tests', 'e2e', 'branch-selector.test.ts')), 'no existe la e2e');
    },
  },
], {
  antes: async () => {
    // Nada que preparar: las pruebas miran el codigo y los ficheros.
  },
});
