// @contexto INDICE.md · agents/skills/README.md
// catalog-grid.test.ts — la grilla del catálogo (`<iswc-catalog-grid>`): su registro en la LIB, sus cuatro
// archivos y las reglas del catálogo (normalizar el texto, sacar las categorías y filtrar lo que se ve).
//
//   W-CG-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-CG-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-CG-03  el filtro por texto y por categoria dejan solo lo que debe, sin tildes ni mayusculas.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import { categoriasDe, filtrarProductos, normalizarTexto } from '../../../src/js/components/iswu/catalog/utils/catalogo.ts';
import type { ProductoCatalogo } from '../../../src/js/components/iswu/catalog/schemas/catalog-grid.schemas.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'catalog');

/** El catalogo de la demo (la lista de fichas que la galeria pinta). */
const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(RAIZ, 'demo', 'manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

/** Los productos de la prueba. */
const PRODUCTOS: ProductoCatalogo[] = [
  { id: 'p1', nombre: 'Bandeja de mariscos', categoria: 'Entradas', precio: 32000, disponible: true },
  { id: 'p2', nombre: 'Sopa de lentejas', categoria: 'Entradas', precio: 18000, disponible: false },
  { id: 'p3', nombre: 'Lomo a la parrilla', categoria: 'Platos', precio: 28000, disponible: true },
  { id: 'p4', nombre: 'Limonada de la casa', categoria: 'Bebidas', precio: 8000, disponible: true },
];

export default definirPruebas([
  {
    nombre: 'W-CG-01 la grilla del catalogo es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-catalog-grid'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-catalog-grid'] === 'js/components/iswu/catalog/catalog-grid', `ruta="${RUTAS['iswc-catalog-grid'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-catalog-grid');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('catalog/catalog-grid.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-CG-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['catalog-grid.ts', 'catalog-grid.scss', 'catalog-grid.md', 'catalog-grid.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'catalog-grid.json'), 'utf8')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-catalog-grid', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara el evento del filtro', ficha.events?.some((e) => e.name === 'iswc-catalog-filter') ?? false, 'falta iswc-catalog-filter');
      expect('la ficha declara el evento de elegir', ficha.events?.some((e) => e.name === 'iswc-catalog-pick') ?? false, 'falta iswc-catalog-pick');
    },
  },
  {
    nombre: 'W-CG-03 el filtro por texto y por categoria dejan solo lo que debe, sin tildes ni mayusculas',
    categoria: 'what',
    correr({ expect }) {
      expect('el texto se normaliza sin tildes', normalizarTexto('Sopa de Lentejas') === 'sopa de lentejas', normalizarTexto('Sopa de Lentejas'));
      expect('el texto normalizado no lleva tilde', normalizarTexto('Bandeja de MÁRISCOS') === 'bandeja de mariscos', normalizarTexto('Bandeja de MÁRISCOS'));

      const categorias = categoriasDe(PRODUCTOS);
      expect('las categorias salen en el orden en que aparecen', categorias.join('|') === 'Entradas|Platos|Bebidas', categorias.join('|'));
      expect('las categorias no se repiten', categoriasDe([...PRODUCTOS, PRODUCTOS[0]!]).length === 3, `${categoriasDe([...PRODUCTOS, PRODUCTOS[0]!]).length}`);

      const porTexto = filtrarProductos(PRODUCTOS, 'mariscos', '');
      expect('el filtro por texto deja el producto que coincide', porTexto.length === 1 && porTexto[0]?.id === 'p1', `${porTexto.length}`);

      const porCategoria = filtrarProductos(PRODUCTOS, '', 'Entradas');
      expect('el filtro por categoria deja los de la categoria', porCategoria.length === 2, `${porCategoria.length}`);

      const juntos = filtrarProductos(PRODUCTOS, 'sopa', 'Entradas');
      expect('los dos filtros se combinan', juntos.length === 1 && juntos[0]?.id === 'p2', `${juntos.length}`);

      const ninguno = filtrarProductos(PRODUCTOS, 'mariscos', 'Bebidas');
      expect('un filtro que no coincide deja la lista vacia', ninguno.length === 0, `${ninguno.length}`);
    },
  },
]);
