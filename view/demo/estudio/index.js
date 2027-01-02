// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const L = globalThis.iswcLoader;
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 6000);
try {
  const { KIT_TAGS, VIEW_TAGS } = await import('../../../dist/cdn/js/kit-tags.min.mjs?v=1e7tku');
  await L.cargarDeclarativos();
  await L.load(...KIT_TAGS, ...VIEW_TAGS.estudio);
  await L.observar();
} finally {
  clearTimeout(watchdog);
  listo();
}
