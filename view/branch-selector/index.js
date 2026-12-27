// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-branch-selector');
  await L.observar();
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-locales';
  const COLUMNAS = {
    id: { type: 'string', pk: true, length: 40 },
    nombre: { type: 'string', length: 80 },
    tipo: { type: 'string', length: 20 },
    padre_id: { type: 'string', length: 40 },
    codigo: { type: 'string', length: 20 },
    estado: { type: 'string', length: 20 },
    alcance: { type: 'string', length: 120 },
    datos: { type: 'string', length: 160 },
  };
  const ENTIDADES = [
    { plural: 'locales', singular: 'local', schema: { columns: { ...COLUMNAS } } },
    {
      plural: 'selecciones_local',
      singular: 'seleccion_local',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          local_id: { type: 'string', length: 40 },
          actualizado: { type: 'string', length: 20 },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  await motor.limpiar('locales');
  await motor.limpiar('selecciones_local');
  const FILAS = [
    { id: 'c-1', nombre: 'Cadena Norte', tipo: 'cadena', padre_id: '', alcance: 'toda la cadena', datos: '12 locales' },
    { id: 'z-1', nombre: 'Zona Centro', tipo: 'zona', padre_id: 'c-1', alcance: 'los locales de la zona', datos: '4 locales' },
    { id: 'z-2', nombre: 'Zona Norte', tipo: 'zona', padre_id: 'c-1', alcance: 'los locales de la zona', datos: '8 locales' },
    { id: 'l-1', nombre: 'Local Centro', tipo: 'local', padre_id: 'z-1', codigo: 'SUC-03', estado: 'activo', alcance: 'solo este local', datos: 'ventas, mesas y caja' },
    { id: 'l-2', nombre: 'Local Plaza', tipo: 'local', padre_id: 'z-1', codigo: 'SUC-04', estado: 'activo', alcance: 'solo este local', datos: 'ventas y mesas' },
    { id: 'l-3', nombre: 'Local Estación', tipo: 'local', padre_id: 'z-2', codigo: 'SUC-07', estado: 'inactivo', alcance: 'solo este local', datos: 'ventas y delivery' },
  ];
  for (const fila of FILAS) await motor.insertar('locales', { ...fila });
  const selector = document.createElement('iswc-branch-selector');
  selector.setAttribute('id', 'selector');
  selector.setAttribute('base', BASE);
  const semilla = document.createElement('iswc-branch-selector');
  semilla.setAttribute('id', 'semilla');
  semilla.setAttribute('base', '');
  semilla.setAttribute('alcance', 'visible');
  semilla.setAttribute('locales', JSON.stringify([
    { id: 'c-9', nombre: 'Cadena Sur', tipo: 'cadena', alcance: 'toda la cadena', datos: '6 locales' },
    { id: 'z-9', nombre: 'Zona Sur', tipo: 'zona', padreId: 'c-9', alcance: 'los locales de la zona', datos: '3 locales' },
    { id: 'l-9', nombre: 'Local Rio', tipo: 'local', padreId: 'z-9', codigo: 'SUC-11', alcance: 'solo este local', datos: 'ventas y caja' },
  ]));
  const vacio = document.createElement('iswc-branch-selector');
  vacio.setAttribute('id', 'vacio');
  vacio.setAttribute('base', '');
  vacio.setAttribute('locales', '[]');
  const log = document.getElementById('log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  const eventos = [];
  for (const pieza of [selector, semilla, vacio]) {
    pieza.addEventListener('iswc-branch-load', (e) => {
      eventos.push({ tipo: 'load', id: pieza.getAttribute('id'), total: e.detail.total, origen: e.detail.origen });
    });
    pieza.addEventListener('iswc-branch-change', (e) => {
      eventos.push({ tipo: 'change', id: pieza.getAttribute('id'), local: e.detail.id, nombre: e.detail.nombre, jerarquia: e.detail.jerarquia, alcance: e.detail.alcance });
      anotar(`${pieza.getAttribute('id')}: ${e.detail.nombre} (${e.detail.jerarquia.join(' > ')}) — ${e.detail.alcance}`);
    });
  }
  document.getElementById('selector-caja').append(selector);
  document.getElementById('semilla-caja').append(semilla);
  document.getElementById('vacio-caja').append(vacio);
  globalThis.baseLocales = BASE;
  globalThis.eventosLocales = eventos;
  globalThis.leerSeleccionDemo = async () => await motor.listar('selecciones_local');
  document.documentElement.dataset.selectorReady = '1';
  listo();
} catch (error) {
  document.getElementById('error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
