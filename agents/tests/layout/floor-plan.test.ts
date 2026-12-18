// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// floor-plan.test.ts — guardián del plano del salón (`iswc-floor-plan`): los cuatro archivos, el registro en el
// catálogo de la LIB, el arrastre con su equivalente de teclado, el filtro por sector y los datos por DER.
//
//   W-FP-F1  la pieza está registrada (APP_TAGS y RUTAS) y tiene los cuatro archivos.
//   W-FP-F2  el plano arrastra las mesas y el teclado las mueve (el arrastre tiene equivalente sin puntero).
//   W-FP-F3  el filtro por sector deja ver un sector o todos, y avisa.
//   W-FP-F4  los datos van por el motor de DER del navegador (por CDN con el alias del import map).
//   W-FP-F5  la ficha (.md) y la ficha de la galería (.json) documentan el API.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES } from '../../../src/js/kit-tags.ts';
import { ficheroDe } from '../rutas.ts';

const Root = Deno.cwd();
const leer = (rel: string): Promise<string | null> => Deno.readTextFile(join(Root, rel)).catch(() => null);

export default definirPruebas([
  {
    nombre: 'W-FP-F1 la pieza está registrada y tiene los cuatro archivos',
    categoria: 'what',
    async correr({ expect }) {
      expect('el tag está en APP_TAGS', APP_TAGS.includes('iswc-floor-plan'), 'no está en APP_TAGS');
      expect('el tag tiene ruta publicada', ROUTES['iswc-floor-plan'] === 'js/components/iswu/layout/floor-plan', `ruta=${ROUTES['iswc-floor-plan']}`);
      for (const ext of ['ts', 'scss', 'md', 'json']) {
        expect(`floor-plan.${ext}`, existsSync(ficheroDe('iswc-floor-plan', ext)), 'no existe');
      }
      const catalogo = await leer('view/demo/manifest.json');
      expect('el catálogo de la galería lo lista', (catalogo ?? '').includes('iswc-floor-plan'), 'falta en view/demo/manifest.json');
    },
  },
  {
    nombre: 'W-FP-F2 el plano arrastra las mesas y el teclado las mueve',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer('src/js/components/iswu/layout/plans/floor-plan.ts')) ?? '';
      expect('el módulo existe', ts !== '', 'no se lee floor-plan.ts');
      expect('arrastra con el puntero', ts.includes('pointerdown') && ts.includes('pointermove'), 'no hay arrastre con el puntero');
      expect('el arrastre mueve la mesa', ts.includes('this.#origen.x + dx'), 'el arrastre no mueve la mesa');
      expect('el teclado mueve la mesa', ts.includes('DIRECCIONES'), 'no hay movimiento con el teclado');
      expect('el teclado evita el comportamiento por defecto', ts.includes('e.preventDefault()'), 'el teclado no evita el comportamiento por defecto');
      expect('la mesa es un botón (focuseable)', ts.includes('type="button"'), 'la mesa no es un botón');
      expect('la mesa tiene etiqueta para el lector de pantalla', ts.includes('aria-label='), 'la mesa no tiene aria-label');
      expect('el filtro es un grupo con botones pulsables', ts.includes('aria-pressed=') && ts.includes('role="group"'), 'el filtro no es un grupo con aria-pressed');
    },
  },
  {
    nombre: 'W-FP-F3 el filtro por sector deja ver un sector o todos, y avisa',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer('src/js/components/iswu/layout/plans/floor-plan.ts')) ?? '';
      expect('el filtro filtra por sector', ts.includes('m.sector === this.filterSector'), 'el filtro no filtra por sector');
      expect('el filtro avisa', ts.includes("'iswc-floor-plan-filter'"), 'no avisa del filtro');
      expect('el resumen lo dice (aria-live)', ts.includes('aria-live="polite"'), 'el resumen no lo dice');
    },
  },
  {
    nombre: 'W-FP-F4 los datos van por el motor de DER del navegador (por CDN con el alias del import map)',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer('src/js/components/iswu/layout/plans/floor-plan.ts')) ?? '';
      expect('el motor se pide por el alias del import map', ts.includes("'@der/navegador'"), 'no pide el motor por el alias');
      expect('la entidad son las mesas', ts.includes("plural: 'mesas'"), 'no declara la entidad de las mesas');
      expect('guarda la posición y el estado', ts.includes('actualizar(ENTITY_TABLES.plural'), 'no guarda la posición');
      expect('no hay mocks sueltos', !ts.includes('localStorage.setItem') && !ts.includes('Math.random()'), 'hay datos sueltos que no son del motor');
    },
  },
  {
    nombre: 'W-FP-F5 la ficha y la galería documentan el API',
    categoria: 'what',
    async correr({ expect }) {
      const md = (await leer('src/js/components/iswu/layout/plans/floor-plan.md')) ?? '';
      const json = (await leer('src/js/components/iswu/layout/plans/floor-plan.json')) ?? '';
      expect('la ficha existe', md !== '', 'no se lee floor-plan.md');
      for (const token of ['base', 'filtro-sector', 'paso', 'arrastrable', 'iswc-floor-plan-move', 'iswc-floor-plan-state', 'iswc-floor-plan-filter']) {
        expect(`la ficha documenta ${token}`, md.includes(token), 'no lo documenta');
      }
      expect('la galería lo documenta', json.includes('iswc-floor-plan-move') && json.includes('filtro-sector'), 'no lo documenta');
    },
  },
]);
