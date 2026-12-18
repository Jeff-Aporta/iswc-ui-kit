// @contexto INDICE.md · agents/skills/README.md
// offline-indicator.test.ts — el indicador de conexion (`<iswc-offline-indicator>`): su registro en la LIB,
// sus cuatro archivos y las reglas del dominio (los tres estados, el riesgo de perder informacion y la entidad
// DER del estado).
//
//   W-OFI-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-OFI-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-OFI-03  los tres estados se normalizan (en linea, caida y forzado) y lo que no se conoce es «en linea».
//   W-OFI-04  el riesgo de perder informacion solo hay sin conexion y con cambios pendientes (el modo avion siempre).
//   W-OFI-05  la entidad DER del estado de conexion es UNA sola y la comparten el componente y la pagina de prueba.
//   W-OFI-06  la pagina de prueba esta en el indice de prueba y sembrada con el motor de DER.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES } from '../../../src/js/kit-tags.ts';
import {
  STATES_CONNECTION,
  hasRisk,
  StateIcon,
  normalizeState,
  withoutConnection,
} from '../../../src/js/components/iswu/offline/utils/offline-indicator.ts';
import { KEY_STATE, ENTITIES_CONNECTION } from '../../../src/js/components/iswu/offline/utils/offline-der.ts';

const Root = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const Folder = join(Root, 'src', 'js', 'components', 'iswu', 'offline');

/** El catalogo de la demo (la lista de fichas que la galeria pinta). */
const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(Root, 'view', 'demo', 'manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-OFI-01 el componente es publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-offline-indicator'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', ROUTES['iswc-offline-indicator'] === 'js/components/iswu/offline/offline-indicator', `ruta="${ROUTES['iswc-offline-indicator'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-offline-indicator');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al componente', (ficha?.file ?? '').includes('offline/offline-indicator.json'), `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-OFI-02 el componente tiene los cuatro archivos',
    categoria: 'what',
    correr({ expect }) {
      for (const archivo of ['offline-indicator.ts', 'offline-indicator.scss', 'offline-indicator.md', 'offline-indicator.json']) {
        expect(`el fichero ${archivo} existe`, existsSync(join(Folder, archivo)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(Folder, 'offline-indicator.json'))) as { $schema: string; tag: string; sections: unknown[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `esquema="${ficha.$schema}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-offline-indicator', `tag="${ficha.tag}"`);
      expect('la ficha tiene secciones', ficha.sections.length > 0, 'sin secciones');
    },
  },
  {
    nombre: 'W-OFI-03 los tres estados se normalizan',
    categoria: 'what',
    correr({ expect }) {
      expect('hay tres estados', STATES_CONNECTION.length === 3, `estados="${STATES_CONNECTION.join(',')}"`);
      expect('en linea es en linea', normalizeState('online') === 'online', 'no es online');
      expect('la caida es caida', normalizeState('offline') === 'offline', 'no es offline');
      expect('el modo avion es forzado', normalizeState('forced') === 'forced', 'no es forced');
      expect('el alias en espanol se acepta', normalizeState('Sin Conexión') === 'offline', 'no es offline');
      expect('lo que no se conoce es en linea', normalizeState('lo-que-sea') === 'online', 'no es online');
      expect('la caida no tiene conexion', withoutConnection('offline'), 'si tiene conexion');
      expect('el modo avion no tiene conexion', withoutConnection('forced'), 'si tiene conexion');
      expect('en linea tiene conexion', !withoutConnection('online'), 'no tiene conexion');
      expect('cada estado tiene su icono', StateIcon('forced') === 'mdi:airplane', `icono="${StateIcon('forced')}"`);
    },
  },
  {
    nombre: 'W-OFI-04 el riesgo de perder informacion solo sale sin conexion y con pendientes',
    categoria: 'what',
    correr({ expect }) {
      expect('en linea no hay riesgo', !hasRisk('online', 5), 'hay riesgo');
      expect('sin conexion y sin pendientes no hay riesgo', !hasRisk('offline', 0), 'hay riesgo');
      expect('sin conexion con pendientes hay riesgo', hasRisk('offline', 3), 'no hay riesgo');
      expect('el modo avion siempre tiene riesgo', hasRisk('forced', 0), 'no hay riesgo');
    },
  },
  {
    nombre: 'W-OFI-05 la entidad DER del estado es una sola',
    categoria: 'what',
    correr({ expect }) {
      expect('la entidad tiene su plural', ENTITIES_CONNECTION[0]?.plural === 'conexion', `plural="${ENTITIES_CONNECTION[0]?.plural ?? ''}"`);
      const columnas = ENTITIES_CONNECTION[0]?.schema?.columns ?? {};
      expect('la entidad tiene la clave primaria', columnas['id']?.pk === true, 'sin clave primaria');
      expect('la entidad tiene el estado', 'estado' in columnas, 'sin la columna del estado');
      expect('la entidad tiene los pendientes', 'pendientes' in columnas, 'sin la columna de los pendientes');
      expect('la fila del estado tiene una clave fija', KEY_STATE === 'actual', `clave="${KEY_STATE}"`);
    },
  },
  {
    nombre: 'W-OFI-06 la pagina de prueba esta en el indice y sembrada con el motor de DER',
    categoria: 'what',
    correr({ expect }) {
      const pagina = join(Root, 'view', 'offline-indicator', 'index.html');
      expect('la pagina de prueba existe', existsSync(pagina), 'falta');
      const html = Deno.readTextFileSync(pagina);
      expect('la pagina siembra la base con el motor de DER', html.includes('crearMotorNavegador'), 'no siembra');
      expect('la pagina declara las MISMAS entidades que el componente', html.includes("plural: 'conexion'"), 'declara otras entidades');
      expect('la pagina marca el listo', html.includes('offlineIndicatorReady'), 'no marca el listo');
      const indice = Deno.readTextFileSync(join(Root, 'view', 'index.html'));
      expect('la pagina esta en el indice de prueba', indice.includes('offline-indicator/'), 'no esta en el indice');
    },
  },
]);
