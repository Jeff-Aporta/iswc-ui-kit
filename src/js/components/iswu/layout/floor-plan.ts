// @contexto INDICE.md · src/components/layout/README.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type FloorPlanEvents, type Mesa, type Sector } from './schemas.ts';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import css from 'iswc:css';

/**
 * <iswc-floor-plan> — el plano del salón: las mesas se arrastran, cada una tiene su estado (libre, ocupada,
 * reservada) y su sector, y el plano filtra por sector.
 *
 * El plano es de lectura y de movimiento: quien lo usa guarda la posición y el estado de cada mesa al oír
 * `iswc-floor-plan-move` y `iswc-floor-plan-state`. La pieza guarda además la posición y el estado en la base
 * de datos del navegador (motor de DER, por CDN con el SHA pinado), para que el salón vuelva como estaba.
 *
 *   <iswc-floor-plan base="salon" filtro-sector="terraza"></iswc-floor-plan>
 *
 * Atributos <iswc-floor-plan>
 *   base          nombre de la base DER donde se guarda (por defecto 'iswc-floor-plan').
 *   filtro-sector sector del filtro (vacío = todos).
 *   paso          el paso del movimiento con el teclado, en % del plano (por defecto 2).
 *   arrastrable   si las mesas se pueden arrastrar (por defecto sí).
 *
 * Propiedades <iswc-floor-plan>
 *   mesas         las mesas del plano (la semilla cuando la base está vacía).
 *   sectores      los sectores del salón (los del filtro).
 *
 * Eventos
 *   iswc-floor-plan-move   detail: { id, x, y, sector } — la mesa se movió.
 *   iswc-floor-plan-state  detail: { id, estado, anterior } — cambió el estado de la mesa.
 *   iswc-floor-plan-filter detail: { sector } — cambió el filtro por sector.
 *
 * CSS Parts
 *   iswc-floor-plan: ::part(base) ::part(filtro) ::part(filtro-chip) ::part(resumen) ::part(plano) ::part(mesa) ::part(numero) ::part(estado)
 */

registrarTerminos('es', {
  filtroPorSector: 'Filtro por sector',
  todosLosSectores: 'Todos',
  planoDelSalon: 'Plano del salón',
  mesa: (numero: string) => `Mesa ${numero}`,
  sectorDe: (nombre: string) => `sector ${nombre}`,
  estadoLibre: 'libre',
  estadoOcupada: 'ocupada',
  estadoReservada: 'reservada',
  resumenMesas: (visibles: number, total: number) => `${visibles} de ${total} mesas visibles`,
});

/** Los estados de una mesa, en el orden del ciclo (un clic pasa al siguiente). */
const States = ['libre', 'ocupada', 'reservada'] as const;

/** El motor de DER se pide por el alias del import map (`@der/navegador`): la pagina lo resuelve por CDN. */
const SPECIFIER_DER = '@der/navegador';

/** La entidad de las mesas (la misma que siembra la pagina de prueba). */
const ENTITY_TABLES = {
  plural: 'mesas',
  singular: 'mesa',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      numero: { type: 'string', length: 20 },
      sector: { type: 'string', length: 40 },
      estado: { type: 'string', length: 20 },
      x: { type: 'int' },
      y: { type: 'int' },
    },
  },
};

/** Lo mínimo del motor de DER que usa esta pieza (el motor de navegador). */
type Engine = { abrir(): Promise<void>; listar(plural: string): Promise<Record<string, unknown>[]>; insertar(plural: string, fila: Record<string, unknown>): Promise<Record<string, unknown>>; actualizar(plural: string, id: string, cambios: Record<string, unknown>): Promise<Record<string, unknown> | null>; };

/** Las teclas que mueven una mesa (el paso va en el sentido de la flecha). */
const DIRECCIONES: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

class IswcFloorPlan extends IswcReactive {
  static override tag = 'iswc-floor-plan';
  declare static events: FloorPlanEvents;
  static override css = css;

  /** La base de datos (el namespace del motor de DER). */
  @prop() accessor base = 'iswc-floor-plan';

  /** Las mesas del plano (la semilla cuando la base está vacía). */
  @prop({ type: 'json', attr: false }) accessor mesas: Mesa[] = [];

  /** Los sectores del salón (los del filtro). */
  /**
   * @deprecated Renombrado a `sectors` (migración de idioma, 11-dic-2026).
   * Se retira tras la Ola 6: no usar en código nuevo.
   */
  get sectores(): Sector[] {
    return this.sectors;
  }
  set sectores(v: Sector[]) {
    this.sectors = v;
  }

  @prop({ type: 'json', attr: false }) accessor sectors: Sector[] = [];

  /** El sector del filtro (vacío = todos). */
  @prop({ attr: 'filtro-sector' }) accessor filterSector = '';

