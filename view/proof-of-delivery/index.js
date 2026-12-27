// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-proof';
  const ENTIDADES = [
    {
      plural: 'entrega',
      singular: 'entrega',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          pedidoId: { type: 'string', length: 40 },
          codigo: { type: 'string', length: 20 },
          evidencia: { type: 'string', length: 20000 },
          evidenciaNombre: { type: 'string', length: 120 },
          estado: { type: 'string', length: 20 },
          cerradaEn: { type: 'string', length: 40 },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const FOTO = 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="%23cbd5e1"/><circle cx="60" cy="60" r="28" fill="%2364748b"/></svg>');
  await motor.limpiar('entrega');
  await motor.insertar('entrega', {
    id: 'P-0',
    pedidoId: 'P-0',
    codigo: '4821',
    evidencia: FOTO,
    evidenciaNombre: 'paquete-en-la-puerta.png',
    estado: 'cerrada',
    cerradaEn: new Date(Date.now() - 30 * 60000).toISOString(),
  });
  const L = globalThis.iswcLoader;
  if (L?.load) {
  await L.cargarDeclarativos();
    await L.load('iswc-proof-of-delivery');
    await L.observar();
    await L.load('iswc-pin-input');
    await L.load('iswc-file-input');
  }
  await customElements.whenDefined('iswc-proof-of-delivery');
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const pieza of document.querySelectorAll('iswc-proof-of-delivery')) {
    pieza.addEventListener('iswc-proof-verified', (e) => {
      anotar(`cerrada: ${e.detail.order} · ${e.detail.code}`);
    });
    pieza.addEventListener('iswc-proof-rejected', (e) => {
      anotar(`rechazada: ${e.detail.order} · ${e.detail.code}`);
    });
    pieza.addEventListener('iswc-proof-photo', (e) => {
      anotar(`evidencia: ${e.detail.name}`);
    });
  }
  globalThis.baseProof = BASE;
  globalThis.fotoProof = FOTO;
  globalThis.leerEntregas = async () => await motor.listar('entrega');
  globalThis.escribirCodigo = async (id, codigo) => {
    const pieza = document.querySelector(id);
    if (!pieza) return false;
    await pieza.writeCode(codigo);
    await pieza.actualizacionCompleta;
    return true;
  };
  document.documentElement.dataset.proofOfDeliveryReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
