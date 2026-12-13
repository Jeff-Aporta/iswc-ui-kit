// @contexto INDICE.md · src/components/kds/README.md
/**
 * comanda.ts — el esquema de la base de datos del navegador de la COCINA (SIN DOM) y el modelo de una
 * línea de comanda.
 *
 * El esquema y el modelo viven aquí (y no dentro de cada pieza) para que el tablero (`<iswc-kds-board>`) y
 * la línea de comanda (`<iswc-ticket-item-row>`) hablen de la MISMA tabla `comanda_items`: una sola
 * definición.
 */
import type { EstadoItem, LineaComanda } from '../schemas/ticket-item-row.schemas.js';

/** La entidad de las estaciones de la cocina (la columna de cada estación del tablero). */
export const ENTIDAD_ESTACIONES = {
  plural: 'estaciones',
  singular: 'estacion',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      nombre: { type: 'string', length: 60 },
      orden: { type: 'int' },
      avisoMinutos: { type: 'int' },
    },
  },
};

/** La entidad de las comandas (la comanda que entra a la cocina). */
export const ENTIDAD_COMANDAS = {
  plural: 'comandas',
  singular: 'comanda',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      mesa: { type: 'string', length: 40 },
      canal: { type: 'string', length: 40 },
      comensal: { type: 'string', length: 60 },
      nota: { type: 'string', length: 200 },
      estado: { type: 'string', length: 20 },
      prioridad: { type: 'string', length: 20 },
      enviadoEn: { type: 'string', length: 40 },
    },
  },
};

/** La entidad de los ítems de la comanda (las líneas de la cocina: plato, cantidad, nota y estado). */
export const ENTIDAD_COMANDA_ITEMS = {
  plural: 'comanda_items',
  singular: 'comanda_item',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      comandaId: { type: 'string', length: 40 },
      nombre: { type: 'string', length: 80 },
      cantidad: { type: 'int' },
      nota: { type: 'string', length: 160 },
      estacionId: { type: 'string', length: 40 },
      estado: { type: 'string', length: 20 },
    },
  },
};

/** Los estados de preparación de una línea (lo que ve la cocina). */
export const ESTADOS_LINEA: readonly EstadoItem[] = ['pendiente', 'preparando', 'listo'];

/** Un texto limpio (sin espacios de sobra). */
function texto(valor: unknown): string {
  return String(valor ?? '').trim();
}

/**
 * El estado de preparación de un texto (admite los de la casa —`pendiente`, `preparando`, `listo`— y los
 * del tablero —`pending`, `ready`—, que es como los guarda).
 */
export function estadoDeLinea(valor: unknown): EstadoItem {
  const estado = texto(valor).toLowerCase();
  if (estado === 'listo' || estado === 'ready' || estado === 'hecho') return 'listo';
  if (estado === 'preparando' || estado === 'en preparacion' || estado === 'en-preparacion' || estado === 'preparing') {
    return 'preparando';
  }
  return 'pendiente';
}

/**
 * Una línea de comanda que llega sucia, limpia: sin nombre la línea no vale (fuera), la cantidad es de
 * una o más unidades y la nota vacía no es nota. Acepta el vocabulario de la casa (`nombre`, `cantidad`,
 * `nota`) y el del tablero (`name`, `quantity`, `note`).
 */
export function normalizarLinea(linea: Partial<LineaComanda> | null | undefined): LineaComanda | null {
  if (!linea || typeof linea !== 'object') return null;
  const nombre = texto(linea.nombre) || texto((linea as { name?: unknown }).name);
  if (!nombre) return null;
  const cantidad = Math.trunc(Number(linea.cantidad ?? (linea as { quantity?: unknown }).quantity ?? 1));
  return {
    id: texto(linea.id) || `linea-${nombre}`,
    comandaId: texto(linea.comandaId) || texto((linea as { orderId?: unknown }).orderId) || undefined,
    nombre,
    cantidad: Number.isFinite(cantidad) && cantidad > 0 ? cantidad : 1,
    nota: texto(linea.nota) || texto((linea as { note?: unknown }).note) || undefined,
    estacionId: texto(linea.estacionId) || texto((linea as { stationId?: unknown }).stationId) || undefined,
    estado: estadoDeLinea(linea.estado ?? (linea as { state?: unknown }).state),
  };
}

/** Una línea de comanda tal como está en la base de datos del navegador (una fila). */
export function lineaDeFila(fila: Record<string, unknown>): Partial<LineaComanda> {
  return {
    id: texto(fila['id']),
    comandaId: texto(fila['comandaId']),
    nombre: texto(fila['nombre']),
    cantidad: Number(fila['cantidad'] ?? 1),
    nota: texto(fila['nota']),
    estacionId: texto(fila['estacionId']),
    estado: estadoDeLinea(fila['estado']),
  };
}
