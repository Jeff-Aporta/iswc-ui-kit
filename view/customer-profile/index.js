// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-crm';
  const ENTIDADES = [
    {
      plural: 'cliente',
      singular: 'cliente',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          nombre: { type: 'string', length: 80 },
          documento: { type: 'string', length: 40 },
          telefono: { type: 'string', length: 30 },
          correo: { type: 'string', length: 80 },
          grupo: { type: 'string', length: 60 },
          desde: { type: 'string', length: 40 },
        },
      },
    },
    {
      plural: 'orden',
      singular: 'orden',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          clienteId: { type: 'string', length: 40 },
          fecha: { type: 'string', length: 40 },
          total: { type: 'float' },
          estado: { type: 'string', length: 20 },
        },
      },
    },
    {
      plural: 'canje',
      singular: 'canje',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          clienteId: { type: 'string', length: 40 },
          cupon: { type: 'string', length: 60 },
          fecha: { type: 'string', length: 40 },
          valor: { type: 'float' },
          estado: { type: 'string', length: 20 },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  await motor.limpiar('cliente');
  await motor.limpiar('orden');
  await motor.limpiar('canje');
  await motor.insertar('cliente', {
    id: 'C-1',
    nombre: 'Ana Restrepo',
    documento: 'CC 1.234.567',
    telefono: '300 123 4567',
    correo: 'ana@correo.co',
    grupo: 'Frecuente',
    desde: '2026-02-11',
  });
  await motor.insertar('cliente', {
    id: 'C-2',
    nombre: 'Luis Vega',
    documento: 'CC 9.876.543',
    telefono: '310 222 3344',
    correo: 'luis@correo.co',
    grupo: 'Nuevo',
    desde: '2026-11-20',
  });
  await motor.insertar('orden', {
    id: 'O-3',
    clienteId: 'C-1',
    fecha: '2026-11-04',
    total: 180000,
    estado: 'pagada',
  });
  await motor.insertar('orden', {
    id: 'O-2',
    clienteId: 'C-1',
    fecha: '2026-09-20',
    total: 95000,
    estado: 'pagada',
  });
  await motor.insertar('orden', {
    id: 'O-1',
    clienteId: 'C-1',
    fecha: '2026-07-02',
    total: 40000,
    estado: 'anulada',
  });
  await motor.insertar('orden', {
    id: 'O-4',
    clienteId: 'C-2',
    fecha: '2026-11-22',
    total: 32000,
    estado: 'pagada',
  });
  await motor.insertar('canje', {
    id: 'R-2',
    clienteId: 'C-1',
    cupon: 'VERANO-2026',
    fecha: '2026-10-01',
    valor: 25000,
    estado: 'canjeado',
  });
  await motor.insertar('canje', {
    id: 'R-1',
    clienteId: 'C-1',
    cupon: 'INVIERNO-2026',
    fecha: '2026-08-15',
    valor: 15000,
    estado: 'anulado',
  });
  const L = globalThis.iswcLoader;
  if (L?.load) {
  await L.cargarDeclarativos();
    await L.load('iswc-customer-profile');
    await L.observar();
  }
  await customElements.whenDefined('iswc-customer-profile');
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const pieza of document.querySelectorAll('iswc-customer-profile')) {
    pieza.addEventListener('iswc-customer-load', (e) => {
      anotar(`cargado: ${e.detail.customer} · compras ${e.detail.orders} · canjes ${e.detail.redemptions} · valor ${e.detail.totalValue}`);
    });
    pieza.addEventListener('iswc-customer-order', (e) => {
      anotar(`compra: ${e.detail.id} · total ${e.detail.total}`);
    });
  }
  globalThis.baseCrm = BASE;
  globalThis.leerClientes = async () => await motor.listar('cliente');
  globalThis.leerOrdenes = async () => await motor.listar('orden');
  globalThis.leerCanjes = async () => await motor.listar('canje');
  const esperar = async (tiene, intentos = 80) => {
    for (let i = 0; i < intentos; i++) {
      const nodo = tiene();
      if (nodo) return nodo;
      await new Promise((r) => setTimeout(r, 50));
    }
    return null;
  };
  globalThis.esperarFicha = async (id) => await esperar(() => {
    const pieza = document.querySelector(id);
    const perfil = pieza?.profile;
    return perfil ? pieza : null;
  });
  document.documentElement.dataset.customerProfileReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
