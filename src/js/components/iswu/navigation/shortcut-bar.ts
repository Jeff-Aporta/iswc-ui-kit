// @contexto INDICE.md · src/js/components/iswu/navigation/shortcut-bar.md
import '../actions/context-menu.js';
import '../layout/drawer.js';
import './shortcut-editor.js';
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type ShortcutBarEventos, type ShortcutItem } from './schemas.ts';
import { fit, readItems, readKeys, splitKeys, unpinKey } from './utils/shortcuts.js';
import css from 'iswc:css';

registrarTerminos('es', {
  barLabel: 'Accesos directos',
  barMore: 'Más',
  barMoreLabel: 'Más accesos',
  barRemove: 'Quitar de la barra',
  barEdit: 'Editar accesos directos',
  barEditShort: 'Editar',
  barNotice: 'con avisos',
  barRemoved: (title: string) => `${title} quitado de la barra`,
  barMoreNotice: 'hay accesos con avisos',
});
registrarTerminos('en', {
  barLabel: 'Shortcuts',
  barMore: 'More',
  barMoreLabel: 'More shortcuts',
  barRemove: 'Remove from the bar',
  barEdit: 'Edit shortcuts',
  barEditShort: 'Edit',
  barNotice: 'with notices',
  barRemoved: (title: string) => `${title} removed from the bar`,
  barMoreNotice: 'some shortcuts have notices',
});

type MenuKind = 'item' | 'free' | 'more';
type MenuEl = HTMLElement & { openAt(x: number, y: number): void; openAtElement(el: HTMLElement): void; close(): void };

/** Cuánto hay que sostener el dedo para que sea un toque sostenido (milisegundos). */
const HOLD_MS = 500;
/** Cuánto se puede mover el dedo sin que deje de ser un toque sostenido (píxeles). */
const HOLD_SLOP = 10;
/** Ventana en la que el menú nativo que sigue a un gesto del teclado o del dedo se ignora (milisegundos). */
const MENU_DEDUPE_MS = 700;
/** Lo que tapa el teclado del teléfono para considerarlo abierto (píxeles). */
const KEYBOARD_GAP = 150;
/** Alto de un acceso y de su separación, en em: tiene que coincidir con la hoja. */
const SIDE_PITCH = 2.75 + 0.375;

/**
 * `<iswc-shortcut-bar>` — una barra de accesos que se ordena, se recorta y se edita sola:
 * lateral en pantallas anchas e inferior en el teléfono.
 *
 *   bar.items = [{ key: 'chat', title: 'Conversaciones', icon: 'forum-outline', badge: 3 }, …];
 *   bar.pinned = ['chat', 'tickets'];
 *   bar.locked = ['chat'];
 *
 * No sabe de la app: recibe `items` (lo que se puede fijar), `pinned` (lo fijado, en orden), `locked` (lo que no se
 * quita ni se mueve) y `max`; emite `iswc-pin-change` con la lista nueva y quien la usa la guarda.
 */
