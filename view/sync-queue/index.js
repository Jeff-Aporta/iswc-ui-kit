// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-sync';
  const ENTIDADES = [
    {
      plural: 'sincronizacion',
      singular: 'sincronizacion',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          tipo: { type: 'string', length: 80 },
          destino: { type: 'string', length: 120 },
          estado: { type: 'string', length: 20 },
          intentos: { type: 'int' },
          error: { type: 'string', length: 200 },
          creado: { type: 'string', length: 40 },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const PENDIENTES = [
    {
      id: 'S-1',
      tipo: 'Pedido #12',
      destino: 'Servidor central',
      estado: 'pendiente',
      intentos: 0,
      error: '',
      creado: '2026-12-13 08:10',
    },
    {
      id: 'S-2',
      tipo: 'Cliente #3',
      destino: 'Servidor central',
      estado: 'pendiente',
      intentos: 0,
      error: '',
      creado: '2026-12-13 08:12',
    },
    {
      id: 'S-3',
      tipo: 'Cobro #7',
      destino: 'Pasarela de pagos',
      estado: 'error',
      intentos: 2,
      error: 'La pasarela no respondio',
      creado: '2026-12-13 08:15',
    },
  ];
  await motor.limpiar('sincronizacion');
  for (const fila of PENDIENTES) await motor.insertar('sincronizacion', { ...fila });
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const el of document.querySelectorAll('iswc-sync-queue')) {
    el.addEventListener('iswc-sync-load', (e) => {
      anotar(`carga: ${e.detail.total} pendientes · ${e.detail.reintentables} con error`);
    });
    el.addEventListener('iswc-sync-retry', (e) => {
      anotar(`reintento: ${e.detail.pendiente.id} · ${e.detail.pendiente.intentos} intentos · quedan ${e.detail.total}`);
    });
  }
  const L = globalThis.iswcLoader;
  if (L?.load) {
  await L.cargarDeclarativos();
    await L.load('iswc-sync-queue');
    await L.observar();
  }
  await customElements.whenDefined('iswc-sync-queue');
  const principal = document.querySelector('#principal');
  await principal.actualizacionCompleta;
  const props = document.querySelector('#props');
  props.pendientes = [
    { id: 'P-1', tipo: 'Factura #44', destino: 'DIAN', estado: 'error', intentos: 1, error: 'El servicio devolvio un error', creado: '2026-12-13 08:20' },
    { id: 'P-2', tipo: 'Mesa #5', destino: 'Servidor central', estado: 'pendiente', intentos: 0, error: '', creado: '2026-12-13 08:22' },
  ];
  await props.actualizacionCompleta;
  const vacio = document.querySelector('#vacio');
  await vacio.actualizacionCompleta;
  globalThis.baseSync = BASE;
  globalThis.leerPendientes = async () => await motor.listar('sincronizacion');
  globalThis.sembrarSync = async () => {
    await motor.limpiar('sincronizacion');
    for (const fila of PENDIENTES) await motor.insertar('sincronizacion', { ...fila });
  };
  document.documentElement.dataset.syncQueueReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
