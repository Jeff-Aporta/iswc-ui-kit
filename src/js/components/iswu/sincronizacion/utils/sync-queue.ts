// @contexto INDICE.md · src/js/components/iswu/sincronizacion/README.md
/**
 * sync-queue.ts — las reglas de la cola de sincronizacion (NO DOM): la entidad de la base de datos del
 * navegador, la limpieza de las filas, el ORDEN DE SALIDA (el primero en salir es el primero en la cola) y
 * el reintento (un fallo vuelve a la cola, al final, y suma un intento).
 *
 * Estas reglas viven aqui (y no dentro del componente) para que las pruebas las comprueben sin navegador.
 */

/** Los estados de un pendiente de sincronizacion. */
export const ESTADOS_SINCRONIZACION = ['pendiente', 'error'] as const;

/** Un estado de un pendiente de sincronizacion. */
export type EstadoSincronizacion = (typeof ESTADOS_SINCRONIZACION)[number];

/** Un pendiente de sincronizacion (una fila de la cola). */
export type Pendiente = {
  /** El identificador del pendiente (la clave primaria). */
  id: string;
  /** Que se sincroniza (la etiqueta que se ve). */
  tipo: string;
  /** Adonde va (el destino de la sincronizacion). */
  destino: string;
  /** El estado: `pendiente` (a la espera) o `error` (fallo, hay que reintentar). */
  estado: string;
  /** Los intentos que lleva (0 = todavia no se ha intentado). */
  intentos: number;
  /** El mensaje del ultimo fallo (vacio si no fallo). */
  error: string;
  /** Cuando se creo (la marca de tiempo que ordena la salida). */
  creado: string;
};

/** La entidad de la cola de sincronizacion (la tabla `sincronizacion` del motor de DER del navegador). */
export const ENTIDAD_SINCRONIZACION = {
  plural: 'sincronizacion',
  singular: 'sincronizacion',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      tipo: { type: 'string', length: 80 },
      destino: { type: 'string', length: 120 },
      estado: { type: 'string', length: 20 },
      intentos: { type: 'int' },
      error: { type: 'string', length: 200 },
      creado: { type: 'string', length: 40 },
    },
  },
};

/** Un texto limpio (sin los espacios de mas). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/** Un numero (cero cuando no es un numero). */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** El pendiente de una fila de la base de datos. */
export function pendienteDeFila(fila: Record<string, unknown>): Pendiente {
  const estado = str(fila['estado']).toLowerCase();
  return {
    id: str(fila['id']),
    tipo: str(fila['tipo']),
    destino: str(fila['destino']),
    estado: (ESTADOS_SINCRONIZACION as readonly string[]).includes(estado) ? estado : 'pendiente',
    intentos: num(fila['intentos']),
    error: str(fila['error']),
    creado: str(fila['creado']),
  };
}

/** La lista de pendientes de la base de datos (o de la semilla). */
export function normalizarPendientes(filas: unknown): Pendiente[] {
  if (!Array.isArray(filas)) return [];
  return filas
    .map((fila) => pendienteDeFila((fila ?? {}) as Record<string, unknown>))
    .filter((pendiente) => pendiente.id !== '');
}

/**
 * EL ORDEN DE SALIDA: primero en salir, primero en la cola (el mas viejo sale antes; a igual de antiguedad,
 * el identificador decide).
 */
export function ordenarPorSalida(pendientes: Pendiente[]): Pendiente[] {
  return [...pendientes].sort((a, b) => {
    if (a.creado !== b.creado) return a.creado < b.creado ? -1 : 1;
    if (a.id === b.id) return 0;
    return a.id < b.id ? -1 : 1;
  });
}

/** El pendiente que sale ahora (el primero de la cola); `null` cuando no hay cola. */
export function siguienteEnSalida(pendientes: Pendiente[]): Pendiente | null {
  return ordenarPorSalida(pendientes)[0] ?? null;
}

/**
 * El reintento: el pendiente vuelve a la cola como `pendiente`, suma un intento, se limpia el error y se
 * actualiza su marca de tiempo (así sale AL FINAL de la cola: no bloquea a los demas).
 */
export function aplicarReintento(pendientes: Pendiente[], id: string, ahora: string): { pendientes: Pendiente[]; pendiente: Pendiente | null } {
  const pendiente = pendientes.find((candidato) => candidato.id === id);
  if (!pendiente) return { pendientes, pendiente: null };
  const reintentado: Pendiente = {
    ...pendiente,
    estado: 'pendiente',
    intentos: pendiente.intentos + 1,
    error: '',
    creado: ahora,
  };
  return {
    pendientes: ordenarPorSalida(pendientes.map((candidato) => (candidato.id === id ? reintentado : candidato))),
    pendiente: reintentado,
  };
}

/** Los pendientes que se pueden reintentar (los que fallaron). */
export function pendientesReintentables(pendientes: Pendiente[]): Pendiente[] {
  return pendientes.filter((pendiente) => pendiente.estado === 'error');
}
