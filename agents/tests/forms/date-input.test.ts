// @contexto INDICE.md · agents/skills/README.md
// date-input.test.ts — elegir fecha tiene UNA entrada publica (grupo 10 del plan del ecosistema:
// `iswc-date-input` e `iswc-date-range-input`). El picker, el editor por secciones y los calendarios
// son PIEZAS INTERNAS: su tag sigue enrutando (el puente de los nombres viejos) y conserva su ficha y
// su demo, pero ya no son componentes publicos y no tienen copia propia del codigo.
//
//   W-DATE-01  las entradas publicas de la familia de fechas son iswc-date-input e iswc-date-range-input
//   W-DATE-02  los tags legacy resuelven a la MISMA pieza (una sola implementacion)
//   W-DATE-03  cada alias conserva su ficha y su demo en el catalogo de la demo
//   W-DATE-04  ningun alias tiene modulo propio (no hay copia del .ts)
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES, TAGS_ALIAS } from '../../../src/js/kit-tags.ts';

const Root = Deno.cwd();

/** Las entradas publicas para elegir fecha (y su rango). */
const PUBLICAS = ['iswc-date-input', 'iswc-date-range-input'];

/** Los tags que ya no son componentes: el puente de los nombres viejos. */
const ALIAS = [
  'iswc-date-field',
  'iswc-date-time-field',
  'iswc-date-time-input',
  'iswc-date-picker',
  'iswc-date-range-picker',
  'iswc-month-calendar',
  'iswc-year-calendar',
];

const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(Root, 'view/demo/manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-DATE-01 elegir fecha tiene una entrada publica (iswc-date-input e iswc-date-range-input)',
    categoria: 'what',
    correr({ expect }) {
      for (const tag of PUBLICAS) {
        expect(`${tag} es un componente publico`, APP_TAGS.includes(tag), 'no esta en APP_TAGS');
      }
      const familia = APP_TAGS.filter((t) => /^iswc-(date|month-calendar|year-calendar)/.test(t));
      for (const tag of familia) {
        expect(`${tag} es una entrada publica`, PUBLICAS.includes(tag), 'la familia de fechas tiene mas de una entrada publica');
      }
    },
  },
  {
    nombre: 'W-DATE-02 los tags legacy resuelven a la misma pieza (una sola implementacion)',
    categoria: 'what',
    correr({ expect }) {
      const pares: [string, string][] = [
        ['iswc-date-time-input', 'iswc-date-input'],
        ['iswc-date-time-field', 'iswc-date-field'],
      ];
      for (const [alias, canonical] of pares) {
        expect(`${alias} apunta a ${canonical}`, ROUTES[alias] === ROUTES[canonical], `ruta distinta: ${ROUTES[alias]}`);
      }
      for (const tag of ALIAS) {
        expect(`${tag} tiene ruta`, !!ROUTES[tag], 'sin ruta publicada');
      }
    },
  },
  {
    nombre: 'W-DATE-03 cada alias conserva su ficha y su demo en el catalogo',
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
    nombre: 'W-DATE-04 ningun alias tiene modulo propio (no hay copia del .ts)',
    categoria: 'what',
    correr({ expect }) {
      const copias: [string, string][] = [
        ['iswc-date-time-input', 'date-time-input'],
        ['iswc-date-time-field', 'date-time-field'],
      ];
      for (const [tag, modulo] of copias) {
        const ruta = ROUTES[tag] ?? '';
        const propio = join(Root, 'src', `${ruta.split('/').slice(0, -1).join('/')}/${modulo}.ts`);
        expect(`${tag} no tiene copia`, !existsSync(propio), `sigue el modulo duplicado: ${propio}`);
      }
    },
  },
  {
    nombre: 'W-DATE-05 el alias es la pieza canonica con el tipo ya fijado (datetime)',
    categoria: 'what',
    correr({ expect }) {
      const modulos: [string, string][] = [
        ['src/js/components/iswu/forms/inputs/date-input.ts', 'iswc-date-time-input'],
        ['src/js/components/iswu/forms/inputs/date-field.ts', 'iswc-date-time-field'],
      ];
      for (const [ruta, alias] of modulos) {
        const ts = Deno.readTextFileSync(join(Root, ruta));
        expect(`${alias} lo registra ${ruta}`, ts.includes(alias), 'el modulo canonico no registra el alias');
        expect(`${alias} fija el tipo datetime`, ts.includes(`'${alias}'`) && ts.includes("'datetime'"), 'el alias no fija el tipo');
      }
      const md = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/forms/inputs/date-input.md'));
      expect('el tipo esta documentado', md.includes('type="datetime"'), 'la ficha no documenta el atributo type');
    },
  },
]);
