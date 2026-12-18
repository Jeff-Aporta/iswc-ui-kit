// @contexto INDICE.md · src/js/components/iswu/locales/README.md
/**
 * branch-selector.ts — los locales de la cadena: su jerarquía, su búsqueda, su alcance y su base de datos.
 *
 * Los locales viven en la base de datos del navegador (el motor de DER, por CDN con el SHA pinado):
 * una fila por nodo (la cadena, la zona y el local) y una fila con la selección.
 *
 *   id        el código del nodo (la clave primaria).
 *   nombre    el nombre del nodo.
 *   tipo      el tipo de nodo (`cadena`, `zona` o `local`).
 *   padre_id  el id del padre (la zona de la cadena, el local de la zona).
 *   codigo    el código del local (la sucursal).
 *   estado    el estado del local (`activo`, `inactivo`).
 *   alcance   qué datos cambian al activar el nodo.
 *   datos     el detalle del alcance (nº de locales, módulos…).
 *
 * Aquí vive también la lógica pura (la que se prueba sin navegador): la jerarquía, el orden, la
 * búsqueda y el texto del alcance.
 */
import { engineDer } from '../../../../base/der-browser.js';
import { hierarchyOf } from '../../_shared/hierarchy.js';
import { type LocalBranch } from '../schemas.ts';

/** Las columnas de la fila de un nodo (cadena, zona o local). */
export const LOCAL_COLUMNS = {
  id: { type: 'string', pk: true, length: 40 },
  nombre: { type: 'string', length: 80 },
  tipo: { type: 'string', length: 20 },
  padre_id: { type: 'string', length: 40 },
  codigo: { type: 'string', length: 20 },
  estado: { type: 'string', length: 20 },
  alcance: { type: 'string', length: 120 },
  datos: { type: 'string', length: 160 },
};

/** Las columnas de la fila con la selección (el local activo). */
export const COLUMNS_SELECTION = {
  id: { type: 'string', pk: true, length: 40 },
  local_id: { type: 'string', length: 40 },
  actualizado: { type: 'string', length: 20 },
};

/** Las entidades DER del selector de local (los nodos y la selección). */
export const ENTITIES_LOCATIONS = [
  { plural: 'locales', singular: 'local', schema: { columns: { ...LOCAL_COLUMNS } } },
  { plural: 'selecciones_local', singular: 'seleccion_local', schema: { columns: { ...COLUMNS_SELECTION } } },
];

/** El nodo de una fila de la base de datos. */
export function LocalRow(fila: Record<string, unknown>): LocalBranch {
  const tipo = String(fila['tipo'] ?? '').trim().toLowerCase();
  return {
    id: String(fila['id'] ?? ''),
    nombre: String(fila['nombre'] ?? ''),
    tipo: tipo === 'cadena' || tipo === 'zona' ? tipo : 'local',
    padreId: fila['padre_id'] == null || String(fila['padre_id']) === '' ? undefined : String(fila['padre_id']),
    codigo: fila['codigo'] == null ? undefined : String(fila['codigo']),
    estado: fila['estado'] == null ? undefined : String(fila['estado']),
    alcance: fila['alcance'] == null ? undefined : String(fila['alcance']),
    datos: fila['datos'] == null ? undefined : String(fila['datos']),
  };
}

/** El nodo de una semilla (la propiedad `locales`). */
export function LocalSeed(semilla: Partial<LocalBranch>): LocalBranch {
  const tipo = String(semilla.tipo ?? '').trim().toLowerCase();
  return {
    id: String(semilla.id ?? ''),
    nombre: String(semilla.nombre ?? ''),
    tipo: tipo === 'cadena' || tipo === 'zona' ? tipo : 'local',
    padreId: semilla.padreId == null || String(semilla.padreId) === '' ? undefined : String(semilla.padreId),
    codigo: semilla.codigo == null ? undefined : String(semilla.codigo),
    estado: semilla.estado == null ? undefined : String(semilla.estado),
    alcance: semilla.alcance == null ? undefined : String(semilla.alcance),
    datos: semilla.datos == null ? undefined : String(semilla.datos),
  };
}

