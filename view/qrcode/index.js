// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-qrcode');
  await L.observar();
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-qrcode';
  const COLUMNAS = {
    id: { type: 'string', pk: true, length: 40 },
    etiqueta: { type: 'string', length: 60 },
    url: { type: 'string', length: 200 },
    caduca: { type: 'int' },
    revocado: { type: 'int' },
  };
  const ENTIDADES = [
    { plural: 'mesas', singular: 'mesa', schema: { columns: { ...COLUMNAS } } },
    { plural: 'cajas', singular: 'caja', schema: { columns: { ...COLUMNAS } } },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const HORA = 3600 * 1000;
  const AHORA = Date.now();
  const FILAS = [
    { tabla: 'mesas', id: 'mesa-1', etiqueta: 'Mesa 1', url: 'https://carta.example/mesa-1', caduca: AHORA + 2 * HORA, revocado: 0 },
    { tabla: 'mesas', id: 'mesa-2', etiqueta: 'Mesa 2', url: 'https://carta.example/mesa-2', caduca: AHORA - 1 * HORA, revocado: 0 },
    { tabla: 'mesas', id: 'mesa-3', etiqueta: 'Mesa 3', url: 'https://carta.example/mesa-3', caduca: AHORA + 5 * HORA, revocado: 1 },
    { tabla: 'cajas', id: 'caja-1', etiqueta: 'Caja 1', url: 'https://carta.example/caja-1', caduca: AHORA + 30 * 60 * 1000, revocado: 0 },
  ];
  const sembradas = await motor.listar('mesas');
  if (!sembradas.length) {
    for (const fila of FILAS) {
      await motor.insertar(fila.tabla, { id: fila.id, etiqueta: fila.etiqueta, url: fila.url, caduca: fila.caduca, revocado: fila.revocado });
    }
  }
  const crear = (id, atributos) => {
    const el = document.createElement('iswc-qrcode');
    el.setAttribute('id', id);
    for (const [nombre, valor] of Object.entries(atributos)) {
      if (valor === true) el.setAttribute(nombre, '');
      else el.setAttribute(nombre, String(valor));
    }
    return el;
  };
  const mesa1 = crear('qr-mesa1', { modo: 'mesa', codigo: 'mesa-1', base: BASE });
  const mesa2 = crear('qr-mesa2', { modo: 'mesa', codigo: 'mesa-2', base: BASE });
  const mesa3 = crear('qr-mesa3', { modo: 'mesa', codigo: 'mesa-3', base: BASE });
  const caja1 = crear('qr-caja1', { modo: 'caja', codigo: 'caja-1', base: BASE });
  const suelta = crear('qr-suelta', { modo: 'mesa', etiqueta: 'Mesa sin fila', url: 'https://carta.example/mesa-suelta', caduca: '2030-12-31T23:59:00Z' });
  const libre = crear('qr-libre', { value: 'https://carta.example', level: 'M', cell: '6' });
  const log = document.getElementById('log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const el of [mesa1, mesa2, mesa3, caja1, suelta, libre]) {
    el.addEventListener('iswc-qrcode-estado', (e) => {
      anotar(`${el.getAttribute('id')}: ${e.detail.estado}`);
    });
  }
  document.getElementById('mesas').append(mesa1, mesa2, mesa3);
  document.getElementById('cajas').append(caja1);
  document.getElementById('otras').append(suelta, libre);
  document.getElementById('revocar').addEventListener('click', async () => {
    await mesa1.revocar();
    anotar('mesa-1 revocada');
  });
  document.getElementById('restaurar').addEventListener('click', async () => {
    await mesa1.restaurar();
    anotar('mesa-1 restaurada');
  });
  globalThis.baseQr = BASE;
  globalThis.qrMesa1 = mesa1;
  globalThis.qrMesa2 = mesa2;
  globalThis.qrMesa3 = mesa3;
  globalThis.qrCaja1 = caja1;
  globalThis.leerRegistroQr = async (tabla, codigo) => await motor.obtener(tabla, codigo);
  document.documentElement.dataset.qrcodeReady = '1';
  listo();
} catch (error) {
  document.getElementById('error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
