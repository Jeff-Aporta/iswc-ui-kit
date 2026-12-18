// @contexto INDICE.md · agents/skills/README.md
// session-family.test.ts — la sesion en la barra es UNA pieza con DOS modos (grupo 20 del plan del
// ecosistema). `iswc-session-menu` es la entrada publica: el modo `login` (el acceso) y el modo
// `session` (el menu de la sesion activa). El tag viejo del acceso (`iswc-login-dropdown`) es su
// alias (el puente minimo, con fecha): el mismo tag con el modo `login` ya fijado, sin modulo propio.
//
//   W-SES-01  la sesion en la barra es una entrada publica (iswc-session-menu)
//   W-SES-02  el acceso es el MODO login de la misma pieza (una sola implementacion)
//   W-SES-03  el alias conserva su ficha y su demo en el catalogo de la demo
//   W-SES-04  ningun alias tiene modulo propio (no hay copia del .ts ni del .scss)
//   W-SES-05  la cortina de acceso y el selector de tenant siguen siendo componentes publicos
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES, TAGS_ALIAS } from '../../../src/js/kit-tags.ts';

const Root = Deno.cwd();

/** La entrada publica de la sesion en la barra. */
const PUBLICA = 'iswc-session-menu';

/** Los tags que ya no son componentes: el puente de los nombres viejos. */
const ALIAS = ['iswc-login-dropdown'];

const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(readFileSync(join(Root, 'view/demo/manifest.json'), 'utf8')) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-SES-01 la sesion en la barra es una entrada publica (iswc-session-menu)',
    categoria: 'what',
    correr({ expect }) {
      expect(`${PUBLICA} es un componente publico`, APP_TAGS.includes(PUBLICA), 'no esta en APP_TAGS');
      expect(`${PUBLICA} tiene ruta publicada`, !!ROUTES[PUBLICA], 'sin ruta publicada');
      const familia = APP_TAGS.filter((t) => t === 'iswc-session-menu' || t === 'iswc-login-dropdown');
      for (const tag of familia) {
        expect(`${tag} es una entrada publica`, tag === PUBLICA, `la familia de la barra tiene mas de una entrada publica: ${tag}`);
      }
    },
  },
  {
    nombre: 'W-SES-02 el acceso es el MODO login de la misma pieza (una sola implementacion)',
    categoria: 'what',
    correr({ expect }) {
      expect('iswc-login-dropdown apunta al modulo de la sesion', ROUTES['iswc-login-dropdown'] === ROUTES[PUBLICA], `ruta distinta: ${ROUTES['iswc-login-dropdown']}`);
      const ts = readFileSync(join(Root, 'src/js/components/iswu/layout/chrome/session-menu.ts'), 'utf8');
      expect('la pieza declara el atributo mode', ts.includes("'mode'"), 'la pieza no tiene el atributo mode');
      expect('la pieza declara los dos modos', ts.includes("'login'") && ts.includes("'session'"), 'faltan los modos login|session');
      expect('el modulo canonico registra el alias', ts.includes("'iswc-login-dropdown'"), 'el modulo canonico no registra el alias');
      expect('el alias fija el modo login', ts.includes("this.setAttribute('mode', 'login')"), 'el alias no fija el modo login');
      const md = readFileSync(join(Root, 'src/js/components/iswu/layout/chrome/session-menu.md'), 'utf8');
      expect('los modos estan documentados', md.includes('mode="login"') && md.includes('mode="session"'), 'la ficha no documenta los modos');
    },
  },
  {
    nombre: 'W-SES-03 el alias conserva su ficha y su demo en el catalogo',
    categoria: 'what',
    correr({ expect }) {
      const inCatalog = new Set(catalogo().map((e) => e.tag));
      for (const tag of ALIAS) {
        expect(`${tag} es un alias (no un componente publico)`, TAGS_ALIAS.includes(tag), 'no esta en TAGS_ALIAS');
        expect(`${tag} no es un componente publico`, !APP_TAGS.includes(tag), 'esta todavia en APP_TAGS');
        expect(`${tag} en el catalogo de la demo`, inCatalog.has(tag), 'falta su ficha y su demo');
        const ficha = join(Root, `src/js/components/iswu/layout/${tag.replace('iswc-', '')}.json`);
        expect(`${tag} conserva su ficha`, existsSync(ficha), `falta la ficha: ${ficha}`);
        const md = join(Root, `src/js/components/iswu/layout/${tag.replace('iswc-', '')}.md`);
        expect(`${tag} conserva su documento`, existsSync(md), `falta el documento: ${md}`);
        expect(`${tag} esta marcado como alias`, readFileSync(md, 'utf8').includes('status: alias'), 'el documento no dice status: alias');
      }
    },
  },
  {
    nombre: 'W-SES-04 ningun alias tiene modulo propio (no hay copia del .ts ni del .scss)',
    categoria: 'what',
    correr({ expect }) {
      const carpeta = join(Root, 'src/js/components/iswu/layout');
      for (const ext of ['ts', 'scss']) {
        const copia = join(carpeta, `login-dropdown.${ext}`);
        expect(`no queda el modulo login-dropdown.${ext}`, !existsSync(copia), `sigue el modulo duplicado: ${copia}`);
      }
      const schemas = join(carpeta, 'schemas', 'login-dropdown.schemas.ts');
      expect('no queda el modulo de esquemas del alias', !existsSync(schemas), `sigue el modulo duplicado: ${schemas}`);
      const ts = readFileSync(join(Root, 'src/js/components/iswu/layout/chrome/session-menu.ts'), 'utf8');
      expect('nadie importa el modulo borrado', !ts.includes("login-dropdown.js"), 'el canonico importa el modulo del alias');
    },
  },
  {
    nombre: 'W-SES-05 la cortina de acceso y el selector de tenant siguen siendo componentes publicos',
    categoria: 'what',
    correr({ expect }) {
      for (const tag of ['iswc-login', 'iswc-login-gate', 'iswc-tenant-selector']) {
        expect(`${tag} sigue siendo un componente publico`, APP_TAGS.includes(tag), `${tag} no esta en APP_TAGS`);
      }
    },
  },
]);
