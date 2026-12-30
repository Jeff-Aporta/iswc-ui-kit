// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-batch-bar', 'iswc-button');
  await L.observar();
  const log = document.getElementById('log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  const ACCIONES = [
    { id: 'mover', titulo: 'Mover', icono: 'mdi:folder-move-outline' },
    { id: 'abrir', titulo: 'Abrir', icono: 'mdi:open-in-new', maximo: 1 },
    { id: 'unir', titulo: 'Unir', icono: 'mdi:merge', minimo: 2 },
    { id: 'borrar', titulo: 'Borrar', icono: 'mdi:delete-outline' },
  ];
  for (const barra of document.querySelectorAll('iswc-batch-bar')) {
    barra.actions = ACCIONES;
    barra.addEventListener('iswc-batch-action', (e) => anotar(`acción: ${e.detail.id} · ${barra.count}`));
    barra.addEventListener('iswc-batch-release', () => {
      barra.count = 0;
      anotar('soltar');
    });
  }
  document.documentElement.dataset.batchBarReady = '1';
  listo();
} catch (error) {
  document.getElementById('error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
