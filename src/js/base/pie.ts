// @contexto INDICE.md · agents/skills/README.md
/**
 * pie.ts — el pie de las páginas de la LIB: la paleta y el modo.
 *
 * `<iswu-page-footer class="iswc-pie">` lo pone el build (`deno task build`) en TODAS las páginas (`view/**`, el
 * playground `view/demo/**` incluido). Aquí se define la etiqueta: pinta `<iswc-palette-selector>` y `<iswc-theme-toggle>`,
 * los componentes del kit (nada propio), y los CARGA por su tag. Va en el DOM de la página, sin shadow: la hoja es `pie.scss`
 * y la clase viene en el HTML, así que su caja se ve igual antes de que cargue este módulo.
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

/** El pie de la página: la paleta y el modo. */
class PageFooter extends HTMLElement {
  connectedCallback(): void {
    if (this.childElementCount) return;
    this.setAttribute('role', 'contentinfo');
    this.setAttribute('aria-label', 'Paleta y modo de la página');
    this.innerHTML = '<iswc-palette-selector scope="root" aria-label="Elegir paleta"></iswc-palette-selector><iswc-theme-toggle scope="root"></iswc-theme-toggle>';
  }
}
if (!customElements.get('iswu-page-footer')) customElements.define('iswu-page-footer', PageFooter);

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
