// @contexto INDICE.md · agents/skills/README.md
// tree-orden.test.ts — guardián del API nuevo del árbol (`iswc-tree`): el orden de la carta se
// rearrange (arrastre y teclado) y SE GUARDA en la base de datos del navegador.
//
//   W-TREE-A1  el árbol expone el reordenado (atributos y propiedades) y avisa de cada movimiento.
//   W-TREE-A2  el guardado del orden es del motor de DER (por CDN, con el SHA pinado) y la página
//               declara el alias `@der/navegador` en su import map.
//   W-TREE-A3  la ficha (.md) y la ficha de la galería (.json) documentan el API nuevo.
//   W-TREE-A4  el componente tiene su página de prueba (con datos sembrados) y su e2e.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { readPage } from '../read-page.ts';

const RAIZ = Deno.cwd();
const leer = (ruta: string): Promise<string | null> => Deno.readTextFile(join(RAIZ, ruta)).catch(() => null);

export default definirPruebas([
  {
    nombre: 'W-TREE-A1 el árbol expone el reordenado y avisa de cada movimiento',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer('src/js/components/iswu/navigation/tree.ts')) ?? '';
      expect('el componente existe', ts !== '', 'no se lee tree.ts');
      expect('prop reorderable', /@prop\(\{ type: 'bool' \}\) accessor reorderable/.test(ts), 'no declara reorderable');
      expect('prop storeKey', /@prop\(\) accessor storeKey/.test(ts), 'no declara storeKey');
      expect('prop allowNesting', /@prop\(\{ type: 'bool' \}\) accessor allowNesting/.test(ts), 'no declara allowNesting');
      expect('arrastre', ts.includes("addEventListener('dragstart'") && ts.includes("addEventListener('drop'"), 'no hay arrastre');
      expect('teclado del reordenado', ts.includes('e.altKey') && ts.includes("case 'ArrowUp'"), 'no hay atajo de teclado');
      expect('evento de reordenado', ts.includes("'iswc-tree-reorder'"), 'no emite iswc-tree-reorder');
      expect('evento de guardado', ts.includes("'iswc-tree-saved'"), 'no emite iswc-tree-saved');
      expect('evento de restauración', ts.includes("'iswc-tree-restored'"), 'no emite iswc-tree-restored');
      expect('región de anuncios', ts.includes('role="status"'), 'no hay región viva');
      const schemas = (await leer('src/js/components/iswu/navigation/schemas.ts')) ?? '';
      expect('los eventos están tipados', schemas.includes("'iswc-tree-reorder'") && schemas.includes("'iswc-tree-saved'") && schemas.includes("'iswc-tree-restored'"), 'faltan tipos de eventos');
    },
  },
  {
    nombre: 'W-TREE-A2 el guardado del orden es del motor de DER (CDN con SHA pinado)',
    categoria: 'what',
    async correr({ expect }) {
      const orden = (await leer('src/js/components/iswu/navigation/utils/tree-orden.ts')) ?? '';
      expect('el módulo del orden existe', orden !== '', 'no se lee tree-orden.ts');
      expect('usa el motor de DER', orden.includes("import('@der/navegador')"), 'no importa el motor de DER');
      expect('la entidad es «arboles»', orden.includes("plural: 'arboles'"), 'no declara la entidad arboles');
      const build = (await leer('src/utils/build.ts')) ?? '';
      expect('el módulo queda externo', build.includes("externos: ['@der/navegador']"), 'el módulo no se declara externo');
      expect('el import map declara el alias', build.includes("importMap: { '@der/navegador': URL_DER_NAVEGADOR }"), 'el import map no declara el alias');
      expect('el SHA está fijado (40 hex)', /DER@[0-9a-f]{40}\//.test(build), 'el pin de DER no es un SHA de 40 hex');
      const deno = (await leer('deno.json')) ?? '';
      expect('deno.json mapea el alias', deno.includes('"@der/navegador"'), 'deno.json no mapea @der/navegador');
    },
  },
  {
    nombre: 'W-TREE-A3 la ficha y la galería documentan el API nuevo',
    categoria: 'what',
    async correr({ expect }) {
      const md = (await leer('src/js/components/iswu/navigation/tree.md')) ?? '';
      const json = (await leer('src/js/components/iswu/navigation/tree.json')) ?? '';
      expect('la ficha documenta reorderable', md.includes('`reorderable`'), 'la ficha no documenta reorderable');
      expect('la ficha documenta store-key', md.includes('`store-key`'), 'la ficha no documenta store-key');
      expect('la ficha documenta allow-nesting', md.includes('`allow-nesting`'), 'la ficha no documenta allow-nesting');
      expect('la ficha documenta los eventos', md.includes('iswc-tree-reorder') && md.includes('iswc-tree-saved'), 'la ficha no documenta los eventos');
      expect('la galería declara los eventos', json.includes('iswc-tree-reorder') && json.includes('iswc-tree-saved'), 'la galería no declara los eventos');
      expect('la galería tiene la demo del reordenado', json.includes('reorderable'), 'la galería no tiene la demo del reordenado');
    },
  },
  {
    nombre: 'W-TREE-A4 el componente tiene su página de prueba y su e2e',
    categoria: 'what',
    async correr({ expect }) {
      expect('la página de prueba existe', existsSync(join(RAIZ, 'view/tree/index.html')), 'falta view/tree/index.html');
      const pagina = readPage(join(RAIZ, 'view/tree/index.html'));
      expect('la página siembra con el motor de DER', pagina.includes('@der/navegador'), 'la página no usa el motor de DER');
      expect('la página monta el árbol guardado', pagina.includes('store-key'), 'la página no monta el árbol con store-key');
      expect('la página está en el índice de prueba', existsSync(join(RAIZ, 'view/index.html')), 'falta view/index.html');
      const indice = readPage(join(RAIZ, 'view/index.html'));
      expect('el índice enlaza la página del árbol', indice.includes('tree/'), 'el índice no enlaza la página del árbol');
      expect('el e2e existe', existsSync(join(RAIZ, 'agents/tests/e2e/tree-orden.test.ts')), 'falta el e2e del árbol');
    },
  },
]);
