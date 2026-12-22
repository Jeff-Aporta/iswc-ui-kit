// @contexto INDICE.md · agents/skills/README.md
// sin-transicion-color.test.ts — ningún .scss del ui-kit anima propiedades de color ni usa `transition: all`.
// Los colores son relativos a tokens (oklch(from var(--…)), bg2font, color-mix): con transición, Chrome deja pintado el
// valor ANTERIOR al cambiar tema, paleta, panda, color o hover. Mismo candado que is-webcomponents
// (agents/tests/gobernanza/sin-transicion-color.test.ts).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { definirPruebas } from '../../src/vendor/iswc-base/tools/pruebas.ts';

const RAIZ = Deno.cwd();
const COLOR = /^(all|color|background|background-color|border-color|border-(top|right|bottom|left)-color|fill|stroke|outline-color|text-decoration-color|caret-color|accent-color)$/;
const scss = (dir: string, out: string[] = []): string[] => {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (n !== 'node_modules' && !n.startsWith('.') && n !== 'vendor') scss(p, out); } else if (n.endsWith('.scss')) out.push(p);
  }
  return out;
};
const partes = (v: string): string[] => {
  const out: string[] = [];
  let d = 0, cur = '';
  for (const ch of v) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && d === 0) { out.push(cur); cur = ''; } else cur += ch; }
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
};

export default definirPruebas([
  {
    nombre: 'ningún scss del ui-kit anima propiedades de color',
    categoria: 'how',
    correr({ expect }) {
      const faltas: string[] = [];
      for (const f of scss(join(RAIZ, 'src'))) {
        const s = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
        for (const m of s.matchAll(/(?<![\w-])transition(-property)?\s*:\s*([^;{}]+);/g)) {
          for (const p of partes(m[2])) { const n = m[1] ? p : p.split(/\s+/)[0]; if (COLOR.test(n)) faltas.push(`${relative(RAIZ, f)}: ${n}`); }
        }
      }
      expect('sin transiciones de color', faltas.length === 0, faltas.join('\n'));
    },
  },
]);
