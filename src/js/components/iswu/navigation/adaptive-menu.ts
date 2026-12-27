// @contexto INDICE.md · src/js/components/iswu/navigation/adaptive-menu.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { createPopupDismiss } from '@jeff-aporta/iswc-base/core/position.min.mjs';
import css from 'iswc:css';
import { type AdaptiveMenuEventos, type AdaptiveMenuModo } from './schemas.ts';

/**
 * <iswc-adaptive-menu> — menú de navegación que se adapta al TIPO DE PUNTERO, no al ancho.
 *
 * - Ratón sin pantalla táctil (`(hover: hover) and (pointer: fine)` y ningún `any-pointer: coarse`):
 *   fila de enlaces; los que no caben pasan al desplegable «Más ▾» (navegable con teclado).
 * - Pantalla táctil (o puntero grueso en cualquier dispositivo): fila desplazable con el dedo.
 * Escucha los `change` de las media queries: si se conecta o desconecta un ratón, cambia solo.
 *
 * Atributos: label, more-label, mode (auto | pointer | touch).
 * Slots: (default) los enlaces o botones; `mas` lo usa el propio componente (no asignarlo a mano).
 * Parts: base, list, more, more-button, menu.
 * Custom states: pointer, touch, overflowing, open, more-active.
 * Evento: iswc-adaptive-mode { mode } al decidir o cambiar el modo.
 */

registrarTerminos('es', { navegacion: 'Navegación', mas: 'Más' });
registrarTerminos('en', { navegacion: 'Navigation', mas: 'More' });

const MODOS = ['auto', 'pointer', 'touch'] as const;
/** Media queries que deciden el modo (se exportan para las pruebas y para quien quiera la misma regla). */
export const CONSULTAS = { fino: '(hover: hover) and (pointer: fine)', grueso: '(any-pointer: coarse)' } as const;

