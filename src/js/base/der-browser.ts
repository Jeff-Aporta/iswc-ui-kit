// @contexto INDICE.md · agents/skills/README.md
/**
 * der-browser.ts — el motor de DER en el navegador (IndexedDB con `localStorage` como respaldo),
 * importado por CDN con el SHA pinado (`@der/navegador`).
 *
 * UNA sola implementación para todo el plugin: el motor se abre LAZILY (la primera vez que se pide)
 * y se comparte por base de datos y por juego de entidades (nada de copias del motor en cada módulo).
 */

/** Una fila de una tabla del motor de DER del navegador. */
export type RowDer = Record<string, unknown>;

/** El motor de DER del navegador (lo que devuelve `crearMotorNavegador`). */
export type EngineDer = { abrir(): Promise<void>; listar(tabla: string): Promise<RowDer[]>; obtener(tabla: string, pk: string): Promise<RowDer | null>; actualizar(tabla: string, pk: string, cambios: Record<string, unknown>): Promise<RowDer | null>; insertar(tabla: string, fila: Record<string, unknown>): Promise<RowDer>; eliminar(tabla: string, pk: string): Promise<boolean>; };

/** El módulo de DER del navegador (lo que se importa por CDN). */
type ModuleDer = { crearMotorNavegador(cfg: { base: string; entidades: unknown[] }): EngineDer; };

/** Un motor por base de datos y por juego de entidades (se reutiliza entre módulos). */
const motores = new Map<string, Promise<EngineDer>>();

/** El motor de DER de una base de datos (lo abre la primera vez; después se comparte). */
export function engineDer(base: string, entities: unknown[]): Promise<EngineDer> {
  const nombre = base || 'iswc';
  const clave = `${nombre}|${entities.map((e) => (e as { plural?: string }).plural ?? '').join(',')}`;
  let p = motores.get(clave);
  if (!p) {
    p = (async (): Promise<EngineDer> => {
      const mod = (await import('@der/navegador')) as ModuleDer;
      const m = mod.crearMotorNavegador({ base: nombre, entidades: entities });
      await m.abrir();
      return m;
    })();
    motores.set(clave, p);
  }
  return p;
}

/**
 * @deprecated Renombrado a `RowDer` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 6: no usar en código nuevo.
 */
export type FilaDer = RowDer;

/**
 * @deprecated Renombrado a `EngineDer` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 6: no usar en código nuevo.
 */
export type MotorDer = EngineDer;

/**
 * @deprecated Renombrado a `engineDer` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 6: no usar en código nuevo.
 */
export const motorDer = engineDer;
