// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-tips-input');
  await L.observar();
  await customElements.whenDefined('iswc-tips-input');
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-tips-input';
  const COLUMNAS = {
    id: { type: 'string', pk: true, length: 40 },
    etiqueta: { type: 'string', length: 60 },
    consumo: { type: 'number', length: 20 },
    moneda: { type: 'string', length: 8 },
    decimales: { type: 'number', length: 4 },
    sugerencias: { type: 'string', length: 60 },
  };
  const ENTIDADES = [
    { plural: 'preferencias', singular: 'preferencia', schema: { columns: { ...COLUMNAS } } },
    { plural: 'consumos', singular: 'consumo', schema: { columns: { ...COLUMNAS } } },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const PREFERENCIAS = [
    { id: 'p1', etiqueta: 'Moneda y decimales de la casa', consumo: 85000, moneda: 'COP', decimales: 0, sugerencias: '10,15,20' },
  ];
  const CONSUMOS = [
    { id: 'c1', etiqueta: 'Mesa de cuatro (consumo alto)', consumo: 180000, moneda: 'COP', decimales: 0, sugerencias: '10,15,20' },
    { id: 'c2', etiqueta: 'Mesa de dos (consumo medio)', consumo: 85000, moneda: 'COP', decimales: 0, sugerencias: '10,15,20' },
    { id: 'c3', etiqueta: 'Pedido para llevar (en dólares)', consumo: 42.5, moneda: 'USD', decimales: 2, sugerencias: '5,10,15' },
  ];
  const sembradas = await motor.listar('preferencias');
  if (!sembradas.length) {
    for (const fila of PREFERENCIAS) await motor.insertar('preferencias', { ...fila });
    for (const fila of CONSUMOS) await motor.insertar('consumos', { ...fila });
  }
  const preferencias = await motor.listar('preferencias');
  const consumos = await motor.listar('consumos');
  const casa = preferencias[0] ?? PREFERENCIAS[0];
  const principal = document.querySelector('#principal');
  principal.setAttribute('base', String(casa.consumo));
  principal.setAttribute('currency', casa.moneda);
  principal.setAttribute('decimals', String(casa.decimales));
  principal.setAttribute('suggestions', casa.sugerencias);
  principal.setAttribute('label', 'Propina');
  const ejemplos = document.querySelector('#ejemplos');
  for (const fila of consumos) {
    const caja = document.createElement('div');
    const etiqueta = document.createElement('p');
    etiqueta.textContent = `${fila.etiqueta} · ${fila.consumo}`;
    const campo = document.createElement('iswc-tips-input');
    campo.id = `ejemplo-${fila.id}`;
    campo.setAttribute('label', 'Propina');
    campo.setAttribute('base', String(fila.consumo));
    campo.setAttribute('currency', fila.moneda);
    campo.setAttribute('decimals', String(fila.decimales));
    campo.setAttribute('suggestions', fila.sugerencias);
    caja.appendChild(etiqueta);
    caja.appendChild(campo);
    ejemplos.appendChild(caja);
  }
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const campo of document.querySelectorAll('iswc-tips-input')) {
    campo.addEventListener('iswc-tips-change', (e) => {
      anotar(`${e.detail.mode} · ${e.detail.percent} % · ${e.detail.formatted} · total ${e.detail.base + e.detail.amount}`);
    });
  }
  globalThis.baseTips = BASE;
  globalThis.consumosTips = consumos;
  globalThis.leerConsumosTips = async () => await motor.listar('consumos');
  document.documentElement.dataset.tipsInputReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
