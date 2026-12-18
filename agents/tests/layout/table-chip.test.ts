// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// table-chip.test.ts — guardián de la pastilla de mesa (`iswc-table-chip`): los cuatro archivos, el registro en el
// catálogo de la LIB, la «R» de la reservada, la accesibilidad y los datos por DER.
//
//   W-TC-F1  la pieza está registrada (APP_TAGS y RUTAS) y tiene los cuatro archivos.
//   W-TC-F2  la pastilla dice el número, la capacidad, el sector y el estado (con la «R» de la reservada).
//   W-TC-F3  la pastilla es un botón accesible y avisa de la mesa elegida.
//   W-TC-F4  los datos van por el motor de DER del navegador (por CDN con el alias del import map).
//   W-TC-F5  la ficha (.md) y la ficha de la galería (.json) documentan el API.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES } from '../../../src/js/kit-tags.ts';
import { ficheroDe } from '../rutas.ts';

const Root = Deno.cwd();
const leer = (rel: string): Promise<string | null> => Deno.readTextFile(join(Root, rel)).catch(() => null);

export default definirPruebas([
  {
    nombre: 'W-TC-F1 la pieza está registrada y tiene los cuatro archivos',
    categoria: 'what',
    async correr({ expect }) {
      expect('el tag está en APP_TAGS', APP_TAGS.includes('iswc-table-chip'), 'no está en APP_TAGS');
      expect('el tag tiene ruta publicada', ROUTES['iswc-table-chip'] === 'js/components/iswu/layout/table-chip', `ruta=${ROUTES['iswc-table-chip']}`);
      for (const ext of ['ts', 'scss', 'md', 'json']) {
        expect(`table-chip.${ext}`, existsSync(ficheroDe('iswc-table-chip', ext)), 'no existe');
      }
      const catalogo = await leer('view/demo/manifest.json');
      expect('el catálogo de la galería lo lista', (catalogo ?? '').includes('iswc-table-chip'), 'falta en view/demo/manifest.json');
    },
  },
  {
    nombre: 'W-TC-F2 la pastilla dice el número, la capacidad, el sector y el estado',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer('src/js/components/iswu/layout/chrome/table-chip.ts')) ?? '';
      expect('el módulo existe', ts !== '', 'no se lee table-chip.ts');
      expect('el número tiene su parte', ts.includes('part="numero"'), 'no hay parte del número');
      expect('la capacidad tiene su parte', ts.includes('part="capacidad"'), 'no hay parte de la capacidad');
      expect('el sector tiene su parte', ts.includes('part="sector"'), 'no hay parte del sector');
      expect('el estado tiene su parte', ts.includes('part="estado"'), 'no hay parte del estado');
      expect('la «R» de la reservada tiene su parte', ts.includes('part="reserva"'), 'no hay parte de la «R»');
      expect('la «R» solo sale con la mesa reservada', ts.includes('?hidden=${!reservada}'), 'la «R» no depende del estado');
      expect('el estado va en el atributo de datos', ts.includes('data-estado='), 'el estado no va en los datos');
      expect('los estados son los del salón', ts.includes("'libre', 'ocupada', 'reservada'"), 'los estados no son los del salón');
    },
  },
  {
    nombre: 'W-TC-F3 la pastilla es un botón accesible y avisa de la mesa elegida',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer('src/js/components/iswu/layout/chrome/table-chip.ts')) ?? '';
      expect('la pastilla es un botón (focuseable)', ts.includes('type="button"'), 'la pastilla no es un botón');
      expect('tiene etiqueta para el lector de pantalla', ts.includes('aria-label='), 'no tiene aria-label');
      expect('avisa de la mesa elegida', ts.includes("'iswc-table-chip-select'"), 'no avisa de la mesa elegida');
      expect('los textos salen por t()', ts.includes("this.t('estadoReservada')"), 'los textos no salen por t()');
      expect('los estados propios se ponen con estado()', ts.includes("this.estado('reservada'"), 'no pone los estados propios');
    },
  },
  {
    nombre: 'W-TC-F4 los datos van por el motor de DER del navegador (por CDN con el alias del import map)',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer('src/js/components/iswu/layout/chrome/table-chip.ts')) ?? '';
      expect('el motor se pide por el alias del import map', ts.includes("'@der/navegador'"), 'no pide el motor por el alias');
      expect('la entidad son las mesas', ts.includes("plural: 'mesas'"), 'no declara la entidad de las mesas');
      expect('lee la mesa por su id', ts.includes('motor.listar(ENTITY_TABLES.plural'), 'no lee las mesas');
      expect('no hay mocks sueltos', !ts.includes('localStorage.setItem') && !ts.includes('Math.random()'), 'hay datos sueltos que no son del motor');
    },
  },
  {
    nombre: 'W-TC-F5 la ficha y la galería documentan el API',
    categoria: 'what',
    async correr({ expect }) {
      const md = (await leer('src/js/components/iswu/layout/chrome/table-chip.md')) ?? '';
      const json = (await leer('src/js/components/iswu/layout/chrome/table-chip.json')) ?? '';
      expect('la ficha existe', md !== '', 'no se lee table-chip.md');
      for (const token of ['numero', 'capacidad', 'comensales', 'sector', 'estado', 'base', 'mesa', 'iswc-table-chip-select']) {
        expect(`la ficha documenta ${token}`, md.includes(token), 'no lo documenta');
      }
      expect('la galería lo documenta', json.includes('iswc-table-chip-select') && json.includes('capacidad'), 'no lo documenta');
    },
  },
]);
