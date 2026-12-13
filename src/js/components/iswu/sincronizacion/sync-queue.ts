// @contexto INDICE.md · src/js/components/iswu/sincronizacion/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import '../actions/button.js';
import '../feedback/empty-state.js';
import '../feedback/tag.js';
import { motorDer } from '../../../base/der-navegador.js';
import type { SyncQueueEventos } from './schemas/sync-queue.schemas.js';
import {
  aplicarReintento,
  ENTIDAD_SINCRONIZACION,
  normalizarPendientes,
  ordenarPorSalida,
  pendienteDeFila,
  pendientesReintentables,
  siguienteEnSalida,
} from './utils/sync-queue.js';
import type { Pendiente } from './utils/sync-queue.js';
import css from 'iswc:css';

/**
 * `<iswc-sync-queue>` — la cola de lo pendiente de sincronizar: lo que falta por salir, en ORDEN DE SALIDA
 * (el primero en la cola es el primero que sale) y con REINTENTO (un fallo vuelve a la cola, al final, y suma
 * un intento).
 *
 * Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados. El estado de cada pendiente se pinta con `<iswc-tag>` (la etiqueta del kit)
 * y el reintento con `<iswc-button>` (el botón del kit); la cola vacía avisa con `<iswc-empty-state>`.
 *
 * Los pendientes viven en la base de datos del navegador (motor de DER, por CDN con el SHA fijado) y también
 * se leen de la propiedad `pendientes`. La base de datos manda cuando tiene datos.
 *
 *   <iswc-sync-queue base="iswc-demo-sync"></iswc-sync-queue>
 *
 * Atributos
 *   base        la base de datos del navegador de la que se leen los pendientes (vacío = solo la propiedad).
 *   pendientes  los pendientes (la semilla cuando la base de datos está vacía).
 *
 * Propiedades
 *   pendientesVisibles Pendiente[] — la cola, en orden de salida.
 *   total              number — cuántos pendientes hay.
 *   reintentables      number — cuántos pendientes fallaron (los que se pueden reintentar).
 *   siguiente          Pendiente | null — el pendiente que sale ahora.
 *
 * Slots
 *   cabecera   lo que se pinta en la cabecera (la app).
 *   vacio      lo que se pinta cuando no hay nada pendiente.
 *
 * Eventos
 *   iswc-sync-load  detail: { total, reintentables } — se cargaron los pendientes.
 *   iswc-sync-retry detail: { pendiente, total } — se reintentó un pendiente (vuelve al final de la cola).
 *
 * CSS parts: base, cabecera, titulo, conteo, cola, item, posicion, tipo, destino, estado, intentos, error,
 *            reintentar, vacio
 * Custom states: loading (está leyendo la base de datos), empty (no hay nada pendiente)
 */
