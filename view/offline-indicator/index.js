// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-conexion';
  const COLUMNAS = {
    id: { type: 'string', pk: true, length: 40 },
    estado: { type: 'string', length: 20 },
    pendientes: { type: 'int' },
    actualizado: { type: 'string', length: 40 },
  };
  const ENTIDADES = [{ plural: 'conexion', singular: 'conexion', schema: { columns: { ...COLUMNAS } } }];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const BASE_PROPIO = 'iswc-demo-conexion-prop';
  const motorPropio = crearMotorNavegador({ base: BASE_PROPIO, entidades: ENTIDADES });
  await motorPropio.abrir();
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const el of document.querySelectorAll('iswc-offline-indicator')) {
    el.addEventListener('iswc-offline-change', (e) => {
      anotar(`cambio: estado=${e.detail.estado} pendientes=${e.detail.pendientes} riesgo=${e.detail.riesgo}`);
    });
    el.addEventListener('iswc-offline-load', (e) => {
      anotar(`carga: estado=${e.detail.estado} pendientes=${e.detail.pendientes} riesgo=${e.detail.riesgo}`);
    });
  }
  await motor.limpiar('conexion');
  await motorPropio.limpiar('conexion');
  await motor.insertar('conexion', {
    id: 'actual',
    estado: 'offline',
    pendientes: 3,
    actualizado: new Date().toISOString().slice(0, 19),
  });
  const L = globalThis.iswcLoader;
  if (L?.load) {
  await L.cargarDeclarativos();
    await L.load('iswc-offline-indicator');
    await L.observar();
  }
  await customElements.whenDefined('iswc-offline-indicator');
  for (const el of document.querySelectorAll('iswc-offline-indicator')) {
    await el.actualizacionCompleta;
  }
  globalThis.baseConexion = BASE;
  globalThis.leerConexionDemo = async () => await motor.listar('conexion');
  globalThis.leerConexionPropiaDemo = async () => await motorPropio.listar('conexion');
  document.documentElement.dataset.offlineIndicatorReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
