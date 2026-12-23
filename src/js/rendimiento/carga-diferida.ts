// @contexto INDICE.md · src/js/rendimiento/carga-diferida.md
/**
 * carga-diferida.ts — programador de carga escalonada (transversal, sin dependencias).
 *
 * Difiere el trabajo NO crítico para después del primer pintado, en ratos libres del hilo
 * (`requestIdleCallback`, con `setTimeout` de respaldo) y en trozos que nunca pasan del presupuesto
 * (por defecto 8 ms) para no producir tareas largas (TBT). Ver `carga-diferida.md`.
 */

/** Opciones de una tarea diferida. */
export type OpcionesReposo = { timeout?: number };

type Deadline = { timeRemaining(): number; didTimeout: boolean };
type ConReposo = typeof globalThis & { requestIdleCallback?: (cb: (d: Deadline) => void, o?: { timeout: number }) => number; scheduler?: { yield?: () => Promise<void> } };

const g = globalThis as ConReposo;

/** Corre `fn` en un rato libre del hilo (o al vencer `timeout`). Devuelve una promesa con su resultado. */
export function enReposo<T>(fn: (d: Deadline) => T, { timeout = 2000 }: OpcionesReposo = {}): Promise<T> {
  return new Promise<T>((resolver, rechazar) => {
    const correr = (d: Deadline) => {
      try {
        resolver(fn(d));
      } catch (e) {
        rechazar(e);
      }
    };
    if (typeof g.requestIdleCallback === 'function') g.requestIdleCallback(correr, { timeout });
    else {
      const t0 = Date.now();
      setTimeout(() => correr({ didTimeout: false, timeRemaining: () => Math.max(0, 16 - (Date.now() - t0)) }), 1);
    }
  });
}

/** Cede el hilo (deja pintar y atender la entrada) y vuelve. Usa `scheduler.yield` si existe. */
export function ceder(): Promise<void> {
  if (typeof g.scheduler?.yield === 'function') return g.scheduler.yield();
  return new Promise((r) => setTimeout(r, 0));
}

/** Resuelve tras el primer pintado del documento (dos `requestAnimationFrame`, o `setTimeout` sin rAF). */
export function trasPrimerPintado(): Promise<void> {
  return new Promise((r) => {
    if (typeof requestAnimationFrame !== 'function') return void setTimeout(r, 0);
    requestAnimationFrame(() => requestAnimationFrame(() => r()));
  });
}

/** Resuelve cuando el documento terminó de cargar (`load`), sin esperar si ya cargó. */
export function trasCarga(): Promise<void> {
  if (typeof document === 'undefined' || document.readyState === 'complete') return Promise.resolve();
  return new Promise((r) => addEventListener('load', () => r(), { once: true }));
}

/**
 * Recorre `items` en trozos que no pasan de `presupuesto` ms y cede el hilo entre trozos.
 * Sirve para pintar listas largas o hidratar muchas piezas sin tareas largas.
 */
export async function porTrozos<T>(items: Iterable<T>, fn: (item: T, i: number) => void, { presupuesto = 8 } = {}): Promise<void> {
  let i = 0;
  let t0 = performance.now();
  for (const item of items) {
    fn(item, i++);
    if (performance.now() - t0 >= presupuesto) {
      await ceder();
      t0 = performance.now();
    }
  }
}

/** Prioridad de una tarea de la cola: `critica` corre ya, `visible` tras el primer pintado, `reposo` en ratos libres. */
export type Prioridad = 'critica' | 'visible' | 'reposo';

/**
 * Cola de carga escalonada. Las tareas `critica` corren al encolarse; las `visible`, tras el primer
 * pintado; las `reposo`, de una en una en ratos libres. El orden lo fija la cola, no el temporizador de
 * cada clase: una tarea `visible` encolada antes que una `reposo` corre antes (el drenaje vacía primero
 * lo visible y solo después lo que espera un rato libre). `listo()` resuelve cuando la cola se vacía.
 */
export class ColaDiferida {
  #pendientes: Promise<unknown>[] = [];
  #visibles: Array<() => unknown> = [];
  #reposo: Array<() => unknown> = [];
  #drenando = false;

  readonly opciones: OpcionesReposo;

  constructor(opciones: OpcionesReposo = {}) {
    this.opciones = opciones;
  }

  /** Encola `fn` con su prioridad y devuelve la promesa de su resultado. */
  agregar<T>(fn: () => T | Promise<T>, prioridad: Prioridad = 'reposo'): Promise<T> {
    let p: Promise<T>;
    if (prioridad === 'critica') p = Promise.resolve().then(fn);
    else {
      const cola = prioridad === 'visible' ? this.#visibles : this.#reposo;
      p = new Promise<T>((resolver, rechazar) => cola.push(() => Promise.resolve().then(fn).then(resolver, rechazar)));
      this.#drenar();
    }
    this.#pendientes.push(p.catch(() => undefined));
    return p;
  }

  /** Tareas en espera de un rato libre. */
  get enEspera(): number {
    return this.#reposo.length;
  }

  /** Resuelve cuando todo lo encolado hasta ahora terminó (aunque haya fallado). */
  async listo(): Promise<void> {
    while (this.#pendientes.length) {
      const lote = this.#pendientes.splice(0);
      await Promise.all(lote);
    }
  }

  async #drenar(): Promise<void> {
    if (this.#drenando) return;
    this.#drenando = true;
    try {
      while (this.#visibles.length || this.#reposo.length) {
        if (this.#visibles.length) {
          await trasPrimerPintado();
          while (this.#visibles.length) {
            const tarea = this.#visibles.shift();
            if (tarea) await tarea();
          }
          continue;
        }
        await enReposo(async () => {}, this.opciones);
        if (this.#visibles.length) continue;
        const tarea = this.#reposo.shift();
        if (tarea) await tarea();
      }
    } finally {
      this.#drenando = false;
    }
  }
}
