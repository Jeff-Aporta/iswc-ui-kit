// @contexto INDICE.md · src/js/components/iswu/feedback/balance-bars.md
// balance-price.test.ts — salud del precio con equivalente, los saldos a los dos lados del cero y la duración de una franja.
//
//   W-BAP-F1  las dos piezas están registradas y tienen sus cuatro archivos.
//   W-BAP-F2  los saldos se leen sin romperse y comparten escala.
//   W-BAP-F3  el importe se escribe en su idioma y nunca se inventa un cero.
//   W-BAP-F4  la franja se frena en su duración mínima y máxima, también al cruzar la medianoche.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import { readBalance, signed, widths } from '../../../src/js/components/iswu/feedback/utils/balance.ts';
import { amountText, readAmount } from '../../../src/js/components/iswu/feedback/utils/price.ts';
import { clampRange, readLimits, spanOf } from '../../../src/js/components/iswu/forms/utils/time-range.ts';

const CARPETA = 'js/components/iswu/feedback';
const H = 60;

export default definirPruebas([
  {
    nombre: 'W-BAP-F1 las dos piezas están registradas y tienen los cuatro archivos',
    categoria: 'what',
    async correr({ expect }) {
      const galeria = await Deno.readTextFile('view/demo/manifest.json');
      for (const nombre of ['price', 'balance-bars']) {
        const tag = `iswc-${nombre}`;
        expect(`${tag} está en APP_TAGS`, APP_TAGS.includes(tag));
        expect(`${tag} tiene ruta`, RUTAS[tag] === `${CARPETA}/${nombre}`, String(RUTAS[tag]));
        expect(`${tag} está en la galería`, galeria.includes(`"${tag}"`));
        for (const ext of ['ts', 'scss', 'md', 'json']) expect(`${nombre}.${ext}`, existsSync(join('src', CARPETA, `${nombre}.${ext}`)), 'no existe');
      }
    },
  },
  {
    nombre: 'W-BAP-F2 los saldos se leen sin romperse y comparten escala',
    categoria: 'what',
    async correr({ expect }) {
      const filas = readBalance([{ key: 'a', label: 'A', value: 100 }, { key: 'a', value: 5 }, { key: '', value: 1 }, { key: 'b', value: '7' }, null, { key: 'c', value: -50 }, { key: 'd', value: 0 }]);
      expect('quedan las válidas', filas.map((f) => f.key).join() === 'a,c,d', filas.map((f) => f.key).join());
      expect('la escala es la del mayor, con o sin signo', widths(filas).join() === '1,0.5,0', widths(filas).join());
      expect('todo en cero no divide por cero', widths(readBalance([{ key: 'z', value: 0 }])).join() === '0');
      expect('lo que no es lista es una lista vacía', readBalance('x').length === 0);
      expect('el signo se ve y el cero no lleva', signed(99700, 'es-CO') === '+99.700' && signed(-5, 'es-CO') === '\u22125' && signed(0, 'es-CO') === '0');
    },
  },
  {
    nombre: 'W-BAP-F3 el importe se escribe en su idioma y nunca se inventa un cero',
    categoria: 'what',
    async correr({ expect }) {
      expect('entero sin decimales', amountText(30, 'USD', 'es-CO') === '30', amountText(30, 'USD', 'es-CO'));
      expect('miles', amountText(119700, 'COP', 'es-CO') === '119.700', amountText(119700, 'COP', 'es-CO'));
      expect('con centavos', amountText(9.5, 'USD', 'es-CO') === '9,50', amountText(9.5, 'USD', 'es-CO'));
      expect('una moneda que Intl no conoce no falla', amountText(30.0037, 'USDT', 'es-CO', 4) === '30,0037', amountText(30.0037, 'USDT', 'es-CO', 4));
      expect('vacío o texto no es un precio', readAmount('') === null && readAmount('abc') === null);
      expect('cero sí es un precio', readAmount('0') === 0);
    },
  },
  {
    nombre: 'W-BAP-F4 la franja se frena en su duración mínima y máxima',
    categoria: 'what',
    async correr({ expect }) {
      const lim = readLimits('480', '840');
      const r = (s: number, e: number, m: 'start' | 'end'): string => clampRange(s * H, e * H, m, lim).map((v) => v / H).join();
      expect('7 horas sube a 8 moviendo el fin', r(8, 15, 'end') === '8,16', r(8, 15, 'end'));
      expect('15 horas baja a 14 moviendo el fin', r(8, 23, 'end') === '8,22', r(8, 23, 'end'));
      expect('al mover el inicio, el fin no se toca', r(11, 18, 'start') === '10,18', r(11, 18, 'start'));
      expect('de 20:00 a 06:00 vale', r(20, 6, 'end') === '20,6', r(20, 6, 'end'));
      expect('cruza la medianoche al frenar', r(20, 2, 'end') === '20,4', r(20, 2, 'end'));
      expect('sin límites no cambia nada', clampRange(0, 60, 'end', readLimits(null, null)).join() === '0,60');
      expect('un máximo menor que el mínimo no encierra', readLimits('600', '60').max === 600);
      expect('inicio igual a fin es el día entero', spanOf(300, 300) === 1440);
    },
  },
]);
