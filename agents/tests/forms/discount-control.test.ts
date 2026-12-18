// @contexto INDICE.md · agents/skills/README.md
// discount-control.test.ts — el control de descuentos (`<iswc-discount-control>`): su registro en la LIB, sus
// cuatro archivos, la aritmética del descuento (qué es aplicable, cuánto descuenta y qué total queda) y el
// acceso a los datos por el motor de DER del navegador.
//
//   W-DC-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-DC-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-DC-03  la aritmetica sabe que descuentos son aplicables, cuanto descuentan y que total queda.
//   W-DC-04  los datos van por el motor de DER del navegador (por CDN con el alias del import map).
//   W-DC-05  la lista es un grupo de radio con estado y el resumen se anuncia (a11y).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES } from '../../../src/js/kit-tags.ts';
import { discountAmount, evaluateDiscounts, normalizeDiscounts, totalWithDiscount } from '../../../src/js/components/iswu/forms/utils/discount.ts';
import { carpetaDe, fuenteDe } from '../rutas.ts';

const Root = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const Folder = carpetaDe('iswc-discount-control');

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
    nombre: 'W-DC-01 el control de descuentos es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-discount-control'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', ROUTES['iswc-discount-control'] === 'js/components/iswu/forms/discount-control', `ruta="${ROUTES['iswc-discount-control'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-discount-control');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes(`${fuenteDe('iswc-discount-control')}.json`) ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-DC-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['discount-control.ts', 'discount-control.scss', 'discount-control.md', 'discount-control.json']) {
        expect(`${nombre} existe`, existsSync(join(Folder, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(Folder, 'discount-control.json'), 'utf8')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-discount-control', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara el evento de aplicar', ficha.events?.some((e) => e.name === 'iswc-discount-apply') ?? false, 'falta iswc-discount-apply');
      expect('la ficha declara el evento de quitar', ficha.events?.some((e) => e.name === 'iswc-discount-remove') ?? false, 'falta iswc-discount-remove');
      const md = Deno.readTextFileSync(join(Folder, 'discount-control.md'), 'utf8');
      for (const token of ['amount', 'currency', 'applied', 'iswc-discount-apply', 'iswc-discount-remove']) {
        expect(`la ficha documenta ${token}`, md.includes(token), 'no lo documenta');
      }
    },
  },
  {
    nombre: 'W-DC-03 la aritmetica sabe que descuentos son aplicables, cuanto descuentan y que total queda',
    categoria: 'what',
    correr({ expect }) {
      const lista = normalizeDiscounts([
        { id: 'd1', name: 'Diez por ciento', type: 'percent', value: 10 },
        { id: 'd2', name: 'Quince fijo', type: 'amount', value: 15000 },
        { id: 'd3', name: 'Bienvenida', type: 'percent', value: 20, minAmount: 200000 },
        { id: 'd4', name: 'Cerrada', type: 'percent', value: 50, active: false },
      ]);
      expect('la lista se normaliza', lista.length === 4, `descuentos=${lista.length}`);

      const evaluados = evaluateDiscounts(lista, 125000);
      const d1 = evaluados.find((e) => e.discount.id === 'd1');
      expect('el descuento por porcentaje es aplicable', d1?.applicable ?? false, 'no es aplicable');
      expect('el descuento por porcentaje descuenta la decima parte', d1?.amount === 12500, `importe=${d1?.amount}`);

      const d2 = evaluados.find((e) => e.discount.id === 'd2');
      expect('el descuento por monto es aplicable', d2?.applicable ?? false, 'no es aplicable');
      expect('el descuento por monto descuenta el monto', d2?.amount === 15000, `importe=${d2?.amount}`);

      const d3 = evaluados.find((e) => e.discount.id === 'd3');
      expect('el descuento con minimo no es aplicable si el importe no llega', d3?.applicable === false, 'es aplicable');
      expect('el descuento con minimo dice por que', d3?.reason === 'minAmount', `motivo="${d3?.reason}"`);

      const d4 = evaluados.find((e) => e.discount.id === 'd4');
      expect('el descuento no vigente no es aplicable', d4?.applicable === false, 'es aplicable');
      expect('el descuento no vigente dice por que', d4?.reason === 'inactive', `motivo="${d4?.reason}"`);

      const withMinimum = evaluateDiscounts(lista, 250000).find((e) => e.discount.id === 'd3');
      expect('con el minimo alcanzado el descuento aplica', withMinimum?.applicable ?? false, 'no es aplicable');
      expect('el descuento por porcentaje con minimo descuenta la quinta parte', withMinimum?.amount === 50000, `importe=${withMinimum?.amount}`);

      expect('el total es el importe menos el descuento', totalWithDiscount(125000, 12500) === 112500, 'el total no cuadra');
      expect('el descuento nunca deja el total por debajo de cero', totalWithDiscount(100, 500) === 0, 'el total baja de cero');
      expect('un descuento por monto se recorta al importe', discountAmount({ id: 'x', name: 'x', type: 'amount', value: 5000 }, 1000) === 1000, 'no se recorta');
      expect('un porcentaje mayor de cien se recorta', discountAmount({ id: 'y', name: 'y', type: 'percent', value: 150 }, 1000) === 1000, 'no se recorta');
    },
  },
  {
    nombre: 'W-DC-04 los datos van por el motor de DER del navegador (por CDN con el alias del import map)',
    categoria: 'what',
    async correr({ expect }) {
      const ts = await Deno.readTextFile(join(Folder, 'discount-control.ts'));
      expect('el motor se pide por el alias del import map', ts.includes("'@der/navegador'"), 'no pide el motor por el alias');
      expect('la entidad son los descuentos', ts.includes("plural: 'discounts'"), 'no declara la entidad de los descuentos');
      expect('guarda el descuento aplicado', ts.includes('actualizar(ENTITY_DISCOUNTS.plural'), 'no guarda el descuento aplicado');
      expect('no hay mocks sueltos', !ts.includes('localStorage.setItem') && !ts.includes('Math.random()'), 'hay datos sueltos que no son del motor');
    },
  },
  {
    nombre: 'W-DC-05 la lista es un grupo de radio con estado y el resumen se anuncia (a11y)',
    categoria: 'what',
    async correr({ expect }) {
      const ts = await Deno.readTextFile(join(Folder, 'discount-control.ts'));
      expect('la lista es un radiogroup', ts.includes('role="radiogroup"'), 'la lista no es un radiogroup');
      expect('cada descuento es un radio', ts.includes('role="radio"'), 'los descuentos no son radios');
      expect('el descuento puesto se marca', ts.includes('aria-checked='), 'no marca el descuento puesto');
      expect('el descuento tiene etiqueta para el lector de pantalla', ts.includes('aria-label='), 'el descuento no tiene aria-label');
      expect('el resumen se anuncia', ts.includes('aria-live="polite"'), 'el resumen no se anuncia');
      expect('el motivo de un descuento no aplicable se dice', ts.includes('part="reason"'), 'no dice el motivo');
    },
  },
]);
