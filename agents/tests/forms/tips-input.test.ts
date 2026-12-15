// @contexto INDICE.md · agents/skills/README.md
// tips-input.test.ts — la propina (`<iswc-tips-input>`): su registro en la LIB, sus cuatro archivos y la
// aritmética de la propina (la que calcula el importe sobre el consumo y el porcentaje sobre el importe).
//
//   W-TI-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-TI-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-TI-03  la aritmetica calcula la propina sobre el consumo y el porcentaje sobre el importe.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  analizarPorcentaje,
  limitarPorcentaje,
  parsearSugerencias,
  porcentajeDesdeImporte,
  propinaDesdePorcentaje,
  textoPorcentaje,
} from '../../../src/js/components/iswu/forms/utils/tips.ts';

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
    nombre: 'W-TI-01 el campo de propina es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-tips-input'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-tips-input'] === 'js/components/iswu/forms/tips-input', `ruta="${RUTAS['iswc-tips-input'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-tips-input');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('forms/tips-input.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-TI-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['tips-input.ts', 'tips-input.scss', 'tips-input.md', 'tips-input.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'tips-input.json'), 'utf8')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-tips-input', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara el evento del cambio', ficha.events?.some((e) => e.name === 'iswc-tips-change') ?? false, 'falta iswc-tips-change');
    },
  },
  {
    nombre: 'W-TI-03 la aritmetica calcula la propina sobre el consumo y el porcentaje sobre el importe',
    categoria: 'what',
    correr({ expect }) {
      expect('el 10 % de 85000 es 8500', propinaDesdePorcentaje(85000, 10, 0) === 8500, `valor=${propinaDesdePorcentaje(85000, 10, 0)}`);
      expect('el 15 % de 85000 es 12750', propinaDesdePorcentaje(85000, 15, 0) === 12750, `valor=${propinaDesdePorcentaje(85000, 15, 0)}`);
      expect('el importe sale con los decimales del campo', propinaDesdePorcentaje(100, 12.5, 2) === 12.5, `valor=${propinaDesdePorcentaje(100, 12.5, 2)}`);
      expect('un consumo de cero da propina cero', propinaDesdePorcentaje(0, 10, 2) === 0, `valor=${propinaDesdePorcentaje(0, 10, 2)}`);

      expect('el 8500 sobre 85000 es el 10 %', porcentajeDesdeImporte(85000, 8500) === 10, `valor=${porcentajeDesdeImporte(85000, 8500)}`);
      expect('el 12750 sobre 85000 es el 15 %', porcentajeDesdeImporte(85000, 12750) === 15, `valor=${porcentajeDesdeImporte(85000, 12750)}`);
      expect('sin consumo el porcentaje es cero', porcentajeDesdeImporte(0, 8500) === 0, `valor=${porcentajeDesdeImporte(0, 8500)}`);
    },
  },
  {
    nombre: 'W-TI-04 el porcentaje escrito se normaliza y se acota al rango util',
    categoria: 'what',
    correr({ expect }) {
      expect('las letras se descartan', analizarPorcentaje('1a5').texto === '15', `texto="${analizarPorcentaje('1a5').texto}"`);
      expect('la coma decimal se acepta', analizarPorcentaje('12,5').valor === 12.5, `valor=${analizarPorcentaje('12,5').valor}`);
      expect('el porcentaje se acota a 100', analizarPorcentaje('150').valor === 100, `valor=${analizarPorcentaje('150').valor}`);
      expect('un texto vacio vale cero', analizarPorcentaje('').valor === 0, `valor=${analizarPorcentaje('').valor}`);
      expect('las sugerencias se separan por comas', parsearSugerencias('10,15,20').join(',') === '10,15,20', `lista=${parsearSugerencias('10,15,20').join(',')}`);
      expect('las sugerencias repetidas se descartan', parsearSugerencias('10,10,15').join(',') === '10,15', `lista=${parsearSugerencias('10,10,15').join(',')}`);
      expect('el porcentaje del resumen usa coma', textoPorcentaje(10.5) === '10,5', `texto="${textoPorcentaje(10.5)}"`);
      expect('el limite del porcentaje es 100', limitarPorcentaje(150) === 100, `valor=${limitarPorcentaje(150)}`);
    },
  },
]);
