// @contexto INDICE.md · src/components/layout/dialog.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { DEFAULT_INTENT, INTENT } from '@jeff-aporta/iswc-base/core/attrs.min.mjs';
import { ModalBase } from './utils/modal-base.js';
import { bloquearScroll } from './utils/scroll-lock.js';
import css from 'iswc:css';
import { type DialogEventos } from './schemas.ts';

/**
 * <iswc-dialog> — Web Component (vanilla, zero dependencies).
 *
 * Modal sobre la página que requiere atención inmediata del usuario. Equivalente
 * accesible a <dialog> nativo + wa-dialog (Web Awesome).
 *
 * También es LA pieza de confirmación del kit (grupo 9 del plan del ecosistema,
 * 11-dic-2026): con `mode="confirm"` pinta el mensaje, los botones de aceptar y
 * cancelar y, si se le pide, la verificación de texto. Los tags que antes la
 * duplicaban (`<iswc-confirm-modal>`, `<iswc-popconfirm>`) son alias de este.
 *
 * Todo el ciclo de vida (focus-trap, Escape, backdrop light-dismiss, restore de
 * foco, `data-dialog="close"`, eventos) vive en `utils/modal-base.js`. Aquí
 * sólo queda el chrome propio, las animaciones y el modo de confirmación.
 *
 * Atributos
 *   open              boolean — si está abierto (reflected).
 *   label             string  — título en el header (a11y).
 *   without-header    boolean — oculta el header y el botón de cerrar.
 *   light-dismiss     boolean — cierra al hacer click fuera del diálogo.
 *   no-backdrop       boolean — SIN velo: el diálogo se abre sobre la página sin oscurecerla. Es la
 *                     única forma de quitar el backdrop (el resto de modos lo llevan).
 *   backdrop-variant  none | basic | dim | blur — basic (default): oscuro + blur; dim: solo oscuro; blur: solo blur; none: sin velo.
 *                     none  → sin oscuridad ni blur (sigue capturando clics si light-dismiss).
 *                     basic → oscuridad + blur. Otros looks: style/class del consumidor.
 *   mode              dialog | confirm — `confirm` añade mensaje, botones aceptar/cancelar y verificación.
 *   message           string  — texto de la confirmación (modo confirm).
 *   confirm-label     string  — texto del botón de aceptar (modo confirm).
 *   cancel-label      string  — texto del botón de cancelar (modo confirm).
 *   color             brand | danger | … — color del botón de aceptar (modo confirm).
 *   verify-text       string  — texto que el usuario debe escribir para poder aceptar (modo confirm).
 *   verify-case-sensitive boolean — la verificación distingue mayúsculas (por defecto no).
 *   for               string  — id del disparador: su click abre (o cierra) el diálogo.
 *
 * Slots
 *   (default)        contenido principal (body).
 *   label            header label propio (gana sobre el atributo label).
 *   header-actions   acciones adicionales en el header.
 *   message          mensaje de la confirmación (modo confirm): gana sobre el atributo message.
 *   confirm          botón de aceptar (modo confirm).
 *   cancel           botón de cancelar (modo confirm).
 *   footer           pie, normalmente con botones.
 *
 * Métodos
 *   show() / hide() / toggle()
 *
 * Eventos
 *   iswc-show        detail: {} — antes de abrir.
 *   iswc-after-show  detail: {} — tras la animación de apertura.
 *   iswc-hide        detail: { source } — antes de cerrar (cancelable).
 *                  source = null (Escape) | elemento que disparó el cierre.
 *   iswc-after-hide  detail: {} — tras la animación de cierre.
 *   iswc-dialog-confirm detail: { trigger } — el usuario acepta (modo confirm).
 *   iswc-dialog-cancel  detail: { trigger } — el usuario cancela (modo confirm).
 *
 * CSS Parts
 *   dialog, header, title, close-button, header-actions, body, footer, backdrop,
 *   message, verify, actions
 *
 * CSS custom properties
 *   --width          ancho preferido (default 500px)
 *   --spacing        padding interno (default var(--iswc-space-l, 1rem))
 *   --show-duration  duración de la animación de apertura
 *   --hide-duration  duración de la animación de cierre
 *   --backdrop-color color del backdrop (override fino; basic ya trae uno)
 *   --backdrop-blur  radio de blur cuando variant=basic (default 8px)
 */

