// @contexto INDICE.md · agents/skills/README.md
/**
 * hierarchy.ts — la jerarquía de una lista de opciones con padre (cadena → zona → local).
 *
 * Es la lógica que usan el selector de cliente (`iswc-tenant-selector`) y el selector de local
 * (`iswc-branch-selector`): UNA sola implementación, no dos copias.
 */

/** Una opción de la jerarquía (lo mínimo: su id, su nombre y el id de su padre). */
export type OptionHierarchy = { id: string | number; nombre?: string; padreId?: string | number | null; };

/** Un nodo de la jerarquía: la opción, su profundidad y su camino (raíz → nodo). */
export type NodeHierarchy<T extends OptionHierarchy = OptionHierarchy> = { opcion: T; profundidad: number; camino: T[]; };

/** La jerarquía de las opciones: id → nodo con su profundidad y su camino (raíz → nodo). */
export function hierarchyOf<T extends OptionHierarchy>(opciones: T[]): Map<string, NodeHierarchy<T>> {
  const byId = new Map(opciones.map((opcion) => [String(opcion.id), opcion]));
  const nodos = new Map<string, NodeHierarchy<T>>();
  const resolver = (id: string, vistos: Set<string>): NodeHierarchy<T> | null => {
    const guardado = nodos.get(id);
    if (guardado) return guardado;
    const opcion = byId.get(id);
    if (!opcion || vistos.has(id)) return null;
    const padre = opcion.padreId == null ? undefined : byId.get(String(opcion.padreId));
    const padreNodo = padre ? resolver(String(padre.id), new Set([...vistos, id])) : null;
    const nodo: NodeHierarchy<T> = {
      opcion,
      profundidad: padreNodo ? padreNodo.profundidad + 1 : 0,
      camino: padreNodo ? [...padreNodo.camino, opcion] : [opcion],
    };
    nodos.set(id, nodo);
    return nodo;
  };
  for (const opcion of opciones) resolver(String(opcion.id), new Set());
  return nodos;
}

/** El camino de un nodo (los nombres de la raíz al nodo). */
export function pathOf<T extends OptionHierarchy>(nodo: NodeHierarchy<T> | null | undefined): string[] {
  if (!nodo) return [];
  return nodo.camino.map((opcion) => String(opcion.nombre ?? ''));
}
