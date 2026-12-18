// @contexto INDICE.md · agents/skills/README.md
// kds-board.test.ts — el tablero de la cocina (`<iswc-kds-board>`): su registro en la LIB, sus cuatro archivos y
// las reglas del tablero (limpiar estaciones, comandas e ítems, agruparlos por estación y medir el retraso).
//
//   W-KB-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-KB-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-KB-03  las estaciones, las comandas y los items sucios se limpian.
//   W-KB-04  los tickets se agrupan por estacion y el retraso se avisa.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES } from '../../../src/js/kit-tags.ts';
import {
  elapsedMinutes,
  formatStopwatch,
  normalizeItems,
  normalizeOrders,
  normalizeStations,
  sentAt,
  ticketsByStation,
} from '../../../src/js/components/iswu/kds/utils/kds.ts';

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
    nombre: 'W-KB-01 el tablero es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-kds-board'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', ROUTES['iswc-kds-board'] === 'js/components/iswu/kds/kds-board', `ruta="${ROUTES['iswc-kds-board'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-kds-board');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('kds/kds-board.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-KB-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['kds-board.ts', 'kds-board.scss', 'kds-board.md', 'kds-board.json']) {
        expect(`${nombre} existe`, existsSync(join(Folder, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(Folder, 'kds-board.json'), 'utf8')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-kds-board', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara la carga', ficha.events?.some((e) => e.name === 'iswc-kds-load') ?? false, 'falta iswc-kds-load');
      expect('la ficha declara el listo', ficha.events?.some((e) => e.name === 'iswc-kds-ready') ?? false, 'falta iswc-kds-ready');
      expect('la ficha declara el timbre', ficha.events?.some((e) => e.name === 'iswc-kds-bell') ?? false, 'falta iswc-kds-bell');
      expect('la ficha declara el aviso', ficha.events?.some((e) => e.name === 'iswc-kds-alert') ?? false, 'falta iswc-kds-alert');
    },
  },
  {
    nombre: 'W-KB-03 las estaciones, las comandas y los items sucios se limpian',
    categoria: 'what',
    correr({ expect }) {
      const estaciones = normalizeStations([
        { id: ' fritos ', name: ' Fritos ', order: 2, warningMinutes: 5 },
        { id: 'parrilla', name: '', order: 1 },
        { id: '', name: 'Sin id' },
      ]);
      expect('la estacion sin id no vale', estaciones.length === 2, `estaciones=${estaciones.length}`);
      expect('las estaciones van por orden', estaciones[0]?.id === 'parrilla', `id="${estaciones[0]?.id ?? ''}"`);
      expect('el identificador se limpia', estaciones[1]?.id === 'fritos', `id="${estaciones[1]?.id ?? ''}"`);
      expect('la estacion sin nombre toma su id', estaciones[0]?.name === 'parrilla', `name="${estaciones[0]?.name ?? ''}"`);
      expect('la estacion sin aviso toma el defecto', estaciones[0]?.warningMinutes === 10, `aviso=${estaciones[0]?.warningMinutes ?? 0}`);

      const comandas = normalizeOrders([
        { id: 'K-1', state: 'listo', priority: 'alta' },
        { id: '', table: 'Mesa 1' },
      ]);
      expect('la comanda sin id no vale', comandas.length === 1, `comandas=${comandas.length}`);
      expect('el estado listo se respeta', comandas[0]?.state === 'ready', `estado="${comandas[0]?.state ?? ''}"`);
      expect('la prioridad alta se respeta', comandas[0]?.priority === 'high', `prioridad="${comandas[0]?.priority ?? ''}"`);

      const items = normalizeItems([
        { id: 'i1', orderId: 'K-1', name: 'Lomo', stationId: 'parrilla', quantity: 0 },
        { id: 'i2', orderId: 'K-1', name: '  ' },
        { id: 'i3', orderId: '', name: 'Papas' },
      ]);
      expect('el item sin nombre no vale', items.length === 1, `items=${items.length}`);
      expect('el item sin comanda no vale', items[0]?.id === 'i1', `id="${items[0]?.id ?? ''}"`);
      expect('la cantidad es de una o mas', items[0]?.quantity === 1, `cantidad=${items[0]?.quantity ?? 0}`);
    },
  },
  {
    nombre: 'W-KB-04 los tickets se agrupan por estacion y el retraso se avisa',
    categoria: 'what',
    correr({ expect }) {
      const ahora = Date.now();
      const estaciones = normalizeStations([
        { id: 'parrilla', name: 'Parrilla', order: 1, warningMinutes: 8 },
        { id: 'fritos', name: 'Fritos', order: 2, warningMinutes: 5 },
      ]);
      const comandas = normalizeOrders([
        { id: 'K-1', sentAt: new Date(ahora - 12 * 60000).toISOString() },
        { id: 'K-2', sentAt: new Date(ahora - 2 * 60000).toISOString() },
      ]);
      const items = normalizeItems([
        { id: 'i1', orderId: 'K-1', name: 'Lomo', stationId: 'parrilla' },
        { id: 'i2', orderId: 'K-1', name: 'Papas', stationId: 'fritos' },
        { id: 'i3', orderId: 'K-2', name: 'Hamburguesa', stationId: 'parrilla' },
      ]);
      const tickets = ticketsByStation(comandas, items, estaciones, ahora);
      expect('cada comanda sale en su estacion', tickets.length === 3, `tickets=${tickets.length}`);
      const tarde = tickets.find((ticket) => ticket.order.id === 'K-1' && ticket.station.id === 'parrilla');
      expect('la comanda vieja esta retrasada', tarde?.delayed === true, `delayed=${tarde?.delayed ?? false}`);
      expect('la comanda vieja lleva doce minutos', tarde?.minutes === 12, `minutos=${tarde?.minutes ?? 0}`);
      const nueva = tickets.find((ticket) => ticket.order.id === 'K-2');
      expect('la comanda nueva no esta retrasada', nueva?.delayed === false, `delayed=${nueva?.delayed ?? true}`);
      expect('la comanda nueva lleva dos minutos', nueva?.minutes === 2, `minutos=${nueva?.minutes ?? 0}`);
      const listos = ticketsByStation(
        normalizeOrders([{ id: 'K-3', state: 'listo' }]),
        normalizeItems([{ id: 'i4', orderId: 'K-3', name: 'Lomo', stationId: 'parrilla' }]),
        estaciones,
        ahora,
      );
      expect('la comanda lista no sale', listos.length === 0, `tickets=${listos.length}`);
      expect('el cronometro se cuenta en minutos y segundos', formatStopwatch(754) === '12:34', `cronometro="${formatStopwatch(754)}"`);
      expect('los minutos son los que pasan', elapsedMinutes(sentAt(new Date(ahora - 5 * 60000).toISOString()), ahora) === 5, 'minutos');
    },
  },
]);
