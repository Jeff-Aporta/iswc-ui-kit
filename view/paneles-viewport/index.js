// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const L = globalThis.iswcLoader;
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 6000);
try {
  const { KIT_TAGS } = await import('../../dist/cdn/js/kit-tags.min.mjs?v=d343pm');
  await L.cargarDeclarativos();
  await L.load(...KIT_TAGS, 'iswc-select', 'iswc-context-menu', 'iswc-mega-menu', 'iswc-tooltip');
  await L.observar();
  document.documentElement.dataset.selectListo = '1';
} catch (e) {
  document.documentElement.dataset.selectError = String(e && e.message ? e.message : e);
} finally {
  clearTimeout(watchdog);
  listo();
}
