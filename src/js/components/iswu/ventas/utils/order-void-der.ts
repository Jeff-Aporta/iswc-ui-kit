// @contexto INDICE.md · src/components/ventas/README.md
/**
 * order-void-der.ts — la anulacion de la orden en la base de datos del navegador (el motor de DER, por
 * CDN con el SHA pinado): una fila por orden anulada con el motivo y los pagos que quedaron reiniciados.
 *
 *   id        la clave de la fila (la propia orden).
 *   orden     el identificador de la orden anulada.
 *   motivo    el motivo de la anulacion.
 *   pagos     los pagos que quedaron reiniciados (el JSON de la lista).
 *   anuladaEn la fecha de la anulacion (ISO).
 *
 * La entidad vive UNA sola vez aqui: la usan el componente y su pagina de prueba.
 */
import { motorDer } from '../../../../base/der-navegador.js';
import { normalizarPagos } from './order-void.js';
import type { Anulacion, Pago } from '../schemas/order-void.schemas.js';

/** Las columnas de la fila con la anulacion. */
export const COLUMNAS_ANULACION = {
  id: { type: 'string', pk: true, length: 40 },
  orden: { type: 'string', length: 40 },
  motivo: { type: 'string', length: 600 },
  pagos: { type: 'string', length: 20000 },
  anuladaEn: { type: 'string', length: 40 },
};

/** La entidad DER de la anulacion de la orden. */
export const ENTIDADES_ANULACION = [
  { plural: 'anulacion_orden', singular: 'anulacion_orden', schema: { columns: { ...COLUMNAS_ANULACION } } },
];

/** La anulacion que se lee de la base de datos del navegador (null si no hay). */
export function anulacionDeFila(fila: Record<string, unknown>): Anulacion | null {
  const orden = String(fila['orden'] ?? '').trim();
  if (!orden) return null;
  let pagos: Pago[] = [];
  try {
    pagos = normalizarPagos(JSON.parse(String(fila['pagos'] ?? '[]')) as unknown);
  } catch {
    pagos = [];
  }
  return {
    orden,
    motivo: String(fila['motivo'] ?? ''),
    pagos,
    fecha: String(fila['anuladaEn'] ?? ''),
  };
}

/** Lee la anulacion de una orden (null si no hay base o no hay fila). */
export async function leerAnulacion(base: string, orden: string): Promise<Anulacion | null> {
  if (!base || !orden) return null;
  try {
    const motor = await motorDer(base, ENTIDADES_ANULACION);
    const fila = await motor.obtener('anulacion_orden', orden);
    return fila ? anulacionDeFila(fila) : null;
  } catch {
    return null;
  }
}

/** Guarda la anulacion de una orden en la base de datos del navegador. */
export async function guardarAnulacion(base: string, orden: string, motivo: string, pagos: Pago[]): Promise<boolean> {
  if (!base || !orden) return false;
  try {
    const motor = await motorDer(base, ENTIDADES_ANULACION);
    const datos = {
      id: orden,
      orden,
      motivo,
      pagos: JSON.stringify(pagos),
      anuladaEn: new Date().toISOString(),
    };
    const guardado = await motor.actualizar('anulacion_orden', orden, datos);
    if (!guardado) await motor.insertar('anulacion_orden', datos);
    return true;
  } catch {
    return false;
  }
}
