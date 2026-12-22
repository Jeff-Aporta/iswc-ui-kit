// @contexto INDICE.md · agents/skills/README.md
// vendor-paletas.mjs — publica las 25 paletas del kit como paletas de ESTE plugin: trae `src/styles/palettes.json`
// del kit AL PIN de deno.json y escribe una `src/palettes/<value>.json` por paleta (copia exacta: el registro del kit
// solo acepta republicar una paleta suya con sus mismas semillas). `construirApp` las copia a `dist/cdn/palettes/` y las
// declara en `plugin.json → paletas`; la página elige cuáles registra en su entrada declarativa (`"paletas": [...]`).
// `deno task vendor:paletas` (corre dentro de `deno task build`).
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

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
const carpeta = join(raiz, 'src', 'palettes');
mkdirSync(carpeta, { recursive: true });
// Sin restos: una paleta que el kit quitó deja de publicarse.
for (const f of readdirSync(carpeta)) if (f.endsWith('.json')) rmSync(join(carpeta, f));
for (const p of paletas) writeFileSync(join(carpeta, `${p.value}.json`), `${JSON.stringify(p, null, 2)}\n`);
console.log(`vendor-paletas: ${paletas.length} paletas del kit @${sha.slice(0, 8)} → src/palettes/`);
