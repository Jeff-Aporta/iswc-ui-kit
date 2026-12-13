// @contexto INDICE.md · agents/skills/README.md
// ticket-preview.test.ts — el ticket (`<iswc-ticket-preview>`): su registro en la LIB, sus cuatro archivos y
// las reglas del ticket (normalizar la cabecera y los ítems, y calcular los totales con la propina).
//
//   W-TP-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-TP-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-TP-03  los totales son el subtotal, el descuento, la propina y el total.
//   W-TP-04  la cabecera y los ítems sucios se limpian.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  calcularTotalesTicket,
  normalizarEncabezado,
  normalizarItems,
} from '../../../src/js/components/iswu/ticket/utils/ticket.ts';
import type { ItemTicket } from '../../../src/js/components/iswu/ticket/schemas/ticket-preview.schemas.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'ticket');

/** El catalogo de la demo (la lista de fichas que la galeria pinta). */
const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(RAIZ, 'demo', 'manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

/** Los items de la prueba (los mismos que siembra la pagina de prueba). */
const ITEMS: ItemTicket[] = [
  { id: 'i1', nombre: 'Bandeja de mariscos', precio: 32000, cantidad: 1 },
  { id: 'i2', nombre: 'Lomo a la parrilla', precio: 28000, cantidad: 2, nota: 'sin cebolla', descuento: 5000 },
  { id: 'i3', nombre: 'Limonada de la casa', precio: 8000, cantidad: 3 },
];

export default definirPruebas([
  {
    nombre: 'W-TP-01 el ticket es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-ticket-preview'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-ticket-preview'] === 'js/components/iswu/ticket/ticket-preview', `ruta="${RUTAS['iswc-ticket-preview'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-ticket-preview');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('ticket/ticket-preview.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-TP-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['ticket-preview.ts', 'ticket-preview.scss', 'ticket-preview.md', 'ticket-preview.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'ticket-preview.json'), 'utf8')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-ticket-preview', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara la carga', ficha.events?.some((e) => e.name === 'iswc-ticket-load') ?? false, 'falta iswc-ticket-load');
      expect('la ficha declara la impresion', ficha.events?.some((e) => e.name === 'iswc-ticket-print') ?? false, 'falta iswc-ticket-print');
    },
  },
  {
    nombre: 'W-TP-03 los totales son el subtotal, el descuento, la propina y el total',
    categoria: 'what',
    correr({ expect }) {
      const totales = calcularTotalesTicket(ITEMS, { propina: 17000 });
      expect('el subtotal es la suma de los items', totales.subtotal === 112000, `subtotal=${totales.subtotal}`);
      expect('el descuento es el de los items', totales.descuento === 5000, `descuento=${totales.descuento}`);
      expect('la propina es la del ticket', totales.propina === 17000, `propina=${totales.propina}`);
      expect('el total es el subtotal menos el descuento mas la propina', totales.total === 124000, `total=${totales.total}`);
      expect('los articulos son las unidades', totales.articulos === 6, `articulos=${totales.articulos}`);
      expect('las lineas son los items', totales.lineas === 3, `lineas=${totales.lineas}`);
      const conDescuento = calcularTotalesTicket(ITEMS, { descuento: 2000 });
      expect('el descuento del ticket se suma', conDescuento.descuento === 7000, `descuento=${conDescuento.descuento}`);
      expect('el total descuenta el ticket entero', conDescuento.total === 105000, `total=${conDescuento.total}`);
      const vacio = calcularTotalesTicket([], {});
      expect('un ticket sin items tiene total cero', vacio.total === 0, `total=${vacio.total}`);
    },
  },
  {
    nombre: 'W-TP-04 la cabecera y los items sucios se limpian',
    categoria: 'what',
    correr({ expect }) {
      const encabezado = normalizarEncabezado({ id: ' K-1042 ', mesa: 'Mesa 7', comensales: 4, propina: -5, nota: '  ' });
      expect('el identificador se limpia', encabezado.id === 'K-1042', `id="${encabezado.id}"`);
      expect('la mesa se queda', encabezado.mesa === 'Mesa 7', `mesa="${encabezado.mesa ?? ''}"`);
      expect('los comensales son un entero', encabezado.comensales === 4, `comensales=${encabezado.comensales}`);
      expect('la propina negativa no vale', encabezado.propina === undefined, `propina=${encabezado.propina}`);
      expect('la nota vacia no es nota', encabezado.nota === undefined, `nota="${encabezado.nota ?? ''}"`);

      const items = normalizarItems([
        { id: 'i1', nombre: 'Bandeja de mariscos', precio: 32000, cantidad: 1 },
        { id: '', nombre: '  ', precio: 100, cantidad: 1 },
        { id: 'i3', nombre: 'Limonada', precio: -5, cantidad: 0 },
      ]);
      expect('el item sin nombre no vale', items.length === 2, `items=${items.length}`);
      expect('el item conserva su identificador', items[1]?.id === 'i3', `id="${items[1]?.id ?? ''}"`);
      expect('el precio negativo es cero', items[1]?.precio === 0, `precio=${items[1]?.precio}`);
      expect('la cantidad es de una o mas', items[1]?.cantidad === 1, `cantidad=${items[1]?.cantidad}`);
    },
  },
]);
