// @contexto INDICE.md · src/components/forms/money-input.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcFormChrome } from '@jeff-aporta/iswc-base/core/iswc-form-chrome.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { type Validez } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type MoneyInputEventos } from './schemas.ts';
import css from 'iswc:css';
import './input.js';
import { analizarImporte, formatoMoneda, limitarDecimales, separadorDecimal, simboloAdorno, simboloMoneda, textoImporte } from './utils/money.js';

/**
 * <iswc-money-input> — Campo de importe (moneda y decimales) form-associated.
 *
 * Está construido SOBRE <iswc-input>: etiqueta, ayuda, error, variantes, foco y densidad viven allí.
 * Lo que añade es la aritmética del dinero: normaliza lo que se escribe, muestra el importe con su
 * moneda y avisa del valor normalizado.
 *
 * Atributos
 *   value           importe inicial (número o texto)
 *   currency        código de moneda ISO 4217 (default 'USD')
 *   decimals        decimales del importe (0-6, default 2)
 *   locale          locale del formato (default: el del documento)
 *   min, max        límites del importe (opcionales)
 *   align           start | end (default end: las cifras se alinean a la derecha)
 *   label, hint, error, error-text, placeholder, variant, label-placement, full-width, clearable,
 *   disabled, readonly, required, autocomplete   (los del campo)
 *
 * Slots: label, hint, start, end
 * Parts: field (el <iswc-input> de dentro)
 * Custom states: blank, negative
 * Eventos: iswc-money-change (bubbles + composed)
 * Tokens: --iswc-field-width
 */
