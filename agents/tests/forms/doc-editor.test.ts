// @contexto INDICE.md · agents/skills/README.md
// doc-editor.test.ts — editar documentos tiene UNA pieza (grupo 16 del plan del ecosistema:
// `iswc-doc-editor`), con su modo (`markdown|bloques`). `iswc-md-editor` es su ALIAS (el puente
// de los nombres viejos, 12-dic-2026): el tag sigue enrutando y conserva su ficha y su demo, pero
// no hay copia del codigo. `iswc-rte` e `iswc-code` tienen comportamiento propio: se quedan.
//
//   W-DOC-01  la entrada publica del editor de documentos es iswc-doc-editor
//   W-DOC-02  el alias resuelve a la MISMA pieza (una sola implementacion)
//   W-DOC-03  el alias conserva su ficha y su demo en el catalogo de la demo
//   W-DOC-04  ningun alias tiene modulo propio (no hay copia del .ts ni del .scss)
//   W-DOC-05  el editor es una sola pieza con su modo (markdown|bloques)
//   W-DOC-06  el modo markdown usa el motor de markdown del nucleo (no hay un segundo motor)
//   W-DOC-07  iswc-rte e iswc-code se quedan (tienen comportamiento propio)
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES, TAGS_ALIAS } from '../../../src/js/kit-tags.ts';

const Root = Deno.cwd();

/** La entrada publica para editar documentos. */
const PUBLICA = 'iswc-doc-editor';

/** Los tags que ya no son componentes: el puente de los nombres viejos. */
const ALIAS = 'iswc-md-editor';

/** Los que tienen comportamiento propio: NO son del grupo de los editores de texto. */
const QUEDAN = ['iswc-rte', 'iswc-code'];

const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(Root, 'view/demo/manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-DOC-01 la entrada publica del editor de documentos es iswc-doc-editor',
    categoria: 'what',
    correr({ expect }) {
      expect(`${PUBLICA} es un componente publico`, APP_TAGS.includes(PUBLICA), 'no esta en APP_TAGS');
      expect(`${ALIAS} no es un componente publico`, !APP_TAGS.includes(ALIAS), 'esta todavia en APP_TAGS');
      expect(`${ALIAS} es un alias (el puente)`, TAGS_ALIAS.includes(ALIAS), 'no esta en TAGS_ALIAS');
    },
  },
  {
    nombre: 'W-DOC-02 el alias resuelve a la misma pieza (una sola implementacion)',
    categoria: 'what',
    correr({ expect }) {
      expect(`${ALIAS} apunta al modulo del editor`, ROUTES[ALIAS] === ROUTES[PUBLICA], `ruta distinta: ${ROUTES[ALIAS]}`);
      expect(`${ALIAS} tiene ruta publicada`, !!ROUTES[ALIAS], 'sin ruta publicada');
      const ts = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/forms/editors/doc-editor.ts'));
      expect('el modulo canonico registra el alias', ts.includes(`'${ALIAS}'`), 'el modulo del editor no registra el alias');
      expect('el alias fija el modo markdown', ts.includes("setAttribute('mode', 'markdown')"), 'el alias no fija el modo');
    },
  },
  {
    nombre: 'W-DOC-03 el alias conserva su ficha y su demo en el catalogo',
    categoria: 'what',
    correr({ expect }) {
      const inCatalog = new Set(catalogo().map((e) => e.tag));
      expect(`${ALIAS} en el catalogo de la demo`, inCatalog.has(ALIAS), 'falta su ficha y su demo');
      expect(`${ALIAS} conserva su ficha`, existsSync(join(Root, `src/js/components/iswu/forms/md-editor.json`)), 'falta su ficha');
      expect(`${ALIAS} conserva su documento`, existsSync(join(Root, `src/js/components/iswu/forms/md-editor.md`)), 'falta su documento');
    },
  },
  {
    nombre: 'W-DOC-04 ningun alias tiene modulo propio (no hay copia del .ts ni del .scss)',
    categoria: 'what',
    correr({ expect }) {
      const carpeta = join(Root, 'src/js/components/iswu/forms');
      for (const ext of ['ts', 'scss']) {
        const copia = join(carpeta, `md-editor.${ext}`);
        expect(`no queda el modulo md-editor.${ext}`, !existsSync(copia), `sigue el modulo duplicado: ${copia}`);
      }
      expect('no queda el esquema del alias', !existsSync(join(carpeta, 'schemas/md-editor.schemas.ts')), 'sigue el esquema duplicado');
    },
  },
  {
    nombre: 'W-DOC-05 el editor es una sola pieza con su modo (markdown|bloques)',
    categoria: 'what',
    correr({ expect }) {
      const ts = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/forms/editors/doc-editor.ts'));
      expect('el editor declara el modo', ts.includes("'mode'"), 'el editor no declara el modo');
      expect('el editor conoce los dos modos', ts.includes("'markdown'") && ts.includes("'bloques'"), 'faltan los modos');
      const md = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/forms/editors/doc-editor.md'));
      expect('el modo esta documentado', md.includes('`mode`'), 'la ficha no documenta el modo');
      expect('el markdown esta documentado', md.includes('markdown'), 'la ficha no documenta el modo markdown');
    },
  },
  {
    nombre: 'W-DOC-06 el modo markdown usa el motor de markdown del nucleo (no hay un segundo motor)',
    categoria: 'what',
    correr({ expect }) {
      const ts = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/forms/editors/doc-editor.ts'));
      expect('el editor pide el render del nucleo', ts.includes("'iswc-md-render'"), 'el editor no pide iswc-md-render');
      expect('el editor no trae su propio motor de markdown', !ts.includes('marked'), 'el editor trae un motor de markdown propio');
    },
  },
  {
    nombre: 'W-DOC-07 iswc-rte e iswc-code se quedan (tienen comportamiento propio)',
    categoria: 'what',
    correr({ expect }) {
      for (const tag of QUEDAN) {
        expect(`${tag} sigue siendo componente publico`, APP_TAGS.includes(tag), `${tag} no esta en APP_TAGS`);
        expect(`${tag} no es un alias`, !TAGS_ALIAS.includes(tag), `${tag} esta en TAGS_ALIAS`);
      }
    },
  },
]);
