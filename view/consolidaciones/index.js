// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const L = globalThis.iswcLoader;
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 6000);
try {
  const { KIT_TAGS } = await import('../../dist/cdn/js/kit-tags.min.mjs?v=w8ds53');
  await L.cargarDeclarativos();
  await L.load(...KIT_TAGS, 'iswc-pagination', 'iswc-pager', 'iswc-progress-ring', 'iswc-progress-bar', 'iswc-avatar', 'iswc-person');
  await L.observar();
  for (const tag of ['iswc-pagination', 'iswc-pager', 'iswc-progress-ring', 'iswc-progress-bar', 'iswc-avatar', 'iswc-person']) await customElements.whenDefined(tag);
  document.documentElement.dataset.consolidacionesListo = '1';
} catch (e) {
  document.documentElement.dataset.consolidacionesError = String(e && e.message ? e.message : e);
} finally {
  clearTimeout(watchdog);
  listo();
}
