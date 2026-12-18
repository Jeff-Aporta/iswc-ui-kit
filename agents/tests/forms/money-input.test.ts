// @contexto INDICE.md · agents/skills/README.md
// money-input.test.ts — el campo de importe (`<iswc-money-input>`): su registro en la LIB, sus cuatro
// archivos y la aritmética del dinero (la que normaliza, recorta decimales y descarta lo que no es número).
//
//   W-MI-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-MI-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-MI-03  la aritmetica normaliza el importe, recorta los decimales de mas y descarta lo que no es numero.
//   W-MI-04  el simbolo del adorno de delante no repite el codigo de la moneda (el codigo va en un solo adorno).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES } from '../../../src/js/kit-tags.ts';
import { analyzeAmount, symbolDecoration, textAmount } from '../../../src/js/components/iswu/forms/utils/money.ts';
import { carpetaDe, fuenteDe } from '../rutas.ts';

const Root = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const Folder = carpetaDe('iswc-money-input');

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
    nombre: 'W-MI-01 el campo de importe es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-money-input'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', ROUTES['iswc-money-input'] === 'js/components/iswu/forms/money-input', `ruta="${ROUTES['iswc-money-input'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-money-input');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes(`${fuenteDe('iswc-money-input')}.json`) ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-MI-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['money-input.ts', 'money-input.scss', 'money-input.md', 'money-input.json']) {
        expect(`${nombre} existe`, existsSync(join(Folder, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(Folder, 'money-input.json'), 'utf8')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-money-input', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara el evento del cambio', ficha.events?.some((e) => e.name === 'iswc-money-change') ?? false, 'falta iswc-money-change');
    },
  },
  {
    nombre: 'W-MI-03 la aritmetica normaliza el importe, recorta los decimales y descarta lo que no es numero',
    categoria: 'what',
    correr({ expect }) {
      const normal = analyzeAmount('1234.5', 2);
      expect('el importe se normaliza a sus decimales', normal.valor === 1234.5, `valor=${normal.valor}`);
      expect('el texto conserva lo escrito', normal.texto === '1234.5', `texto="${normal.texto}"`);

      const letras = analyzeAmount('12a34b', 2);
      expect('las letras se descartan', letras.texto === '1234' && letras.valor === 1234, `texto="${letras.texto}" valor=${letras.valor}`);

      const ofMore = analyzeAmount('1234.5678', 2);
      expect('los decimales de mas se recortan', ofMore.valor === 1234.56, `valor=${ofMore.valor}`);

      const millar = analyzeAmount('1,234', 2);
      expect('el separador de millar se quita', millar.valor === 1234, `valor=${millar.valor}`);

      const negativo = analyzeAmount('-25.5', 2);
      expect('el signo menos se respeta', negativo.valor === -25.5 && negativo.negativo, `valor=${negativo.valor}`);

      const vacio = analyzeAmount('', 2);
      expect('un texto vacio vale cero', vacio.valor === 0 && vacio.texto === '', `valor=${vacio.valor}`);

      expect('el texto plano lleva los decimales fijos', textAmount(1234.5, 2, '.') === '1234.50', textAmount(1234.5, 2, '.'));
      expect('el texto plano admite coma', textAmount(1234.5, 2, ',') === '1234,50', textAmount(1234.5, 2, ','));
      expect('sin decimales no hay separador', textAmount(12500, 0, '.') === '12500', textAmount(12500, 0, '.'));
    },
  },
  {
    nombre: 'W-MI-04 el simbolo del adorno de delante no repite el codigo de la moneda',
    categoria: 'what',
    correr({ expect }) {
      const pesos = symbolDecoration('COP', 'es');
      expect('una moneda sin simbolo propio no repite el codigo delante', pesos === '', `simbolo="${pesos}"`);
      const dollars = symbolDecoration('USD', 'es');
      expect('una moneda con simbolo propio lo pone delante', dollars.length > 0 && !dollars.includes('USD'), `simbolo="${dollars}"`);
      const euros = symbolDecoration('EUR', 'es');
      expect('el euro trae su simbolo y no su codigo', euros.length > 0 && !euros.includes('EUR'), `simbolo="${euros}"`);
    },
  },
]);
