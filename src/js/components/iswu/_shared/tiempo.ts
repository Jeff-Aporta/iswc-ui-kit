// @contexto INDICE.md · agents/skills/README.md
/**
 * tiempo.ts — las reglas del tiempo que comparten varios componentes (NO DOM): el instante de un sello de
 * fecha, los segundos y los minutos que pasan desde entonces y el cronómetro como se ve (mm:ss).
 *
 * Viven aquí (y no en el componente que los usa) para que las pruebas los comprueben sin navegador y para
 * que no se copien de un dominio a otro.
 */

/** El instante de un sello de fecha (ISO o milisegundos; 0 cuando no se puede leer). */
export function sentAt(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const text = String(value ?? '').trim();
  if (!text) return 0;
  const time = Date.parse(text);
  return Number.isFinite(time) ? time : 0;
}

/** Los segundos que han pasado desde el sello (nunca menos de cero). */
export function elapsedSeconds(sent: number, now: number): number {
  if (!sent) return 0;
  const seconds = Math.floor((now - sent) / 1000);
  return seconds > 0 ? seconds : 0;
}

/** Los minutos que han pasado desde el sello (nunca menos de cero). */
export function elapsedMinutes(sent: number, now: number): number {
  return Math.floor(elapsedSeconds(sent, now) / 60);
}

/** El cronómetro como se ve (mm:ss; de más de una hora deja fuera las horas). */
export function formatStopwatch(seconds: number): string {
  const total = Math.max(0, Math.trunc(Number.isFinite(seconds) ? seconds : 0));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}
