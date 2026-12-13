// @contexto INDICE.md · src/components/integraciones/README.md
/**
 * integraciones-der.ts — las integraciones en la base de datos del navegador (el motor de DER, por CDN
 * con el SHA pinado): una fila por integración.
 *
 *   id             el código de la integración (la clave primaria).
 *   proveedor      el nombre de la plataforma.
 *   pais           el país donde opera (el código ISO de dos letras).
 *   categoria      la categoría (delivery, pagos, facturación…).
 *   estado         el estado de la integración (activa, pendiente, con error).
 *   descripcion    lo que hace la integración.
 *   version        la versión de la integración.
 *   documentacion  el enlace a la documentación.
 *   secret_ref     la REFERENCIA de la credencial (nunca el secreto).
 */
import { motorDer } from '../../../../base/der-navegador.js';
import type { Integracion } from './integration-catalog.js';
import { normalizarIntegracion } from './integration-catalog.js';

/** Las columnas de la fila de una integración. */
const COLUMNAS = {
  id: { type: 'string', pk: true, length: 40 },
  proveedor: { type: 'string', length: 60 },
  pais: { type: 'string', length: 8 },
  categoria: { type: 'string', length: 40 },
  estado: { type: 'string', length: 20 },
  descripcion: { type: 'string', length: 200 },
  version: { type: 'string', length: 20 },
  documentacion: { type: 'string', length: 200 },
  secret_ref: { type: 'string', length: 80 },
};

/** La entidad DER de las integraciones. */
export const ENTIDADES_INTEGRACIONES = [
  { plural: 'integraciones', singular: 'integracion', schema: { columns: { ...COLUMNAS } } },
];

/** Lee las integraciones de la base de datos del navegador (vacío si no hay base o si el motor falla). */
export async function leerIntegraciones(base: string): Promise<Integracion[]> {
  if (!base) return [];
  try {
    const motor = await motorDer(base, ENTIDADES_INTEGRACIONES);
    const filas = await motor.listar('integraciones');
    return filas.map((fila) =>
      normalizarIntegracion({
        id: String(fila['id'] ?? ''),
        proveedor: String(fila['proveedor'] ?? ''),
        pais: String(fila['pais'] ?? ''),
        categoria: String(fila['categoria'] ?? ''),
        estado: String(fila['estado'] ?? ''),
        descripcion: String(fila['descripcion'] ?? ''),
        version: String(fila['version'] ?? ''),
        documentacion: String(fila['documentacion'] ?? ''),
        secretRef: String(fila['secret_ref'] ?? ''),
      })
    );
  } catch {
    return [];
  }
}
