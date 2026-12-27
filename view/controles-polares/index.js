// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const L = globalThis.iswcLoader;
if (L?.load) {
  await L.cargarDeclarativos();
  await L.load('iswc-angle-dial', 'iswc-color-range');
  await L.observar();
}
document.documentElement.setAttribute('data-app-ready', '');
