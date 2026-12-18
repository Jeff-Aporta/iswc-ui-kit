// @contexto INDICE.md · src/js/components/iswu/cash/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type CashCountEvents, type CashCountLine, type CashCountStatus, type Denomination } from './schemas.ts';
import css from 'iswc:css';
import { formatCurrency } from '../forms/utils/money.js';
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
 * `<iswc-cash-count>` — el conteo de efectivo de una caja: cuenta el efectivo por denominación, muestra la
 * diferencia con lo esperado y cierra el conteo SOLO cuando la diferencia está justificada.
 *
 * Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados.
 *
 * Las denominaciones llegan en JSON (el valor, la cantidad esperada y la etiqueta); la cantidad contada se
 * escribe en la tabla. El conteo cerrado se guarda en la base de datos del navegador (motor de DER, por CDN
 * con el SHA pinado).
 *
 *   <iswc-cash-count count="T-1" denominations='[{"value":50000,"expected":2}]' base="iswc-demo-cash"></iswc-cash-count>
 *
 * Atributos
 *   denominations  las denominaciones del conteo, en JSON: `[{"value":50000,"expected":2,"label":"billete"}]`.
 *   expected       el total esperado (la cantidad que debería tener el turno) cuando las denominaciones no traen
 *                  cantidad esperada.
 *   count          el conteo (el identificador del turno o de la caja que se está contando).
 *   base           la base de datos del navegador donde se guarda el conteo cerrado (vacío = no se guarda nada).
 *   currency       la moneda de los importes (por defecto 'USD').
 *   decimals       los decimales de los importes (por defecto 2).
 *   justification  la justificación de la diferencia (el texto que cierra un conteo que no cuadra).
 *
 * Propiedades
 *   denominations  las denominaciones, limpias.
 *   expected       el total esperado (tal cual).
 *   count          el conteo.
 *   base           la base de datos del navegador.
 *   currency       la moneda de los importes.
 *   decimals       los decimales de los importes.
 *   justification  la justificación de la diferencia.
 *   closed         el conteo está cerrado.
 *   status         cómo está el conteo: `counting`, `blocked` o `closed`.
 *   lines          las líneas del conteo (una por denominación).
 *   totalCounted   lo que se contó.
 *   totalExpected  lo que se esperaba.
 *   difference     la diferencia (positiva: hay más efectivo del esperado).
 *
 * Eventos
 *   iswc-cash-count    detail: { denomination, counted, total } — se contó una denominación.
 *   iswc-cash-closed   detail: { count, totalCounted, totalExpected, difference, justification } — se cerró el conteo.
 *   iswc-cash-blocked  detail: { count, difference, reason } — el conteo no se pudo cerrar (la diferencia no está
 *                       justificada).
 *
 * CSS parts: base, table, row, denomination, expected, counted, subtotal, difference, totals, close, justification, notice
 * Custom states: balanced (el conteo cuadra), difference (hay una diferencia), closed (el conteo está cerrado),
 *                saving (está guardando)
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

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la página lo resuelve por CDN. */
  const SPECIFIER_DER = '@der/navegador';

  /** Los conteos cerrados (la misma entidad que declara la página de prueba). */
  const ENTITY_COUNT = {
    plural: 'conteo_caja',
    singular: 'conteo_caja',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        cashId: { type: 'string', length: 40 },
        totalContado: { type: 'float' },
        totalEsperado: { type: 'float' },
        diferencia: { type: 'float' },
        justificacion: { type: 'string', length: 600 },
        detalle: { type: 'string', length: 20000 },
        estado: { type: 'string', length: 20 },
        closedIn: { type: 'string', length: 40 },
      },
    },
  };

  /** Lo mínimo del motor de DER que usa esta pieza (el motor de navegador). */
