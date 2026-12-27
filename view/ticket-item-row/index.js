// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-kds';
  const ENTIDADES = [
    {
      plural: 'comanda_items',
      singular: 'comanda_item',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          comandaId: { type: 'string', length: 40 },
          nombre: { type: 'string', length: 80 },
          cantidad: { type: 'int' },
          nota: { type: 'string', length: 160 },
          estacionId: { type: 'string', length: 40 },
          estado: { type: 'string', length: 20 },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const ITEMS = [
    { id: 'i1', comandaId: 'K-1042', nombre: 'Lomo a la parrilla', cantidad: 2, nota: 'Término medio, sin cebolla', estacionId: 'parrilla', estado: 'pendiente' },
    { id: 'i2', comandaId: 'K-1042', nombre: 'Papas fritas', cantidad: 1, nota: '', estacionId: 'fritos', estado: 'preparando' },
    { id: 'i3', comandaId: 'K-1043', nombre: 'Hamburguesa completa', cantidad: 1, nota: 'Sin queso', estacionId: 'parrilla', estado: 'listo' },
  ];
  await motor.limpiar('comanda_items');
  for (const fila of ITEMS) await motor.insertar('comanda_items', { ...fila });
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-ticket-item-row');
  await L.observar();
  await customElements.whenDefined('iswc-ticket-item-row');
  const principal = document.querySelector('#principal');
  const esperarLinea = async (linea, ms) => {
    const limite = Date.now() + ms;
    while (Date.now() < limite) {
      if (linea.lineaActual) return true;
      await new Promise((r) => setTimeout(r, 50));
    }
    return false;
  };
  await esperarLinea(principal, 8000);
  await principal.actualizacionCompleta;
  document.querySelector('#sin-acciones').editable = false;
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const fila of document.querySelectorAll('iswc-ticket-item-row')) {
    fila.addEventListener('iswc-ticket-item-load', (e) => {
      anotar(`carga: ${e.detail.id} · ${e.detail.estado}`);
    });
    fila.addEventListener('iswc-ticket-item-state', (e) => {
      anotar(`estado: ${e.detail.id} · ${e.detail.estado}`);
    });
  }
  globalThis.baseItemRow = BASE;
  globalThis.leerItemsItemRow = async () => await motor.listar('comanda_items');
  globalThis.sembrarItemRow = async (fila) => {
    await motor.insertar('comanda_items', { cantidad: 1, estado: 'pendiente', ...fila });
  };
  document.documentElement.dataset.ticketItemRowReady = '1';
  listo();
} catch (error) {
  document.getElementById('error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
