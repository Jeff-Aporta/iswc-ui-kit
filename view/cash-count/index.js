// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-cash';
  const ENTIDADES = [
    {
      plural: 'conteo_caja',
      singular: 'conteo_caja',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          cajaId: { type: 'string', length: 40 },
          totalContado: { type: 'float' },
          totalEsperado: { type: 'float' },
          diferencia: { type: 'float' },
          justificacion: { type: 'string', length: 600 },
          detalle: { type: 'string', length: 20000 },
          estado: { type: 'string', length: 20 },
          cerradoEn: { type: 'string', length: 40 },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const DENOMINACIONES = [
    { value: 50000, expected: 2, label: 'billete de 50.000' },
    { value: 20000, expected: 5, label: 'billete de 20.000' },
    { value: 5000, expected: 10, label: 'billete de 5.000' },
  ];
  await motor.limpiar('conteo_caja');
  await motor.insertar('conteo_caja', {
    id: 'T-0',
    cajaId: 'T-0',
    totalContado: 250000,
    totalEsperado: 250000,
    diferencia: 0,
    justificacion: '',
    detalle: JSON.stringify([
      { value: 50000, counted: 2 },
      { value: 20000, counted: 5 },
      { value: 5000, counted: 10 },
    ]),
    estado: 'cerrado',
    cerradoEn: new Date(Date.now() - 30 * 60000).toISOString(),
  });
  const L = globalThis.iswcLoader;
  if (L?.load) {
  await L.cargarDeclarativos();
    await L.load('iswc-cash-count');
    await L.observar();
    await L.load('iswc-input');
  }
  await customElements.whenDefined('iswc-cash-count');
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const pieza of document.querySelectorAll('iswc-cash-count')) {
    pieza.addEventListener('iswc-cash-count', (e) => {
      anotar(`contado: ${e.detail.denomination} · ${e.detail.counted} · total ${e.detail.total}`);
    });
    pieza.addEventListener('iswc-cash-closed', (e) => {
      anotar(`cerrado: ${e.detail.count} · diferencia ${e.detail.difference}`);
    });
    pieza.addEventListener('iswc-cash-blocked', (e) => {
      anotar(`bloqueado: ${e.detail.count} · diferencia ${e.detail.difference}`);
    });
  }
  globalThis.baseCaja = BASE;
  globalThis.denominacionesCaja = DENOMINACIONES;
  globalThis.leerConteos = async () => await motor.listar('conteo_caja');
  const esperar = async (tiene, intentos = 60) => {
    for (let i = 0; i < intentos; i++) {
      const nodo = tiene();
      if (nodo) return nodo;
      await new Promise((r) => setTimeout(r, 50));
    }
    return null;
  };
  globalThis.escribirEnCampo = async (id, valor) => {
    const pieza = document.querySelector(id);
    if (!pieza) return false;
    const campo = await esperar(() => pieza.shadowRoot?.querySelector(`input[data-denominacion="${valor.denominacion}"]`) ?? null);
    if (!campo) return false;
    campo.value = String(valor.cantidad);
    campo.dispatchEvent(new Event('input', { bubbles: true }));
    await pieza.actualizacionCompleta;
    return true;
  };
  globalThis.escribirJustificacion = async (id, texto) => {
    const pieza = document.querySelector(id);
    if (!pieza) return false;
    const campo = await esperar(() => pieza.shadowRoot?.querySelector('iswc-input[data-justification]') ?? null);
    const entrada = campo?.shadowRoot?.querySelector('input');
    if (!entrada) return false;
    entrada.value = texto;
    entrada.dispatchEvent(new Event('input', { bubbles: true }));
    await pieza.actualizacionCompleta;
    return true;
  };
  globalThis.cerrarConteo = async (id) => {
    const pieza = document.querySelector(id);
    if (!pieza) return false;
    const boton = await esperar(() => pieza.shadowRoot?.querySelector('button.cerrar') ?? null);
    if (!boton) return false;
    boton.click();
    await pieza.actualizacionCompleta;
    return true;
  };
  document.documentElement.dataset.cashCountReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
