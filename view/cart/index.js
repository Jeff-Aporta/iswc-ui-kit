// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-cart';
  const COLUMNAS = {
    id: { type: 'string', pk: true, length: 40 },
    productoId: { type: 'string', length: 40 },
    nombre: { type: 'string', length: 80 },
    precio: { type: 'float' },
    cantidad: { type: 'int' },
    nota: { type: 'string', length: 160 },
    descuento: { type: 'float' },
  };
  const ENTIDADES = [
    { plural: 'lineas', singular: 'linea', schema: { columns: { ...COLUMNAS } } },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const LINEAS = [
    { id: 'l1', productoId: 'p1', nombre: 'Bandeja de mariscos', precio: 32000, cantidad: 1, nota: '', descuento: 0 },
    { id: 'l2', productoId: 'p2', nombre: 'Lomo a la parrilla', precio: 28000, cantidad: 2, nota: 'sin cebolla', descuento: 5000 },
    { id: 'l3', productoId: 'p6', nombre: 'Limonada de la casa', precio: 8000, cantidad: 3, nota: '', descuento: 0 },
  ];
  const sembradas = await motor.listar('lineas');
  if (!sembradas.length) {
    for (const fila of LINEAS) {
      await motor.insertar('lineas', { ...fila });
    }
  }
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-cart');
  await L.observar();
  await customElements.whenDefined('iswc-cart');
  const principal = document.querySelector('#principal');
  const esperarLineas = async (carrito, cantidad, ms) => {
    const limite = Date.now() + ms;
    while (Date.now() < limite) {
      if (carrito.lineasDelCarrito.length >= cantidad) return true;
      await new Promise((r) => setTimeout(r, 50));
    }
    return false;
  };
  await esperarLineas(principal, LINEAS.length, 8000);
  await principal.actualizacionCompleta;
  const lectura = document.querySelector('#lectura');
  lectura.lineas = LINEAS.map((f) => ({
    id: f.id,
    productoId: f.productoId,
    nombre: f.nombre,
    precio: f.precio,
    cantidad: f.cantidad,
    nota: f.nota,
    descuento: f.descuento,
  }));
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const carrito of document.querySelectorAll('iswc-cart')) {
    carrito.addEventListener('iswc-cart-change', (e) => {
      anotar(`${e.detail.accion}: ${e.detail.totales.lineas} líneas · total ${e.detail.totales.total}`);
    });
  }
  globalThis.baseCarrito = BASE;
  globalThis.lineasCarrito = LINEAS;
  globalThis.leerLineasCarrito = async () => await motor.listar('lineas');
  globalThis.reiniciarCarrito = async () => {
    const carrito = document.querySelector('#principal');
    await carrito.limpiar();
    for (const fila of LINEAS) {
      carrito.anadir({
        id: fila.id,
        productoId: fila.productoId,
        nombre: fila.nombre,
        precio: fila.precio,
        cantidad: fila.cantidad,
        nota: fila.nota,
        descuento: fila.descuento,
      });
    }
    await carrito.actualizacionCompleta;
  };
  document.documentElement.dataset.cartReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
