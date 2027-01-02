// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const L = globalThis.iswcLoader;
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 6000);
try {
  const { KIT_TAGS } = await import('../../dist/cdn/js/kit-tags.min.mjs?v=vbo8hm');
  await L.cargarDeclarativos();
  await L.load(...KIT_TAGS, 'iswc-button', 'iswc-select', 'iswc-dropdown', 'iswc-tooltip', 'iswc-popover');
  await L.observar();
  document.documentElement.dataset.desplegablesListo = '1';
} catch (e) {
  document.documentElement.dataset.desplegablesError = String(e && e.message ? e.message : e);
} finally {
  clearTimeout(watchdog);
  listo();
}
