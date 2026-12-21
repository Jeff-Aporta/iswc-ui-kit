// @contexto INDICE.md · agents/skills/README.md
// color-estandar.test.ts — el color del kit es UN CONTRATO, no una costumbre de cada componente.
//
//   W-COLOR-01  el catálogo de color es el del NÚCLEO (core/attrs.ts): ningún componente trae su propia lista
//   W-COLOR-02  cada componente visual publica los tokens estándar (el mixin `variantes` del núcleo)
//   W-COLOR-03  el color por defecto sale del catálogo (brand), con la excepción documentada del divisor
//   W-COLOR-04  las colisiones de semántica están resueltas: el escalón usa `style`, el divisor `color-role`
//   W-COLOR-05  ningún color quemado en el SCSS: todo es variación `oklch(from …)` de la paleta (estándar del kit,
//               agents/scripts/colores-derivados.mjs en is-webcomponents; `--fix` convierte al mismo color)
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../src/vendor/iswc-base/tools/pruebas.ts';

const RAIZ = Deno.cwd();
const leer = (rel: string) => readFileSync(join(RAIZ, rel), 'utf8');

/** Componentes con atributo `color`: cada uno valida su color contra el catálogo del núcleo. */
const CON_COLOR: [string, string][] = [
  ['iswc-checkbox', 'forms/checkbox'],
  ['iswc-radio', 'forms/radio'],
  ['iswc-radio-group', 'forms/radio-group'],
  ['iswc-rating', 'forms/rating'],
  ['iswc-slider', 'forms/slider'],
  ['iswc-switch', 'forms/switch'],
  ['iswc-time-range-dial', 'forms/time-range-dial'],
  ['iswc-callout', 'layout/callout'],
  ['iswc-divider', 'layout/divider'],
  ['iswc-badge', 'feedback/badge'],
  ['iswc-tag', 'feedback/tag'],
  ['iswc-toast', 'feedback/toast'],
  ['iswc-toast-item', 'feedback/toast-item'],
  ['iswc-progress-ring', 'feedback/progress-ring'],
  ['iswc-dropdown-item', 'actions/dropdown-item'],
  ['iswc-fab', 'actions/fab'],
  ['iswc-stepper', 'navigation/stepper'],
  ['iswc-pagination', 'navigation/pagination'],
  ['iswc-dialog', 'layout/dialog'],
  ['iswc-speed-dial', 'actions/speed-dial'],
];

/** Componentes que publican color: su hoja llama al mixin `variantes` del núcleo. */
const VISUALES: [string, string][] = [
  ['iswc-checkbox', 'forms/checkbox'],
  ['iswc-radio', 'forms/radio'],
  ['iswc-radio-group', 'forms/radio-group'],
  ['iswc-rating', 'forms/rating'],
  ['iswc-slider', 'forms/slider'],
  ['iswc-switch', 'forms/switch'],
  ['iswc-time-range-dial', 'forms/time-range-dial'],
  ['iswc-callout', 'layout/callout'],
  ['iswc-divider', 'layout/divider'],
  ['iswc-badge', 'feedback/badge'],
  ['iswc-tag', 'feedback/tag'],
  ['iswc-toast-item', 'feedback/toast-item'],
  ['iswc-progress-ring', 'feedback/progress-ring'],
  ['iswc-dropdown-item', 'actions/dropdown-item'],
  ['iswc-fab', 'actions/fab'],
  ['iswc-stepper', 'navigation/stepper'],
];

/** El divisor es una línea: su tono neutro es `text` (familia del catálogo), no el color principal. */
const EXCEPCIONES: Record<string, string> = { 'iswc-divider': 'text' };

