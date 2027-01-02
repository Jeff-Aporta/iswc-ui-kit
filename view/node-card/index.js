// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const GB = 2 ** 30;
  const ahora = Date.now();
  const EQUIPOS = [
    { v: 1, id: 'norte', name: 'Taller norte', icon: 'mdi:server', role: 'Cola de tareas', status: 'up', at: ahora - 12_000,
      active: { value: 4, limit: 4, label: 'obreros ocupados' },
      counters: [{ id: 'cola', label: 'en cola', value: 347 }, { id: 'hechas', label: 'realizadas', value: 676, of: 1043, hint: 'Desde el lunes' }],
      machine: { cores: 8, cpu: 97, ram: { used: 9.4 * GB, total: 16 * GB }, disk: { free: 22 * GB, total: 400 * GB } },
      notes: [{ text: 'Reloj sincronizado', tone: 'info' }, { text: 'Queda poco disco', tone: 'warn' }] },
    { v: 1, id: 'sur', name: 'Taller sur', icon: 'mdi:movie-open-outline', role: 'Dibujo de láminas', status: 'stale', at: ahora - 25 * 60_000,
      active: { value: 1, label: 'dibujándose' },
      counters: [{ id: 'prox', label: 'próximas', value: 6 }, { id: 'fin', label: 'terminadas', value: 18 }],
      machine: { cores: 4, cpu: 63, ram: { used: 7.5 * GB, total: 8 * GB } },
      notes: [] },
    { v: 1, id: 'patio', name: 'Equipo del patio con un nombre bastante largo', role: 'Respaldo', status: 'down', at: ahora - 3 * 3600_000, error: 'No contesta desde esta mañana', counters: [], notes: [{ text: 'Sin cupo en el proveedor', tone: 'bad' }] },
    { v: 1, id: 'mesa', name: 'Portátil', status: 'paused', counters: [{ id: 'cola', label: 'en cola', value: 0 }], notes: [] },
  ];
  const L = globalThis.iswcLoader;
  if (L?.load) {
    await L.cargarDeclarativos();
    for (const tag of ['iswc-node-card', 'iswc-theme-toggle']) await L.load(tag);
    await L.observar();
  }
  await customElements.whenDefined('iswc-node-card');
  for (const [destino, modo] of [['#normales', 'normal'], ['#compactas', 'compact']]) {
    for (const equipo of EQUIPOS) {
      const tarjeta = document.createElement('iswc-node-card');
      tarjeta.id = `${modo}-${equipo.id}`;
      tarjeta.mode = modo;
      tarjeta.node = equipo;
      document.querySelector(destino).append(tarjeta);
    }
  }
  document.documentElement.dataset.nodeCardReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
