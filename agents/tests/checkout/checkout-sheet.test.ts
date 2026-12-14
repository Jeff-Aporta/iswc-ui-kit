// @contexto INDICE.md · agents/skills/README.md
// checkout-sheet.test.ts — la hoja de cobro (`<iswc-checkout-sheet>`): su registro en la LIB, sus cuatro archivos y
// las reglas del cobro (los métodos de pago, el descuento, la propina y el resumen).
//
//   W-CS-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-CS-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-CS-03  los métodos de pago se limpian y el descuento, la propina y el total se calculan bien.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  calcularResumen,
  estadoDesdeFila,
  filaDesdeEstado,
  limitarDescuento,
  metodoDeId,
  normalizarMetodos,
  normalizarMetodoId,
} from '../../../src/js/components/iswu/checkout/utils/checkout.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'checkout');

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
    nombre: 'W-CS-01 la hoja de cobro es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-checkout-sheet'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-checkout-sheet'] === 'js/components/iswu/checkout/checkout-sheet', `ruta="${RUTAS['iswc-checkout-sheet'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-checkout-sheet');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('checkout/checkout-sheet.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-CS-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['checkout-sheet.ts', 'checkout-sheet.scss', 'checkout-sheet.md', 'checkout-sheet.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'checkout-sheet.json'))) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-checkout-sheet', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara el evento del pago', ficha.events?.some((e) => e.name === 'iswc-checkout-pay') ?? false, 'falta iswc-checkout-pay');
      const doc = Deno.readTextFileSync(join(CARPETA, 'checkout-sheet.md'));
      expect('la ficha del componente tiene el frontmatter', doc.startsWith('---\n'), 'no empieza por el frontmatter');
      expect('la ficha del componente declara el tag', doc.includes('tag: iswc-checkout-sheet'), 'falta tag: iswc-checkout-sheet');
    },
  },
  {
    nombre: 'W-CS-03 los metodos de pago se limpian y el descuento, la propina y el total se calculan bien',
    categoria: 'what',
    correr({ expect }) {
      const sucios = normalizarMetodos([
        { id: 'efectivo', nombre: ' Efectivo ' },
        { id: '', nombre: 'Sin identificador' },
        { id: 'tarjeta', nombre: 'Tarjeta' },
        { id: 'tarjeta', nombre: 'Repetida' },
        null,
      ]);
      expect('los metodos sucios se limpian', sucios.length === 2, `metodos=${sucios.length}`);
      expect('el metodo sin identificador se descarta', !sucios.some((m) => m.id === ''), JSON.stringify(sucios));
      expect('el metodo repetido se descarta', !sucios.some((m) => m.nombre === 'Repetida'), JSON.stringify(sucios));
      expect('sin metodos se usan los de siempre', normalizarMetodos([]).length === 3, `metodos=${normalizarMetodos([]).length}`);
      expect('el metodo elegido sale de la lista', metodoDeId(sucios, 'tarjeta')?.nombre === 'Tarjeta', 'no lo encuentra');
      expect('el metodo que no esta usa el primero', normalizarMetodoId(sucios, 'otro') === 'efectivo', 'no usa el primero');

      expect('el descuento nunca pasa del consumo', limitarDescuento(1000, 5000) === 1000, 'descuento');
      expect('el descuento nunca es negativo', limitarDescuento(1000, -50) === 0, 'descuento');

      const resumen = calcularResumen({ consumo: 125000, descuento: 10000, propina: 5000, currency: 'COP' });
      expect('el descuento se acota al consumo', resumen.descuento === 10000, `descuento=${resumen.descuento}`);
      expect('la base es el consumo menos el descuento', resumen.base === 115000, `base=${resumen.base}`);
      expect('la propina por importe se respeta', resumen.propina === 5000, `propina=${resumen.propina}`);
      expect('el total es el consumo menos el descuento mas la propina', resumen.total === 120000, `total=${resumen.total}`);

      const conPorcentaje = calcularResumen({ consumo: 125000, descuento: 10000, propina: 5000, propinaPorcentaje: 10 });
      expect('la propina por porcentaje manda sobre el importe', conPorcentaje.propina === 11500, `propina=${conPorcentaje.propina}`);
      expect('el total con la propina por porcentaje', conPorcentaje.total === 126500, `total=${conPorcentaje.total}`);

      const vacio = calcularResumen({ consumo: 0, descuento: 100, propina: 50 });
      expect('sin consumo no hay nada que cobrar', vacio.total === 0, `total=${vacio.total}`);
      expect('sin consumo el descuento es cero', vacio.descuento === 0, `descuento=${vacio.descuento}`);

      const estado = estadoDesdeFila({ id: 'estado', metodo: 'tarjeta', descuento: 10000, propina: 0, propinaPorcentaje: 10 });
      expect('el estado se lee de la fila', estado.metodo === 'tarjeta' && estado.descuento === 10000 && estado.propinaPorcentaje === 10, JSON.stringify(estado));
      const fila = filaDesdeEstado(estado);
      expect('el estado se guarda en la fila', fila['id'] === 'estado' && fila['metodo'] === 'tarjeta', JSON.stringify(fila));
    },
  },
]);
