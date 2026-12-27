// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-seat-panel';
  const ENTIDADES = [
    {
      plural: 'mesas',
      singular: 'mesa',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          numero: { type: 'string', length: 20 },
          capacidad: { type: 'int' },
          comensales: { type: 'int' },
          sector: { type: 'string', length: 40 },
          estado: { type: 'string', length: 20 },
          garzon_id: { type: 'string', length: 40 },
        },
      },
    },
    {
      plural: 'comensales',
      singular: 'comensal',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          mesa_id: { type: 'string', length: 40 },
          nombre: { type: 'string', length: 60 },
        },
      },
    },
    {
      plural: 'cuentas',
      singular: 'cuenta',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          mesa_id: { type: 'string', length: 40 },
          comensal_id: { type: 'string', length: 40 },
          nombre: { type: 'string', length: 80 },
          precio: { type: 'num' },
          cantidad: { type: 'int' },
          descuento: { type: 'num' },
        },
      },
    },
    {
      plural: 'garzones',
      singular: 'garzon',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          nombre: { type: 'string', length: 60 },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const MESAS = [
    { id: 'm2', numero: '2', capacidad: 4, comensales: 3, sector: 'terraza', estado: 'ocupada', garzon_id: 'g1' },
    { id: 'm3', numero: '3', capacidad: 4, comensales: 0, sector: 'terraza', estado: 'libre', garzon_id: '' },
  ];
  const GARZONES = [
    { id: 'g1', nombre: 'Ana' },
    { id: 'g2', nombre: 'Beto' },
    { id: 'g3', nombre: 'Carla' },
  ];
  const COMENSALES = [
    { id: 'c1', mesa_id: 'm2', nombre: 'Lucía' },
    { id: 'c2', mesa_id: 'm2', nombre: 'Pedro' },
    { id: 'c3', mesa_id: 'm2', nombre: 'Sara' },
  ];
  const CUENTAS = [
    { id: 'k1', mesa_id: 'm2', comensal_id: 'c1', nombre: 'Sopa', precio: 12.5, cantidad: 1, descuento: 0 },
    { id: 'k2', mesa_id: 'm2', comensal_id: 'c1', nombre: 'Jugo', precio: 4, cantidad: 2, descuento: 0 },
    { id: 'k3', mesa_id: 'm2', comensal_id: 'c2', nombre: 'Arroz', precio: 18, cantidad: 1, descuento: 3 },
    { id: 'k4', mesa_id: 'm2', comensal_id: 'c3', nombre: 'Café', precio: 3, cantidad: 1, descuento: 0 },
  ];
  const sembradas = await motor.listar('mesas');
  if (!sembradas.length) {
    for (const mesa of MESAS) await motor.insertar('mesas', { ...mesa });
    for (const garzon of GARZONES) await motor.insertar('garzones', { ...garzon });
    for (const comensal of COMENSALES) await motor.insertar('comensales', { ...comensal });
    for (const cuenta of CUENTAS) await motor.insertar('cuentas', { ...cuenta });
  }
  const log = document.getElementById('log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-seat-panel');
  await L.observar();
  const panel = document.getElementById('panel');
  panel.addEventListener('iswc-seat-panel-open', (e) => {
    anotar(`abierta: mesa ${e.detail.mesa} · garzón ${e.detail.garzon || '—'}`);
  });
  panel.addEventListener('iswc-seat-panel-close', (e) => {
    anotar(`cerrada: mesa ${e.detail.mesa} · total ${e.detail.total}`);
  });
  panel.addEventListener('iswc-seat-panel-garzon', (e) => {
    anotar(`garzón: mesa ${e.detail.mesa} · ${e.detail.garzon}`);
  });
  panel.addEventListener('iswc-seat-panel-change', (e) => {
    anotar(`cambió: ${e.detail.estado} · ${e.detail.comensales} comensales · total ${e.detail.total}`);
  });
  globalThis.baseSeatPanel = BASE;
  globalThis.mesasSeatPanel = MESAS;
  globalThis.leerMesasSeatPanel = async () => await motor.listar('mesas');
  const esperarPanel = async () => {
    for (let intento = 0; intento < 100; intento += 1) {
      const sombra = panel.shadowRoot;
      const comensales = sombra?.querySelectorAll('.comensal')?.length ?? 0;
      const total = sombra?.querySelector('.total-importe')?.textContent?.trim() ?? '';
      if (comensales === 3 && total !== '') return true;
      await new Promise((r) => setTimeout(r, 100));
    }
    return false;
  };
  await esperarPanel();
  document.documentElement.dataset.seatPanelReady = '1';
  listo();
} catch (error) {
  document.getElementById('error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
