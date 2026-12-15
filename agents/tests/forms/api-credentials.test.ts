// @contexto INDICE.md · agents/skills/README.md
// api-credentials.test.ts — la credencial de una integración (`<iswc-api-credentials>`): su registro en la LIB, sus
// cuatro archivos y las reglas de la credencial (la cola que se ve sin mirar y si se puede guardar).
//
//   W-AC-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-AC-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-AC-03  la cola enmascarada y la regla de guardado.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import { colaMascarada, puedeGuardar } from '../../../src/js/components/iswu/forms/utils/credentials.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'forms');

/** El catalogo de la demo (la lista de fichas que la galeria pinta). */
const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(RAIZ, 'view', 'demo', 'manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-AC-01 la credencial es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-api-credentials'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-api-credentials'] === 'js/components/iswu/forms/api-credentials', `ruta="${RUTAS['iswc-api-credentials'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-api-credentials');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('forms/api-credentials.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-AC-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['api-credentials.ts', 'api-credentials.scss', 'api-credentials.md', 'api-credentials.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'api-credentials.json'), 'utf8')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-api-credentials', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara el evento del guardado', ficha.events?.some((e) => e.name === 'iswc-credential-save') ?? false, 'falta iswc-credential-save');
      expect('la ficha declara el evento de la copia', ficha.events?.some((e) => e.name === 'iswc-credential-copy') ?? false, 'falta iswc-credential-copy');
    },
  },
  {
    nombre: 'W-AC-03 la cola enmascarada y la regla de guardado',
    categoria: 'what',
    correr({ expect }) {
      expect('enmascarada solo se ve la cola', colaMascarada('sk_live_1234abcd', false) === '••••abcd', `cola="${colaMascarada('sk_live_1234abcd', false)}"`);
      expect('en claro no se ve cola', colaMascarada('sk_live_1234abcd', true) === '', `cola="${colaMascarada('sk_live_1234abcd', true)}"`);
      expect('una credencial corta no muestra cola', colaMascarada('abc', false) === '', `cola="${colaMascarada('abc', false)}"`);
      expect('se guarda con credencial e integracion', puedeGuardar('sk_live_1234', 'stripe'), 'no se puede guardar');
      expect('sin credencial no se guarda', !puedeGuardar('', 'stripe'), 'se puede guardar sin credencial');
      expect('sin integracion no se guarda', !puedeGuardar('sk_live_1234', ''), 'se puede guardar sin integracion');
    },
  },
]);
