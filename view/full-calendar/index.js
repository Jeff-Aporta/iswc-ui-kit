// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-full-calendar');
  await L.observar();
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
    { id: 'r-1', fecha: HOY, hora: '19:30', mesa: 'Mesa 7', cliente: 'Ana Ruiz', estado: 'confirmada', turno: 'cena', personas: 4, notas: 'Mesa junto a la ventana' },
    { id: 'r-2', fecha: HOY, hora: '21:00', mesa: 'Mesa 3', cliente: 'Luis Prado', estado: 'pendiente', turno: 'cena', personas: 2, notas: '' },
    { id: 'r-3', fecha: MANANA, hora: '13:00', mesa: 'Mesa 5', cliente: 'Sara Gómez', estado: 'cancelada', turno: 'comida', personas: 6, notas: 'Cancelada por el cliente' },
  ];
  for (const fila of FILAS) await motor.insertar('reservas', { ...fila });
  const crear = (id, atributos) => {
    const el = document.createElement('iswc-full-calendar');
    el.setAttribute('id', id);
    for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, String(valor));
    return el;
  };
  const calMes = crear('cal-mes', { base: BASE, date: HOY, view: 'month', 'first-day': 1, 'hours-start': 8, 'hours-end': 23 });
  const calSemana = crear('cal-semana', { base: BASE, date: HOY, view: 'week', 'first-day': 1, 'hours-start': 8, 'hours-end': 23 });
  const log = document.getElementById('log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  const eventos = [];
  for (const cal of [calMes, calSemana]) {
    cal.addEventListener('iswc-reserva-click', (e) => {
      eventos.push({ tipo: 'reserva-click', id: cal.getAttribute('id'), reserva: e.detail.reserva });
      anotar(`${cal.getAttribute('id')}: ficha de ${e.detail.reserva.cliente} (${e.detail.reserva.mesa})`);
    });
    cal.addEventListener('iswc-reserva-cambio', (e) => {
      eventos.push({ tipo: 'reserva-cambio', id: cal.getAttribute('id'), estado: e.detail.estado });
      anotar(`${cal.getAttribute('id')}: la reserva queda ${e.detail.estado}`);
    });
    cal.addEventListener('iswc-mesas-reservadas', (e) => {
      eventos.push({ tipo: 'mesas-reservadas', id: cal.getAttribute('id'), mesas: e.detail.mesas });
    });
  }
  document.getElementById('mes').append(calMes);
  document.getElementById('semana').append(calSemana);
  globalThis.baseReservas = BASE;
  globalThis.calMes = calMes;
  globalThis.calSemana = calSemana;
  globalThis.eventosReservas = eventos;
  globalThis.leerReservasDemo = async () => await motor.listar('reservas');
  document.documentElement.dataset.calendarReady = '1';
  listo();
} catch (error) {
  document.getElementById('error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
