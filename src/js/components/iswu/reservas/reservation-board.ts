// @contexto INDICE.md · src/js/components/iswu/reservas/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type Reservation } from '../forms/schemas.ts';
import { type ReservationBoardEvents } from './schemas.ts';
import { saveStateReservation, readReservations } from '../forms/utils/full-calendar-reservations.js';
import {
  withState,
  statesPresent,
  StateLabel,
  TodayDate,
  filterByState,
  filterByShift,
  formatsDate,
  sortByTime,
  DateReservations,
  shiftsPresent,
} from './utils/reservation-board.js';
import css from 'iswc:css';

/**
 * `<iswc-reservation-board>` — la agenda de reservas por día: la lista del día, el estado de cada
 * una, el filtro por estado y por turno y la ficha de la reserva elegida.
 *
 * Es un Web Component vanilla con Shadow DOM, sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados.
 *
 * Los datos viven en la base de datos del navegador (el motor de DER, por CDN con el SHA pinado);
 * también se leen de la propiedad `reservas`. La base de datos manda cuando tiene datos.
 *
 *   <iswc-reservation-board base="iswc-demo-reservas" fecha="2026-12-12"></iswc-reservation-board>
 *
 * Atributos
 *   base      la base de datos del navegador de la que se leen las reservas (vacío = solo la propiedad).
 *   fecha     el día que se ve (ISO `YYYY-MM-DD`; vacío = hoy).
 *   filtro-estado  el filtro por estado (vacío = todos).
 *   filtro-turno   el filtro por turno (vacío = todos).
 *   reservas  las reservas (la semilla cuando la base de datos está vacía).
 *
 * Propiedades
 *   reservasDelDia   Reserva[] — las reservas del día (antes del filtro).
 *   reservasVisibles Reserva[] — las que pasan el filtro.
 *   ficha            Reserva | null — la reserva abierta (la ficha).
 *   total            number — cuántas reservas hay en el día.
 *
 * Eventos
 *   iswc-reservation-load   detail: { fecha, total } — las reservas del día se cargaron.
 *   iswc-reservation-open   detail: { id, reserva } — se eligió una reserva (se abre su ficha).
 *   iswc-reservation-close  detail: { id } — se cerró la ficha.
 *   iswc-reservation-change detail: { id, estado } — cambió el estado de una reserva.
 *
 * CSS parts: base, cabecera, titulo, conteo, filtros, filtro, filtro-etiqueta, filtro-control,
 *            lista, fila, fila-boton, fila-hora, fila-cliente, fila-mesa, fila-personas, fila-estado,
 *            vacio, ficha, ficha-cabecera, ficha-titulo, ficha-cerrar, ficha-datos, ficha-dato,
 *            ficha-etiqueta, ficha-valor, ficha-notas, ficha-acciones, ficha-accion
 * Custom states: loading (está leyendo la base de datos), empty (no hay reservas que mostrar),
 *                selected (hay una ficha abierta)
 */
