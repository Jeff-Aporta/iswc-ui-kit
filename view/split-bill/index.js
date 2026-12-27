// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-split-bill');
  await L.observar();
  await customElements.whenDefined('iswc-split-bill');
  const BASE_DATOS = 'iswc-demo-split-bill';
  const BASE_ESTADO = 'iswc-split-bill';
  const COLUMNAS_COMENSAL = {
    id: { type: 'string', pk: true, length: 40 },
    nombre: { type: 'string', length: 60 },
  };
  const COLUMNAS_CUENTA = {
    id: { type: 'string', pk: true, length: 40 },
    etiqueta: { type: 'string', length: 60 },
    total: { type: 'number', length: 20 },
    moneda: { type: 'string', length: 8 },
    decimales: { type: 'number', length: 4 },
    personas: { type: 'number', length: 6 },
  };
  const COLUMNAS_REPARTO = {
    id: { type: 'string', pk: true, length: 40 },
    modo: { type: 'string', length: 20 },
    personas: { type: 'number', length: 6 },
    montos: { type: 'string', length: 200 },
  };
  const { crearMotorNavegador } = await import('@der/navegador');
  const motor = crearMotorNavegador({
    base: BASE_DATOS,
    entidades: [
      { plural: 'comensales', singular: 'comensal', schema: { columns: { ...COLUMNAS_COMENSAL } } },
      { plural: 'cuentas', singular: 'cuenta', schema: { columns: { ...COLUMNAS_CUENTA } } },
    ],
  });
  await motor.abrir();
  let motorEstado = null;
  const estado = async () => {
    if (!motorEstado) {
      motorEstado = crearMotorNavegador({
        base: BASE_ESTADO,
        entidades: [{ plural: 'repartos', singular: 'reparto', schema: { columns: { ...COLUMNAS_REPARTO } } }],
      });
      await motorEstado.abrir();
    }
    return motorEstado;
  };
  const COMENSALES = [
    { id: 'p1', nombre: 'Ana' },
    { id: 'p2', nombre: 'Luis' },
    { id: 'p3', nombre: 'Marta' },
    { id: 'p4', nombre: 'Pedro' },
  ];
  const CUENTAS = [
    { id: 'c1', etiqueta: 'Mesa de cuatro (consumo alto)', total: 180000, moneda: 'COP', decimales: 0, personas: 4 },
    { id: 'c2', etiqueta: 'Mesa de dos (consumo medio)', total: 85000, moneda: 'COP', decimales: 0, personas: 2 },
    { id: 'c3', etiqueta: 'Pedido para llevar (en dólares)', total: 42.5, moneda: 'USD', decimales: 2, personas: 3 },
  ];
  const yaSembradas = await motor.listar('cuentas');
  if (!yaSembradas.length) {
    for (const fila of COMENSALES) await motor.insertar('comensales', { ...fila });
    for (const fila of CUENTAS) await motor.insertar('cuentas', { ...fila });
  }
  const comensales = await motor.listar('comensales');
  const cuentas = await motor.listar('cuentas');
  const nombres = comensales.map((fila) => String(fila['nombre'] ?? '')).filter(Boolean).join(',');
  const casa = cuentas[0] ?? CUENTAS[0];
  const principal = document.querySelector('#principal');
  principal.setAttribute('total', String(casa.total));
  principal.setAttribute('currency', String(casa.moneda));
  principal.setAttribute('decimals', String(casa.decimales));
  principal.setAttribute('people', String(casa.personas));
  principal.setAttribute('names', nombres);
  const ejemplos = document.querySelector('#ejemplos');
  for (const fila of cuentas) {
    const caja = document.createElement('div');
    const etiqueta = document.createElement('p');
    etiqueta.textContent = `${fila.etiqueta} · ${fila.total}`;
    const campo = document.createElement('iswc-split-bill');
    campo.id = `ejemplo-${fila.id}`;
    campo.setAttribute('base', '');
    campo.setAttribute('total', String(fila.total));
    campo.setAttribute('currency', String(fila.moneda));
    campo.setAttribute('decimals', String(fila.decimales));
    campo.setAttribute('people', String(fila.personas));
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
  for (const campo of document.querySelectorAll('iswc-split-bill')) {
    campo.addEventListener('iswc-split-bill-change', (e) => {
      const detalle = e.detail;
      anotar(`${detalle.mode} · ${detalle.reparto.map((p) => `${p.nombre}:${p.monto}`).join(' / ')} · falta ${detalle.pendiente}`);
    });
  }
  globalThis.baseSplit = BASE_DATOS;
  globalThis.cuentasSplit = cuentas;
  globalThis.comensalesSplit = comensales;
  globalThis.leerCuentasSplit = async () => await motor.listar('cuentas');
  globalThis.leerRepartosSplit = async () => await (await estado()).listar('repartos');
  const iniciales = new Map();
  for (const campo of document.querySelectorAll('iswc-split-bill')) {
    iniciales.set(campo, {
      total: campo.getAttribute('total'),
      currency: campo.getAttribute('currency'),
      decimals: campo.getAttribute('decimals'),
      people: campo.getAttribute('people'),
      names: campo.getAttribute('names'),
      mode: campo.getAttribute('mode'),
      montos: campo.getAttribute('montos'),
    });
  }
  globalThis.reiniciarSplit = () => {
    for (const [campo, atributos] of iniciales) {
      for (const [nombre, valor] of Object.entries(atributos)) {
        campo.setAttribute(nombre, valor ?? '');
      }
    }
  };
  document.documentElement.dataset.splitBillReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
