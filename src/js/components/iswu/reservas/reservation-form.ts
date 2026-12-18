// @contexto INDICE.md · src/components/reservas/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type Reservation } from '../forms/schemas.ts';
import { type ModeReservation, type ReservationFormEvents } from './schemas.ts';
import { saveReservation, readReservations, reservationById } from '../forms/utils/full-calendar-reservations.js';
import type { FieldReservation } from './utils/reservation-form.js';
import {
  RESERVATION_EMPTY,
  fieldsWithError,
  clientsOptions,
  tablesOptions,
  normalizeReservation,
  newIdReservation,
  shiftsOptions,
  validateReservation,
} from './utils/reservation-form.js';
import css from 'iswc:css';

/**
 * `<iswc-reservation-form>` — el alta y la edicion de una reserva: la fecha, la hora, la mesa, el turno y el
 * cliente.
 *
 * Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados.
 *
 * La reserva vive en la base de datos del navegador (motor de DER, por CDN con el SHA pinado): la misma tabla
 * `reservas` que usa el calendario. Sin base de datos, la reserva llega y sale por la propiedad `reserva`.
 *
 *   <iswc-reservation-form base="iswc-demo-reservas"></iswc-reservation-form>
 *
 * Attributes
 *   base          la base de datos del navegador de la que se leen y se escriben las reservas.
 *   reserva       la reserva que se edita (JSON; vacia = alta).
 *   reserva-id    el codigo de la reserva que se edita (se lee de la base de datos).
 *   mesas         las mesas que se pueden elegir (JSON).
 *   turnos        los turnos que se pueden elegir (JSON).
 *   clientes      los clientes que se pueden elegir (JSON).
 *   estado        el estado de la reserva nueva (el atributo `estado`; por defecto `pendiente`).
 *   guardar       si el envio guarda la reserva en la base de datos (true).
 *   con-notas     si se ven las notas de la reserva (true).
 *
 * Properties
 *   reservaActual  Reserva — la reserva que se esta editando (la del formulario).
 *   modo           'alta' | 'edicion' — si es un alta o una edicion.
 *   valido         boolean — si la reserva del formulario esta completa y es valida.
 *   errores        Record<string, string> — los errores de cada campo (los codigos).
 *
 * Slots
 *   acciones   lo que se pinta junto a los botones (los que pone la app).
 *
 * Events
 *   iswc-reservation-submit   detail: { reserva, modo } — se envio el formulario y la reserva es valida.
 *   iswc-reservation-save     detail: { reserva } — la reserva se guardo en la base de datos.
 *   iswc-reservation-cancel   detail: { id } — se cancelo el formulario.
 *   iswc-reservation-change   detail: { campo, valor, reserva } — cambio un campo.
 *   iswc-reservation-invalid  detail: { campos } — se quiso enviar con campos que faltan o estan mal.
 *
 * CSS parts: form, campos, titulo, campo, etiqueta, control, error, resumen, acciones, guardar, cancelar
 * Custom states: loading (lee la base de datos), editing (es una edicion), invalid (hay errores), saving (guarda)
 */
