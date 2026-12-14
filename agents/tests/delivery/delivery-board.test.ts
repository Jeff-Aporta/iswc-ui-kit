// @contexto INDICE.md · agents/skills/README.md
// delivery-board.test.ts — la bandeja de delivery (`<iswc-delivery-board>`): su registro en la LIB, sus cuatro
// archivos y las reglas de la bandeja (limpiar pedidos e ítems, entender el estado, agrupar por estado y
// aceptar sola).
//
//   W-DB-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-DB-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-DB-03  los pedidos y los items sucios se limpian (y el estado se entiende en español).
//   W-DB-04  los pedidos se agrupan por estado (y el canal filtra).
//   W-DB-05  la bandeja avanza de estado en estado (y el estado siguiente es el que toca).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  DELIVERY_STATES,
  itemsOfOrder,
  nextState,
  normalizeItems,
  normalizeOrders,
  ordersByState,
  stateName,
  stateOf,
} from '../../../src/js/components/iswu/delivery/utils/delivery.ts';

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
    nombre: 'W-DB-01 la bandeja es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-delivery-board'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-delivery-board'] === 'js/components/iswu/delivery/delivery-board', `ruta="${RUTAS['iswc-delivery-board'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-delivery-board');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('delivery/delivery-board.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-DB-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['delivery-board.ts', 'delivery-board.scss', 'delivery-board.md', 'delivery-board.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'delivery-board.json'), 'utf8')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-delivery-board', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara la carga', ficha.events?.some((e) => e.name === 'iswc-delivery-load') ?? false, 'falta iswc-delivery-load');
      expect('la ficha declara la aceptacion', ficha.events?.some((e) => e.name === 'iswc-delivery-accepted') ?? false, 'falta iswc-delivery-accepted');
      expect('la ficha declara el avance', ficha.events?.some((e) => e.name === 'iswc-delivery-moved') ?? false, 'falta iswc-delivery-moved');
      expect('la ficha declara la entrega', ficha.events?.some((e) => e.name === 'iswc-delivery-delivered') ?? false, 'falta iswc-delivery-delivered');
    },
  },
  {
    nombre: 'W-DB-03 los pedidos y los items sucios se limpian (y el estado se entiende en español)',
    categoria: 'what',
    correr({ expect }) {
      const pedidos = normalizeOrders([
        { id: ' D-1 ', channel: ' Web ', state: 'en preparación', total: 48000 },
        { id: '', client: 'Ana' },
        { id: 'D-2', channel: 'App' },
      ]);
      expect('el pedido sin id no vale', pedidos.length === 2, `pedidos=${pedidos.length}`);
      expect('el identificador se limpia', pedidos[0]?.id === 'D-1', `id="${pedidos[0]?.id ?? ''}"`);
      expect('el canal se limpia', pedidos[0]?.channel === 'Web', `canal="${pedidos[0]?.channel ?? ''}"`);
      expect('el estado en español se entiende', pedidos[0]?.state === 'preparing', `estado="${pedidos[0]?.state ?? ''}"`);
      expect('el total se lee', pedidos[0]?.total === 48000, `total=${pedidos[0]?.total ?? 0}`);
      expect('el pedido sin estado es recibido', pedidos[1]?.state === 'received', `estado="${pedidos[1]?.state ?? ''}"`);

      expect('en camino es el estado del camino', stateOf('en camino') === 'onway', 'estado');
      expect('entregado es el estado final', stateOf('entregado') === 'delivered', 'estado');
      expect('lo que no se conoce es recibido', stateOf('cualquier cosa') === 'received', 'estado');
      expect('el estado se guarda con su nombre', stateName('onway') === 'en camino', `nombre="${stateName('onway')}"`);

      const items = normalizeItems([
        { id: 'i1', orderId: 'D-1', name: 'Bandeja', quantity: 0 },
        { id: 'i2', orderId: 'D-1', name: '  ' },
        { id: 'i3', orderId: '', name: 'Papas' },
      ]);
      expect('el item sin nombre no vale', items.length === 1, `items=${items.length}`);
      expect('la cantidad es de una o mas', items[0]?.quantity === 1, `cantidad=${items[0]?.quantity ?? 0}`);
      expect('los items son del pedido', itemsOfOrder(items, 'D-1').length === 1, `items=${itemsOfOrder(items, 'D-1').length}`);
    },
  },
  {
    nombre: 'W-DB-04 los pedidos se agrupan por estado (y el canal filtra)',
    categoria: 'what',
    correr({ expect }) {
      const pedidos = normalizeOrders([
        { id: 'D-1', channel: 'Web', state: 'received' },
        { id: 'D-2', channel: 'App', state: 'preparing' },
        { id: 'D-3', channel: 'Web', state: 'onway' },
        { id: 'D-4', channel: 'App', state: 'delivered' },
      ]);
      const columnas = ordersByState(pedidos);
      expect('la columna de recibido tiene su pedido', columnas.received.length === 1, `recibido=${columnas.received.length}`);
      expect('la columna de preparacion tiene su pedido', columnas.preparing.length === 1, `preparacion=${columnas.preparing.length}`);
      expect('la columna de camino tiene su pedido', columnas.onway.length === 1, `camino=${columnas.onway.length}`);
      expect('la columna de entregado tiene su pedido', columnas.delivered.length === 1, `entregado=${columnas.delivered.length}`);
      const soloWeb = ordersByState(pedidos, 'web');
      expect('el canal filtra', soloWeb.received.length === 1 && soloWeb.preparing.length === 0, `recibido=${soloWeb.received.length}`);
      expect('los cuatro estados son las columnas', DELIVERY_STATES.length === 4, `estados=${DELIVERY_STATES.length}`);
    },
  },
  {
    nombre: 'W-DB-05 la bandeja avanza de estado en estado',
    categoria: 'what',
    correr({ expect }) {
      expect('recibido va a preparacion', nextState('received') === 'preparing', `estado="${nextState('received') ?? ''}"`);
      expect('preparacion va a camino', nextState('preparing') === 'onway', `estado="${nextState('preparing') ?? ''}"`);
      expect('camino va a entregado', nextState('onway') === 'delivered', `estado="${nextState('onway') ?? ''}"`);
      expect('entregado no va a ningun lado', nextState('delivered') === null, `estado="${nextState('delivered') ?? ''}"`);
    },
  },
]);
