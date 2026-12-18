// @contexto INDICE.md · agents/skills/README.md
// cash-session.test.ts — el turno y la caja (`<iswc-cash-session>`): su registro en la LIB, sus cuatro archivos y
// las reglas del turno (abrir con el efectivo inicial, sumar los movimientos, calcular lo esperado y cerrar).
//
//   W-CSE-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-CSE-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-CSE-03  los movimientos se limpian y el efectivo esperado se calcula bien (lo que no es efectivo no suma).
//   W-CSE-04  el turno se abre con el efectivo inicial y un turno cerrado no se vuelve a abrir ni a cerrar.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES } from '../../../src/js/kit-tags.ts';
import {
  thisOpen,
  thisClosed,
  OpenReason,
  CloseReason,
  normalizeState,
  normalizeMovements,
  numero,
  summaryShift,
} from '../../../src/js/components/iswu/cash/utils/cash-session.ts';

const Root = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const Folder = join(Root, 'src', 'js', 'components', 'iswu', 'cash');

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
    nombre: 'W-CSE-01 el turno es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-cash-session'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', ROUTES['iswc-cash-session'] === 'js/components/iswu/cash/cash-session', `ruta="${ROUTES['iswc-cash-session'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-cash-session');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('cash/cash-session.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-CSE-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['cash-session.ts', 'cash-session.scss', 'cash-session.md', 'cash-session.json']) {
        expect(`${nombre} existe`, existsSync(join(Folder, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(Folder, 'cash-session.json'))) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-cash-session', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara la apertura', ficha.events?.some((e) => e.name === 'iswc-cash-open') ?? false, 'falta iswc-cash-open');
      expect('la ficha declara el cierre X', ficha.events?.some((e) => e.name === 'iswc-cash-close-x') ?? false, 'falta iswc-cash-close-x');
      expect('la ficha declara el cierre Z', ficha.events?.some((e) => e.name === 'iswc-cash-close-z') ?? false, 'falta iswc-cash-close-z');
      expect('la ficha declara el bloqueo', ficha.events?.some((e) => e.name === 'iswc-cash-blocked') ?? false, 'falta iswc-cash-blocked');
      const doc = Deno.readTextFileSync(join(Folder, 'cash-session.md'));
      expect('la ficha del componente tiene el frontmatter', doc.startsWith('---\n'), 'no empieza por el frontmatter');
      expect('la ficha del componente declara el tag', doc.includes('tag: iswc-cash-session'), 'falta tag: iswc-cash-session');
    },
  },
  {
    nombre: 'W-CSE-03 los movimientos se limpian y el efectivo esperado se calcula bien',
    categoria: 'what',
    correr({ expect }) {
      const dirtyItems = normalizeMovements([
        { id: ' m1 ', type: ' SALE ', amount: '80000', note: ' Mesa 4 ' },
        { id: 'm1', type: 'sale', amount: 10 },
        { id: '', type: 'sale', amount: 10 },
        { id: 'm2', type: 'desconocido', amount: 5000 },
        null,
      ]);
      expect('los movimientos sucios se limpian', dirtyItems.length === 2, `movimientos=${dirtyItems.length}`);
      expect('el identificador se limpia', dirtyItems[0]?.id === 'm1', `id="${dirtyItems[0]?.id ?? ''}"`);
      expect('el tipo se limpia', dirtyItems[0]?.type === 'sale', `tipo="${dirtyItems[0]?.type ?? ''}"`);
      expect('el importe es un numero', dirtyItems[0]?.amount === 80000, `importe=${dirtyItems[0]?.amount ?? ''}`);
      expect('el movimiento repetido se descarta', !dirtyItems.some((m) => m.id === 'm1' && m.amount === 10), JSON.stringify(dirtyItems));
      expect('el movimiento sin identificador se descarta', !dirtyItems.some((m) => m.id === ''), JSON.stringify(dirtyItems));
      expect('el tipo desconocido es un ingreso de caja', dirtyItems[1]?.type === 'in', `tipo="${dirtyItems[1]?.type ?? ''}"`);

      const resumen = summaryShift({
        opening: 50000,
        movements: [
          { id: 'a', type: 'sale', amount: 80000, note: '' },
          { id: 'b', type: 'sale', amount: 45000, note: '' },
          { id: 'c', type: 'payment', amount: 40000, note: '' },
          { id: 'd', type: 'in', amount: 10000, note: '' },
          { id: 'e', type: 'out', amount: 15000, note: '' },
        ],
        counted: 170000,
      });
      expect('las ventas en efectivo se suman', resumen.sales === 125000, `sales=${resumen.sales}`);
      expect('los otros medios de pago se cuentan aparte', resumen.payments === 40000, `payments=${resumen.payments}`);
      expect('los ingresos de caja se suman', resumen.cashIn === 10000, `cashIn=${resumen.cashIn}`);
      expect('los egresos de caja se restan', resumen.cashOut === 15000, `cashOut=${resumen.cashOut}`);
      expect('lo esperado es el inicial mas las ventas mas los ingresos menos los egresos', resumen.expected === 170000, `expected=${resumen.expected}`);
      expect('los pagos con tarjeta no son efectivo', resumen.expected === 170000, `expected=${resumen.expected}`);
      expect('la diferencia es lo contado menos lo esperado', resumen.difference === 0, `difference=${resumen.difference}`);

      const conDiferencia = summaryShift({ opening: 10000, movements: [{ id: 'z', type: 'sale', amount: 5000, note: '' }], counted: 14000 });
      expect('la diferencia avisa cuando no cuadra', conDiferencia.difference === -1000, `difference=${conDiferencia.difference}`);

      expect('un importe que no es un numero vale cero', numero('abc') === 0, 'importe');
      expect('un importe que no es un numero vale cero', numero(undefined) === 0, 'importe');
    },
  },
  {
    nombre: 'W-CSE-04 el turno se abre con el efectivo inicial y un turno cerrado no se vuelve a abrir ni a cerrar',
    categoria: 'what',
    correr({ expect }) {
      expect('el estado se entiende en espanol', normalizeState('CERRADO') === 'closed', `estado=${normalizeState('CERRADO')}`);
      expect('el estado desconocido es cerrado', normalizeState('inventado') === 'closed', `estado=${normalizeState('inventado')}`);
      expect('el turno abierto se sabe', thisOpen('open'), 'no lo sabe');
      expect('el turno en conteo se sabe', thisOpen('counting'), 'no lo sabe');
      expect('el turno cerrado no esta abierto', !thisOpen('closedX'), 'lo dice abierto');
      expect('el turno cerrado se sabe', thisClosed('closedZ'), 'no lo sabe');

      expect('un turno nuevo se puede abrir', OpenReason('closed', false) === null, 'no se puede abrir');
      expect('un turno ya abierto no se abre otra vez', OpenReason('open', true) !== null, 'se puede abrir dos veces');
      expect('un turno cerrado no se vuelve a abrir', OpenReason('closedX', false) !== null, 'se puede abrir un turno cerrado');

      expect('un turno abierto con movimientos se puede cerrar', CloseReason('open', true) === null, 'no se puede cerrar');
      expect('un turno sin movimientos no se puede cerrar', CloseReason('open', false) !== null, 'se puede cerrar sin movimientos');
      expect('un turno cerrado no se vuelve a cerrar', CloseReason('closedX', true) !== null, 'se puede cerrar dos veces');
      expect('un turno que no esta abierto no se puede cerrar', CloseReason('closed', true) !== null, 'se puede cerrar un turno sin abrir');
    },
  },
]);
