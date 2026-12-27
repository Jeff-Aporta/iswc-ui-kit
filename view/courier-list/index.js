// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-courier';
  const ENTIDADES = [
    {
      plural: 'repartidor',
      singular: 'repartidor',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          nombre: { type: 'string', length: 60 },
          estado: { type: 'string', length: 20 },
          telefono: { type: 'string', length: 30 },
          zona: { type: 'string', length: 40 },
          carga: { type: 'int' },
          ultimoPunto: { type: 'string', length: 160 },
          ultimoPuntoEn: { type: 'string', length: 40 },
          entregas: { type: 'int' },
          nota: { type: 'string', length: 200 },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const ahora = Date.now();
  const hace = (minutos) => new Date(ahora - minutos * 60000).toISOString();
  const REPARTIDORES = [
    {
      id: 'R-1',
      nombre: 'Rosa',
      estado: 'libre',
      telefono: '310 555 0101',
      zona: 'Norte',
      carga: 2,
      ultimoPunto: 'Cra 45 # 12-30',
      ultimoPuntoEn: hace(12),
      entregas: 31,
      nota: '',
    },
    {
      id: 'R-2',
      nombre: 'Julián',
      estado: 'ocupado',
      telefono: '301 555 0202',
      zona: 'Sur',
      carga: 4,
      ultimoPunto: 'Av 6 # 30-20',
      ultimoPuntoEn: hace(40),
      entregas: 18,
      nota: '',
    },
    {
      id: 'R-3',
      nombre: 'Beto',
      estado: 'descanso',
      telefono: '320 555 0303',
      zona: 'Centro',
      carga: 0,
      ultimoPunto: 'Cra 10 # 22-04',
      ultimoPuntoEn: hace(75),
      entregas: 22,
      nota: 'Vuelve en 10 min',
    },
    {
      id: 'R-4',
      nombre: 'Nena',
      estado: 'fuera de línea',
      telefono: '315 555 0404',
      zona: 'Sur',
      carga: 0,
      ultimoPunto: '',
      ultimoPuntoEn: '',
      entregas: 9,
      nota: '',
    },
  ];
  await motor.limpiar('repartidor');
  for (const fila of REPARTIDORES) await motor.insertar('repartidor', { ...fila });
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-courier-list');
  await L.observar();
  await customElements.whenDefined('iswc-courier-list');
  const principal = document.querySelector('#principal');
  const esperarRepartidores = async (lista, cantidad, ms) => {
    const limite = Date.now() + ms;
    while (Date.now() < limite) {
      if (lista.couriersOfList.length >= cantidad) return true;
      await new Promise((r) => setTimeout(r, 50));
    }
    return false;
  };
  await esperarRepartidores(principal, 4, 8000);
  await principal.actualizacionCompleta;
  const props = document.querySelector('#props');
  props.couriers = [
    { id: 'P-1', name: 'Sara', state: 'available', zone: 'Norte', load: 1, lastPoint: 'Cra 3 # 9-33', lastPointAt: new Date(Date.now() - 5 * 60000).toISOString(), deliveries: 7 },
    { id: 'P-2', name: 'Tato', state: 'busy', zone: 'Centro', load: 3, lastPoint: 'Av 2 # 44-11', lastPointAt: new Date(Date.now() - 25 * 60000).toISOString(), deliveries: 12 },
  ];
  await props.actualizacionCompleta;
  const libres = document.querySelector('#libres');
  libres.couriers = [
    { id: 'L-1', name: 'Nora', state: 'available', zone: 'Sur', load: 0, deliveries: 2 },
    { id: 'L-2', name: 'Caro', state: 'busy', zone: 'Sur', load: 5, deliveries: 30 },
  ];
  await libres.actualizacionCompleta;
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const lista of document.querySelectorAll('iswc-courier-list')) {
    lista.addEventListener('iswc-courier-load', (e) => {
      anotar(`carga: ${e.detail.couriers} repartidores`);
    });
    lista.addEventListener('iswc-courier-select', (e) => {
      anotar(`elegido: ${e.detail.courier} · ${e.detail.state}`);
    });
  }
  globalThis.baseCourier = BASE;
  globalThis.leerRepartidores = async () => await motor.listar('repartidor');
  globalThis.sembrarRepartidor = async (fila) => {
    await motor.insertar('repartidor', {
      nombre: 'Nuevo',
      estado: 'libre',
      telefono: '',
      zona: '',
      carga: 0,
      ultimoPunto: '',
      ultimoPuntoEn: '',
      entregas: 0,
      nota: '',
      ...fila,
    });
  };
  document.documentElement.dataset.courierListReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
