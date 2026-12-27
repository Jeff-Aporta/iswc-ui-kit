// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-precios';
  const ENTIDADES = [
    {
      plural: 'precio_turno',
      singular: 'precio_turno',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          nombre: { type: 'string', length: 80 },
          ambito: { type: 'string', length: 20 },
          turno_id: { type: 'string', length: 40 },
          inicio: { type: 'string', length: 5 },
          fin: { type: 'string', length: 5 },
          modo: { type: 'string', length: 20 },
          valor: { type: 'float' },
          activo: { type: 'int' },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const REGLAS = [
    { id: 'P-HH', nombre: 'Happy hour', ambito: 'franja', turno_id: '', inicio: '16:00', fin: '18:00', modo: 'descuento', valor: 20, activo: 1 },
    { id: 'P-HH2', nombre: 'Happy hour largo', ambito: 'franja', turno_id: '', inicio: '17:00', fin: '19:00', modo: 'descuento', valor: 30, activo: 1 },
    { id: 'P-T1', nombre: 'Consumo del turno', ambito: 'turno', turno_id: 'T1', inicio: '', fin: '', modo: 'precio', valor: 45000, activo: 1 },
    { id: 'P-T1B', nombre: 'Consumo alternativo', ambito: 'turno', turno_id: 'T1', inicio: '', fin: '', modo: 'precio', valor: 42000, activo: 1 },
    { id: 'P-VIEJA', nombre: 'Regla ya vencida', ambito: 'franja', turno_id: '', inicio: '08:00', fin: '10:00', modo: 'descuento', valor: 5, activo: 0 },
  ];
  await motor.limpiar('precio_turno');
  for (const fila of REGLAS) await motor.insertar('precio_turno', { ...fila });
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const el of document.querySelectorAll('iswc-shift-prices')) {
    el.addEventListener('iswc-shift-price-load', (e) => {
      anotar(`carga: ${e.detail.rules} reglas · ${e.detail.overlaps} solapes`);
    });
    el.addEventListener('iswc-shift-price-overlap', (e) => {
      anotar(`solape: ${e.detail.overlaps}`);
    });
    el.addEventListener('iswc-shift-price-apply', (e) => {
      anotar(`aplica: ${e.detail.id} · ${e.detail.name} · total ${e.detail.total}`);
    });
    el.addEventListener('iswc-shift-price-remove', (e) => {
      anotar(`quita: total ${e.detail.total}`);
    });
  }
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-shift-prices');
  await L.observar();
  await customElements.whenDefined('iswc-shift-prices');
  const principal = document.querySelector('#principal');
  const esperarReglas = async (el, cantidad, ms) => {
    const limite = Date.now() + ms;
    while (Date.now() < limite) {
      if (el.ruleList.length >= cantidad) return true;
      await new Promise((r) => setTimeout(r, 50));
    }
    return false;
  };
  await esperarReglas(principal, 5, 8000);
  await principal.actualizacionCompleta;
  const props = document.querySelector('#props');
  props.rules = [
    { id: 'X-1', name: 'Precio de la mañana', scope: 'band', start: '06:00', end: '10:00', mode: 'discount', value: 15 },
    { id: 'X-2', name: 'Precio del turno', scope: 'shift', shift: 'T2', mode: 'price', value: 39000 },
  ];
  await props.actualizacionCompleta;
  globalThis.basePrecios = BASE;
  globalThis.leerReglasPrecio = async () => await motor.listar('precio_turno');
  document.documentElement.dataset.shiftPricesReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
