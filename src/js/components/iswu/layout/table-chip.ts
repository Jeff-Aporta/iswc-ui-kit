// @contexto INDICE.md · src/components/layout/README.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import type { EstadoMesa, MesaChip, TableChipEventos } from './schemas/table-chip.schemas.js';
import css from 'iswc:css';

/**
 * <iswc-table-chip> — la pastilla de una mesa: su número, su capacidad, su sector y su estado, con la «R» de la
 * mesa reservada.
 *
 * La pastilla es de lectura: sus datos llegan por atributos y, si se le dice qué mesa es (`mesa`), los lee de la
 * base de datos del navegador (motor de DER, por CDN con el SHA pinado). La base manda sobre los atributos.
 *
 *   <iswc-table-chip numero="3" capacidad="4" sector="terraza" estado="reservada"></iswc-table-chip>
 *
 * Atributos <iswc-table-chip>
 *   numero     el número de la mesa (vacío = sin número).
 *   capacidad  cuántos comensales caben (0 = no se dice).
 *   comensales cuántos comensales hay sentados (0 = no se dice).
 *   sector     el sector de la mesa (vacío = no se dice).
 *   estado     el estado de la mesa: libre, ocupada o reservada.
 *   base       nombre de la base DER donde se lee la mesa (por defecto 'iswc-table-chip').
 *   mesa       el id de la mesa que se lee de la base (vacío = solo los atributos).
 *
 * Eventos
 *   iswc-table-chip-select  detail: { id, numero, capacidad, comensales, sector, estado } — se eligió la mesa.
 *
 * CSS Parts
 *   iswc-table-chip: ::part(chip) ::part(numero) ::part(reserva) ::part(capacidad) ::part(sector) ::part(estado)
 */

registrarTerminos('es', {
  mesaDe: (numero: string) => `Mesa ${numero}`,
  capacidadDe: (capacidad: number) => `${capacidad} comensales`,
  comensalesDe: (comensales: number, capacidad: number) => `${comensales} de ${capacidad} comensales`,
  sectorDe: (sector: string) => `sector ${sector}`,
  estadoLibre: 'libre',
  estadoOcupada: 'ocupada',
  estadoReservada: 'reservada',
  reservaDe: (numero: string) => `Mesa ${numero} reservada`,
});

/** Los estados de una mesa (los del ciclo del salón). */
const ESTADOS: readonly EstadoMesa[] = ['libre', 'ocupada', 'reservada'];

/** El motor de DER se pide por el alias del import map (`@der/navegador`): la pagina lo resuelve por CDN. */
const ESPECIFICADOR_DER = '@der/navegador';

/** La entidad de las mesas (la misma que siembra la pagina de prueba). */
const ENTIDAD_MESAS = {
  plural: 'mesas',
  singular: 'mesa',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      numero: { type: 'string', length: 20 },
      capacidad: { type: 'int' },
      comensales: { type: 'int' },
      sector: { type: 'string', length: 40 },
      estado: { type: 'string', length: 20 },
    },
  },
};

/** Lo mínimo del motor de DER que usa esta pieza (el motor de navegador). */
type Motor = {
  abrir(): Promise<void>;
  listar(plural: string): Promise<Record<string, unknown>[]>;
};

class IswcTableChip extends IswcReactive {
  static override tag = 'iswc-table-chip';
  declare static events: TableChipEventos;
  static override css = css;

  /** El número de la mesa. */
  @prop({ vacio: true }) accessor numero = '';

  /** Cuántos comensales caben en la mesa (0 = no se dice). */
  @prop({ type: 'num' }) accessor capacidad = 0;

  /** Cuántos comensales hay sentados (0 = no se dice). */
  @prop({ type: 'num' }) accessor comensales = 0;

  /** El sector de la mesa (vacío = no se dice). */
  @prop({ vacio: true }) accessor sector = '';

  /** El estado de la mesa: libre, ocupada o reservada (el atributo es `estado`). */
  @prop({ attr: 'estado', enum: ESTADOS }) accessor estadoMesa: EstadoMesa = 'libre';

  /** La base de datos (el namespace del motor de DER). */
  @prop() accessor base = 'iswc-table-chip';

  /** El id de la mesa que se lee de la base (vacío = solo los atributos). */
  @prop({ vacio: true }) accessor mesa = '';

  /** La mesa tal como se ve (la de la base si la hay, si no la de los atributos). */
  #modelo: MesaChip = { id: '', numero: '', capacidad: 0, comensales: 0, sector: '', estado: 'libre' };

  /** Si la mesa viene de la base de datos (entonces manda sobre los atributos). */
  #desdeBase = false;

  #motor: Motor | null = null;

  override onConnected(): void {
    void this.#arrancar();
  }

  override onDisconnected(): void {
    this.#motor = null;
  }

  /** El número cambió: si la pastilla vive de los atributos, se repinta con el nuevo. */
  @watch('numero') alCambiarNumero(): void {
    this.#sincronizarAtributos();
  }

  /** La capacidad cambió: si la pastilla vive de los atributos, se repinta con la nueva. */
  @watch('capacidad') alCambiarCapacidad(): void {
    this.#sincronizarAtributos();
  }

  /** Los comensales sentados cambiaron: si la pastilla vive de los atributos, se repinta con los nuevos. */
  @watch('comensales') alCambiarComensales(): void {
    this.#sincronizarAtributos();
  }

  /** El sector cambió: si la pastilla vive de los atributos, se repinta con el nuevo. */
  @watch('sector') alCambiarSector(): void {
    this.#sincronizarAtributos();
  }

  /** El estado cambió: si la pastilla vive de los atributos, se repinta con el nuevo. */
  @watch('estadoMesa') alCambiarEstadoMesa(): void {
    this.#sincronizarAtributos();
  }

