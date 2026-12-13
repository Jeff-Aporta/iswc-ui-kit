// @contexto INDICE.md · src/js/components/iswu/cash/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import css from 'iswc:css';
import { formatoMoneda } from '../forms/utils/money.js';
import type { CashCountEventos, CashCountLine, CashCountStatus, Denomination } from './schemas/cash-count.schemas.js';
import {
  buildLines,
  cleanJustification,
  closeBlockReason,
  differenceOf,
  mergeCount,
  normalizeCounts,
  normalizeDenominations,
  totalCounted,
  totalExpected,
} from './utils/cash-count.js';

/**
 * `<iswc-cash-count>` — the cash count of a cash register: it counts the cash by denomination, shows the difference
 * with what was expected and closes the count ONLY when the difference is justified.
 *
 * It is a Web Component vanilla with Shadow DOM, built on the reactive mould of the kit (`IswcReactive`): states,
 * focus and typed events.
 *
 * The denominations come in JSON (the value, the expected quantity and the label); the counted quantity is written
 * in the table. The closed count is saved in the browser database (DER engine, by CDN with the pinned SHA).
 *
 *   <iswc-cash-count count="T-1" denominations='[{"value":50000,"expected":2}]' base="iswc-demo-cash"></iswc-cash-count>
 *
 * Attributes
 *   denominations  the denominations of the count, in JSON: `[{"value":50000,"expected":2,"label":"billete"}]`.
 *   expected       the expected total (the amount the shift should have) when the denominations have no expected quantity.
 *   count          the count (the id of the shift or of the cash register that is being counted).
 *   base           the browser database where the closed count is saved (empty = nothing is saved).
 *   currency       the currency of the amounts (by default 'USD').
 *   decimals       the decimals of the amounts (by default 2).
 *   justification  the justification of the difference (the text that closes a count that does not square).
 *
 * Properties
 *   denominations  the denominations, clean.
 *   expected       the expected total (as a whole).
 *   count          the count.
 *   base           the browser database.
 *   currency       the currency of the amounts.
 *   decimals       the decimals of the amounts.
 *   justification  the justification of the difference.
 *   closed         the count is closed.
 *   status         how the count stands: `counting`, `blocked` or `closed`.
 *   lines          the lines of the count (one per denomination).
 *   totalCounted   what was counted.
 *   totalExpected  what was expected.
 *   difference     the difference (positive: there is more cash than expected).
 *
 * Events
 *   iswc-cash-count    detail: { denomination, counted, total } — a denomination was counted.
 *   iswc-cash-closed   detail: { count, totalCounted, totalExpected, difference, justification } — the count was closed.
 *   iswc-cash-blocked  detail: { count, difference, reason } — the count could not be closed (the difference is not justified).
 *
 * CSS parts: base, table, row, denomination, expected, counted, subtotal, difference, totals, close, justification, notice
 * Custom states: balanced (the count squares), difference (there is a difference), closed (the count is closed),
 *                saving (it is saving)
 */
