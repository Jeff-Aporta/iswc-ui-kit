// @contexto INDICE.md · src/components/offline/README.md
/**
 * offline-indicator.ts — la lógica pura del indicador de conexión: los estados, el icono de cada uno y cuándo
 * hay riesgo de perder información.
 *
 * Los estados son tres: en línea (`online`), caída (`offline`, la conexión se perdió) y forzado (`forced`, el
 * «avión» de Toteat: la app se pone en modo offline a propósito).
 *
 * Aquí no hay nada del navegador ni del DOM: la lógica se prueba sin abrir nada (ver `agents/tests/offline/`).
 * Los TEXTOS que ve la persona los pone el componente con `t()` (los terminos de la ficha de traduccion).
 */

/** Los estados de conexion que el indicador entiende. */
export const STATES_CONNECTION = ['online', 'offline', 'forced'] as const;

/** Un estado de conexion. */
export type ConnectionState = (typeof STATES_CONNECTION)[number];

/** Los estados en los que NO hay conexion (la caida y el modo avion). */
export const STATES_WITHOUT_CONNECTION: readonly ConnectionState[] = ['offline', 'forced'];

/** El icono de cada estado (los iconos del set `mdi` que publica la app). */
export const ICONS_CONNECTION: Record<ConnectionState, string> = {
  online: 'mdi:check-circle-outline',
  offline: 'mdi:alert-circle-outline',
  forced: 'mdi:airplane',
};

/** Los alias en espanol que tambien se aceptan (la app y el catalogo los usan). */
const ALIAS: Record<string, ConnectionState> = {
  online: 'online',
  'en linea': 'online',
  'en línea': 'online',
  conectado: 'online',
  offline: 'offline',
  caida: 'offline',
  'caída': 'offline',
  'sin conexion': 'offline',
  'sin conexión': 'offline',
  desconectado: 'offline',
  forced: 'forced',
  forzado: 'forced',
  'modo avion': 'forced',
  'modo avión': 'forced',
  avion: 'forced',
  avión: 'forced',
};

/** El estado canonico de un valor (lo que no se conoce es `online`). */
export function normalizeState(valor: unknown): ConnectionState {
  const texto = String(valor ?? '').trim().toLowerCase();
  if (!texto) return 'online';
  return ALIAS[texto] ?? 'online';
}

/** `true` cuando el estado es uno de los que NO tienen conexion. */
export function withoutConnection(estado: ConnectionState): boolean {
  return STATES_WITHOUT_CONNECTION.includes(estado);
}

/**
 * `true` cuando hay riesgo de perder informacion: no hay conexion y hay cambios sin sincronizar.
 *
 * Sin conexion pero sin nada pendiente NO hay riesgo (no se pierde nada); con el modo avion SIEMPRE hay
 * riesgo (la app no va a sincronizar sola).
 */
export function hasRisk(estado: ConnectionState, pendientes: number): boolean {
  if (!withoutConnection(estado)) return false;
  if (estado === 'forced') return true;
  return pendientes > 0;
}

/** El icono de un estado (el que se pinta en la pastilla). */
export function StateIcon(estado: ConnectionState): string {
  return ICONS_CONNECTION[estado] ?? ICONS_CONNECTION.online;
}
