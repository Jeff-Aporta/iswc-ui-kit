// @contexto INDICE.md · src/components/offline/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import type { OfflineIndicatorEventos } from './schemas/offline-indicator.schemas.js';
import { ESTADOS_CONEXION, hayRiesgo, iconoDeEstado, normalizarEstado } from './utils/offline-indicator.js';
import type { EstadoConexion } from './utils/offline-indicator.js';
import { guardarEstado, leerEstado } from './utils/offline-der.js';
import css from 'iswc:css';

/**
 * `<iswc-offline-indicator>` — el estado de conexión de la app (en línea, caída o forzado) y el aviso del
 * riesgo de perder información cuando no hay conexión.
 *
 * Es un Web Component vanilla con Shadow DOM, sobre el molde reactivo del kit (`IswcReactive`): estados, foco y
 * eventos tipados.
 *
 *   <iswc-offline-indicator base="iswc-app" pendientes="3"></iswc-offline-indicator>
 *
 * Atributos
 *   estado      online | offline | forced — el estado de conexión (vacío = el que esté en la base de datos).
 *   pendientes  los cambios que aún no se han sincronizado.
 *   base        la base de datos del navegador donde se recuerda el estado (vacío = no se recuerda).
 *   auto        si escucha los eventos de conexión del navegador (por defecto sí).
 *   forzable    si se puede poner en modo avión con el botón (por defecto sí).
 *
 * Propiedades
 *   estadoActual  EstadoConexion — el estado que se ve ahora.
 *   pendientesActual number — los cambios sin sincronizar que se ven ahora.
 *   hayRiesgo     boolean — si se avisa del riesgo de perder información.
 *
 * Slots
 *   aviso   lo que se pinta en el aviso (la app).
 *
 * Eventos
 *   iswc-offline-change detail: { estado, pendientes, riesgo } — cambió el estado de conexión.
 *   iswc-offline-load   detail: { estado, pendientes, riesgo } — se cargó el estado de conexión.
 *
 * CSS parts: base, icono, etiqueta, pendientes, aviso, forzar
 * Custom states: online, offline, forced, riesgo
 */
