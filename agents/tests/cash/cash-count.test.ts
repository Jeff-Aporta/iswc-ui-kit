// @contexto INDICE.md · agents/skills/README.md
// cash-count.test.ts — la prueba del conteo de caja (`<iswc-cash-count>`): su registro en la LIB, sus cuatro
// archivos y las reglas del conteo (limpiar las denominaciones, calcular la diferencia y saber si se puede cerrar).
//
//   W-CC-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-CC-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-CC-03  las denominaciones se limpian (JSON, array, repetidas y las que no valen).
//   W-CC-04  las lineas, los totales y la diferencia se calculan con lo esperado.
//   W-CC-05  el conteo con diferencia sin justificacion NO se cierra; con justificacion, si.
//   W-CC-06  la pieza REUSA el campo del catalogo y su pagina de prueba existe.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  buildLines,
  cleanJustification,
  closeBlockReason,
  differenceOf,
  mergeCount,
  normalizeCounts,
  normalizeDenominations,
  normalizeQuantity,
  totalCounted,
  totalExpected,
} from '../../../src/js/components/iswu/cash/utils/cash-count.ts';
import { readPage } from '../read-page.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'cash');

/** El codigo del componente (para leer como se construye). */
const codigo = (): string => readFileSync(join(CARPETA, 'cash-count.ts'), 'utf8');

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
    nombre: 'W-CC-01 el conteo de caja es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-cash-count'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-cash-count'] === 'js/components/iswu/cash/cash-count', `ruta="${RUTAS['iswc-cash-count'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-cash-count');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('cash/cash-count.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-CC-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['cash-count.ts', 'cash-count.scss', 'cash-count.md', 'cash-count.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'cash-count.json'), 'utf8')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-cash-count', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara el conteo', ficha.events?.some((e) => e.name === 'iswc-cash-count') ?? false, 'falta iswc-cash-count');
      expect('la ficha declara el cierre', ficha.events?.some((e) => e.name === 'iswc-cash-closed') ?? false, 'falta iswc-cash-closed');
      expect('la ficha declara el bloqueo', ficha.events?.some((e) => e.name === 'iswc-cash-blocked') ?? false, 'falta iswc-cash-blocked');
    },
  },
  {
    nombre: 'W-CC-03 las denominaciones se limpian (JSON, array, repetidas y las que no valen)',
    categoria: 'what',
    correr({ expect }) {
      const delJson = normalizeDenominations('[{"value":50000,"expected":2,"label":"billete"}]');
      expect('el JSON de las denominaciones se lee', delJson.length === 1, `denominaciones=${delJson.length}`);
      expect('la denominacion guarda el valor', delJson[0]?.value === 50000, `valor=${delJson[0]?.value ?? 0}`);
      expect('la denominacion guarda lo esperado', delJson[0]?.expected === 2, `esperado=${delJson[0]?.expected ?? 'null'}`);
      expect('la denominacion guarda la etiqueta', delJson[0]?.label === 'billete', `etiqueta="${delJson[0]?.label ?? ''}"`);
      const delArray = normalizeDenominations([{ valor: 20000, esperado: 3 }]);
      expect('las claves en español tambien valen', delArray[0]?.value === 20000 && delArray[0]?.expected === 3, `denominacion=${JSON.stringify(delArray[0] ?? null)}`);
      expect('un JSON roto deja las denominaciones vacias', normalizeDenominations('{no es json').length === 0, 'no esta vacio');
      expect('sin denominaciones no hay ninguna', normalizeDenominations('').length === 0, 'no esta vacio');
      const repetida = normalizeDenominations([{ value: 100 }, { value: 100 }]);
      expect('una denominacion repetida se queda una', repetida.length === 1, `denominaciones=${repetida.length}`);
      const invalida = normalizeDenominations([{ value: 0 }, { value: -5 }, { value: 'x' }]);
      expect('una denominacion sin valor no existe', invalida.length === 0, `denominaciones=${invalida.length}`);
      expect('la cantidad contada es un entero que no es negativo', normalizeQuantity('3.7') === 3, `cantidad=${normalizeQuantity('3.7')}`);
      const contados = mergeCount({ '20000': 1 }, 50000, '3');
      expect('contar una denominación no borra las otras', contados['20000'] === 1 && contados['50000'] === 3, `conteo=${JSON.stringify(contados)}`);
      expect('contar una denominación que aun no ha llegado no se pierde', mergeCount({}, 50000, 3)['50000'] === 3, 'se perdio');
      expect('la cantidad negativa es cero', normalizeQuantity('-2') === 0, `cantidad=${normalizeQuantity('-2')}`);
    },
  },
  {
    nombre: 'W-CC-04 las lineas, los totales y la diferencia se calculan con lo esperado',
    categoria: 'what',
    correr({ expect }) {
      const dens = normalizeDenominations([{ value: 50000, expected: 2 }, { value: 20000, expected: 5 }]);
      const counts = normalizeCounts(dens, { '50000': 2, '20000': 4 });
      expect('las cantidades se limpian', counts['50000'] === 2 && counts['20000'] === 4, `conteo=${JSON.stringify(counts)}`);
      const lineas = buildLines(dens, counts);
      expect('hay una linea por denominacion', lineas.length === 2, `lineas=${lineas.length}`);
      expect('la linea trae el subtotal contado', lineas[0]?.subtotal === 100000, `subtotal=${lineas[0]?.subtotal ?? 0}`);
      expect('la linea trae el subtotal esperado', lineas[0]?.expectedSubtotal === 100000, `esperado=${lineas[0]?.expectedSubtotal ?? 'null'}`);
      expect('la linea trae la diferencia', lineas[1]?.difference === -20000, `diferencia=${lineas[1]?.difference ?? 'null'}`);
      const contado = totalCounted(lineas);
      expect('el total contado suma los subtotales', contado === 180000, `total=${contado}`);
      const esperado = totalExpected(lineas, 0);
      expect('el total esperado sale de las denominaciones', esperado === 200000, `esperado=${esperado}`);
      expect('sin cantidades esperadas vale el total esperado del atributo', totalExpected(buildLines(normalizeDenominations([{ value: 100 }]), {}), 5000) === 5000, 'no vale');
      expect('la diferencia es lo contado menos lo esperado', differenceOf(180000, 200000) === -20000, `diferencia=${differenceOf(180000, 200000)}`);
    },
  },
  {
    nombre: 'W-CC-05 el conteo con diferencia sin justificacion NO se cierra; con justificacion, si',
    categoria: 'what',
    correr({ expect }) {
      expect('sin diferencia se cierra', closeBlockReason(0, '') === '', 'se bloquea');
      expect('con diferencia y sin justificacion se bloquea', closeBlockReason(-20000, '') === 'justification', 'no se bloquea');
      expect('con diferencia y con justificacion se cierra', closeBlockReason(-20000, 'faltaron dos billetes') === '', 'se bloquea');
      expect('la justificacion se limpia', cleanJustification('  hola  ') === 'hola', `justificacion="${cleanJustification('  hola  ')}"`);
      expect('la justificacion se acota', cleanJustification('x'.repeat(600)).length === 500, `largo=${cleanJustification('x'.repeat(600)).length}`);
    },
  },
  {
    nombre: 'W-CC-06 la pieza REUSA el campo del catalogo y su pagina de prueba existe',
    categoria: 'what',
    correr({ expect }) {
      const fuente = codigo();
      expect('usa el campo del catalogo', fuente.includes('iswc-input'), 'no usa el campo del catalogo');
      expect('el motor de DER se pide por el alias del import map', fuente.includes("'@der/navegador'"), 'no pide el motor por el alias');
      expect('la pagina de prueba existe', existsSync(join(RAIZ, 'view', 'cash-count', 'index.html')), 'falta view/cash-count/index.html');
      const indice = readPage(join(RAIZ, 'view', 'index.html'));
      expect('la pagina de prueba esta en el indice', indice.includes('cash-count/'), 'falta el enlace en view/index.html');
    },
  },
]);
