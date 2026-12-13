// @contexto INDICE.md · src/components/checkout/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import { formatoMoneda } from '../forms/utils/money.js';
import { redondear } from '../forms/utils/tips.js';
import {
  MODO_IGUAL,
  MODO_MONTO,
  MODOS,
  PERSONAS_DEFECTO,
  PERSONAS_MAXIMO,
  ajustarMontos,
  completarReparto,
  normalizarPersonas,
  parsearMontos,
  parsearNombres,
  repartirIgual,
  repartoPorMonto,
  sumaMontos,
  textoMontos,
} from './utils/split-bill.js';
import type { ModoReparto, ParteReparto, RepartoCuentas, SplitBillEventos } from './schemas/split-bill.schemas.js';
import css from 'iswc:css';

/**
 * `<iswc-split-bill>` — la división de la cuenta: en partes iguales o por monto, y el reparto del total.
 *
 * En modo partes iguales, el total se reparte en partes que suman EXACTAMENTE el total (el resto se
 * reparte entre las primeras personas). En modo por monto, cada persona escribe lo que paga en un
 * `<iswc-money-input>` (el campo del catálogo: aquí no se reimplementa) y el componente dice lo que
 * falta. El estado (el modo, las personas y los importes) se guarda en la base de datos del navegador
 * (motor de DER, por CDN con el SHA pinado), para que la cuenta vuelva como estaba.
 *
 *   <iswc-split-bill total="85000" currency="COP" decimals="0" people="4"></iswc-split-bill>
 *   <script>
 *     const division = document.querySelector('iswc-split-bill');
 *     division.addEventListener('iswc-split-bill-change', (e) => console.log(e.detail.reparto));
 *   </script>
 *
 * Atributos
 *   total            el total que se reparte (por defecto 0).
 *   mode             equal | amount (por defecto equal).
 *   people           el número de personas (1-20, por defecto 2).
 *   names            los nombres de las personas, separados por comas.
 *   montos           los importes escritos (por monto), separados por comas.
 *   currency         la moneda de los importes (por defecto 'USD').
 *   decimals         los decimales del importe (por defecto 2).
 *   base             la base de datos del navegador donde se guarda el estado (vacío = no se guarda).
 *
 * Propiedades
 *   reparto          ParteReparto[] — la parte de cada persona.
 *   asignado         number — lo que ya está asignado.
 *   pendiente        number — lo que falta por asignar.
 *
 * Eventos
 *   iswc-split-bill-change   detail: { mode, total, personas, reparto, asignado, pendiente, currency, decimals }
 *
 * CSS parts: base, cabecera, total, total-valor, modos, modo, personas, personas-campo, reparto,
 *            parte, parte-nombre, parte-campo, parte-monto, resumen, resumen-asignado,
 *            resumen-pendiente, completar
 * Custom states: equal (reparto igual), amount (reparto por monto), pending (falta por asignar),
 *                zero (el total es cero)
 */
