// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-reservation-board');
  await L.observar();
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-reservas-board';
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
  const ENTIDADES = [
    { plural: 'reservas', singular: 'reserva', schema: { columns: { ...COLUMNAS } } },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const hoy = new Date();
  const manana = new Date(hoy);
  manana.setDate(hoy.getDate() + 1);
  const HOY = ymd(hoy);
  const MANANA = ymd(manana);
  await motor.limpiar('reservas');
  const FILAS = [
    { id: 'r-1', fecha: HOY, hora: '13:00', mesa: 'Mesa 5', cliente: 'Sara Gómez', estado: 'pendiente', turno: 'comida', personas: 6, notas: 'Mesa junto a la ventana' },
    { id: 'r-2', fecha: HOY, hora: '19:30', mesa: 'Mesa 7', cliente: 'Ana Ruiz', estado: 'confirmada', turno: 'cena', personas: 4, notas: 'Cumpleaños' },
    { id: 'r-3', fecha: HOY, hora: '21:00', mesa: 'Mesa 3', cliente: 'Luis Prado', estado: 'cancelada', turno: 'cena', personas: 2, notas: '' },
    { id: 'r-4', fecha: HOY, hora: '21:30', mesa: 'Mesa 9', cliente: 'María León', estado: 'confirmada', turno: 'cena', personas: 3, notas: '' },
    { id: 'r-5', fecha: MANANA, hora: '20:00', mesa: 'Mesa 2', cliente: 'Carlos Díaz', estado: 'pendiente', turno: 'cena', personas: 2, notas: '' },
  ];
  for (const fila of FILAS) await motor.insertar('reservas', { ...fila });
  const agenda = document.createElement('iswc-reservation-board');
  agenda.setAttribute('id', 'agenda');
  agenda.setAttribute('base', BASE);
  agenda.setAttribute('fecha', HOY);
  const vacia = document.createElement('iswc-reservation-board');
  vacia.setAttribute('id', 'vacia');
  vacia.setAttribute('base', '');
  vacia.setAttribute('fecha', '2030-01-01');
  const semilla = document.createElement('iswc-reservation-board');
  semilla.setAttribute('id', 'semilla');
  semilla.setAttribute('base', '');
  semilla.setAttribute('fecha', '2030-01-02');
  semilla.setAttribute('reservas', JSON.stringify([
    { id: 's-1', fecha: '2030-01-02', hora: '20:00', mesa: 'Mesa 4', cliente: 'Ana Ruiz', estado: 'confirmada', turno: 'cena', personas: 2, notas: '' },
  ]));
  const log = document.getElementById('log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  const eventos = [];
  for (const pieza of [agenda, vacia, semilla]) {
    pieza.addEventListener('iswc-reservation-load', (e) => {
      eventos.push({ tipo: 'load', id: pieza.getAttribute('id'), total: e.detail.total });
    });
    pieza.addEventListener('iswc-reservation-open', (e) => {
      eventos.push({ tipo: 'open', id: pieza.getAttribute('id'), reserva: e.detail.reserva });
      anotar(`${pieza.getAttribute('id')}: ficha de ${e.detail.reserva.cliente} (${e.detail.reserva.mesa})`);
    });
    pieza.addEventListener('iswc-reservation-close', (e) => {
      eventos.push({ tipo: 'close', id: pieza.getAttribute('id'), reserva: e.detail.id });
    });
    pieza.addEventListener('iswc-reservation-change', (e) => {
      eventos.push({ tipo: 'change', id: pieza.getAttribute('id'), reserva: e.detail.id, estado: e.detail.estado });
      anotar(`${pieza.getAttribute('id')}: la reserva queda ${e.detail.estado}`);
    });
  }
  document.getElementById('agenda-caja').append(agenda);
  document.getElementById('vacia-caja').append(vacia);
  document.getElementById('semilla-caja').append(semilla);
  globalThis.baseReservas = BASE;
  globalThis.agendaReservas = agenda;
  globalThis.eventosReservas = eventos;
  globalThis.leerReservasDemo = async () => await motor.listar('reservas');
  document.documentElement.dataset.agendaReady = '1';
  listo();
} catch (error) {
  document.getElementById('error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
