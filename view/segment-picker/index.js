// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-segmentos';
  const ENTIDADES = [
    {
      plural: 'grupo_cliente',
      singular: 'grupo_cliente',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          nombre: { type: 'string', length: 80 },
          descripcion: { type: 'string', length: 160 },
          clientes: { type: 'int' },
        },
      },
    },
    {
      plural: 'segmento',
      singular: 'segmento',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          nombre: { type: 'string', length: 80 },
          criterio: { type: 'string', length: 160 },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  await motor.limpiar('grupo_cliente');
  await motor.limpiar('segmento');
  await motor.insertar('grupo_cliente', {
    id: 'G-1',
    nombre: 'Frecuentes',
    descripcion: 'Compraron en los últimos 30 días',
    clientes: 120,
  });
  await motor.insertar('grupo_cliente', {
    id: 'G-2',
    nombre: 'VIP',
    descripcion: 'Gastaron más de $500.000 en el año',
    clientes: 18,
  });
  await motor.insertar('grupo_cliente', {
    id: 'G-3',
    nombre: 'Cafesinos',
    descripcion: 'Solo toman café',
    clientes: 64,
  });
  await motor.insertar('segmento', {
    id: 'S-1',
    nombre: 'Compra alta',
    criterio: '3 o más visitas en 30 días',
  });
  await motor.insertar('segmento', {
    id: 'S-2',
    nombre: 'Nuevo',
    criterio: 'Registro en los últimos 15 días',
  });
  await motor.insertar('segmento', {
    id: 'S-3',
    nombre: 'Dormidos',
    criterio: 'Sin comprar en más de 90 días',
  });
  const L = globalThis.iswcLoader;
  if (L?.load) {
  await L.cargarDeclarativos();
    await L.load('iswc-segment-picker');
    await L.observar();
  }
  await customElements.whenDefined('iswc-segment-picker');
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const pieza of document.querySelectorAll('iswc-segment-picker')) {
    pieza.addEventListener('iswc-segment-load', (e) => {
      anotar(`cargado: grupos ${e.detail.groups} · segmentos ${e.detail.segments} · criterio ${e.detail.criterion}`);
    });
    pieza.addEventListener('iswc-segment-change', (e) => {
      anotar(`audiencia: ${e.detail.type} · ${e.detail.name || e.detail.id || 'sin elegir'} · ${e.detail.criterion}`);
    });
  }
  globalThis.baseSegmentos = BASE;
  globalThis.leerGrupos = async () => await motor.listar('grupo_cliente');
  globalThis.leerSegmentos = async () => await motor.listar('segmento');
  const esperar = async (tiene, intentos = 80) => {
    for (let i = 0; i < intentos; i++) {
      const nodo = tiene();
      if (nodo) return nodo;
      await new Promise((r) => setTimeout(r, 50));
    }
    return null;
  };
  globalThis.esperarSelector = async (id) => await esperar(() => {
    const pieza = document.querySelector(id);
    return pieza?.groupCount ? pieza : null;
  });
  document.documentElement.dataset.segmentPickerReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
