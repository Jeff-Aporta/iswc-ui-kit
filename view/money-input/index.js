// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-money-input');
  await L.observar();
  await customElements.whenDefined('iswc-money-input');
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-money-input';
  const COLUMNAS = {
    id: { type: 'string', pk: true, length: 40 },
    etiqueta: { type: 'string', length: 60 },
    valor: { type: 'number', length: 20 },
    moneda: { type: 'string', length: 8 },
    decimales: { type: 'number', length: 4 },
    locale: { type: 'string', length: 20 },
  };
  const ENTIDADES = [
    { plural: 'preferencias', singular: 'preferencia', schema: { columns: { ...COLUMNAS } } },
    { plural: 'importes', singular: 'importe', schema: { columns: { ...COLUMNAS } } },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const PREFERENCIAS = [
    { id: 'p1', etiqueta: 'Moneda y decimales de la casa', valor: 0, moneda: 'COP', decimales: 0, locale: 'es-CO' },
  ];
  const IMPORTES = [
    { id: 'i1', etiqueta: 'Total del día', valor: 125000, moneda: 'COP', decimales: 0, locale: 'es-CO' },
    { id: 'i2', etiqueta: 'Pago recibido', valor: 12500.5, moneda: 'USD', decimales: 2, locale: 'es-CO' },
    { id: 'i3', etiqueta: 'Propina', valor: 12.345, moneda: 'USD', decimales: 3, locale: 'es-CO' },
  ];
  const sembradas = await motor.listar('preferencias');
  if (!sembradas.length) {
    for (const fila of PREFERENCIAS) {
      await motor.insertar('preferencias', { ...fila });
    }
    for (const fila of IMPORTES) {
      await motor.insertar('importes', { ...fila });
    }
  }
  const preferencias = await motor.listar('preferencias');
  const importes = await motor.listar('importes');
  const base = preferencias[0] ?? PREFERENCIAS[0];
  const principal = document.querySelector('#principal');
  principal.setAttribute('currency', base.moneda);
  principal.setAttribute('decimals', String(base.decimales));
  principal.setAttribute('value', String(base.valor));
  principal.setAttribute('label', 'Importe');
  const ejemplos = document.querySelector('#ejemplos');
  for (const fila of importes) {
    const caja = document.createElement('div');
    const etiqueta = document.createElement('p');
    etiqueta.textContent = fila.etiqueta;
    const campo = document.createElement('iswc-money-input');
    campo.id = `ejemplo-${fila.id}`;
    campo.setAttribute('label', fila.etiqueta);
    campo.setAttribute('currency', fila.moneda);
    campo.setAttribute('decimals', String(fila.decimales));
    campo.setAttribute('value', String(fila.valor));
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
  for (const campo of document.querySelectorAll('iswc-money-input')) {
    campo.addEventListener('iswc-money-change', (e) => {
      anotar(`${e.detail.value} · ${e.detail.formatted} · ${e.detail.currency} (${e.detail.decimals})`);
    });
  }
  globalThis.baseMoney = BASE;
  globalThis.importesMoney = importes;
  globalThis.leerImportesMoney = async () => await motor.listar('importes');
  document.documentElement.dataset.moneyInputReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
