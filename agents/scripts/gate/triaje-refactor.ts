// @contexto INDICE.md · agents/skills/README.md
/**
 * triaje-refactor.ts — el UMBRAL del triaje de refactor (plan maestro «PLAN-TRIGGERS-AGENTES»
 * §3.3, punto 3): funciones puras, sin ficheros ni git, para que el agente (y las pruebas) decidan
 * con la misma regla.
 *
 * Regla (textual del plan): es refactor masivo si los rojos son **más del 40 %** del total **y** hay
 * renombres o movidos de módulos públicos **o** más de **30** archivos de `src/` tocados. Si no hay
 * marca de último verde, se decide con `git log`.
 *
 * El protocolo completo (qué hacer en cada caso) está en
 * `agents/skills/iswc-foundation/TRIAJE-REFACTOR.md`; este módulo solo decide la puerta de entrada.
 */

/** Proporción de tests rojos a partir de la cual se sospecha un refactor masivo (más del 40 %). */
export const THRESHOLD_PROPORTION_REDS = 0.4;

/** Archivos de `src/` tocados a partir de los cuales se sospecha un refactor masivo (más de 30). */
export const THRESHOLD_FILES_SRC = 30;

/** Lo que hay que medir para decidir. */
export type MeasureTriage = { /** Pruebas que corrieron en total (la corrida completa, no solo las rojas). */ totalTests: number; /** Cuántas salieron rojas. */ testsReds: number; /** Si hubo renombres o movidos de módulos públicos. */ renamesOMovedPublicModules: boolean; /** Cuántos archivos de `src/` se tocaron desde el último verde. */ filesSrcTouched: number; }

/** Proporción de rojos (0 si no corrieron pruebas). */
export function proportionReds(m: MeasureTriage): number {
  if (!m || m.totalTests <= 0) return 0;
  return m.testsReds / m.totalTests;
}

/** Si hubo un cambio estructural (renombre/movida de módulo público o muchos archivos de `src/`). */
export function changeStructural(m: MeasureTriage): boolean {
  return Boolean(m?.renamesOMovedPublicModules) || (m?.filesSrcTouched ?? 0) > THRESHOLD_FILES_SRC;
}

/**
 * ¿Es un refactor masivo? (la puerta del paso 0 del triaje).
 *
 * - más del 40 % de rojos, **y**
 * - renombres o movidos de módulos públicos **o** más de 30 archivos de `src/` tocados.
 *
 * Un fallo aislado NO es refactor masivo: no cumple ninguna de las dos condiciones.
 */
export function isMassiveRefactor(m: MeasureTriage): boolean {
  if (!m) return false;
  if (m.totalTests <= 0) return false;
  return proportionReds(m) > THRESHOLD_PROPORTION_REDS && changeStructural(m);
}

/** Por qué se decidió (para el informe del agente): una frase. */
export function reasonTriage(m: MeasureTriage): string {
  const p = proportionReds(m);
  const pct = `${(p * 100).toFixed(1)} %`;
  const structural = m?.renamesOMovedPublicModules
    ? 'hay renombres o movidos de módulos públicos'
    : `${m?.filesSrcTouched ?? 0} archivos de src/ tocados`;
  if (isMassiveRefactor(m)) {
    return `refactor masivo: ${pct} de rojos (> ${THRESHOLD_PROPORTION_REDS * 100} %) y ${structural}`;
  }
  const falta = p <= THRESHOLD_PROPORTION_REDS
    ? `los rojos son ${pct} (no pasan del ${THRESHOLD_PROPORTION_REDS * 100} %)`
    : `no hay cambio estructural (${structural})`;
  return `no es refactor masivo: ${falta}`;
}