/** Modos del diálogo: `dialog` (el normal) y `confirm` (la confirmación del kit). */
const MODOS = ['dialog', 'confirm'] as const;

/** Modo del diálogo. */
export type DialogModo = (typeof MODOS)[number];

/** Valores oficiales del componente. Cualquier otro → se trata como none. */
const BACKDROP_VARIANTS = new Set(['none', 'basic', 'dim', 'blur']);

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = /* html */ `
  <div class="backdrop" part="backdrop"></div>
  <div class="dialog" part="dialog" role="dialog" aria-modal="true" tabindex="-1">
    <header class="header" part="header">
      <h2 class="title" part="title">
        <slot name="label"></slot>
      </h2>
      <div class="header-actions" part="header-actions">
        <slot name="header-actions"></slot>
        <iswc-button
          type="button"
          class="close-btn"
          part="close-button"
          variant="text"
          color="text"
          padding="square"
          shape="pill"
        >
          <iswc-icon icon="mdi:close" aria-hidden="true"></iswc-icon>
        </iswc-button>
      </div>
    </header>
    <div class="body" part="body">
      <div class="confirm-message" part="message" hidden>
        <span class="message-text"></span>
        <slot name="message"></slot>
      </div>
      <slot></slot>
      <div class="confirm-verify" part="verify" hidden>
        <label class="verify-label" for="verify-field"></label>
        <input class="verify-input" id="verify-field" type="text" autocomplete="off" spellcheck="false" />
        <p class="verify-help" aria-live="polite"></p>
      </div>
      <div class="confirm-actions" part="actions" hidden>
        <span class="cancel-wrap">
          <slot name="cancel">
            <iswc-button variant="text" color="text" class="cancel">Cancelar</iswc-button>
          </slot>
        </span>
        <span class="confirm-wrap">
          <slot name="confirm">
            <iswc-button color="brand" class="confirm">Aceptar</iswc-button>
          </slot>
        </span>
      </div>
    </div>
    <footer class="footer" part="footer">
      <slot name="footer"></slot>
    </footer>
  </div>
`;

export class IswcDialog extends ModalBase {
  static override tag = 'iswc-dialog';
  declare static events: DialogEventos;
  static override css = css;
  static override deps = ['iswc-icon', 'iswc-button'];

  /** Modo por defecto; los alias de confirmación lo fijan en `confirm`. */
  static modoPorDefecto: DialogModo = 'dialog';

  static override observed = [
    ...super.observed,
    'backdrop-variant',
    'mode',
    'message',
    'confirm-label',
    'cancel-label',
    'color',
    'verify-text',
    'verify-case-sensitive',
    'for',
  ];

  static override template = TEMPLATE;

  override get modalClass() { return '.dialog'; }
  override get closeAttr() { return 'data-dialog'; }

  /** Este diálogo tiene bloqueado el scroll del documento (para no descontar de más). */
  #bloqueaScroll = false;

  #mensaje!: HTMLElement;
  #textoMensaje!: HTMLElement;
  #slotMensaje!: HTMLSlotElement;
  #verificar!: HTMLElement;
  #etiquetaVerificar!: HTMLElement;
  #campoVerificar!: HTMLInputElement;
  #ayudaVerificar!: HTMLElement;
  #acciones!: HTMLElement;
  #envolturaAceptar!: HTMLElement;
  #envolturaCancelar!: HTMLElement;
  /** Disparador que abre el diálogo (`for`), si lo hay. Va en el detail de los eventos. */
  #trigger: HTMLElement | null = null;
  #onTriggerClick: ((e: Event) => void) | null = null;
  /** El disparador ya se buscó una vez sin éxito: no se reintenta más. */
  #reintentoTrigger = false;

