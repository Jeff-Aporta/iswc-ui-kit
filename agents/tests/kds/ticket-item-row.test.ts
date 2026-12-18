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
import { APP_TAGS, ROUTES } from '../../../src/js/kit-tags.ts';
import {
  ENTITY_ORDER_ITEMS,
  STATES_LINE,
  lineState,
  RowLine,
  normalizeLine,
} from '../../../src/js/components/iswu/kds/utils/order.ts';

const Root = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const Folder = join(Root, 'src', 'js', 'components', 'iswu', 'kds');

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
    nombre: 'W-TIR-01 la linea es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-ticket-item-row'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', ROUTES['iswc-ticket-item-row'] === 'js/components/iswu/kds/ticket-item-row', `ruta="${ROUTES['iswc-ticket-item-row'] ?? ''}"`);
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
        expect(`${nombre} existe`, existsSync(join(Folder, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(Folder, 'ticket-item-row.json'), 'utf8')) as { $schema?: string; tag?: string; category?: string; events?: { name: string }[] };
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
      const linea = normalizeLine({ id: ' i1 ', nombre: ' Lomo a la parrilla ', cantidad: 2, nota: ' Término medio ' });
      expect('el identificador se limpia', linea?.id === 'i1', `id="${linea?.id ?? ''}"`);
      expect('el nombre se limpia', linea?.nombre === 'Lomo a la parrilla', `nombre="${linea?.nombre ?? ''}"`);
      expect('la cantidad se queda', linea?.cantidad === 2, `cantidad=${linea?.cantidad ?? 0}`);
      expect('la nota se limpia', linea?.nota === 'Término medio', `nota="${linea?.nota ?? ''}"`);
      expect('el estado por defecto es pendiente', linea?.estado === 'pendiente', `estado="${linea?.estado ?? ''}"`);

      const withoutDish = normalizeLine({ id: 'i2', nombre: '   ', cantidad: 3 });
      expect('la linea sin plato no vale', withoutDish === null, `linea="${JSON.stringify(withoutDish)}"`);
      const vacia = normalizeLine(null);
      expect('la linea vacia no vale', vacia === null, `linea="${JSON.stringify(vacia)}"`);

      const withZero = normalizeLine({ id: 'i3', nombre: 'Papas', cantidad: 0 });
      expect('la cantidad es de una o mas', withZero?.cantidad === 1, `cantidad=${withZero?.cantidad ?? 0}`);
      const withNoteEmpty = normalizeLine({ id: 'i4', nombre: 'Papas', nota: '  ' });
      expect('la nota vacia no es nota', withNoteEmpty?.nota === undefined, `nota="${withNoteEmpty?.nota ?? ''}"`);

      const ofBoard = normalizeLine({ id: 'i5', name: 'Hamburguesa', orderId: 'K-1', stationId: 'parrilla', quantity: 2, note: 'Sin queso', state: 'ready' });
      expect('la linea del tablero se entiende', ofBoard?.nombre === 'Hamburguesa', `nombre="${ofBoard?.nombre ?? ''}"`);
      expect('la comanda del tablero se entiende', ofBoard?.comandaId === 'K-1', `comanda="${ofBoard?.comandaId ?? ''}"`);
      expect('la estacion del tablero se entiende', ofBoard?.estacionId === 'parrilla', `estacion="${ofBoard?.estacionId ?? ''}"`);
      expect('el estado listo del tablero es listo', ofBoard?.estado === 'listo', `estado="${ofBoard?.estado ?? ''}"`);
    },
  },
  {
    nombre: 'W-TIR-04 el estado de preparacion tiene tres pasos y la linea se guarda en la tabla de la comanda',
    categoria: 'what',
    correr({ expect }) {
      expect('hay tres estados', STATES_LINE.length === 3, `estados=${STATES_LINE.length}`);
      expect('el primero es pendiente', STATES_LINE[0] === 'pendiente', `estado="${STATES_LINE[0] ?? ''}"`);
      expect('el segundo es preparando', STATES_LINE[1] === 'preparando', `estado="${STATES_LINE[1] ?? ''}"`);
      expect('el tercero es listo', STATES_LINE[2] === 'listo', `estado="${STATES_LINE[2] ?? ''}"`);
      expect('lo desconocido es pendiente', lineState('inventado') === 'pendiente', `estado="${lineState('inventado')}"`);
      expect('preparando se respeta', lineState('PREPARANDO') === 'preparando', `estado="${lineState('PREPARANDO')}"`);
      expect('listo se respeta', lineState('listo') === 'listo', `estado="${lineState('listo')}"`);

      const fila = RowLine({ id: 'i1', comandaId: 'K-1042', nombre: 'Lomo', cantidad: 2, nota: 'Término medio', estacionId: 'parrilla', estado: 'preparando' });
      expect('la fila trae el plato', fila.nombre === 'Lomo', `nombre="${fila.nombre ?? ''}"`);
      expect('la fila trae la cantidad', fila.cantidad === 2, `cantidad=${fila.cantidad ?? 0}`);
      expect('la fila trae la nota', fila.nota === 'Término medio', `nota="${fila.nota ?? ''}"`);
      expect('la fila trae el estado', fila.estado === 'preparando', `estado="${fila.estado ?? ''}"`);

      expect('la linea se guarda en la tabla de la comanda', ENTITY_ORDER_ITEMS.plural === 'comanda_items', `tabla="${ENTITY_ORDER_ITEMS.plural}"`);
      const columnas = Object.keys(ENTITY_ORDER_ITEMS.schema.columns);
      for (const columna of ['id', 'comandaId', 'nombre', 'cantidad', 'nota', 'estado']) {
        expect(`la tabla tiene la columna ${columna}`, columnas.includes(columna), 'falta');
      }
    },
  },
]);