  /** El paso del movimiento con el teclado (en % del plano). */
  @prop({ type: 'num' }) accessor paso = 2;

  /** Si las mesas se pueden arrastrar. */
  @prop({ type: 'bool' }) accessor arrastrable = true;

  /** El modelo en memoria (la posición y el estado de cada mesa). */
  #modelo: Mesa[] = [];

  /** Si el modelo vino de la base de datos (entonces la base manda sobre la semilla). */
  #desdeBase = false;

  #motor: Engine | null = null;

  /** La mesa que se está arrastrando (su id). */
  #arrastrando: string | null = null;

  /** El punto de partida del arrastre (posición de la mesa y del puntero). */
  #origen: { x: number; y: number; cx: number; cy: number } | null = null;

  /** Si el arrastre llegó a mover la mesa (entonces el clic que viene después no cambia el estado). */
  #movido = false;

  override onConnected(): void {
    void this.#arrancar();
  }

  override onDisconnected(): void {
    this.#motor = null;
  }

  override actualizado(): void {
    this.estado('filtrado', this.filterSector !== '');
    this.estado('arrastrando', this.#arrastrando !== null);
    this.estado('vacio', this.#modelo.length === 0);
  }

  /** Las mesas del plano (la semilla): si la base ya tiene mesas, mandan las de la base. */
  @watch('mesas') onChangeTables(): void {
    if (this.#desdeBase) return;
    this.#modelo = this.#normalizar(this.mesas);
    this.solicitarRender();
  }

  /** Los sectores del filtro: los declarados o, si no hay, los que usan las mesas. */
  get FlatSectors(): Sector[] {
    const declarados = (this.sectors ?? []).map((s) => ({ id: String(s.id), nombre: String(s.nombre ?? s.id) }));
    if (declarados.length) return declarados;
    const vistos = new Set<string>();
    const salida: Sector[] = [];
    for (const mesa of this.#modelo) {
      if (!mesa.sector || vistos.has(mesa.sector)) continue;
      vistos.add(mesa.sector);
      salida.push({ id: mesa.sector, nombre: mesa.sector });
    }
    return salida;
  }

  /** Las mesas del modelo en memoria. */
  get FlatTables(): Mesa[] {
    return this.#modelo.map((m) => ({ ...m }));
  }

  /** El estado de una mesa (null si no está). */
  /**
   * @deprecated Renombrado a `ofState` (migración de idioma, 11-dic-2026).
   * Se retira tras la Ola 6: no usar en código nuevo.
   */
  get ofState(): typeof this.ofState {
    return this.ofState.bind(this);
  }

  /**
   * @deprecated Renombrado a `ofState` (migración de idioma, 11-dic-2026).
   * Se retira tras la Ola 6: no usar en código nuevo.
   */
  get estadoDe(): typeof this.ofState {
    return this.ofState.bind(this);
  }

  ofState(id: string): string | null {
    return this.#modelo.find((m) => m.id === id)?.estado ?? null;
  }

  /** Cambia el estado de una mesa y lo guarda. */
  async setEstado(id: string, estado: string): Promise<void> {
    await this.#changeState(id, estado);
  }

  /** Cambia el sector de una mesa (la mesa se queda donde está, pero pasa a otro sector). */
  async setSector(id: string, sector: string): Promise<void> {
    const mesa = this.#modelo.find((m) => m.id === id);
    if (!mesa || mesa.sector === sector) return;
    mesa.sector = sector;
    this.solicitarRender();
    await this.#guardar(mesa);
    emit(this, 'iswc-floor-plan-move', { id: mesa.id, x: mesa.x, y: mesa.y, sector: mesa.sector });
  }

  override render(): Resultado | null {
    const visibles = this.#visibles();
    const sectors = this.FlatSectors;
    return html`
      <div class="base" part="base">
        <div class="filtro" part="filtro" role="group" aria-label=${this.t('filtroPorSector')}>
          <button
            class="chip"
            part="filtro-chip"
            type="button"
            data-sector=""
            aria-pressed=${this.filterSector === '' ? 'true' : 'false'}
            @click=${() => this.#filtrar('')}
          >${this.t('todosLosSectores')}</button>
          ${repetir(sectors, (s) => s.id, (s) => html`
            <button
              class="chip"
              part="filtro-chip"
              type="button"
              data-sector=${s.id}
              aria-pressed=${this.filterSector === s.id ? 'true' : 'false'}
              @click=${() => this.#filtrar(s.id)}
            >${s.nombre}</button>`)}
        </div>
        <p class="resumen" part="resumen" role="status" aria-live="polite">${this.t('resumenMesas', visibles.length, this.#modelo.length)}</p>
        <div class="plano" part="plano" role="group" aria-label=${this.t('planoDelSalon')}>
          <div class="lienzo">
            ${repetir(visibles, (m) => m.id, (m) => html`
              <button
                class="mesa"
                part="mesa"
                type="button"
                data-id=${m.id}
                data-estado=${m.estado}
                data-sector=${m.sector}
                style=${`left:${m.x}%;top:${m.y}%`}
                aria-label=${this.#TableAria(m)}
                @pointerdown=${(e: PointerEvent) => this.#startDrag(e, m)}
                @pointermove=${(e: PointerEvent) => this.#mover(e, m)}
                @pointerup=${(e: PointerEvent) => this.#release(e, m)}
                @pointercancel=${(e: PointerEvent) => this.#release(e, m)}
                @keydown=${(e: KeyboardEvent) => this.#tecla(e, m)}
                @click=${() => this.#activar(m)}
              >
                <span class="numero" part="numero">${m.numero}</span>
                <span class="estado" part="estado">${this.#StateText(m.estado)}</span>
              </button>`)}
          </div>
        </div>
      </div>
    `;
  }

  // ---- los datos ----

  /** Arranca: lee las mesas de la base de datos y, si no hay, siembra las que llegan en la prop. */
  async #arrancar(): Promise<void> {
    const motor = await this.#abrirMotor();
    this.#motor = motor;
    const guardadas = motor ? await motor.listar(ENTITY_TABLES.plural) : [];
    if (guardadas.length) {
      this.#modelo = guardadas.map((f) => this.#RowTable(f));
      this.#desdeBase = true;
      this.solicitarRender();
      return;
    }
    this.#modelo = this.#normalizar(this.mesas);
    for (const mesa of this.#modelo) await this.#guardar(mesa);
    this.solicitarRender();
  }

  async #abrirMotor(): Promise<Engine | null> {
    try {
      const mod = (await import(SPECIFIER_DER)) as { crearMotorNavegador?: (opciones: unknown) => Engine };
      if (typeof mod.crearMotorNavegador !== 'function') return null;
      const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTITY_TABLES] });
      await motor.abrir();
      return motor;
    } catch {
      return null;
    }
  }

  /** Las mesas que llegan en la prop, con sus valores por defecto. */
  #normalizar(mesas: Mesa[]): Mesa[] {
    return (mesas ?? []).map((mesa, indice) => ({
      id: String(mesa.id ?? `mesa-${indice + 1}`),
      numero: String(mesa.numero ?? mesa.id ?? indice + 1),
      sector: String(mesa.sector ?? ''),
      estado: String(mesa.estado ?? 'libre'),
      x: this.#acotar(Number(mesa.x ?? 0)),
      y: this.#acotar(Number(mesa.y ?? 0)),
      capacidad: mesa.capacidad,
    }));
  }

  /** Una mesa tal como está en la base de datos. */
  #RowTable(fila: Record<string, unknown>): Mesa {
    return {
      id: String(fila['id'] ?? ''),
      numero: String(fila['numero'] ?? fila['id'] ?? ''),
      sector: String(fila['sector'] ?? ''),
      estado: String(fila['estado'] ?? 'libre'),
      x: this.#acotar(Number(fila['x'] ?? 0)),
      y: this.#acotar(Number(fila['y'] ?? 0)),
    };
  }

  /** Guarda la posición y el estado de la mesa. */
  async #guardar(mesa: Mesa): Promise<void> {
    if (!this.#motor) return;
    const fila = {
      id: mesa.id,
      numero: mesa.numero,
      sector: mesa.sector,
      estado: mesa.estado,
      x: Math.round(mesa.x),
      y: Math.round(mesa.y),
    };
    try {
      const guardado = await this.#motor.actualizar(ENTITY_TABLES.plural, mesa.id, fila);
      if (!guardado) await this.#motor.insertar(ENTITY_TABLES.plural, fila);
    } catch {
      /* el motor puede estar cerrado: el estado sigue en memoria */
    }
  }

  // ---- el pintado ----

  /** Las mesas que se ven (las del sector del filtro). */
  #visibles(): Mesa[] {
    if (!this.filterSector) return this.#modelo;
    return this.#modelo.filter((m) => m.sector === this.filterSector);
  }

  /** La caja del lienzo (la que recibe el arrastre: el área donde caen las mesas). */
  #FlatCash(): DOMRect | null {
    const lienzo = this.shadowRoot?.querySelector('.lienzo');
    if (!lienzo) return null;
    return lienzo.getBoundingClientRect();
  }

  /** La etiqueta de la mesa (lo que oye el lector de pantalla). */
  #TableAria(mesa: Mesa): string {
    const sector = this.FlatSectors.find((s) => s.id === mesa.sector);
    const partes = [this.t('mesa', mesa.numero), this.#StateText(mesa.estado)];
    if (sector) partes.push(this.t('sectorDe', sector.nombre));
    return partes.join(', ');
  }

  /** El texto del estado (el que se ve en la mesa). */
  #StateText(estado: string): string {
    if (estado === 'libre') return this.t('estadoLibre');
    if (estado === 'ocupada') return this.t('estadoOcupada');
    if (estado === 'reservada') return this.t('estadoReservada');
    return estado;
  }

  /** Acota una posición al plano (en %). */
  #acotar(valor: number): number {
    if (!Number.isFinite(valor)) return 0;
    return Math.min(100, Math.max(0, valor));
  }

  // ---- el movimiento ----

  /** Empieza el arrastre (la mesa sigue al puntero). */
  #startDrag = (e: PointerEvent, mesa: Mesa): void => {
    if (!this.arrastrable || e.button !== 0) return;
    const boton = e.currentTarget as HTMLElement | null;
    boton?.setPointerCapture?.(e.pointerId);
    this.#arrastrando = mesa.id;
    this.#movido = false;
    this.#origen = { x: mesa.x, y: mesa.y, cx: e.clientX, cy: e.clientY };
    this.solicitarRender();
  };

  /** El arrastre: la mesa va con el puntero. */
  #mover = (e: PointerEvent, mesa: Mesa): void => {
    if (this.#arrastrando !== mesa.id || !this.#origen) return;
    const caja = this.#FlatCash();
    if (!caja || caja.width === 0 || caja.height === 0) return;
    const dx = ((e.clientX - this.#origen.cx) / caja.width) * 100;
    const dy = ((e.clientY - this.#origen.cy) / caja.height) * 100;
    const x = this.#acotar(this.#origen.x + dx);
    const y = this.#acotar(this.#origen.y + dy);
    if (x === mesa.x && y === mesa.y) return;
    mesa.x = x;
    mesa.y = y;
    this.#movido = true;
    this.solicitarRender();
  };

  /** Fin del arrastre: se guarda la posición y se avisa. */
  #release = (e: PointerEvent, mesa: Mesa): void => {
    if (this.#arrastrando !== mesa.id) return;
    this.#arrastrando = null;
    this.#origen = null;
    (e.currentTarget as HTMLElement | null)?.releasePointerCapture?.(e.pointerId);
    if (!this.#movido) return;
    this.solicitarRender();
    void this.#guardar(mesa);
    emit(this, 'iswc-floor-plan-move', { id: mesa.id, x: mesa.x, y: mesa.y, sector: mesa.sector });
  };

  /** El teclado: las flechas mueven la mesa (el paso es `paso`, con `Shift` cinco veces más). */
  #tecla = (e: KeyboardEvent, mesa: Mesa): void => {
    const direccion = DIRECCIONES[e.key];
    if (!direccion) return;
    e.preventDefault();
    const salto = this.paso * (e.shiftKey ? 5 : 1);
    mesa.x = this.#acotar(mesa.x + direccion[0] * salto);
    mesa.y = this.#acotar(mesa.y + direccion[1] * salto);
    this.solicitarRender();
    void this.#guardar(mesa);
    emit(this, 'iswc-floor-plan-move', { id: mesa.id, x: mesa.x, y: mesa.y, sector: mesa.sector });
  };

  /** Un clic en la mesa (o `Intro`): su estado pasa al siguiente del ciclo. */
  #activar = (mesa: Mesa): void => {
    if (this.#movido) {
      this.#movido = false;
      return;
    }
    void this.#changeState(mesa.id);
  };

  /** Cambia el estado de una mesa (al que le toca en el ciclo) y lo guarda. */
  async #changeState(id: string, estado?: string): Promise<void> {
    const mesa = this.#modelo.find((m) => m.id === id);
    if (!mesa) return;
    const anterior = mesa.estado;
    const siguiente = estado ?? this.#siguienteEstado(anterior);
    if (siguiente === anterior) return;
    mesa.estado = siguiente;
    this.solicitarRender();
    await this.#guardar(mesa);
    emit(this, 'iswc-floor-plan-state', { id, estado: siguiente, anterior });
  }

  /** El estado que sigue al actual en el ciclo (libre → ocupada → reservada → libre). */
  #siguienteEstado(estado: string): string {
    const indice = States.indexOf(estado as (typeof States)[number]);
    const siguiente = States[(indice + 1) % States.length];
    return siguiente ?? 'libre';
  }

  /** El filtro por sector. */
  #filtrar = (sector: string): void => {
    if (this.filterSector === sector) return;
    this.filterSector = sector;
    emit(this, 'iswc-floor-plan-filter', { sector });
    this.solicitarRender();
  };
}

define(IswcFloorPlan, 'IswcFloorPlan');