  constructor() {
    super();
    const shadow = this.shadowRoot!;
    this.#mensaje = shadow.querySelector<HTMLElement>('.confirm-message')!;
    this.#textoMensaje = shadow.querySelector<HTMLElement>('.message-text')!;
    this.#slotMensaje = shadow.querySelector<HTMLSlotElement>('slot[name="message"]')!;
    this.#verificar = shadow.querySelector<HTMLElement>('.confirm-verify')!;
    this.#etiquetaVerificar = shadow.querySelector<HTMLElement>('.verify-label')!;
    this.#campoVerificar = shadow.querySelector<HTMLInputElement>('.verify-input')!;
    this.#ayudaVerificar = shadow.querySelector<HTMLElement>('.verify-help')!;
    this.#acciones = shadow.querySelector<HTMLElement>('.confirm-actions')!;
    this.#envolturaAceptar = shadow.querySelector<HTMLElement>('.confirm-wrap')!;
    this.#envolturaCancelar = shadow.querySelector<HTMLElement>('.cancel-wrap')!;
    // Cada envoltura cubre su slot: el botón por defecto o el del consumidor, una sola vez.
    this.#envolturaAceptar.addEventListener('click', () => this.#decidir('confirm'));
    this.#envolturaCancelar.addEventListener('click', () => this.#decidir('cancel'));
    this.#slotMensaje.addEventListener('slotchange', () => this.#syncMensaje());
    this.#campoVerificar.addEventListener('input', () => this.#syncVerificacion());
    // Cerrar el diálogo (Escape, velo o aspa) en modo confirmación ES cancelar.
    this.addEventListener('iswc-hide', () => this.#alCerrar());
  }

  override onConnected(): void {
    this.#bloquearScroll(this.open);
    this.#bindTrigger();
    this.#syncConfirmacion();
    this.#syncBotones();
  }

  override onDisconnected(): void {
    this.#unbindTrigger();
    this.#bloquearScroll(false);
  }

  /** Un solo bloqueo por diálogo: el documento se libera cuando sale el último. */
  #bloquearScroll(bloquear: boolean): void {
    if (this.#bloqueaScroll === bloquear) return;
    this.#bloqueaScroll = bloquear;
    bloquearScroll(bloquear);
  }

  /** basic | dim | blur | none. Ausente o inválido → basic. */
  get backdropVariant() {
    const v = (this.getAttribute('backdrop-variant') || 'basic').trim().toLowerCase();
    return BACKDROP_VARIANTS.has(v) ? v : 'basic';
  }
  set backdropVariant(v) {
    const next = String(v ?? 'basic').trim().toLowerCase();
    if (!next || next === 'basic') this.removeAttribute('backdrop-variant');
    else this.setAttribute('backdrop-variant', BACKDROP_VARIANTS.has(next) ? next : 'basic');
  }

  /** `dialog` (normal) o `confirm` (confirmación). Sin atributo → el modo por defecto de la clase. */
  get modo(): DialogModo {
    const bruto = (this.getAttribute('mode') ?? '').trim().toLowerCase();
    if ((MODOS as readonly string[]).includes(bruto)) return bruto as DialogModo;
    return (this.constructor as typeof IswcDialog).modoPorDefecto;
  }
  set modo(v: DialogModo) {
    if (v === 'dialog') this.removeAttribute('mode');
    else this.setAttribute('mode', v);
  }

  /** Texto de la confirmación (modo confirm). */
  get message(): string { return this.getAttribute('message') ?? ''; }
  set message(v: string) {
    if (v == null || v === '') this.removeAttribute('message');
    else this.setAttribute('message', v);
  }

  /** Texto del botón de aceptar (modo confirm). */
  get confirmLabel(): string { return this.getAttribute('confirm-label') ?? ''; }
  set confirmLabel(v: string) {
    if (v == null || v === '') this.removeAttribute('confirm-label');
    else this.setAttribute('confirm-label', v);
  }

  /** Texto del botón de cancelar (modo confirm). */
  get cancelLabel(): string { return this.getAttribute('cancel-label') ?? ''; }
  set cancelLabel(v: string) {
    if (v == null || v === '') this.removeAttribute('cancel-label');
    else this.setAttribute('cancel-label', v);
  }

  /** Familia de color del boton de aceptar (modo confirm). Catalogo del kit. */
  get color(): string {
    const v = this.getAttribute('color') ?? '';
    return INTENT.includes(v) ? v : '';
  }
  set color(v: string) {
    if (v == null || v === '') this.removeAttribute('color');
    else this.setAttribute('color', INTENT.includes(v) ? v : DEFAULT_INTENT);
  }

  /** Texto que hay que escribir para poder aceptar (modo confirm). Vacío → no hay verificación. */
  get verifyText(): string { return this.getAttribute('verify-text') ?? ''; }
  set verifyText(v: string) {
    if (v == null || v === '') this.removeAttribute('verify-text');
    else this.setAttribute('verify-text', v);
  }

  /** La verificación distingue mayúsculas (por defecto no). */
  get verifyCaseSensitive(): boolean { return this.hasAttribute('verify-case-sensitive'); }
  set verifyCaseSensitive(v: boolean) { this.toggleAttribute('verify-case-sensitive', !!v); }

  /** Id del disparador que abre el diálogo. */
  get triggerFor(): string { return this.getAttribute('for') ?? ''; }
  set triggerFor(v: string) {
    if (v == null || v === '') this.removeAttribute('for');
    else this.setAttribute('for', v);
  }

  /** Disparador que abre el diálogo (`for`), si lo hay. Va en el detail de los eventos. */
  get trigger(): HTMLElement | null { return this.#trigger; }

  /** Serializa attrs públicos (útil en demos / JSON de preview). */
  toJSON() {
    return {
      open: this.open,
      label: this.label,
      withoutHeader: this.withoutHeader,
      lightDismiss: this.lightDismiss,
      backdropVariant: this.backdropVariant,
      mode: this.modo,
      message: this.message,
      confirmLabel: this.confirmLabel,
      cancelLabel: this.cancelLabel,
      color: this.color,
      verifyText: this.verifyText,
    };
  }

  /** Aplica un plain object (mismo shape que toJSON / demos JSON). */
  fromJSON(json: Partial<{
    open: boolean;
    label: string;
    withoutHeader: boolean;
    lightDismiss: boolean;
    backdropVariant: 'none' | 'basic' | 'dim' | 'blur';
    mode: DialogModo;
    message: string;
    confirmLabel: string;
    cancelLabel: string;
    color: string;
    verifyText: string;
  }> | null | undefined): this {
    if (!json || typeof json !== 'object') return this;
    if (json.open != null) this.open = !!json.open;
    if (json.label != null) this.label = String(json.label);
    if (json.withoutHeader != null) this.withoutHeader = !!json.withoutHeader;
    if (json.lightDismiss != null) this.lightDismiss = !!json.lightDismiss;
    if (json.backdropVariant != null) this.backdropVariant = json.backdropVariant;
    if (json.mode != null) this.modo = json.mode;
    if (json.message != null) this.message = String(json.message);
    if (json.confirmLabel != null) this.confirmLabel = String(json.confirmLabel);
    if (json.cancelLabel != null) this.cancelLabel = String(json.cancelLabel);
    if (json.color != null) this.color = String(json.color);
    if (json.verifyText != null) this.verifyText = String(json.verifyText);
    return this;
  }

  override onAttributeChanged(name: string, oldVal: string | null, newVal: string | null): void {
    if (name === 'for') {
      this.#unbindTrigger();
      this.#bindTrigger();
    }
    if (name === 'mode' || name === 'message') this.#syncConfirmacion();
    if (name === 'confirm-label' || name === 'cancel-label' || name === 'color') this.#syncBotones();
    if (name === 'verify-text' || name === 'verify-case-sensitive') this.#syncVerificacion();
    if (name === 'open') {
      this.#syncTrigger();
      // Al abrir de nuevo, la decisión anterior ya no cuenta.
      if (this.open) this.#decidido = false;
    }
  }

  /** Repinta los textos cuando cambia el idioma heredado. */
  override actualizado(): void {
    super.actualizado();
    this.#syncBotones();
  }

  // ── Modo de confirmación ─────────────────────────────────────────────

  /** Pinta (o esconde) la parte de confirmación según el modo y los atributos. */
  #syncConfirmacion(): void {
    const esConfirm = this.modo === 'confirm';
    this.#acciones.hidden = !esConfirm;
    this.#mensaje.hidden = !esConfirm || !this.#hayMensaje();
    this.$modal.setAttribute('role', esConfirm ? 'alertdialog' : 'dialog');
    this.#syncMensaje();
    this.#syncVerificacion();
  }

  /** ¿Hay mensaje? El atributo o el slot `message`. */
  #hayMensaje(): boolean {
    if (this.message.trim() !== '') return true;
    return this.#slotMensaje.assignedNodes({ flatten: true }).some((n) => n.parentNode !== this.#slotMensaje);
  }

