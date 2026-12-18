// @contexto INDICE.md · agents/skills/README.md
// order-void.test.ts — la anulacion de una orden (`<iswc-order-void>`): su registro en la LIB, sus cuatro
// archivos y las reglas del dominio (los estados de la orden, el motivo obligatorio, el reinicio de los
// pagos y la entidad DER de la anulacion).
//
//   W-OV-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-OV-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-OV-03  los tres estados de la orden se normalizan (abierta, cerrada y anulada).
//   W-OV-04  solo se anula una orden cerrada (y no una orden ya anulada).
//   W-OV-05  el motivo es obligatorio (cinco caracteres o mas).
//   W-OV-06  al anular, los pagos se reinician (vuelven a pendiente) y lo anulado no cuenta.
//   W-OV-07  la entidad DER de la anulacion es UNA sola y la comparten el componente y la pagina de prueba.
//   W-OV-08  la pagina de prueba esta en el indice de prueba y sembrada con el motor de DER.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES } from '../../../src/js/kit-tags.ts';
import {
  RESTART_STATE,
  clearReason,
  reasonValid,
  normalizeState,
  normalizePayments,
  canVoid,
  restartPayments,
  totalPaid,
  totalPayments,
} from '../../../src/js/components/iswu/ventas/utils/order-void.ts';
import { COLUMNS_VOID, ENTITIES_VOID } from '../../../src/js/components/iswu/ventas/utils/order-void-der.ts';

const Root = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const Folder = join(Root, 'src', 'js', 'components', 'iswu', 'ventas');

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
    nombre: 'W-OV-01 el componente es publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-order-void'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', ROUTES['iswc-order-void'] === 'js/components/iswu/ventas/order-void', `ruta="${ROUTES['iswc-order-void'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-order-void');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al componente', (ficha?.file ?? '').includes('ventas/order-void.json'), `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-OV-02 el componente tiene los cuatro archivos',
    categoria: 'what',
    correr({ expect }) {
      for (const archivo of ['order-void.ts', 'order-void.scss', 'order-void.md', 'order-void.json']) {
        expect(`el fichero ${archivo} existe`, existsSync(join(Folder, archivo)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(Folder, 'order-void.json'))) as { $schema: string; tag: string; sections: unknown[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `esquema="${ficha.$schema}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-order-void', `tag="${ficha.tag}"`);
      expect('la ficha tiene secciones', ficha.sections.length > 0, 'sin secciones');
    },
  },
  {
    nombre: 'W-OV-03 los tres estados de la orden se normalizan',
    categoria: 'what',
    correr({ expect }) {
      expect('abierta es abierta', normalizeState('abierta') === 'abierta', 'no es abierta');
      expect('cerrada es cerrada', normalizeState('cerrada') === 'cerrada', 'no es cerrada');
      expect('anulada es anulada', normalizeState('anulada') === 'anulada', 'no es anulada');
      expect('el alias en espanol se acepta', normalizeState('Cancelada') === 'anulada', 'no es anulada');
      expect('lo que no se conoce es abierta', normalizeState('lo-que-sea') === 'abierta', 'no es abierta');
    },
  },
  {
    nombre: 'W-OV-04 solo se anula una orden cerrada',
    categoria: 'what',
    correr({ expect }) {
      expect('una orden cerrada se puede anular', canVoid('cerrada', false), 'no se puede anular');
      expect('una orden abierta no se puede anular', !canVoid('abierta', false), 'se puede anular');
      expect('una orden ya anulada no se puede anular', !canVoid('anulada', false), 'se puede anular');
      expect('una orden anulada en la base no se puede anular', !canVoid('cerrada', true), 'se puede anular');
    },
  },
  {
    nombre: 'W-OV-05 el motivo es obligatorio',
    categoria: 'what',
    correr({ expect }) {
      expect('un motivo vacio no vale', !reasonValid(''), 'vale');
      expect('un motivo de una palabra corta no vale', !reasonValid('x'), 'vale');
      expect('un motivo de cinco caracteres vale', reasonValid('error'), 'no vale');
      expect('un motivo con espacios vale', reasonValid('error de cobro'), 'no vale');
      expect('el motivo se limpia', clearReason('  error   de  cobro ') === 'error de cobro', `motivo="${clearReason('  error   de  cobro ')}"`);
    },
  },
  {
    nombre: 'W-OV-06 al anular los pagos se reinician',
    categoria: 'what',
    correr({ expect }) {
      const pagos = normalizePayments([
        { id: 'p1', metodo: 'tarjeta', monto: 1000, estado: 'pagado' },
        { id: 'p2', metodo: 'efectivo', monto: 500, estado: 'pendiente' },
      ]);
      expect('los pagos se leen', pagos.length === 2, `pagos=${pagos.length}`);
      const reiniciados = restartPayments(pagos);
      expect('los pagos vuelven a pendiente', reiniciados.every((pago) => pago.estado === RESTART_STATE), 'quedan como estaban');
      expect('lo pagado antes era el total pagado', totalPaid(pagos) === 1000, `total=${totalPaid(pagos)}`);
      expect('un pago anulado no cuenta', totalPayments(normalizePayments([{ id: 'p3', metodo: 'tarjeta', monto: 700, estado: 'anulado' }])) === 0, 'cuenta');
    },
  },
  {
    nombre: 'W-OV-07 la entidad DER de la anulacion es una sola',
    categoria: 'what',
    correr({ expect }) {
      expect('la entidad tiene su plural', ENTITIES_VOID[0]?.plural === 'anulacion_orden', `plural="${ENTITIES_VOID[0]?.plural ?? ''}"`);
      expect('la entidad tiene la clave primaria', COLUMNS_VOID['id']?.pk === true, 'sin clave primaria');
      expect('la entidad tiene el motivo', 'motivo' in COLUMNS_VOID, 'sin la columna del motivo');
      expect('la entidad tiene la fecha', 'anuladaEn' in COLUMNS_VOID, 'sin la columna de la fecha');
    },
  },
  {
    nombre: 'W-OV-08 la pagina de prueba esta en el indice y sembrada con el motor de DER',
    categoria: 'what',
    correr({ expect }) {
      const pagina = join(Root, 'view', 'order-void', 'index.html');
      expect('la pagina de prueba existe', existsSync(pagina), 'falta');
      const html = Deno.readTextFileSync(pagina);
      expect('la pagina siembra la base con el motor de DER', html.includes('crearMotorNavegador'), 'no siembra');
      expect('la pagina declara las MISMAS entidades que el componente', html.includes("plural: 'anulacion_orden'"), 'declara otras entidades');
      expect('la pagina marca el listo', html.includes('orderVoidReady'), 'no marca el listo');
      const indice = Deno.readTextFileSync(join(Root, 'view', 'index.html'));
      expect('la pagina esta en el indice de prueba', indice.includes('order-void/'), 'no esta en el indice');
    },
  },
]);