(() => {
  registrarTerminos('es', {
    caption: 'Conteo de efectivo por denominación',
    denomination: 'Denominación',
    expected: 'Esperado',
    counted: 'Contado',
    subtotal: 'Subtotal',
    difference: 'Diferencia',
    total: 'Total',
    countLabel: (value: string) => `Billetes de ${value}`,
    justificationLabel: 'Justificación de la diferencia',
    justificationHint: 'Por qué no cuadra el conteo',
    close: 'Cerrar el conteo',
    closed: 'Conteo cerrado',
    square: 'El conteo cuadra: no hay diferencia',
    withDifference: (value: string) => `Hay una diferencia de ${value}: justifícala para cerrar el conteo`,
    blocked: 'Falta la justificación de la diferencia: el conteo no se puede cerrar',
    withoutExpected: 'No hay nada esperado contra lo que comparar',
  });

  /** The DER engine is asked by the alias of the import map (`@der/navegador`): the page resolves it by CDN. */
  const ESPECIFICADOR_DER = '@der/navegador';

  /** The closed counts (the same entity the testing page declares). */
  const ENTIDAD_CONTEO = {
    plural: 'conteo_caja',
    singular: 'conteo_caja',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        cajaId: { type: 'string', length: 40 },
        totalContado: { type: 'float' },
        totalEsperado: { type: 'float' },
        diferencia: { type: 'float' },
        justificacion: { type: 'string', length: 600 },
        detalle: { type: 'string', length: 20000 },
        estado: { type: 'string', length: 20 },
        cerradoEn: { type: 'string', length: 40 },
      },
    },
  };

  /** The minimum of the DER engine that this piece uses (the browser engine). */
  type Motor = {
    abrir(): Promise<void>;
    listar(plural: string): Promise<Record<string, unknown>[]>;
    insertar?(plural: string, datos: Record<string, unknown>): Promise<unknown>;
    actualizar?(plural: string, pk: string, datos: Record<string, unknown>): Promise<unknown>;
  };

  /** A row of the browser database (a row comes as a plain object). */
  type Fila = Record<string, unknown>;

  class IswcCashCount extends IswcReactive {
    static override tag = 'iswc-cash-count';
    declare static events: CashCountEventos;
    static override css = css;
    static override deps = ['iswc-input'];
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** The denominations of the count (in JSON). */
    @prop({ type: 'json', reflect: false }) accessor denominations: unknown[] = [];

    /** The expected total (the amount the shift should have). */
    @prop({ type: 'num' }) accessor expected = 0;

    /** The count (the id of the shift or of the cash register). */
    @prop({ vacio: true }) accessor count = '';

    /** The browser database where the closed count is saved (empty = nothing is saved). */
    @prop({ vacio: true }) accessor base = 'iswc-cash-count';

    /** The currency of the amounts. */
    @prop() accessor currency = 'USD';

    /** The decimals of the amounts. */
    @prop({ type: 'num' }) accessor decimals = 2;

    /** The justification of the difference (the text that closes a count that does not square). */
    @prop({ reflect: false }) accessor justification = '';

    /** The counted quantity of each denomination (the key is the value of the denomination). */
    @state() accessor counts: Record<string, number> = {};

    /** The count is closed. */
    @state() accessor closed = false;

    /** How the count stands. */
    @state() accessor status: CashCountStatus = 'counting';

    /** It is saving the closed count. */
    @state() accessor saving = false;

    /** The engine of the browser database. */
    #motor: Motor | null = null;

    override onConnected(): void {
      this.#escuchar();
      void this.#leerCierre();
    }

    override onDisconnected(): void {
      this.#motor = null;
    }

    override actualizado(): void {
      const diferencia = this.difference;
      this.estado('balanced', !this.closed && diferencia === 0);
      this.estado('difference', !this.closed && diferencia !== 0);
      this.estado('closed', this.closed);
      this.estado('saving', this.saving);
    }

    // ---- public API ---------------------------------------------------------

    /** The denominations of the count, clean. */
    get lista(): Denomination[] {
      return normalizeDenominations(this.denominations);
    }

    /** The lines of the count (one per denomination). */
    get lines(): CashCountLine[] {
      return buildLines(this.lista, this.counts);
    }

    /** What was counted. */
    get totalCounted(): number {
      return totalCounted(this.lines);
    }

    /** What was expected. */
    get totalExpected(): number {
      return totalExpected(this.lines, this.expected);
    }

    /** The difference (positive: there is more cash than expected). */
    get difference(): number {
      return differenceOf(this.totalCounted, this.totalExpected);
    }

    /** `true` when the count can be closed (the difference is justified). */
    get canClose(): boolean {
      return closeBlockReason(this.difference, this.justification) === '';
    }

    /** Counts a denomination (the quantity that was written). */
    setCount(value: number, quantity: unknown): void {
      if (this.closed) return;
      const denominacion = Number(value);
      if (!Number.isFinite(denominacion)) return;
      const clave = String(denominacion);
      this.counts = mergeCount(this.counts, denominacion, quantity);
      if (this.status === 'blocked') this.status = 'counting';
      this.emit('iswc-cash-count', { denomination: denominacion, counted: this.counts[clave] ?? 0, total: this.totalCounted });
    }

    /** Closes the count: it only closes when the difference is justified (or when there is no difference). */
    close(): void {
      if (this.closed) return;
      const motivo = closeBlockReason(this.difference, this.justification);
      if (motivo) {
        this.status = 'blocked';
        this.emit('iswc-cash-blocked', { count: this.count, difference: this.difference, reason: motivo });
        return;
      }
      this.status = 'closed';
      this.closed = true;
      this.solicitarRender();
      void this.#guardar();
      this.emit('iswc-cash-closed', {
        count: this.count,
        totalCounted: this.totalCounted,
        totalExpected: this.totalExpected,
        difference: this.difference,
        justification: cleanJustification(this.justification),
      });
    }

    /** Empties the count (the counted quantities and the justification). */
    reset(): void {
      if (this.closed) return;
      this.counts = {};
      this.justification = '';
      this.status = 'counting';
    }

    // ---- the view ------------------------------------------------------------

    override render(): Resultado | null {
      const lineas = this.lines;
      const diferencia = this.difference;
      const esperado = this.totalExpected;
      const contado = this.totalCounted;
      return html`
        <div class="base" part="base">
          <table class="tabla" part="table">
            <caption class="tabla-titulo" part="table-caption">${this.t('caption')}</caption>
            <thead>
              <tr>
                <th scope="col" class="columna-denominacion">${this.t('denomination')}</th>
                <th scope="col" class="columna-esperado">${this.t('expected')}</th>
                <th scope="col" class="columna-contado">${this.t('counted')}</th>
                <th scope="col" class="columna-subtotal">${this.t('subtotal')}</th>
                <th scope="col" class="columna-diferencia">${this.t('difference')}</th>
              </tr>
            </thead>
            <tbody>
              ${repetir(lineas, (linea: CashCountLine) => linea.value, (linea: CashCountLine) => this.#plantillaLinea(linea))}
            </tbody>
            <tfoot>
              <tr class="totales" part="totals">
                <th scope="row" class="totales-etiqueta">${this.t('total')}</th>
                <td class="totales-esperado" part="total-expected">${this.#importe(esperado)}</td>
                <td class="totales-contado-vacio"></td>
                <td class="totales-contado" part="total-counted">${this.#importe(contado)}</td>
                <td class="totales-diferencia" part="total-difference">${this.#importeDiferencia(diferencia)}</td>
              </tr>
            </tfoot>
          </table>

          <div class="cierre" part="close">
            <iswc-input
              class="justificacion"
              part="justification"
              data-justification
              label=${this.t('justificationLabel')}
              hint=${this.t('justificationHint')}
              ?disabled=${this.closed}
            ></iswc-input>
            <button class="cerrar" part="close-button" type="button" ?disabled=${this.closed} @click=${() => this.close()}>
              ${this.closed ? this.t('closed') : this.t('close')}
            </button>
          </div>

          <p class="aviso" part="notice" role="status" aria-live="polite">${this.#aviso(diferencia)}</p>
        </div>`;
    }

    /** The row of a denomination (its value, what was expected, what was counted and the difference). */
    #plantillaLinea(linea: CashCountLine): Resultado {
      const valor = this.#importe(linea.value);
      return html`
        <tr class="linea" part="row">
          <th scope="row" class="denominacion" part="denomination">
            <span class="denominacion-valor">${valor}</span>
            ${linea.label ? html`<span class="denominacion-etiqueta">${linea.label}</span>` : ''}
          </th>
          <td class="esperado" part="expected">${linea.expected == null ? '—' : String(linea.expected)}</td>
          <td class="contado" part="counted">
            <label class="contado-etiqueta" for=${`contado-${linea.value}`}>${this.t('countLabel', valor)}</label>
            <input
              id=${`contado-${linea.value}`}
              class="contado-campo"
              part="counted-field"
              type="number"
              min="0"
              step="1"
              inputmode="numeric"
              data-denominacion=${String(linea.value)}
              .value=${String(linea.counted)}
              ?disabled=${this.closed}
            >
          </td>
          <td class="subtotal" part="subtotal">${this.#importe(linea.subtotal)}</td>
          <td class="diferencia" part="difference">${linea.difference == null ? '—' : this.#importeDiferencia(linea.difference)}</td>
        </tr>`;
    }

    /** The message that is shown (why the count stands where it stands). */
    #aviso(diferencia: number): string {
      if (this.closed) return this.t('closed');
      if (this.status === 'blocked') return this.t('blocked');
      if (diferencia === 0) {
        if (this.totalExpected === 0) return this.t('withoutExpected');
        return this.t('square');
      }
      return this.t('withDifference', this.#importeDiferencia(diferencia));
    }

    /** An amount with its currency. */
    #importe(valor: number): string {
      return formatoMoneda(valor, this.currency, this.locale, this.decimals);
    }

    /** A difference with its sign (the positive ones carry a `+`). */
    #importeDiferencia(diferencia: number): string {
      if (diferencia === 0) return this.#importe(0);
      const signo = diferencia > 0 ? '+' : '-';
      return signo + this.#importe(Math.abs(diferencia));
    }

    // ---- the fields ----------------------------------------------------------

    /** Listens to the counted fields and to the justification. */
    #escuchar(): void {
      const root = this.shadowRoot;
      if (!root) return;
      root.addEventListener('input', (event) => {
        const campo = event.target;
        if (!(campo instanceof HTMLInputElement)) return;
        const denominacion = campo.dataset['denominacion'];
        if (denominacion == null) return;
        this.setCount(Number(denominacion), campo.value);
      });
      root.addEventListener('iswc-input', (event) => {
        const campo = event.target;
        if (!(campo instanceof HTMLElement)) return;
        if (!campo.hasAttribute('data-justification')) return;
        const detail = (event as CustomEvent<{ value?: string }>).detail;
        this.justification = cleanJustification(detail?.value ?? '');
      });
    }

    // ---- the data -------------------------------------------------------------

    /** Reads the closed count (the one that is already saved). */
    async #leerCierre(): Promise<void> {
      const motor = await this.#abrirMotor();
      if (!motor) return;
      try {
        const filas = await motor.listar(ENTIDAD_CONTEO.plural);
        const id = this.#id();
        const fila = filas.find((candidate) => String(candidate['id'] ?? '') === id);
        if (!fila) return;
        if (String(fila['estado'] ?? '') !== 'cerrado') return;
        // Si la persona ya esta contando, su conteo manda: la base no lo pisa.
        if (Object.keys(this.counts).length > 0) return;
        this.counts = normalizeCounts(this.lista, this.#countsFromDetail(fila));
        this.justification = cleanJustification(fila['justificacion']);
        this.status = 'closed';
        this.closed = true;
        this.solicitarRender();
      } catch {
        /* the database could not be read: the piece keeps what it has */
      }
    }

    /** The counted quantities of a saved count (the detail is the JSON of the lines). */
    #countsFromDetail(fila: Fila): Record<string, number> {
      const detalle = String(fila['detalle'] ?? '');
      if (!detalle) return {};
      try {
        const lineas = JSON.parse(detalle) as { value?: number; counted?: number }[];
        if (!Array.isArray(lineas)) return {};
        const mapa: Record<string, number> = {};
        for (const linea of lineas) {
          const valor = Number(linea?.value);
          if (!Number.isFinite(valor)) continue;
          mapa[String(valor)] = Number(linea?.counted) || 0;
        }
        return mapa;
      } catch {
        return {};
      }
    }

    /** Saves the closed count in the browser database. */
    async #guardar(): Promise<void> {
      const motor = await this.#abrirMotor();
      if (!motor) return;
      this.saving = true;
      this.solicitarRender();
      try {
        const id = this.#id();
        const datos: Fila = {
          id,
          cajaId: this.count,
          totalContado: this.totalCounted,
          totalEsperado: this.totalExpected,
          diferencia: this.difference,
          justificacion: cleanJustification(this.justification),
          detalle: JSON.stringify(this.lines.map((linea) => ({ value: linea.value, counted: linea.counted }))),
          estado: 'cerrado',
          cerradoEn: new Date().toISOString(),
        };
        const filas = await motor.listar(ENTIDAD_CONTEO.plural);
        const existe = filas.some((fila) => String(fila['id'] ?? '') === id);
        if (existe) await motor.actualizar?.(ENTIDAD_CONTEO.plural, id, datos);
        else await motor.insertar?.(ENTIDAD_CONTEO.plural, datos);
      } catch {
        /* the count could not be saved: the event still says that the count closed */
      } finally {
        this.saving = false;
        this.solicitarRender();
      }
    }

    /** The id of the count (the one of the shift or of the cash register). */
    #id(): string {
      return this.count || 'conteo';
    }

    /** Opens the DER engine (if the page does not bring it, the piece keeps working without the database). */
    async #abrirMotor(): Promise<Motor | null> {
      if (this.#motor) return this.#motor;
      if (!this.base) return null;
      try {
        const mod = (await import(ESPECIFICADOR_DER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_CONTEO] });
        await motor.abrir();
        this.#motor = motor;
        return motor;
      } catch {
        return null;
      }
    }
  }

  define(IswcCashCount);
})();
