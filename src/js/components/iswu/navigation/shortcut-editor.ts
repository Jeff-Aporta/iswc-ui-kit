// @contexto INDICE.md · src/js/components/iswu/navigation/shortcut-editor.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type ShortcutAction, type ShortcutEditorEventos, type ShortcutItem, type ShortcutScope } from './schemas.ts';
import { moveKey, pinKey, readItems, readKeys, splitKeys, unpinKey } from './utils/shortcuts.js';
import css from 'iswc:css';

registrarTerminos('es', {
  edLabel: 'Editar accesos directos',
  edBar: 'En la barra',
  edCount: (n: number, max: number) => `${n} de ${max}`,
  edFree: 'Sin fijar',
  edFreeEmpty: 'Todo está en la barra.',
  edLocked: 'siempre visible',
  edPin: (title: string) => `Fijar ${title}`,
  edUnpin: (title: string) => `Quitar ${title}`,
  edFull: (max: number) => `Hay ${max} en la barra: quita uno para agregar otro.`,
  edMove: (title: string, place: number, total: number) => `${title}, puesto ${place} de ${total}. Alt y flechas para moverlo.`,
  edMoved: (title: string, place: number, total: number) => `${title}, puesto ${place} de ${total}`,
  edAdded: (title: string, place: number, total: number) => `${title} fijado en el puesto ${place} de ${total}`,
  edRemoved: (title: string) => `${title} quitado de la barra`,
  edUndo: 'Deshacer',
  edUndone: 'Cambio deshecho',
  edReset: 'Volver a los de la empresa',
  edDone: 'Listo',
  edScope: 'Para quién',
  edScopeMe: 'Para mí',
  edScopeCompany: 'Para toda la empresa',
  edSaved: 'Los cambios se guardan solos.',
});
registrarTerminos('en', {
  edLabel: 'Edit shortcuts',
  edBar: 'In the bar',
  edCount: (n: number, max: number) => `${n} of ${max}`,
  edFree: 'Not pinned',
  edFreeEmpty: 'Everything is in the bar.',
  edLocked: 'always visible',
  edPin: (title: string) => `Pin ${title}`,
  edUnpin: (title: string) => `Remove ${title}`,
  edFull: (max: number) => `The bar has ${max}: remove one to add another.`,
  edMove: (title: string, place: number, total: number) => `${title}, place ${place} of ${total}. Alt and arrow keys to move it.`,
  edMoved: (title: string, place: number, total: number) => `${title}, place ${place} of ${total}`,
  edAdded: (title: string, place: number, total: number) => `${title} pinned in place ${place} of ${total}`,
  edRemoved: (title: string) => `${title} removed from the bar`,
  edUndo: 'Undo',
  edUndone: 'Change undone',
  edReset: 'Back to the company ones',
  edDone: 'Done',
  edScope: 'For whom',
  edScopeMe: 'For me',
  edScopeCompany: 'For the whole company',
  edSaved: 'Changes are saved automatically.',
});

/** Cuánto hay que mover el puntero para que sea un arrastre y no un toque. */
const DRAG_START = 5;
/** Cuánto hay que sostener el dedo para levantar un acceso (así el dedo sigue sirviendo para desplazarse). */
const HOLD_MS = 300;
/** Cuánto se puede mover el dedo mientras se sostiene sin que cuente como desplazamiento. */
const HOLD_SLOP = 10;

/**
 * `<iswc-shortcut-editor>` — dos zonas, «En la barra» y «Sin fijar», para elegir y ordenar los accesos.
 * Se arrastra con ratón o dedo, se toca el botón de la esquina, o se mueve con el teclado (Alt y flechas).
 * Cada cambio se guarda solo, con su «Deshacer».
 *
 *   editor.items = [{ key: 'chat', title: 'Conversaciones', icon: 'forum-outline' }, …];
 *   editor.pinned = ['chat', 'tickets'];
 *   editor.locked = ['chat'];
 *
 * No guarda nada: cambia lo que se ve y avisa con `iswc-pin-change`.
 */