  /** El texto del mensaje: el slot `message` gana sobre el atributo. */
  #syncMensaje(): void {
    const haySlot = this.#slotMensaje.assignedNodes({ flatten: true }).some((n) => n.parentNode !== this.#slotMensaje);
    this.#textoMensaje.textContent = haySlot ? '' : this.message;
    this.#mensaje.hidden = this.modo !== 'confirm' || !this.#hayMensaje();
  }

  /** Textos y color de los botones por defecto. */
  #syncBotones(): void {
    const aceptar = this.shadowRoot!.querySelector<HTMLElement>('.confirm')!;
    const cancelar = this.shadowRoot!.querySelector<HTMLElement>('.cancel')!;
    aceptar.setAttribute('color', this.color || DEFAULT_INTENT);
    aceptar.textContent = this.confirmLabel || this.t('aceptar');
    cancelar.textContent = this.cancelLabel || this.t('cancelar');
  }

  /** El campo de verificación (si hay) y el estado del botón de aceptar. */
  #syncVerificacion(): void {
    const esperado = this.verifyText;
    const hay = this.modo === 'confirm' && esperado !== '';
    this.#verificar.hidden = !hay;
    if (hay) {
      const texto = `Escribe «${esperado}» para confirmar`;
      this.#etiquetaVerificar.textContent = texto;
      this.#campoVerificar.setAttribute('aria-label', texto);
      this.#campoVerificar.placeholder = esperado;
    }
    this.#aplicarEstadoAceptar();
  }

  /** ¿El texto escrito es el que hay que escribir? */
  #verificacionCumple(): boolean {
    const esperado = this.verifyText.trim();
    if (esperado === '') return true;
    const escrito = this.#campoVerificar.value.trim();
    if (this.verifyCaseSensitive) return escrito === esperado;
    return escrito.toLowerCase() === esperado.toLowerCase();
  }

  /** El botón de aceptar solo se habilita cuando la verificación se cumple. */
  #aplicarEstadoAceptar(): void {
    const cumple = this.#verificacionCumple();
    const porDefecto = this.shadowRoot!.querySelector<HTMLElement>('.confirm')!;
    porDefecto.toggleAttribute('disabled', !cumple);
    const propio = this.querySelector<HTMLElement>('[slot="confirm"]');
    if (propio) propio.toggleAttribute('disabled', !cumple);
    const escrito = this.#campoVerificar.value.trim();
    const fallo = this.verifyText !== '' && escrito !== '' && !cumple;
    this.#ayudaVerificar.textContent = fallo ? 'El texto no coincide' : '';
    this.#campoVerificar.setAttribute('aria-invalid', fallo ? 'true' : 'false');
  }

  /** Acepta o cancela: emite el evento y cierra. */
  async #decidir(decision: 'confirm' | 'cancel'): Promise<void> {
    if (this.#decidido) return;
    if (decision === 'confirm' && !this.#verificacionCumple()) {
      this.#aplicarEstadoAceptar();
      return;
    }
    this.#decidido = true;
    this.#emit(decision === 'confirm' ? 'iswc-dialog-confirm' : 'iswc-dialog-cancel');
    await this.hide();
    this.#decidido = false;
  }

  /** Cerrar el diálogo (Escape, velo o aspa) en modo confirmación ES cancelar. */
  #alCerrar(): void {
    if (this.modo !== 'confirm') return;
    if (this.#decidido) return;
    this.#decidido = true;
    this.#emit('iswc-dialog-cancel');
  }

  /** La decisión ya se emitió: el cierre que viene detrás no cuenta como cancelación. */
  #decidido = false;

  #emit(tipo: string): void {
    emit(this, tipo, { trigger: this.#trigger });
  }

  // ── Disparador (`for`) ───────────────────────────────────────────────

  #bindTrigger(): void {
    const id = this.getAttribute('for');
    if (!id) return;
    const root = this.getRootNode() as Document | ShadowRoot;
    const trigger = root.getElementById?.(id) || document.getElementById(id);
    if (!trigger) {
      // El disparador puede montarse despues: se reintenta una vez en el siguiente cuadro.
      if (!this.#reintentoTrigger) {
        this.#reintentoTrigger = true;
        requestAnimationFrame(() => {
          if (this.isConnected && !this.#trigger) this.#bindTrigger();
        });
      }
      return;
    }
    this.#trigger = trigger;
    this.#onTriggerClick = (e: Event): void => {
      e.preventDefault();
      this.toggle();
    };
    trigger.addEventListener('click', this.#onTriggerClick);
    trigger.setAttribute('aria-haspopup', 'dialog');
    this.#syncTrigger();
  }

  #unbindTrigger(): void {
    if (this.#trigger && this.#onTriggerClick) {
      this.#trigger.removeEventListener('click', this.#onTriggerClick);
    }
    this.#trigger = null;
    this.#onTriggerClick = null;
  }

  /** El disparador sabe si el diálogo está abierto. */
  #syncTrigger(): void {
    this.#trigger?.setAttribute('aria-expanded', String(this.open));
  }

  override animateOpen(): Promise<void> {
    this.#bloquearScroll(true);
    const dur = this.#readDur('--iswc-dialog-show-duration', 200);
    this.$modal.animate(
      [
        { opacity: 0, transform: 'translateY(0.5em) scale(0.98)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: dur, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'forwards' },
    );
    this.$backdrop.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: dur, easing: 'ease-out', fill: 'forwards' },
    );
    return new Promise((resolve) => setTimeout(resolve, dur));
  }

  override animateClose(): Promise<void> {
    const dur = this.#readDur('--iswc-dialog-hide-duration', 160);
    this.$modal.animate(
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: 'translateY(0.5em) scale(0.98)' },
      ],
      { duration: dur, easing: 'cubic-bezier(0.4, 0, 0.6, 1)', fill: 'forwards' },
    );
    this.$backdrop.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: dur, easing: 'ease-in', fill: 'forwards' },
    );
    return new Promise((resolve) => setTimeout(resolve, dur)).then(() => {
      this.#bloquearScroll(false);
    });
  }

  #readDur(propName: string, fallback: number): number {
    const v = parseFloat(getComputedStyle(this).getPropertyValue(propName));
    return Number.isFinite(v) ? v : fallback;
  }
}

define(IswcDialog, 'IswcDialog');
