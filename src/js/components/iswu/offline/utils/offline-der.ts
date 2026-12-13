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
import { motorDer } from '../../../../base/der-navegador.js';
import { normalizarEstado } from './offline-indicator.js';
import type { EstadoConexion } from './offline-indicator.js';

/** La clave de la fila con el estado de conexion. */
export const CLAVE_ESTADO = 'actual';

/** Las columnas de la fila con el estado de conexion. */
export const COLUMNAS_CONEXION = {
  id: { type: 'string', pk: true, length: 40 },
  estado: { type: 'string', length: 20 },
  pendientes: { type: 'int' },
  actualizado: { type: 'string', length: 40 },
};

/** La entidad DER del estado de conexion. */
export const ENTIDADES_CONEXION = [
  { plural: 'conexion', singular: 'conexion', schema: { columns: { ...COLUMNAS_CONEXION } } },
];

/** El estado de conexion que se lee de la base de datos. */
export type EstadoGuardado = {
  estado: EstadoConexion;
  pendientes: number;
  actualizado: string;
};

/** El estado de conexion de una fila de la base de datos. */
export function estadoDeFila(fila: Record<string, unknown>): EstadoGuardado {
  const pendientes = Number(fila['pendientes'] ?? 0);
  return {
    estado: normalizarEstado(fila['estado']),
    pendientes: Number.isFinite(pendientes) && pendientes > 0 ? pendientes : 0,
    actualizado: String(fila['actualizado'] ?? ''),
  };
}

/** Lee el estado de conexion de la base de datos del navegador (null si no hay base o no hay fila). */
export async function leerEstado(base: string): Promise<EstadoGuardado | null> {
  if (!base) return null;
  try {
    const motor = await motorDer(base, ENTIDADES_CONEXION);
    const fila = await motor.obtener('conexion', CLAVE_ESTADO);
    return fila ? estadoDeFila(fila) : null;
  } catch {
    return null;
  }
}

/** Guarda el estado de conexion en la base de datos del navegador (la fila `actual`). */
export async function guardarEstado(base: string, estado: EstadoConexion, pendientes: number): Promise<void> {
  if (!base) return;
  try {
    const motor = await motorDer(base, ENTIDADES_CONEXION);
    const datos = {
      id: CLAVE_ESTADO,
      estado,
      pendientes: Number.isFinite(pendientes) && pendientes > 0 ? pendientes : 0,
      actualizado: new Date().toISOString().slice(0, 19),
    };
    const guardado = await motor.actualizar('conexion', CLAVE_ESTADO, datos);
    if (!guardado) await motor.insertar('conexion', datos);
  } catch {
    /* la base de datos no esta disponible: el estado solo vive en la pieza */
  }
}
