// @contexto INDICE.md · agents/skills/README.md
// cart.test.ts — el carrito (`<iswc-cart>`): su registro en la LIB, sus cuatro archivos y las reglas del
// carrito (normalizar las líneas, sumarlas y calcular los totales).
//
//   W-CT-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-CT-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-CT-03  los totales se calculan bien: el subtotal, el descuento y el total.
//   W-CT-04  las líneas sucias se limpian y las del mismo producto se unen.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  calcularTotales,
  descuentoDeLinea,
  importeDeLinea,
  normalizarLineas,
  unirLinea,
} from '../../../src/js/components/iswu/cart/utils/carrito.ts';
import { type LineaCarrito } from '../../../src/js/components/iswu/cart/schemas.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'cart');

/** El catalogo de la demo (la lista de fichas que la galeria pinta). */
const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(RAIZ, 'view', 'demo', 'manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

/** Las lineas de la prueba (las mismas que siembra la pagina de prueba). */
const LINEAS: LineaCarrito[] = [
  { id: 'l1', productoId: 'p1', nombre: 'Bandeja de mariscos', precio: 32000, cantidad: 1 },
  { id: 'l2', productoId: 'p2', nombre: 'Lomo a la parrilla', precio: 28000, cantidad: 2, nota: 'sin cebolla', descuento: 5000 },
  { id: 'l3', productoId: 'p6', nombre: 'Limonada de la casa', precio: 8000, cantidad: 3 },
];

export default definirPruebas([
  {
    nombre: 'W-CT-01 el carrito es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-cart'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-cart'] === 'js/components/iswu/cart/cart', `ruta="${RUTAS['iswc-cart'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-cart');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('cart/cart.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-CT-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['cart.ts', 'cart.scss', 'cart.md', 'cart.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'cart.json'), 'utf8')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-cart', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara el evento del cambio', ficha.events?.some((e) => e.name === 'iswc-cart-change') ?? false, 'falta iswc-cart-change');
      const doc = Deno.readTextFileSync(join(CARPETA, 'cart.md'), 'utf8');
      expect('la ficha del componente tiene el frontmatter', doc.startsWith('---\n'), 'no empieza por el frontmatter');
      expect('la ficha del componente declara el tag', doc.includes('tag: iswc-cart'), 'falta tag: iswc-cart');
    },
  },
  {
    nombre: 'W-CT-03 los totales se calculan bien: el subtotal, el descuento y el total',
    categoria: 'what',
    correr({ expect }) {
      const totales = calcularTotales(LINEAS);
      expect('el subtotal es la suma de las lineas antes de los descuentos', totales.subtotal === 112000, `subtotal=${totales.subtotal}`);
      expect('el descuento es la suma de los descuentos de las lineas', totales.descuento === 5000, `descuento=${totales.descuento}`);
      expect('el total es el subtotal menos el descuento', totales.total === 107000, `total=${totales.total}`);
      expect('los articulos son las unidades', totales.articulos === 6, `articulos=${totales.articulos}`);
      expect('las lineas son las que hay', totales.lineas === 3, `lineas=${totales.lineas}`);
      const lomo = LINEAS[1]!;
      expect('el importe de la linea descuenta su descuento', importeDeLinea(lomo) === 51000, `importe=${importeDeLinea(lomo)}`);
      const sinDescuento = LINEAS[0]!;
      expect('una linea sin descuento vale su bruto', importeDeLinea(sinDescuento) === 32000, `importe=${importeDeLinea(sinDescuento)}`);
      const enorme = { ...sinDescuento, descuento: 999999 };
      expect('el descuento nunca pasa del importe de la linea', descuentoDeLinea(enorme) === 32000, `descuento=${descuentoDeLinea(enorme)}`);
      const vacio = calcularTotales([]);
      expect('un carrito vacio vale cero', vacio.subtotal === 0 && vacio.total === 0 && vacio.lineas === 0, JSON.stringify(vacio));
    },
  },
  {
    nombre: 'W-CT-04 las lineas sucias se limpian y las del mismo producto se unen',
    categoria: 'what',
    correr({ expect }) {
      const sucias = normalizarLineas([
        { nombre: '  Lomo a la parrilla  ', precio: '28000', cantidad: '2' },
        { nombre: '', precio: 100 },
        null as unknown as Partial<LineaCarrito>,
      ]);
      expect('la linea sin nombre se descarta', sucias.length === 1, `lineas=${sucias.length}`);
      expect('el precio se vuelve numero', sucias[0]?.precio === 28000, `precio=${sucias[0]?.precio}`);
      expect('la cantidad es un entero de una o mas', sucias[0]?.cantidad === 2, `cantidad=${sucias[0]?.cantidad}`);
      expect('la linea sin identificador recibe uno', !!sucias[0]?.id, `id="${sucias[0]?.id ?? ''}"`);
      const unida = unirLinea(LINEAS, { id: 'l4', productoId: 'p1', nombre: 'Bandeja de mariscos', precio: 32000, cantidad: 2 });
      expect('el producto que ya esta suma la cantidad', unida[0]?.cantidad === 3, `cantidad=${unida[0]?.cantidad}`);
      expect('el producto que ya esta no duplica la linea', unida.length === 3, `lineas=${unida.length}`);
      const nueva = unirLinea(LINEAS, { id: 'l4', productoId: 'p9', nombre: 'Limonada de la casa', precio: 8000, cantidad: 1 });
      expect('un producto que no estaba entra al final', nueva.length === 4 && nueva[3]?.productoId === 'p9', `lineas=${nueva.length}`);
    },
  },
]);