  /** Sin fila en la base de datos, la pastilla vive de los atributos: si cambian, se repinta. */
  #sincronizarAtributos(): void {
    if (this.#desdeBase || !this.isConnected) return;
    this.#modelo = this.#modeloDeAtributos();
    this.solicitarRender();
  }

  override actualizado(): void {
    this.estado('libre', this.#modelo.estado === 'libre');
    this.estado('ocupada', this.#modelo.estado === 'ocupada');
    this.estado('reservada', this.#modelo.estado === 'reservada');
    this.estado('vacia', this.#modelo.numero === '');
  }

  /** La mesa que se ve (la de la base si la hay, si no la de los atributos). */
  get mesaActual(): MesaChip {
    return { ...this.#modelo };
  }

  override render(): Resultado | null {
    const mesa = this.#modelo;
    const reservada = mesa.estado === 'reservada';
    return html`
      <button
        class="chip"
        part="chip"
        type="button"
        data-estado=${mesa.estado}
        aria-label=${this.#ariaDeMesa(mesa)}
        @click=${() => this.#elegir()}
      >
        <span class="cabeza">
          <span class="numero" part="numero">${mesa.numero}</span>
          <span class="reserva" part="reserva" ?hidden=${!reservada} aria-hidden="true">R</span>
        </span>
        <span class="datos">
          <span class="capacidad" part="capacidad" ?hidden=${mesa.capacidad <= 0}>${this.#textoCapacidad(mesa)}</span>
          <span class="sector" part="sector" ?hidden=${mesa.sector === ''}>${mesa.sector}</span>
          <span class="estado" part="estado">${this.#textoDeEstado(mesa.estado)}</span>
        </span>
      </button>
    `;
  }

  // ---- los datos ----

  /** Arranca: si se le dijo qué mesa es, la lee de la base de datos del navegador. */
  async #arrancar(): Promise<void> {
    this.#modelo = this.#modeloDeAtributos();
    if (!this.mesa) {
      this.solicitarRender();
      return;
    }
    const motor = await this.#abrirMotor();
    this.#motor = motor;
    const filas = motor ? await motor.listar(ENTIDAD_MESAS.plural) : [];
    const fila = filas.find((f) => String(f['id'] ?? '') === this.mesa);
    if (fila) {
      this.#modelo = this.#modeloDeFila(fila);
      this.#desdeBase = true;
    }
    this.solicitarRender();
  }

  async #abrirMotor(): Promise<Motor | null> {
    try {
      const mod = (await import(ESPECIFICADOR_DER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
      if (typeof mod.crearMotorNavegador !== 'function') return null;
      const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_MESAS] });
      await motor.abrir();
      return motor;
    } catch {
      return null;
    }
  }

  /** La mesa que piden los atributos. */
  #modeloDeAtributos(): MesaChip {
    return {
      id: this.mesa,
      numero: this.numero,
      capacidad: Math.max(0, Number(this.capacidad ?? 0)),
      comensales: Math.max(0, Number(this.comensales ?? 0)),
      sector: this.sector,
      estado: this.estadoMesa,
    };
  }

  /** Una mesa tal como está en la base de datos. */
  #modeloDeFila(fila: Record<string, unknown>): MesaChip {
    const estado = String(fila['estado'] ?? 'libre');
    return {
      id: String(fila['id'] ?? ''),
      numero: String(fila['numero'] ?? ''),
      capacidad: Math.max(0, Number(fila['capacidad'] ?? 0)),
      comensales: Math.max(0, Number(fila['comensales'] ?? 0)),
      sector: String(fila['sector'] ?? ''),
      estado: (ESTADOS as readonly string[]).includes(estado) ? (estado as EstadoMesa) : 'libre',
    };
  }

  // ---- el pintado ----

  /** El texto de la capacidad (los comensales sentados sobre los que caben). */
  #textoCapacidad(mesa: MesaChip): string {
    if (mesa.comensales > 0) return `${mesa.comensales}/${mesa.capacidad}`;
    return String(mesa.capacidad);
  }

  /** El texto del estado (el que se ve en la pastilla). */
  #textoDeEstado(estado: EstadoMesa): string {
    if (estado === 'ocupada') return this.t('estadoOcupada');
    if (estado === 'reservada') return this.t('estadoReservada');
    return this.t('estadoLibre');
  }

  /** La etiqueta de la pastilla (lo que oye el lector de pantalla). */
  #ariaDeMesa(mesa: MesaChip): string {
    const propio = this.getAttribute('aria-label');
    if (propio) return propio;
    const partes = [this.t('mesaDe', mesa.numero || '—')];
    if (mesa.capacidad > 0) partes.push(this.#textoAriaCapacidad(mesa));
    if (mesa.sector) partes.push(this.t('sectorDe', mesa.sector));
    if (mesa.estado === 'reservada') partes.push(this.t('estadoReservada'));
    else partes.push(this.#textoDeEstado(mesa.estado));
    return partes.join(', ');
  }

  /** La capacidad dicha en palabras (para el lector de pantalla). */
  #textoAriaCapacidad(mesa: MesaChip): string {
    if (mesa.comensales > 0) return this.t('comensalesDe', mesa.comensales, mesa.capacidad);
    return this.t('capacidadDe', mesa.capacidad);
  }

  // ---- la interacción ----

  /** Se eligió la mesa (un clic o `Intro` con el foco en ella). */
  #elegir = (): void => {
    const mesa = this.#modelo;
    emit(this, 'iswc-table-chip-select', {
      id: mesa.id,
      numero: mesa.numero,
      capacidad: mesa.capacidad,
      comensales: mesa.comensales,
      sector: mesa.sector,
      estado: mesa.estado,
    });
  };
}

define(IswcTableChip, 'IswcTableChip');
