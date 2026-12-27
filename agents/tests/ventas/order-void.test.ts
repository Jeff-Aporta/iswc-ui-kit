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
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  ESTADO_REINICIO,
  limpiarMotivo,
  motivoValido,
  normalizarEstado,
  normalizarPagos,
  puedeAnular,
  reiniciarPagos,
  totalPagado,
  totalPagos,
} from '../../../src/js/components/iswu/ventas/utils/order-void.ts';
import { COLUMNAS_ANULACION, ENTIDADES_ANULACION } from '../../../src/js/components/iswu/ventas/utils/order-void-der.ts';
import { readPage } from '../read-page.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'ventas');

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
    nombre: 'W-OV-01 el componente es publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-order-void'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-order-void'] === 'js/components/iswu/ventas/order-void', `ruta="${RUTAS['iswc-order-void'] ?? ''}"`);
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
        expect(`el fichero ${archivo} existe`, existsSync(join(CARPETA, archivo)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'order-void.json'))) as { $schema: string; tag: string; sections: unknown[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `esquema="${ficha.$schema}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-order-void', `tag="${ficha.tag}"`);
      expect('la ficha tiene secciones', ficha.sections.length > 0, 'sin secciones');
    },
  },
  {
    nombre: 'W-OV-03 los tres estados de la orden se normalizan',
    categoria: 'what',
    correr({ expect }) {
      expect('abierta es abierta', normalizarEstado('abierta') === 'abierta', 'no es abierta');
      expect('cerrada es cerrada', normalizarEstado('cerrada') === 'cerrada', 'no es cerrada');
      expect('anulada es anulada', normalizarEstado('anulada') === 'anulada', 'no es anulada');
      expect('el alias en espanol se acepta', normalizarEstado('Cancelada') === 'anulada', 'no es anulada');
      expect('lo que no se conoce es abierta', normalizarEstado('lo-que-sea') === 'abierta', 'no es abierta');
    },
  },
  {
    nombre: 'W-OV-04 solo se anula una orden cerrada',
    categoria: 'what',
    correr({ expect }) {
      expect('una orden cerrada se puede anular', puedeAnular('cerrada', false), 'no se puede anular');
      expect('una orden abierta no se puede anular', !puedeAnular('abierta', false), 'se puede anular');
      expect('una orden ya anulada no se puede anular', !puedeAnular('anulada', false), 'se puede anular');
      expect('una orden anulada en la base no se puede anular', !puedeAnular('cerrada', true), 'se puede anular');
    },
  },
  {
    nombre: 'W-OV-05 el motivo es obligatorio',
    categoria: 'what',
    correr({ expect }) {
      expect('un motivo vacio no vale', !motivoValido(''), 'vale');
      expect('un motivo de una palabra corta no vale', !motivoValido('x'), 'vale');
      expect('un motivo de cinco caracteres vale', motivoValido('error'), 'no vale');
      expect('un motivo con espacios vale', motivoValido('error de cobro'), 'no vale');
      expect('el motivo se limpia', limpiarMotivo('  error   de  cobro ') === 'error de cobro', `motivo="${limpiarMotivo('  error   de  cobro ')}"`);
    },
  },
  {
    nombre: 'W-OV-06 al anular los pagos se reinician',
    categoria: 'what',
    correr({ expect }) {
      const pagos = normalizarPagos([
        { id: 'p1', metodo: 'tarjeta', monto: 1000, estado: 'pagado' },
        { id: 'p2', metodo: 'efectivo', monto: 500, estado: 'pendiente' },
      ]);
      expect('los pagos se leen', pagos.length === 2, `pagos=${pagos.length}`);
      const reiniciados = reiniciarPagos(pagos);
      expect('los pagos vuelven a pendiente', reiniciados.every((pago) => pago.estado === ESTADO_REINICIO), 'quedan como estaban');
      expect('lo pagado antes era el total pagado', totalPagado(pagos) === 1000, `total=${totalPagado(pagos)}`);
      expect('un pago anulado no cuenta', totalPagos(normalizarPagos([{ id: 'p3', metodo: 'tarjeta', monto: 700, estado: 'anulado' }])) === 0, 'cuenta');
    },
  },
  {
    nombre: 'W-OV-07 la entidad DER de la anulacion es una sola',
    categoria: 'what',
    correr({ expect }) {
      expect('la entidad tiene su plural', ENTIDADES_ANULACION[0]?.plural === 'anulacion_orden', `plural="${ENTIDADES_ANULACION[0]?.plural ?? ''}"`);
      expect('la entidad tiene la clave primaria', COLUMNAS_ANULACION['id']?.pk === true, 'sin clave primaria');
      expect('la entidad tiene el motivo', 'motivo' in COLUMNAS_ANULACION, 'sin la columna del motivo');
      expect('la entidad tiene la fecha', 'anuladaEn' in COLUMNAS_ANULACION, 'sin la columna de la fecha');
    },
  },
  {
    nombre: 'W-OV-08 la pagina de prueba esta en el indice y sembrada con el motor de DER',
    categoria: 'what',
    correr({ expect }) {
      const pagina = join(RAIZ, 'view', 'order-void', 'index.html');
      expect('la pagina de prueba existe', existsSync(pagina), 'falta');
      const html = readPage(pagina);
      expect('la pagina siembra la base con el motor de DER', html.includes('crearMotorNavegador'), 'no siembra');
      expect('la pagina declara las MISMAS entidades que el componente', html.includes("plural: 'anulacion_orden'"), 'declara otras entidades');
      expect('la pagina marca el listo', html.includes('orderVoidReady'), 'no marca el listo');
      const indice = readPage(join(RAIZ, 'view', 'index.html'));
      expect('la pagina esta en el indice de prueba', indice.includes('order-void/'), 'no esta en el indice');
    },
  },
]);
