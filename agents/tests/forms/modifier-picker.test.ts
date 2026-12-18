// @contexto INDICE.md · agents/skills/README.md
// modifier-picker.test.ts — los extras del producto (`<iswc-modifier-picker>`): su registro en la LIB, sus
// cuatro archivos, las reglas de los extras (el mínimo y el máximo, lo que suman al producto) y el acceso a los
// datos por el motor de DER del navegador.
//
//   W-MP-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-MP-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-MP-03  las reglas saben cuántos extras se pueden elegir y lo que suman al producto.
//   W-MP-04  los datos van por el motor de DER del navegador (por CDN con el alias del import map).
//   W-MP-05  cada extra es una casilla con etiqueta, la nota tiene su nombre y el resumen se anuncia (a11y).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES } from '../../../src/js/kit-tags.ts';
import { extraTotal, limits, normalizeExtras, summarize, toggleExtra } from '../../../src/js/components/iswu/forms/utils/modifier.ts';
import { carpetaDe, fuenteDe } from '../rutas.ts';

const Root = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const Folder = carpetaDe('iswc-modifier-picker');

/** El catalogo de la demo (la lista de fichas que la galeria pinta). */
const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(Root, 'view', 'demo', 'manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-MP-01 los extras son un componente publico de la LIB y estan en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-modifier-picker'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', ROUTES['iswc-modifier-picker'] === 'js/components/iswu/forms/modifier-picker', `ruta="${ROUTES['iswc-modifier-picker'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-modifier-picker');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes(`${fuenteDe('iswc-modifier-picker')}.json`) ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-MP-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['modifier-picker.ts', 'modifier-picker.scss', 'modifier-picker.md', 'modifier-picker.json']) {
        expect(`${nombre} existe`, existsSync(join(Folder, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(Folder, 'modifier-picker.json'), 'utf8')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-modifier-picker', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara el evento de cambio', ficha.events?.some((e) => e.name === 'iswc-modifier-change') ?? false, 'falta iswc-modifier-change');
      expect('la ficha declara el evento de confirmar', ficha.events?.some((e) => e.name === 'iswc-modifier-apply') ?? false, 'falta iswc-modifier-apply');
      const md = Deno.readTextFileSync(join(Folder, 'modifier-picker.md'), 'utf8');
      for (const token of ['product-price', 'min', 'max', 'iswc-modifier-change', 'iswc-modifier-apply']) {
        expect(`la ficha documenta ${token}`, md.includes(token), 'no lo documenta');
      }
    },
  },
  {
    nombre: 'W-MP-03 las reglas saben cuantos extras se pueden elegir y lo que suman al producto',
    categoria: 'what',
    correr({ expect }) {
      const extras = normalizeExtras([
        { id: 'queso', name: 'Queso extra', price: 3000 },
        { id: 'bacon', name: 'Bacon', price: 4500 },
        { id: 'huevo', name: 'Huevo', price: 2500 },
        { id: 'picante', name: 'Salsa picante', price: 1200, available: false },
      ]);
      expect('la lista se normaliza', extras.length === 4, `extras=${extras.length}`);
      expect('el extra que no esta disponible se marca', extras[3]?.available === false, 'no se marca');

      const minimumState = limits(0, 1, 2);
      expect('sin extras no se cumple el minimo', minimumState.valid === false, 'es valido');
      expect('sin extras el motivo es el minimo', minimumState.reason === 'min', `motivo="${minimumState.reason}"`);
      const okState = limits(1, 1, 2);
      expect('con un extra se cumple el minimo', okState.valid, 'no es valido');
      const maximumState = limits(3, 1, 2);
      expect('con tres extras se pasa el maximo', maximumState.valid === false, 'es valido');
      expect('pasado el maximo el motivo es el maximo', maximumState.reason === 'max', `motivo="${maximumState.reason}"`);
      const withoutMaximum = limits(9, 1, 0);
      expect('sin maximo se pueden elegir todos', withoutMaximum.valid, 'no es valido');

      const elegido = toggleExtra([], extras[0]!, 2);
      expect('elegir un extra lo anade', elegido.selected.length === 1, `elegidos=${elegido.selected.length}`);
      expect('elegir un extra no esta bloqueado', elegido.blocked === false, 'esta bloqueado');
      const quitar = toggleExtra(elegido.selected, extras[0]!, 2);
      expect('volver a tocar el extra lo quita', quitar.selected.length === 0, `elegidos=${quitar.selected.length}`);
      const noDisponible = toggleExtra([], extras[3]!, 2);
      expect('un extra no disponible no se puede elegir', noDisponible.blocked, 'no esta bloqueado');

      const dos = toggleExtra(elegido.selected, extras[1]!, 2);
      const tercero = toggleExtra(dos.selected, extras[2]!, 2);
      expect('pasado el maximo no se puede elegir mas', tercero.blocked, 'no esta bloqueado');
      expect('pasado el maximo la seleccion no cambia', tercero.selected.length === 2, `elegidos=${tercero.selected.length}`);

      expect('lo que suman los extras es la suma de sus precios', extraTotal([{ id: 'a', name: 'a', price: 3000, note: '' }]) === 3000, 'no cuadra');
      const resumen = summarize([
        { id: 'queso', name: 'Queso extra', price: 3000, note: '' },
        { id: 'bacon', name: 'Bacon', price: 4500, note: '' },
      ], 25000, 1, 2, 2, 'COP');
      expect('el total es el precio del producto con los extras', resumen.total === 32500, `total=${resumen.total}`);
      expect('el precio de los extras va aparte', resumen.extraTotal === 7500, `extras=${resumen.extraTotal}`);
      expect('el precio del producto se respeta', resumen.productPrice === 25000, `producto=${resumen.productPrice}`);
      expect('la seleccion es valida con el minimo cumplido', resumen.valid, 'no es valida');
    },
  },
  {
    nombre: 'W-MP-04 los datos van por el motor de DER del navegador (por CDN con el alias del import map)',
    categoria: 'what',
    async correr({ expect }) {
      const ts = await Deno.readTextFile(join(Folder, 'modifier-picker.ts'));
      expect('el motor se pide por el alias del import map', ts.includes("'@der/navegador'"), 'no pide el motor por el alias');
      expect('la entidad son los extras', ts.includes("plural: 'extras'"), 'no declara la entidad de los extras');
      expect('la entidad es la seleccion', ts.includes("plural: 'extraSelections'"), 'no declara la entidad de la seleccion');
      expect('guarda la seleccion', ts.includes('actualizar(ENTITY_SELECTION.plural'), 'no guarda la seleccion');
      expect('no hay mocks sueltos', !ts.includes('localStorage.setItem') && !ts.includes('Math.random()'), 'hay datos sueltos que no son del motor');
    },
  },
  {
    nombre: 'W-MP-05 cada extra es una casilla con etiqueta, la nota tiene su nombre y el resumen se anuncia (a11y)',
    categoria: 'what',
    async correr({ expect }) {
      const ts = await Deno.readTextFile(join(Folder, 'modifier-picker.ts'));
      expect('la casilla es un control del navegador', ts.includes('type="checkbox"'), 'la casilla no es un checkbox');
      expect('la casilla esta dentro de una etiqueta', ts.includes('<label class="pick"'), 'la casilla no esta en una etiqueta');
      expect('la nota tiene su nombre', ts.includes("this.t('noteLabel'"), 'la nota no tiene nombre');
      expect('el resumen se anuncia', ts.includes('aria-live="polite"'), 'el resumen no se anuncia');
      expect('la lista tiene nombre', ts.includes("this.t('extrasTitle')"), 'la lista no tiene nombre');
      expect('el boton se desactiva sin el minimo', ts.includes('?disabled=${!resumen.valid}'), 'el boton no se desactiva');
      const scss = await Deno.readTextFile(join(Folder, 'modifier-picker.scss'));
      expect('las medidas estan en em', !/(?:padding|gap|width|height|font-size|margin)[^;{]*\d+px/.test(scss), 'hay medidas en px');
      expect('los estilos usan los tokens del kit', scss.includes('--iswc-'), 'no usa los tokens del kit');
    },
  },
]);
