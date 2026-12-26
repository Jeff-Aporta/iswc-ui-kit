// @contexto INDICE.md · src/js/components/iswu/actions/split-button.md
import './button.js';
import './dropdown.js';
import { IswcElement, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import css from 'iswc:css';
import { type SplitButtonEventos } from './schemas.ts';

/**
 * <iswc-split-button> — una acción principal y, pegado a ella, el menú con sus variantes. Se lee como un solo botón.
 *
 * Atributos: variant, color, shape, size, disabled, loading (los de iswc-button), menu-label, menu-icon, placement
 * Slots:     default (texto), start, end, menu (iswc-dropdown-item, divisores y títulos)
 * Eventos:   iswc-click (solo la acción principal), iswc-select { item }, iswc-show, iswc-hide
 * Sin nada en `menu` queda solo la acción principal.
 */
(() => {
  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = /* html */ `
    <div class="grupo" part="base" role="group">
      <iswc-button class="principal" part="main" exportparts="button:main-button"><slot name="start" slot="start"></slot><slot></slot><slot name="end" slot="end"></slot></iswc-button>
      <iswc-dropdown part="menu">
        <iswc-button slot="trigger" class="abre" part="trigger" exportparts="button:trigger-button"><iswc-icon icon="mdi:chevron-down"></iswc-icon></iswc-button>
        <slot name="menu"></slot>
      </iswc-dropdown>
    </div>
  `;

  /** Lo que comparten las dos mitades: por eso se ven como una pieza. */
  const COMUNES = ['variant', 'color', 'shape', 'size'] as const;

  class IswcSplitButton extends IswcElement {
    static override tag = 'iswc-split-button';
    declare static events: SplitButtonEventos;
    static override css = css;
    static override deps = ['iswc-icon'];
    static override shadowInit: ShadowRootInit = { mode: 'open', delegatesFocus: true };
    static override observed = [...COMUNES, 'disabled', 'loading', 'menu-label', 'menu-icon', 'placement'];

    #main!: HTMLElement;
    #trigger!: HTMLElement;
    #menu!: HTMLElement & { open: boolean };
    #slot!: HTMLSlotElement;

    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.appendChild(TEMPLATE.content.cloneNode(true));
      this.#main = shadow.querySelector<HTMLElement>('.principal')!;
      this.#trigger = shadow.querySelector<HTMLElement>('.abre')!;
      this.#menu = shadow.querySelector<HTMLElement & { open: boolean }>('iswc-dropdown')!;
      this.#slot = shadow.querySelector<HTMLSlotElement>('slot[name="menu"]')!;
      // Abrir el menú no es pulsar el botón: fuera solo se oye la acción principal.
      this.#trigger.addEventListener('iswc-click', (e) => e.stopPropagation());
      this.#slot.addEventListener('slotchange', () => this.#syncMenu());
      shadow.querySelector('.grupo')!.addEventListener('keydown', (e) => this.#onKey(e as KeyboardEvent));
    }

    override connectedCallback(): void {
      super.connectedCallback();
      this.#sync();
      this.#syncMenu();
    }

    override attributeChangedCallback(name: string, before: string | null, now: string | null): void {
      super.attributeChangedCallback(name, before, now);
      if (this.isConnected && before !== now) this.#sync();
    }

    get disabled(): boolean { return this.hasAttribute('disabled'); }
    set disabled(v: boolean) { this.toggleAttribute('disabled', !!v); }

    get loading(): boolean { return this.hasAttribute('loading'); }
    set loading(v: boolean) { this.toggleAttribute('loading', !!v); }

    /** Si el menú está abierto. */
    get open(): boolean { return this.#menu.open; }
    set open(v: boolean) { this.#menu.toggleAttribute('open', !!v && !this.disabled && !this.loading); }

    /** Pulsa la acción principal (un atajo de teclado, una prueba). */
    override click(): void { this.#main.shadowRoot?.querySelector('button')?.click(); }

    show(): void { this.open = true; }
    hide(): void { this.open = false; }

    #sync(): void {
      for (const name of COMUNES) {
        const v = this.getAttribute(name);
        for (const b of [this.#main, this.#trigger]) {
          if (v === null) b.removeAttribute(name);
          else b.setAttribute(name, v);
        }
      }
      this.#main.toggleAttribute('disabled', this.disabled);
      this.#main.toggleAttribute('loading', this.loading);
      this.#trigger.toggleAttribute('disabled', this.disabled || this.loading);
      if (this.disabled || this.loading) this.hide();
      const label = this.getAttribute('menu-label') || 'Más opciones';
      this.#trigger.setAttribute('aria-label', label);
      this.#trigger.setAttribute('title', label);
      this.#trigger.querySelector('iswc-icon')?.setAttribute('icon', this.getAttribute('menu-icon') || 'mdi:chevron-down');
      this.#menu.setAttribute('placement', this.getAttribute('placement') || 'auto');
    }

    /** Sin variantes no hay menú que abrir. */
    #syncMenu(): void {
      this.toggleAttribute('data-solo', !this.#slot.assignedElements({ flatten: true }).length);
    }

    /** La flecha abajo abre el menú desde cualquiera de las dos mitades. */
    #onKey(e: KeyboardEvent): void {
      if (e.key !== 'ArrowDown' || this.open || this.hasAttribute('data-solo')) return;
      if (!e.composedPath().some((n) => n === this.#main || n === this.#trigger)) return;
      e.preventDefault();
      this.show();
    }
  }

  define(IswcSplitButton, 'IswcSplitButton');
})();