(() => {
  class IswcShortcutBar extends IswcReactive {
    static override tag = 'iswc-shortcut-bar';
    declare static events: ShortcutBarEventos;
    static override css = css;
    static override deps = ['iswc-icon', 'iswc-button'];

    /** Lo que se puede poner en la barra: `{ key, title, icon, description, badge, href }[]`. */
    @prop({ type: 'json', reflect: false }) accessor items: unknown[] = [];
    /** Las claves fijadas, en su orden. */
    @prop({ type: 'json', reflect: false }) accessor pinned: unknown[] = [];
    /** Las claves que van siempre, primero, y no se quitan ni se mueven. */
    @prop({ type: 'json', reflect: false }) accessor locked: unknown[] = [];
    /** Cuántos accesos caben en la barra, los fijos incluidos. */
    @prop({ type: 'num' }) accessor max = 12;
    /** La clave del acceso de la pantalla abierta. */
    @prop() accessor current = '';
    /** El nombre de la barra para el lector de pantalla. Por defecto, «Accesos directos». */
    @prop() accessor label = '';
    /** `auto` sigue el ancho de la ventana; `side` y `bottom` la fuerzan. */
    @prop({ enum: ['auto', 'side', 'bottom'] }) accessor mode = 'auto';
    /** Cuántos puestos tiene la barra inferior, «Más» incluido. */
    @prop({ type: 'num', attr: 'bottom-slots' }) accessor bottomSlots = 5;
    /** Sin menú de edición: la barra solo se usa. */
    @prop({ type: 'bool', attr: 'readonly' }) accessor readOnly = false;
    /** La esconde sin quitarla (en el teléfono, dentro de un chat). */
    @prop({ type: 'bool' }) accessor concealed = false;
    /** El editor ofrece «Para toda la empresa». */
    @prop({ type: 'bool', attr: 'can-company' }) accessor canCompany = false;
    /** El editor ofrece «Volver a los de la empresa». */
    @prop({ type: 'bool', attr: 'show-reset' }) accessor showReset = false;

    @state() accessor narrow = false;
    @state() accessor keyboard = false;
    @state() accessor capacity = Infinity;
    @state() accessor menuKind: MenuKind = 'free';
    @state() accessor menuKey = '';
    @state() accessor editing = false;
    @state() accessor moreOpen = false;
    @state() accessor notice = '';

    #query: MediaQueryList | null = null;
    #observer: ResizeObserver | null = null;
    #holdTimer: ReturnType<typeof setTimeout> | 0 = 0;
    #holdFrom: [number, number] = [0, 0];
    #holdAt = -Infinity;
    #keyAt = -Infinity;
    #suppressClick = false;
    #layout = '';
    #onQuery = (): void => { this.narrow = !!this.#query?.matches; };
    #onViewport = (): void => {
      const view = globalThis.visualViewport;
      this.keyboard = !!view && globalThis.innerHeight - view.height > KEYBOARD_GAP;
    };

    override onConnected(): void {
      this.#query = globalThis.matchMedia('(max-width: 40rem)');
      this.narrow = this.#query.matches;
      this.#query.addEventListener('change', this.#onQuery);
      globalThis.visualViewport?.addEventListener('resize', this.#onViewport);
      this.#observer = new ResizeObserver(() => this.#measure());
      this.#observer.observe(this);
    }

    override onDisconnected(): void {
      this.#query?.removeEventListener('change', this.#onQuery);
      globalThis.visualViewport?.removeEventListener('resize', this.#onViewport);
      this.#observer?.disconnect();
      clearTimeout(this.#holdTimer);
    }

    /** `side` o `bottom`, según `mode` y el ancho de la ventana. */
    get layout(): 'side' | 'bottom' {
      if (this.mode === 'side' || this.mode === 'bottom') return this.mode;
      return this.narrow ? 'bottom' : 'side';
    }

    override actualizado(): void {
      const bottom = this.layout === 'bottom';
      this.estado('bottom', bottom);
      this.estado('side', !bottom);
      this.estado('editing', this.editing);
      this.estado('concealed', this.concealed || (bottom && this.keyboard));
      this.setAttribute('data-layout', this.layout);
      this.#measure();
      this.#announceLayout();
    }

    /** Abre el editor de accesos. */
    edit(): void {
      if (this.readOnly) return;
      this.moreOpen = false;
      this.editing = true;
    }

    /** Cierra el editor. */
    closeEditor(): void {
      this.editing = false;
    }

    // ── lo que se ve ─────────────────────────────────────────────

    #items(): ShortcutItem[] {
      return readItems(this.items);
    }

    /** Las claves fijadas que existen, en su orden, y las que no (permiso o módulo apagado). */
    #parts(): { kept: string[]; extra: string[] } {
      return splitKeys(this.#items().map((i) => i.key), readKeys(this.pinned), readKeys(this.locked), this.max);
    }

    /** Los accesos de la barra, los que se van a «Más» y los que nunca se fijaron. */
    #view(): { shown: ShortcutItem[]; rest: ShortcutItem[]; unpinned: ShortcutItem[]; more: boolean } {
      const all = this.#items();
      const byKey = new Map(all.map((i) => [i.key, i]));
      const kept = this.#parts().kept.map((k) => byKey.get(k)!);
      const unpinned = all.filter((i) => !kept.includes(i));
      const capacity = this.layout === 'bottom' ? this.bottomSlots : this.capacity;
      const { shown, more } = fit(kept.length, unpinned.length, capacity);
      return { shown: kept.slice(0, shown), rest: kept.slice(shown), unpinned, more };
    }

    #icon(icon: string): string {
      return icon.includes(':') ? icon : `mdi:${icon}`;
    }

    #badge(item: ShortcutItem): { has: boolean; text: string } {
      const raw = item.badge;
      if (raw === false || raw === 0 || raw === '') return { has: false, text: '' };
      if (typeof raw === 'number') return { has: true, text: raw > 99 ? '99+' : String(raw) };
      return { has: true, text: raw === true ? '' : String(raw) };
    }

    #entry(item: ShortcutItem, sheet = false): Resultado {
      const { has, text } = this.#badge(item);
      const name = has ? `${item.title}, ${this.t('barNotice')}` : item.title;
      const current = this.current === item.key ? 'page' : null;
      const inner = html`<iswc-icon icon=${this.#icon(item.icon)} aria-hidden="true"></iswc-icon><span class="label" part="label">${item.title}</span><span class=${text ? 'badge' : 'badge dot'} part="badge" ?hidden=${!has} aria-hidden="true">${text}</span>`;
      const click = (e: MouseEvent): void => this.#onClick(item, e);
      const cls = sheet ? 'item tile' : 'item';
      return item.href
        ? html`<a class=${cls} part=${sheet ? 'tile' : 'item'} data-key=${item.key} href=${item.href} aria-label=${name} title=${item.title} aria-current=${current} @click=${click}>${inner}</a>`
        : html`<button type="button" class=${cls} part=${sheet ? 'tile' : 'item'} data-key=${item.key} aria-label=${name} title=${item.title} aria-current=${current} @click=${click}>${inner}</button>`;
    }

    #menuBody(): Resultado | null {
      const { rest, unpinned } = this.#view();
      const editLabel = this.t('barEditShort');
      const edit = this.readOnly ? null : html`<button type="button" class="item edit" role="menuitem" aria-label=${this.t('barEdit')} data-value="edit"><iswc-icon icon="mdi:pencil-outline" aria-hidden="true"></iswc-icon>${editLabel}</button>`;
      // Editar no es un acceso: va aparte, debajo de una raya y con el color de la marca.
      const rule = edit ? html`<hr>` : null;
      if (this.menuKind === 'more') {
        const list = [...rest, ...unpinned].map((i) => html`<button type="button" class="item" role="menuitem" data-value=${`open:${i.key}`}><iswc-icon icon=${this.#icon(i.icon)} aria-hidden="true"></iswc-icon>${i.title}</button>`);
        return html`${list}${list.length ? rule : null}${edit}`;
      }
      const removable = this.menuKind === 'item' && !this.readOnly && !readKeys(this.locked).includes(this.menuKey);
      const remove = removable ? html`<button type="button" class="item" role="menuitem" data-value="remove"><iswc-icon icon="mdi:pin-off-outline" aria-hidden="true"></iswc-icon>${this.t('barRemove')}</button>` : null;
      return html`${remove}${remove ? rule : null}${edit}`;
    }

    override render(): Resultado {
      const view = this.#view();
      const bottom = this.layout === 'bottom';
      const label = this.label || this.t('barLabel');
      const moreNotice = [...view.rest, ...view.unpinned].some((i) => this.#badge(i).has);
      const moreLabel = moreNotice ? `${this.t('barMoreLabel')}, ${this.t('barMoreNotice')}` : this.t('barMoreLabel');
      const rest = [...view.rest, ...view.unpinned];
      return html`<nav part="base" aria-label=${label} @contextmenu=${this.#onContext} @pointerdown=${this.#onPointerDown} @pointermove=${this.#onPointerMove} @pointerup=${this.#cancelHold} @pointercancel=${this.#cancelHold} @click=${this.#onBaseClick} @keydown=${this.#onKey}>
        <div class="items" part="items">
          ${repetir(view.shown, (i) => i.key, (i) => this.#entry(i))}
          <button type="button" class="item more" part="more" data-more aria-label=${moreLabel} aria-haspopup=${bottom ? 'dialog' : 'menu'} ?hidden=${!view.more} @click=${this.#onMore}><iswc-icon icon="mdi:dots-horizontal" aria-hidden="true"></iswc-icon><span class="label" part="label">${this.t('barMore')}</span><span class="badge dot" part="badge" ?hidden=${!moreNotice} aria-hidden="true"></span></button>
        </div>
        <div class="footer" part="footer"><slot name="footer"></slot></div>
      </nav>
      <iswc-context-menu class="menu" part="menu" @iswc-select=${this.#onSelect}>${this.#menuBody()}</iswc-context-menu>
      <iswc-drawer class="sheet" part="sheet" placement="bottom" label=${this.t('barMoreLabel')} ?open=${this.moreOpen && bottom} @iswc-hide=${() => { this.moreOpen = false; }}>
        <div class="grid" part="grid">${repetir(rest, (i) => i.key, (i) => this.#entry(i, true))}</div>
        <button type="button" class="edit-button" part="edit" ?hidden=${this.readOnly} aria-label=${this.t('barEdit')} @click=${this.edit}>${this.t('barEditShort')}</button>
      </iswc-drawer>
      <iswc-drawer class="editor" part="editor" placement="end" size=${bottom ? '100vw' : '26em'} label=${this.t('barEdit')} ?open=${this.editing} @iswc-hide=${() => { this.editing = false; }}>
        ${this.editing ? html`<iswc-shortcut-editor .items=${this.items} .pinned=${this.pinned} .locked=${this.locked} .max=${this.max} ?can-company=${this.canCompany} ?show-reset=${this.showReset} @iswc-pin-change=${this.#onEditorChange} @iswc-editor-close=${this.closeEditor}></iswc-shortcut-editor>` : null}
      </iswc-drawer>
      <span class="notice" role="status">${this.notice}</span>`;
    }

    // ── medir y avisar ───────────────────────────────────────────

    /** Cuántos accesos caben a lo alto de la barra lateral. */
    #measure(): void {
      if (this.layout === 'bottom') return;
      const box = this.shadowRoot?.querySelector<HTMLElement>('.items');
      if (!box) return;
      const height = box.clientHeight;
      if (height <= 0) return;
      const pitch = parseFloat(getComputedStyle(this).fontSize) * SIDE_PITCH;
      const capacity = Math.max(1, Math.floor((height + pitch * 0.12) / pitch));
      if (capacity !== this.capacity) this.capacity = capacity;
    }

    #announceLayout(): void {
      const view = this.#view();
      const shown = view.shown.map((i) => i.key);
      const hidden = [...view.rest, ...view.unpinned].map((i) => i.key);
      const signature = `${this.layout}|${shown}|${hidden}`;
      if (signature === this.#layout) return;
      this.#layout = signature;
      this.emit('iswc-shortcut-layout', { mode: this.layout, shown, hidden });
    }

    // ── gestos ───────────────────────────────────────────────────

    #onClick(item: ShortcutItem, e: MouseEvent): void {
      if (this.#suppressClick) {
        e.preventDefault();
        return;
      }
      this.moreOpen = false;
      this.emit('iswc-shortcut-open', { key: item.key, href: item.href });
    }

    #onBaseClick(e: MouseEvent): void {
      if (!this.#suppressClick) return;
      e.preventDefault();
      e.stopPropagation();
      this.#suppressClick = false;
    }

    #keyOf(target: EventTarget | null): string {
      return (target as Element | null)?.closest?.<HTMLElement>('[data-key]')?.dataset['key'] ?? '';
    }

    /** Abre el menú de un acceso o el de la zona libre. Sin nada que ofrecer, no abre. */
    #openMenu(key: string, x: number, y: number): boolean {
      if (this.readOnly) return false;
      this.menuKind = key ? 'item' : 'free';
      this.menuKey = key;
      this.actualizarAhora();
      this.shadowRoot?.querySelector<MenuEl>('.menu')?.openAt(x, y);
      return true;
    }

    #onContext(e: MouseEvent): void {
      const now = performance.now();
      if (now - this.#keyAt < MENU_DEDUPE_MS || now - this.#holdAt < MENU_DEDUPE_MS) {
        e.preventDefault();
        return;
      }
      if (this.#openMenu(this.#keyOf(e.target), e.clientX, e.clientY)) e.preventDefault();
    }

    #onPointerDown(e: PointerEvent): void {
      if (e.pointerType === 'mouse' || !e.isPrimary || this.readOnly) return;
      const key = this.#keyOf(e.target);
      this.#holdFrom = [e.clientX, e.clientY];
      clearTimeout(this.#holdTimer);
      this.#holdTimer = setTimeout(() => {
        this.#holdAt = performance.now();
        this.#suppressClick = true;
        setTimeout(() => { this.#suppressClick = false; }, 800);
        this.#openMenu(key, this.#holdFrom[0], this.#holdFrom[1]);
      }, HOLD_MS);
    }

    #onPointerMove(e: PointerEvent): void {
      if (!this.#holdTimer) return;
      if (Math.hypot(e.clientX - this.#holdFrom[0], e.clientY - this.#holdFrom[1]) > HOLD_SLOP) this.#cancelHold();
    }

    #cancelHold(): void {
      clearTimeout(this.#holdTimer);
      this.#holdTimer = 0;
    }

    #onKey(e: KeyboardEvent): void {
      const target = e.target as HTMLElement;
      if (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) {
        const item = target.closest<HTMLElement>('.item');
        if (!item) return;
        e.preventDefault();
        this.#keyAt = performance.now();
        if (item.hasAttribute('data-more')) {
          this.#onMore();
          return;
        }
        const box = item.getBoundingClientRect();
        this.#openMenu(item.dataset['key'] ?? '', box.left + box.width / 2, box.top + box.height / 2);
        return;
      }
      const order = [...(this.shadowRoot?.querySelectorAll<HTMLElement>('.items .item:not([hidden])') ?? [])];
      const at = order.indexOf(target);
      if (at < 0) return;
      const to = ({ ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at - 1, ArrowLeft: at - 1, Home: 0, End: order.length - 1 } as Record<string, number>)[e.key];
      if (to === undefined) return;
      e.preventDefault();
      order[Math.min(order.length - 1, Math.max(0, to))]?.focus();
    }

    #onMore(): void {
      if (this.layout === 'bottom') {
        this.moreOpen = true;
        return;
      }
      this.menuKind = 'more';
      this.menuKey = '';
      this.actualizarAhora();
      const button = this.shadowRoot?.querySelector<HTMLElement>('.more');
      if (button) this.shadowRoot?.querySelector<MenuEl>('.menu')?.openAtElement(button);
    }

    #onSelect(e: CustomEvent<{ value: string }>): void {
      e.stopPropagation();
      const value = e.detail.value;
      if (value === 'edit') this.edit();
      else if (value === 'remove') this.#remove(this.menuKey);
      else if (value.startsWith('open:')) this.emit('iswc-shortcut-open', { key: value.slice(5), href: this.#items().find((i) => i.key === value.slice(5))?.href ?? '' });
    }

    /** Quita un acceso de la barra: lo dice, avisa con la lista nueva y no cierra la pantalla abierta. */
    #remove(key: string): void {
      const before = readKeys(this.pinned);
      const next = unpinKey(before, key, readKeys(this.locked));
      if (next === before) return;
      const title = this.#items().find((i) => i.key === key)?.title ?? key;
      this.pinned = [...next];
      this.notice = this.t('barRemoved', title);
      this.emit('iswc-pin-change', { pinned: [...next], key, action: 'remove', scope: 'me' });
    }

    /** El editor cambió la lista: la barra la toma y deja que el aviso del editor siga su camino. */
    #onEditorChange(e: CustomEvent<{ pinned: string[] }>): void {
      this.pinned = [...e.detail.pinned];
    }
  }

  define(IswcShortcutBar, 'IswcShortcutBar');
})();
