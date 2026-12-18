// @contexto INDICE.md · agents/skills/README.md
// progress.test.ts — el progreso es UNA pieza (grupo 13 del plan del ecosistema: `iswc-progress-ring`).
// La barra (`iswc-progress-bar`) deja de ser otro indicador de progreso: es el MISMO anillo con la
// forma `bar` ya fijada. El tag viejo sigue enrutando (el puente de los nombres viejos) y conserva su
// ficha y su demo, pero ya no es un componente publico.
//
//   W-PROG-01  la entrada publica del progreso es iswc-progress-ring (una sola)
//   W-PROG-02  los tags legacy resuelven a la MISMA pieza (una sola implementacion)
//   W-PROG-03  el alias conserva su ficha y su demo en el catalogo de la demo
//   W-PROG-04  ningun alias tiene modulo propio (no hay copia del .ts ni del .scss)
//   W-PROG-05  la pieza es una sola con su forma (shape) y su rango (min|max); el alias fija la barra
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES, TAGS_ALIAS } from '../../../src/js/kit-tags.ts';

const Root = Deno.cwd();

/** La entrada publica del progreso. */
const PUBLICAS = ['iswc-progress-ring'];

/** Los tags que ya no son componentes: el puente de los nombres viejos. */
const ALIAS = ['iswc-progress-bar'];

const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(Root, 'view/demo/manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-PROG-01 el progreso tiene una entrada publica (iswc-progress-ring)',
    categoria: 'what',
    correr({ expect }) {
      for (const tag of PUBLICAS) {
        expect(`${tag} es un componente publico`, APP_TAGS.includes(tag), 'no esta en APP_TAGS');
      }
      const familia = APP_TAGS.filter((t) => /^iswc-progress/.test(t));
      for (const tag of familia) {
        expect(`${tag} es una entrada publica`, PUBLICAS.includes(tag), 'la familia del progreso tiene mas de una entrada publica');
      }
    },
  },
  {
    nombre: 'W-PROG-02 los tags legacy resuelven a la misma pieza (una sola implementacion)',
    categoria: 'what',
    correr({ expect }) {
      expect('iswc-progress-bar apunta al modulo del anillo', ROUTES['iswc-progress-bar'] === ROUTES['iswc-progress-ring'], `ruta distinta: ${ROUTES['iswc-progress-bar']}`);
      for (const tag of ALIAS) {
        expect(`${tag} tiene ruta`, !!ROUTES[tag], 'sin ruta publicada');
      }
    },
  },
  {
    nombre: 'W-PROG-03 el alias conserva su ficha y su demo en el catalogo',
    categoria: 'what',
    correr({ expect }) {
      const inCatalog = new Set(catalogo().map((e) => e.tag));
      for (const tag of ALIAS) {
        expect(`${tag} es un alias (no un componente publico)`, TAGS_ALIAS.includes(tag), 'no esta en TAGS_ALIAS');
        expect(`${tag} no es un componente publico`, !APP_TAGS.includes(tag), 'esta todavia en APP_TAGS');
        expect(`${tag} en el catalogo de la demo`, inCatalog.has(tag), 'falta su ficha y su demo');
      }
    },
  },
  {
    nombre: 'W-PROG-04 ningun alias tiene modulo propio (no hay copia del .ts ni del .scss)',
    categoria: 'what',
    correr({ expect }) {
      const carpeta = join(Root, 'src/js/components/iswu/feedback');
      for (const ext of ['ts', 'scss']) {
        const copia = join(carpeta, `progress-bar.${ext}`);
        expect(`no queda el modulo progress-bar.${ext}`, !existsSync(copia), `sigue el modulo duplicado: ${copia}`);
      }
    },
  },
  {
    nombre: 'W-PROG-05 la pieza es una sola con su forma y su rango; el alias fija la barra',
    categoria: 'what',
    correr({ expect }) {
      const ts = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/feedback/status/progress-ring.ts'));
      expect('la pieza declara el atributo shape', ts.includes("'shape'"), 'la pieza no tiene el atributo shape');
      expect('la pieza declara las dos formas', ts.includes("'ring'") && ts.includes("'bar'"), 'faltan las formas ring|bar');
      expect('la pieza declara el rango', ts.includes("'min'") && ts.includes("'max'"), 'la pieza no tiene min|max');
      expect('el modulo canonico registra el alias', ts.includes("'iswc-progress-bar'"), 'el modulo canonico no registra el alias');
      expect('el alias fija la forma de barra', ts.includes("defaultShape(): 'ring' | 'bar' { return 'bar'; }"), 'el alias no fija la forma de barra');
      const scss = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/feedback/status/progress-ring.scss'));
      expect('la hoja tiene las dos formas', scss.includes("[shape='bar']") && scss.includes("shape='bar'"), 'la hoja no tiene la forma de barra');
      const md = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/feedback/status/progress-ring.md'));
      expect('la forma esta documentada', md.includes('shape="bar"'), 'la ficha no documenta la forma de barra');
    },
  },
]);