(() => {
  registrarTerminos('es', {
    reservaTitleAlta: 'Nueva reserva',
    reservaTitleEdicion: 'Editar reserva',
    reservaFecha: 'Fecha',
    reservaHora: 'Hora',
    reservaMesa: 'Mesa',
    reservaTurno: 'Turno',
    reservaCliente: 'Cliente',
    reservaPersonas: 'Comensales',
    reservaNotas: 'Notas',
    reservationWithoutTable: 'Sin mesa',
    reservaSave: 'Guardar reserva',
    reservaSaveChanges: 'Guardar cambios',
    reservaCancel: 'Cancelar',
    reservationSaved: 'Reserva guardada',
    reservationErrorRequired: 'Este campo es obligatorio',
    reservationErrorDate: 'La fecha no es válida',
    reservationErrorTime: 'La hora no es válida',
    reservationErrorPeople: 'Los comensales no pueden ser negativos',
    reservationErrorNotes: 'Las notas son demasiado largas',
    reservaSummary: (campos: string): string => `Faltan ${campos} para guardar la reserva`,
  });

/** El termino de i18n de cada codigo de error (el codigo es el dato; el termino, el texto). */
const TERMINO_ERROR: Record<string, string> = {
  obligatorio: 'reservationErrorRequired',
  fecha: 'reservationErrorDate',
  hora: 'reservationErrorTime',
  personas: 'reservationErrorPeople',
  notas: 'reservationErrorNotes',
};

  class IswcReservationForm extends IswcReactive {
    static override tag = 'iswc-reservation-form';
    declare static events: ReservationFormEvents;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** La base de datos del navegador de las reservas (vacia = no se guarda nada). */
    @prop({ vacio: true }) accessor base = 'iswc-reservas';

    /** La reserva que se edita (vacia = alta). */
    @prop({ type: 'json', reflect: false }) accessor reserva: Partial<Reservation> | null = null;

    /** El codigo de la reserva que se edita (se lee de la base de datos). */
    @prop({ attr: 'reserva-id', vacio: true }) accessor reservaId = '';

    /** Las mesas que se pueden elegir. */
    @prop({ type: 'json', reflect: false }) accessor mesas: Record<string, unknown>[] = [];

    /** Los turnos que se pueden elegir. */
    /**
     * @deprecated Renombrado a `shifts` (migración de idioma, 11-dic-2026).
     * Se retira tras la Ola 6: no usar en código nuevo.
     */
    get turnos(): Record<string, unknown>[] {
      return this.shifts;
    }
    set turnos(v: Record<string, unknown>[]) {
      this.shifts = v;
    }

    @prop({ type: 'json', reflect: false }) accessor shifts: Record<string, unknown>[] = [];

    /** Los clientes que se pueden elegir. */
    @prop({ type: 'json', reflect: false }) accessor clientes: Record<string, unknown>[] = [];

    /** El estado de la reserva nueva (el atributo `estado`). */
    @prop({ attr: 'estado' }) accessor estadoReserva = 'pendiente';

    /** Si el envio guarda la reserva en la base de datos. */
    @prop({ type: 'bool' }) accessor guardar = true;

    /** Si se ven las notas de la reserva. */
    @prop({ attr: 'con-notas', type: 'bool' }) accessor withNotes = true;

    /** La reserva que se esta editando (la del formulario). */
    #borrador: Reservation = { ...RESERVATION_EMPTY };

    /** La reserva como estaba cuando se cargo (a la que vuelve el formulario al cancelar). */
    #inicial: Reservation = { ...RESERVATION_EMPTY };

    /** Los errores de cada campo (los codigos). */
    #errores: Record<string, string> = {};

    /** Si ya se han mostrado los errores (a partir del primer envio fallido). */
    #showErrors = false;

    /** Si el formulario es un alta o una edicion. */
    #modo: ModeReservation = 'alta';

    /** Si se esta leyendo la base de datos. */
    #cargando = false;

    /** Si se esta guardando la reserva. */
    #guardando = false;

    override onConnected(): void {
      void this.#cargar();
    }

    override actualizado(): void {
      this.estado('loading', this.#cargando);
      this.estado('editing', this.#modo === 'edicion');
      this.estado('invalid', Object.keys(this.#errores).length > 0);
      this.estado('saving', this.#guardando);
      this.#syncLists();
    }

    /** La reserva que se edita cambio: se vuelve a cargar el formulario. */
    @watch('reserva')
    onReservationChanged(): void {
      void this.#cargar();
    }

    /** El codigo de la reserva cambio: se vuelve a cargar el formulario. */
    @watch('reservaId')
    onReservationIdChanged(): void {
      void this.#cargar();
    }

    /** El estado por defecto cambio: solo afecta a las reservas nuevas. */
    @watch('estadoReserva')
    onStateChanged(): void {
      if (this.#modo === 'edicion') return;
      this.#borrador = { ...this.#borrador, estado: this.estadoReserva };
    }

    // ---- API publica --------------------------------------------------------

    /** La reserva que se esta editando (una copia: quien la lee no toca el modelo). */
    get reservationCurrent(): Reservation {
      return { ...this.#borrador };
    }

    /** Si el formulario es un alta o una edicion. */
    get modo(): ModeReservation {
      return this.#modo;
    }

    /** `true` cuando la reserva del formulario esta completa y es valida. */
    get valido(): boolean {
      return Object.keys(validateReservation(this.#borrador)).length === 0;
    }

    /** Los errores de cada campo (los codigos de la regla). */
    get errores(): Record<string, string> {
      return { ...this.#errores };
    }

    /** Envia el formulario (guarda la reserva si todo esta bien). */
    async enviar(): Promise<void> {
      await this.#enviar();
    }

    /** Vuelve a como estaba el formulario (los cambios se pierden). */
    restablecer(): void {
      this.#borrador = { ...this.#inicial };
      this.#errores = {};
      this.#showErrors = false;
      this.solicitarRender();
      this.emit('iswc-reservation-cancel', { id: this.#borrador.id });
    }

    // ---- vista --------------------------------------------------------------

    override render(): Resultado | null {
      const borrador = this.#borrador;
      const errores = this.#showErrors ? this.#errores : {};
      const faltantes = fieldsWithError(this.#errores);
      return html`
        <form class="form" part="form" novalidate @submit=${(e: Event): void => { void this.#enviar(e); }}>
          <fieldset class="campos" part="campos" ?disabled=${this.#guardando}>
            <legend class="titulo" part="titulo">${this.#modo === 'edicion' ? this.t('reservaTitleEdicion') : this.t('reservaTitleAlta')}</legend>

            <p class="resumen" part="resumen" role="alert" ?hidden=${faltantes.length === 0}>
              ${this.t('reservaSummary', String(faltantes.length))}
            </p>

            ${this.#fieldDate(errores['fecha'] ?? '')}
            ${this.#fieldTime(errores['hora'] ?? '')}
            ${this.#fieldTable(errores['mesa'] ?? '')}
            ${this.#fieldShift(errores['turno'] ?? '')}
            ${this.#fieldClient(errores['cliente'] ?? '')}
            ${this.#fieldPeople(errores['personas'] ?? '')}
            ${this.withNotes ? this.#fieldNotes(errores['notas'] ?? '') : ''}
          </fieldset>

          <div class="acciones" part="acciones">
            <button class="guardar" part="guardar" type="submit" ?disabled=${this.#guardando}>
              ${this.#modo === 'edicion' ? this.t('reservaSaveChanges') : this.t('reservaSave')}
            </button>
            <button class="cancelar" part="cancelar" type="button" ?disabled=${this.#guardando} @click=${(): void => this.restablecer()}>
              ${this.t('reservaCancel')}
            </button>
            <slot name="acciones"></slot>
          </div>
        </form>`;
    }

    // ---- los campos ---------------------------------------------------------

    /** El campo de la fecha. */
    #fieldDate(error: string): Resultado {
      const control = html`<input class="control" part="control" id="campo-fecha" type="date" required
        .value=${this.#borrador.fecha ?? ''} aria-invalid=${error ? 'true' : 'false'} aria-describedby="error-fecha"
        @input=${(e: Event): void => this.#cambiar('fecha', e)} />`;
      return this.#campo('fecha', this.t('reservaFecha'), control, error);
    }

    /** El campo de la hora. */
    #fieldTime(error: string): Resultado {
      const control = html`<input class="control" part="control" id="campo-hora" type="time" required
        .value=${this.#borrador.hora ?? ''} aria-invalid=${error ? 'true' : 'false'} aria-describedby="error-hora"
        @input=${(e: Event): void => this.#cambiar('hora', e)} />`;
      return this.#campo('hora', this.t('reservaHora'), control, error);
    }

    /** El campo de la mesa (la lista de mesas o el texto, si no hay mesas). */
    #fieldTable(error: string): Resultado {
      const opciones = tablesOptions(this.mesas);
      const control = opciones.length
        ? html`<select class="control" part="control" id="campo-mesa" required
          aria-invalid=${error ? 'true' : 'false'} aria-describedby="error-mesa"
          @change=${(e: Event): void => this.#cambiar('mesa', e)}>
          ${repetir(opciones, (o: { id: string }) => o.id, (o: { id: string; texto: string; detalle: string }) => html`<option value=${o.id}>${o.texto}</option>`)}
        </select>`
        : html`<input class="control" part="control" id="campo-mesa" type="text" required
          .value=${this.#borrador.mesa ?? ''} aria-invalid=${error ? 'true' : 'false'} aria-describedby="error-mesa"
          @input=${(e: Event): void => this.#cambiar('mesa', e)} />`;
      return this.#campo('mesa', this.t('reservaMesa'), control, error);
    }

    /** El campo del turno (la lista de turnos o el texto, si no hay turnos). */
    #fieldShift(error: string): Resultado {
      const opciones = shiftsOptions(this.shifts);
      const control = opciones.length
        ? html`<select class="control" part="control" id="campo-turno" required
          aria-invalid=${error ? 'true' : 'false'} aria-describedby="error-turno"
          @change=${(e: Event): void => this.#cambiar('turno', e)}>
          ${repetir(opciones, (o: { id: string }) => o.id, (o: { id: string; texto: string; detalle: string }) => html`<option value=${o.id}>${o.texto}</option>`)}
        </select>`
        : html`<input class="control" part="control" id="campo-turno" type="text" required
          .value=${this.#borrador.turno ?? ''} aria-invalid=${error ? 'true' : 'false'} aria-describedby="error-turno"
          @input=${(e: Event): void => this.#cambiar('turno', e)} />`;
      return this.#campo('turno', this.t('reservaTurno'), control, error);
    }

    /** El campo del cliente (la lista de clientes o el texto, si no hay clientes). */
    #fieldClient(error: string): Resultado {
      const opciones = clientsOptions(this.clientes);
      const control = opciones.length
        ? html`<select class="control" part="control" id="campo-cliente" required
          aria-invalid=${error ? 'true' : 'false'} aria-describedby="error-cliente"
          @change=${(e: Event): void => this.#cambiar('cliente', e)}>
          ${repetir(opciones, (o: { id: string }) => o.id, (o: { id: string; texto: string; detalle: string }) => html`<option value=${o.id}>${o.texto}</option>`)}
        </select>`
        : html`<input class="control" part="control" id="campo-cliente" type="text" required
          .value=${this.#borrador.cliente ?? ''} aria-invalid=${error ? 'true' : 'false'} aria-describedby="error-cliente"
          @input=${(e: Event): void => this.#cambiar('cliente', e)} />`;
      return this.#campo('cliente', this.t('reservaCliente'), control, error);
    }

    /** El campo de los comensales. */
    #fieldPeople(error: string): Resultado {
      const control = html`<input class="control" part="control" id="campo-personas" type="number" min="0" step="1"
        .value=${this.#borrador.personas ? String(this.#borrador.personas) : ''}
        aria-invalid=${error ? 'true' : 'false'} aria-describedby="error-personas"
        @input=${(e: Event): void => this.#cambiar('personas', e)} />`;
      return this.#campo('personas', this.t('reservaPersonas'), control, error);
    }

    /** El campo de las notas. */
    #fieldNotes(error: string): Resultado {
      const control = html`<textarea class="control" part="control" id="campo-notas" rows="3"
        .value=${this.#borrador.notas ?? ''} aria-invalid=${error ? 'true' : 'false'} aria-describedby="error-notas"
        @input=${(e: Event): void => this.#cambiar('notas', e)}></textarea>`;
      return this.#campo('notas', this.t('reservaNotas'), control, error);
    }

    /** El campo (la etiqueta, el control y el error). */
    #campo(campo: FieldReservation, etiqueta: string, control: Resultado, error: string): Resultado {
      const id = `campo-${campo}`;
      const errorId = `error-${campo}`;
      const mensaje = error ? this.t(TERMINO_ERROR[error] ?? 'reservationErrorRequired') : '';
      return html`
        <div class="campo" part="campo" data-campo=${campo}>
          <label class="etiqueta" part="etiqueta" for=${id}>${etiqueta}</label>
          ${control}
          <p class="error" part="error" id=${errorId} ?hidden=${!error}>${mensaje}</p>
        </div>`;
    }

    // ---- privado ------------------------------------------------------------

    /** Carga la reserva que se edita (la de la propiedad, la de la base de datos o una nueva). */
    async #cargar(): Promise<void> {
      this.#cargando = true;
      this.solicitarRender();
      const dada = normalizeReservation(this.reserva ?? {});
      if (dada.id || dada.fecha) {
        this.#borrador = dada;
        this.#modo = dada.id ? 'edicion' : 'alta';
        this.#cargando = false;
        this.#terminarCarga();
        return;
      }
      if (this.reservaId && this.base) {
        try {
          const reservas = await readReservations(this.base);
          const encontrada = reservationById(reservas, this.reservaId);
          if (encontrada) {
            this.#borrador = encontrada;
            this.#modo = 'edicion';
            this.#cargando = false;
            this.#terminarCarga();
            return;
          }
        } catch {
          /* la base no se pudo leer: se queda con una reserva nueva */
        }
      }
      this.#borrador = { ...RESERVATION_EMPTY, estado: this.estadoReserva };
      this.#modo = 'alta';
      this.#cargando = false;
      this.#terminarCarga();
    }

    /** Termina la carga (el formulario ya esta listo). */
    #terminarCarga(): void {
      this.#inicial = { ...this.#borrador };
      this.#errores = {};
      this.#showErrors = false;
      this.solicitarRender();
    }

    /** Un campo cambio: se guarda en el borrador y se avisa. */
    #cambiar(campo: FieldReservation, evento: Event): void {
      const nodo = evento.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
      const valor = nodo?.value ?? '';
      const borrador: Reservation = { ...this.#borrador };
      if (campo === 'fecha') borrador.fecha = valor;
      else if (campo === 'hora') borrador.hora = valor;
      else if (campo === 'mesa') borrador.mesa = valor;
      else if (campo === 'turno') borrador.turno = valor;
      else if (campo === 'cliente') borrador.cliente = valor;
      else if (campo === 'personas') borrador.personas = Number(valor) || 0;
      else borrador.notas = valor;
      this.#borrador = borrador;
      const errores = { ...this.#errores };
      delete errores[campo];
      this.#errores = errores;
      this.estado('invalid', Object.keys(validateReservation(this.#borrador)).length > 0);
      this.emit('iswc-reservation-change', { campo, valor, reserva: { ...this.#borrador } });
    }

    /** Envia el formulario: valida, guarda y avisa. */
    async #enviar(evento?: Event): Promise<void> {
      evento?.preventDefault();
      const errores = validateReservation(this.#borrador);
      this.#errores = errores as Record<string, string>;
      this.#showErrors = true;
      this.estado('invalid', Object.keys(errores).length > 0);
      if (Object.keys(errores).length) {
        this.solicitarRender();
        await this.actualizacionCompleta;
        this.#focusFirstError();
        this.emit('iswc-reservation-invalid', { campos: fieldsWithError(errores) });
        return;
      }
      const reserva: Reservation = { ...this.#borrador, id: this.#borrador.id || newIdReservation() };
      this.#borrador = reserva;
      this.#inicial = { ...reserva };
      if (this.base && this.guardar) {
        this.#guardando = true;
        this.estado('saving', true);
        this.solicitarRender();
        await this.actualizacionCompleta;
        try {
          await saveReservation(this.base, reserva);
          this.emit('iswc-reservation-save', { reserva });
        } catch {
          /* la base no se pudo escribir: la reserva se avisa igual */
        }
        this.#guardando = false;
        this.estado('saving', false);
      }
      this.solicitarRender();
      await this.actualizacionCompleta;
      this.#focusSave();
      this.emit('iswc-reservation-submit', { reserva, modo: this.#modo });
    }

    /** Pone el foco en el primer control con error. */
    #focusFirstError(): void {
      const control = this.shadowRoot?.querySelector<HTMLElement>('.control[aria-invalid="true"]');
      control?.focus();
    }

    /** Devuelve el foco al boton de guardar (el repintado lo puede quitar). */
    #focusSave(): void {
      const boton = this.shadowRoot?.querySelector<HTMLElement>('button.guardar');
      boton?.focus();
    }

    /** Pone en las listas el valor de la reserva (el repintado puede dejarlas vacias). */
    #syncLists(): void {
      const sombra = this.shadowRoot;
      if (!sombra) return;
      const pares: [string, string][] = [
        ['campo-mesa', this.#borrador.mesa ?? ''],
        ['campo-turno', this.#borrador.turno ?? ''],
        ['campo-cliente', this.#borrador.cliente ?? ''],
      ];
      for (const [id, valor] of pares) {
        const nodo = sombra.querySelector(`#${id}`) as HTMLSelectElement | null;
        if (!nodo || nodo.tagName !== 'SELECT') continue;
        if (nodo.value !== valor) nodo.value = valor;
      }
    }
  }

  define(IswcReservationForm);
})();
