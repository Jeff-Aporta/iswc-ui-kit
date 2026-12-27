// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// tree-view.test.ts — guardián del componente `iswc-tree-view` (M2 de la Ola 14 del plan de crafting).
//
//   W-TV-04  la pieza tiene sus cuatro ficheros y esta registrada UNA vez (kit-tags + catálogo de la demo)
//   W-TV-05  la ficha documenta el API (atributos, eventos y teclado) y el JSON de la galería los declara
//   W-TV-06  los datos van por el motor de DER del navegador, importado por CDN con el SHA pinado
//   W-TV-07  la pagina de prueba del componente existe, esta enlazada en el indice de testing y en el build
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import { readPage } from '../read-page.ts';

const RAIZ = Deno.cwd();
const CARPETA = join(RAIZ, 'src/js/components/iswu/navigation');
const leer = (ruta: string): string => {
  try {
    return Deno.readTextFileSync(ruta);
  } catch {
    return '';
  }
};

const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(leer(join(RAIZ, 'view/demo/manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-TV-04 la pieza tiene sus cuatro ficheros y esta registrada una vez',
    categoria: 'what',
    correr({ expect }) {
      for (const ext of ['ts', 'scss', 'md', 'json']) {
        expect(`tree-view.${ext}`, existsSync(join(CARPETA, `tree-view.${ext}`)), 'no existe');
      }
      expect('iswc-tree-view en APP_TAGS', APP_TAGS.includes('iswc-tree-view'), 'no esta en APP_TAGS');
      expect('una sola vez en APP_TAGS', APP_TAGS.filter((t) => t === 'iswc-tree-view').length === 1, 'esta repetido');
      expect('ruta publicada', RUTAS['iswc-tree-view'] === 'js/components/iswu/navigation/tree-view', `ruta: ${RUTAS['iswc-tree-view']}`);
      const enCatalogo = catalogo().filter((e) => e.tag === 'iswc-tree-view');
      expect('una sola vez en el catalogo de la demo', enCatalogo.length === 1, `entradas: ${enCatalogo.length}`);
      expect('la ficha de la demo es la del componente', (enCatalogo[0]?.file ?? '').includes('navigation/tree-view.json'), `ficha: ${enCatalogo[0]?.file}`);
    },
  },
  {
    nombre: 'W-TV-05 la ficha documenta el API y el JSON de la galeria declara los eventos',
    categoria: 'what',
    correr({ expect }) {
      const md = leer(join(CARPETA, 'tree-view.md'));
      const json = JSON.parse(leer(join(CARPETA, 'tree-view.json'))) as {
        $schema: string;
        events: { name: string }[];
        sections: { id: string }[];
      };
      expect('la ficha es del esquema de la galeria', json.$schema === 'iswc-preview/v1', `esquema: ${json.$schema}`);
      for (const evento of ['iswc-tree-view-move', 'iswc-tree-view-state']) {
        expect(`${evento} en el JSON`, json.events.some((e) => e.name === evento), 'no esta declarado');
        expect(`${evento} en la ficha`, md.includes(evento), 'no esta documentado');
      }
      for (const atributo of ['base', 'selection', 'data-tipo', 'data-estado']) {
        expect(`${atributo} en la ficha`, md.includes(`\`${atributo}\``), 'no esta documentado');
      }
      expect('el teclado en la ficha', md.includes('Alt') && md.includes('flechas'), 'no esta documentado');
    },
  },
  {
    nombre: 'W-TV-06 los datos van por el motor de DER del navegador (CDN con SHA pinado)',
    categoria: 'what',
    correr({ expect }) {
      const ts = leer(join(CARPETA, 'tree-view.ts'));
      const build = leer(join(RAIZ, 'src/utils/build.ts'));
      const pagina = readPage(join(RAIZ, 'view/tree-view/index.html'));
      expect('el componente pide el motor por el alias del import map', ts.includes("'@der/navegador'"), 'no lo pide por @der/navegador');
      expect('el arrastre es el del arbol (una sola implementacion)', ts.includes("'./tree.js'") && ts.includes('reorderable'), 'no delega el arrastre en el arbol');
      expect('el alias va al CDN con el SHA pinado', /@der\/navegador':\s*URL_DER_NAVEGADOR/.test(build) && /https:\/\/cdn\.jsdelivr\.net\/gh\/Jeff-Aporta\/DER@[0-9a-f]{40}\//.test(build), 'el build no lo declara');
      expect('la pagina de prueba siembra con el motor', pagina.includes("'@der/navegador'") && pagina.includes('crearMotorNavegador'), 'no siembra los datos');
      expect('la entidad de los nodos', ts.includes("plural: 'nodos'"), 'no declara la entidad');
    },
  },
  {
    nombre: 'W-TV-07 la pagina de prueba del componente existe y esta enlazada',
    categoria: 'what',
    correr({ expect }) {
      const pagina = join(RAIZ, 'view/tree-view/index.html');
      const build = leer(join(RAIZ, 'src/utils/build.ts'));
      const readme = leer(join(RAIZ, 'README.md'));
      expect('view/tree-view/index.html', existsSync(pagina), 'no existe');
      expect('la pagina la construye el build', build.includes("'view/tree-view/index.html'"), 'no esta en el build');
      expect('la pagina esta en el indice de testing', readme.includes('view/tree-view/index.html'), 'no esta en el README');
      const html = readPage(pagina);
      expect('la pagina usa el componente', html.includes('<iswc-tree-view'), 'no lo usa');
      expect('la pagina tiene los estados de las mesas', html.includes('data-estado') || html.includes("estado: 'ocupada'"), 'no siembra los estados');
    },
  },
]);
