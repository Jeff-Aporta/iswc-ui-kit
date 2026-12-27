// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 6000);
try {
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-icon', 'iswc-tree');
  await L.observar();
  const { crearMotorNavegador } = await import('@der/navegador');
  const ENTIDADES = [{
    plural: 'categorias',
    singular: 'categoria',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        nombre: { type: 'string', length: 60 },
        icono: { type: 'string', length: 40 },
        orden: { type: 'int' },
      },
    },
  }];
  const motor = await (async () => {
    const m = crearMotorNavegador({ base: 'iswc-demo-carta', entidades: ENTIDADES });
    await m.abrir();
    return m;
  })();
  const CATEGORIAS = [
    { id: 'bebidas', nombre: 'Bebidas', icono: 'mdi:cup', orden: 1 },
    { id: 'entrantes', nombre: 'Entrantes', icono: 'mdi:food-apple', orden: 2 },
    { id: 'principales', nombre: 'Principales', icono: 'mdi:food-steak', orden: 3 },
    { id: 'postres', nombre: 'Postres', icono: 'mdi:cupcake', orden: 4 },
  ];
  const sembradas = await motor.listar('categorias');
  if (!sembradas.length) {
    for (const c of CATEGORIAS) await motor.insertar('categorias', { ...c });
  }
  const categorias = (await motor.listar('categorias')).sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0));
  const arbol = document.createElement('iswc-tree');
  arbol.setAttribute('selection', 'single');
  arbol.setAttribute('expanded', '');
  arbol.setAttribute('reorderable', '');
  arbol.setAttribute('allow-nesting', '');
  arbol.setAttribute('store-key', 'carta-demo');
  for (const c of categorias) {
    const item = document.createElement('iswc-tree-item');
    item.setAttribute('id', c.id);
    const icono = document.createElement('iswc-icon');
    icono.setAttribute('slot', 'icon');
    icono.setAttribute('icon', c.icono);
    item.appendChild(icono);
    item.appendChild(document.createTextNode(c.nombre));
    arbol.appendChild(item);
  }
  const log = document.getElementById('log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  arbol.addEventListener('iswc-tree-reorder', (e) => {
    anotar(`orden movido: ${e.detail.order.join(' · ')}`);
  });
  arbol.addEventListener('iswc-tree-saved', (e) => {
    anotar(`orden guardado (${e.detail.key}): ${e.detail.order.join(' · ')}`);
  });
  arbol.addEventListener('iswc-tree-restored', (e) => {
    anotar(`orden restaurado (${e.detail.key}): ${e.detail.order.join(' · ')}`);
  });
  document.getElementById('caja').appendChild(arbol);
  await arbol.restauracion;
  globalThis.leerOrdenGuardado = async () => await arbol.ordenGuardado();
  globalThis.borrarOrdenGuardado = async () => await arbol.borrarOrdenGuardado();
  globalThis.arbolCarta = arbol;
  document.getElementById('restablecer').addEventListener('click', async () => {
    await globalThis.borrarOrdenGuardado();
    location.reload();
  });
  document.documentElement.dataset.treeReady = '1';
  listo();
} catch (error) {
  document.getElementById('error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
