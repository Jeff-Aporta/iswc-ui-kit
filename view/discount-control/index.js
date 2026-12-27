// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-descuentos';
  const COLUMNAS = {
    id: { type: 'string', pk: true, length: 40 },
    name: { type: 'string', length: 80 },
    type: { type: 'string', length: 20 },
    value: { type: 'float' },
    minAmount: { type: 'float' },
    active: { type: 'int' },
    applied: { type: 'int' },
  };
  const ENTIDADES = [{ plural: 'discounts', singular: 'discount', schema: { columns: { ...COLUMNAS } } }];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const DESCUENTOS = [
    { id: 'promo-casa', name: 'Promo de la casa', type: 'percent', value: 10 },
    { id: 'quince', name: 'Quince de delivery', type: 'amount', value: 15000 },
    { id: 'bienvenida', name: 'Bienvenida', type: 'percent', value: 20, minAmount: 200000 },
    { id: 'cerrada', name: 'Promo cerrada', type: 'percent', value: 50, active: 0 },
  ];
  const sembrados = await motor.listar('discounts');
  if (!sembrados.length) {
    for (const descuento of DESCUENTOS) {
      await motor.insertar('discounts', {
        id: descuento.id,
        name: descuento.name,
        type: descuento.type,
        value: descuento.value,
        minAmount: descuento.minAmount ?? null,
        active: descuento.active ?? 1,
        applied: 0,
      });
    }
  }
  const BASE_SIN_IMPORTE = 'iswc-demo-descuentos-sin-importe';
  const motorSin = crearMotorNavegador({ base: BASE_SIN_IMPORTE, entidades: ENTIDADES });
  await motorSin.abrir();
  const sembradosSin = await motorSin.listar('discounts');
  if (!sembradosSin.length) {
    for (const descuento of DESCUENTOS) {
      await motorSin.insertar('discounts', {
        id: descuento.id,
        name: descuento.name,
        type: descuento.type,
        value: descuento.value,
        minAmount: descuento.minAmount ?? null,
        active: descuento.active ?? 1,
        applied: 0,
      });
    }
  }
  const log = document.getElementById('log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-discount-control');
  await L.observar();
  const control = document.querySelector('#descuentos');
  control.addEventListener('iswc-discount-apply', (e) => {
    anotar(`aplicado: ${e.detail.name} · descuento=${e.detail.discount} · total=${e.detail.total}`);
  });
  control.addEventListener('iswc-discount-remove', (e) => {
    anotar(`quitado · total=${e.detail.total}`);
  });
  globalThis.baseDescuentos = BASE;
  globalThis.controlDescuentos = control;
  globalThis.descuentosDemo = DESCUENTOS;
  globalThis.leerDescuentosDemo = async () => await motor.listar('discounts');
  document.documentElement.dataset.discountControlReady = '1';
  listo();
} catch (error) {
  document.getElementById('error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
