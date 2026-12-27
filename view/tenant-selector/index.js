// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-tenant-selector');
  await L.observar();
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-tenant-selector';
  const COLUMNAS = {
    id: { type: 'string', pk: true, length: 40 },
    nombre: { type: 'string', length: 60 },
    padre_id: { type: 'string', length: 40 },
    alcance: { type: 'string', length: 120 },
    datos: { type: 'string', length: 80 },
  };
  const ENTIDADES = [
    { plural: 'cadenas', singular: 'cadena', schema: { columns: { ...COLUMNAS } } },
    { plural: 'zonas', singular: 'zona', schema: { columns: { ...COLUMNAS } } },
    { plural: 'locales', singular: 'local', schema: { columns: { ...COLUMNAS } } },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const FILAS = [
    { tabla: 'cadenas', id: 'c1', nombre: 'Cadena Norte', padre_id: '', alcance: 'Todos los locales de la cadena', datos: '12 locales' },
    { tabla: 'zonas', id: 'z1', nombre: 'Zona Centro', padre_id: 'c1', alcance: 'Los locales de la zona', datos: '4 locales' },
    { tabla: 'locales', id: 'l1', nombre: 'Local Centro', padre_id: 'z1', alcance: 'Solo este local', datos: 'ventas, mesas y caja' },
    { tabla: 'locales', id: 'l2', nombre: 'Local Norte', padre_id: 'z1', alcance: 'Solo este local', datos: 'ventas y delivery' },
    { tabla: 'cadenas', id: 'c2', nombre: 'Cadena Sur', padre_id: '', alcance: 'Todos los locales de la cadena', datos: '6 locales' },
    { tabla: 'locales', id: 'l3', nombre: 'Local Sur', padre_id: 'c2', alcance: 'Solo este local', datos: 'ventas, mesas y caja' },
  ];
  const sembradas = await motor.listar('cadenas');
  if (!sembradas.length) {
    for (const fila of FILAS) {
      await motor.insertar(fila.tabla, {
        id: fila.id,
        nombre: fila.nombre,
        padre_id: fila.padre_id,
        alcance: fila.alcance,
        datos: fila.datos,
      });
    }
  }
  const opciones = [];
  for (const tabla of ['cadenas', 'zonas', 'locales']) {
    const filas = await motor.listar(tabla);
    for (const fila of filas) {
      opciones.push({
        id: fila.id,
        nombre: fila.nombre,
        padreId: fila.padre_id || undefined,
        alcance: fila.alcance,
        datos: fila.datos,
      });
    }
  }
  const log = document.getElementById('log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  const principal = document.querySelector('#selector');
  principal.props = { opciones, activa: 'l1' };
  principal.addEventListener('iswc-tenant-change', (e) => {
    anotar(`cambio: ${e.detail.id} · ${(e.detail.jerarquia || []).join(' › ')}`);
    principal.props = { activa: e.detail.id };
  });
  const sinJerarquia = document.querySelector('#sin-jerarquia');
  sinJerarquia.props = { opciones, activa: 'l1', jerarquia: 'oculta' };
  const sinAlcance = document.querySelector('#sin-alcance');
  sinAlcance.props = { opciones, activa: 'l1', alcance: 'oculta' };
  const sinOpciones = document.querySelector('#sin-opciones');
  sinOpciones.props = { opciones: [], activa: null };
  const simple = document.querySelector('#simple');
  simple.props = { opciones: [{ id: 'u1', nombre: 'Demo S.A.S.' }], activa: 'u1' };
  globalThis.baseTenant = BASE;
  globalThis.selectorTenant = principal;
  globalThis.opcionesTenant = opciones;
  globalThis.leerLocalesTenant = async () => await motor.listar('locales');
  document.documentElement.dataset.tenantSelectorReady = '1';
  listo();
} catch (error) {
  document.getElementById('error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
