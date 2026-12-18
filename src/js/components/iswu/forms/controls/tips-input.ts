// @contexto INDICE.md · src/components/forms/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcFormChrome } from '@jeff-aporta/iswc-base/core/iswc-form-chrome.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { type Validez } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type TipsInputEvents } from '../schemas.ts';
import css from 'iswc:css';
import { analyzeAmount, formatCurrency, separatorDecimal, symbolCurrency, textAmount } from '../utils/money.js';
import {
  MODE_AMOUNT,
  MODE_PERCENTAGE,
  PERCENTAGE_DEFAULT,
  analyzePercentage,
  limitPercentage,
  parseSuggestions,
  percentageFromAmount,
  tipFromPercentage,
  redondear,
  textPercentage,
} from '../utils/tips.js';

/**
 * <iswc-tips-input> — La propina de un cobro: por porcentaje sobre el consumo o por importe escrito.
 *
 * El componente conoce el CONSUMO (la base) y calcula la propina. En modo porcentaje, la propina sale
 * de los porcentajes sugeridos (botones rapidos) o de lo que se escribe; en modo importe, la propina
 * es lo que se escribe y el porcentaje sale de la base.
 *
 * En cada modo manda un valor: el porcentaje (modo porcentaje) o el importe (modo importe). El otro se
 * deriva de el y del consumo, y ambos quedan reflejados en `percent` y `amount`.
 *
 * Atributos
 *   base          el consumo sobre el que se calcula la propina (numero)
 *   mode          percent | amount (por defecto percent)
 *   percent       el porcentaje aplicado (0-100)
 *   amount        el importe de la propina
 *   suggestions   los porcentajes sugeridos, separados por comas ("10,15,20")
 *   currency      codigo de moneda ISO 4217 (default 'USD')
 *   decimals      decimales del importe (0-6, default 2)
 *   label, hint, error, error-text, required, disabled, readonly, name
 *
 * Slots: label, hint, error-text
 * Parts: form-control, label, modos, modo, sugerencias, sugerencia, campo, input, sufijo, resumen, hint, error-text
 * Custom states: blank, percent, amount
 * Eventos: iswc-tips-change (bubbles + composed)
 */
