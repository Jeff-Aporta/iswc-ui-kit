// @contexto INDICE.md · agents/skills/README.md
// movimiento-estandar.test.ts — con `prefers-reduced-motion: reduce` ningún efecto decorativo anima
// (lineamientos de diseño del kit: is-webcomponents/agents/specs/diseno.md §4).
//
//   W-MOV-01  cada hoja SCSS que anima dice qué pasa con reducción de movimiento (la apaga, la deja quieta,
//             la frena si es un indicador de estado, o solo anima con `no-preference`). Espejo de
//             `movimiento-reducido.mjs` del kit, que audita cualquier repo por su raíz.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../src/vendor/iswc-base/tools/pruebas.ts';

const RAIZ = Deno.cwd();

/** Primera línea que anima sin respuesta a la reducción de movimiento (o null). */
function sinReduccion(texto: string): number | null {
  const limpio = texto.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:])\/\/[^\n]*/g, (m, p) => p + ' '.repeat(m.length - p.length));
  if (/prefers-reduced-motion\s*:\s*(reduce|no-preference)/.test(limpio)) return null;
  const lineas = limpio.split('\n');
  for (let i = 0; i < lineas.length; i++) {
    const m = lineas[i].match(/(?:^|[\s;{])animation(?:-name)?\s*:\s*([^;}]+)/);
    if (m && !/^\s*(none|inherit|initial|unset)\s*(!important)?\s*$/.test(m[1])) return i + 1;
  }
  return null;
}

export default definirPruebas([
  {
    nombre: 'W-MOV-01 con reduccion de movimiento ninguna animacion del SCSS queda sin respuesta',
    categoria: 'what',
    correr({ expect }) {
      const malos: string[] = [];
      const visitar = (dir: string) => {
        for (const e of Deno.readDirSync(dir)) {
          const ruta = join(dir, e.name);
          if (e.isDirectory) { if (!/^(node_modules|vendor|\.cache)$/.test(e.name)) visitar(ruta); }
          else if (e.name.endsWith('.scss')) { const l = sinReduccion(readFileSync(ruta, 'utf8')); if (l) malos.push(`${ruta.slice(RAIZ.length + 1)}:${l}`); }
        }
      };
      visitar(join(RAIZ, 'src'));
      expect('cada animacion tiene su @media (prefers-reduced-motion)', malos.length === 0, malos.slice(0, 8).join('; '));
      expect('el guardian detecta una animacion sin respuesta', sinReduccion('a { animation: x 1s infinite; }') === 1, 'no detecta');
      expect('el guardian acepta el patron no-preference', sinReduccion('@media (prefers-reduced-motion: no-preference) { a { animation: x 1s; } }') === null, 'falso positivo');
    },
  },
]);
