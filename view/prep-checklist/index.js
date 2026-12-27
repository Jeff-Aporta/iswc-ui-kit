// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-prep';
  const ENTIDADES = [
    {
      plural: 'recetas',
      singular: 'receta',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          plato: { type: 'string', length: 80 },
          estacion: { type: 'string', length: 40 },
        },
      },
    },
    {
      plural: 'receta_puntos',
      singular: 'receta_punto',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          recetaId: { type: 'string', length: 40 },
          orden: { type: 'int' },
          texto: { type: 'string', length: 160 },
          nota: { type: 'string', length: 160 },
          hecho: { type: 'int' },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const RECETAS = [
    { id: 'hamburguesa', plato: 'Hamburguesa completa', estacion: 'parrilla' },
    { id: 'arepa', plato: 'Arepa de queso', estacion: 'plancha' },
    { id: 'lomo', plato: 'Lomo a la parrilla', estacion: 'parrilla' },
  ];
  const PUNTOS = [
    { id: 'h1', recetaId: 'hamburguesa', orden: 1, texto: 'Picar la cebolla', nota: 'Media cebolla', hecho: 1 },
    { id: 'h2', recetaId: 'hamburguesa', orden: 2, texto: 'Formar la carne', nota: '', hecho: 0 },
    { id: 'h3', recetaId: 'hamburguesa', orden: 3, texto: 'Cocinar a la parrilla', nota: 'Término medio', hecho: 0 },
    { id: 'h4', recetaId: 'hamburguesa', orden: 4, texto: 'Emplatar y montar', nota: '', hecho: 0 },
    { id: 'a1', recetaId: 'arepa', orden: 1, texto: 'Amasar la masa', nota: 'Con sal y agua tibia', hecho: 1 },
    { id: 'a2', recetaId: 'arepa', orden: 2, texto: 'Cocinar a la plancha', nota: 'A fuego bajo', hecho: 0 },
    { id: 'l1', recetaId: 'lomo', orden: 1, texto: 'Sellar la carne', nota: '', hecho: 0 },
    { id: 'l2', recetaId: 'lomo', orden: 2, texto: 'Reposar antes de cortar', nota: 'Cinco minutos', hecho: 0 },
  ];
  await motor.limpiar('receta_puntos');
  await motor.limpiar('recetas');
  for (const fila of RECETAS) await motor.insertar('recetas', { ...fila });
  for (const fila of PUNTOS) await motor.insertar('receta_puntos', { ...fila });
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-prep-checklist');
  await L.observar();
  await customElements.whenDefined('iswc-prep-checklist');
  const principal = document.querySelector('#principal');
  principal.setAttribute('recipe', RECETAS[0].id);
  const esperarPuntos = async (lista, cantidad, ms) => {
    const limite = Date.now() + ms;
    while (Date.now() < limite) {
      if (lista.checklist.length >= cantidad) return true;
      await new Promise((r) => setTimeout(r, 50));
    }
    return false;
  };
  await esperarPuntos(principal, 4, 8000);
  const ejemplos = document.querySelector('#ejemplos');
  for (const receta of RECETAS) {
    const caja = document.createElement('div');
    const etiqueta = document.createElement('p');
    etiqueta.textContent = receta.plato;
    const campo = document.createElement('iswc-prep-checklist');
    campo.id = `ejemplo-${receta.id}`;
    campo.setAttribute('base', BASE);
    campo.setAttribute('recipe', receta.id);
    caja.appendChild(etiqueta);
    caja.appendChild(campo);
    ejemplos.appendChild(caja);
  }
  await esperarPuntos(document.querySelector('#ejemplo-arepa'), 2, 4000);
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const campo of document.querySelectorAll('iswc-prep-checklist')) {
    campo.addEventListener('iswc-prep-checklist-change', (e) => {
      const detalle = e.detail;
      anotar(`${detalle.dish}: ${detalle.point} · ${detalle.done ? 'hecho' : 'pendiente'} · ${detalle.doneCount}/${detalle.total}`);
    });
  }
  globalThis.basePrep = BASE;
  globalThis.recetasPrep = RECETAS;
  globalThis.leerRecetasPrep = async () => await motor.listar('recetas');
  globalThis.leerPuntosPrep = async () => await motor.listar('receta_puntos');
  globalThis.reiniciarPrep = async () => {
    await motor.limpiar('receta_puntos');
    for (const fila of PUNTOS) await motor.insertar('receta_puntos', { ...fila });
    const lista = document.querySelector('#principal');
    lista.reset();
  };
  document.documentElement.dataset.prepChecklistReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
