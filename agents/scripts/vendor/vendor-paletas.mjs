// @contexto INDICE.md · agents/skills/README.md
// vendor-paletas.mjs — publica las 25 paletas del kit como paletas de ESTE plugin: trae `src/styles/palettes.json`
// del kit AL PIN de deno.json y las escribe, en el orden del kit, en `src/palettes.json` (un array; copia exacta: el
// registro del kit solo acepta republicar una paleta suya con sus mismas semillas) y a continuación las propias de
// `src/palettes-uikit.json`. `construirApp` lo copia a
// `dist/cdn/palettes.json` (con su hash en `plugin.json → hashes`); la página elige cuáles registra en su entrada
// declarativa (`"paletas": [...]`).
// `deno task vendor:paletas` (corre dentro de `deno task build`).
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PREFIJO } from '../../../src/js/kit-tags.ts';

const raiz = join(import.meta.dirname, '..', '..', '..');
const ORIGEN = 'src/styles/palettes.json';
const CHECKOUTS = [
  process.env.ISWC_KIT_REPO,
  '/root/work/transversales/iswc-full/base/is-webcomponents',
  'D:/VPS/transversales/iswc-full/base/is-webcomponents',
].filter(Boolean);

/** SHA del kit al que apunta el pin de deno.json. */
function pinDelKit() {
  const deno = JSON.parse(readFileSync(join(raiz, 'deno.json'), 'utf8'));
  const m = /is-webcomponents@([0-9a-f]{40})\//.exec(deno.imports['@jeff-aporta/iswc-base/']);
  if (!m) throw new Error('vendor-paletas: deno.json sin pin de 40 hex en @jeff-aporta/iswc-base/');
  return m[1];
}

/** El JSON del kit: primero el CDN (pin por SHA); sin red, el checkout local al MISMO commit. */
async function paletasDelKit(sha) {
  try {
    const r = await fetch(`https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@${sha}/${ORIGEN}`);
    if (r.ok) return await r.json();
  } catch { /* sin red: checkout local */ }
  for (const dir of CHECKOUTS) {
    try {
      const out = await new Deno.Command('git', { args: ['-C', dir, 'show', `${sha}:${ORIGEN}`], stdout: 'piped', stderr: 'null' }).output();
      if (out.success && out.stdout.length) return JSON.parse(new TextDecoder().decode(out.stdout));
    } catch { /* siguiente */ }
  }
  throw new Error(`vendor-paletas: no se pudo traer ${ORIGEN} del kit @${sha.slice(0, 8)} (ni CDN ni checkout)`);
}

const sha = pinDelKit();
const paletas = await paletasDelKit(sha);
if (!Array.isArray(paletas) || !paletas.length) throw new Error('vendor-paletas: palettes.json del kit vacío');
// Las paletas PROPIAS del plugin (con su `init` y sus variantes) van tras las 25 del kit.
let propias = [];
try {
  propias = JSON.parse(readFileSync(join(raiz, 'src', 'palettes-uikit.json'), 'utf8'));
} catch { /* sin paletas propias */ }
// El `value` de cada paleta propia empieza por el PREFIJO del plugin (`plugin.json → prefijo`): el loader
// rechaza el archivo entero si alguna no lo cumple («la paleta X debe empezar por <prefijo>-»), así que sin
// este aviso el fallo sale en el navegador, con el selector en blanco.
const prefijo = `${PREFIJO}-`;
const delKit = new Set(paletas.map((p) => p.value));
const ajenas = propias.filter((p) => !String(p.value ?? '').startsWith(prefijo) && !delKit.has(p.value)).map((p) => p.value);
if (ajenas.length) {
  throw new Error(`vendor-paletas: las paletas propias ${ajenas.join(', ')} no empiezan por ${prefijo} (el prefijo del plugin)`);
}
writeFileSync(join(raiz, 'src', 'palettes.json'), `${JSON.stringify([...paletas, ...propias], null, 2)}\n`);
// Sin restos del formato viejo (un archivo por paleta).
rmSync(join(raiz, 'src', 'palettes'), { recursive: true, force: true });
console.log(`vendor-paletas: ${paletas.length} paletas del kit @${sha.slice(0, 8)} + ${propias.length} propias → src/palettes.json`);
