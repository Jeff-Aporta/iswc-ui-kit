// @contexto INDICE.md · agents/skills/README.md
// time-input.test.ts — elegir hora tiene UNA entrada publica (grupo 11 del plan del ecosistema:
// `iswc-time-input`). El reloj (`iswc-time-clock`) y el editor por secciones (`iswc-time-field`) son
// PIEZAS INTERNAS: su tag sigue enrutando (el puente de los nombres viejos) y conserva su ficha y su
// demo, pero ya no son componentes publicos. El reloj es UNA sola pieza con `mode="analog|digital"`,
// asi que `iswc-digital-clock` es su alias (el mismo reloj con el modo digital ya fijado).
//
//   W-TIME-01  la entrada publica de la familia de horas es iswc-time-input
//   W-TIME-02  los tags legacy resuelven a la MISMA pieza (una sola implementacion)
//   W-TIME-03  cada alias conserva su ficha y su demo en el catalogo de la demo
//   W-TIME-04  ningun alias tiene modulo propio (no hay copia del .ts ni del .scss)
//   W-TIME-05  el reloj es una sola pieza con mode (analog|digital) y el alias fija el modo digital
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES, TAGS_ALIAS } from '../../../src/js/kit-tags.ts';

const Root = Deno.cwd();

/** La entrada publica para elegir hora. */
const PUBLICAS = ['iswc-time-input'];

/** Los tags que ya no son componentes: el puente de los nombres viejos. */
const ALIAS = ['iswc-time-clock', 'iswc-digital-clock', 'iswc-time-field'];

const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(Root, 'view/demo/manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-TIME-01 elegir hora tiene una entrada publica (iswc-time-input)',
    categoria: 'what',
    correr({ expect }) {
      for (const tag of PUBLICAS) {
        expect(`${tag} es un componente publico`, APP_TAGS.includes(tag), 'no esta en APP_TAGS');
      }
      const familia = APP_TAGS.filter((t) => /^iswc-(time-clock|time-field|time-input|digital-clock)/.test(t));
      for (const tag of familia) {
        expect(`${tag} es una entrada publica`, PUBLICAS.includes(tag), 'la familia de horas tiene mas de una entrada publica');
      }
    },
  },
  {
    nombre: 'W-TIME-02 los tags legacy resuelven a la misma pieza (una sola implementacion)',
    categoria: 'what',
    correr({ expect }) {
      expect('iswc-digital-clock apunta al modulo del reloj', ROUTES['iswc-digital-clock'] === ROUTES['iswc-time-clock'], `ruta distinta: ${ROUTES['iswc-digital-clock']}`);
      for (const tag of ALIAS) {
        expect(`${tag} tiene ruta`, !!ROUTES[tag], 'sin ruta publicada');
      }
    },
  },
  {
    nombre: 'W-TIME-03 cada alias conserva su ficha y su demo en el catalogo',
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
    nombre: 'W-TIME-04 ningun alias tiene modulo propio (no hay copia del .ts ni del .scss)',
    categoria: 'what',
    correr({ expect }) {
      const carpeta = join(Root, 'src/js/components/iswu/forms');
      for (const ext of ['ts', 'scss']) {
        const copia = join(carpeta, `digital-clock.${ext}`);
        expect(`no queda el modulo digital-clock.${ext}`, !existsSync(copia), `sigue el modulo duplicado: ${copia}`);
      }
    },
  },
  {
    nombre: 'W-TIME-05 el reloj es una sola pieza con mode y el alias fija el modo digital',
    categoria: 'what',
    correr({ expect }) {
      const ts = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/forms/pickers/time-clock.ts'));
      expect('el reloj declara el atributo mode', ts.includes("'mode'"), 'el reloj no tiene el atributo mode');
      expect('el reloj declara los dos modos', ts.includes("'analog'") && ts.includes("'digital'"), 'faltan los modos analog|digital');
      expect('el modulo canonico registra el alias', ts.includes("'iswc-digital-clock'"), 'el modulo del reloj no registra el alias');
      expect('el alias fija el modo digital', ts.includes("modeByDefault(): 'analog' | 'digital' { return 'digital'; }"), 'el alias no fija el modo digital');
      const md = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/forms/pickers/time-clock.md'));
      expect('el modo esta documentado', md.includes('mode="analog"') && md.includes('mode="digital"'), 'la ficha no documenta los modos');
    },
  },
]);
