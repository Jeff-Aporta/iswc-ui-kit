// @contexto INDICE.md · agents/skills/README.md
// palette-selector.test.ts — el selector de paletas NO trae paletas quemadas: lista las que registran los plugins
// declarados (o un catálogo propio en `palettes`). Las 25 del kit las publica ESTE plugin como paletas suyas.
//
//   W-PAL-01  el componente no importa ni arma la lista del kit (sin PALETTES / paletteSeeds / DEFAULT_PALETTES)
//   W-PAL-02  sin `palettes` propio la lista es solo la de los plugins (`paletasExternas()`)
//   W-PAL-03  `src/palettes.json` = las 25 del kit (copia exacta, mismo orden, al pin) + las propias de `src/palettes-uikit.json`
//   W-PAL-05  tras el build, `dist/cdn/palettes.json` existe y `plugin.json` trae su hash y no la clave `paletas`
//   W-PAL-04  la ficha .md dice que no hay paletas quemadas y muestra la entrada declarativa con `paletas`
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';

const RAIZ = Deno.cwd();
const TS = join(RAIZ, 'src/js/components/iswu/feedback/palette-selector.ts');
const MD = join(RAIZ, 'src/js/components/iswu/feedback/palette-selector.md');
const PALETAS = join(RAIZ, 'src/palettes.json');
const DIST = join(RAIZ, 'dist/cdn');

/** SHA del kit al que apunta el pin de deno.json. */
function pinDelKit(): string {
  const deno = JSON.parse(readFileSync(join(RAIZ, 'deno.json'), 'utf8')) as { imports: Record<string, string> };
  const m = /is-webcomponents@([0-9a-f]{40})\//.exec(deno.imports['@jeff-aporta/iswc-base/'] ?? '');
  if (!m) throw new Error('deno.json sin pin de 40 hex en @jeff-aporta/iswc-base/');
  return m[1]!;
}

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
    nombre: 'W-PAL-03 src/palettes.json son las 25 del kit (copia exacta) mas las propias',
    categoria: 'what',
    async correr({ expect }) {
      expect('existe src/palettes.json', existsSync(PALETAS), 'falta src/palettes.json (deno task vendor:paletas)');
      expect('no queda src/palettes/', !existsSync(join(RAIZ, 'src/palettes')), 'sobra la carpeta src/palettes/ del formato viejo');
      const todas = JSON.parse(readFileSync(PALETAS, 'utf8')) as { value?: string; h?: unknown; s?: unknown; b?: unknown }[];
      const suyas = JSON.parse(readFileSync(join(RAIZ, 'src/palettes-uikit.json'), 'utf8')) as unknown[];
      expect('es un array de 25 + las propias', Array.isArray(todas) && todas.length === 25 + suyas.length, `hay ${Array.isArray(todas) ? todas.length : 'un valor que no es array'}`);
      const propias = Array.isArray(todas) ? todas.slice(0, 25) : todas;
      const malas = todas.filter((p) => typeof p.value !== 'string' || typeof p.h !== 'number' || typeof p.s !== 'string' || typeof p.b !== 'string');
      expect('value y semillas h/s/b', malas.length === 0, `mal formadas: ${malas.map((p) => p.value).join(', ')}`);
      expect('delfin está', propias.some((p) => p.value === 'delfin'), 'falta delfin');
      const sha = pinDelKit();
      let kit: unknown = null;
      try {
        const r = await fetch(`https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@${sha}/src/styles/palettes.json`);
        if (r.ok) kit = await r.json();
      } catch { /* sin red */ }
      expect('el kit al pin responde', kit !== null, `no se pudo traer src/styles/palettes.json del kit @${sha.slice(0, 8)}`);
      expect('copia exacta del kit, mismo orden', JSON.stringify(propias) === JSON.stringify(kit), 'src/palettes.json difiere del kit al pin (deno task vendor:paletas)');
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
  {
    nombre: 'W-PAL-05 el build publica dist/cdn/palettes.json con su hash y sin la clave paletas',
    categoria: 'what',
    correr({ expect }) {
      expect('existe dist/cdn/palettes.json', existsSync(join(DIST, 'palettes.json')), 'falta dist/cdn/palettes.json (deno task build)');
      const plugin = JSON.parse(readFileSync(join(DIST, 'plugin.json'), 'utf8')) as { hashes?: Record<string, string>; paletas?: unknown };
      expect('plugin.json trae hashes["palettes.json"]', typeof plugin.hashes?.['palettes.json'] === 'string', 'falta el hash de palettes.json');
      expect('plugin.json no trae la clave "paletas"', !('paletas' in plugin), 'plugin.json sigue listando paletas');
    },
  },
]);