/** Ficheros de código y de ficha de un componente (para barrer usos heredados). */
function ficherosDe(carpeta: string): string[] {
  const salida: string[] = [];
  const visitar = (dir: string) => {
    let entradas: Deno.DirEntry[] = [];
    try {
      entradas = [...Deno.readDirSync(dir)];
    } catch {
      return;
    }
    for (const entrada of entradas) {
      const ruta = join(dir, entrada.name);
      if (entrada.isDirectory) {
        if (!/^(node_modules|dist|\.cache|coverage)$/.test(entrada.name)) visitar(ruta);
      } else if (/\.(ts|scss|md|json|html)$/.test(entrada.name)) salida.push(ruta);
    }
  };
  visitar(join(RAIZ, carpeta));
  return salida;
}

/** Literales quemados de un SCSS (espejo de `quemados()` de colores-derivados.mjs del kit). */
function quemados(texto: string): string[] {
  const limpio = texto.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:])\/\/[^\n]*/g, (m, p) => p + ' '.repeat(m.length - p.length));
  const nombres = 'white|black|red|green|blue|gray|grey|yellow|orange|purple|pink|silver|navy|teal|maroon|olive|lime|aqua|fuchsia';
  const literal = new RegExp(String.raw`#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\((?!\s*from\b)[^()]*\)|(?<![-\w$@.'"=])(?:${nombres})(?![-\w(])`, 'g');
  const out: string[] = [];
  limpio.split('\n').forEach((linea, i) => {
    if (/^\s*--iswc-color-(success|warning|danger|info|error|neutral)\s*:/.test(linea)) return;
    if (/(^|[\s;{])(-webkit-)?mask(-image|-border|-box-image)?\s*:/.test(linea) || /^\s*@supports\b/.test(linea)) return;
    for (const m of linea.matchAll(literal)) {
      if (m[0].startsWith('#') && ![4, 5, 7, 9].includes(m[0].length)) continue;
      out.push(`${i + 1}: ${m[0]}`);
    }
  });
  return out;
}

