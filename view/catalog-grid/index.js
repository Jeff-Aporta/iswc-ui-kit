// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-catalog-grid');
  await L.observar();
  await customElements.whenDefined('iswc-catalog-grid');
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-catalog-grid';
  const COLUMNAS = {
    id: { type: 'string', pk: true, length: 40 },
    nombre: { type: 'string', length: 80 },
    categoria: { type: 'string', length: 60 },
    precio: { type: 'number', length: 20 },
    disponible: { type: 'number', length: 2 },
    descripcion: { type: 'string', length: 160 },
  };
  const ENTIDADES = [
    { plural: 'categorias', singular: 'categoria', schema: { columns: { ...COLUMNAS } } },
    { plural: 'productos', singular: 'producto', schema: { columns: { ...COLUMNAS } } },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const CATEGORIAS = [
    { id: 'c1', nombre: 'Entradas' },
    { id: 'c2', nombre: 'Platos' },
    { id: 'c3', nombre: 'Bebidas' },
  ];
  const PRODUCTOS = [
    { id: 'p1', nombre: 'Bandeja de mariscos', categoria: 'Entradas', precio: 32000, disponible: 1, descripcion: 'Camarones, calamar y pescado con arroz' },
    { id: 'p2', nombre: 'Empanadas de carne', categoria: 'Entradas', precio: 12000, disponible: 1, descripcion: 'Seis unidades' },
    { id: 'p3', nombre: 'Sopa de lentejas', categoria: 'Entradas', precio: 18000, disponible: 0, descripcion: 'Ya no queda' },
    { id: 'p4', nombre: 'Lomo a la parrilla', categoria: 'Platos', precio: 28000, disponible: 1, descripcion: 'Con guarnición' },
    { id: 'p5', nombre: 'Arroz con pollo', categoria: 'Platos', precio: 22000, disponible: 1, descripcion: 'Porción personal' },
    { id: 'p6', nombre: 'Limonada de la casa', categoria: 'Bebidas', precio: 8000, disponible: 1, descripcion: 'Botella de 500 ml' },
  ];
  const sembradas = await motor.listar('productos');
  if (!sembradas.length) {
    for (const fila of CATEGORIAS) {
      await motor.insertar('categorias', { ...fila });
    }
    for (const fila of PRODUCTOS) {
      await motor.insertar('productos', { ...fila });
    }
  }
  const categorias = await motor.listar('categorias');
  const productos = await motor.listar('productos');
  const paraGrilla = (filas) => filas.map((f) => ({
    id: f.id,
    nombre: f.nombre,
    categoria: f.categoria,
    precio: Number(f.precio ?? 0),
    disponible: Number(f.disponible ?? 0) !== 0,
    descripcion: f.descripcion ?? '',
  }));
  const principal = document.querySelector('#principal');
  principal.productos = paraGrilla(productos);
  const agotado = document.querySelector('#agotado');
  agotado.productos = paraGrilla(productos.filter((f) => Number(f.disponible ?? 0) === 0));
  const vacio = document.querySelector('#vacio');
  vacio.productos = paraGrilla(productos);
  vacio.setAttribute('search', 'zzzz');
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const grilla of document.querySelectorAll('iswc-catalog-grid')) {
    grilla.addEventListener('iswc-catalog-filter', (e) => {
      anotar(`filtro: «${e.detail.search}» / ${e.detail.category || 'todas'} · quedan ${e.detail.count}`);
    });
    grilla.addEventListener('iswc-catalog-pick', (e) => {
      anotar(`elegido: ${e.detail.producto.nombre}`);
    });
  }
  globalThis.baseCatalogo = BASE;
  globalThis.productosCatalogo = productos;
  globalThis.categoriasCatalogo = categorias;
  globalThis.leerProductosCatalogo = async () => await motor.listar('productos');
  document.documentElement.dataset.catalogGridReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