(() => {
  registrarTerminos('es', {
    total: 'Total',
    modo: 'Modo de reparto',
    modoIgual: 'Partes iguales',
    modoMonto: 'Por monto',
    personas: 'Personas',
    reparto: 'Reparto de la cuenta',
    asignado: 'Asignado',
    pendiente: 'Pendiente',
    completar: 'Completar el reparto',
    personaPorDefecto: (n: number) => `Persona ${n}`,
  });

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la página lo resuelve por CDN. */
  const ESPECIFICADOR_DER = '@der/navegador';

  /** La entidad del estado del reparto (la misma que siembra la página de prueba). */
  const ENTIDAD_REPARTOS = {
    plural: 'repartos',
    singular: 'reparto',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        modo: { type: 'string', length: 20 },
        personas: { type: 'number', length: 6 },
        montos: { type: 'string', length: 200 },
      },
    },
  };

  /** Lo mínimo del motor de DER que usa esta pieza (el motor de navegador). */
  type Motor = {
    abrir(): Promise<void>;
    listar(plural: string): Promise<Record<string, unknown>[]>;
    insertar(plural: string, fila: Record<string, unknown>): Promise<Record<string, unknown>>;
    actualizar(plural: string, id: string, cambios: Record<string, unknown>): Promise<Record<string, unknown> | null>;
  };

  /** El detalle del aviso del campo de importe (`<iswc-money-input>`). */
  type DetalleImporte = { value: number };

  class IswcSplitBill extends IswcReactive {
    static override tag = 'iswc-split-bill';
    declare static events: SplitBillEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
    /** Los campos del catálogo que usa (los pide al loader al conectar). */
    static override deps = ['iswc-money-input'];

    /** El total que se reparte. */
    @prop({ type: 'num' }) accessor total = 0;

    /** El modo del reparto: en partes iguales o por monto. */
    @prop({ enum: MODOS }) accessor mode: ModoReparto = MODO_IGUAL;

    /** El número de personas del reparto. */
    @prop({ type: 'num' }) accessor people = PERSONAS_DEFECTO;

    /** Los nombres de las personas (separados por comas). */
    @prop() accessor names = '';

    /** Los importes escritos (en modo monto), separados por comas. */
    @prop({ reflect: false }) accessor montos = '';

    /** La moneda de los importes. */
    @prop() accessor currency = 'USD';

    /** Los decimales del importe. */
    @prop({ type: 'num' }) accessor decimals = 2;

    /** La base de datos del navegador donde se guarda el estado (vacío = no se guarda). */
    @prop({ vacio: true }) accessor base = 'iswc-split-bill';

    #motor: Motor | null = null;

    override onConnected(): void {
      void this.#arrancar();
    }

    override onDisconnected(): void {
      this.#motor = null;
    }

    override actualizado(): void {
      this.#sincronizarCampos();
      this.estado('equal', this.mode === MODO_IGUAL);
      this.estado('amount', this.mode === MODO_MONTO);
      this.estado('pending', this.pendiente > 0);
      this.estado('zero', this.total <= 0);
    }

    // ---- API pública ------------------------------------------------------

    /** La parte de cada persona (con su nombre y su importe). */
    get reparto(): ParteReparto[] {
      const gente = normalizarPersonas(this.people);
      const nombres = parsearNombres(this.names);
      const montos = this.#montosPorPersona();
      const partes: ParteReparto[] = [];
      for (let i = 0; i < gente; i++) {
        partes.push({ nombre: nombres[i] || this.t('personaPorDefecto', i + 1), monto: montos[i] ?? 0 });
      }
      return partes;
    }

    /** Lo que ya está asignado (en partes iguales, el total entero). */
    get asignado(): number {
      if (this.mode === MODO_IGUAL) return redondear(this.total, this.decimals);
      return sumaMontos(this.#montosPorPersona(), this.decimals);
    }

    /** Lo que falta por asignar (cero si el total queda repartido entero). */
    get pendiente(): number {
      if (this.mode === MODO_IGUAL) return 0;
      return repartoPorMonto(this.#montosPorPersona(), this.total, this.decimals).pendiente;
    }

    /** El reparto completo (lo que viaja en el aviso del cambio). */
    get resumen(): RepartoCuentas {
      return {
        mode: this.mode,
        total: this.total,
        personas: normalizarPersonas(this.people),
        reparto: this.reparto,
        asignado: this.asignado,
        pendiente: this.pendiente,
        currency: this.currency,
        decimals: this.decimals,
      };
    }

    /** Pone el importe de una persona (en modo monto). */
    setMonto(indice: number, monto: number): void {
      if (this.mode !== MODO_MONTO) return;
      const gente = normalizarPersonas(this.people);
      const lista = ajustarMontos(parsearMontos(this.montos), gente);
      const i = Math.trunc(Number(indice));
      if (i < 0 || i >= gente) return;
      const valor = Number.isFinite(Number(monto)) ? Number(monto) : 0;
      if (lista[i] === valor) return;
      lista[i] = valor;
      this.montos = textoMontos(lista);
      void this.#guardar();
      this.#emitir();
    }

    /** Completa el reparto: lo que falta se reparte en partes iguales entre los que no han puesto nada. */
    completar(): void {
      if (this.mode !== MODO_MONTO) return;
      const gente = normalizarPersonas(this.people);
      const lista = completarReparto(ajustarMontos(parsearMontos(this.montos), gente), this.total, this.decimals);
      const texto = textoMontos(lista);
      if (texto === this.montos) return;
      this.montos = texto;
      void this.#guardar();
      this.#emitir();
    }

    // ---- vista ------------------------------------------------------------

    override render(): Resultado | null {
      const partes = this.reparto;
      const porMonto = this.mode === MODO_MONTO;
      return html`
        <div class="base" part="base">
          <div class="cabecera" part="cabecera">
            <span class="total" part="total">
              <span class="total-etiqueta">${this.t('total')}</span>
              <span class="total-valor" part="total-valor">${this.#importe(this.total)}</span>
            </span>

            <div class="modos" part="modos" role="radiogroup" aria-label=${this.t('modo')}>
              <button
                class="modo"
                part="modo"
                type="button"
                role="radio"
                aria-checked=${String(this.mode === MODO_IGUAL)}
                data-modo=${MODO_IGUAL}
                @click=${() => this.#elegirModo(MODO_IGUAL)}
              >${this.t('modoIgual')}</button>
              <button
                class="modo"
                part="modo"
                type="button"
                role="radio"
                aria-checked=${String(this.mode === MODO_MONTO)}
                data-modo=${MODO_MONTO}
                @click=${() => this.#elegirModo(MODO_MONTO)}
              >${this.t('modoMonto')}</button>
            </div>

            <label class="personas" part="personas">
              <span class="personas-etiqueta">${this.t('personas')}</span>
              <input
                class="personas-campo"
                part="personas-campo"
                type="number"
                min="1"
                max=${String(PERSONAS_MAXIMO)}
                .value=${String(normalizarPersonas(this.people))}
                @change=${(e: Event) => this.#alEscribirPersonas(e)}
              >
            </label>
          </div>

          <ul class="reparto" part="reparto" aria-label=${this.t('reparto')}>
            ${repetir(partes, (_p: ParteReparto, i: number) => i, (p: ParteReparto, i: number) => this.#plantillaParte(p, i))}
          </ul>

          <div class="resumen" part="resumen" role="status" aria-live="polite">
            <span class="resumen-asignado" part="resumen-asignado">${this.t('asignado')}: ${this.#importe(this.asignado)}</span>
            <span class="resumen-pendiente" part="resumen-pendiente" ?hidden=${this.pendiente <= 0}>
              ${this.t('pendiente')}: ${this.#importe(this.pendiente)}
            </span>
          </div>

          ${porMonto && this.pendiente > 0
            ? html`<button class="completar" part="completar" type="button" @click=${this.#completar}>${this.t('completar')}</button>`
            : ''}
        </div>`;
    }

    // ---- los watchers -----------------------------------------------------

    /** El modo cambia: en modo monto, los importes se ajustan a las personas que hay (los que faltan, en cero). */
    @watch('mode')
    alCambiarModo(): void {
      if (this.mode === MODO_MONTO) {
        const gente = normalizarPersonas(this.people);
        const lista = ajustarMontos(parsearMontos(this.montos), gente);
        const texto = textoMontos(lista);
        if (texto !== this.montos) this.montos = texto;
      }
      void this.#guardar();
      this.#emitir();
    }

    /** Las personas cambian: los importes se ajustan a las que hay. */
    @watch('people')
    alCambiarPersonas(): void {
      const gente = normalizarPersonas(this.people);
      if (gente !== this.people) this.people = gente;
      if (this.mode === MODO_MONTO) {
        const lista = ajustarMontos(parsearMontos(this.montos), gente);
        const texto = textoMontos(lista);
        if (texto !== this.montos) this.montos = texto;
      }
      void this.#guardar();
      this.#emitir();
    }

    /** El total cambia: el reparto igual se rehace y el pendiente se recalcula. */
    @watch('total')
    alCambiarTotal(): void {
      void this.#guardar();
      this.#emitir();
    }

    /** Los nombres cambian: el reparto se vuelve a pintar. */
    @watch('names')
    alCambiarNombres(): void {
      this.#emitir();
    }

    // ---- privados ---------------------------------------------------------

    /** La fila de una persona (con su importe escrito o el que le toca). */
    #plantillaParte(parte: ParteReparto, indice: number): Resultado {
      const porMonto = this.mode === MODO_MONTO;
      return html`
        <li class="parte" part="parte">
          <span class="parte-nombre" part="parte-nombre">${parte.nombre}</span>
          ${porMonto
            ? html`<iswc-money-input
                class="parte-campo"
                part="parte-campo"
                label=${parte.nombre}
                currency=${this.currency}
                decimals=${String(this.decimals)}
                @iswc-money-change=${(e: Event) => this.#alEscribirMonto(indice, e)}
              ></iswc-money-input>`
            : html`<span class="parte-monto" part="parte-monto">${this.#importe(parte.monto)}</span>`}
        </li>`;
    }

    /** El importe de cada persona (en modo igual, el que le toca; en modo monto, lo que escribió). */
    #montosPorPersona(): number[] {
      const gente = normalizarPersonas(this.people);
      if (this.mode === MODO_IGUAL) return repartirIgual(this.total, gente, this.decimals);
      return ajustarMontos(parsearMontos(this.montos), gente);
    }

    /** El importe con la moneda. */
    #importe(valor: number): string {
      return formatoMoneda(valor, this.currency, this.locale, this.decimals);
    }

    /** Elige el modo del reparto (el de igual o el de monto). */
    #elegirModo(modo: ModoReparto): void {
      if (modo === this.mode) return;
      this.mode = modo;
    }

    /** El número de personas escrito en el campo. */
    #alEscribirPersonas(evento: Event): void {
      const campo = evento.target as HTMLInputElement | null;
      this.people = normalizarPersonas(campo?.value ?? this.people);
    }

    /** Lo que escribe una persona: su importe manda (los demás no cambian). */
    #alEscribirMonto(indice: number, evento: Event): void {
      const detalle = (evento as CustomEvent<DetalleImporte>).detail;
      this.setMonto(indice, Number(detalle?.value ?? 0));
    }

    /** Completa el reparto (el botón). */
    #completar = (): void => {
      this.completar();
    };

    /**
     * Escribe en los campos del catálogo lo que dice el estado (cuando el cambio no vino de ellos: si
     * vino del campo, el valor ya es el mismo y no se le devuelve, para no pelearse con quien escribe).
     */
    #sincronizarCampos(): void {
      if (this.mode !== MODO_MONTO) return;
      const campos = this.shadowRoot?.querySelectorAll('iswc-money-input') ?? [];
      const montos = this.#montosPorPersona();
      let i = 0;
      for (const campo of campos) {
        const valor = montos[i] ?? 0;
        const actual = (campo as unknown as { value?: number }).value;
        if (typeof actual === 'number' && actual !== valor) (campo as unknown as { value: number }).value = valor;
        i++;
      }
    }

    /** Avisa de que el reparto cambió. */
    #emitir(): void {
      this.emit('iswc-split-bill-change', this.resumen);
    }

    // ---- los datos --------------------------------------------------------

    /** Arranca: lee el estado de la base de datos del navegador (si lo hay, y el anfitrión no lo puso). */
    async #arrancar(): Promise<void> {
      const motor = await this.#abrirMotor();
      this.#motor = motor;
      if (motor) {
        const filas = await motor.listar(ENTIDAD_REPARTOS.plural);
        const fila = filas.find((item) => String(item['id'] ?? '') === 'estado');
        if (fila) this.#aplicarEstado(fila);
      }
      this.solicitarRender();
      this.#emitir();
    }

    /** Pone el estado que venía de la base de datos (lo que el anfitrión puso manda). */
    #aplicarEstado(fila: Record<string, unknown>): void {
      const modo = String(fila['modo'] ?? '');
      if (!this.hasAttribute('mode') && (modo === MODO_IGUAL || modo === MODO_MONTO)) this.mode = modo;
      const personas = Number(fila['personas'] ?? 0);
      if (!this.hasAttribute('people') && Number.isFinite(personas) && personas > 0) this.people = normalizarPersonas(personas);
      const montos = String(fila['montos'] ?? '');
      if (!this.hasAttribute('montos') && montos) this.montos = montos;
    }

    /** Abre el motor de DER (si la página no lo trae, el reparto sigue en memoria). */
    async #abrirMotor(): Promise<Motor | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(ESPECIFICADOR_DER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_REPARTOS] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** Guarda el estado (el modo, las personas y los importes) en la base de datos del navegador. */
    async #guardar(): Promise<void> {
      const motor = this.#motor;
      if (!motor) return;
      const fila = {
        id: 'estado',
        modo: this.mode,
        personas: normalizarPersonas(this.people),
        montos: this.montos,
      };
      try {
        const guardado = await motor.actualizar(ENTIDAD_REPARTOS.plural, 'estado', fila);
        if (!guardado) await motor.insertar(ENTIDAD_REPARTOS.plural, fila);
      } catch {
        /* el motor puede estar cerrado: el estado sigue en memoria */
      }
    }
  }

  define(IswcSplitBill);
})();
