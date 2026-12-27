// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-delivery';
  const ENTIDADES = [
    {
      plural: 'pedido_delivery',
      singular: 'pedido_delivery',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          canal: { type: 'string', length: 40 },
          cliente: { type: 'string', length: 60 },
          direccion: { type: 'string', length: 160 },
          zona: { type: 'string', length: 40 },
          repartidor: { type: 'string', length: 60 },
          estado: { type: 'string', length: 20 },
          nota: { type: 'string', length: 200 },
          total: { type: 'string', length: 40 },
          codigoEntrega: { type: 'string', length: 20 },
          pedidoEn: { type: 'string', length: 40 },
          aceptadoEn: { type: 'string', length: 40 },
          despachadoEn: { type: 'string', length: 40 },
          entregadoEn: { type: 'string', length: 40 },
        },
      },
    },
    {
      plural: 'pedido_delivery_item',
      singular: 'pedido_delivery_item',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          pedidoId: { type: 'string', length: 40 },
          nombre: { type: 'string', length: 80 },
          cantidad: { type: 'int' },
          nota: { type: 'string', length: 160 },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const ahora = Date.now();
  const hace = (minutos) => new Date(ahora - minutos * 60000).toISOString();
  const PEDIDOS = [
    {
      id: 'D-1001',
      canal: 'Web',
      cliente: 'Ana',
      direccion: 'Cra 45 # 12-30',
      zona: 'Norte',
      repartidor: '',
      estado: 'recibido',
      nota: 'Pagar con tarjeta',
      total: '48000',
      codigoEntrega: '',
      pedidoEn: hace(6),
      aceptadoEn: '',
      despachadoEn: '',
      entregadoEn: '',
    },
    {
      id: 'D-1002',
      canal: 'App',
      cliente: 'Luis',
      direccion: 'Cra 80 # 5-11',
      zona: 'Sur',
      repartidor: 'Rosa',
      estado: 'en preparación',
      nota: '',
      total: '32000',
      codigoEntrega: '',
      pedidoEn: hace(18),
      aceptadoEn: hace(16),
      despachadoEn: '',
      entregadoEn: '',
    },
    {
      id: 'D-1003',
      canal: 'Propio',
      cliente: 'Sara',
      direccion: 'Av 6 # 30-20',
      zona: 'Centro',
      repartidor: 'Julián',
      estado: 'en camino',
      nota: 'Tocar el timbre',
      total: '56000',
      codigoEntrega: '4417',
      pedidoEn: hace(32),
      aceptadoEn: hace(30),
      despachadoEn: hace(12),
      entregadoEn: '',
    },
    {
      id: 'D-1004',
      canal: 'Web',
      cliente: 'Beto',
      direccion: 'Cra 10 # 22-04',
      zona: 'Norte',
      repartidor: 'Rosa',
      estado: 'entregado',
      nota: '',
      total: '25000',
      codigoEntrega: '5521',
      pedidoEn: hace(95),
      aceptadoEn: hace(93),
      despachadoEn: hace(70),
      entregadoEn: hace(40),
    },
  ];
  const ITEMS = [
    { id: 'i1', pedidoId: 'D-1001', nombre: 'Bandeja de mariscos', cantidad: 1, nota: 'Al coco' },
    { id: 'i2', pedidoId: 'D-1001', nombre: 'Limonada de la casa', cantidad: 2, nota: '' },
    { id: 'i3', pedidoId: 'D-1002', nombre: 'Hamburguesa completa', cantidad: 1, nota: 'Sin queso' },
    { id: 'i4', pedidoId: 'D-1003', nombre: 'Arepa de queso', cantidad: 2, nota: 'Extra queso' },
    { id: 'i5', pedidoId: 'D-1004', nombre: 'Papas fritas', cantidad: 1, nota: '' },
  ];
  await motor.limpiar('pedido_delivery_item');
  await motor.limpiar('pedido_delivery');
  for (const fila of PEDIDOS) await motor.insertar('pedido_delivery', { ...fila });
  for (const fila of ITEMS) await motor.insertar('pedido_delivery_item', { ...fila });
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-delivery-board');
  await L.observar();
  await customElements.whenDefined('iswc-delivery-board');
  const principal = document.querySelector('#principal');
  const esperarPedidos = async (bandeja, cantidad, ms) => {
    const limite = Date.now() + ms;
    while (Date.now() < limite) {
      if (bandeja.ordersOfBoard.length >= cantidad) return true;
      await new Promise((r) => setTimeout(r, 50));
    }
    return false;
  };
  await esperarPedidos(principal, 4, 8000);
  await principal.actualizacionCompleta;
  const props = document.querySelector('#props');
  props.acceptMode = 'manual';
  props.orders = [
    { id: 'D-2001', channel: 'Teléfono', client: 'Caro', address: 'Cra 3 # 9-33', zone: 'Sur', state: 'received', orderedAt: new Date(Date.now() - 9 * 60000).toISOString() },
  ];
  props.items = [
    { id: 'p1', orderId: 'D-2001', name: 'Pastel de choclo', quantity: 1, note: 'Sin cebolla' },
  ];
  await props.actualizacionCompleta;
  const canal = document.querySelector('#canal');
  canal.channel = 'Web';
  canal.orders = [
    { id: 'D-3001', channel: 'Web', client: 'Nora', zone: 'Norte', state: 'received', orderedAt: new Date(Date.now() - 4 * 60000).toISOString() },
    { id: 'D-3002', channel: 'App', client: 'Tato', zone: 'Sur', state: 'received', orderedAt: new Date(Date.now() - 3 * 60000).toISOString() },
  ];
  await canal.actualizacionCompleta;
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const bandeja of document.querySelectorAll('iswc-delivery-board')) {
    bandeja.addEventListener('iswc-delivery-load', (e) => {
      anotar(`carga: ${e.detail.orders} pedidos`);
    });
    bandeja.addEventListener('iswc-delivery-accepted', (e) => {
      anotar(`aceptado: ${e.detail.order} · ${e.detail.channel} · ${e.detail.auto ? 'solo' : 'a mano'}`);
    });
    bandeja.addEventListener('iswc-delivery-moved', (e) => {
      anotar(`movido: ${e.detail.order} · ${e.detail.from} → ${e.detail.to}`);
    });
    bandeja.addEventListener('iswc-delivery-delivered', (e) => {
      anotar(`entregado: ${e.detail.order} · código ${e.detail.code}`);
    });
  }
  globalThis.baseDelivery = BASE;
  globalThis.leerPedidosDelivery = async () => await motor.listar('pedido_delivery');
  globalThis.reponerPedidoDelivery = async (id, cambios) => {
    await motor.actualizar('pedido_delivery', id, { ...cambios });
  };
  globalThis.sembrarPedidoDelivery = async (fila) => {
    await motor.insertar('pedido_delivery', {
      estado: 'recibido',
      canal: 'App',
      nota: '',
      total: '30000',
      pedidoEn: new Date().toISOString(),
      ...fila,
    });
  };
  document.documentElement.dataset.deliveryBoardReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
