// @contexto INDICE.md · agents/skills/README.md
// courier-list.test.ts — la lista de repartidores (`<iswc-courier-list>`): su registro en la LIB, sus cuatro
// archivos y las reglas de la lista (limpiar repartidores, entender el estado, filtrar por estado y ordenar).
//
//   W-CL-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-CL-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-CL-03  los repartidores sucios se limpian (y el estado se entiende en español).
//   W-CL-04  la lista filtra por estado y se ordena (los libres primero, el que mas carga va antes).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  COURIER_FILTERS,
  COURIER_STATES,
  filterCouriers,
  minutesSince,
  normalizeCouriers,
  sortCouriers,
  stateName,
  stateOf,
} from '../../../src/js/components/iswu/delivery/utils/courier.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'delivery');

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
    nombre: 'W-CL-01 la lista es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-courier-list'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-courier-list'] === 'js/components/iswu/delivery/courier-list', `ruta="${RUTAS['iswc-courier-list'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-courier-list');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('delivery/courier-list.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-CL-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['courier-list.ts', 'courier-list.scss', 'courier-list.md', 'courier-list.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'courier-list.json'), 'utf8')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-courier-list', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara la carga', ficha.events?.some((e) => e.name === 'iswc-courier-load') ?? false, 'falta iswc-courier-load');
      expect('la ficha declara la eleccion', ficha.events?.some((e) => e.name === 'iswc-courier-select') ?? false, 'falta iswc-courier-select');
    },
  },
  {
    nombre: 'W-CL-03 los repartidores sucios se limpian (y el estado se entiende en espanol)',
    categoria: 'what',
    correr({ expect }) {
      const repartidores = normalizeCouriers([
        { id: ' R-1 ', name: '  Rosa  ', state: 'ocupado', load: '3', deliveries: -2 },
        { id: '', name: 'Sin identificador' },
        { id: 'R-2' },
      ]);
      expect('el repartidor sin id no vale', repartidores.length === 2, `repartidores=${repartidores.length}`);
      expect('el identificador se limpia', repartidores[0]?.id === 'R-1', `id="${repartidores[0]?.id ?? ''}"`);
      expect('el nombre se limpia', repartidores[0]?.name === 'Rosa', `nombre="${repartidores[0]?.name ?? ''}"`);
      expect('el estado en espanol se entiende', repartidores[0]?.state === 'busy', `estado="${repartidores[0]?.state ?? ''}"`);
      expect('la carga se lee', repartidores[0]?.load === 3, `carga=${repartidores[0]?.load ?? 0}`);
      expect('las entregas no son negativas', repartidores[0]?.deliveries === 0, `entregas=${repartidores[0]?.deliveries ?? -1}`);
      expect('el repartidor sin nombre usa su id', repartidores[1]?.name === 'R-2', `nombre="${repartidores[1]?.name ?? ''}"`);
      expect('el repartidor sin estado es libre', repartidores[1]?.state === 'available', `estado="${repartidores[1]?.state ?? ''}"`);

      expect('en camino es el estado ocupado', stateOf('en camino') === 'busy', 'estado');
      expect('en descanso es el estado de descanso', stateOf('en descanso') === 'resting', 'estado');
      expect('fuera de linea es el estado fuera de linea', stateOf('fuera de línea') === 'offline', 'estado');
      expect('lo que no se conoce es libre', stateOf('cualquier cosa') === 'available', 'estado');
      expect('el estado se guarda con su nombre', stateName('busy') === 'ocupado', `nombre="${stateName('busy')}"`);
      expect('los estados son cuatro', COURIER_STATES.length === 4, `estados=${COURIER_STATES.length}`);
      expect('los filtros son cinco', COURIER_FILTERS.length === 5, `filtros=${COURIER_FILTERS.length}`);
    },
  },
  {
    nombre: 'W-CL-04 la lista filtra por estado y se ordena (los libres primero, el que mas carga va antes)',
    categoria: 'what',
    correr({ expect }) {
      const repartidores = normalizeCouriers([
        { id: 'R-1', name: 'Nena', state: 'offline', load: 0 },
        { id: 'R-2', name: 'Beto', state: 'busy', load: 2 },
        { id: 'R-3', name: 'Rosa', state: 'available', load: 1 },
        { id: 'R-4', name: 'Ana', state: 'available', load: 5 },
      ]);
      const libres = filterCouriers(repartidores, 'available');
      expect('el filtro deja los libres', libres.length === 2, `libres=${libres.length}`);
      expect('el filtro quita los ocupados', libres.every((c) => c.state === 'available'), 'queda uno que no es libre');
      expect('el filtro de todos deja todos', filterCouriers(repartidores, 'all').length === 4, 'faltan repartidores');

      const orden = sortCouriers(repartidores);
      expect('el primero es uno libre', orden[0]?.state === 'available', `estado="${orden[0]?.state ?? ''}"`);
      expect('el primero es el que mas carga tiene', orden[0]?.id === 'R-4', `id="${orden[0]?.id ?? ''}"`);
      expect('el segundo es el otro libre', orden[1]?.id === 'R-3', `id="${orden[1]?.id ?? ''}"`);
      expect('el tercero es el ocupado', orden[2]?.state === 'busy', `estado="${orden[2]?.state ?? ''}"`);
      expect('el ultimo es el que esta fuera de linea', orden[3]?.state === 'offline', `estado="${orden[3]?.state ?? ''}"`);

      const ahora = Date.now();
      expect('los minutos del ultimo punto se cuentan', minutesSince(new Date(ahora - 12 * 60000).toISOString(), ahora) === 12, 'minutos');
      expect('sin sello no hay minutos', minutesSince('', ahora) === 0, 'minutos');
      expect('el futuro no da minutos negativos', minutesSince(new Date(ahora + 60000).toISOString(), ahora) === 0, 'minutos');
    },
  },
]);
