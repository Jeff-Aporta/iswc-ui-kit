// @contexto INDICE.md · agents/skills/README.md
/**
 * build.ts — `deno task build` (después de `build:scss`): el conversor del kit `construirApp`, al MISMO SHA que el pin
 * (`deno task pin` mueve esta URL con el resto). `src/js/**` y `view/**` → `dist/cdn/*.min.mjs` con splitting, `boot.ts`
 * en IIFE, `?v=`, `deps.json`, registrador `iswuLoader.min.mjs` y el manifiesto de plugin `plugin.json`
 * (contrato `iswc-plugin/v1` de `iswcLoader.loadPlugin`).
 * Guía: skills/iswc-foundation/references/02-deno-y-build.md del kit.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { stop } from 'esbuild';
import { construirApp, vigilarApp } from 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@71727885caceb0839ba1fd0cdaf91347874e0fff/dist/cdn/build/construir-app.ts';
import { APP_TAGS, mapaRutas, PREFIJO, SHELL_CRITICO, tagsArranque, VIEW_TAGS } from '../js/kit-tags.ts';

// La ruta publicada de un tag (en `RUTAS`) no lleva extensión: aquí se pasa a su fuente `.ts`.
const fuente = (rel: string) => `${rel.startsWith('js/') ? `src/${rel}` : rel}.ts`;
// El módulo que el HTML importa al arrancar (`import('./dist/cdn/js/kit-tags.min.mjs')`).
const MODULO_ARRANQUE = 'src/js/kit-tags.ts';
// La vista «estudio» (absorbida de iswc-medios): los tags del kit que usa y los del plugin que pinta.
const VISTA_KIT = ['iswc-card', 'iswc-tag', 'iswc-icon'];
const VISTA_APP = ['iswm-estudio-medios', 'iswc-figure', 'iswc-person', 'iswc-qrcode'];
// Registradores de los plugins absorbidos (iswc-medios → iswm, iswc-views → iswv): alias del loader único.
const ALIAS_LOADERS = ['iswmLoader', 'iswvLoader'];
const raiz = join(import.meta.dirname!, '..', '..');
const version = (JSON.parse(Deno.readTextFileSync(join(raiz, 'deno.json'))) as { version?: string }).version ?? '0.1.0';

const opts = {
  raiz,
  prefijo: PREFIJO,
  planos: ['src/js/boot.ts'],
  tags: Object.fromEntries(Object.entries(mapaRutas()).map(([t, r]) => [t, fuente(r)])),
  html: [
    // La demo del plugin es la raíz (index.html): el shell compartido del kit (iswc-doc-demo + montarGaleria).
    { archivo: 'index.html', kit: [...SHELL_CRITICO], app: [...tagsArranque(), MODULO_ARRANQUE] },
    // La vista «estudio» y su demo: el shell de la vista y los componentes que pinta (del kit y del plugin).
    { archivo: 'view/estudio/index.html', kit: VISTA_KIT, app: [...VISTA_APP, MODULO_ARRANQUE] },
    { archivo: 'view/estudio/demo/index.html', kit: VISTA_KIT, app: [...VISTA_APP, MODULO_ARRANQUE] },
  ],
  // `registra`: los tags que publica la LIB y NO llevan su prefijo (los del kit: `iswc-*`). El loader del kit
  // los enruta con esta lista (protocolo 17, seccion 2.2). Se rellena sola: `APP_TAGS` es el registro de la LIB.
  plugin: { app: 'iswc-ui-kit', repo: 'Jeff-Aporta/iswc-ui-kit', titulo: 'Kit de interfaz ISWC', version, registra: [...APP_TAGS, ...Object.values(VIEW_TAGS).flat()] },
};

/**
 * Recursos que `construirApp` no empaqueta: la ficha `iswc-preview/v1` de cada componente (junto a su módulo) y el
 * manifiesto de la galería (tag → ficha CON su `?v=`), que es de donde la demo saca la ruta y el sello de cada ficha.
 */