(() => {
  registrarTerminos('es', {
    syncQueueTitle: 'Pendiente de sincronizar',
    syncQueueSummary: (total: number, reintentables: number) =>
      (total === 0 ? 'No hay nada pendiente' : `${total} pendiente${total === 1 ? '' : 's'}${reintentables ? ` · ${reintentables} con error` : ''}`),
    syncQueueEmptyTitle: 'Todo sincronizado',
    syncQueueEmptyText: 'No hay nada pendiente de enviar.',
    syncQueuePosition: (posicion: number) => `Sale en el puesto ${posicion}`,
    syncQueueAttempts: (intentos: number) => (intentos === 0 ? 'Sin intentos' : `${intentos} intento${intentos === 1 ? '' : 's'}`),
    syncQueueRetry: (tipo: string) => `Reintentar ${tipo}`,
    syncQueueRetryShort: 'Reintentar',
    syncQueueStatePending: 'Pendiente',
    syncQueueStateError: 'Con error',
    syncQueueNoType: 'Sin tipo',
  });

  class IswcSyncQueue extends IswcReactive {
    static override tag = 'iswc-sync-queue';
    declare static events: SyncQueueEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** La base de datos del navegador de la que se leen los pendientes (vacío = solo la propiedad). */
    @prop({ vacio: true }) accessor base = 'iswc-sync-queue';

    /** Los pendientes (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor pendientes: Partial<Pendiente>[] = [];

    /** La cola (los pendientes, en orden de salida). */
    #cola: Pendiente[] = [];

    /** Si los datos vienen de la base de datos (entonces la propiedad no los cambia). */
    #desdeBase = false;

    /** Si la pieza está leyendo la base de datos. */
    #cargando = false;

    /** El motor de la base de datos del navegador. */
    #motor: Awaited<ReturnType<typeof motorDer>> | null = null;

    override onConnected(): void {
      this.#cargando = true;
      this.estado('loading', true);
      void this.#leer();
    }

    override onDisconnected(): void {
      this.#motor = null;
    }

    override actualizado(): void {
      this.estado('loading', this.#cargando);
      this.estado('empty', this.total === 0);
    }

    /** Los pendientes de la propiedad cambian: se ven (si la base no los tiene). */
    @watch('pendientes')
    onPendientesChanged(): void {
      if (this.#desdeBase) return;
      this.#cola = ordenarPorSalida(normalizarPendientes(this.pendientes as unknown[]));
      this.solicitarRender();
    }

    // ---- API publica --------------------------------------------------------

    /** La cola, en orden de salida (una copia: quien la lee no toca el modelo). */
    get pendientesVisibles(): Pendiente[] {
      return this.#cola.map((pendiente) => ({ ...pendiente }));
    }

    /** Cuántos pendientes hay. */
    get total(): number {
      return this.#cola.length;
    }

    /** Cuántos pendientes fallaron (los que se pueden reintentar). */
    get reintentables(): number {
      return pendientesReintentables(this.#cola).length;
    }

    /** El pendiente que sale ahora (el primero de la cola); `null` cuando no hay cola. */
    get siguiente(): Pendiente | null {
      return siguienteEnSalida(this.#cola);
    }

    /** Vuelve a leer los pendientes de la base de datos. */
    async reload(): Promise<void> {
      await this.#leer();
    }

    /**
     * Reintenta un pendiente: vuelve a la cola como `pendiente`, suma un intento, se limpia el error y se
     * guarda en la base de datos. Avisa con `iswc-sync-retry`.
     */
    async reintentar(id: string): Promise<void> {
      const { pendientes, pendiente } = aplicarReintento(this.#cola, id, new Date().toISOString());
      if (!pendiente) return;
      this.#cola = pendientes;
      this.solicitarRender();
      await this.#guardar(pendiente);
      this.emit('iswc-sync-retry', { pendiente: { ...pendiente }, total: this.total });
    }

    // ---- vista --------------------------------------------------------------

    override render(): Resultado | null {
      const cola = this.#cola;
      return html`
        <div class="base" part="base">
          <header class="cabecera" part="cabecera">
            <h3 class="titulo" part="titulo">${this.t('syncQueueTitle')}</h3>
            <span class="conteo" part="conteo" aria-live="polite">${this.t('syncQueueSummary', this.total, this.reintentables)}</span>
            <slot name="cabecera"></slot>
          </header>
          <ol class="cola" part="cola" aria-busy=${this.#cargando ? 'true' : 'false'}>
            ${repetir(cola, (pendiente: Pendiente) => pendiente.id, (pendiente: Pendiente, indice: number) => this.#item(pendiente, indice + 1))}
          </ol>
          <div class="vacio" part="vacio" ?hidden=${this.total > 0}>
            <iswc-empty-state estado="vacio" titulo=${this.t('syncQueueEmptyTitle')} texto=${this.t('syncQueueEmptyText')}></iswc-empty-state>
            <slot name="vacio"></slot>
          </div>
        </div>`;
    }

    // ---- privado ------------------------------------------------------------

    /** Un pendiente de la cola (la posición de salida, el tipo, el destino, el estado y el reintento). */
    #item(pendiente: Pendiente, posicion: number): Resultado {
      const conError = pendiente.estado === 'error';
      return html`
        <li class="item" part="item" data-id=${pendiente.id} data-estado=${pendiente.estado}>
          <span class="posicion" part="posicion" aria-label=${this.t('syncQueuePosition', posicion)}>${posicion}</span>
          <div class="datos" part="datos">
            <span class="tipo" part="tipo">${pendiente.tipo || this.t('syncQueueNoType')}</span>
            <span class="destino" part="destino">${pendiente.destino}</span>
            <span class="intentos" part="intentos">${this.t('syncQueueAttempts', pendiente.intentos)}</span>
          </div>
          <iswc-tag class="estado" part="estado" color=${conError ? 'danger' : 'neutral'}>
            ${conError ? this.t('syncQueueStateError') : this.t('syncQueueStatePending')}
          </iswc-tag>
          ${pendiente.error ? html`<p class="error" part="error">${pendiente.error}</p>` : ''}
          ${conError
            ? html`<iswc-button
                class="reintentar"
                part="reintentar"
                variant="plain"
                aria-label=${this.t('syncQueueRetry', pendiente.tipo || this.t('syncQueueNoType'))}
                @click=${(): void => {
                  void this.reintentar(pendiente.id);
                }}
              >${this.t('syncQueueRetryShort')}</iswc-button>`
            : ''}
        </li>`;
    }

    // ---- los datos ----------------------------------------------------------

    /** Lee los pendientes de la base de datos del navegador (si no hay, se queda con la semilla). */
    async #leer(): Promise<void> {
      const base = this.base;
      if (base) {
        try {
          const motor = await motorDer(base, [ENTIDAD_SINCRONIZACION]);
          this.#motor = motor;
          const filas = await motor.listar(ENTIDAD_SINCRONIZACION.plural);
          if (filas.length) {
            this.#cola = ordenarPorSalida(normalizarPendientes(filas.map((fila) => pendienteDeFila(fila as Record<string, unknown>))));
            this.#desdeBase = true;
          }
        } catch {
          /* la base no se pudo leer: se queda con la propiedad */
        }
      }
      if (!this.#desdeBase) {
        this.#cola = ordenarPorSalida(normalizarPendientes(this.pendientes as unknown[]));
      }
      this.#cargando = false;
      this.solicitarRender();
      this.emit('iswc-sync-load', { total: this.total, reintentables: this.reintentables });
    }

    /** Guarda el reintento en la base de datos del navegador (si hay base). */
    async #guardar(pendiente: Pendiente): Promise<void> {
      const motor = this.#motor;
      if (!motor) return;
      try {
        await motor.actualizar(ENTIDAD_SINCRONIZACION.plural, pendiente.id, {
          estado: pendiente.estado,
          intentos: pendiente.intentos,
          error: pendiente.error,
          creado: pendiente.creado,
        });
      } catch {
        /* la base no se pudo escribir: la cola ya esta actualizada en memoria */
      }
    }
  }

  define(IswcSyncQueue);
})();
