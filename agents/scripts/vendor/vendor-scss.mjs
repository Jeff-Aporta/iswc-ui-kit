// @contexto INDICE.md · agents/skills/README.md
// vendor-scss.mjs — trae del kit, AL PIN de deno.json, los parciales SCSS que usan los componentes (`@use 'kit'`,
// `@use 'diagram-kit'`) a `.cache/iswc-base/scss/` (gitignored: se regenera, no se versiona). Consumo por CDN con SHA (jsDelivr), nunca rutas locales entre repos.
// `deno task vendor:scss` (lo mueve `deno task pin` junto con el resto del vendor).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/**
 * El parcial puede venir de dos sitios, en este orden: el CDN (la fuente normal, con el pin por SHA) o el
 * checkout local del kit AL MISMO pin (cuando la maquina no tiene salida: el contenido es el del commit
 * exacto, no una copia). El checkout se busca en `ISWC_KIT_REPO` y, si no esta, en la ruta habitual del
 * ecosistema. Si no hay red ni checkout, el script falla (no se vendoriza a medias).
 */
const CHECKOUTS = [
  process.env.ISWC_KIT_REPO,
  '/root/work/transversales/iswc-full/base/is-webcomponents',
  'D:/VPS/transversales/iswc-full/base/is-webcomponents',
].filter(Boolean);

/** El parcial en el checkout local, al pin exacto (vacio si no esta). */
async function parcialLocal(repo, sha, origen) {
  for (const dir of CHECKOUTS) {
    try {
      const r = await new Deno.Command('git', {
        args: ['-C', dir, 'show', `${sha}:${origen}`],
        stdout: 'piped',
        stderr: 'null',
      }).output();
      if (r.success && r.stdout.length) return new TextDecoder().decode(r.stdout);
    } catch {
      /* sin git o sin el checkout: se prueba el siguiente */
    }
  }
  return '';
}

const RAIZ = join(import.meta.dirname, '..', '..', '..');
const deno = JSON.parse(readFileSync(join(RAIZ, 'deno.json'), 'utf8'));
const m = String(deno.imports?.['@jeff-aporta/iswc-base/'] ?? '').match(/gh\/([^/]+\/[^@/]+)@([0-9a-f]{40})\//);
if (!m) throw new Error('vendor-scss: deno.json no trae el alias @jeff-aporta/iswc-base/ con repo@sha40');
const [, repo, sha] = m;
// origen en el kit → destino bajo .cache/iswc-base/scss/
const ARCHIVOS = {
  'src/styles/_kit.scss': '_kit.scss',
  'src/styles/kit/_familias.scss': 'kit/_familias.scss',
  'src/styles/kit/_funciones.scss': 'kit/_funciones.scss',
  'src/styles/kit/_mixins.scss': 'kit/_mixins.scss',
  // Los componentes de un dominio usan tambien '@use \'mixins\'' (los mixins de superficie, p. ej. 'papel').
  'src/styles/_mixins.scss': 'mixins.scss',
  'src/core/diagram-kit.scss': 'diagram-kit.scss',
  // Los componentes que se mueven a una LIB usan tambien parciales del nucleo (`@use '../../core/popover-panel'`):
  // el que se va a la LIB reescribe ese `@use` al nombre vendorizado (`@use 'popover-panel'`).
  'src/core/popover-panel.scss': 'popover-panel.scss',
  'src/core/modal-chrome.scss': 'modal-chrome.scss',
  'src/core/focus-ring.scss': 'focus-ring.scss',
};
const sello = new Date().toISOString();
let deCaché = 0;
for (const [origen, destino] of Object.entries(ARCHIVOS)) {
  const salida = join(RAIZ, '.cache', 'iswc-base', 'scss', destino);
  // El parcial de un SHA es inmutable: si la caché ya lo tiene de ESE pin, no se vuelve a bajar (y el build
  // sigue funcionando sin red). Con otro pin, se vuelve a traer.
  try {
    const cabecera = readFileSync(salida, 'utf8').split('\n', 1)[0] ?? '';
    if (cabecera.includes(`${repo}@${sha}`)) {
      deCaché++;
      continue;
    }
  } catch {
    /* no hay caché: se trae */
  }
  const url = `https://cdn.jsdelivr.net/gh/${repo}@${sha}/${origen}`;
  let texto = '';
  try {
    const r = await fetch(url);
    if (r.ok) texto = await r.text();
  } catch {
    /* sin red: se va al checkout local */
  }
  if (!texto) texto = await parcialLocal(repo, sha, origen);
  if (!texto) throw new Error(`vendor-scss: no se pudo traer ${url} (sin red y sin checkout local del pin)`);
  // En la cache los parciales son vecinos: el `@use` relativo del kit pasa al nombre vendorizado.
  texto = texto.replace(/@use '(?:\.\.\/)+styles\/mixins'/g, "@use 'mixins'");
  mkdirSync(dirname(salida), { recursive: true });
  writeFileSync(salida, `// @vendor ${sello} ${repo}@${sha} ${origen}\n${texto}`);
}
console.log(`[vendor:scss] ${Object.keys(ARCHIVOS).length} parciales <- ${repo}@${sha.slice(0, 12)}${deCaché ? ` (${deCaché} de caché)` : ''}`);
