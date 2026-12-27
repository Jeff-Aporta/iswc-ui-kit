// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const L = globalThis.iswcLoader;
  if (L?.load) {
  await L.cargarDeclarativos();
    await L.load('iswc-date-range-picker', 'iswc-palette-selector', 'iswc-theme-toggle');
    await L.observar();
  }
  await customElements.whenDefined('iswc-date-range-picker');
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const pieza of document.querySelectorAll('iswc-date-range-picker')) {
    pieza.addEventListener('iswc-change', (e) => {
      anotar(`${pieza.id || 'rango'}: ${e.detail.start || '—'} → ${e.detail.end || '—'}`);
    });
    pieza.addEventListener('iswc-month-change', (e) => {
      anotar(`${pieza.id || 'rango'}: mes a la vista ${e.detail.month}`);
    });
  }
  document.documentElement.dataset.dateRangePickerReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
