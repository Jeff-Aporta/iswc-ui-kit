// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-media-assign');
  await L.observar();
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-media-assign';
  const ENTIDADES = [
    {
      plural: 'imagenes',
      singular: 'imagen',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          url: { type: 'string', length: 200 },
          titulo: { type: 'string', length: 60 },
        },
      },
    },
    {
      plural: 'productos',
      singular: 'producto',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          nombre: { type: 'string', length: 60 },
          categoria: { type: 'string', length: 40 },
        },
      },
    },
    {
      plural: 'secciones',
      singular: 'seccion',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          nombre: { type: 'string', length: 60 },
          padre_id: { type: 'string', length: 40 },
        },
      },
    },
    {
      plural: 'asignaciones',
      singular: 'asignacion',
      schema: {
        columns: {
          objetivo_id: { type: 'string', pk: true, length: 80 },
          imagen_id: { type: 'string', length: 80 },
          modo: { type: 'string', length: 20 },
          guardado: { type: 'int' },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const svg = (color, figura) => {
    const cuerpo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90"><rect width="120" height="90" fill="${color}"/>${figura}</svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(cuerpo)}`;
  };
  const PLATO = '<circle cx="60" cy="45" r="26" fill="#f8fafc" opacity=".85"/>';
  const VASO = '<rect x="46" y="24" width="28" height="44" rx="6" fill="#f8fafc" opacity=".85"/>';
  const TARTA = '<path d="M36 60 L60 26 L84 60 Z" fill="#f8fafc" opacity=".85"/>';
  const IMAGENES = [
    { id: 'i1', url: svg('#0f766e', PLATO), titulo: 'Emplatado' },
    { id: 'i2', url: svg('#7c3aed', VASO), titulo: 'Bebida' },
    { id: 'i3', url: svg('#b45309', TARTA), titulo: 'Tarta' },
  ];
  const PRODUCTOS = [
    { id: 'p1', nombre: 'Emplatado del día', categoria: 'c2' },
    { id: 'p2', nombre: 'Bebida de la casa', categoria: 'c1' },
    { id: 'p3', nombre: 'Tarta de queso', categoria: 'c3' },
  ];
  const SECCIONES = [
    { id: 'c1', nombre: 'Entrantes', padre: '' },
    { id: 'c2', nombre: 'Platos', padre: 'c1' },
    { id: 'c3', nombre: 'Postres', padre: '' },
  ];
  const ASIGNACIONES = [
    { objetivo: 'p1', imagen: 'i1', modo: 'producto' },
    { objetivo: 'c1', imagen: 'i2', modo: 'jerarquia' },
    { objetivo: 'p3', imagen: 'i3', modo: 'producto' },
  ];
  const sembradas = await motor.listar('imagenes');
  if (!sembradas.length) {
    for (const imagen of IMAGENES) await motor.insertar('imagenes', { id: imagen.id, url: imagen.url, titulo: imagen.titulo });
    for (const producto of PRODUCTOS) await motor.insertar('productos', { id: producto.id, nombre: producto.nombre, categoria: producto.categoria });
    for (const seccion of SECCIONES) await motor.insertar('secciones', { id: seccion.id, nombre: seccion.nombre, padre_id: seccion.padre });
    const guardadas = await motor.listar('asignaciones');
    if (!guardadas.length) {
      for (const asignacion of ASIGNACIONES) {
        await motor.insertar('asignaciones', {
          objetivo_id: asignacion.objetivo,
          imagen_id: asignacion.imagen,
          modo: asignacion.modo,
          guardado: Date.now(),
        });
      }
    }
  }
  const imagenes = (await motor.listar('imagenes')).map((f) => ({ id: String(f.id), url: String(f.url), titulo: String(f.titulo ?? '') }));
  const productos = (await motor.listar('productos')).map((f) => ({ id: String(f.id), nombre: String(f.nombre), categoria: String(f.categoria ?? '') }));
  const jerarquia = (await motor.listar('secciones')).map((f) => ({ id: String(f.id), nombre: String(f.nombre), padreId: String(f.padre_id ?? '') }));
  const log = document.getElementById('log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  const principal = document.querySelector('#asignar');
  principal.base = BASE;
  principal.imagenes = imagenes;
  principal.productos = productos;
  principal.jerarquia = jerarquia;
  principal.seleccion = 'p1';
  principal.addEventListener('iswc-media-assign-change', (e) => {
    anotar(`${e.detail.objetivo}: ${e.detail.imagen || 'sin imagen'} (${e.detail.propia ? 'propia' : 'heredada'})`);
  });
  const jerarquiaEl = document.querySelector('#jerarquia');
  jerarquiaEl.base = BASE;
  jerarquiaEl.modo = 'jerarquia';
  jerarquiaEl.imagenes = imagenes;
  jerarquiaEl.productos = productos;
  jerarquiaEl.jerarquia = jerarquia;
  jerarquiaEl.seleccion = 'c1';
  const sinImagenes = document.querySelector('#sin-imagenes');
  sinImagenes.base = BASE;
  sinImagenes.imagenes = [];
  sinImagenes.productos = productos;
  sinImagenes.jerarquia = jerarquia;
  const sinObjetivos = document.querySelector('#sin-objetivos');
  sinObjetivos.base = BASE;
  sinObjetivos.imagenes = imagenes;
  sinObjetivos.productos = [];
  sinObjetivos.jerarquia = [];
  await principal.recargar();
  await jerarquiaEl.recargar();
  await sinImagenes.recargar();
  await sinObjetivos.recargar();
  globalThis.baseMedia = BASE;
  globalThis.asignadorMedia = principal;
  globalThis.leerAsignacionesMedia = async () => await motor.listar('asignaciones');
  document.documentElement.dataset.mediaAssignReady = '1';
  listo();
} catch (error) {
  document.getElementById('error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
