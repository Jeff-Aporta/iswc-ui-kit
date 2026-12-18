// @contexto INDICE.md · agents/skills/README.md
// shift-prices.test.ts — las reglas de precio por turno o franja (`<iswc-shift-prices>`): su registro en la LIB,
// sus cuatro archivos y las reglas del dominio (limpiar las reglas, saber cual aplica, encontrar los solapes y
// calcular el total que queda al aplicar una).
//
//   W-SP-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-SP-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-SP-03  las reglas sucias se limpian (la ambito, el modo y la franja).
//   W-SP-04  las horas se entienden (y la franja puede cruzar la medianoche).
//   W-SP-05  el solape se avisa (mismo turno, franjas que se tocan y turno con franja).
//   W-SP-06  se aplica la regla (el descuento resta el porcentaje y el precio fijo sustituye).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES } from '../../../src/js/kit-tags.ts';
import {
  applyRule,
  bandRanges,
  bandsOverlap,
  minutesOf,
  normalizeRules,
  overlappedIds,
  overlapsOf,
  ruleMatches,
} from '../../../src/js/components/iswu/cash/utils/shift-prices.ts';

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
    nombre: 'W-SP-01 el componente es publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-shift-prices'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', ROUTES['iswc-shift-prices'] === 'js/components/iswu/cash/shift-prices', `ruta="${ROUTES['iswc-shift-prices'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-shift-prices');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('cash/shift-prices.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-SP-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['shift-prices.ts', 'shift-prices.scss', 'shift-prices.md', 'shift-prices.json']) {
        expect(`${nombre} existe`, existsSync(join(Folder, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(Folder, 'shift-prices.json'))) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-shift-prices', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara la carga', ficha.events?.some((e) => e.name === 'iswc-shift-price-load') ?? false, 'falta iswc-shift-price-load');
      expect('la ficha declara la regla aplicada', ficha.events?.some((e) => e.name === 'iswc-shift-price-apply') ?? false, 'falta iswc-shift-price-apply');
      expect('la ficha declara el solape', ficha.events?.some((e) => e.name === 'iswc-shift-price-overlap') ?? false, 'falta iswc-shift-price-overlap');
    },
  },
  {
    nombre: 'W-SP-03 las reglas sucias se limpian (la ambito, el modo y la franja)',
    categoria: 'what',
    correr({ expect }) {
      const reglas = normalizeRules([
        { id: ' P-1 ', name: ' Happy hour ', scope: 'band', start: '16:00', end: '18:00', mode: 'discount', value: '20' },
        { id: '', name: 'Sin identificador', scope: 'band', start: '10:00', end: '12:00', mode: 'discount', value: 5 },
        { id: 'P-2', name: 'Consumo', scope: 'turno', shift: 'T1', mode: 'precio', value: 45000 },
        { id: 'P-3', name: 'Franja rota', scope: 'band', start: 'noche', end: 'mañana', mode: 'discount', value: 5 },
        { id: 'P-4', name: 'Modo raro', scope: 'shift', shift: 'T2', mode: 'raro', value: 10 },
      ]);
      expect('la regla sin identificador no vale', reglas.length === 3, `reglas=${reglas.length}`);
      expect('el identificador se limpia', reglas[0]?.id === 'P-1', `id="${reglas[0]?.id ?? ''}"`);
      expect('el nombre se limpia', reglas[0]?.name === 'Happy hour', `nombre="${reglas[0]?.name ?? ''}"`);
      expect('la ambito se lee', reglas[0]?.scope === 'band', `ambito="${reglas[0]?.scope ?? ''}"`);
      expect('el valor en texto se lee', reglas[0]?.value === 20, `valor=${reglas[0]?.value ?? 0}`);
      expect('la ambito unknown es turno', reglas[1]?.scope === 'shift', `ambito="${reglas[1]?.scope ?? ''}"`);
      expect('el modo del dominio se entiende', reglas[1]?.mode === 'price', `modo="${reglas[1]?.mode ?? ''}"`);
      expect('la regla de turno no trae franja', reglas[1]?.start === '' && reglas[1]?.end === '', 'franja');
      expect('el modo unknown es descuento', reglas[2]?.mode === 'discount', `modo="${reglas[2]?.mode ?? ''}"`);
      expect('la franja que no se entiende se descarta', !reglas.some((r) => r.id === 'P-3'), 'franja rota');
      expect('la regla sin nombre usa su identificador', normalizeRules([{ id: 'P-9' }])[0]?.name === 'P-9', 'nombre');
    },
  },
  {
    nombre: 'W-SP-04 las horas se entienden (y la franja puede cruzar la medianoche)',
    categoria: 'what',
    correr({ expect }) {
      expect('las 17:30 son 1050 minutos', minutesOf('17:30') === 1050, `minutos=${minutesOf('17:30') ?? 0}`);
      expect('las 7:05 son 425 minutos', minutesOf('7:05') === 425, `minutos=${minutesOf('7:05') ?? 0}`);
      expect('lo que no es una hora no vale', minutesOf('mediodia') === null, 'hora');
      expect('la hora imposible no vale', minutesOf('25:00') === null, 'hora');
      expect('la franja simple es un tramo', bandRanges('16:00', '18:00').length === 1, 'tramos');
      expect('la franja que cruza la medianoche son dos tramos', bandRanges('22:00', '02:00').length === 2, 'tramos');
      expect('la franja de todo el dia es el dia entero', bandRanges('00:00', '00:00')[0]?.[1] === 1440, 'tramos');
    },
  },
  {
    nombre: 'W-SP-05 el solape se avisa (mismo turno, franjas que se tocan y turno con franja)',
    categoria: 'what',
    correr({ expect }) {
      const reglas = normalizeRules([
        { id: 'P-HH', name: 'Happy hour', scope: 'band', start: '16:00', end: '18:00', mode: 'discount', value: 20 },
        { id: 'P-HH2', name: 'Happy hour largo', scope: 'band', start: '17:00', end: '19:00', mode: 'discount', value: 30 },
        { id: 'P-T1', name: 'Consumo', scope: 'shift', shift: 'T1', mode: 'price', value: 45000 },
        { id: 'P-T1B', name: 'Consumo alternativo', scope: 'shift', shift: 'T1', mode: 'price', value: 42000 },
        { id: 'P-T2', name: 'Consumo del otro turno', scope: 'shift', shift: 'T2', mode: 'price', value: 42000 },
      ]);
      const solapes = overlapsOf(reglas);
      const pares = solapes.map((s) => `${s.a}/${s.b}`).sort();
      expect('las dos franjas que se tocan se solapan', pares.includes('P-HH/P-HH2'), `pares=${pares.join(',')}`);
      expect('las dos reglas del mismo turno se solapan', pares.includes('P-T1/P-T1B'), `pares=${pares.join(',')}`);
      expect('los turnos distintos no se solapan', !pares.some((p) => p.includes('P-T2')), `pares=${pares.join(',')}`);
      expect('son dos solapes', solapes.length === 2, `solapes=${solapes.length}`);
      const ids = overlappedIds(solapes);
      expect('el solape marca las dos reglas', ids.has('P-HH') && ids.has('P-HH2') && ids.has('P-T1') && ids.has('P-T1B'), 'ids');
      expect('la regla que no se solapa no se marca', !ids.has('P-T2'), 'ids');

      const withContext = overlapsOf(reglas, { shift: 'T1', time: '17:30' });
      expect('el turno y la franja que aplican los dos tambien se solapan', withContext.length === 6, `solapes=${withContext.length}`);

      const withoutCross = normalizeRules([
        { id: 'A', name: 'A', scope: 'band', start: '06:00', end: '10:00', mode: 'discount', value: 10 },
        { id: 'B', name: 'B', scope: 'band', start: '12:00', end: '14:00', mode: 'discount', value: 10 },
      ]);
      expect('las franjas separadas no se solapan', overlapsOf(withoutCross).length === 0, 'solapes');
      expect('las franjas separadas no se cruzan', bandsOverlap(withoutCross[0]!, withoutCross[1]!) === false, 'franjas');
    },
  },
  {
    nombre: 'W-SP-06 se aplica la regla (el descuento resta el porcentaje y el precio fijo sustituye)',
    categoria: 'what',
    correr({ expect }) {
      const descuento = normalizeRules([{ id: 'P-1', name: 'Happy hour', scope: 'band', start: '16:00', end: '18:00', mode: 'discount', value: 20 }])[0]!;
      expect('el descuento resta el porcentaje', applyRule(descuento, 50000, 0) === 40000, `total=${applyRule(descuento, 50000, 0)}`);
      const precio = normalizeRules([{ id: 'P-2', name: 'Consumo', scope: 'shift', shift: 'T1', mode: 'price', value: 45000 }])[0]!;
      expect('el precio fijo sustituye el importe', applyRule(precio, 50000, 0) === 45000, `total=${applyRule(precio, 50000, 0)}`);
      expect('el total nunca baja de cero', applyRule(descuento, 0, 0) === 0, 'total');
      expect('el descuento de mas de 100 no deja negativo', applyRule({ ...descuento, value: 150 }, 1000, 0) === 0, 'total');

      expect('la regla de turno aplica a su turno', ruleMatches(precio, 'T1', '') === true, 'turno');
      expect('la regla de turno no aplica a otro turno', ruleMatches(precio, 'T2', '') === false, 'turno');
      expect('la regla de franja aplica dentro de la franja', ruleMatches(descuento, '', '17:00') === true, 'franja');
      expect('la regla de franja no aplica fuera de la franja', ruleMatches(descuento, '', '19:00') === false, 'franja');
      expect('la franja que cruza la medianoche aplica de noche', ruleMatches({ ...descuento, start: '22:00', end: '02:00' }, '', '23:30') === true, 'franja');
      expect('la regla que no esta vigente no aplica', ruleMatches({ ...descuento, active: false }, '', '17:00') === false, 'vigencia');
    },
  },
]);
