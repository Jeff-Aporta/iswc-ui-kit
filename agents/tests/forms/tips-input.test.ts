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
import { APP_TAGS, ROUTES } from '../../../src/js/kit-tags.ts';
import { carpetaDe, fuenteDe } from '../rutas.ts';
import {
  analyzePercentage,
  limitPercentage,
  parseSuggestions,
  percentageFromAmount,
  tipFromPercentage,
  textPercentage,
} from '../../../src/js/components/iswu/forms/utils/tips.ts';

const Root = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const Folder = carpetaDe('iswc-tips-input');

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
    nombre: 'W-TI-01 el campo de propina es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-tips-input'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', ROUTES['iswc-tips-input'] === 'js/components/iswu/forms/tips-input', `ruta="${ROUTES['iswc-tips-input'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-tips-input');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes(`${fuenteDe('iswc-tips-input')}.json`) ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-TI-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['tips-input.ts', 'tips-input.scss', 'tips-input.md', 'tips-input.json']) {
        expect(`${nombre} existe`, existsSync(join(Folder, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(Folder, 'tips-input.json'), 'utf8')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-tips-input', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara el evento del cambio', ficha.events?.some((e) => e.name === 'iswc-tips-change') ?? false, 'falta iswc-tips-change');
    },
  },
  {
    nombre: 'W-TI-03 la aritmetica calcula la propina sobre el consumo y el porcentaje sobre el importe',
    categoria: 'what',
    correr({ expect }) {
      expect('el 10 % de 85000 es 8500', tipFromPercentage(85000, 10, 0) === 8500, `valor=${tipFromPercentage(85000, 10, 0)}`);
      expect('el 15 % de 85000 es 12750', tipFromPercentage(85000, 15, 0) === 12750, `valor=${tipFromPercentage(85000, 15, 0)}`);
      expect('el importe sale con los decimales del campo', tipFromPercentage(100, 12.5, 2) === 12.5, `valor=${tipFromPercentage(100, 12.5, 2)}`);
      expect('un consumo de cero da propina cero', tipFromPercentage(0, 10, 2) === 0, `valor=${tipFromPercentage(0, 10, 2)}`);

      expect('el 8500 sobre 85000 es el 10 %', percentageFromAmount(85000, 8500) === 10, `valor=${percentageFromAmount(85000, 8500)}`);
      expect('el 12750 sobre 85000 es el 15 %', percentageFromAmount(85000, 12750) === 15, `valor=${percentageFromAmount(85000, 12750)}`);
      expect('sin consumo el porcentaje es cero', percentageFromAmount(0, 8500) === 0, `valor=${percentageFromAmount(0, 8500)}`);
    },
  },
  {
    nombre: 'W-TI-04 el porcentaje escrito se normaliza y se acota al rango util',
    categoria: 'what',
    correr({ expect }) {
      expect('las letras se descartan', analyzePercentage('1a5').texto === '15', `texto="${analyzePercentage('1a5').texto}"`);
      expect('la coma decimal se acepta', analyzePercentage('12,5').valor === 12.5, `valor=${analyzePercentage('12,5').valor}`);
      expect('el porcentaje se acota a 100', analyzePercentage('150').valor === 100, `valor=${analyzePercentage('150').valor}`);
      expect('un texto vacio vale cero', analyzePercentage('').valor === 0, `valor=${analyzePercentage('').valor}`);
      expect('las sugerencias se separan por comas', parseSuggestions('10,15,20').join(',') === '10,15,20', `lista=${parseSuggestions('10,15,20').join(',')}`);
      expect('las sugerencias repetidas se descartan', parseSuggestions('10,10,15').join(',') === '10,15', `lista=${parseSuggestions('10,10,15').join(',')}`);
      expect('el porcentaje del resumen usa coma', textPercentage(10.5) === '10,5', `texto="${textPercentage(10.5)}"`);
      expect('el limite del porcentaje es 100', limitPercentage(150) === 100, `valor=${limitPercentage(150)}`);
    },
  },
]);
