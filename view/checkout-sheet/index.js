// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-checkout';
  const COLUMNAS = {
    id: { type: 'string', pk: true, length: 40 },
    metodo: { type: 'string', length: 40 },
    descuento: { type: 'float' },
    propina: { type: 'float' },
    propinaPorcentaje: { type: 'float' },
  };
  const ENTIDADES = [
    { plural: 'cobros', singular: 'cobro', schema: { columns: { ...COLUMNAS } } },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const sembradas = await motor.listar('cobros');
  if (!sembradas.length) {
    await motor.insertar('cobros', { id: 'estado', metodo: 'efectivo', descuento: 0, propina: 0, propinaPorcentaje: 0 });
  }
  const L = globalThis.iswcLoader;
  if (L?.load) {
  await L.cargarDeclarativos();
    await L.load('iswc-checkout-sheet');
    await L.observar();
    await L.load('iswc-money-input');
    await L.load('iswc-tips-input');
  }
  await customElements.whenDefined('iswc-checkout-sheet');
  await customElements.whenDefined('iswc-money-input');
  await customElements.whenDefined('iswc-tips-input');
  const principal = document.querySelector('#principal');
  await principal.actualizacionCompleta;
  const esperarPintado = async () => {
    const limite = Date.now() + 8000;
    while (Date.now() < limite) {
      const sombra = principal.shadowRoot;
      if (sombra?.querySelector('.resumen')) return true;
      await new Promise((r) => setTimeout(r, 50));
    }
    return false;
  };
  await esperarPintado();
  await principal.actualizacionCompleta;
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  const ventana = globalThis;
  ventana.ultimoCambio = null;
  ventana.ultimoPago = null;
  for (const hoja of document.querySelectorAll('iswc-checkout-sheet')) {
    hoja.addEventListener('iswc-checkout-change', (e) => {
      ventana.ultimoCambio = e.detail;
      anotar(`cambio: ${e.detail.accion} · total ${e.detail.resumen.total}`);
    });
    hoja.addEventListener('iswc-checkout-pay', (e) => {
      ventana.ultimoPago = e.detail;
      anotar(`pago: ${e.detail.total} por ${e.detail.metodoNombre}`);
    });
  }
  globalThis.baseCobro = BASE;
  globalThis.leerCobro = async () => await motor.listar('cobros');
  globalThis.reiniciarCobro = async () => {
    principal.quitarDescuento();
    principal.setPropina(0);
    principal.setPropinaPorcentaje(0);
    principal.setMetodo('efectivo');
    await principal.actualizacionCompleta;
    ventana.ultimoCambio = null;
    ventana.ultimoPago = null;
  };
  document.documentElement.dataset.checkoutSheetReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
