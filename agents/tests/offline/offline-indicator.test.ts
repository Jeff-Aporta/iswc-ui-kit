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
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  ESTADOS_CONEXION,
  hayRiesgo,
  iconoDeEstado,
  normalizarEstado,
  sinConexion,
} from '../../../src/js/components/iswu/offline/utils/offline-indicator.ts';
import { CLAVE_ESTADO, ENTIDADES_CONEXION } from '../../../src/js/components/iswu/offline/utils/offline-der.ts';
import { readPage } from '../read-page.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'offline');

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
    nombre: 'W-OFI-01 el componente es publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-offline-indicator'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-offline-indicator'] === 'js/components/iswu/offline/offline-indicator', `ruta="${RUTAS['iswc-offline-indicator'] ?? ''}"`);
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
        expect(`el fichero ${archivo} existe`, existsSync(join(CARPETA, archivo)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'offline-indicator.json'))) as { $schema: string; tag: string; sections: unknown[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `esquema="${ficha.$schema}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-offline-indicator', `tag="${ficha.tag}"`);
      expect('la ficha tiene secciones', ficha.sections.length > 0, 'sin secciones');
    },
  },
  {
    nombre: 'W-OFI-03 los tres estados se normalizan',
    categoria: 'what',
    correr({ expect }) {
      expect('hay tres estados', ESTADOS_CONEXION.length === 3, `estados="${ESTADOS_CONEXION.join(',')}"`);
      expect('en linea es en linea', normalizarEstado('online') === 'online', 'no es online');
      expect('la caida es caida', normalizarEstado('offline') === 'offline', 'no es offline');
      expect('el modo avion es forzado', normalizarEstado('forced') === 'forced', 'no es forced');
      expect('el alias en espanol se acepta', normalizarEstado('Sin Conexión') === 'offline', 'no es offline');
      expect('lo que no se conoce es en linea', normalizarEstado('lo-que-sea') === 'online', 'no es online');
      expect('la caida no tiene conexion', sinConexion('offline'), 'si tiene conexion');
      expect('el modo avion no tiene conexion', sinConexion('forced'), 'si tiene conexion');
      expect('en linea tiene conexion', !sinConexion('online'), 'no tiene conexion');
      expect('cada estado tiene su icono', iconoDeEstado('forced') === 'mdi:airplane', `icono="${iconoDeEstado('forced')}"`);
    },
  },
  {
    nombre: 'W-OFI-04 el riesgo de perder informacion solo sale sin conexion y con pendientes',
    categoria: 'what',
    correr({ expect }) {
      expect('en linea no hay riesgo', !hayRiesgo('online', 5), 'hay riesgo');
      expect('sin conexion y sin pendientes no hay riesgo', !hayRiesgo('offline', 0), 'hay riesgo');
      expect('sin conexion con pendientes hay riesgo', hayRiesgo('offline', 3), 'no hay riesgo');
      expect('el modo avion siempre tiene riesgo', hayRiesgo('forced', 0), 'no hay riesgo');
    },
  },
  {
    nombre: 'W-OFI-05 la entidad DER del estado es una sola',
    categoria: 'what',
    correr({ expect }) {
      expect('la entidad tiene su plural', ENTIDADES_CONEXION[0]?.plural === 'conexion', `plural="${ENTIDADES_CONEXION[0]?.plural ?? ''}"`);
      const columnas = ENTIDADES_CONEXION[0]?.schema?.columns ?? {};
      expect('la entidad tiene la clave primaria', columnas['id']?.pk === true, 'sin clave primaria');
      expect('la entidad tiene el estado', 'estado' in columnas, 'sin la columna del estado');
      expect('la entidad tiene los pendientes', 'pendientes' in columnas, 'sin la columna de los pendientes');
      expect('la fila del estado tiene una clave fija', CLAVE_ESTADO === 'actual', `clave="${CLAVE_ESTADO}"`);
    },
  },
  {
    nombre: 'W-OFI-06 la pagina de prueba esta en el indice y sembrada con el motor de DER',
    categoria: 'what',
    correr({ expect }) {
      const pagina = join(RAIZ, 'view', 'offline-indicator', 'index.html');
      expect('la pagina de prueba existe', existsSync(pagina), 'falta');
      const html = readPage(pagina);
      expect('la pagina siembra la base con el motor de DER', html.includes('crearMotorNavegador'), 'no siembra');
      expect('la pagina declara las MISMAS entidades que el componente', html.includes("plural: 'conexion'"), 'declara otras entidades');
      expect('la pagina marca el listo', html.includes('offlineIndicatorReady'), 'no marca el listo');
      const indice = readPage(join(RAIZ, 'view', 'index.html'));
      expect('la pagina esta en el indice de prueba', indice.includes('offline-indicator/'), 'no esta en el indice');
    },
  },
]);
