// @contexto INDICE.md · agents/skills/README.md
/**
 * btn-ref.test.ts — el modo `picker` de `<iswc-btn-ref>` (grupo 2 del plan de crafting: Ola 1, kit ui).
 *
 *   W-BTN-01  el componente esta registrado y tiene sus cuatro archivos
 *   W-BTN-02  el picker avisa con `iswc-btn-ref-pick` (y el alta rapida con `iswc-btn-ref-create`)
 *   W-BTN-03  el componente NO depende del CRUD (ni del catalogo, ni de un controller)
 *   W-BTN-04  los datos van por DER de navegador (CDN con pin SHA de 40 hex)
 *   W-BTN-05  el componente tiene su pagina de testing (con los estados sembrados por DER)
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import { readPage } from '../read-page.ts';

const RAIZ = Deno.cwd();
const BASE = join(RAIZ, 'src', 'js', 'components', 'iswu', 'forms');
const leer = (rel: string): string => {
  try {
    return readFileSync(join(RAIZ, rel), 'utf8');
  } catch {
    return '';
  }
};

const denoJson = (): { imports?: Record<string, string> } => JSON.parse(leer('deno.json') || '{}');

export default definirPruebas([
  {
    nombre: 'W-BTN-01 el componente esta registrado y tiene sus cuatro archivos',
    categoria: 'what',
    correr({ expect }) {
      expect('iswc-btn-ref en APP_TAGS', APP_TAGS.includes('iswc-btn-ref'), 'no esta en APP_TAGS');
      expect('iswc-btn-ref con ruta', RUTAS['iswc-btn-ref'] === 'js/components/iswu/forms/btn-ref', `ruta: ${String(RUTAS['iswc-btn-ref'])}`);
      for (const ext of ['.ts', '.scss', '.md', '.json']) {
        expect(`btn-ref${ext}`, existsSync(`${BASE}/btn-ref${ext}`), 'falta el fichero');
      }
      const manifiesto = leer('view/demo/manifest.json');
      expect('en el catalogo de la demo', manifiesto.includes('"iswc-btn-ref"'), 'falta su linea en view/demo/manifest.json');
    },
  },
  {
    nombre: 'W-BTN-02 el picker avisa con iswc-btn-ref-pick (y el alta rapida con iswc-btn-ref-create)',
    categoria: 'what',
    correr({ expect }) {
      const tipos = leer('src/js/components/iswu/forms/schemas.ts');
      expect('el tipo declara iswc-btn-ref-pick', tipos.includes("'iswc-btn-ref-pick'"), 'no esta en el tipo de eventos');
      expect('el tipo declara iswc-btn-ref-create', tipos.includes("'iswc-btn-ref-create'"), 'no esta en el tipo de eventos');
      const fuente = leer('src/js/components/iswu/forms/btn-ref.ts');
      expect('el componente emite iswc-btn-ref-pick', fuente.includes("emit(this, 'iswc-btn-ref-pick'"), 'no lo emite');
      expect('el componente emite iswc-btn-ref-create', fuente.includes("emit(this, 'iswc-btn-ref-create'"), 'no lo emite');
      const ficha = leer('src/js/components/iswu/forms/btn-ref.md');
      expect('la ficha documenta iswc-btn-ref-pick', ficha.includes('iswc-btn-ref-pick'), 'no lo documenta');
      const preview = leer('src/js/components/iswu/forms/btn-ref.json');
      expect('la ficha de la demo declara el evento', preview.includes('iswc-btn-ref-pick'), 'no lo declara');
    },
  },
  {
    nombre: 'W-BTN-03 el componente NO depende del CRUD',
    categoria: 'what',
    correr({ expect }) {
      const fuente = leer('src/js/components/iswu/forms/btn-ref.ts');
      expect('no usa el catalogo (CRUD)', !fuente.includes('iswc-catalogo-gen'), 'todavia usa el catalogo');
      expect('no usa un controller de CRUD', !fuente.includes('controller'), 'todavia depende de un controller');
      expect('la ficha lo dice', leer('src/js/components/iswu/forms/btn-ref.md').includes('NO depende del CRUD'), 'la ficha no lo dice');
    },
  },
  {
    nombre: 'W-BTN-04 los datos van por DER de navegador (CDN con pin SHA de 40 hex)',
    categoria: 'what',
    correr({ expect }) {
      const fuente = leer('src/js/components/iswu/forms/btn-ref.ts');
      expect('el componente importa el motor de DER', fuente.includes("import('@der/navegador')"), 'no importa @der/navegador');
      const alias = denoJson().imports?.['@der/navegador'] ?? '';
      expect('deno.json declara el alias @der/navegador', !!alias, 'falta el alias');
      expect('el alias va por CDN con SHA de 40 hex', /cdn\.jsdelivr\.net\/gh\/Jeff-Aporta\/DER@[0-9a-f]{40}\//.test(alias), `alias: ${alias}`);
      const pagina = readPage(join(RAIZ, 'view/btn-ref/index.html'));
      expect('la pagina siembra con el motor de DER', pagina.includes("import('@der/navegador')"), 'no siembra con DER');
    },
  },
  {
    nombre: 'W-BTN-05 el componente tiene su pagina de testing (con los estados sembrados por DER)',
    categoria: 'what',
    correr({ expect }) {
      expect('la pagina existe', existsSync(join(RAIZ, 'view', 'btn-ref', 'index.html')), 'falta view/btn-ref/index.html');
      const pagina = readPage(join(RAIZ, 'view/btn-ref/index.html'));
      expect('la pagina trae el componente', pagina.includes('<iswc-btn-ref'), 'no lo usa');
      expect('la pagina siembra datos', pagina.includes('motor.insertar'), 'no siembra datos');
      expect('la pagina esta enlazada en el indice de prueba', readPage(join(RAIZ, 'view/index.html')).includes('btn-ref/'), 'view/index.html no la enlaza');
      expect('el README la lista', leer('README.md').includes('view/btn-ref/'), 'README.md no la enlaza');
    },
  },
]);
