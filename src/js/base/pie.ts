// @contexto INDICE.md · agents/skills/README.md
/**
 * pie.ts — el pie de las páginas de la LIB: la paleta y el modo.
 *
 * El MARCADO del pie lo inyecta el build (`deno task build`) en TODAS las páginas (`view/**`, el
 * playground `view/demo/**` incluido): un `<footer>` con `<iswc-palette-selector>` y `<iswc-theme-toggle>`, los componentes
 * del kit (nada propio). Aquí solo se CARGAN esos dos componentes por su tag (el loader los trae)
 * y se avisa si el loader no está.
 *
 * Con `scope="root"` la paleta y el modo se escriben en `<html>`: cambia la página entera.
 *
 * El selector no trae paletas quemadas: en las páginas de la LIB lista las que publica ESTE plugin
 * (`dist/cdn/palettes.json`, las 25 del kit republicadas por `deno task vendor:paletas` desde `src/palettes.json`). Se las pasa como
 * catálogo (`palettes`) a cada selector de la página que no traiga uno propio, y las REGISTRA en el kit: sin su hoja de
 * semillas, elegir una paleta propia dejaba la página con la de por defecto.
 */
import { registrarPaletas } from '@jeff-aporta/iswc-base/styles/palette-registry.min.mjs';

const TAGS_PIE = ['iswc-palette-selector', 'iswc-theme-toggle'];

type LoaderLike = { load(...ids: string[]): Promise<unknown> };

/** El loader del kit (lo publica `core/loader.min.mjs` en `globalThis`). */
const loader = (): LoaderLike | null => {
  const g = globalThis as { iswcLoader?: LoaderLike };
  return g.iswcLoader ?? null;
};

const L = loader();

/** Las paletas que publica este plugin: `palettes.json` junto a `js/` (este módulo es `js/base/pie.min.mjs`). */
async function paletasDelPlugin(): Promise<Parameters<typeof registrarPaletas>[1]> {
  const r = await fetch(new URL('../../palettes.json', import.meta.url));
  if (!r.ok) throw new Error(`palettes.json HTTP ${r.status}`);
  return await r.json();
}

async function darPaletas(): Promise<void> {
  const selectores = [...document.querySelectorAll('iswc-palette-selector:not([palettes])')];
  if (!selectores.length) return;
  const paletas = await paletasDelPlugin();
  registrarPaletas('iswc-ui-kit', paletas);
  const lista = JSON.stringify(paletas);
  for (const el of selectores) el.setAttribute('palettes', lista);
}

if (L?.load) {
  await L.load(...TAGS_PIE);
  await darPaletas().catch((e: unknown) => console.warn('[pie] paletas del plugin:', e));
} else {
  console.warn('[pie] no hay loader del kit: los controles del pie no se cargan');
}