(() => {
  registrarTerminos('es', {
    importeFueraDeRango: 'El importe está fuera del rango permitido',
  });

  /** Los atributos que el campo de dentro ya sabe resolver: se le pasan tal cual. */
  const REENVIADOS: string[] = [
    'label', 'error-text', 'error', 'disabled', 'readonly', 'variant', 'label-placement',
    'full-width', 'clearable', 'placeholder', 'autocomplete',
  ];

  /** Los que mira el componente: los del campo, los del importe y los de la vista. */
  const OBSERVED = [...REENVIADOS, 'value', 'currency', 'decimals', 'locale', 'min', 'max', 'align'];

  /** La moneda por defecto cuando el consumidor no dice ninguna. */
  const MONEDA_DEFECTO = 'USD';

  /** Los decimales por defecto. */
  const DECIMALES_DEFECTO = 2;

  class IswcMoneyInput extends IswcFormChrome {
    static override tag = 'iswc-money-input';
    declare static events: MoneyInputEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
    static override observed = OBSERVED;

    /** El campo de dentro (el <iswc-input> que pinta la etiqueta, la ayuda y el error). */
    #campo: HTMLElement & { value: string };

    /** El texto que hay ahora en el campo (sin letras, con un solo separador decimal). */
    #texto = '';

    /** El importe normalizado. */
    #valor = 0;

    /** Los reintentos de configuración del campo (el input interno aparece al pintarse). */
    #intentos = 0;

    constructor() {
      super();
      const shadow = this.shadowRoot!;
      this.#campo = document.createElement('iswc-input') as HTMLElement & { value: string };
      this.#campo.className = 'field';
      shadow.appendChild(this.#campo);
      // Los eventos del campo interno se atienden aquí y no salen hacia fuera.
      this.#campo.addEventListener('iswc-input', (e: Event) => {
        e.stopPropagation();
        this.#alEscribir();
      });
      this.#campo.addEventListener('iswc-change', (e: Event) => {
        e.stopPropagation();
        this.#alConfirmar();
      });
    }

    // ---- ciclo de vida ----------------------------------------------------

    override onConnected(): void {
      // El `part` y el `exportparts` del campo se escriben al conectar, NO en el constructor: un elemento
      // creado por script no puede traer atributos cuando su constructor termina.
      this.#campo.setAttribute('part', 'field');
      this.#campo.setAttribute('exportparts', 'form-control, label, base, input, prefix, suffix, hint, error-text');
      for (const name of REENVIADOS) this.#reenviar(name);
      if (!this.hasAttribute('autocomplete')) this.#campo.setAttribute('autocomplete', 'off');
      const atributo = this.getAttribute('value');
      if (atributo != null) this.#fijar(atributo, true);
      this.#configurar();
      this.sincronizarFormulario();
    }

    override onAttributeChanged(name: string, oldVal: string | null, newVal: string | null): void {
      if (oldVal === newVal) return;
      if (name === 'value') {
        this.#fijar(newVal ?? '', true);
        this.sincronizarFormulario();
        this.#emitir();
        return;
      }
      if (name === 'currency' || name === 'decimals' || name === 'locale') {
        this.#fijar(this.#texto, true);
        this.#configurar();
        this.sincronizarFormulario();
        this.#emitir();
        return;
      }
      if (name === 'min' || name === 'max') {
        this.sincronizarFormulario();
        return;
      }
      if (REENVIADOS.includes(name)) this.#reenviar(name);
      if (name === 'disabled') {
        // El host es el campo que ve el usuario: se marca como deshabilitado (aria-disabled)
        // para que el texto atenuado de la ayuda y los adornos quede exento de contraste.
        if (newVal != null) this.setAttribute('aria-disabled', 'true');
        else this.removeAttribute('aria-disabled');
      }
      if (name === 'label' || name === 'placeholder') this.#configurar();
    }

    // ---- propiedades ------------------------------------------------------

    /** El importe normalizado (número). */
    get value(): number {
      return this.#valor;
    }

    set value(v: number | string | null) {
      this.#fijar(v == null ? '' : String(v), true);
      if (!this.mounted) return;
      this.sincronizarFormulario();
      this.#emitir();
    }

    /** El texto que hay en el campo (lo que la persona ve). */
    get text(): string {
      return this.#texto;
    }

    /** La moneda (código ISO 4217). */
    get currency(): string {
      return (this.getAttribute('currency') || MONEDA_DEFECTO).toUpperCase();
    }

    set currency(v: string) {
      this.setAttribute('currency', String(v));
    }

    /** Los decimales del importe (0-6). */
    get decimals(): number {
      const bruto = this.getAttribute('decimals');
      if (bruto == null || bruto === '') return DECIMALES_DEFECTO;
      const n = Number(bruto);
      return Number.isFinite(n) ? limitarDecimales(n) : DECIMALES_DEFECTO;
    }

    set decimals(v: number | string) {
      this.setAttribute('decimals', String(v));
    }

    /** El límite inferior del importe (o `null`). */
    get min(): number | null {
      return this.#limite('min');
    }

    set min(v: number | string | null) {
      if (v == null || v === '') this.removeAttribute('min');
      else this.setAttribute('min', String(v));
    }

    /** El límite superior del importe (o `null`). */
    get max(): number | null {
      return this.#limite('max');
    }

    set max(v: number | string | null) {
      if (v == null || v === '') this.removeAttribute('max');
      else this.setAttribute('max', String(v));
    }

    /** El importe con su moneda ('$1.234,50'). */
    get formatted(): string {
      return formatoMoneda(this.#valor, this.currency, this.locale, this.decimals);
    }

    /** El símbolo de la moneda ('$', '€'…). */
    get symbol(): string {
      return simboloMoneda(this.currency, this.locale);
    }

    // ---- API pública ------------------------------------------------------

    override focus(options?: FocusOptions): void {
      this.#input()?.focus(options);
    }

    override blur(): void {
      this.#input()?.blur();
    }

    /** Lo que el campo entrega al `<form>`: el importe normalizado con punto decimal (o `null` si está vacío). */
    override valorFormulario(): string | null {
      if (!this.#texto.trim()) return null;
      return textoImporte(this.#valor, this.decimals, '.');
    }

    /** Fuera del rango (o vacío con `required`) el campo no es válido. */
    override validar(): Validez {
      const [flags, mensaje] = super.validar();
      if (Object.keys(flags).length) return [flags, mensaje];
      const min = this.min;
      const max = this.max;
      const fuera = (min != null && this.#valor < min) || (max != null && this.#valor > max);
      if (fuera) return [{ customError: true }, this.t('importeFueraDeRango')];
      return [flags, mensaje];
    }

    /** Restaura el importe inicial (el atributo `value`): lo llama `formResetCallback`. */
    override restablecer(): void {
      this.#fijar(this.getAttribute('value') ?? '', true);
      this.sincronizarFormulario();
    }

    // ---- privados ---------------------------------------------------------

    /** El `<input>` nativo del campo de dentro (o `null` si todavía no se pintó). */
    #input(): HTMLInputElement | null {
      const sombra = (this.#campo as unknown as { shadowRoot: ShadowRoot | null }).shadowRoot;
      return sombra?.getElementById('input') as HTMLInputElement | null;
    }

    /** Un límite numérico del atributo (o `null` si no hay o no es número). */
    #limite(nombre: string): number | null {
      const bruto = this.getAttribute(nombre);
      if (bruto == null || bruto === '') return null;
      const n = Number(bruto);
      return Number.isFinite(n) ? n : null;
    }

    /** Pone el texto en el campo y calcula el importe normalizado. */
    #fijar(texto: string, normalizar: boolean): void {
      const analisis = analizarImporte(texto, this.decimals);
      const destino = normalizar && analisis.texto !== '' && analisis.texto !== '-'
        ? textoImporte(analisis.valor, this.decimals, separadorDecimal(this.locale))
        : analisis.texto;
      this.#texto = destino;
      this.#valor = analisis.valor;
      if (this.#campo.value !== destino) this.#campo.value = destino;
      this.#sincronizarEstado();
    }

    /** Los estados CSS que dependen del importe. */
    #sincronizarEstado(): void {
      this.estado('blank', this.#texto.trim() === '');
      this.estado('negative', this.#valor < 0);
    }

    /** El campo de dentro: adornos (símbolo y código), ayuda (el importe con su moneda) y el input. */
    #configurar(): void {
      this.#campo.setAttribute('prefix', this.#simboloDelAdorno());
      this.#campo.setAttribute('suffix', this.currency);
      this.#campo.setAttribute('hint', this.#ayuda());
      const input = this.#input();
      if (!input) {
        if (this.#intentos < 20) {
          this.#intentos++;
          queueMicrotask(() => this.#configurar());
        }
        return;
      }
      input.setAttribute('inputmode', 'decimal');
      input.setAttribute('autocomplete', 'off');
      this.#campo.value = this.#texto;
    }

    /** Lo que escribe la persona: se bloquea lo que no es número y se avisa del valor normalizado. */
    #alEscribir(): void {
      const escrito = this.#campo.value;
      const analisis = analizarImporte(escrito, this.decimals);
      if (analisis.texto !== escrito) {
        this.#campo.value = analisis.texto;
        const input = this.#input();
        if (input) {
          const pos = input.value.length;
          input.setSelectionRange(pos, pos);
        }
      }
      this.#texto = analisis.texto;
      this.#valor = analisis.valor;
      this.#sincronizarEstado();
      this.#campo.setAttribute('hint', this.#ayuda());
      this.sincronizarFormulario();
      this.#emitir();
    }

    /** Al confirmar (blur): el importe queda con sus decimales fijos. */
    #alConfirmar(): void {
      this.interactuado = true;
      const antes = this.#texto;
      this.#fijar(antes, true);
      if (this.#texto !== antes) this.#emitir();
      this.sincronizarFormulario();
    }

    /** Avisa del importe normalizado. */
    #emitir(): void {
      this.emit('iswc-money-change', {
        value: this.#valor,
        currency: this.currency,
        decimals: this.decimals,
        formatted: this.formatted,
      });
    }

    /** La ayuda del consumidor (si la puso; si no, el campo muestra el importe con su moneda). */
    #ayuda(): string {
      const ayuda = (this.getAttribute('hint') ?? '').trim();
      return ayuda ? ayuda : this.formatted;
    }

    /**
     * El símbolo del adorno de delante, pero SOLO si no es el código de la moneda:
     * para las monedas sin símbolo propio (COP, MXN…) `Intl` devuelve el propio código,
     * y entonces el campo lo pintaría dos veces («COP 12500 COP»). El código de la
     * moneda vive en un solo adorno: el de detrás.
     */
    #simboloDelAdorno(): string {
      return simboloAdorno(this.currency, this.locale);
    }

    /** Pasa un atributo al campo de dentro. */
    #reenviar(name: string): void {
      const v = this.getAttribute(name);
      if (v == null) {
        this.#campo.removeAttribute(name);
        return;
      }
      if (name === 'error' && v === 'false') {
        this.#campo.removeAttribute(name);
        return;
      }
      this.#campo.setAttribute(name, v);
    }
  }

  define(IswcMoneyInput);
})();