(() => {
  registrarTerminos('es', {
    estadoOnline: 'En línea',
    estadoOffline: 'Sin conexión',
    estadoForced: 'Modo avión',
    pendientes: (numero: number) => (numero === 1 ? '1 pendiente' : `${numero} pendientes`),
    avisoForzado: 'Modo avión: la app no sincroniza hasta que se quite.',
    avisoCaida: (numero: number) => `Sin conexión: ${numero} cambios sin sincronizar pueden perderse.`,
    avisoCaidaSinPendientes: 'Sin conexión: se puede perder información.',
    forzar: 'Activar el modo avión',
    restablecer: 'Quitar el modo avión',
    botonForzar: 'Modo avión',
  });

  class IswcOfflineIndicator extends IswcReactive {
    static override tag = 'iswc-offline-indicator';
    declare static events: OfflineIndicatorEventos;
    static override css = css;
    static override deps = ['iswc-icon'];

    /** El estado de conexión que se pinta (vacío = el que esté en la base de datos). */
    @prop({ enum: [...ESTADOS_CONEXION, ''], attr: 'estado' }) accessor estadoConexion = '';

    /** Los cambios que aún no se han sincronizado. */
    @prop({ type: 'num' }) accessor pendientes = 0;

    /** La base de datos del navegador donde se recuerda el estado (vacío = no se recuerda). */
    @prop({ vacio: true }) accessor base = '';

    /** Si escucha los eventos de conexión del navegador. */
    @prop({ type: 'bool', attr: 'auto' }) accessor automatico = true;

    /** Si se puede poner en modo avión con el botón. */
    @prop({ type: 'bool', attr: 'forzable' }) accessor forzable = true;

    /** El estado de conexión que se ve ahora (el modelo). */
    #estado: EstadoConexion = 'online';

    /** Los cambios sin sincronizar que se ven ahora (el modelo). */
    #pendientes = 0;

    /** Si el estado viene de la base de datos (entonces la propiedad no lo cambia). */
    #desdeBase = false;

    /** Si se puso en modo avión desde esta sesión (no se quita solo al volver la conexión). */
    #forzado = false;

    /** Si ya se empezo a leer la base de datos (para no leerla dos veces). */
    #leido = false;

    /** Si la carga de la base de datos ya termino (entonces se puede guardar). */
    #cargado = false;

    /** La funcion de quitar los escuchas del navegador. */
    #soltarEscucha: (() => void) | null = null;

    override onConnected(): void {
      this.#estado = normalizarEstado(this.estadoConexion || 'online');
      this.#pendientes = Math.max(0, Math.trunc(Number(this.pendientes) || 0));
      this.#escuchaNavegador();
      void this.#cargar();
    }

    override onDisconnected(): void {
      this.#soltarEscucha?.();
      this.#soltarEscucha = null;
    }

    override actualizado(): void {
      this.estado('online', this.#estado === 'online');
      this.estado('offline', this.#estado === 'offline');
      this.estado('forced', this.#estado === 'forced');
      this.estado('riesgo', hayRiesgo(this.#estado, this.#pendientes));
    }

    /** El estado de conexión que se ve ahora. */
    get estadoActual(): EstadoConexion {
      return this.#estado;
    }

    /** Los cambios sin sincronizar que se ven ahora. */
    get pendientesActual(): number {
      return this.#pendientes;
    }

    /** Si se avisa del riesgo de perder información. */
    get hayRiesgo(): boolean {
      return hayRiesgo(this.#estado, this.#pendientes);
    }

    /** El estado que se escribe en la propiedad cambia (la app lo pone). */
    @watch('estadoConexion')
    onEstadoChanged(): void {
      if (this.#desdeBase) return;
      this.#estado = normalizarEstado(this.estadoConexion || 'online');
      this.solicitarRender();
      this.#avisaCambio();
      if (this.#cargado) void this.#guardar();
    }

    /** Los pendientes que se escriben en la propiedad cambian. */
    @watch('pendientes')
    onPendientesChanged(): void {
      if (this.#desdeBase) return;
      this.#pendientes = Math.max(0, Math.trunc(Number(this.pendientes) || 0));
      this.solicitarRender();
      this.#avisaCambio();
      if (this.#cargado) void this.#guardar();
    }

    // ---- public API ---------------------------------------------------------

    /** Pone el modo avión (la app deja de sincronizar) o lo quita. */
    forzarOffline(forzado = true): void {
      this.#forzado = forzado;
      this.#estado = forzado ? 'forced' : 'online';
      this.solicitarRender();
      this.#avisaCambio();
      void this.#guardar();
    }

    /** Vuelve al estado que tiene el navegador (quita el modo avión). */
    restablecer(): void {
      this.#forzado = false;
      this.#estado = typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'online';
      this.solicitarRender();
      this.#avisaCambio();
      void this.#guardar();
    }

    // ---- view ---------------------------------------------------------------

    override render(): Resultado | null {
      const estado = this.#estado;
      const pendientes = this.#pendientes;
      const riesgo = hayRiesgo(estado, pendientes);
      const aviso = this.#aviso(estado, pendientes);
      return html`
        <div class="base" part="base" role="status" aria-live="polite" data-estado=${estado}>
          <span class="icono" part="icono" aria-hidden="true"><iswc-icon icon=${iconoDeEstado(estado)}></iswc-icon></span>
          <span class="etiqueta" part="etiqueta">${this.t(this.#claveEstado(estado))}</span>
          <span class="pendientes" part="pendientes" ?hidden=${pendientes <= 0}>${this.t('pendientes', pendientes)}</span>
          <button
            class="forzar"
            part="forzar"
            type="button"
            ?hidden=${!this.forzable}
            aria-pressed=${estado === 'forced' ? 'true' : 'false'}
            aria-label=${this.t(estado === 'forced' ? 'restablecer' : 'forzar')}
            @click=${(): void => this.#alternaForzado()}
          >${this.t('botonForzar')}</button>
        </div>
        <p class="aviso" part="aviso" ?hidden=${!riesgo}>
          <slot name="aviso">${aviso}</slot>
        </p>`;
    }

    // ---- private ------------------------------------------------------------

    /** La clave del termino del estado. */
    #claveEstado(estado: EstadoConexion): string {
      if (estado === 'forced') return 'estadoForced';
      if (estado === 'offline') return 'estadoOffline';
      return 'estadoOnline';
    }

    /** El texto del aviso de riesgo (si lo hay). */
    #aviso(estado: EstadoConexion, pendientes: number): string {
      if (!hayRiesgo(estado, pendientes)) return '';
      if (estado === 'forced') return this.t('avisoForzado');
      if (pendientes > 0) return this.t('avisoCaida', pendientes);
      return this.t('avisoCaidaSinPendientes');
    }

    /** El boton de modo avión (alterna). */
    #alternaForzado(): void {
      if (this.#estado === 'forced') this.restablecer();
      else this.forzarOffline(true);
    }

    /** Avisa de que el estado cambio. */
    #avisaCambio(): void {
      this.emit('iswc-offline-change', {
        estado: this.#estado,
        pendientes: this.#pendientes,
        riesgo: this.hayRiesgo,
      });
    }

    /** Escucha los eventos de conexion del navegador (la caida y la vuelta). */
    #escuchaNavegador(): void {
      if (!this.automatico || typeof window === 'undefined') return;
      const caida = (): void => {
        if (this.#forzado) return;
        this.#estado = 'offline';
        this.solicitarRender();
        this.#avisaCambio();
      };
      const vuelta = (): void => {
        if (this.#forzado) return;
        this.#estado = 'online';
        this.solicitarRender();
        this.#avisaCambio();
      };
      window.addEventListener('offline', caida);
      window.addEventListener('online', vuelta);
      this.#soltarEscucha = (): void => {
        window.removeEventListener('offline', caida);
        window.removeEventListener('online', vuelta);
      };
    }

    /** Carga el estado: de la base de datos del navegador si la hay, si no de las propiedades. */
    async #cargar(): Promise<void> {
      if (this.#leido) return;
      this.#leido = true;
      const guardado = await leerEstado(this.base);
      if (guardado && !this.#forzado) {
        this.#desdeBase = true;
        this.#estado = guardado.estado;
        this.#pendientes = guardado.pendientes;
        this.#forzado = guardado.estado === 'forced';
        this.solicitarRender();
      }
      this.#cargado = true;
      this.emit('iswc-offline-load', {
        estado: this.#estado,
        pendientes: this.#pendientes,
        riesgo: this.hayRiesgo,
      });
    }

    /** Guarda el estado en la base de datos del navegador (si hay base). */
    async #guardar(): Promise<void> {
      if (!this.base) return;
      await guardarEstado(this.base, this.#estado, this.#pendientes);
    }
  }

  define(IswcOfflineIndicator, 'IswcOfflineIndicator');
})();
