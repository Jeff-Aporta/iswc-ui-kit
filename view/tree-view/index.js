// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const L = globalThis.iswcLoader;
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 6000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const ENTIDADES = [{
    plural: 'nodos',
    singular: 'nodo',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        etiqueta: { type: 'string', length: 80 },
        tipo: { type: 'string', length: 20 },
        padre: { type: 'string', length: 40 },
        orden: { type: 'int' },
        estado: { type: 'string', length: 20 },
      },
    },
  }];
  const SEMILLA = [
    { id: 'terraza', etiqueta: 'Terraza', tipo: 'sector', padre: null, orden: 0, estado: null },
    { id: 'm1', etiqueta: 'Mesa 1', tipo: 'mesa', padre: 'terraza', orden: 0, estado: 'ocupada' },
    { id: 'm2', etiqueta: 'Mesa 2', tipo: 'mesa', padre: 'terraza', orden: 1, estado: 'libre' },
    { id: 'barra', etiqueta: 'Barra', tipo: 'sector', padre: null, orden: 1, estado: null },
    { id: 'm4', etiqueta: 'Mesa 4', tipo: 'mesa', padre: 'barra', orden: 0, estado: 'libre' },
    { id: 'balcon', etiqueta: 'Balcón', tipo: 'sector', padre: null, orden: 2, estado: null },
    { id: 'salon', etiqueta: 'Salón', tipo: 'sector', padre: null, orden: 3, estado: null },
    { id: 'm6', etiqueta: 'Mesa 6', tipo: 'mesa', padre: 'salon', orden: 0, estado: 'reservada' },
  ];
  const motor = crearMotorNavegador({ base: 'prueba-tree-view', entidades: ENTIDADES });
  await motor.abrir();
  const filas = await motor.listar('nodos');
  if (!filas.length) for (const fila of SEMILLA) await motor.insertar('nodos', fila);
  const { KIT_TAGS } = await import('../../dist/cdn/js/kit-tags.min.mjs?v=vbo8hm');
  await L.cargarDeclarativos();
  await L.load(...KIT_TAGS, 'iswc-tree-view');
  await L.observar();
  const registro = document.getElementById('registro');
  const anotar = (texto) => {
    if (!registro) return;
    registro.textContent = texto;
  };
  const arbol = document.getElementById('arbol');
  arbol?.addEventListener('iswc-tree-view-move', (e) => {
    const d = e.detail ?? {};
    anotar(`movida: ${d.etiqueta} · ${d.from ?? 'raíz'} → ${d.to || 'raíz'} · estado: ${d.estado ?? 'sin estado'}`);
  });
  arbol?.addEventListener('iswc-tree-view-state', (e) => {
    const d = e.detail ?? {};
    anotar(`estado: ${d.etiqueta} · ${d.anterior ?? 'sin estado'} → ${d.estado ?? 'sin estado'}`);
  });
  window.__arbolListo = true;
} catch (error) {
  console.error('[prueba tree-view]', error);
} finally {
  clearTimeout(watchdog);
  listo();
}
