// @contexto INDICE.md · agents/skills/README.md
// color-standard.test.ts — el color del kit es UN CONTRATO, no una costumbre de cada componente.
//
//   W-COLOR-01  el catálogo de color es el del NÚCLEO (core/attrs.ts): ningún componente trae su propia lista
//   W-COLOR-02  cada componente visual publica los tokens estándar (el mixin `variantes` del núcleo)
//   W-COLOR-03  el color por defecto sale del catálogo (brand), con la excepción documentada del divisor
//   W-COLOR-04  las colisiones de semántica están resueltas: el escalón usa `style`, el divisor `color-role`
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../src/vendor/iswc-base/tools/pruebas.ts';
import { fuenteDe } from './rutas.ts';

const Root = Deno.cwd();
const leer = (rel: string) => readFileSync(join(Root, rel), 'utf8');

/** Componentes con atributo `color`: cada uno valida su color contra el catálogo del núcleo. */
const WITH_COLOR: [string, string][] = [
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
function filesOf(carpeta: string): string[] {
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
  visitar(join(Root, carpeta));
  return salida;
}

export default definirPruebas([
  {
    nombre: 'W-COLOR-01 el color tiene una sola fuente: el catalogo del nucleo',
    categoria: 'what',
    correr({ expect }) {
      const withoutCatalog: string[] = [];
      for (const [tag, rel] of WITH_COLOR) {
        const ts = leer(`src/${fuenteDe(tag)}.ts`);
        const usesCatalog = /core\/attrs\.min\.mjs/.test(ts) && /\b(INTENT|DEFAULT_INTENT|normalizeIntent)\b/.test(ts);
        if (!usesCatalog) withoutCatalog.push(`${tag} (${rel}.ts no usa INTENT/DEFAULT_INTENT del nucleo)`);
      }
      expect('todo componente con color usa el catalogo del nucleo', withoutCatalog.length === 0, withoutCatalog.join('; '));

      const locales: string[] = [];
      for (const f of filesOf('src/js/components')) {
        const s = readFileSync(f, 'utf8');
        const re = /const\s+[A-Z_]*COLORS?[A-Z_]*\s*(?::[^=]+)?=\s*\[([^\]]*)\]/g;
        let m = re.exec(s);
        while (m) {
          if (/'(brand|neutral|text|success|warning|danger|info|error)'/.test(m[1] ?? '')) {
            locales.push(`${f.slice(Root.length + 1)} (${m[0].slice(0, 80)})`);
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
      const withoutTokens: string[] = [];
      for (const [tag, rel] of VISUALES) {
        const scss = leer(`src/${fuenteDe(tag)}.scss`);
        if (!/@use\s+'mixins'\s+as\s+\*/.test(scss)) withoutTokens.push(`${tag} (falta @use 'mixins')`);
        else if (!scss.includes(`@include variantes(${tag});`)) withoutTokens.push(`${tag} (falta @include variantes)`);
      }
      expect('todo componente visual publica --iswc-<tag>-color/-color-text/-color-soft', withoutTokens.length === 0, withoutTokens.join('; '));
    },
  },
  {
    nombre: 'W-COLOR-03 el color por defecto sale del catalogo (brand)',
    categoria: 'what',
    correr({ expect }) {
      const literales: string[] = [];
      for (const [tag, rel] of WITH_COLOR) {
        const ts = leer(`src/${fuenteDe(tag)}.ts`);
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
      const ficheros = [...filesOf('src'), ...filesOf('view')];
      const estilos: string[] = [];
      const roles: string[] = [];
      for (const f of ficheros) {
        const s = readFileSync(f, 'utf8');
        s.split(/\r?\n/).forEach((linea: string, i: number) => {
          const donde = `${f.slice(Root.length + 1)}:${i + 1}`;
          if (/color\s*=\s*\"?(numbered|simple|glass|default)\"?/.test(linea)) estilos.push(`${donde}: ${linea.trim()}`);
          if (/color\s*=\s*\"?(accent|border|text-soft|text-dim|control)\"?/.test(linea)) roles.push(`${donde}: ${linea.trim()}`);
        });
      }
      expect('el ESTILO del escalon vive en `style`, no en `color`', estilos.length === 0, estilos.slice(0, 6).join('; '));
      expect('los ROLES del divisor viven en `color-role`, no en `color`', roles.length === 0, roles.slice(0, 6).join('; '));

      const stepper = leer('src/js/components/iswu/navigation/steps/stepper.ts');
      const divisor = leer('src/js/components/iswu/layout/surfaces/divider.ts');
      expect('el escalon observa `style` y `color`', /'style'/.test(stepper) && /'color'/.test(stepper), 'stepper.ts no observa style/color');
      expect('el divisor observa `color-role`', /'color-role'/.test(divisor), 'divider.ts no observa color-role');
    },
  },
]);
