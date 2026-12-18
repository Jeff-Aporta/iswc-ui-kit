// @contexto INDICE.md · agents/skills/README.md
// spinner.test.ts — los estados de carga son UNA pieza (grupo 14 del plan del ecosistema:
// `iswc-spinner`). El anillo lleva su etiqueta (`label`) y su modo capa (`overlay`).
// `iswc-loading` es su ALIAS (el puente de los nombres viejos, 12-dic-2026): el tag sigue enrutando
// y conserva su ficha y su demo, pero no hay copia del codigo.
// `iswc-skeleton` y `iswc-empty-state` NO son estados de carga: se quedan.
//
//   W-LOAD-01  la entrada publica de los estados de carga es iswc-spinner
//   W-LOAD-02  el alias resuelve a la MISMA pieza (una sola implementacion)
//   W-LOAD-03  el alias conserva su ficha y su demo en el catalogo de la demo
//   W-LOAD-04  ningun alias tiene modulo propio (no hay copia del .ts ni del .scss)
//   W-LOAD-05  el spinner es una sola pieza con etiqueta y modo capa
//   W-LOAD-06  skeleton y empty-state siguen siendo componentes (no son estados de carga)
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES, TAGS_ALIAS } from '../../../src/js/kit-tags.ts';

const Root = Deno.cwd();

/** La entrada publica para los estados de carga. */
const PUBLICAS = ['iswc-spinner'];

/** Los tags que ya no son componentes: el puente de los nombres viejos. */
const ALIAS = ['iswc-loading'];

/** El nombre del fichero de cada alias (el tag y el fichero no coinciden). */
const FICHERO: Record<string, string> = { 'iswc-loading': 'loading' };

/** Los que NO son estados de carga: se quedan como componentes. */
const QUEDAN = ['iswc-skeleton', 'iswc-empty-state'];

const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(Root, 'view/demo/manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-LOAD-01 la entrada publica de los estados de carga es iswc-spinner',
    categoria: 'what',
    correr({ expect }) {
      for (const tag of PUBLICAS) {
        expect(`${tag} es un componente publico`, APP_TAGS.includes(tag), 'no esta en APP_TAGS');
      }
      for (const tag of ALIAS) {
        expect(`${tag} no es un componente publico`, !APP_TAGS.includes(tag), 'esta todavia en APP_TAGS');
      }
    },
  },
  {
    nombre: 'W-LOAD-02 el alias resuelve a la misma pieza (una sola implementacion)',
    categoria: 'what',
    correr({ expect }) {
      expect('iswc-loading apunta al modulo del spinner', ROUTES['iswc-loading'] === ROUTES['iswc-spinner'], `ruta distinta: ${ROUTES['iswc-loading']}`);
      for (const tag of ALIAS) {
        expect(`${tag} tiene ruta`, !!ROUTES[tag], 'sin ruta publicada');
      }
    },
  },
  {
    nombre: 'W-LOAD-03 el alias conserva su ficha y su demo en el catalogo',
    categoria: 'what',
    correr({ expect }) {
      const inCatalog = new Set(catalogo().map((e) => e.tag));
      for (const tag of ALIAS) {
        const base = FICHERO[tag] ?? tag;
        expect(`${tag} es un alias (no un componente publico)`, TAGS_ALIAS.includes(tag), 'no esta en TAGS_ALIAS');
        expect(`${tag} en el catalogo de la demo`, inCatalog.has(tag), 'falta su ficha y su demo');
        expect(`${tag} conserva su ficha`, existsSync(join(Root, `src/js/components/iswu/feedback/${base}.json`)), 'falta su ficha');
        expect(`${tag} conserva su documento`, existsSync(join(Root, `src/js/components/iswu/feedback/${base}.md`)), 'falta su documento');
      }
    },
  },
  {
    nombre: 'W-LOAD-04 ningun alias tiene modulo propio (no hay copia del .ts ni del .scss)',
    categoria: 'what',
    correr({ expect }) {
      const carpeta = join(Root, 'src/js/components/iswu/feedback');
      for (const ext of ['ts', 'scss']) {
        const copia = join(carpeta, `loading.${ext}`);
        expect(`no queda el modulo loading.${ext}`, !existsSync(copia), `sigue el modulo duplicado: ${copia}`);
      }
      expect('no queda el esquema del alias', !existsSync(join(carpeta, 'schemas/loading.schemas.ts')), 'sigue el esquema duplicado');
    },
  },
  {
    nombre: 'W-LOAD-05 el spinner es una sola pieza con etiqueta y modo capa',
    categoria: 'what',
    correr({ expect }) {
      const ts = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/feedback/status/spinner.ts'));
      expect('el spinner declara la etiqueta', ts.includes('accessor label'), 'el spinner no tiene la etiqueta');
      expect('el spinner declara el modo capa', ts.includes('accessor overlay'), 'el spinner no tiene el modo capa');
      expect('el modulo canonico registra el alias', ts.includes("'iswc-loading'"), 'el modulo del spinner no registra el alias');
      expect('el alias traduce el texto viejo', ts.includes("getAttribute('texto')"), 'el alias no traduce el texto viejo');
      const md = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/feedback/status/spinner.md'));
      expect('la etiqueta esta documentada', md.includes('`label`'), 'la ficha no documenta la etiqueta');
      expect('el modo capa esta documentado', md.includes('`overlay`'), 'la ficha no documenta el modo capa');
    },
  },
  {
    nombre: 'W-LOAD-06 skeleton y empty-state siguen siendo componentes (no son estados de carga)',
    categoria: 'what',
    correr({ expect }) {
      for (const tag of QUEDAN) {
        expect(`${tag} sigue siendo componente publico`, APP_TAGS.includes(tag), `${tag} no esta en APP_TAGS`);
        expect(`${tag} no es un alias`, !TAGS_ALIAS.includes(tag), `${tag} esta en TAGS_ALIAS`);
      }
    },
  },
]);
