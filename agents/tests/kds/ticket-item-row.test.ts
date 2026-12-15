// @contexto INDICE.md · agents/skills/README.md
// ticket-item-row.test.ts — la línea de comanda (`<iswc-ticket-item-row>`): su registro en la LIB, sus cuatro
// archivos y las reglas de la línea (limpiar el plato, la cantidad y el estado de preparación).
//
//   W-TIR-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-TIR-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-TIR-03  la linea sucia se limpia (el plato, la cantidad, la nota y el estado).
//   W-TIR-04  el estado de preparacion tiene tres pasos y la linea se guarda en la tabla de la comanda.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  ENTIDAD_COMANDA_ITEMS,
  ESTADOS_LINEA,
  estadoDeLinea,
  lineaDeFila,
  normalizarLinea,
} from '../../../src/js/components/iswu/kds/utils/comanda.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'kds');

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
    nombre: 'W-TIR-01 la linea es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-ticket-item-row'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-ticket-item-row'] === 'js/components/iswu/kds/ticket-item-row', `ruta="${RUTAS['iswc-ticket-item-row'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-ticket-item-row');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('kds/ticket-item-row.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-TIR-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['ticket-item-row.ts', 'ticket-item-row.scss', 'ticket-item-row.md', 'ticket-item-row.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'ticket-item-row.json'), 'utf8')) as { $schema?: string; tag?: string; category?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-ticket-item-row', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha es de la categoria kds', ficha.category === 'kds', `categoria="${ficha.category ?? ''}"`);
      expect('la ficha declara la carga', ficha.events?.some((e) => e.name === 'iswc-ticket-item-load') ?? false, 'falta iswc-ticket-item-load');
      expect('la ficha declara el cambio de estado', ficha.events?.some((e) => e.name === 'iswc-ticket-item-state') ?? false, 'falta iswc-ticket-item-state');
    },
  },
  {
    nombre: 'W-TIR-03 la linea sucia se limpia (el plato, la cantidad, la nota y el estado)',
    categoria: 'what',
    correr({ expect }) {
      const linea = normalizarLinea({ id: ' i1 ', nombre: ' Lomo a la parrilla ', cantidad: 2, nota: ' Término medio ' });
      expect('el identificador se limpia', linea?.id === 'i1', `id="${linea?.id ?? ''}"`);
      expect('el nombre se limpia', linea?.nombre === 'Lomo a la parrilla', `nombre="${linea?.nombre ?? ''}"`);
      expect('la cantidad se queda', linea?.cantidad === 2, `cantidad=${linea?.cantidad ?? 0}`);
      expect('la nota se limpia', linea?.nota === 'Término medio', `nota="${linea?.nota ?? ''}"`);
      expect('el estado por defecto es pendiente', linea?.estado === 'pendiente', `estado="${linea?.estado ?? ''}"`);

      const sinPlato = normalizarLinea({ id: 'i2', nombre: '   ', cantidad: 3 });
      expect('la linea sin plato no vale', sinPlato === null, `linea="${JSON.stringify(sinPlato)}"`);
      const vacia = normalizarLinea(null);
      expect('la linea vacia no vale', vacia === null, `linea="${JSON.stringify(vacia)}"`);

      const conCero = normalizarLinea({ id: 'i3', nombre: 'Papas', cantidad: 0 });
      expect('la cantidad es de una o mas', conCero?.cantidad === 1, `cantidad=${conCero?.cantidad ?? 0}`);
      const conNotaVacia = normalizarLinea({ id: 'i4', nombre: 'Papas', nota: '  ' });
      expect('la nota vacia no es nota', conNotaVacia?.nota === undefined, `nota="${conNotaVacia?.nota ?? ''}"`);

      const delTablero = normalizarLinea({ id: 'i5', name: 'Hamburguesa', orderId: 'K-1', stationId: 'parrilla', quantity: 2, note: 'Sin queso', state: 'ready' });
      expect('la linea del tablero se entiende', delTablero?.nombre === 'Hamburguesa', `nombre="${delTablero?.nombre ?? ''}"`);
      expect('la comanda del tablero se entiende', delTablero?.comandaId === 'K-1', `comanda="${delTablero?.comandaId ?? ''}"`);
      expect('la estacion del tablero se entiende', delTablero?.estacionId === 'parrilla', `estacion="${delTablero?.estacionId ?? ''}"`);
      expect('el estado listo del tablero es listo', delTablero?.estado === 'listo', `estado="${delTablero?.estado ?? ''}"`);
    },
  },
  {
    nombre: 'W-TIR-04 el estado de preparacion tiene tres pasos y la linea se guarda en la tabla de la comanda',
    categoria: 'what',
    correr({ expect }) {
      expect('hay tres estados', ESTADOS_LINEA.length === 3, `estados=${ESTADOS_LINEA.length}`);
      expect('el primero es pendiente', ESTADOS_LINEA[0] === 'pendiente', `estado="${ESTADOS_LINEA[0] ?? ''}"`);
      expect('el segundo es preparando', ESTADOS_LINEA[1] === 'preparando', `estado="${ESTADOS_LINEA[1] ?? ''}"`);
      expect('el tercero es listo', ESTADOS_LINEA[2] === 'listo', `estado="${ESTADOS_LINEA[2] ?? ''}"`);
      expect('lo desconocido es pendiente', estadoDeLinea('inventado') === 'pendiente', `estado="${estadoDeLinea('inventado')}"`);
      expect('preparando se respeta', estadoDeLinea('PREPARANDO') === 'preparando', `estado="${estadoDeLinea('PREPARANDO')}"`);
      expect('listo se respeta', estadoDeLinea('listo') === 'listo', `estado="${estadoDeLinea('listo')}"`);

      const fila = lineaDeFila({ id: 'i1', comandaId: 'K-1042', nombre: 'Lomo', cantidad: 2, nota: 'Término medio', estacionId: 'parrilla', estado: 'preparando' });
      expect('la fila trae el plato', fila.nombre === 'Lomo', `nombre="${fila.nombre ?? ''}"`);
      expect('la fila trae la cantidad', fila.cantidad === 2, `cantidad=${fila.cantidad ?? 0}`);
      expect('la fila trae la nota', fila.nota === 'Término medio', `nota="${fila.nota ?? ''}"`);
      expect('la fila trae el estado', fila.estado === 'preparando', `estado="${fila.estado ?? ''}"`);

      expect('la linea se guarda en la tabla de la comanda', ENTIDAD_COMANDA_ITEMS.plural === 'comanda_items', `tabla="${ENTIDAD_COMANDA_ITEMS.plural}"`);
      const columnas = Object.keys(ENTIDAD_COMANDA_ITEMS.schema.columns);
      for (const columna of ['id', 'comandaId', 'nombre', 'cantidad', 'nota', 'estado']) {
        expect(`la tabla tiene la columna ${columna}`, columnas.includes(columna), 'falta');
      }
    },
  },
]);
