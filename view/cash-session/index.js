// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-cash';
  const ENTIDADES = [
    {
      plural: 'sesion_caja',
      singular: 'sesion_caja',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          turno: { type: 'string', length: 40 },
          caja: { type: 'string', length: 40 },
          estado: { type: 'string', length: 20 },
          efectivoInicial: { type: 'float' },
          efectivoContado: { type: 'float' },
          abiertoEn: { type: 'string', length: 40 },
          cerradoEn: { type: 'string', length: 40 },
        },
      },
    },
    {
      plural: 'movimiento_caja',
      singular: 'movimiento_caja',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          turnoId: { type: 'string', length: 40 },
          tipo: { type: 'string', length: 20 },
          importe: { type: 'float' },
          nota: { type: 'string', length: 160 },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const MOVIMIENTOS = [
    { id: 'm1', turnoId: 'T-1', tipo: 'sale', importe: 80000, nota: 'Mesa 4' },
    { id: 'm2', turnoId: 'T-1', tipo: 'sale', importe: 45000, nota: 'Mesa 7' },
    { id: 'm3', turnoId: 'T-1', tipo: 'payment', importe: 40000, nota: 'Tarjeta' },
    { id: 'm4', turnoId: 'T-1', tipo: 'in', importe: 10000, nota: 'Cambio de turno' },
    { id: 'm5', turnoId: 'T-1', tipo: 'out', importe: 15000, nota: 'Proveedor' },
    { id: 'm6', turnoId: 'T-2', tipo: 'sale', importe: 60000, nota: 'Barra' },
  ];
  await motor.limpiar('movimiento_caja');
  await motor.limpiar('sesion_caja');
  for (const fila of MOVIMIENTOS) await motor.insertar('movimiento_caja', { ...fila });
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-cash-session');
  await L.observar();
  if (L?.load) await L.load('iswc-money-input');
  await customElements.whenDefined('iswc-cash-session');
  await customElements.whenDefined('iswc-money-input');
  const principal = document.querySelector('#principal');
  const esperar = async (turno, ms) => {
    const limite = Date.now() + ms;
    while (Date.now() < limite) {
      if (turno.turnMovements.length > 0) return true;
      await new Promise((r) => setTimeout(r, 50));
    }
    return false;
  };
  await esperar(principal, 8000);
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const turno of document.querySelectorAll('iswc-cash-session')) {
    turno.addEventListener('iswc-cash-open', (e) => {
      const detalle = e.detail;
      anotar(`abierto: ${detalle.shift} · inicial ${detalle.opening}`);
    });
    turno.addEventListener('iswc-cash-close-x', (e) => {
      const detalle = e.detail;
      anotar(`cierre X: ${detalle.shift} · esperado ${detalle.summary.expected} · diferencia ${detalle.summary.difference}`);
    });
    turno.addEventListener('iswc-cash-close-z', (e) => {
      const detalle = e.detail;
      anotar(`cierre Z: ${detalle.shift} · cajas ${detalle.registers.length}`);
    });
    turno.addEventListener('iswc-cash-blocked', (e) => {
      anotar(`bloqueado: ${e.detail.reason}`);
    });
  }
  globalThis.baseCaja = BASE;
  globalThis.movimientosCaja = MOVIMIENTOS;
  globalThis.leerSesionesCaja = async () => await motor.listar('sesion_caja');
  globalThis.leerMovimientosCaja = async () => await motor.listar('movimiento_caja');
  globalThis.reiniciarCaja = async () => {
    await motor.limpiar('movimiento_caja');
    await motor.limpiar('sesion_caja');
    for (const fila of MOVIMIENTOS) await motor.insertar('movimiento_caja', { ...fila });
    const turno = document.querySelector('#principal');
    turno.status = 'closed';
    turno.opening = 50000;
    turno.counted = 0;
    turno.solicitarRender();
  };
  document.documentElement.dataset.cashSessionReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
