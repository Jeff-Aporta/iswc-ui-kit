// @contexto INDICE.md · agents/skills/README.md
// pagination.test.ts — la paginacion tiene UNA pieza (grupo 18 del plan del ecosistema):
// `iswc-pagination` es la entrada publica y trae los tres modos (`numbers`, `range` y `prev-next`).
// El tag viejo `iswc-pager` es su ALIAS (la misma pieza con el modo `prev-next` ya fijado): sigue
// enrutando y conserva su ficha y su demo (el puente de los nombres viejos), pero ya no es un
// componente publico y no tiene modulo propio. `iswc-scroller` e `iswc-carousel` NO son lo mismo:
// el plan los deja publicos.
//
//   W-PAG-01  la paginacion tiene una sola entrada publica (iswc-pagination)
//   W-PAG-02  el alias resuelve a la MISMA pieza (una sola implementacion)
//   W-PAG-03  el alias conserva su ficha y su demo (con la fecha del puente)
//   W-PAG-04  el alias no tiene modulo propio (no hay copia del .ts ni del .scss)
//   W-PAG-05  la pieza canonica tiene los tres modos y el alias fija el modo prev-next
//   W-PAG-06  iswc-scroller e iswc-carousel siguen siendo componentes publicos
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES, TAGS_ALIAS } from '../../../src/js/kit-tags.ts';

const Root = Deno.cwd();

/** La entrada publica de la paginacion. */
const PUBLICA = 'iswc-pagination';

/** El tag que ya no es un componente: el puente de los nombres viejos. */
const ALIAS = 'iswc-pager';

/** Piezas que NO son de este grupo: el plan las deja publicas. */
const Others = ['iswc-scroller', 'iswc-carousel'];

const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(Root, 'view/demo/manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-PAG-01 la paginacion tiene una sola entrada publica (iswc-pagination)',
    categoria: 'what',
    correr({ expect }) {
      expect(`${PUBLICA} es un componente publico`, APP_TAGS.includes(PUBLICA), 'no esta en APP_TAGS');
      expect(`${ALIAS} no es un componente publico`, !APP_TAGS.includes(ALIAS), 'esta todavia en APP_TAGS');
      expect(`${PUBLICA} tiene ruta`, !!ROUTES[PUBLICA], 'sin ruta publicada');
    },
  },
  {
    nombre: 'W-PAG-02 el alias resuelve a la misma pieza (una sola implementacion)',
    categoria: 'what',
    correr({ expect }) {
      expect('iswc-pager apunta al modulo de la paginacion', ROUTES[ALIAS] === ROUTES[PUBLICA], `ruta distinta: ${ROUTES[ALIAS]}`);
      expect(`${ALIAS} tiene ruta`, !!ROUTES[ALIAS], 'sin ruta publicada');
    },
  },
  {
    nombre: 'W-PAG-03 el alias conserva su ficha y su demo (con la fecha del puente)',
    categoria: 'what',
    correr({ expect }) {
      expect(`${ALIAS} es un alias (no un componente publico)`, TAGS_ALIAS.includes(ALIAS), 'no esta en TAGS_ALIAS');
      const inCatalog = new Set(catalogo().map((e) => e.tag));
      expect(`${ALIAS} en el catalogo de la demo`, inCatalog.has(ALIAS), 'falta su ficha y su demo');
      const md = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/navigation/pager.md'));
      expect('pager.md dice que es alias', md.includes('status: alias'), 'la ficha no la marca como alias');
      expect('pager.md avisa de la fecha del puente', md.includes('12-dic-2027'), 'la ficha no avisa de la fecha de retirada');
      expect('pager.md apunta al modulo canonico', md.includes('source: ./pagination.ts'), 'la ficha no apunta al modulo canonico');
      const ficha = JSON.parse(Deno.readTextFileSync(join(Root, 'src/js/components/iswu/navigation/pager.json'))) as { description: string };
      expect('pager.json lo dice', ficha.description.includes('iswc-pagination'), `la descripcion dice: ${ficha.description}`);
    },
  },
  {
    nombre: 'W-PAG-04 el alias no tiene modulo propio (no hay copia del .ts ni del .scss)',
    categoria: 'what',
    correr({ expect }) {
      const carpeta = join(Root, 'src/js/components/iswu/navigation');
      for (const ext of ['ts', 'scss']) {
        const copia = join(carpeta, `pager.${ext}`);
        expect(`no queda el modulo pager.${ext}`, !existsSync(copia), `sigue el modulo duplicado: ${copia}`);
      }
      const schemas = join(carpeta, 'schemas/pager.schemas.ts');
      expect('no queda el fichero de schemas del alias', !existsSync(schemas), `sigue el modulo duplicado: ${schemas}`);
    },
  },
  {
    nombre: 'W-PAG-05 la pieza canonica tiene los tres modos y el alias fija el modo prev-next',
    categoria: 'what',
    correr({ expect }) {
      const ts = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/navigation/lists/pagination.ts'));
      expect('la pieza declara el atributo mode', ts.includes("'mode'"), 'la pieza no tiene el atributo mode');
      expect('la pieza declara los tres modos', ts.includes("'numbers'") && ts.includes("'range'") && ts.includes("'prev-next'"), 'faltan los modos numbers|range|prev-next');
      expect('el modulo canonico registra el alias', ts.includes("'iswc-pager'"), 'el modulo canonico no registra el alias');
      expect('el alias fija el modo prev-next', ts.includes("modeByDefault(): PaginationMode { return 'prev-next'; }"), 'el alias no fija el modo prev-next');
      const md = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/navigation/lists/pagination.md'));
      expect('los modos estan documentados', md.includes('mode="numbers"') && md.includes('mode="range"') && md.includes('mode="prev-next"'), 'la ficha no documenta los modos');
    },
  },
  {
    nombre: 'W-PAG-06 iswc-scroller e iswc-carousel siguen siendo componentes publicos',
    categoria: 'what',
    correr({ expect }) {
      for (const tag of Others) {
        expect(`${tag} sigue siendo un componente publico`, APP_TAGS.includes(tag), 'no esta en APP_TAGS');
        expect(`${tag} no es un alias`, !TAGS_ALIAS.includes(tag), 'esta en TAGS_ALIAS');
      }
    },
  },
]);
