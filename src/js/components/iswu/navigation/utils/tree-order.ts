// @contexto INDICE.md · agents/skills/README.md
/**
 * tree-order.ts — el ORDEN de un `<iswc-tree>` y su guardado.
 *
 * Dos cosas en un solo sitio (la regla de «una sola implementación»):
 *
 *   1. El orden: la lista de rutas de los items, en el orden en que se ven
 *      (`carta/categorias`, `carta/categorias/entrantes`…). Un item se identifica
 *      por su `id` (o `data-key`): sin identificador estable no se puede guardar.
 *   2. El guardado: la base de datos del navegador es el motor de DER (IndexedDB, con
 *      `localStorage` como respaldo), importado por CDN con el SHA pinado. La entidad
 *      es `arboles`: una fila por árbol, con su orden y la fecha del guardado.
 *
 * El motor se carga LAZILY (import dinámico): un árbol que no guarda no pide el DER.
 */

/** Separa los identificadores dentro de una ruta (`carta/entrantes`). */
export const Separator = '/';

/** El identificador estable de un item: su `id` o su `data-key`. Vacío = no se puede guardar. */
export function idOf(item: Element): string {
  return item.getAttribute('id') ?? item.getAttribute('data-key') ?? '';
}

/** Los items hijos de un contenedor (los que son `iswc-tree-item`). */
export function itemsOf(padre: Element): HTMLElement[] {
  return [...padre.children].filter((c: Element) => c.tagName.toLowerCase() === 'iswc-tree-item') as HTMLElement[];
}

/** El orden actual del árbol: las rutas de los items con identificador, en el orden en que se ven. */
export function orderCurrent(raiz: Element): string[] {
  const out: string[] = [];
  const caminar = (padre: Element, prefijo: string): void => {
    for (const item of itemsOf(padre)) {
      const id = idOf(item);
      if (!id) continue;
      const ruta = prefijo ? `${prefijo}${Separator}${id}` : id;
      out.push(ruta);
      caminar(item, ruta);
    }
  };
  caminar(raiz, '');
  return out;
}

/**
 * Aplica un orden guardado al árbol (reordena los hermanos de cada nivel).
 * Los items que no están en el orden guardado se quedan al final, en su orden actual.
 */
export function applyOrder(raiz: Element, orden: string[]): void {
  const byParent = new Map<string, string[]>();
  for (const ruta of orden) {
    const cut = ruta.lastIndexOf(Separator);
    const padre = cut === -1 ? '' : ruta.slice(0, cut);
    const id = cut === -1 ? ruta : ruta.slice(cut + 1);
    const lista = byParent.get(padre) ?? [];
    lista.push(id);
    byParent.set(padre, lista);
  }
  const reordenar = (padre: Element, prefijo: string): void => {
    const hijos = itemsOf(padre);
    const lista = byParent.get(prefijo) ?? [];
    const posición = (item: HTMLElement): number => {
      const i = lista.indexOf(idOf(item));
      return i === -1 ? Number.MAX_SAFE_INTEGER : i;
    };
    const ordered = [...hijos].sort((a, b) => posición(a) - posición(b));
    for (const item of ordered) padre.appendChild(item);
    for (const item of ordered) reordenar(item, prefijo ? `${prefijo}${Separator}${idOf(item)}` : idOf(item));
  };
  reordenar(raiz, '');
  sincronizarSlots(raiz);
}

/** Cada item dentro de otro item va al slot `children` (el que proyecta el hijo); en la raíz, sin slot. */
export function sincronizarSlots(raiz: Element): void {
  const recorrer = (padre: Element): void => {
    for (const item of itemsOf(padre)) {
      const parentIsItem = padre.tagName.toLowerCase() === 'iswc-tree-item';
      if (parentIsItem) item.setAttribute('slot', 'children');
      else item.removeAttribute('slot');
      recorrer(item);
    }
  };
  recorrer(raiz);
}

/** El motor de DER del navegador (una sola vez por página). */
type Engine = { abrir(): Promise<void>; obtener(tabla: string, pk: string): Promise<{ orden?: unknown } | null>; actualizar(tabla: string, pk: string, cambios: Record<string, unknown>): Promise<unknown>; insertar(tabla: string, fila: Record<string, unknown>): Promise<unknown>; eliminar(tabla: string, pk: string): Promise<boolean>; };

type ModuleDer = { crearMotorNavegador(cfg: { base: string; entidades: unknown[] }): Engine; };

/** La entidad DER del orden de los árboles: una fila por árbol. */
export const Entities = [
  {
    plural: 'arboles',
    singular: 'arbol',
    schema: {
      columns: {
        clave: { type: 'string', pk: true, length: 120 },
        orden: { type: 'json' },
        guardado: { type: 'int' },
      },
    },
  },
];

let engineP: Promise<Engine> | null = null;

/** El motor de DER (lo abre la primera vez). */
async function motor(): Promise<Engine> {
  engineP ??= (async (): Promise<Engine> => {
    const mod = (await import('@der/navegador')) as ModuleDer;
    const m = mod.crearMotorNavegador({ base: 'iswc-tree', entidades: Entities });
    await m.abrir();
    return m;
  })();
  return engineP;
}

/** Lee el orden guardado de un árbol (`null` si no hay nada guardado). */
export async function readOrder(clave: string): Promise<string[] | null> {
  if (!clave) return null;
  const m = await motor();
  const fila = await m.obtener('arboles', clave);
  const orden = fila?.orden;
  if (!Array.isArray(orden)) return null;
  return orden.filter((v): v is string => typeof v === 'string');
}

/** Guarda el orden de un árbol (la fila se crea si no existía). */
export async function saveOrder(clave: string, orden: string[]): Promise<void> {
  if (!clave) return;
  const m = await motor();
  const fila = await m.obtener('arboles', clave);
  const cambios = { orden, guardado: Date.now() };
  if (fila) await m.actualizar('arboles', clave, cambios);
  else await m.insertar('arboles', { clave, ...cambios });
}

/** Borra el orden guardado de un árbol (si lo hay). */
export async function deleteOrder(clave: string): Promise<void> {
  if (!clave) return;
  const m = await motor();
  await m.eliminar('arboles', clave);
}
