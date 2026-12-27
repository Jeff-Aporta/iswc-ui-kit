// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-api-credentials');
  await L.observar();
  await customElements.whenDefined('iswc-api-credentials');
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-api-credentials';
  const COLUMNAS = {
    id: { type: 'string', pk: true, length: 80 },
    integracion: { type: 'string', length: 80 },
    valor: { type: 'string', length: 200 },
    actualizado: { type: 'string', length: 40 },
  };
  const ENTIDADES = [
    { plural: 'credenciales', singular: 'credencial', schema: { columns: { ...COLUMNAS } } },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const SIEMBRA = [
    { id: 'stripe', integracion: 'stripe', valor: 'sk_live_51ABCDEF234567890xyz', actualizado: '2026-12-11T10:00:00.000Z' },
    { id: 'openai', integracion: 'openai', valor: 'sk-proj-9876543210abcdef', actualizado: '2026-12-11T10:05:00.000Z' },
  ];
  const sembradas = await motor.listar('credenciales');
  if (!sembradas.length) {
    for (const fila of SIEMBRA) {
      await motor.insertar('credenciales', { ...fila });
    }
  }
  const credenciales = await motor.listar('credenciales');
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  const ejemplos = document.querySelector('#ejemplos');
  for (const fila of credenciales) {
    const caja = document.createElement('div');
    const etiqueta = document.createElement('p');
    etiqueta.textContent = fila.integracion;
    const campo = document.createElement('iswc-api-credentials');
    campo.id = `ejemplo-${fila.integracion}`;
    campo.setAttribute('integration', fila.integracion);
    campo.setAttribute('label', `Clave de ${fila.integracion}`);
    caja.appendChild(etiqueta);
    caja.appendChild(campo);
    ejemplos.appendChild(caja);
  }
  for (const campo of document.querySelectorAll('iswc-api-credentials')) {
    campo.addEventListener('iswc-credential-save', (e) => {
      anotar(`guardada ${e.detail.integration} (${e.detail.actualizado})`);
      window.ultimoEvento = { tipo: 'save', ...e.detail };
    });
    campo.addEventListener('iswc-credential-copy', (e) => {
      anotar(e.detail.ok ? 'copiada' : 'la copia falló');
      window.ultimoEvento = { tipo: 'copy', ...e.detail };
    });
    campo.addEventListener('iswc-credential-error', (e) => {
      anotar(`error: ${e.detail.message}`);
      window.ultimoError = { tipo: 'error', ...e.detail };
    });
  }
  globalThis.baseCredenciales = BASE;
  globalThis.leerCredenciales = async () => await motor.listar('credenciales');
  document.documentElement.dataset.apiCredentialsReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
