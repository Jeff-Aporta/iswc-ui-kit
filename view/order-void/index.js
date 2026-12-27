// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-orden';
  const COLUMNAS = {
    id: { type: 'string', pk: true, length: 40 },
    orden: { type: 'string', length: 40 },
    motivo: { type: 'string', length: 600 },
    pagos: { type: 'string', length: 20000 },
    anuladaEn: { type: 'string', length: 40 },
  };
  const ENTIDADES = [{ plural: 'anulacion_orden', singular: 'anulacion_orden', schema: { columns: { ...COLUMNAS } } }];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const el of document.querySelectorAll('iswc-order-void')) {
    el.addEventListener('iswc-order-void', (e) => {
      anotar(`anulada: orden=${e.detail.orden} motivo="${e.detail.motivo}" pagos=${e.detail.pagos.length}`);
    });
    el.addEventListener('iswc-order-void-load', (e) => {
      anotar(`carga: orden=${e.detail.orden} anulada=${e.detail.anulada}`);
    });
    el.addEventListener('iswc-order-void-blocked', (e) => {
      anotar(`bloqueada: orden=${e.detail.orden} motivo="${e.detail.reason}"`);
    });
  }
  await motor.limpiar('anulacion_orden');
  await motor.insertar('anulacion_orden', {
    id: 'O-9',
    orden: 'O-9',
    motivo: 'Error en el cobro',
    pagos: JSON.stringify([{ id: 'p1', metodo: 'tarjeta', monto: 18500, estado: 'pendiente' }]),
    anuladaEn: new Date().toISOString(),
  });
  const L = globalThis.iswcLoader;
  if (L?.load) {
  await L.cargarDeclarativos();
    await L.load('iswc-order-void');
    await L.observar();
  }
  await customElements.whenDefined('iswc-order-void');
  for (const el of document.querySelectorAll('iswc-order-void')) {
    await el.actualizacionCompleta;
  }
  globalThis.baseOrdenesDemo = BASE;
  globalThis.leerAnulacionesDemo = async () => await motor.listar('anulacion_orden');
  document.documentElement.dataset.orderVoidReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
