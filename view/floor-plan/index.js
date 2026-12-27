// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-floor-plan';
  const COLUMNAS = {
    id: { type: 'string', pk: true, length: 40 },
    numero: { type: 'string', length: 20 },
    sector: { type: 'string', length: 40 },
    estado: { type: 'string', length: 20 },
    x: { type: 'int' },
    y: { type: 'int' },
  };
  const ENTIDADES = [{ plural: 'mesas', singular: 'mesa', schema: { columns: { ...COLUMNAS } } }];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const MESAS = [
    { id: 'm1', numero: '1', sector: 'terraza', estado: 'libre', x: 15, y: 25 },
    { id: 'm2', numero: '2', sector: 'terraza', estado: 'ocupada', x: 45, y: 25 },
    { id: 'm3', numero: '3', sector: 'terraza', estado: 'reservada', x: 75, y: 25 },
    { id: 'm4', numero: '4', sector: 'barra', estado: 'libre', x: 15, y: 70 },
    { id: 'm5', numero: '5', sector: 'barra', estado: 'ocupada', x: 45, y: 70 },
    { id: 'm6', numero: '6', sector: 'barra', estado: 'reservada', x: 75, y: 70 },
  ];
  const SECTORES = [{ id: 'terraza', nombre: 'Terraza' }, { id: 'barra', nombre: 'Barra' }];
  const sembradas = await motor.listar('mesas');
  if (!sembradas.length) {
    for (const mesa of MESAS) {
      await motor.insertar('mesas', { ...mesa });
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
  if (L?.load) await L.load('iswc-floor-plan');
  await L.observar();
  const plano = document.querySelector('#plano');
  plano.mesas = MESAS;
  plano.sectores = SECTORES;
  plano.addEventListener('iswc-floor-plan-move', (e) => {
    anotar(`movida: ${e.detail.id} · x=${e.detail.x} · y=${e.detail.y} · sector=${e.detail.sector}`);
  });
  plano.addEventListener('iswc-floor-plan-state', (e) => {
    anotar(`estado: ${e.detail.id} · ${e.detail.anterior} → ${e.detail.estado}`);
  });
  plano.addEventListener('iswc-floor-plan-filter', (e) => {
    anotar(`filtro: ${e.detail.sector || 'todos'}`);
  });
  const filtrado = document.querySelector('#filtrado');
  filtrado.mesas = MESAS;
  filtrado.sectores = SECTORES;
  const vacio = document.querySelector('#vacio');
  vacio.sectores = SECTORES;
  globalThis.baseFloorPlan = BASE;
  globalThis.planoFloorPlan = plano;
  globalThis.mesasFloorPlan = MESAS;
  globalThis.leerMesasFloorPlan = async () => await motor.listar('mesas');
  document.documentElement.dataset.floorPlanReady = '1';
  listo();
} catch (error) {
  document.getElementById('error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