type Engine = { abrir(): Promise<void>; listar(plural: string): Promise<Record<string, unknown>[]>; insertar?(plural: string, datos: Record<string, unknown>): Promise<unknown>; actualizar?(plural: string, pk: string, datos: Record<string, unknown>): Promise<unknown>; };

  /** Una fila de la base de datos del navegador (una fila llega como un objeto simple). */
  type Row = Record<string, unknown>;

  class IswcCashCount extends IswcReactive {
    static override tag = 'iswc-cash-count';
    declare static events: CashCountEvents;
    static override css = css;
    static override deps = ['iswc-input'];
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** Las denominaciones del conteo (en JSON). */
    @prop({ type: 'json', reflect: false }) accessor denominations: unknown[] = [];

    /** El total esperado (la cantidad que debería tener el turno). */
    @prop({ type: 'num' }) accessor expected = 0;

    /** El conteo (el identificador del turno o de la caja). */
    @prop({ vacio: true }) accessor count = '';

    /** La base de datos del navegador donde se guarda el conteo cerrado (vacío = no se guarda nada). */
    @prop({ vacio: true }) accessor base = 'iswc-cash-count';

    /** La moneda de los importes. */
    @prop() accessor currency = 'USD';

    /** Los decimales de los importes. */
    @prop({ type: 'num' }) accessor decimals = 2;

    /** La justificación de la diferencia (el texto que cierra un conteo que no cuadra). */
    @prop({ reflect: false }) accessor justification = '';

    /** La cantidad contada de cada denominación (la clave es el valor de la denominación). */
    @state() accessor counts: Record<string, number> = {};

    /** El conteo está cerrado. */
    @state() accessor closed = false;

    /** Cómo está el conteo. */
    @state() accessor status: CashCountStatus = 'counting';

    /** Está guardando el conteo cerrado. */
    @state() accessor saving = false;

    /** El motor de la base de datos del navegador. */
    #motor: Engine | null = null;

    override onConnected(): void {
      this.#escuchar();
      void this.#readClose();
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

    // ---- API pública ---------------------------------------------------------

    /** Las denominaciones del conteo, limpias. */
    get lista(): Denomination[] {
      return normalizeDenominations(this.denominations);
    }

    /** Las líneas del conteo (una por denominación). */
    get lines(): CashCountLine[] {
      return buildLines(this.lista, this.counts);
    }

    /** Lo que se contó. */
    get totalCounted(): number {
      return totalCounted(this.lines);
    }

    /** Lo que se esperaba. */
    get totalExpected(): number {
      return totalExpected(this.lines, this.expected);
    }

    /** La diferencia (positiva: hay más efectivo del esperado). */
    get difference(): number {
      return differenceOf(this.totalCounted, this.totalExpected);
    }

    /** `true` cuando el conteo se puede cerrar (la diferencia está justificada). */
    get canClose(): boolean {
      return closeBlockReason(this.difference, this.justification) === '';
    }

    /** Cuenta una denominación (la cantidad que se escribió). */
    setCount(value: number, quantity: unknown): void {
      if (this.closed) return;
      const denominacion = Number(value);
      if (!Number.isFinite(denominacion)) return;
      const clave = String(denominacion);
      this.counts = mergeCount(this.counts, denominacion, quantity);
      if (this.status === 'blocked') this.status = 'counting';
      this.emit('iswc-cash-count', { denomination: denominacion, counted: this.counts[clave] ?? 0, total: this.totalCounted });
    }

    /** Cierra el conteo: solo se cierra cuando la diferencia está justificada (o cuando no hay diferencia). */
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

    /** Vacía el conteo (las cantidades contadas y la justificación). */
    reset(): void {
      if (this.closed) return;
      this.counts = {};
      this.justification = '';
      this.status = 'counting';
    }

    // ---- la vista ------------------------------------------------------------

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
              ${repetir(lineas, (linea: CashCountLine) => linea.value, (linea: CashCountLine) => this.#templateLine(linea))}
            </tbody>
            <tfoot>
              <tr class="totales" part="totals">
                <th scope="row" class="totales-etiqueta">${this.t('total')}</th>
                <td class="totales-esperado" part="total-expected">${this.#importe(esperado)}</td>
                <td class="totales-contado-vacio"></td>
                <td class="totales-contado" part="total-counted">${this.#importe(contado)}</td>
                <td class="totales-diferencia" part="total-difference">${this.#amountDifference(diferencia)}</td>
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

    /** La fila de una denominación (su valor, lo esperado, lo contado y la diferencia). */
    #templateLine(linea: CashCountLine): Resultado {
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
          <td class="diferencia" part="difference">${linea.difference == null ? '—' : this.#amountDifference(linea.difference)}</td>
        </tr>`;
    }

    /** El mensaje que se muestra (por qué está el conteo como está). */
    #aviso(diferencia: number): string {
      if (this.closed) return this.t('closed');
      if (this.status === 'blocked') return this.t('blocked');
      if (diferencia === 0) {
        if (this.totalExpected === 0) return this.t('withoutExpected');
        return this.t('square');
      }
      return this.t('withDifference', this.#amountDifference(diferencia));
    }

    /** Un importe con su moneda. */
    #importe(valor: number): string {
      return formatCurrency(valor, this.currency, this.locale, this.decimals);
    }

    /** Una diferencia con su signo (las positivas llevan un `+`). */
    #amountDifference(diferencia: number): string {
      if (diferencia === 0) return this.#importe(0);
      const signo = diferencia > 0 ? '+' : '-';
      return signo + this.#importe(Math.abs(diferencia));
    }

    // ---- los campos ----------------------------------------------------------

    /** Escucha los campos contados y la justificación. */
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

    // ---- los datos -------------------------------------------------------------

    /** Lee el conteo cerrado (el que ya está guardado). */
    async #readClose(): Promise<void> {
      const motor = await this.#abrirMotor();
      if (!motor) return;
      try {
        const filas = await motor.listar(ENTITY_COUNT.plural);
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
        /* no se pudo leer la base de datos: la pieza se queda con lo que tiene */
      }
    }

    /** Las cantidades contadas de un conteo guardado (el detalle es el JSON de las líneas). */
    #countsFromDetail(fila: Row): Record<string, number> {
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

    /** Guarda el conteo cerrado en la base de datos del navegador. */
    async #guardar(): Promise<void> {
      const motor = await this.#abrirMotor();
      if (!motor) return;
      this.saving = true;
      this.solicitarRender();
      try {
        const id = this.#id();
        const datos: Row = {
          id,
          cashId: this.count,
          totalContado: this.totalCounted,
          totalEsperado: this.totalExpected,
          diferencia: this.difference,
          justificacion: cleanJustification(this.justification),
          detalle: JSON.stringify(this.lines.map((linea) => ({ value: linea.value, counted: linea.counted }))),
          estado: 'cerrado',
          closedIn: new Date().toISOString(),
        };
        const filas = await motor.listar(ENTITY_COUNT.plural);
        const existe = filas.some((fila) => String(fila['id'] ?? '') === id);
        if (existe) await motor.actualizar?.(ENTITY_COUNT.plural, id, datos);
        else await motor.insertar?.(ENTITY_COUNT.plural, datos);
      } catch {
        /* no se pudo guardar el conteo: el evento sigue diciendo que el conteo se cerró */
      } finally {
        this.saving = false;
        this.solicitarRender();
      }
    }

    /** El identificador del conteo (el del turno o el de la caja). */
    #id(): string {
      return this.count || 'conteo';
    }

    /** Abre el motor de DER (si la página no lo trae, la pieza sigue funcionando sin la base de datos). */
    async #abrirMotor(): Promise<Engine | null> {
      if (this.#motor) return this.#motor;
      if (!this.base) return null;
      try {
        const mod = (await import(SPECIFIER_DER)) as { crearMotorNavegador?: (opciones: unknown) => Engine };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTITY_COUNT] });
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
