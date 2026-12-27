// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-ticket';
  const ENTIDADES = [
    {
      plural: 'comandas',
      singular: 'comanda',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          mesa: { type: 'string', length: 40 },
          comensal: { type: 'string', length: 60 },
          comensales: { type: 'int' },
          canal: { type: 'string', length: 40 },
          fecha: { type: 'string', length: 40 },
          nota: { type: 'string', length: 200 },
          propina: { type: 'float' },
          descuento: { type: 'float' },
          moneda: { type: 'string', length: 8 },
        },
      },
    },
    {
      plural: 'comanda_items',
      singular: 'comanda_item',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          comandaId: { type: 'string', length: 40 },
          nombre: { type: 'string', length: 80 },
          precio: { type: 'float' },
          cantidad: { type: 'int' },
          nota: { type: 'string', length: 160 },
          descuento: { type: 'float' },
          comensal: { type: 'string', length: 60 },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const COMANDAS = [
    {
      id: 'K-1042',
      mesa: 'Mesa 7',
      comensal: 'Ana',
      comensales: 4,
      canal: 'Salón',
      fecha: '2026-12-12 21:40',
      nota: 'La cuenta es al final de la cena',
      propina: 17000,
      descuento: 0,
      moneda: 'COP',
    },
    {
      id: 'K-1043',
      mesa: 'Delivery',
      comensal: '',
      comensales: 1,
      canal: 'Delivery',
      fecha: '2026-12-12 22:05',
      nota: '',
      propina: 0,
      descuento: 2000,
      moneda: 'COP',
    },
  ];
  const ITEMS = [
    { id: 'i1', comandaId: 'K-1042', nombre: 'Bandeja de mariscos', precio: 32000, cantidad: 1, nota: '', descuento: 0, comensal: 'Ana' },
    { id: 'i2', comandaId: 'K-1042', nombre: 'Lomo a la parrilla', precio: 28000, cantidad: 2, nota: 'sin cebolla, término medio', descuento: 5000, comensal: 'Luis' },
    { id: 'i3', comandaId: 'K-1042', nombre: 'Limonada de la casa', precio: 8000, cantidad: 3, nota: '', descuento: 0, comensal: '' },
    { id: 'i4', comandaId: 'K-1043', nombre: 'Hamburguesa completa', precio: 24000, cantidad: 1, nota: 'sin queso', descuento: 0, comensal: '' },
  ];
  const sembradas = await motor.listar('comandas');
  if (!sembradas.length) {
    for (const fila of COMANDAS) await motor.insertar('comandas', { ...fila });
    for (const fila of ITEMS) await motor.insertar('comanda_items', { ...fila });
  }
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-ticket-preview');
  await L.observar();
  await customElements.whenDefined('iswc-ticket-preview');
  const principal = document.querySelector('#principal');
  const esperarItems = async (ticket, cantidad, ms) => {
    const limite = Date.now() + ms;
    while (Date.now() < limite) {
      if (ticket.itemsDelTicket.length >= cantidad) return true;
      await new Promise((r) => setTimeout(r, 50));
    }
    return false;
  };
  await esperarItems(principal, 3, 8000);
  await principal.actualizacionCompleta;
  const entrega = document.querySelector('#entrega');
  await esperarItems(entrega, 1, 8000);
  await entrega.actualizacionCompleta;
  const sinImprimir = document.querySelector('#sin-imprimir');
  if (sinImprimir) sinImprimir.imprimible = false;
  const props = document.querySelector('#props');
  props.ticket = { id: 'K-2000', mesa: 'Mesa 3', comensales: 2, canal: 'Salón', fecha: '2026-12-12 20:10', nota: 'Todo sin queso' };
  props.items = [
    { id: 'p1', nombre: 'Arepa de queso', precio: 9000, cantidad: 2, nota: 'extra queso', comensal: 'Rosa' },
    { id: 'p2', nombre: 'Jugo de mango', precio: 7000, cantidad: 2, nota: '', comensal: '' },
  ];
  await props.actualizacionCompleta;
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const ticket of document.querySelectorAll('iswc-ticket-preview')) {
    ticket.addEventListener('iswc-ticket-load', (e) => {
      anotar(`carga: ${e.detail.comanda} · ${e.detail.items} ítems · ${e.detail.variante}`);
    });
    ticket.addEventListener('iswc-ticket-print', (e) => {
      anotar(`impresión: ${e.detail.variante} · total ${e.detail.total}`);
    });
  }
  window.__impresiones = 0;
  window.print = () => {
    window.__impresiones += 1;
  };
  globalThis.baseTicket = BASE;
  globalThis.comandasTicket = COMANDAS;
  globalThis.leerComandasTicket = async () => await motor.listar('comandas');
  globalThis.leerItemsTicket = async () => await motor.listar('comanda_items');
  document.documentElement.dataset.ticketPreviewReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
