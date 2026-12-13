// @contexto INDICE.md · agents/skills/README.md
// split-bill.test.ts — la división de la cuenta (`<iswc-split-bill>`): su registro en la LIB, sus cuatro archivos y
// la aritmética del reparto (las partes iguales que suman EXACTAMENTE el total, el reparto por monto y el reparto de
// lo que falta).
//
//   W-SB-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-SB-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-SB-03  las partes iguales suman exactamente el total (el resto va a las primeras personas).
//   W-SB-04  el reparto por monto dice lo asignado y lo que falta, y completar reparte lo que falta.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  ajustarMontos,
  completarReparto,
  normalizarPersonas,
  parsearMontos,
  parsearNombres,
  repartirIgual,
  repartoPorMonto,
  sumaMontos,
  textoMontos,
} from '../../../src/js/components/iswu/checkout/utils/split-bill.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'checkout');

/** El catalogo de la demo (la lista de fichas que la galeria pinta). */
const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(RAIZ, 'demo', 'manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-SB-01 el componente es publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-split-bill'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-split-bill'] === 'js/components/iswu/checkout/split-bill', `ruta="${RUTAS['iswc-split-bill'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-split-bill');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('checkout/split-bill.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-SB-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['split-bill.ts', 'split-bill.scss', 'split-bill.md', 'split-bill.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'split-bill.json'), 'utf8')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-split-bill', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara el evento del cambio', ficha.events?.some((e) => e.name === 'iswc-split-bill-change') ?? false, 'falta iswc-split-bill-change');
      const tipos = Deno.readTextFileSync(join(CARPETA, 'schemas', 'split-bill.schemas.ts'), 'utf8');
      expect('el tipo de los eventos existe', tipos.includes('iswc-split-bill-change'), 'falta el tipo del evento');
    },
  },
  {
    nombre: 'W-SB-03 las partes iguales suman exactamente el total (el resto va a las primeras personas)',
    categoria: 'what',
    correr({ expect }) {
      const partes = repartirIgual(85000, 3, 0);
      expect('el reparto tiene una parte por persona', partes.length === 3, `partes=${partes.length}`);
      expect('las partes suman exactamente el total', sumaMontos(partes, 0) === 85000, `suma=${sumaMontos(partes, 0)}`);
      expect('el resto va a la primera persona', partes[0] === 28334 && partes[1] === 28333, `partes=${partes.join(',')}`);
      const centimos = repartirIgual(100, 3, 2);
      expect('con decimales el resto tambien se reparte', centimos.join(',') === '33.34,33.33,33.33', `partes=${centimos.join(',')}`);
      expect('una sola persona se lleva el total', repartirIgual(85000, 1, 0)[0] === 85000, `parte=${repartirIgual(85000, 1, 0)[0]}`);
      expect('sin total el reparto es cero', sumar(repartirIgual(0, 3, 0)) === 0, `suma=${sumar(repartirIgual(0, 3, 0))}`);
      expect('el numero de personas se acota', normalizarPersonas(99) === 20, `personas=${normalizarPersonas(99)}`);
      expect('las personas nunca son menos de una', normalizarPersonas(0) === 1, `personas=${normalizarPersonas(0)}`);
    },
  },
  {
    nombre: 'W-SB-04 el reparto por monto dice lo asignado y lo que falta, y completar reparte lo que falta',
    categoria: 'what',
    correr({ expect }) {
      const montos = [30000, 20000];
      const { asignado, pendiente } = repartoPorMonto(montos, 85000, 0);
      expect('lo asignado es la suma de lo escrito', asignado === 50000, `asignado=${asignado}`);
      expect('lo que falta es el total menos lo asignado', pendiente === 35000, `pendiente=${pendiente}`);
      const completo = completarReparto(montos, 85000, 0);
      expect('completar reparte lo que falta', sumaMontos(completo, 0) === 85000, `suma=${sumaMontos(completo, 0)}`);
      expect('si todos pusieron algo, lo que falta se reparte entre todos', completo.join(',') === '47500,37500', `montos=${completo.join(',')}`);
      const conHueco = completarReparto([30000, 0], 85000, 0);
      expect('lo que falta va a los que no pusieron nada', conHueco.join(',') === '30000,55000', `montos=${conHueco.join(',')}`);
      const sobra = completarReparto([90000], 85000, 0);
      expect('si no falta nada no se cambia', sobra[0] === 90000, `montos=${sobra.join(',')}`);
      expect('los importes escritos se leen de una lista', parsearMontos('30000,20000').join(',') === '30000,20000', `montos=${parsearMontos('30000,20000').join(',')}`);
      expect('la lista de importes vuelve a texto', textoMontos([30000, 20000]) === '30000,20000', `texto=${textoMontos([30000, 20000])}`);
      expect('los importes se ajustan a las personas', ajustarMontos([1, 2, 3], 2).join(',') === '1,2', `montos=${ajustarMontos([1, 2, 3], 2).join(',')}`);
      expect('los nombres se leen de una lista', parsearNombres('Ana, Luis ,').join('|') === 'Ana|Luis|', `nombres=${parsearNombres('Ana, Luis ,').join('|')}`);
    },
  },
]);

/** La suma de una lista de importes (para las comprobaciones). */
function sumar(valores: readonly number[]): number {
  let total = 0;
  for (const valor of valores) total += valor;
  return total;
}
