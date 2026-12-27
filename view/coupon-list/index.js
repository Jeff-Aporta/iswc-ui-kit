// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-crm';
  const ENTIDADES = [
    {
      plural: 'cupon',
      singular: 'cupon',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          codigo: { type: 'string', length: 60 },
          nombre: { type: 'string', length: 80 },
          tipo_descuento: { type: 'string', length: 20 },
          valor: { type: 'float' },
          vigencia_desde: { type: 'string', length: 40 },
          vigencia_hasta: { type: 'string', length: 40 },
          max_usos: { type: 'int' },
          usos: { type: 'int' },
          estado: { type: 'string', length: 20 },
          cliente_id: { type: 'string', length: 40 },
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
  const CUPONES = [
    {
      id: 'CUP-1',
      codigo: 'BIENVENIDA20',
      nombre: 'Bienvenida',
      tipo_descuento: 'porcentaje',
      valor: 20,
      vigencia_desde: '2026-12-01',
      vigencia_hasta: '2026-12-31',
      max_usos: 100,
      usos: 3,
      estado: 'activo',
    },
    {
      id: 'CUP-2',
      codigo: 'NAVIDAD50',
      nombre: 'Navidad',
      tipo_descuento: 'porcentaje',
      valor: 50,
      vigencia_desde: '2026-12-01',
      vigencia_hasta: '2026-12-25',
      max_usos: 50,
      usos: 50,
      estado: 'activo',
    },
    {
      id: 'CUP-3',
      codigo: 'VERANO15',
      nombre: 'Verano',
      tipo_descuento: 'porcentaje',
      valor: 15,
      vigencia_desde: '2026-06-01',
      vigencia_hasta: '2026-08-31',
      max_usos: 0,
      usos: 12,
      estado: 'activo',
    },
    {
      id: 'CUP-4',
      codigo: 'INVIERNO30',
      nombre: 'Invierno',
      tipo_descuento: 'monto',
      valor: 8000,
      vigencia_desde: '2026-12-20',
      vigencia_hasta: '2026-12-31',
      max_usos: 30,
      usos: 0,
      estado: 'activo',
    },
    {
      id: 'CUP-5',
      codigo: 'PAUSA10',
      nombre: 'Pausa',
      tipo_descuento: 'porcentaje',
      valor: 10,
      vigencia_desde: '2026-12-01',
      vigencia_hasta: '2026-12-31',
      max_usos: 40,
      usos: 1,
      estado: 'pausado',
    },
  ];
  const CANJES = [
    { id: 'CA-1', clienteId: 'CLI-1', cupon: 'BIENVENIDA20', fecha: '2026-12-10 10:00', valor: 2000, estado: 'canjeado' },
    { id: 'CA-2', clienteId: 'CLI-2', cupon: 'BIENVENIDA20', fecha: '2026-12-12 18:40', valor: 3500, estado: 'canjeado' },
    { id: 'CA-3', clienteId: 'CLI-3', cupon: 'NAVIDAD50', fecha: '2026-12-05 12:00', valor: 5000, estado: 'anulado' },
  ];
  await motor.limpiar('cupon');
  await motor.limpiar('canje');
  for (const fila of CUPONES) await motor.insertar('cupon', { ...fila });
  for (const fila of CANJES) await motor.insertar('canje', { ...fila });
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const el of document.querySelectorAll('iswc-coupon-list')) {
    el.addEventListener('iswc-coupon-list-load', (e) => {
      anotar(`carga: ${e.detail.total} cupones · ${e.detail.visibles} visibles · ${e.detail.canjes} canjes`);
    });
    el.addEventListener('iswc-coupon-list-filter', (e) => {
      anotar(`filtro: ${e.detail.estado || 'todos los estados'} · ${e.detail.busqueda || 'sin busqueda'} · ${e.detail.visibles} visibles`);
    });
    el.addEventListener('iswc-coupon-select', (e) => {
      anotar(`selecciona: ${e.detail.codigo} · ${e.detail.estado} · ${e.detail.usos} usos`);
    });
  }
  const L = globalThis.iswcLoader;
  if (L?.load) {
  await L.cargarDeclarativos();
    await L.load('iswc-coupon-list');
    await L.observar();
  }
  await customElements.whenDefined('iswc-coupon-list');
  const principal = document.querySelector('#principal');
  await principal.actualizacionCompleta;
  const props = document.querySelector('#props');
  props.coupons = [
    { id: 'CUP-9', codigo: 'PROP10', nombre: 'Solo propiedad', tipoDescuento: 'porcentaje', valor: 10, vigenciaDesde: '2026-12-01', vigenciaHasta: '2026-12-31', maxUsos: 20, usos: 2, estado: 'activo' },
  ];
  props.redemptions = [
    { id: 'CA-9', cupon: 'PROP10', clienteId: 'CLI-9', fecha: '2026-12-11 09:00', valor: 1500, estado: 'canjeado' },
  ];
  await props.actualizacionCompleta;
  const filtrado = document.querySelector('#filtrado');
  await filtrado.actualizacionCompleta;
  globalThis.baseCrm = BASE;
  globalThis.leerCupones = async () => await motor.listar('cupon');
  globalThis.leerCanjes = async () => await motor.listar('canje');
  document.documentElement.dataset.couponListReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
