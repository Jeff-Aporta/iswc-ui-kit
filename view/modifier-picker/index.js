// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-extras';
  const COLUMNAS = {
    id: { type: 'string', pk: true, length: 40 },
    name: { type: 'string', length: 80 },
    price: { type: 'float' },
    available: { type: 'int' },
  };
  const ENTIDADES = [
    { plural: 'extras', singular: 'extra', schema: { columns: { ...COLUMNAS } } },
    {
      plural: 'extraSelections',
      singular: 'extraSelection',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 120 },
          extraId: { type: 'string', length: 40 },
          product: { type: 'string', length: 60 },
          selected: { type: 'int' },
          note: { type: 'string', length: 200 },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const EXTRAS = [
    { id: 'queso', name: 'Queso extra', price: 3000, available: 1 },
    { id: 'bacon', name: 'Bacon', price: 4500, available: 1 },
    { id: 'huevo', name: 'Huevo', price: 2500, available: 1 },
    { id: 'picante', name: 'Salsa picante', price: 1200, available: 0 },
  ];
  const sembrados = await motor.listar('extras');
  if (!sembrados.length) {
    for (const extra of EXTRAS) {
      await motor.insertar('extras', {
        id: extra.id,
        name: extra.name,
        price: extra.price,
        available: extra.available,
      });
    }
  }
  const log = document.getElementById('log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-modifier-picker');
  await L.observar();
  const selector = document.querySelector('#extras');
  selector.addEventListener('iswc-modifier-change', (e) => {
    const notas = e.detail.selected.map((x) => `${x.name}${x.note ? ` (${x.note})` : ''}`).join(', ');
    anotar(`elegidos: ${e.detail.count} · extras=${e.detail.extraTotal} · total=${e.detail.total} · notas=${notas}`);
  });
  selector.addEventListener('iswc-modifier-apply', (e) => {
    const notas = e.detail.selected.map((x) => `${x.name}${x.note ? ` (${x.note})` : ''}`).join(', ');
    anotar(`confirmados: ${notas} · total=${e.detail.total}`);
  });
  globalThis.baseExtras = BASE;
  globalThis.selectorExtras = selector;
  globalThis.extrasDemo = EXTRAS;
  globalThis.leerExtrasDemo = async () => await motor.listar('extras');
  globalThis.leerSeleccionDemo = async () => await motor.listar('extraSelections');
  document.documentElement.dataset.modifierPickerReady = '1';
  listo();
} catch (error) {
  document.getElementById('error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
