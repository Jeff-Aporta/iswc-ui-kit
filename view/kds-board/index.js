// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-kds';
  const ENTIDADES = [
    {
      plural: 'estaciones',
      singular: 'estacion',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          nombre: { type: 'string', length: 60 },
          orden: { type: 'int' },
          avisoMinutos: { type: 'int' },
        },
      },
    },
    {
      plural: 'comandas',
      singular: 'comanda',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          mesa: { type: 'string', length: 40 },
          canal: { type: 'string', length: 40 },
          comensal: { type: 'string', length: 60 },
          nota: { type: 'string', length: 200 },
          estado: { type: 'string', length: 20 },
          prioridad: { type: 'string', length: 20 },
          enviadoEn: { type: 'string', length: 40 },
        },
      },
    },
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
  const ahora = Date.now();
  const hace = (minutos) => new Date(ahora - minutos * 60000).toISOString();
  const ESTACIONES = [
    { id: 'parrilla', nombre: 'Parrilla', orden: 1, avisoMinutos: 8 },
    { id: 'fritos', nombre: 'Fritos', orden: 2, avisoMinutos: 5 },
    { id: 'bebidas', nombre: 'Bebidas', orden: 3, avisoMinutos: 4 },
  ];
  const COMANDAS = [
    {
      id: 'K-1042',
      mesa: 'Mesa 7',
      canal: 'Salón',
      comensal: 'Ana',
      nota: 'La cuenta es al final de la cena',
      estado: 'pendiente',
      prioridad: 'normal',
      enviadoEn: hace(12),
    },
    {
      id: 'K-1043',
      mesa: 'Delivery',
      canal: 'Delivery',
      comensal: '',
      nota: '',
      estado: 'pendiente',
      prioridad: 'alta',
      enviadoEn: hace(2),
    },
    {
      id: 'K-1044',
      mesa: 'Mesa 2',
      canal: 'Salón',
      comensal: 'Luis',
      nota: '',
      estado: 'pendiente',
      prioridad: 'normal',
      enviadoEn: hace(1),
    },
  ];
  const ITEMS = [
    { id: 'i1', comandaId: 'K-1042', nombre: 'Lomo a la parrilla', cantidad: 2, nota: 'Término medio, sin cebolla', estacionId: 'parrilla', estado: 'pendiente' },
    { id: 'i2', comandaId: 'K-1042', nombre: 'Papas fritas', cantidad: 1, nota: '', estacionId: 'fritos', estado: 'pendiente' },
    { id: 'i3', comandaId: 'K-1042', nombre: 'Limonada de la casa', cantidad: 3, nota: '', estacionId: 'bebidas', estado: 'pendiente' },
    { id: 'i4', comandaId: 'K-1043', nombre: 'Hamburguesa completa', cantidad: 1, nota: 'Sin queso', estacionId: 'parrilla', estado: 'pendiente' },
    { id: 'i5', comandaId: 'K-1043', nombre: 'Papas fritas', cantidad: 1, nota: '', estacionId: 'fritos', estado: 'pendiente' },
    { id: 'i6', comandaId: 'K-1044', nombre: 'Arepa de queso', cantidad: 2, nota: 'Extra queso', estacionId: 'parrilla', estado: 'pendiente' },
  ];
  await motor.limpiar('comanda_items');
  await motor.limpiar('comandas');
  await motor.limpiar('estaciones');
  for (const fila of ESTACIONES) await motor.insertar('estaciones', { ...fila });
  for (const fila of COMANDAS) await motor.insertar('comandas', { ...fila });
  for (const fila of ITEMS) await motor.insertar('comanda_items', { ...fila });
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-kds-board');
  await L.observar();
  await customElements.whenDefined('iswc-kds-board');
  const principal = document.querySelector('#principal');
  const esperarTickets = async (tablero, cantidad, ms) => {
    const limite = Date.now() + ms;
    while (Date.now() < limite) {
      if (tablero.tickets.length >= cantidad) return true;
      await new Promise((r) => setTimeout(r, 50));
    }
    return false;
  };
  await esperarTickets(principal, 4, 8000);
  await principal.actualizacionCompleta;
  const props = document.querySelector('#props');
  props.stations = [
    { id: 'parrilla', name: 'Parrilla', order: 1, warningMinutes: 6 },
    { id: 'fritos', name: 'Fritos', order: 2, warningMinutes: 6 },
  ];
  props.orders = [
    { id: 'K-2000', table: 'Mesa 3', channel: 'Take away', guest: 'Rosa', priority: 'high', sentAt: new Date(Date.now() - 9 * 60000).toISOString() },
  ];
  props.items = [
    { id: 'p1', orderId: 'K-2000', name: 'Bandeja de mariscos', stationId: 'parrilla', quantity: 1, note: 'Al coco' },
    { id: 'p2', orderId: 'K-2000', name: 'Papas fritas', stationId: 'fritos', quantity: 1 },
  ];
  await props.actualizacionCompleta;
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const tablero of document.querySelectorAll('iswc-kds-board')) {
    tablero.addEventListener('iswc-kds-load', (e) => {
      anotar(`carga: ${e.detail.orders} comandas · ${e.detail.stations} estaciones`);
    });
    tablero.addEventListener('iswc-kds-ready', (e) => {
      anotar(`listo: ${e.detail.order} en ${e.detail.station} · ${e.detail.items} ítems`);
    });
    tablero.addEventListener('iswc-kds-bell', (e) => {
      anotar(`timbre: ${e.detail.station} · ${e.detail.order}`);
    });
    tablero.addEventListener('iswc-kds-alert', (e) => {
      anotar(`aviso: ${e.detail.order} en ${e.detail.station} · ${e.detail.minutes} min`);
    });
  }
  globalThis.baseKds = BASE;
  globalThis.leerComandasKds = async () => await motor.listar('comandas');
  globalThis.leerItemsKds = async () => await motor.listar('comanda_items');
  globalThis.sembrarComandaKds = async (fila) => {
    await motor.insertar('comandas', { estado: 'pendiente', prioridad: 'normal', ...fila });
    await motor.insertar('comanda_items', { cantidad: 1, estado: 'pendiente', ...fila.item });
  };
  document.documentElement.dataset.kdsBoardReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