function recursos(): void {
  for (const carpeta of ['src/js/components', 'view']) {
    const origen = join(raiz, carpeta);
    if (!existsSync(origen)) continue;
    const destino = join(raiz, 'dist/cdn', carpeta.replace(/^src\//, ''));
    for (const f of readdirSync(origen, { withFileTypes: true })) {
      if (!f.isDirectory()) continue;
      const de = join(origen, f.name);
      const a = join(destino, f.name);
      for (const g of readdirSync(de, { withFileTypes: true })) {
        if (!g.isFile() || !g.name.endsWith('.json')) continue;
        mkdirSync(a, { recursive: true });
        cpSync(join(de, g.name), join(a, g.name));
      }
    }
  }
  const manifiesto = join(raiz, 'view/demo/manifest.json');
  if (existsSync(manifiesto)) {
    mkdirSync(join(raiz, 'dist/cdn/view/demo'), { recursive: true });
    cpSync(manifiesto, join(raiz, 'dist/cdn/view/demo/manifest.json'));
  }
}

/**
 * Convención del kit «con `?v=` si el origen es mutable»: cada `file` de `view/demo/manifest.json` lleva el hash corto de su
 * contenido, así un JSON de vista cambiado nunca se sirve desde la caché del navegador.
 */
function sellarManifiesto(): void {
  const ruta = join(raiz, 'view/demo/manifest.json');
  if (!existsSync(ruta)) return;
  const lista = JSON.parse(readFileSync(ruta, 'utf8')) as { tag: string; file: string }[];
  for (const item of lista) {
    const limpio = item.file.replace(/\?v=.*$/, '');
    const destino = join(raiz, 'view/demo', limpio);
    if (!existsSync(destino)) continue;
    const hash = createHash('sha1').update(readFileSync(destino)).digest('hex').slice(0, 8);
    item.file = `${limpio}?v=${hash}`;
  }
  writeFileSync(ruta, JSON.stringify(lista, null, 2) + '\n');
}

/**
 * `zod` por URL absoluta en los modulos construidos: el navegador NO resuelve el specifier desnudo `zod` (lo resuelve
 * el import map de la pagina que carga el modulo). Se apunta al MISMO archivo del kit que usa el import map.
 */
function zodPorUrlAbsoluta(): void {
  const cfg = JSON.parse(readFileSync(join(raiz, 'deno.json'), 'utf8')) as { imports: Record<string, string> };
  const kit = cfg.imports['@jeff-aporta/iswc-base/'];
  if (!kit) throw new Error('build: deno.json no mapea @jeff-aporta/iswc-base/');
  const url = `${kit}lib/zod.min.mjs`;
  const modulosDe = (dir: string): string[] => {
    const out: string[] = [];
    const caminar = (d: string): void => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const p = join(d, e.name);
        if (e.isDirectory()) caminar(p);
        else if (e.name.endsWith('.mjs')) out.push(p);
      }
    };
    if (existsSync(dir)) caminar(dir);
    return out;
  };
  let n = 0;
  for (const modulo of modulosDe(join(raiz, 'dist/cdn'))) {
    const antes = readFileSync(modulo, 'utf8');
    const despues = antes.replace(/(\bfrom|\bimport)(["'])zod\2/g, `$1$2${url}$2`);
    if (despues === antes) continue;
    writeFileSync(modulo, despues);
    n++;
  }
  if (n) console.log(`[build] zod por URL absoluta en ${n} modulos (${url})`);
}

/**
 * Alias de los registradores de los plugins absorbidos: `<prefijoViejo>Loader.min.mjs` importa el loader único
 * (`iswuLoader.min.mjs`), que registra TODOS los tags (los de ui, medios y views), para que quien conserve el
 * nombre del loader viejo siga resolviendo sus tags.
 */
function aliasLoaders(): void {
  for (const alias of ALIAS_LOADERS) {
    writeFileSync(join(raiz, `dist/cdn/${alias}.min.mjs`), `import "./${PREFIJO}Loader.min.mjs";
`);
  }
}

sellarManifiesto();
await construirApp(opts);
recursos();
aliasLoaders();
zodPorUrlAbsoluta();
if (Deno.args.includes('--watch')) {
  await vigilarApp(opts, async () => {
    const r = await new Deno.Command(Deno.execPath(), { args: ['task', 'build:scss'], cwd: raiz }).output();
    recursos();
    aliasLoaders();
    zodPorUrlAbsoluta();
    return r;
  });
} else await stop();
