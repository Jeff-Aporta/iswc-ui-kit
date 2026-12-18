// @contexto INDICE.md · src/components/offline/README.md
/**
 * offline-der.ts — el estado de conexión en la base de datos del navegador (el motor de DER, por CDN
 * con el SHA pinado): una fila con el estado y los cambios pendientes de sincronizar.
 *
 *   id          la clave de la fila (siempre `actual`).
 *   estado      el estado de conexión (`online`, `offline` o `forced`).
 *   pendientes  los cambios que aun no se han sincronizado.
 *   actualizado la fecha del ultimo cambio (ISO).
 *
 * La entidad vive UNA sola vez aquí: la usan el indicador y su pagina de prueba.
 */
import { engineDer } from '../../../../base/der-browser.js';
import { normalizeState } from './offline-indicator.js';
import type { ConnectionState } from './offline-indicator.js';

/** La clave de la fila con el estado de conexion. */
export const KEY_STATE = 'actual';

/** Las columnas de la fila con el estado de conexion. */
export const COLUMNS_CONNECTION = {
  id: { type: 'string', pk: true, length: 40 },
  estado: { type: 'string', length: 20 },
  pendientes: { type: 'int' },
  actualizado: { type: 'string', length: 40 },
};

/** La entidad DER del estado de conexion. */
export const ENTITIES_CONNECTION = [
  { plural: 'conexion', singular: 'conexion', schema: { columns: { ...COLUMNS_CONNECTION } } },
];

/** El estado de conexion que se lee de la base de datos. */
export type SavedState = { estado: ConnectionState; pendientes: number; actualizado: string; };

/** El estado de conexion de una fila de la base de datos. */
export function ofRowState(fila: Record<string, unknown>): SavedState {
  const pendientes = Number(fila['pendientes'] ?? 0);
  return {
    estado: normalizeState(fila['estado']),
    pendientes: Number.isFinite(pendientes) && pendientes > 0 ? pendientes : 0,
    actualizado: String(fila['actualizado'] ?? ''),
  };
}

/** Lee el estado de conexion de la base de datos del navegador (null si no hay base o no hay fila). */
export async function readState(base: string): Promise<SavedState | null> {
  if (!base) return null;
  try {
    const motor = await engineDer(base, ENTITIES_CONNECTION);
    const fila = await motor.obtener('conexion', KEY_STATE);
    return fila ? ofRowState(fila) : null;
  } catch {
    return null;
  }
}

/** Guarda el estado de conexion en la base de datos del navegador (la fila `actual`). */
export async function saveState(base: string, estado: ConnectionState, pendientes: number): Promise<void> {
  if (!base) return;
  try {
    const motor = await engineDer(base, ENTITIES_CONNECTION);
    const datos = {
      id: KEY_STATE,
      estado,
      pendientes: Number.isFinite(pendientes) && pendientes > 0 ? pendientes : 0,
      actualizado: new Date().toISOString().slice(0, 19),
    };
    const guardado = await motor.actualizar('conexion', KEY_STATE, datos);
    if (!guardado) await motor.insertar('conexion', datos);
  } catch {
    /* la base de datos no esta disponible: el estado solo vive en la pieza */
  }
}