/** El modo que corresponde al dispositivo: `pointer` solo con ratón y sin pantalla táctil. */
export function detectarModo(mm: (q: string) => { matches: boolean } = (q) => matchMedia(q)): AdaptiveMenuModo {
  return mm(CONSULTAS.fino).matches && !mm(CONSULTAS.grueso).matches ? 'pointer' : 'touch';
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = /* html */ `
  <nav class="base" part="base">
    <div class="lista" part="list"><slot></slot></div>
    <div class="mas" part="more" hidden>
      <button type="button" class="mas-boton" part="more-button" aria-haspopup="menu" aria-expanded="false">
        <span class="mas-texto"></span><span class="caret" aria-hidden="true">▾</span>
      </button>
      <div class="menu" part="menu" role="menu" popover="manual"><slot name="mas"></slot></div>
    </div>
  </nav>
`;

type ConPopover = HTMLElement & { showPopover?: () => void; hidePopover?: () => void };

class IswcAdaptiveMenu extends IswcReactive {
  static override tag = 'iswc-adaptive-menu';
  static override css = css;
  static override template = TEMPLATE;
  static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
  declare static events: AdaptiveMenuEventos;

  @prop() accessor label = '';
  @prop() accessor moreLabel = '';
  @prop({ enum: MODOS }) accessor mode: (typeof MODOS)[number] = 'auto';

  #modo: AdaptiveMenuModo = 'touch';
  #abierto = false;
  #consultas: MediaQueryList[] = [];
  #ro: ResizeObserver | null = null;
  #raf = 0;
  /** Los elementos del último reparto: moverlos a «Más» también dispara `slotchange`, y no hay que repartir otra vez por eso. */
  #repartidos: HTMLElement[] = [];
  #alCargarFuente = () => this.#programar();
  #alCambiarConsulta = () => this.#decidir();
  #dismiss = createPopupDismiss(this, {
    onEscape: () => this.cerrar(true),
    onOutside: () => this.cerrar(false),
    onReposition: () => this.#colocar(),
  });

  get #r(): ShadowRoot {
    return this.shadowRoot!;
  }
  get #base() {
    return this.#r.querySelector<HTMLElement>('.base')!;
  }
  get #mas() {
    return this.#r.querySelector<HTMLElement>('.mas')!;
  }
  get #boton() {
    return this.#r.querySelector<HTMLButtonElement>('.mas-boton')!;
  }
  get #menu() {
    return this.#r.querySelector<ConPopover>('.menu')!;
  }

  /** Modo efectivo (`pointer` o `touch`). */
  get modoActual(): AdaptiveMenuModo {
    return this.#modo;
  }

  /** Elementos del menú (los hijos directos, estén en la fila o en «Más»). */
  get items(): HTMLElement[] {
    return [...this.children].filter((n): n is HTMLElement => n instanceof HTMLElement);
  }

  /** Los que están ahora dentro de «Más». */
  get desbordados(): HTMLElement[] {
    return this.items.filter((n) => n.slot === 'mas');
  }

  override onConnected(): void {
    this.#boton.addEventListener('click', () => (this.#abierto ? this.cerrar(true) : this.abrir()));
    this.#boton.addEventListener('keydown', (e) => this.#teclaBoton(e));
    this.#menu.addEventListener('keydown', (e) => this.#teclaMenu(e));
    this.#menu.addEventListener('click', (e) => {
      if ((e.target as Element).closest('a,button,[role="menuitem"]')) this.cerrar(false);
    });
    this.#r.querySelector('slot:not([name])')!.addEventListener('slotchange', () => {
      const items = this.items;
      if (items.length !== this.#repartidos.length || items.some((n, i) => n !== this.#repartidos[i])) this.#programar();
    });
    // Al llegar la fuente cambian los anchos: se vuelve a medir una vez.
    document.fonts?.addEventListener?.('loadingdone', this.#alCargarFuente);
    if (typeof matchMedia === 'function') {
      this.#consultas = [matchMedia(CONSULTAS.fino), matchMedia(CONSULTAS.grueso)];
      this.#consultas.forEach((q) => q.addEventListener('change', this.#alCambiarConsulta));
    }
    if (typeof ResizeObserver === 'function') {
      this.#ro = new ResizeObserver(() => this.#programar());
      this.#ro.observe(this);
    }
    this.#decidir();
  }

  override onDisconnected(): void {
    this.#consultas.forEach((q) => q.removeEventListener('change', this.#alCambiarConsulta));
    this.#consultas = [];
    this.#ro?.disconnect();
    document.fonts?.removeEventListener?.('loadingdone', this.#alCargarFuente);
    this.#dismiss.detach();
    cancelAnimationFrame(this.#raf);
  }

  override actualizado(): void {
    this.#base.setAttribute('aria-label', this.label || this.t('navegacion'));
    this.#r.querySelector('.mas-texto')!.textContent = this.moreLabel || this.t('mas');
    this.#decidir();
  }

  /** Abre «Más» y, con `foco`, enfoca su primer (`'primero'`) o último (`'ultimo'`) elemento. */
  abrir(foco: 'primero' | 'ultimo' | null = null): void {
    if (this.#modo !== 'pointer' || !this.desbordados.length) return;
    this.#abierto = true;
    const menu = this.#menu;
    if (typeof menu.showPopover === 'function') {
      try {
        menu.showPopover();
      } catch { /* ya abierto */ }
    } else menu.toggleAttribute('data-abierto', true);
    this.#boton.setAttribute('aria-expanded', 'true');
    this.estado('open', true);
    this.#colocar();
    this.#dismiss.attach();
    if (foco) this.#enfocar(foco === 'primero' ? 0 : this.desbordados.length - 1);
  }

  /** Cierra «Más»; con `devolverFoco`, el foco vuelve al botón. */
  cerrar(devolverFoco = false): void {
    if (!this.#abierto) return;
    this.#abierto = false;
    const menu = this.#menu;
    if (typeof menu.hidePopover === 'function') {
      try {
        menu.hidePopover();
      } catch { /* ya cerrado */ }
    } else menu.toggleAttribute('data-abierto', false);
    this.#boton.setAttribute('aria-expanded', 'false');
    this.estado('open', false);
    this.#dismiss.detach();
    if (devolverFoco) this.#boton.focus();
  }

  /** Vuelve a repartir los elementos entre la fila y «Más» (tras cambiar el contenido o `aria-current`). */
  redistribuir(): void {
    this.#distribuir();
  }

  #decidir(): void {
    const modo: AdaptiveMenuModo = this.mode === 'auto' ? (typeof matchMedia === 'function' ? detectarModo() : 'touch') : this.mode;
    const cambio = modo !== this.#modo || !this.hasAttribute('data-modo');
    this.#modo = modo;
    this.setAttribute('data-modo', modo);
    this.estado('pointer', modo === 'pointer');
    this.estado('touch', modo === 'touch');
    this.#distribuir();
    if (cambio) this.emit('iswc-adaptive-mode', { mode: modo });
  }

  #programar(): void {
    cancelAnimationFrame(this.#raf);
    this.#raf = requestAnimationFrame(() => this.#distribuir());
  }

  #distribuir(): void {
    if (!this.isConnected) return;
    const items = this.items;
    this.#repartidos = items;
    for (const it of items) {
      if (it.slot === 'mas') it.removeAttribute('slot');
      if (it.getAttribute('role') === 'menuitem') it.removeAttribute('role');
    }
    let desborda = false;
    if (this.#modo === 'pointer') {
      this.#mas.hidden = false;
      const lista = this.#r.querySelector<HTMLElement>('.lista')!;
      const gap = parseFloat(getComputedStyle(lista).columnGap) || 0;
      const disponibleTotal = this.#base.clientWidth;
      const anchoMas = this.#mas.offsetWidth + gap;
      const anchos = items.map((it) => it.offsetWidth);
      const total = anchos.reduce((a, w) => a + w, 0) + gap * Math.max(0, items.length - 1);
      if (total > disponibleTotal + 0.5) {
        const disponible = disponibleTotal - anchoMas;
        let usado = 0;
        items.forEach((it, i) => {
          usado += anchos[i]! + (i ? gap : 0);
          if (desborda || usado > disponible) {
            desborda = true;
            it.slot = 'mas';
            it.setAttribute('role', 'menuitem');
          }
        });
      }
    }
    this.#mas.hidden = !desborda;
    if (!desborda) this.cerrar(false);
    this.estado('overflowing', desborda);
    this.estado('more-active', this.desbordados.some((n) => n.getAttribute('aria-current') && n.getAttribute('aria-current') !== 'false'));
    this.desbordados.forEach((n) => n.setAttribute('tabindex', '-1'));
    items.filter((n) => n.slot !== 'mas' && n.getAttribute('tabindex') === '-1').forEach((n) => n.removeAttribute('tabindex'));
  }

  #colocar(): void {
    if (!this.#abierto) return;
    const r = this.#boton.getBoundingClientRect();
    const menu = this.#menu;
    const ancho = menu.offsetWidth;
    const izq = Math.max(8, Math.min(r.right - ancho, innerWidth - ancho - 8));
    menu.style.top = `${r.bottom + 4}px`;
    menu.style.left = `${izq}px`;
  }

  #enfocar(i: number): void {
    const lista = this.desbordados;
    if (!lista.length) return;
    lista[(i + lista.length) % lista.length]!.focus();
  }

  #teclaBoton(e: KeyboardEvent): void {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.abrir('primero');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.abrir('ultimo');
    }
  }

  #teclaMenu(e: KeyboardEvent): void {
    const lista = this.desbordados;
    const i = lista.findIndex((n) => n === document.activeElement || n.contains(document.activeElement));
    if (e.key === 'ArrowDown') this.#enfocar(i + 1);
    else if (e.key === 'ArrowUp') this.#enfocar(i - 1);
    else if (e.key === 'Home') this.#enfocar(0);
    else if (e.key === 'End') this.#enfocar(lista.length - 1);
    else if (e.key === 'Tab') return this.cerrar(false);
    else return;
    e.preventDefault();
  }
}

define(IswcAdaptiveMenu);
