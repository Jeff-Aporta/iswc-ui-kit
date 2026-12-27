// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-promociones';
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
    {
      plural: 'promocion',
      singular: 'promocion',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          nombre: { type: 'string', length: 120 },
          tipo_descuento: { type: 'string', length: 20 },
          valor: { type: 'int' },
          audiencia_tipo: { type: 'string', length: 20 },
          audiencia_id: { type: 'string', length: 40 },
          vigencia_desde: { type: 'string', length: 20 },
          vigencia_hasta: { type: 'string', length: 20 },
          max_usos: { type: 'int' },
          minimo_consumo: { type: 'int' },
          uno_por_cliente: { type: 'int' },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  await motor.limpiar('grupo_cliente');
  await motor.limpiar('segmento');
  await motor.limpiar('promocion');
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
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const pieza of document.querySelectorAll('iswc-promotion-builder')) {
    pieza.addEventListener('iswc-promotion-load', (e) => {
      anotar(`cargado: promociones ${e.detail.promotions}`);
    });
    pieza.addEventListener('iswc-promotion-step', (e) => {
      anotar(`paso: ${e.detail.from} → ${e.detail.to}`);
    });
    pieza.addEventListener('iswc-promotion-change', (e) => {
      anotar(`cambio: ${e.detail.field}`);
    });
    pieza.addEventListener('iswc-promotion-save', (e) => {
      anotar(`guardado: ${e.detail.name} · ${e.detail.discountType} ${e.detail.discountValue} · ${e.detail.audienceType} ${e.detail.audienceId}`);
    });
    pieza.addEventListener('iswc-promotion-invalid', (e) => {
      anotar(`no se pudo guardar: paso ${e.detail.step}`);
    });
  }
  const L = globalThis.iswcLoader;
  if (L?.load) {
  await L.cargarDeclarativos();
    await L.load('iswc-promotion-builder');
    await L.observar();
  }
  await customElements.whenDefined('iswc-promotion-builder');
  globalThis.basePromociones = BASE;
  globalThis.leerPromociones = async () => await motor.listar('promocion');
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
  globalThis.esperarAsistente = async (id) => await esperar(() => {
    const pieza = document.querySelector(id);
    return pieza?.shadowRoot?.querySelector('input.nombre') ? pieza : null;
  });
  document.documentElement.dataset.promotionBuilderReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
