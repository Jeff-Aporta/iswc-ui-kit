// @contexto INDICE.md · agents/skills/README.md
/**
 * der-navegador.ts — el motor de DER en el navegador (IndexedDB con `localStorage` como respaldo),
 * importado por CDN con el SHA pinado (`@der/navegador`).
 *
 * UNA sola implementación para todo el plugin: el motor se abre LAZILY (la primera vez que se pide)
 * y se comparte por base de datos y por juego de entidades (nada de copias del motor en cada módulo).
 */

/** Una fila de una tabla del motor de DER del navegador. */
export type FilaDer = Record<string, unknown>;

/** El motor de DER del navegador (lo que devuelve `crearMotorNavegador`). */
export type MotorDer = {
  abrir(): Promise<void>;
  listar(tabla: string): Promise<FilaDer[]>;
  obtener(tabla: string, pk: string): Promise<FilaDer | null>;
  actualizar(tabla: string, pk: string, cambios: Record<string, unknown>): Promise<FilaDer | null>;
  insertar(tabla: string, fila: Record<string, unknown>): Promise<FilaDer>;
  eliminar(tabla: string, pk: string): Promise<boolean>;
};

/** El módulo de DER del navegador (lo que se importa por CDN). */
type ModuloDer = {
  crearMotorNavegador(cfg: { base: string; entidades: unknown[] }): MotorDer;
};

/** Un motor por base de datos y por juego de entidades (se reutiliza entre módulos). */
const motores = new Map<string, Promise<MotorDer>>();

/** El motor de DER de una base de datos (lo abre la primera vez; después se comparte). */
export function motorDer(base: string, entidades: unknown[]): Promise<MotorDer> {
  const nombre = base || 'iswc';
  const clave = `${nombre}|${entidades.map((e) => (e as { plural?: string }).plural ?? '').join(',')}`;
  let p = motores.get(clave);
  if (!p) {
    p = (async (): Promise<MotorDer> => {
      const mod = (await import('@der/navegador')) as ModuloDer;
      const m = mod.crearMotorNavegador({ base: nombre, entidades });
      await m.abrir();
      return m;
    })();
    motores.set(clave, p);
  }
  return p;
}
