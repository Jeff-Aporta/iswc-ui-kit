// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-reservas';
  const COLUMNAS = {
    id: { type: 'string', pk: true, length: 40 },
    fecha: { type: 'string', length: 10 },
    hora: { type: 'string', length: 5 },
    mesa: { type: 'string', length: 20 },
    cliente: { type: 'string', length: 80 },
    estado: { type: 'string', length: 20 },
    turno: { type: 'string', length: 20 },
    personas: { type: 'int' },
    notas: { type: 'string', length: 200 },
  };
  const ENTIDADES = [{ plural: 'reservas', singular: 'reserva', schema: { columns: { ...COLUMNAS } } }];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const RESERVAS = [
    {
      id: 'RES-001',
      fecha: '2026-12-18',
      hora: '19:30',
      mesa: '5',
      cliente: 'Ana Ruiz',
      estado: 'confirmada',
      turno: 'Noche',
      personas: 4,
      notas: 'Mesa junto a la ventana',
    },
    {
      id: 'RES-002',
      fecha: '2026-12-19',
      hora: '13:00',
      mesa: '2',
      cliente: 'Luis Paz',
      estado: 'pendiente',
      turno: 'Almuerzo',
      personas: 2,
      notas: '',
    },
  ];
  await motor.limpiar('reservas');
  for (const fila of RESERVAS) await motor.insertar('reservas', { ...fila });
  const MESAS = [
    { id: 'M-2', numero: '2', sector: 'Salon', capacidad: 4 },
    { id: 'M-5', numero: '5', sector: 'Salon', capacidad: 6 },
    { id: 'M-8', numero: '8', sector: 'Terraza', capacidad: 2 },
  ];
  const TURNOS = [
    { id: 'T-AM', nombre: 'Almuerzo' },
    { id: 'T-NO', nombre: 'Noche' },
  ];
  const CLIENTES = [
    { id: 'C-1', nombre: 'Ana Ruiz', telefono: '3001112233' },
    { id: 'C-2', nombre: 'Luis Paz', telefono: '3004445566' },
  ];
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const el of document.querySelectorAll('iswc-reservation-form')) {
    el.addEventListener('iswc-reservation-submit', (e) => {
      anotar(`envia: ${e.detail.modo} · ${e.detail.reserva.fecha} ${e.detail.reserva.hora} · mesa ${e.detail.reserva.mesa} · ${e.detail.reserva.cliente}`);
    });
    el.addEventListener('iswc-reservation-save', (e) => {
      anotar(`guarda: ${e.detail.reserva.id}`);
    });
    el.addEventListener('iswc-reservation-cancel', () => {
      anotar('cancela');
    });
    el.addEventListener('iswc-reservation-change', (e) => {
      anotar(`cambia: ${e.detail.campo} = ${e.detail.valor}`);
    });
    el.addEventListener('iswc-reservation-invalid', (e) => {
      anotar(`invalido: ${e.detail.campos.join(', ')}`);
    });
  }
  const L = globalThis.iswcLoader;
  if (L?.load) {
  await L.cargarDeclarativos();
    await L.load('iswc-reservation-form');
    await L.observar();
  }
  await customElements.whenDefined('iswc-reservation-form');
  const conListas = document.querySelector('#listas');
  conListas.mesas = MESAS;
  conListas.turnos = TURNOS;
  conListas.clientes = CLIENTES;
  for (const el of document.querySelectorAll('iswc-reservation-form')) {
    await el.actualizacionCompleta;
  }
  globalThis.baseReservas = BASE;
  globalThis.leerReservasDemo = async () => await motor.listar('reservas');
  document.documentElement.dataset.reservationFormReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
