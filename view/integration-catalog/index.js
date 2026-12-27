// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-integraciones';
  const COLUMNAS = {
    id: { type: 'string', pk: true, length: 40 },
    proveedor: { type: 'string', length: 60 },
    pais: { type: 'string', length: 8 },
    categoria: { type: 'string', length: 40 },
    estado: { type: 'string', length: 20 },
    descripcion: { type: 'string', length: 200 },
    version: { type: 'string', length: 20 },
    documentacion: { type: 'string', length: 200 },
    secret_ref: { type: 'string', length: 80 },
  };
  const ENTIDADES = [{ plural: 'integraciones', singular: 'integracion', schema: { columns: { ...COLUMNAS } } }];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const INTEGRACIONES = [
    {
      id: 'INT-01',
      proveedor: 'Rappi',
      pais: 'CO',
      categoria: 'delivery',
      estado: 'activa',
      descripcion: 'Pedidos de delivery a domicilio',
      version: '2.4',
      documentacion: 'https://developers.rappi.example',
      secret_ref: 'cred-rappi',
    },
    {
      id: 'INT-02',
      proveedor: 'Mercado Pago',
      pais: 'CO',
      categoria: 'pagos',
      estado: 'pendiente',
      descripcion: 'Cobros con tarjeta y PSE',
      version: '1.9',
      documentacion: '',
      secret_ref: 'cred-mp',
    },
    {
      id: 'INT-03',
      proveedor: 'Facturacion DIAN',
      pais: 'CO',
      categoria: 'facturacion',
      estado: 'error',
      descripcion: 'Facturacion electronica con la DIAN',
      version: '1.2',
      documentacion: '',
      secret_ref: 'cred-dian',
    },
    {
      id: 'INT-04',
      proveedor: 'Uber Eats',
      pais: 'MX',
      categoria: 'delivery',
      estado: 'activa',
      descripcion: 'Pedidos de delivery a domicilio',
      version: '3.1',
      documentacion: '',
      secret_ref: 'cred-uber',
    },
    {
      id: 'INT-05',
      proveedor: 'Clip',
      pais: 'MX',
      categoria: 'pagos',
      estado: 'pendiente',
      descripcion: 'Cobros con terminal y enlace',
      version: '2.0',
      documentacion: '',
      secret_ref: 'cred-clip',
    },
    {
      id: 'INT-06',
      proveedor: 'Contabilidad MX',
      pais: 'MX',
      categoria: 'contabilidad',
      estado: 'activa',
      descripcion: 'Polizas y reportes contables',
      version: '1.5',
      documentacion: '',
      secret_ref: 'cred-cont',
    },
  ];
  await motor.limpiar('integraciones');
  for (const fila of INTEGRACIONES) await motor.insertar('integraciones', { ...fila });
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const el of document.querySelectorAll('iswc-integration-catalog')) {
    el.addEventListener('iswc-integration-filter', (e) => {
      anotar(`filtra: pais=${e.detail.pais} categoria=${e.detail.categoria} estado=${e.detail.estado}`);
    });
    el.addEventListener('iswc-integration-select', (e) => {
      anotar(`elige: ${e.detail.integracion.proveedor} (${e.detail.integracion.pais})`);
    });
    el.addEventListener('iswc-integration-load', (e) => {
      anotar(`carga: ${e.detail.total}`);
    });
  }
  const L = globalThis.iswcLoader;
  if (L?.load) {
  await L.cargarDeclarativos();
    await L.load('iswc-integration-catalog');
    await L.observar();
  }
  await customElements.whenDefined('iswc-integration-catalog');
  for (const el of document.querySelectorAll('iswc-integration-catalog')) {
    await el.actualizacionCompleta;
  }
  globalThis.baseIntegraciones = BASE;
  globalThis.leerIntegracionesDemo = async () => await motor.listar('integraciones');
  document.documentElement.dataset.integrationCatalogReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
