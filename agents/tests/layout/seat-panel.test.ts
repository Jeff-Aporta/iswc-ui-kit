// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// seat-panel.test.ts — guardián del panel de mesa (`iswc-seat-panel`): los cuatro archivos, el registro en el
// catálogo de la LIB, la apertura y el cierre de la mesa, el garzón, los comensales con su cuenta y los datos por DER.
//
//   W-SP-F1  la pieza está registrada (APP_TAGS y RUTAS) y tiene los cuatro archivos.
//   W-SP-F2  el panel abre y cierra la mesa (y avisa).
//   W-SP-F3  el panel asigna el garzón (con el botón marcado).
//   W-SP-F4  el panel lista los comensales con su cuenta y el total de la mesa.
//   W-SP-F5  los datos van por el motor de DER del navegador (por CDN con el alias del import map).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';

const RAIZ = Deno.cwd();
const leer = (rel: string): Promise<string | null> => Deno.readTextFile(join(RAIZ, rel)).catch(() => null);

export default definirPruebas([
  {
    nombre: 'W-SP-F1 la pieza está registrada y tiene los cuatro archivos',
    categoria: 'what',
    async correr({ expect }) {
      expect('el tag está en APP_TAGS', APP_TAGS.includes('iswc-seat-panel'), 'no está en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-seat-panel'] === 'js/components/iswu/layout/seat-panel', `ruta=${RUTAS['iswc-seat-panel']}`);
      for (const ext of ['ts', 'scss', 'md', 'json']) {
        expect(`seat-panel.${ext}`, existsSync(join(RAIZ, 'src/js/components/iswu/layout', `seat-panel.${ext}`)), 'no existe');
      }
      const catalogo = await leer('demo/manifest.json');
      expect('el catálogo de la galería lo lista', (catalogo ?? '').includes('iswc-seat-panel'), 'falta en demo/manifest.json');
      const schemas = await leer('src/js/components/iswu/layout/schemas/seat-panel.schemas.ts');
      expect('el tipo de los eventos existe', (schemas ?? '').includes('SeatPanelEventos'), 'falta el tipo de los eventos');
    },
  },
  {
    nombre: 'W-SP-F2 el panel abre y cierra la mesa (y avisa)',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer('src/js/components/iswu/layout/seat-panel.ts')) ?? '';
      expect('el módulo existe', ts !== '', 'no se lee seat-panel.ts');
      expect('hay un botón de abrir', ts.includes('part="abrir"'), 'no hay botón de abrir');
      expect('hay un botón de cerrar', ts.includes('part="cerrar"'), 'no hay botón de cerrar');
      expect('el botón de abrir es un botón (focuseable)', ts.includes('type="button"'), 'no es un botón');
      expect('avisa de la apertura', ts.includes("'iswc-seat-panel-open'"), 'no avisa de la apertura');
      expect('avisa del cierre', ts.includes("'iswc-seat-panel-close'"), 'no avisa del cierre');
      expect('el cierre lleva el total', ts.includes('emit(this, \'iswc-seat-panel-close\', { mesa: this.#mesa.id, total })'), 'el cierre no lleva el total');
      expect('los estados propios se ponen con estado()', ts.includes("this.estado('abierta'"), 'no pone los estados propios');
    },
  },
  {
    nombre: 'W-SP-F3 el panel asigna el garzón (con el botón marcado)',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer('src/js/components/iswu/layout/seat-panel.ts')) ?? '';
      expect('los garzones son botones', ts.includes('class="garzon"') && ts.includes('type="button"'), 'los garzones no son botones');
      expect('el garzón que atiende la mesa va marcado', ts.includes("aria-pressed=${this.#mesa.garzonId === g.id"), 'no marca el garzón de la mesa');
      expect('avisa del cambio de garzón', ts.includes("'iswc-seat-panel-garzon'"), 'no avisa del cambio de garzón');
      expect('los textos salen por t()', ts.includes("this.t('garzonesDe')"), 'los textos no salen por t()');
    },
  },
  {
    nombre: 'W-SP-F4 el panel lista los comensales con su cuenta y el total de la mesa',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer('src/js/components/iswu/layout/seat-panel.ts')) ?? '';
      expect('la lista de comensales tiene su parte', ts.includes('part="comensales"'), 'no hay parte de la lista');
      expect('cada comensal tiene su parte', ts.includes('part="comensal"'), 'no hay parte del comensal');
      expect('la cuenta tiene su parte', ts.includes('part="cuenta"'), 'no hay parte de la cuenta');
      expect('el total tiene su parte', ts.includes('part="total"'), 'no hay parte del total');
      expect('la suma de la cuenta es la del carrito (no una copia)', ts.includes("from '../cart/utils/carrito.js'"), 'no reusa las reglas del carrito');
      expect('la cuenta se calcula con las reglas del carrito', ts.includes('importeDeLinea(') && ts.includes('calcularTotales('), 'no usa las reglas del carrito');
      expect('el importe se formatea con la moneda', ts.includes("from '../forms/utils/money.js'"), 'no formatea el importe con el campo del kit');
    },
  },
  {
    nombre: 'W-SP-F5 los datos van por el motor de DER del navegador (por CDN con el alias del import map)',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer('src/js/components/iswu/layout/seat-panel.ts')) ?? '';
      expect('el motor se pide por el alias del import map', ts.includes("'@der/navegador'"), 'no pide el motor por el alias');
      expect('declara la entidad de las mesas', ts.includes("plural: 'mesas'"), 'no declara la entidad de las mesas');
      expect('declara la entidad de los comensales', ts.includes("plural: 'comensales'"), 'no declara la entidad de los comensales');
      expect('declara la entidad de las cuentas', ts.includes("plural: 'cuentas'"), 'no declara la entidad de las cuentas');
      expect('declara la entidad de los garzones', ts.includes("plural: 'garzones'"), 'no declara la entidad de los garzones');
      expect('guarda la mesa en la base', ts.includes('motor.actualizar(ENTIDAD_MESAS.plural'), 'no guarda la mesa');
      expect('no hay mocks sueltos', !ts.includes('localStorage.setItem') && !ts.includes('Math.random()'), 'hay datos sueltos que no son del motor');
    },
  },
]);
