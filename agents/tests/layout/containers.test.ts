// @contexto INDICE.md · agents/skills/README.md
// containers.test.ts — los contenedores son DOS piezas (grupo 19 del plan del ecosistema).
// El flexible (`iswc-flex-layout`, con su modo bloque `display="block"`) y la rejilla
// (`iswc-grid-layout`) son las entradas publicas. El layout en bloque NO es otro contenedor: es el
// modo bloque del flexible, asi que el tag viejo (`iswc-block-layout`) es su alias (el puente minimo,
// con fecha) y no tiene modulo propio.
//
//   W-CTRL-01  los contenedores son dos entradas publicas (flex y rejilla)
//   W-CTRL-02  el layout en bloque es el MODO del flexible (una sola implementacion)
//   W-CTRL-03  el alias conserva su ficha y su demo en el catalogo de la demo
//   W-CTRL-04  ningun alias tiene modulo propio (no hay copia del .ts ni del .scss)
//   W-CTRL-05  el motor de breakpoints vive una vez (lo comparten los dos contenedores)
//   W-CTRL-06  la tarjeta y las piezas de contenido no entran en este grupo
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES, TAGS_ALIAS } from '../../../src/js/kit-tags.ts';

const Root = Deno.cwd();

/** Las entradas publicas de los contenedores. */
const PUBLICAS = ['iswc-flex-layout', 'iswc-grid-layout'];

/** Los tags que ya no son componentes: el puente de los nombres viejos. */
const ALIAS = ['iswc-block-layout'];

const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(Root, 'view/demo/manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-CTRL-01 los contenedores son dos entradas publicas (flex y rejilla)',
    categoria: 'what',
    correr({ expect }) {
      for (const tag of PUBLICAS) {
        expect(`${tag} es un componente publico`, APP_TAGS.includes(tag), 'no esta en APP_TAGS');
        expect(`${tag} tiene ruta publicada`, !!ROUTES[tag], 'sin ruta publicada');
      }
      const familia = APP_TAGS.filter((t) => /layout$/.test(t) && /^(iswc-flex-layout|iswc-grid-layout|iswc-block-layout|iswc-float-card)$/.test(t));
      for (const tag of familia) {
        expect(`${tag} es una entrada publica`, PUBLICAS.includes(tag), 'la familia de contenedores tiene mas de una entrada publica');
      }
    },
  },
  {
    nombre: 'W-CTRL-02 el layout en bloque es el MODO del flexible (una sola implementacion)',
    categoria: 'what',
    correr({ expect }) {
      expect('iswc-block-layout apunta al modulo del flexible', ROUTES['iswc-block-layout'] === ROUTES['iswc-flex-layout'], `ruta distinta: ${ROUTES['iswc-block-layout']}`);
      const ts = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/layout/plans/flex-layout.ts'));
      expect('el flexible declara el atributo display', ts.includes("'display'"), 'el flexible no tiene el atributo display');
      expect('el flexible declara el modo block', ts.includes("'block'"), 'el flexible no declara el modo block');
      expect('el modulo canonico registra el alias', ts.includes("'iswc-block-layout'"), 'el modulo del flexible no registra el alias');
      const md = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/layout/plans/flex-layout.md'));
      expect('el modo esta documentado', md.includes('display="block"'), 'la ficha no documenta el modo bloque');
    },
  },
  {
    nombre: 'W-CTRL-03 el alias conserva su ficha y su demo en el catalogo',
    categoria: 'what',
    correr({ expect }) {
      const inCatalog = new Set(catalogo().map((e) => e.tag));
      for (const tag of ALIAS) {
        expect(`${tag} es un alias (no un componente publico)`, TAGS_ALIAS.includes(tag), 'no esta en TAGS_ALIAS');
        expect(`${tag} no es un componente publico`, !APP_TAGS.includes(tag), 'esta todavia en APP_TAGS');
        expect(`${tag} en el catalogo de la demo`, inCatalog.has(tag), 'falta su ficha y su demo');
        const ficha = join(Root, `src/js/components/iswu/layout/${tag.replace('iswc-', '')}.json`);
        expect(`${tag} conserva su ficha`, existsSync(ficha), `falta la ficha: ${ficha}`);
      }
    },
  },
  {
    nombre: 'W-CTRL-04 ningun alias tiene modulo propio (no hay copia del .ts ni del .scss)',
    categoria: 'what',
    correr({ expect }) {
      const carpeta = join(Root, 'src/js/components/iswu/layout');
      for (const ext of ['ts', 'scss']) {
        const copia = join(carpeta, `block-layout.${ext}`);
        expect(`no queda el modulo block-layout.${ext}`, !existsSync(copia), `sigue el modulo duplicado: ${copia}`);
      }
      const copiaFloat = join(carpeta, 'float-card.ts');
      expect('no queda el modulo float-card.ts', !existsSync(copiaFloat), 'sigue el modulo duplicado de la tarjeta flotante');
    },
  },
  {
    nombre: 'W-CTRL-05 el motor de breakpoints vive una vez (lo comparten los dos contenedores)',
    categoria: 'what',
    correr({ expect }) {
      const motor = join(Root, 'src/js/components/iswu/layout/utils/breakpoint-host.ts');
      expect('el motor compartido existe', existsSync(motor), 'falta el motor de breakpoints');
      const flex = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/layout/plans/flex-layout.ts'));
      const grid = Deno.readTextFileSync(join(Root, 'src/js/components/iswu/layout/plans/grid-layout.ts'));
      expect('el flexible usa el motor compartido', flex.includes('breakpoint-host.js'), 'el flexible no hereda el motor compartido');
      expect('la rejilla usa el motor compartido', grid.includes('breakpoint-host.js'), 'la rejilla no hereda el motor compartido');
    },
  },
  {
    nombre: 'W-CTRL-06 la tarjeta y las piezas de contenido no entran en este grupo',
    categoria: 'what',
    correr({ expect }) {
      for (const tag of ['iswc-card', 'iswc-callout', 'iswc-details']) {
        expect(`${tag} sigue siendo un componente publico`, APP_TAGS.includes(tag), `${tag} no esta en APP_TAGS`);
      }
    },
  },
]);
