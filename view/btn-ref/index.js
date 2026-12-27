// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const L = globalThis.iswcLoader;
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 6000);
const ENTIDAD = {
  plural: 'clientes',
  singular: 'cliente',
  schema: {
    columns: {
      id: { type: 'string', pk: true },
      nombre: { type: 'string' },
      ciudad: { type: 'string' },
    },
  },
};
const MUESTRAS = [
  { id: 'c1', nombre: 'Ana Ramírez', ciudad: 'Bogotá' },
  { id: 'c2', nombre: 'Pedro Castaño', ciudad: 'Medellín' },
  { id: 'c3', nombre: 'Sofía Velez', ciudad: 'Cali' },
  { id: 'c4', nombre: 'Jorge Arias', ciudad: 'Bogotá' },
];
try {
  const { KIT_TAGS } = await import('../../dist/cdn/js/kit-tags.min.mjs?v=cax90g');
  await L.cargarDeclarativos();
  await L.load(...KIT_TAGS, 'iswc-btn-ref');
  await L.observar();
  for (const el of document.querySelectorAll('iswc-btn-ref')) el.esquema = ENTIDAD;
  const { crearMotorNavegador } = await import('@der/navegador');
  const motor = crearMotorNavegador({ base: 'iswc-btn-ref-testing', entidades: [ENTIDAD] });
  await motor.abrir();
  await motor.limpiar('clientes');
  for (const fila of MUESTRAS) await motor.insertar('clientes', fila);
  document.documentElement.dataset.btnRefListo = '1';
} catch (e) {
  document.documentElement.dataset.btnRefError = String(e && e.message ? e.message : e);
} finally {
  clearTimeout(watchdog);
  listo();
}
