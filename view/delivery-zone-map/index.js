// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-zonas';
  const ENTIDADES = [
    {
      plural: 'zona_despacho',
      singular: 'zona_despacho',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          nombre: { type: 'string', length: 60 },
          tarifa: { type: 'float' },
          poligono: { type: 'string', length: 2000 },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const ZONAS = [
    { id: 'Z-NORTE', nombre: 'Norte', tarifa: 4500, poligono: '[[10,10],[45,10],[45,40],[10,40]]' },
    { id: 'Z-CENTRO', nombre: 'Centro', tarifa: 5500, poligono: '[[50,10],[85,10],[85,40],[50,40]]' },
    { id: 'Z-SUR', nombre: 'Sur', tarifa: 7000, poligono: '[[10,45],[45,45],[45,75],[10,75]]' },
    { id: 'Z-ESTE', nombre: 'Este', tarifa: 8000, poligono: '[[50,45],[85,45],[85,75],[50,75]]' },
  ];
  await motor.limpiar('zona_despacho');
  for (const fila of ZONAS) await motor.insertar('zona_despacho', { ...fila });
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-delivery-zone-map');
  await L.observar();
  await customElements.whenDefined('iswc-delivery-zone-map');
  const principal = document.querySelector('#principal');
  const esperarZonas = async (mapa, cantidad, ms) => {
    const limite = Date.now() + ms;
    while (Date.now() < limite) {
      if (mapa.zonesOfMap.length >= cantidad) return true;
      await new Promise((r) => setTimeout(r, 50));
    }
    return false;
  };
  await esperarZonas(principal, 4, 8000);
  await principal.actualizacionCompleta;
  const props = document.querySelector('#props');
  props.zones = [
    { id: 'Z-OESTE', name: 'Oeste', tariff: 4000, points: [{ x: 10, y: 10 }, { x: 45, y: 10 }, { x: 45, y: 40 }, { x: 10, y: 40 }] },
    { id: 'Z-LLANO', name: 'Llano', tariff: 2500, points: [{ x: 50, y: 10 }, { x: 85, y: 10 }, { x: 85, y: 40 }, { x: 50, y: 40 }] },
  ];
  await props.actualizacionCompleta;
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const mapa of document.querySelectorAll('iswc-delivery-zone-map')) {
    mapa.addEventListener('iswc-zone-load', (e) => {
      anotar(`carga: ${e.detail.zones} zonas`);
    });
    mapa.addEventListener('iswc-zone-select', (e) => {
      anotar(`zona: ${e.detail.zone} · ${e.detail.name} · tarifa ${e.detail.tariff}`);
    });
  }
  globalThis.baseZonas = BASE;
  globalThis.leerZonasDespacho = async () => await motor.listar('zona_despacho');
  document.documentElement.dataset.deliveryZoneMapReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
