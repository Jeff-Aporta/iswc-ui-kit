// Las reglas del optimizador de animaciones, sin DOM: el equipo llega por `MotionEnv`.

export const MOTION_MODES = ['auto', 'full', 'lite'] as const;
export type MotionMode = (typeof MOTION_MODES)[number];
export const MOTION_KEY = 'iswc:motion';

/** Por debajo de estos fotogramas por segundo, la muestra es lenta. */
const SLOW_FPS = 40;
const SAMPLE_MS = 1500;
/** Un hueco así entre dos fotogramas es una pestaña dormida o un parón suelto, no un equipo lento. */
const STALL_MS = 1000;
/** Cuánto se espera para confirmar una muestra lenta (la primera suele coincidir con la carga). */
const CONFIRM_MS = 4000;
const RECHECK_MS = 60_000;

export type MotionEnv = { get(): string | null; set(value: string): void; mark(level: 'full' | 'lite'): void; reduced(): boolean; onReducedChange(listener: () => void): void; hidden(): boolean; frame(callback: (time: number) => void): void; later(callback: () => void, ms: number): void; every(callback: () => void, ms: number): void; };

export const readMode = (value: unknown): MotionMode => (MOTION_MODES.includes(value as MotionMode) ? (value as MotionMode) : 'auto');
export const nextMode = (mode: MotionMode): MotionMode => MOTION_MODES[(MOTION_MODES.indexOf(mode) + 1) % MOTION_MODES.length]!;

export function createMotion(env: MotionEnv) {
  let mode = readMode(env.get());
  /** Lo medido: una vez lento, se queda ligero hasta que cambie la elección (al aligerar, el ritmo sube y volvería a oscilar). */
  let slow = false;
  let strikes = 0;
  let sampling = false;
  let told = '';
  const listeners = new Set<() => void>();
  const isLite = (): boolean => mode === 'lite' || (mode === 'auto' && (slow || env.reduced()));

  function apply(): void {
    const level = isLite() ? 'lite' : 'full';
    env.mark(level);
    const now = `${mode} ${level}`;
    if (now === told) return;
    told = now;
    for (const listener of listeners) listener();
  }

  function measure(): void {
    if (sampling || slow || mode !== 'auto' || env.hidden() || env.reduced()) return;
    sampling = true;
    let frames = 0;
    let start = 0;
    let last = 0;
    const tick = (time: number): void => {
      const stalled = last > 0 && time - last > STALL_MS;
      if (stalled || env.hidden() || mode !== 'auto') { sampling = false; return; }
      last = time;
      if (!start) start = time;
      else frames++;
      if (time - start < SAMPLE_MS) return env.frame(tick);
      sampling = false;
      strikes = frames / ((time - start) / 1000) < SLOW_FPS ? strikes + 1 : 0;
      if (strikes === 1) env.later(measure, CONFIRM_MS);
      slow = strikes >= 2;
      apply();
    };
    env.frame(tick);
  }

  function restart(next: MotionMode): void {
    mode = next;
    slow = false;
    strikes = 0;
    apply();
    measure();
  }

  env.onReducedChange(() => { apply(); measure(); });
  env.every(measure, RECHECK_MS);
  apply();
  measure();

  return {
    get mode(): MotionMode { return mode; },
    get lite(): boolean { return isLite(); },
    setMode(next: MotionMode): void { env.set(readMode(next)); restart(readMode(next)); },
    cycle(): void { this.setMode(nextMode(mode)); },
    /** Relee lo guardado sin escribirlo (lo borró otro: `iswc-prefs-clear`). */
    reload(): void { restart(readMode(env.get())); },
    measure,
    subscribe(listener: () => void): () => void { listeners.add(listener); return () => { listeners.delete(listener); }; },
  };
}

export type Motion = ReturnType<typeof createMotion>;
