// @contexto INDICE.md · agents/skills/README.md
/**
 * footer.ts — el pie de las páginas de la LIB: la paleta y el modo.
 *
 * El MARCADO del pie lo inyecta el build (`deno task build`) en TODAS las páginas (`view/**`, el
 * playground `view/demo/**` incluido): un `<footer>` con `<iswc-palette-selector>` y `<iswc-theme-toggle>`, los componentes
 * del kit (nada propio). Aquí solo se CARGAN esos dos componentes por su tag (el loader los trae)
 * y se avisa si el loader no está.
 *
 * Con `scope="root"` la paleta y el modo se escriben en `<html>`: cambia la página entera.
 */

const TAGS_FOOTER = ['iswc-palette-selector', 'iswc-theme-toggle'];

type LoaderLike = { load(...ids: string[]): Promise<unknown> };

/** El loader del kit (lo publica `core/loader.min.mjs` en `globalThis`). */
const loader = (): LoaderLike | null => {
  const g = globalThis as { iswcLoader?: LoaderLike };
  return g.iswcLoader ?? null;
};

const L = loader();

if (L?.load) {
  await L.load(...TAGS_FOOTER);
} else {
  console.warn('[pie] no hay loader del kit: los controles del pie no se cargan');
}
