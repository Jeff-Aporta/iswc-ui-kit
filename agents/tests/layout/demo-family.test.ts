// @contexto INDICE.md · agents/skills/README.md
// demo-family.test.ts — la demo de una app tiene UNA pieza (grupo 21 del plan del ecosistema).
// El shell de documentacion (`iswc-doc-demo`) es la unica entrada publica de la familia. La caja de
// ejemplo (`iswc-demo`) es su parte interna: vive en el modulo del shell (una sola implementacion) y
// su tag queda como alias (el puente minimo, con fecha), conservando su ficha y su demo.
//
//   W-DEMO-11  la demo de una app tiene una sola pieza publica (el shell)
//   W-DEMO-12  la caja de ejemplo es el alias del shell (una sola implementacion)
//   W-DEMO-13  el alias conserva su ficha, su demo y su md (con la fecha de retirada)
//   W-DEMO-14  el motor de la demo NO esta copiado en el plugin (es del nucleo, por CDN con pin SHA)
//   W-DEMO-15  la pareja de galeria del plugin no se fusiona con la del nucleo
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES, TAGS_ALIAS } from '../../../src/js/kit-tags.ts';
import { SOURCES } from '../../../src/utils/sources.ts';

const Root = Deno.cwd();

/** La entrada publica de la familia: el shell de documentacion. */
const Canonical = 'iswc-doc-demo';

/** El alias (el puente del nombre viejo): la caja de ejemplo. */
const ALIAS = 'iswc-demo';

const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(Root, 'view/demo/manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-DEMO-11 la demo de una app tiene una sola pieza publica (el shell)',
    categoria: 'what',
    correr({ expect }) {
      expect(`${Canonical} es un componente publico`, APP_TAGS.includes(Canonical), 'no esta en APP_TAGS');
      expect(`${Canonical} tiene ruta publicada`, !!ROUTES[Canonical], 'sin ruta publicada');
      expect(`${ALIAS} no es un componente publico`, !APP_TAGS.includes(ALIAS), 'esta todavia en APP_TAGS');
      expect(`${ALIAS} es un alias`, TAGS_ALIAS.includes(ALIAS), 'no esta en TAGS_ALIAS');
    },
  },
  {
    nombre: 'W-DEMO-12 la caja de ejemplo es el alias del shell (una sola implementacion)',
    categoria: 'what',
    correr({ expect }) {
      expect(`${ALIAS} apunta al modulo del shell`, ROUTES[ALIAS] === ROUTES[Canonical], `ruta distinta: ${ROUTES[ALIAS]}`);
      // El modulo canonico vive en la carpeta agrupada del fuente (`SOURCES`); lo publicado es la ruta de siempre.
      const modulo = join(Root, `src/${SOURCES[Canonical] ?? ROUTES[Canonical]}.ts`);
      expect('el modulo canonico existe', existsSync(modulo), `falta el modulo: ${modulo}`);
      const ts = Deno.readTextFileSync(modulo);
      expect('el modulo canonico registra el shell', ts.includes(`'${Canonical}'`), 'el modulo no registra el shell');
      expect('el modulo canonico registra el alias', ts.includes(`'${ALIAS}'`), 'el modulo no registra el alias');
      const copia = join(Root, 'src/js/components/iswu/layout/demo.ts');
      expect('no queda el modulo del alias', !existsSync(copia), `sigue el modulo duplicado: ${copia}`);
    },
  },
  {
    nombre: 'W-DEMO-13 el alias conserva su ficha, su demo y su md (con la fecha de retirada)',
    categoria: 'what',
    correr({ expect }) {
      const inCatalog = new Set(catalogo().map((e) => e.tag));
      expect(`${ALIAS} en el catalogo de la demo`, inCatalog.has(ALIAS), 'falta su ficha y su demo');
      const ficha = join(Root, 'src/js/components/iswu/layout/demo.json');
      expect(`${ALIAS} conserva su ficha`, existsSync(ficha), `falta la ficha: ${ficha}`);
      const md = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/layout/demo.md'));
      expect(`${ALIAS} esta como alias en su md`, md.includes('status: alias'), 'el md no dice status: alias');
      expect(`${ALIAS} dice de que pieza es alias`, md.includes(Canonical), 'el md no dice de que pieza es alias');
      expect(`${ALIAS} tiene fecha de retirada`, md.includes('12-dic-2027'), 'el md no dice la fecha de retirada');
    },
  },
  {
    nombre: 'W-DEMO-14 el motor de la demo NO esta copiado en el plugin (es del nucleo)',
    categoria: 'what',
    correr({ expect }) {
      const utils = join(Root, 'src/js/components/iswu/layout/utils');
      const copias = ['demo-compartida.ts', 'doc-demo-boot.ts', 'doc-demo-galeria.ts', 'doc-demo-host.ts', 'doc-demo-estado.ts'];
      for (const copia of copias) {
        expect(`no queda la copia ${copia}`, !existsSync(join(utils, copia)), `sigue la copia del motor: ${copia}`);
      }
      const schemas = join(Root, 'src/js/components/iswu/layout/schemas');
      expect('no queda la copia de los schemas de la caja', !existsSync(join(schemas, 'demo.schemas.ts')), 'sigue el schemas del alias');
      expect('no queda la copia de los schemas del boot', !existsSync(join(schemas, 'doc-demo-boot.schemas.ts')), 'sigue el schemas del boot');
    },
  },
  {
    nombre: 'W-DEMO-15 la pareja de galeria del plugin no se fusiona con la del nucleo',
    categoria: 'what',
    correr({ expect }) {
      for (const tag of ['iswc-preview-component', 'iswc-preview-controls']) {
        expect(`${tag} sigue siendo un componente publico`, APP_TAGS.includes(tag), `${tag} no esta en APP_TAGS`);
        expect(`${tag} tiene ruta publicada`, !!ROUTES[tag], 'sin ruta publicada');
      }
    },
  },
]);
