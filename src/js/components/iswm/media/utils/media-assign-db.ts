// @contexto INDICE.md · src/components/media/README.md
/**
 * media-assign-db.ts — las asignaciones de imágenes (qué imagen tiene cada objetivo) y su guardado.
 *
 * Los datos viven en la base de datos del navegador (el motor de DER: IndexedDB con `localStorage`
 * como respaldo), importado por CDN con el SHA pinado. Una fila por objetivo:
 *
 *   objetivo_id  el producto o el nodo de la jerarquía (la clave primaria).
 *   imagen_id    la imagen asignada.
 *   modo         `producto` o `jerarquia` (el modo en el que se hizo la asignación).
 *   guardado     la fecha del guardado (epoch en milisegundos).
 *
 * El motor se carga LAZILY (import dinámico) y se comparte con el resto del plugin (ver `base/der-navegador.ts`).
 */
import { motorDer, type MotorDer } from '../../../../base/der-navegador.js';
import type { MediaAsignacion } from '../schemas/media-assign.schemas.js';

/** Las columnas de la fila de una asignación. */
const COLUMNAS = {
  objetivo_id: { type: 'string', pk: true, length: 80 },
  imagen_id: { type: 'string', length: 80 },
  modo: { type: 'string', length: 20 },
  guardado: { type: 'int' },
};

/** Las entidades DER de las asignaciones. */
export const ENTIDADES = [
  { plural: 'asignaciones', singular: 'asignacion', schema: { columns: { ...COLUMNAS } } },
];

/** El motor de DER de una base de datos (lo abre la primera vez; el motor es el compartido del plugin). */
export function motor(base: string): Promise<MotorDer> {
  return motorDer(base || 'iswc-media-assign', ENTIDADES);
}

/** Lee todas las asignaciones de la base de datos del navegador (las del objetivo, tal como se guardaron). */
export async function leerAsignaciones(base: string): Promise<MediaAsignacion[]> {
  const m = await motor(base);
  const filas = await m.listar('asignaciones');
  const out: MediaAsignacion[] = [];
  for (const fila of filas) {
    const objetivo = String(fila.objetivo_id ?? '');
    const imagen = String(fila.imagen_id ?? '');
    if (!objetivo || !imagen) continue;
    const modo = fila.modo === 'jerarquia' ? 'jerarquia' : 'producto';
    out.push({ objetivo, imagen, modo });
  }
  return out;
}

/** Guarda la asignación de un objetivo (la fila se crea si no existía). */
export async function guardarAsignacion(base: string, objetivo: string, imagen: string, modo: string): Promise<void> {
  if (!objetivo || !imagen) return;
  const m = await motor(base);
  const cambios = { imagen_id: imagen, modo, guardado: Date.now() };
  const fila = await m.obtener('asignaciones', objetivo);
  if (fila) {
    await m.actualizar('asignaciones', objetivo, cambios);
    return;
  }
  await m.insertar('asignaciones', { objetivo_id: objetivo, ...cambios });
}

/** Quita la asignación de un objetivo (si la hay). */
export async function borrarAsignacion(base: string, objetivo: string): Promise<void> {
  if (!objetivo) return;
  const m = await motor(base);
  await m.eliminar('asignaciones', objetivo);
}