export default definirPruebas([
  {
    nombre: 'W-COLOR-05 ningun color quemado en el SCSS: todo sale de la paleta con oklch(from …)',
    categoria: 'how',
    correr({ expect }) {
      const malos: string[] = [];
      const visitar = (dir: string) => {
        for (const e of Deno.readDirSync(dir)) {
          const ruta = join(dir, e.name);
          if (e.isDirectory) { if (!/^(node_modules|vendor|\.cache)$/.test(e.name)) visitar(ruta); }
          else if (e.name.endsWith('.scss')) for (const q of quemados(readFileSync(ruta, 'utf8'))) malos.push(`${ruta.slice(RAIZ.length + 1)}:${q}`);
        }
      };
      visitar(join(RAIZ, 'src'));
      expect('el SCSS no tiene hex, rgb() ni white/black fijos', malos.length === 0, malos.slice(0, 8).join('; '));
      expect('el guardian detecta un quemado', quemados('a { color: #fff; box-shadow: 0 0 1px rgb(0 0 0 / 5%); }').length === 2, 'no detecta');
      expect('el guardian respeta mascaras y relativos', quemados('a { mask: linear-gradient(black, transparent); color: rgb(from var(--x) r g b / 5%); }').length === 0, 'falso positivo');
    },
  },
  {
    nombre: 'W-COLOR-01 el color tiene una sola fuente: el catalogo del nucleo',
    categoria: 'what',
    correr({ expect }) {
      const sinCatalogo: string[] = [];
      for (const [tag, rel] of CON_COLOR) {
        const ts = leer(`src/js/components/iswu/${rel}.ts`);
        const usaCatalogo = /core\/attrs\.min\.mjs/.test(ts) && /\b(INTENT|DEFAULT_INTENT|normalizeIntent)\b/.test(ts);
        if (!usaCatalogo) sinCatalogo.push(`${tag} (${rel}.ts no usa INTENT/DEFAULT_INTENT del nucleo)`);
      }
      expect('todo componente con color usa el catalogo del nucleo', sinCatalogo.length === 0, sinCatalogo.join('; '));

      const locales: string[] = [];
      for (const f of ficherosDe('src/js/components')) {
        const s = readFileSync(f, 'utf8');
        const re = /const\s+[A-Z_]*COLORS?[A-Z_]*\s*(?::[^=]+)?=\s*\[([^\]]*)\]/g;
        let m = re.exec(s);
        while (m) {
          if (/'(brand|neutral|text|success|warning|danger|info|error)'/.test(m[1] ?? '')) {
            locales.push(`${f.slice(RAIZ.length + 1)} (${m[0].slice(0, 80)})`);
          }
          m = re.exec(s);
        }
      }
      expect('ningun componente define su propia lista de familias', locales.length === 0, locales.join('; '));
    },
  },
  {
    nombre: 'W-COLOR-02 cada componente visual publica los tokens estandar',
    categoria: 'what',
    correr({ expect }) {
      const sinTokens: string[] = [];
      for (const [tag, rel] of VISUALES) {
        const scss = leer(`src/js/components/iswu/${rel}.scss`);
        if (!/@use\s+'mixins'\s+as\s+\*/.test(scss)) sinTokens.push(`${tag} (falta @use 'mixins')`);
        else if (!scss.includes(`@include variantes(${tag});`)) sinTokens.push(`${tag} (falta @include variantes)`);
      }
      expect('todo componente visual publica --iswc-<tag>-color/-color-text/-color-soft', sinTokens.length === 0, sinTokens.join('; '));
    },
  },
  {
    nombre: 'W-COLOR-03 el color por defecto sale del catalogo (brand)',
    categoria: 'what',
    correr({ expect }) {
      const literales: string[] = [];
      for (const [tag, rel] of CON_COLOR) {
        const ts = leer(`src/js/components/iswu/${rel}.ts`);
        const m = ts.match(/if\s*\(\s*!this\.hasAttribute\('color'\)\s*\)\s*this\.setAttribute\('color',\s*([^)]+)\)/);
        if (!m) continue;
        const valor = (m[1] ?? '').trim().replace(/^['\"]|['\"]$/g, '');
        const esperado = EXCEPCIONES[tag] ?? 'DEFAULT_INTENT';
        if (valor !== esperado) literales.push(`${tag} (default=${valor}, se esperaba ${esperado})`);
      }
      expect('el default del color es DEFAULT_INTENT (brand) o la excepcion documentada', literales.length === 0, literales.join('; '));
    },
  },
  {
    nombre: 'W-COLOR-04 las colisiones de semantica estan resueltas',
    categoria: 'what',
    correr({ expect }) {
      const ficheros = [...ficherosDe('src'), ...ficherosDe('view')];
      const estilos: string[] = [];
      const roles: string[] = [];
      for (const f of ficheros) {
        const s = readFileSync(f, 'utf8');
        s.split(/\r?\n/).forEach((linea: string, i: number) => {
          const donde = `${f.slice(RAIZ.length + 1)}:${i + 1}`;
          if (/color\s*=\s*\"?(numbered|simple|glass|default)\"?/.test(linea)) estilos.push(`${donde}: ${linea.trim()}`);
          if (/color\s*=\s*\"?(accent|border|text-soft|text-dim|control)\"?/.test(linea)) roles.push(`${donde}: ${linea.trim()}`);
        });
      }
      expect('el ESTILO del escalon vive en `style`, no en `color`', estilos.length === 0, estilos.slice(0, 6).join('; '));
      expect('los ROLES del divisor viven en `color-role`, no en `color`', roles.length === 0, roles.slice(0, 6).join('; '));

      const stepper = leer('src/js/components/iswu/navigation/stepper.ts');
      const divisor = leer('src/js/components/iswu/layout/divider.ts');
      expect('el escalon observa `style` y `color`', /'style'/.test(stepper) && /'color'/.test(stepper), 'stepper.ts no observa style/color');
      expect('el divisor observa `color-role`', /'color-role'/.test(divisor), 'divider.ts no observa color-role');
    },
  },
]);
