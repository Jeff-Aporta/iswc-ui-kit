// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-adaptive-menu');
  await L.observar();
  const eventos = [];
  for (const pieza of document.querySelectorAll('iswc-adaptive-menu')) {
    pieza.addEventListener('iswc-adaptive-mode', (e) => {
      eventos.push({ id: pieza.getAttribute('id'), mode: e.detail.mode });
      const registro = document.getElementById('registro');
      const li = document.createElement('li');
      li.textContent = `${pieza.getAttribute('id')}: modo ${e.detail.mode}`;
      registro.prepend(li);
    });
  }
  globalThis.eventosMenu = eventos;
  document.documentElement.dataset.menuReady = '1';
  listo();
} catch (error) {
  document.getElementById('error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
