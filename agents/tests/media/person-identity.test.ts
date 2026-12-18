// @contexto INDICE.md · agents/skills/README.md
// person-identity.test.ts — la identidad de una persona es UNA pieza (grupo 28 del plan del ecosistema).
// `iswc-avatar` es la pieza canónica (la imagen, las iniciales y el nombre: ahí vive LA regla de las iniciales)
// e `iswc-person` se construye ENCIMA de ella (le da el `name` y le añade el texto). No hay dos reglas.
//
//   W-IDENT-01  la identidad tiene una sola pieza publica (iswc-avatar) y la persona se apoya en ella
//   W-IDENT-02  la regla de las iniciales vive UNA vez: en la pieza canonica
//   W-IDENT-03  la persona se construye encima del avatar (le pasa el nombre)
//   W-IDENT-04  los dos conservan sus cuatro ficheros y su demo
//   W-IDENT-05  no hay una segunda pieza de avatar en el plugin
//   W-IDENT-06  la persona toma sus datos en ingles (name, username, detail) y lee los viejos como alias
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES } from '../../../src/js/kit-tags.ts';
import { SOURCES } from '../../../src/utils/sources.ts';

const Root = Deno.cwd();

/** La pieza canonica de la identidad. */
const Canonical = 'iswc-avatar';

/** La persona: el avatar con el texto encima. */
const Person = 'iswc-person';

const MEDIOS = 'src/js/components/iswm/media/identity';

const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(readFileSync(join(Root, 'view/demo/manifest.json'), 'utf8')) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-IDENT-01 la identidad tiene una sola pieza publica (iswc-avatar) y la persona se apoya en ella',
    categoria: 'what',
    correr({ expect }) {
      expect(`${Canonical} es un componente publico`, APP_TAGS.includes(Canonical), 'no esta en APP_TAGS');
      expect(`${Canonical} tiene ruta publicada`, !!ROUTES[Canonical], 'sin ruta publicada');
      expect(`${Person} es un componente publico`, APP_TAGS.includes(Person), 'no esta en APP_TAGS');
      expect(`${Person} tiene ruta publicada`, !!ROUTES[Person], 'sin ruta publicada');
      expect(`${Person} se apoya en ${Canonical}`, ROUTES[Person] !== ROUTES[Canonical], 'la persona comparte el modulo del avatar');
    },
  },
  {
    nombre: 'W-IDENT-02 la regla de las iniciales vive UNA vez: en la pieza canonica',
    categoria: 'what',
    correr({ expect }) {
      const avatar = readFileSync(join(Root, `${MEDIOS}/avatar.ts`), 'utf8');
      expect('el avatar observa el atributo name', avatar.includes("'name'"), 'el avatar no observa el atributo name');
      expect('el avatar tiene la regla de las iniciales', avatar.includes('initialsFromName'), 'la regla no esta en la pieza canonica');
      const persona = readFileSync(join(Root, `${MEDIOS}/person.ts`), 'utf8');
      expect('la persona no reimplementa la regla', !persona.includes('initialsFromName'), 'la persona vuelve a implementar la regla');
      expect('la persona no calcula las iniciales', !persona.includes('setAttribute(\'initials\''), 'la persona sigue calculando las iniciales');
    },
  },
  {
    nombre: 'W-IDENT-03 la persona se construye encima del avatar (le pasa el nombre)',
    categoria: 'what',
    correr({ expect }) {
      const persona = readFileSync(join(Root, `${MEDIOS}/person.ts`), 'utf8');
      expect('la persona usa el modulo del avatar', persona.includes("'./avatar.js'"), 'la persona no importa el avatar');
      expect('la persona le da el nombre', persona.includes("setAttribute('name'"), 'la persona no le pasa el name al avatar');
      const avatar = readFileSync(join(Root, `${MEDIOS}/avatar.ts`), 'utf8');
      expect('el avatar expone el atributo name', avatar.includes("get name()"), 'el avatar no expone name');
    },
  },
  {
    nombre: 'W-IDENT-04 los dos conservan sus cuatro ficheros y su demo',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['avatar', 'person']) {
        for (const ext of ['ts', 'scss', 'md', 'json']) {
          const fichero = join(Root, `${MEDIOS}/${nombre}.${ext}`);
          expect(`${nombre}.${ext} existe`, existsSync(fichero), `falta el fichero: ${fichero}`);
        }
      }
      const inGallery = new Set(catalogo().map((e) => e.tag));
      for (const tag of [Canonical, Person]) {
        expect(`${tag} esta en la galeria`, inGallery.has(tag), 'falta en view/demo/manifest.json');
      }
    },
  },
  {
    nombre: 'W-IDENT-05 no hay una segunda pieza de avatar en el plugin',
    categoria: 'what',
    correr({ expect }) {
      const duenos: string[] = [];
      for (const [tag, ruta] of Object.entries(ROUTES)) {
        if (!ruta.includes('/iswm/media/')) continue;
        const modulo = readFileSync(join(Root, 'src', `${SOURCES[tag] ?? ruta}.ts`), 'utf8');
        if (modulo.includes(`'${Canonical}'`)) duenos.push(tag);
      }
      expect(`solo ${Canonical} registra el tag`, duenos.length === 1 && duenos[0] === Canonical, `la registrada mas de una vez: ${duenos.join(', ')}`);
    },
  },
  {
    nombre: 'W-IDENT-06 la persona toma sus datos en ingles y lee los viejos como alias',
    categoria: 'what',
    correr({ expect }) {
      const persona = readFileSync(join(Root, `${MEDIOS}/person.ts`), 'utf8');
      expect('la persona declara el atributo name', persona.includes("'name'"), 'no declara el atributo name');
      expect('la persona declara el atributo username', persona.includes("'username'"), 'no declara el atributo username');
      expect('la persona declara el atributo detail', persona.includes("'detail'"), 'no declara el atributo detail');
      expect('la persona lee el alias nombre', persona.includes("nombre: 'name'"), 'no traduce el alias nombre');
      expect('la persona lee el alias usuario', persona.includes("usuario: 'username'"), 'no traduce el alias usuario');
      expect('la persona lee el alias detalle', persona.includes("detalle: 'detail'"), 'no traduce el alias detalle');
      const ficha = JSON.parse(readFileSync(join(Root, `${MEDIOS}/person.json`), 'utf8')) as {
        sections?: Array<{ blocks?: Array<{ html?: string[]; controls?: Array<{ prop?: string }> }> }>;
      };
      const bloques = (ficha.sections ?? []).flatMap((s) => s.blocks ?? []);
      const html = bloques.flatMap((b) => b.html ?? []).join(' ');
      expect('la demo usa el atributo name', html.includes('name='), `html: ${html}`);
      expect('la demo ya no usa el atributo nombre', !html.includes('nombre='), `html: ${html}`);
      const controles = bloques.flatMap((b) => b.controls ?? []).map((c) => c.prop ?? '');
      expect('el playground controla name', controles.includes('attr:name'), `controles: ${controles.join(', ')}`);
      expect('el playground controla username', controles.includes('attr:username'), `controles: ${controles.join(', ')}`);
      expect('el playground controla detail', controles.includes('attr:detail'), `controles: ${controles.join(', ')}`);
    },
  },
]);