(() => {
  registrarTerminos('es', {
    modoPorcentaje: 'Porcentaje',
    modoImporte: 'Monto',
    sinPropina: 'Sin propina',
    totalConPropina: 'Total con propina',
    propinaDe: 'Propina',
  });

  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = /* html */ `
    <div part="form-control" class="form-control">
      <label part="label" class="label" id="label" for="campo"><slot name="label"></slot></label>
      <div part="modos" class="modos" role="radiogroup" aria-labelledby="label">
        <button part="modo" class="modo" type="button" role="radio" aria-checked="true" data-modo="percent">
          <span class="texto-modo"></span>
        </button>
        <button part="modo" class="modo" type="button" role="radio" aria-checked="false" data-modo="amount">
          <span class="texto-modo"></span>
        </button>
      </div>
      <div part="sugerencias" class="sugerencias" role="group" aria-labelledby="label"></div>
      <div part="campo" class="campo">
        <input
          part="input"
          class="input"
          id="campo"
          type="text"
          inputmode="decimal"
          autocomplete="off"
          aria-describedby="hint error-text"
        />
        <span part="sufijo" class="sufijo" id="sufijo"></span>
      </div>
      <p part="resumen" class="resumen" id="resumen" aria-live="polite"></p>
      <div part="hint" class="hint" id="hint"><slot name="hint"></slot></div>
      <div part="error-text" class="error-text" id="error-text"><slot name="error-text"></slot></div>
    </div>
  `;

  /** El modo de la propina: por porcentaje sobre el consumo o por importe escrito. */
  type Modo = typeof MODE_PERCENTAGE | typeof MODE_AMOUNT;

  class IswcTipsInput extends IswcFormChrome {
    static override tag = 'iswc-tips-input';
    declare static events: TipsInputEvents;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** El consumo sobre el que se calcula la propina. */
    @prop({ type: 'num' }) accessor base: number = 0;

    /** El modo: por porcentaje o por importe. */
    @prop({ enum: [MODE_PERCENTAGE, MODE_AMOUNT] }) accessor mode: Modo = MODE_PERCENTAGE;

    /** El porcentaje aplicado (0-100). */
    @prop({ type: 'num', reflect: false }) accessor percent: number = PERCENTAGE_DEFAULT;

    /** El importe de la propina. */
    @prop({ type: 'num', reflect: false }) accessor amount: number = 0;

    /** Los porcentajes sugeridos (los botones rapidos), separados por comas. */
    @prop() accessor suggestions: string = '10,15,20';

    /** La moneda del importe (codigo ISO 4217). */
    @prop() accessor currency: string = 'USD';

    /** Los decimales del importe (0-6). */
    @prop({ type: 'num' }) accessor decimals: number = 2;

    #input!: HTMLInputElement;
    #sufijo!: HTMLElement;
    #resumen!: HTMLElement;
    #sugerencias!: HTMLElement;
    #modos!: HTMLElement;
    #labelSlot!: HTMLSlotElement;
    #hintSlot!: HTMLSlotElement;
    #errorSlot!: HTMLSlotElement;
    /** El porcentaje vigente (el que se escribe o el que se deriva). */
    #porcentaje = PERCENTAGE_DEFAULT;
    /** El importe vigente de la propina. */
    #importe = 0;
    /** Las props que ha escrito el propio componente (para no volver a derivarlas). */
    #espejos = new Set<string>();
    /** El componente ya arranco (antes de eso, las props solo traen el valor inicial). */
    #listo = false;
    /** Los botones de sugerencia ya pintados (para no rehacerlos en cada pintado). */
    #pintadas: number[] = [];

    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.appendChild(TEMPLATE.content.cloneNode(true));
      this.#input = shadow.getElementById('campo') as HTMLInputElement;
      this.#sufijo = shadow.getElementById('sufijo')!;
      this.#resumen = shadow.getElementById('resumen')!;
      this.#sugerencias = shadow.querySelector('.sugerencias')!;
      this.#modos = shadow.querySelector('.modos')!;
      this.#labelSlot = shadow.querySelector<HTMLSlotElement>('slot[name="label"]')!;
      this.#hintSlot = shadow.querySelector<HTMLSlotElement>('slot[name="hint"]')!;
      this.#errorSlot = shadow.querySelector<HTMLSlotElement>('slot[name="error-text"]')!;
      this.#input.addEventListener('input', this.#onWrite);
      this.#input.addEventListener('change', this.#alConfirmar);
      this.#sugerencias.addEventListener('click', this.#onChooseSuggestion);
      this.#modos.addEventListener('click', this.#onChooseMode);
      this.#modos.addEventListener('keydown', this.#onKeyboard);
    }

    override onConnected(): void {
      this.#inicializar();
      this.#paintSuggestions();
      this.#listo = true;
      this.#pintar();
      this.sincronizarFormulario();
    }

    override onAttributeChanged(name: string, oldVal: string | null, newVal: string | null): void {
      if (oldVal === newVal) return;
      if (name === 'suggestions') {
        this.#paintSuggestions();
        this.solicitarRender();
      }
      if (name === 'label' || name === 'hint' || name === 'error-text') this.solicitarRender();
    }

    // ---- API publica ------------------------------------------------------

    /** El total del consumo con la propina (numero). */
    get total(): number {
      return redondear(this.base + this.#importe, this.decimals);
    }

    /** El importe de la propina con su moneda ('$1.234,50'). */
    get formatted(): string {
      return formatCurrency(this.#importe, this.currency, this.locale, this.decimals);
    }

    override focus(options?: FocusOptions): void {
      this.#input.focus(options);
    }

    override blur(): void {
      this.#input.blur();
    }

    /** Lo que el campo entrega al `<form>`: el importe de la propina con punto decimal. */
    override valorFormulario(): string | null {
      if (this.#importe <= 0) return null;
      return textAmount(this.#importe, this.decimals, '.');
    }

    /** Sin propina (con `required`) el campo no es valido. */
    override validar(): Validez {
      const [flags, mensaje] = super.validar();
      if (Object.keys(flags).length) return [flags, mensaje];
      if (this.required && this.#importe <= 0) return [{ valueMissing: true }, this.t('campoObligatorio')];
      return [flags, mensaje];
    }

    /** Restaura el valor inicial (lo llama `formResetCallback`). */
    override restablecer(): void {
      this.#inicializar();
      this.#pintar();
      this.sincronizarFormulario();
    }

    // ---- derivaciones -----------------------------------------------------

    /** El porcentaje escrito manda (en modo porcentaje) o se traduce a importe. */
    @watch('percent')
    onChangePercent(): void {
      if (!this.#listo) return;
      if (this.#espejos.delete('percent')) return;
      const pct = limitPercentage(this.percent);
      if (this.mode === MODE_PERCENTAGE) {
        this.#porcentaje = pct;
        this.#importe = tipFromPercentage(this.base, pct, this.decimals);
        this.#mirrorAmount();
      } else {
        this.#importe = tipFromPercentage(this.base, pct, this.decimals);
        this.#porcentaje = percentageFromAmount(this.base, this.#importe);
        this.#mirrorPercentage();
      }
      this.#closeCycle();
    }

    /** El importe escrito manda (en modo importe) o se traduce a porcentaje. */
    @watch('amount')
    onChangeAmount(): void {
      if (!this.#listo) return;
      if (this.#espejos.delete('amount')) return;
      if (this.mode === MODE_AMOUNT) {
        this.#importe = Number(this.amount);
        this.#porcentaje = percentageFromAmount(this.base, this.#importe);
        this.#mirrorPercentage();
      } else {
        this.#porcentaje = percentageFromAmount(this.base, Number(this.amount));
        this.#importe = tipFromPercentage(this.base, this.#porcentaje, this.decimals);
        this.#mirrorPercentage();
      }
      this.#closeCycle();
    }

    /** El consumo cambia: los dos valores se recalculan. */
    @watch('base')
    onChangeBase(): void {
      if (!this.#listo) return;
      this.#recalculate();
      this.#closeCycle();
    }

    /** El modo cambia: manda el otro valor. */
    @watch('mode')
    onChangeMode(): void {
      if (!this.#listo) return;
      this.#recalculate();
      this.#closeCycle();
    }

    // ---- privados ---------------------------------------------------------

    /** El estado inicial: lo que traen los atributos. */
    #inicializar(): void {
      this.#porcentaje = limitPercentage(this.percent);
      this.#importe = this.mode === MODE_AMOUNT ? this.value : tipFromPercentage(this.base, this.#porcentaje, this.decimals);
      if (this.mode === MODE_AMOUNT) this.#porcentaje = percentageFromAmount(this.base, this.#importe);
      this.#mirrorPercentage();
      this.#mirrorAmount();
    }

    /** Recalcula los dos valores: en cada modo manda el suyo. */
    #recalculate(): void {
      if (this.mode === MODE_PERCENTAGE) {
        this.#importe = tipFromPercentage(this.base, this.#porcentaje, this.decimals);
        this.#mirrorAmount();
        return;
      }
      this.#porcentaje = percentageFromAmount(this.base, this.#importe);
      this.#mirrorPercentage();
    }

    /** Escribe el porcentaje en la prop (sin disparar su propia derivacion). */
    #mirrorPercentage(): void {
      if (this.percent === this.#porcentaje) return;
      this.#espejos.add('percent');
      this.percent = this.#porcentaje;
    }

    /** Escribe el importe en la prop (sin disparar su propia derivacion). */
    #mirrorAmount(): void {
      if (this.value === this.#importe) return;
      this.#espejos.add('amount');
      this.amount = this.#importe;
    }

    /** Repinta, entrega el valor al formulario y avisa. */
    #closeCycle(): void {
      this.#pintar();
      this.sincronizarFormulario();
      this.#emitir();
    }

    /** El texto que se ve en el campo (el valor del modo activo). */
    #textActive(): string {
      if (this.mode === MODE_PERCENTAGE) return this.#porcentaje > 0 ? textPercentage(this.#porcentaje) : '';
      if (this.#importe <= 0) return '';
      return textAmount(this.#importe, this.decimals, separatorDecimal(this.locale));
    }

    /** Pinta el estado: los modos, el campo, el resumen y los estados CSS. */
    #pintar(): void {
      const c = this.estadoChrome();
      this.#syncTags();
      const inactivo = this.inhabilitado || this.readonly;
      for (const boton of this.#modos.querySelectorAll<HTMLButtonElement>('.modo')) {
        const activo = boton.dataset.modo === this.mode;
        boton.setAttribute('aria-checked', String(activo));
        boton.setAttribute('tabindex', activo ? '0' : '-1');
        boton.disabled = inactivo;
        const texto = boton.querySelector('.texto-modo');
        if (texto) texto.textContent = boton.dataset.modo === MODE_PERCENTAGE ? this.t('modoPorcentaje') : this.t('modoImporte');
      }
      const texto = this.#textActive();
      if (document.activeElement !== this.#input && this.#input.value !== texto) this.#input.value = texto;
      this.#input.disabled = this.inhabilitado;
      this.#input.readOnly = this.readonly;
      this.#input.setAttribute('aria-invalid', String(c.invalido));
      this.#sufijo.textContent = symbolCurrency(this.currency, this.locale);
      this.#sufijo.hidden = this.mode === MODE_PERCENTAGE;
      this.#sugerencias.hidden = this.mode !== MODE_PERCENTAGE || inactivo;
      for (const boton of this.#sugerencias.querySelectorAll<HTMLButtonElement>('.sugerencia')) {
        const elegido = Number(boton.dataset.percent) === this.#porcentaje;
        boton.setAttribute('aria-pressed', String(elegido));
        boton.disabled = inactivo;
      }
      this.#resumen.textContent = this.#summaryText();
      this.estado('blank', this.#importe <= 0);
      this.estado('percent', this.mode === MODE_PERCENTAGE);
      this.estado('amount', this.mode === MODE_AMOUNT);
    }

    /** El resumen: la propina y el total con la moneda. */
    #summaryText(): string {
      if (this.#importe <= 0) return this.t('sinPropina');
      const propina = `${this.t('propinaDe')}: ${this.formatted}`;
      const total = `${this.t('totalConPropina')}: ${formatCurrency(this.total, this.currency, this.locale, this.decimals)}`;
      return `${propina} · ${total}`;
    }

    /** Los textos de la etiqueta, la ayuda y el error (del slot o del atributo). */
    #syncTags(): void {
      const c = this.estadoChrome();
      this.#aplicarMeta(this.#labelSlot, c.etiqueta);
      this.#aplicarMeta(this.#hintSlot, c.help);
      this.#aplicarMeta(this.#errorSlot, c.error);
      const shadow = this.shadowRoot!;
      const hint = shadow.getElementById('hint')!;
      const error = shadow.getElementById('error-text')!;
      hint.hidden = !c.help;
      error.hidden = !c.error;
      const descritos = [hint.hidden ? '' : 'hint', error.hidden ? '' : 'error-text'].filter(Boolean).join(' ');
      if (descritos) this.#input.setAttribute('aria-describedby', descritos);
      else this.#input.removeAttribute('aria-describedby');
    }

    /** Muestra el texto del atributo si el slot no trae contenido. */
    #aplicarMeta(slot: HTMLSlotElement, texto: string | null): void {
      const valor = (texto || '').trim();
      const sloteado = slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === 1 || !!n.textContent?.trim());
      if (!sloteado) slot.textContent = valor;
      slot.parentElement?.toggleAttribute('hidden', !valor && !sloteado);
    }

    /** Los botones de los porcentajes sugeridos. */
    #paintSuggestions(): void {
      const lista = parseSuggestions(this.suggestions);
      if (lista.length === this.#pintadas.length && lista.every((p, i) => p === this.#pintadas[i])) return;
      this.#pintadas = lista;
      this.#sugerencias.replaceChildren();
      for (const pct of lista) {
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'sugerencia';
        boton.setAttribute('part', 'sugerencia');
        boton.dataset.percent = String(pct);
        boton.setAttribute('aria-pressed', 'false');
        boton.textContent = `${textPercentage(pct)} %`;
        this.#sugerencias.appendChild(boton);
      }
    }

    /** Lo que escribe la persona: se normaliza y se avisa. */
    #onWrite = (): void => {
      const escrito = this.#input.value;
      if (this.mode === MODE_PERCENTAGE) {
        const analysis = analyzePercentage(escrito);
        if (analysis.texto !== escrito) this.#input.value = analysis.texto;
        this.#porcentaje = analysis.valor;
        this.#importe = tipFromPercentage(this.base, this.#porcentaje, this.decimals);
      } else {
        const analysis = analyzeAmount(escrito, this.decimals);
        if (analysis.texto !== escrito) this.#input.value = analysis.texto;
        this.#importe = analysis.valor;
        this.#porcentaje = percentageFromAmount(this.base, this.#importe);
      }
      this.#mirrorPercentage();
      this.#mirrorAmount();
      this.#closeCycle();
    };

    /** Al confirmar (blur): el valor queda con sus decimales fijos. */
    #alConfirmar = (): void => {
      this.interactuado = true;
      const texto = this.#textActive();
      if (this.#input.value !== texto) this.#input.value = texto;
      this.#pintar();
      this.sincronizarFormulario();
    };

    /** Un porcentaje sugerido: se elige y la propina se calcula sobre el consumo. */
    #onChooseSuggestion = (event: Event): void => {
      const boton = (event.target as HTMLElement | null)?.closest<HTMLElement>('.sugerencia');
      if (!boton) return;
      const pct = Number(boton.dataset.percent ?? '0');
      if (!Number.isFinite(pct)) return;
      this.#porcentaje = limitPercentage(pct);
      this.#importe = tipFromPercentage(this.base, this.#porcentaje, this.decimals);
      this.#mirrorPercentage();
      this.#mirrorAmount();
      this.#closeCycle();
    };

    /** El modo: por porcentaje o por importe. */
    #onChooseMode = (event: Event): void => {
      const boton = (event.target as HTMLElement | null)?.closest<HTMLElement>('.modo');
      if (!boton) return;
      const modo = boton.dataset.modo;
      if (modo !== MODE_PERCENTAGE && modo !== MODE_AMOUNT) return;
      if (modo === this.mode) return;
      this.mode = modo;
      this.#pintar();
      this.#input.focus();
    };

    /** Las flechas mueven el modo (como un grupo de radios). */
    #onKeyboard = (event: KeyboardEvent): void => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      this.mode = this.mode === MODE_PERCENTAGE ? MODE_AMOUNT : MODE_PERCENTAGE;
      this.#pintar();
      this.#input.focus();
    };

    /** Avisa del valor de la propina. */
    #emitir(): void {
      this.emit('iswc-tips-change', {
        mode: this.mode,
        percent: this.#porcentaje,
        amount: this.#importe,
        base: this.base,
        total: this.total,
        currency: this.currency,
        decimals: this.decimals,
        formatted: this.formatted,
      });
    }
  }

  define(IswcTipsInput);
})();