(() => {
  registrarTerminos('es', {
    agenda: 'Agenda de reservas',
    estado: 'Estado',
    turno: 'Turno',
    todos: 'Todos',
    sinReservas: 'No hay reservas para este día',
    sinCliente: 'Sin cliente',
    sinDato: 'Sin dato',
    personasEtiqueta: 'Personas',
    personas: (cuantas: number) => `${cuantas} ${cuantas === 1 ? 'persona' : 'personas'}`,
    resumen: (visibles: number, total: number) => `${visibles} de ${total} reservas`,
    abrirReserva: (cliente: string, hora: string) => `Abrir la ficha de ${cliente} (${hora})`,
    cardTitle: 'Ficha de la reserva',
    cliente: 'Cliente',
    fecha: 'Fecha',
    hora: 'Hora',
    mesa: 'Mesa',
    notas: 'Notas',
    cerrarFicha: 'Cerrar la ficha',
    confirmar: 'Confirmar',
    cancelar: 'Cancelar la reserva',
    reservationConfirmed: 'Reserva confirmada',
    reservationCancelled: 'Reserva cancelada',
  });

  class IswcReservationBoard extends IswcReactive {
    static override tag = 'iswc-reservation-board';
    declare static events: ReservationBoardEvents;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** La base de datos del navegador de la que se leen las reservas (vacío = solo la propiedad). */
    @prop({ vacio: true }) accessor base = 'iswc-reservation-board';

    /** El día que se ve (ISO `YYYY-MM-DD`; vacío = hoy). */
    @prop() accessor fecha = '';

    /** El filtro por estado (vacío = todos). */
    @prop() accessor filtroEstado = '';

    /** El filtro por turno (vacío = todos). */
    @prop() accessor filtroTurno = '';

    /** Las reservas (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor reservas: Partial<Reservation>[] = [];

    /** Las reservas que se guardan (el modelo). */
    #reservas: Reservation[] = [];

    /** El id de la reserva abierta (la ficha). */
    #seleccion = '';

    /** Si los datos vienen de la base de datos (entonces la propiedad no los cambia). */
    #desdeBase = false;

    /** Si la pieza está leyendo la base de datos. */
    #cargando = false;

    override onConnected(): void {
      this.#cargando = true;
      this.estado('loading', true);
      void this.#leer();
      this.shadowRoot?.addEventListener('keydown', (evento) => {
        if (evento.key !== 'Escape') return;
        if (!this.#seleccion) return;
        this.cerrarFicha();
      });
    }

    override actualizado(): void {
      this.estado('loading', this.#cargando);
      this.estado('empty', this.reservationsVisible.length === 0);
      this.estado('selected', !!this.#seleccion);
    }

    /** Las reservas de la semilla cambian: se repinta la agenda. */
    @watch('reservas')
    onReservationsChanged(): void {
      if (this.#desdeBase) return;
      this.#applySeed();
    }

    /** El día cambia: se repinta la agenda (y se cierra la ficha de otro día). */
    @watch('fecha')
    onDateChanged(): void {
      this.#closeSilent();
      this.solicitarRender();
    }

    /** El filtro por estado cambia: se repinta la agenda. */
    @watch('filtroEstado')
    onFilterStateChanged(): void {
      this.solicitarRender();
    }

    /** El filtro por turno cambia: se repinta la agenda. */
    @watch('filtroTurno')
    onFilterShiftChanged(): void {
      this.solicitarRender();
    }

    // ---- public API --------------------------------------------------------

    /** Las reservas del día (antes del filtro). */
    get DayReservations(): Reservation[] {
      return sortByTime(DateReservations(this.#reservas, this.#dia()));
    }

    /** Las reservas del día que pasan el filtro. */
    get reservationsVisible(): Reservation[] {
      const byState = filterByState(this.DayReservations, this.filtroEstado);
      return filterByShift(byState, this.filtroTurno);
    }

    /** La reserva abierta (la ficha). */
    get ficha(): Reservation | null {
      if (!this.#seleccion) return null;
      return this.#reservas.find((reserva) => reserva.id === this.#seleccion) ?? null;
    }

    /** Cuántas reservas hay en el día. */
    get total(): number {
      return this.DayReservations.length;
    }

    /** El día que se ve (el de `fecha` o, si está vacío, hoy). */
    get dia(): string {
      return this.#dia();
    }

    /** Abre la ficha de una reserva (la elige). */
    abrirReserva(id: string): void {
      const reserva = this.#reservas.find((candidata) => candidata.id === id);
      if (!reserva) return;
      this.#seleccion = id;
      this.solicitarRender();
      void this.actualizacionCompleta.then(() => {
        this.shadowRoot?.getElementById('ficha-titulo')?.focus();
      });
      this.emit('iswc-reservation-open', { id, reserva });
    }

    /** Cierra la ficha de la reserva. */
    cerrarFicha(): void {
      const id = this.#seleccion;
      if (!id) return;
      this.#closeSilent();
      this.emit('iswc-reservation-close', { id });
    }

    /** Cambia el estado de una reserva (y lo guarda en la base de datos del navegador). */
    /**
     * @deprecated Renombrado a `changeState` (migración de idioma, 11-dic-2026).
     * Se retira tras la Ola 6: no usar en código nuevo.
     */
    get changeState(): typeof this.changeState {
      return this.changeState.bind(this);
    }

    /**
     * @deprecated Renombrado a `changeState` (migración de idioma, 11-dic-2026).
     * Se retira tras la Ola 6: no usar en código nuevo.
     */
    get cambiarEstado(): typeof this.changeState {
      return this.changeState.bind(this);
    }

    changeState(id: string, estado: string): void {
      if (!id || !estado) return;
      this.#reservas = withState(this.#reservas, id, estado);
      this.solicitarRender();
      this.emit('iswc-reservation-change', { id, estado });
      if (!this.base) return;
      void saveStateReservation(this.base, id, estado);
    }

    // ---- view ---------------------------------------------------------------

    override render(): Resultado | null {
      const visibles = this.reservationsVisible;
      const ficha = this.ficha;
      const dia = this.#dia();
      return html`
        <div class="base" part="base">
          <header class="cabecera" part="cabecera">
            <h3 class="titulo" part="titulo">${this.t('agenda')}</h3>
            <span class="conteo" part="conteo" aria-live="polite">${this.t('resumen', visibles.length, this.total)}</span>
          </header>
          <div class="filtros" part="filtros">
            <label class="filtro" part="filtro">
              <span class="filtro-etiqueta" part="filtro-etiqueta">${this.t('estado')}</span>
              <select
                class="filtro-control"
                part="filtro-control"
                .value=${this.filtroEstado}
                @change=${(evento: Event): void => { this.filtroEstado = (evento.target as HTMLSelectElement).value; }}
              >
                <option value="">${this.t('todos')}</option>
                ${repetir(statesPresent(this.DayReservations), (estado: string) => estado, (estado: string) => html`<option value=${estado}>${StateLabel(estado)}</option>`)}
              </select>
            </label>
            <label class="filtro" part="filtro">
              <span class="filtro-etiqueta" part="filtro-etiqueta">${this.t('turno')}</span>
              <select
                class="filtro-control"
                part="filtro-control"
                .value=${this.filtroTurno}
                @change=${(evento: Event): void => { this.filtroTurno = (evento.target as HTMLSelectElement).value; }}
              >
                <option value="">${this.t('todos')}</option>
                ${repetir(shiftsPresent(this.DayReservations), (turno: string) => turno, (turno: string) => html`<option value=${turno}>${turno}</option>`)}
              </select>
            </label>
            <p class="fecha" part="fecha">${formatsDate(dia, this.locale)}</p>
          </div>
          <ul class="lista" part="lista">
            ${repetir(visibles, (reserva: Reservation) => reserva.id, (reserva: Reservation) => this.#fila(reserva))}
          </ul>
          <p class="vacio" part="vacio" ?hidden=${visibles.length > 0}>${this.t('sinReservas')}</p>
          ${ficha ? this.#ficha(ficha) : ''}
        </div>`;
    }

    // ---- private ------------------------------------------------------------

    /** Una reserva de la lista (la fila). */
    #fila(reserva: Reservation): Resultado {
      const estado = (reserva.estado ?? '').trim();
      const cliente = (reserva.cliente ?? '').trim() || this.t('sinCliente');
      const hora = (reserva.hora ?? '').trim();
      const mesa = (reserva.mesa ?? '').trim();
      const personas = reserva.personas ?? 0;
      return html`
        <li class="fila" part="fila" data-id=${reserva.id} data-estado=${estado}>
          <button
            class="fila-boton"
            part="fila-boton"
            type="button"
            aria-label=${this.t('abrirReserva', cliente, hora || this.t('sinDato'))}
            @click=${(): void => this.abrirReserva(reserva.id)}
          >
            <span class="fila-hora" part="fila-hora">${hora}</span>
            <span class="fila-cliente" part="fila-cliente">${cliente}</span>
            <span class="fila-mesa" part="fila-mesa">${mesa}</span>
            <span class="fila-personas" part="fila-personas">${personas ? this.t('personas', personas) : ''}</span>
            <span class="fila-estado" part="fila-estado" data-estado=${estado}>${StateLabel(estado)}</span>
          </button>
        </li>`;
    }

    /** La ficha de la reserva abierta. */
    #ficha(reserva: Reservation): Resultado {
      const estado = (reserva.estado ?? '').trim();
      const cliente = (reserva.cliente ?? '').trim() || this.t('sinCliente');
      const confirmada = estado.toLowerCase() === 'confirmada';
      return html`
        <section class="ficha" part="ficha" aria-labelledby="ficha-titulo">
          <header class="ficha-cabecera" part="ficha-cabecera">
            <h4 class="ficha-titulo" part="ficha-titulo" id="ficha-titulo" tabindex="-1">${cliente}</h4>
            <button
              class="ficha-cerrar"
              part="ficha-cerrar"
              type="button"
              aria-label=${this.t('cerrarFicha')}
              @click=${(): void => this.cerrarFicha()}
            >×</button>
          </header>
          <dl class="ficha-datos" part="ficha-datos">
            ${this.#dato(this.t('cliente'), cliente)}
            ${this.#dato(this.t('fecha'), formatsDate(reserva.fecha ?? '', this.locale) || this.t('sinDato'))}
            ${this.#dato(this.t('hora'), (reserva.hora ?? '').trim() || this.t('sinDato'))}
            ${this.#dato(this.t('mesa'), (reserva.mesa ?? '').trim() || this.t('sinDato'))}
            ${this.#dato(this.t('turno'), (reserva.turno ?? '').trim() || this.t('sinDato'))}
            ${this.#dato(this.t('estado'), StateLabel(estado) || this.t('sinDato'))}
            ${this.#dato(this.t('personasEtiqueta'), reserva.personas ? this.t('personas', reserva.personas) : this.t('sinDato'))}
          </dl>
          ${reserva.notas ? html`<p class="ficha-notas" part="ficha-notas">${reserva.notas}</p>` : ''}
          <div class="ficha-acciones" part="ficha-acciones">
            <button
              class="ficha-accion"
              part="ficha-accion"
              type="button"
              ?disabled=${confirmada}
              @click=${(): void => this.changeState(reserva.id, 'confirmada')}
            >${this.t('confirmar')}</button>
            <button
              class="ficha-accion"
              part="ficha-accion"
              type="button"
              @click=${(): void => this.changeState(reserva.id, 'cancelada')}
            >${this.t('cancelar')}</button>
          </div>
        </section>`;
    }

    /** Un dato de la ficha (la etiqueta y el valor). */
    #dato(etiqueta: string, valor: string): Resultado {
      return html`
        <div class="ficha-dato" part="ficha-dato">
          <dt class="ficha-etiqueta" part="ficha-etiqueta">${this.t(etiqueta)}</dt>
          <dd class="ficha-valor" part="ficha-valor">${valor}</dd>
        </div>`;
    }

    /** El día que se ve (el de `fecha` o, si está vacío, hoy). */
    #dia(): string {
      return this.fecha.trim() || TodayDate();
    }

    /** Cierra la ficha sin avisar (para cuando cambia el día). */
    #closeSilent(): void {
      this.#seleccion = '';
      this.solicitarRender();
    }

    // ---- the data ------------------------------------------------------------

    /** Lee la base de datos del navegador (si no hay, se queda con la semilla). */
    async #leer(): Promise<void> {
      const filas = this.base ? await readReservations(this.base) : [];
      if (filas.length) {
        this.#reservas = filas;
        this.#desdeBase = true;
      } else {
        this.#applySeed();
      }
      this.#cargando = false;
      this.solicitarRender();
      this.emit('iswc-reservation-load', { fecha: this.#dia(), total: this.total });
    }

    /** Se queda con las reservas de la propiedad (la semilla). */
    #applySeed(): void {
      this.#reservas = this.reservas.map((reserva) => ({
        id: String(reserva.id ?? ''),
        fecha: String(reserva.fecha ?? ''),
        hora: reserva.hora == null ? undefined : String(reserva.hora),
        mesa: reserva.mesa == null ? undefined : String(reserva.mesa),
        cliente: reserva.cliente == null ? undefined : String(reserva.cliente),
        estado: reserva.estado == null ? undefined : String(reserva.estado),
        turno: reserva.turno == null ? undefined : String(reserva.turno),
        personas: reserva.personas == null ? undefined : Number(reserva.personas),
        notas: reserva.notas == null ? undefined : String(reserva.notas),
      }));
      this.solicitarRender();
    }
  }

  define(IswcReservationBoard);
})();