/** Los locales en el orden de la jerarquía (la cadena, sus zonas y sus locales). */
export function locationsOrdered(locales: LocalBranch[]): LocalBranch[] {
  const nodos = hierarchyOf(locales);
  const hijos = new Map<string, LocalBranch[]>();
  const raices: LocalBranch[] = [];
  for (const local of locales) {
    const padre = local.padreId && nodos.has(String(local.padreId)) ? String(local.padreId) : '';
    if (!padre) {
      raices.push(local);
      continue;
    }
    const lista = hijos.get(padre) ?? [];
    lista.push(local);
    hijos.set(padre, lista);
  }
  const orden = (a: LocalBranch, b: LocalBranch): number => a.nombre.localeCompare(b.nombre, 'es') || a.id.localeCompare(b.id);
  const salida: LocalBranch[] = [];
  const bajar = (local: LocalBranch): void => {
    salida.push(local);
    for (const hijo of (hijos.get(local.id) ?? []).sort(orden)) bajar(hijo);
  };
  for (const raiz of raices.sort(orden)) bajar(raiz);
  for (const local of locales) {
    if (salida.includes(local)) continue;
    salida.push(local);
  }
  return salida;
}

/** Los locales que coinciden con la búsqueda (con sus antecesores, para que se vea el camino). */
export function locationsVisible(locales: LocalBranch[], busqueda: string): LocalBranch[] {
  const texto = busqueda.trim().toLowerCase();
  if (!texto) return locales;
  const nodos = hierarchyOf(locales);
  const coincide = (local: LocalBranch): boolean => {
    const nombre = local.nombre.toLowerCase();
    const codigo = (local.codigo ?? '').toLowerCase();
    return nombre.includes(texto) || codigo.includes(texto);
  };
  const visibles = new Set<string>();
  for (const local of locales) {
    if (!coincide(local)) continue;
    const nodo = nodos.get(String(local.id));
    for (const paso of nodo?.camino ?? [local]) visibles.add(String(paso.id));
  }
  return locales.filter((local) => visibles.has(String(local.id)));
}

/** El camino de un nodo (los nombres de la raíz al nodo). */
export function routeOf(locales: LocalBranch[], id: string): string[] {
  const nodos = hierarchyOf(locales);
  const nodo = nodos.get(String(id));
  if (!nodo) return [];
  return nodo.camino.map((local) => local.nombre);
}

/** El texto del alcance (qué datos cambian): el alcance y su detalle. */
export function textScope(alcance: string | undefined, datos: string | undefined, defecto: string): string {
  const partes = [(alcance ?? '').trim() || defecto, (datos ?? '').trim()].filter((parte) => parte !== '');
  return partes.join(' · ');
}

/** El tono del aviso del alcance: la cadena y la zona avisan, el local informa. */
export function ScopeTone(tipo: string): 'info' | 'warning' {
  return tipo === 'local' ? 'info' : 'warning';
}

/** El nivel de un nodo en la jerarquía (la cadena es 0). */
export function levelOf(locales: LocalBranch[], id: string): number {
  const nodos = hierarchyOf(locales);
  return nodos.get(String(id))?.profundidad ?? 0;
}

/** Lee los locales de la base de datos del navegador (vacío si no hay base o si el motor falla). */
export async function readLocations(base: string): Promise<LocalBranch[]> {
  if (!base) return [];
  const motor = await engineDer(base, ENTITIES_LOCATIONS);
  const filas = await motor.listar('locales');
  return filas.map((fila) => LocalRow(fila));
}

/** Lee la selección guardada (el id del nodo activo; vacío si no hay). */
export async function readSelection(base: string): Promise<string> {
  if (!base) return '';
  const motor = await engineDer(base, ENTITIES_LOCATIONS);
  const filas = await motor.listar('selecciones_local');
  const fila = filas[0];
  return fila ? String(fila['local_id'] ?? '') : '';
}

/** Guarda la selección (el nodo activo) en la base de datos del navegador. */
export async function saveSelection(base: string, id: string): Promise<void> {
  if (!base || !id) return;
  const motor = await engineDer(base, ENTITIES_LOCATIONS);
  const fila = await motor.obtener('selecciones_local', 'actual');
  const actualizado = new Date().toISOString().slice(0, 19);
  if (fila) {
    await motor.actualizar('selecciones_local', 'actual', { local_id: id, actualizado });
    return;
  }
  await motor.insertar('selecciones_local', { id: 'actual', local_id: id, actualizado });
}