(() => {
  class IswcShortcutEditor extends IswcReactive {
    static override tag = 'iswc-shortcut-editor';
    declare static events: ShortcutEditorEventos;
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
    /** Ofrece elegir entre «Para mí» y «Para toda la empresa». */
    @prop({ type: 'bool', attr: 'can-company' }) accessor canCompany = false;
    /** Para quién se edita: `me` o `company`. */
    @prop({ enum: ['me', 'company'] }) accessor scope: ShortcutScope = 'me';
    /** Ofrece «Volver a los de la empresa». */
    @prop({ type: 'bool', attr: 'show-reset' }) accessor showReset = false;

    @state() accessor notice = '';
    @state() accessor targetKey = '';
    @state() accessor targetZone = '';
    @state() accessor undoable = false;

    #before: string[] | null = null;
    #stopDrag: (() => void) | null = null;
    #dragged = false;
    /** El dedo ya sostuvo lo suficiente: desde aquí mueve el acceso y no desplaza la página. */
    #armed = false;

    override onDisconnected(): void {
      this.#stopDrag?.();
    }

    override actualizado(): void {
      this.estado('full', this.#full());
      this.estado('dragging', !!this.#stopDrag);
    }

    #items(): ShortcutItem[] {
      return readItems(this.items);
    }

    #parts(): { kept: string[]; extra: string[] } {
      return splitKeys(this.#items().map((i) => i.key), readKeys(this.pinned), readKeys(this.locked), this.max);
    }

    /** Cuántos accesos visibles caben: lo fijado que ya no existe para esta persona también gasta puestos. */
    #limit(): number {
      return this.max - this.#parts().extra.length;
    }

    #full(): boolean {
      return this.#parts().kept.length >= this.#limit();
    }

    #title(key: string): string {
      return this.#items().find((i) => i.key === key)?.title ?? key;
    }

    /** Guarda el cambio: lo toma, lo dice y avisa con la lista entera (lo que no se ve se conserva al final). */
    #commit(from: readonly string[], next: readonly string[], key: string, action: ShortcutAction, notice: string): void {
      if (next === from) return;
      const { extra } = this.#parts();
      this.#before = readKeys(this.pinned);
      this.undoable = true;
      const list = [...next, ...extra];
      this.pinned = list;
      this.notice = notice;
      this.emit('iswc-pin-change', { pinned: list, key, action, scope: this.scope });
    }

    /** Fija o quita un acceso. Con la barra llena, fijar no hace nada. */
    toggle(key: string, at?: number): void {
      const locked = readKeys(this.locked);
      const { kept } = this.#parts();
      if (locked.includes(key)) return;
      if (kept.includes(key)) {
        const next = unpinKey(kept, key, locked);
        this.#commit(kept, next, key, 'remove', this.t('edRemoved', this.#title(key)));
        return;
      }
      const next = pinKey(kept, key, locked, this.#limit(), at);
      const place = next.indexOf(key) + 1;
      this.#commit(kept, next, key, 'add', this.t('edAdded', this.#title(key), place, next.length));
    }

    /** Devuelve la lista a como estaba antes del último cambio. */
    undo(): void {
      const before = this.#before;
      if (!before) return;
      this.#before = null;
      this.undoable = false;
      this.pinned = before;
      this.notice = this.t('edUndone');
      this.emit('iswc-pin-change', { pinned: before, key: '', action: 'undo', scope: this.scope });
    }

    #move(key: string, to: number): void {
      const { kept } = this.#parts();
      const next = moveKey(kept, key, to, readKeys(this.locked));
      this.#commit(kept, next, key, 'move', this.t('edMoved', this.#title(key), next.indexOf(key) + 1, next.length));
    }

    #focus(key: string): void {
      this.actualizarAhora();
      this.shadowRoot?.querySelector<HTMLElement>(`.tile[data-key="${CSS.escape(key)}"]`)?.focus();
    }

    // ── lo que se ve ─────────────────────────────────────────────

    #icon(icon: string): string {
      return icon.includes(':') ? icon : `mdi:${icon}`;
    }

    #tile(item: ShortcutItem, pinned: boolean, place: number, total: number): Resultado {
      const locked = readKeys(this.locked).includes(item.key);
      const full = !pinned && this.#full();
      const label = locked ? `${item.title}, ${this.t('edLocked')}` : pinned ? `${this.t('edUnpin', item.title)}. ${this.t('edMove', item.title, place, total)}` : this.t('edPin', item.title);
      const corner = locked ? 'lock-outline' : pinned ? 'minus' : 'plus';
      return html`<li class="cell" part="cell" data-cell=${item.key} ?data-locked=${locked} ?data-target=${this.targetKey === item.key} ?data-full=${full}>
        <button type="button" class="tile" part="tile" data-key=${item.key} aria-label=${label} aria-disabled=${locked || full ? 'true' : null} title=${full ? this.t('edFull', this.max) : item.title}
          @click=${() => this.#onTile(item.key)} @keydown=${(e: KeyboardEvent) => this.#onKey(item.key, e)} @pointerdown=${(e: PointerEvent) => this.#onGrab(item.key, e)} @touchmove=${this.#onTouchMove} @contextmenu=${(e: Event) => e.preventDefault()}>
          <iswc-icon icon=${this.#icon(item.icon)} aria-hidden="true"></iswc-icon>
          <span class="name" part="name">${item.title}</span>
          <span class="corner" part="corner" aria-hidden="true"><iswc-icon icon=${`mdi:${corner}`}></iswc-icon></span>
        </button>
      </li>`;
    }

    override render(): Resultado {
      const all = this.#items();
      const { kept } = this.#parts();
      const byKey = new Map(all.map((i) => [i.key, i]));
      const bar = kept.map((k) => byKey.get(k)!);
      const free = all.filter((i) => !kept.includes(i.key));
      const limit = this.#limit();
      const full = kept.length >= limit;
      return html`<section part="base" aria-label=${this.t('edLabel')}>
        <div class="scope" part="scope" role="radiogroup" aria-label=${this.t('edScope')} ?hidden=${!this.canCompany}>
          <label><input type="radio" name="scope" value="me" .checked=${this.scope === 'me'} @change=${() => this.#setScope('me')}>${this.t('edScopeMe')}</label>
          <label><input type="radio" name="scope" value="company" .checked=${this.scope === 'company'} @change=${() => this.#setScope('company')}>${this.t('edScopeCompany')}</label>
        </div>
        <div class="zone" part="zone-bar" data-zone="bar" ?data-target=${this.targetZone === 'bar'} role="group" aria-labelledby="bar-title">
          <div class="head"><b id="bar-title">${this.t('edBar')}</b><small part="count">${this.t('edCount', kept.length, limit)}</small></div>
          <ul class="grid" part="grid-bar">${repetir(bar, (i) => i.key, (i, n) => this.#tile(i, true, n + 1, bar.length))}</ul>
        </div>
        <div class="zone free" part="zone-free" data-zone="free" ?data-target=${this.targetZone === 'free'} role="group" aria-labelledby="free-title">
          <div class="head"><b id="free-title">${this.t('edFree')}</b></div>
          <p class="hint" part="hint" ?hidden=${!full || !free.length}>${this.t('edFull', this.max)}</p>
          <p class="hint" part="empty" ?hidden=${free.length > 0}>${this.t('edFreeEmpty')}</p>
          <ul class="grid" part="grid-free" ?hidden=${!free.length}>${repetir(free, (i) => i.key, (i, n) => this.#tile(i, false, n + 1, free.length))}</ul>
        </div>
        <div class="foot" part="foot">
          <p class="hint">${this.t('edSaved')}</p>
          <div class="undo" part="undo" ?hidden=${!this.undoable}><button type="button" @click=${this.undo}>${this.t('edUndo')}</button></div>
          <button type="button" class="reset" part="reset" ?hidden=${!this.showReset} @click=${() => this.emit('iswc-pin-reset', { scope: this.scope })}>${this.t('edReset')}</button>
          <button type="button" class="done" part="done" @click=${() => this.emit('iswc-editor-close', {})}>${this.t('edDone')}</button>
        </div>
        <span class="notice" role="status" aria-live="polite">${this.notice}</span>
      </section>`;
    }

    #setScope(scope: ShortcutScope): void {
      if (scope === this.scope) return;
      this.scope = scope;
      this.emit('iswc-scope-change', { scope });
    }

    // ── gestos ───────────────────────────────────────────────────

    #onTile(key: string): void {
      if (this.#dragged) return;
      const wasPinned = this.#parts().kept.includes(key);
      this.toggle(key);
      if (wasPinned !== this.#parts().kept.includes(key)) this.#focus(key);
    }

    /** Teclado: flechas pasean por los accesos; Alt y flechas mueven el acceso dentro de la barra. */
    #onKey(key: string, e: KeyboardEvent): void {
      const move = ({ ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 } as Record<string, number>)[e.key];
      const edge = ({ Home: 0, End: 1 } as Record<string, number>)[e.key];
      if (move === undefined && edge === undefined) return;
      e.preventDefault();
      const { kept } = this.#parts();
      if (e.altKey) {
        if (!kept.includes(key)) return;
        const from = kept.indexOf(key);
        this.#move(key, move === undefined ? (edge ? kept.length - 1 : 0) : from + move);
        this.#focus(key);
        return;
      }
      const order = [...(this.shadowRoot?.querySelectorAll<HTMLElement>('.tile') ?? [])];
      const at = order.indexOf(e.currentTarget as HTMLElement);
      const to = move === undefined ? (edge ? order.length - 1 : 0) : at + move;
      order[Math.min(order.length - 1, Math.max(0, to))]?.focus();
    }

    /** Va puesto siempre: si se añade con el dedo ya apoyado, el navegador puede ignorarlo y desplazar la página. */
    #onTouchMove = (e: TouchEvent): void => {
      if (this.#armed && e.cancelable) e.preventDefault();
    };

    /** Qué hay bajo el puntero: un acceso o una zona. */
    #at(x: number, y: number, self: string): { key: string; zone: string } {
      let key = '';
      let zone = '';
      for (const el of this.shadowRoot?.elementsFromPoint(x, y) ?? []) {
        const cell = (el as HTMLElement).dataset?.['cell'];
        if (!key && cell && cell !== self) key = cell;
        const z = (el as HTMLElement).dataset?.['zone'];
        if (!zone && z) zone = z;
      }
      return { key, zone };
    }

    /**
     * Arrastre con ratón o dedo. El ratón arrastra al moverse unos píxeles; el dedo, tras sostener un instante
     * (así sigue sirviendo para desplazar la lista). Soltar sobre un acceso de la barra lo pone en su puesto;
     * sobre la zona libre, lo quita; sobre la zona de la barra, lo manda al final.
     */
    #onGrab(key: string, e: PointerEvent): void {
      if (e.button !== 0 || this.#stopDrag || readKeys(this.locked).includes(key)) return;
      const cell = (e.currentTarget as HTMLElement).closest<HTMLElement>('.cell');
      if (!cell) return;
      const touch = e.pointerType !== 'mouse';
      const [x, y, pointer] = [e.clientX, e.clientY, e.pointerId];
      this.#armed = !touch;
      let moving = false;
      let hold: ReturnType<typeof setTimeout> | 0 = 0;
      const onMove = (ev: PointerEvent): void => {
        if (ev.pointerId !== pointer) return;
        const far = Math.hypot(ev.clientX - x, ev.clientY - y);
        if (!this.#armed) {
          if (far > HOLD_SLOP) stop();
          return;
        }
        moving ||= far >= DRAG_START;
        if (!moving) return;
        this.#dragged = true;
        cell.toggleAttribute('data-dragging', true);
        cell.style.translate = `${ev.clientX - x}px ${ev.clientY - y}px`;
        const over = this.#at(ev.clientX, ev.clientY, key);
        this.targetKey = over.key;
        this.targetZone = over.key ? '' : over.zone;
      };
      const stop = (): void => {
        clearTimeout(hold);
        globalThis.removeEventListener('pointermove', onMove);
        globalThis.removeEventListener('pointerup', onUp);
        globalThis.removeEventListener('pointercancel', stop);
        globalThis.removeEventListener('keydown', onEscape, true);
        this.#armed = false;
        cell.removeAttribute('data-dragging');
        cell.style.translate = '';
        this.targetKey = '';
        this.targetZone = '';
        this.#stopDrag = null;
        // El click que cierra el arrastre llega en el mismo turno: solo ese se ignora, no el toque siguiente.
        setTimeout(() => { this.#dragged = false; }, 0);
      };
      const onUp = (ev: PointerEvent): void => {
        if (ev.pointerId !== pointer) return;
        const over = moving ? this.#at(ev.clientX, ev.clientY, key) : { key: '', zone: '' };
        stop();
        if (moving) this.#drop(key, over);
      };
      const onEscape = (ev: KeyboardEvent): void => {
        if (ev.key !== 'Escape') return;
        ev.preventDefault();
        ev.stopPropagation();
        stop();
      };
      if (touch) hold = setTimeout(() => { this.#armed = true; }, HOLD_MS);
      this.#stopDrag = stop;
      globalThis.addEventListener('pointermove', onMove);
      globalThis.addEventListener('pointerup', onUp);
      globalThis.addEventListener('pointercancel', stop);
      globalThis.addEventListener('keydown', onEscape, true);
    }

    #drop(key: string, over: { key: string; zone: string }): void {
      const locked = readKeys(this.locked);
      const { kept } = this.#parts();
      const inBar = kept.includes(key);
      const overBar = over.key ? kept.includes(over.key) : over.zone === 'bar';
      if (!overBar) {
        if ((over.key || over.zone === 'free') && inBar) this.toggle(key);
        return;
      }
      const to = over.key ? kept.indexOf(over.key) : kept.length;
      if (inBar) {
        this.#move(key, over.key ? to : kept.length - 1);
      } else if (!this.#full()) {
        const next = pinKey(kept, key, locked, this.#limit(), to);
        this.#commit(kept, next, key, 'add', this.t('edAdded', this.#title(key), next.indexOf(key) + 1, next.length));
      }
      this.#focus(key);
    }

  }

  define(IswcShortcutEditor, 'IswcShortcutEditor');
})();
