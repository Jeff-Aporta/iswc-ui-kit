// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const rige = document.querySelector('#rige');
  const pintar = () => { rige.textContent = document.documentElement.dataset.motion ?? ''; };
  new MutationObserver(pintar).observe(document.documentElement, { attributeFilter: ['data-motion'] });
  pintar();
  const L = globalThis.iswcLoader;
  if (L?.load) {
    await L.cargarDeclarativos();
    for (const tag of ['iswc-motion-toggle', 'iswc-prefs-clear', 'iswc-theme-toggle']) await L.load(tag);
    await L.observar();
  }
  await customElements.whenDefined('iswc-motion-toggle');
  document.documentElement.dataset.motionToggleReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
