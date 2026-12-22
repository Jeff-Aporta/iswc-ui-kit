// @contexto INDICE.md · agents/skills/README.md
// palette-selector.test.ts — el selector de paletas NO trae paletas quemadas: lista las que registran los plugins
// declarados (o un catálogo propio en `palettes`). Las 25 del kit las publica ESTE plugin como paletas suyas.
//
//   W-PAL-01  el componente no importa ni arma la lista del kit (sin PALETTES / paletteSeeds / DEFAULT_PALETTES)
//   W-PAL-02  sin `palettes` propio la lista es solo la de los plugins (`paletasExternas()`)
//   W-PAL-03  el plugin publica las 25 paletas del kit (`src/palettes/<value>.json`, una por paleta, value = nombre)
//   W-PAL-04  la ficha .md dice que no hay paletas quemadas y muestra la entrada declarativa con `paletas`
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';

const RAIZ = Deno.cwd();
const TS = join(RAIZ, 'src/js/components/iswu/feedback/palette-selector.ts');
const MD = join(RAIZ, 'src/js/components/iswu/feedback/palette-selector.md');
const PALETAS = join(RAIZ, 'src/palettes');

export default definirPruebas([
  {
    nombre: 'W-PAL-01 el selector no trae paletas quemadas',
    categoria: 'what',
    correr({ expect }) {
      const ts = readFileSync(TS, 'utf8');
      expect('no importa la lista del kit', !/\bPALETTES\b|paletteSeeds/.test(ts), 'importa PALETTES/paletteSeeds de palette-build');
      expect('no arma una lista por defecto', !ts.includes('DEFAULT_PALETTES'), 'sigue armando DEFAULT_PALETTES');
    },
  },
  {
    nombre: 'W-PAL-02 sin catalogo propio lista solo lo que registran los plugins',
    categoria: 'what',
    correr({ expect }) {
      const ts = readFileSync(TS, 'utf8');
      expect('la lista arranca vacía', /let list: PaletteCruda\[\] = \[\];/.test(ts), 'la lista no arranca vacía');
      expect('suma las de los plugins', /list = \[\.\.\.list, \.\.\.paletasExternas\(\)\]/.test(ts), 'no suma paletasExternas()');
    },
  },
  {
    nombre: 'W-PAL-03 el plugin publica las 25 paletas del kit',
    categoria: 'what',
    correr({ expect }) {
      expect('existe src/palettes/', existsSync(PALETAS), 'falta src/palettes/ (deno task vendor:paletas)');
      const archivos = existsSync(PALETAS) ? readdirSync(PALETAS).filter((f) => f.endsWith('.json')) : [];
      expect('25 paletas', archivos.length === 25, `hay ${archivos.length}`);
      const malas = archivos.filter((f) => {
        const p = JSON.parse(readFileSync(join(PALETAS, f), 'utf8')) as { value?: string; h?: unknown; s?: unknown; b?: unknown };
        return p.value !== f.replace(/\.json$/, '') || typeof p.h !== 'number' || typeof p.s !== 'string' || typeof p.b !== 'string';
      });
      expect('value = nombre y semillas h/s/b', malas.length === 0, `mal formadas: ${malas.join(', ')}`);
      expect('delfin está', archivos.includes('delfin.json'), 'falta delfin.json');
    },
  },
  {
    nombre: 'W-PAL-04 la ficha documenta el selector sin paletas quemadas',
    categoria: 'what',
    correr({ expect }) {
      const md = readFileSync(MD, 'utf8');
      expect('dice que no trae paletas propias', md.includes('No trae paletas propias'), 'la ficha no lo dice');
      expect('muestra la entrada con paletas', /data-iswc-plugin[\s\S]*"paletas": \[/.test(md), 'la ficha no muestra "paletas" en la entrada declarativa');
      expect('ya no promete las 25 por defecto', !md.includes('Default: las 25 del kit'), 'la ficha sigue diciendo que trae las 25');
    },
  },
]);
