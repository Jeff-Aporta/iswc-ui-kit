// @contexto INDICE.md · src/js/components/iswu/layout/sticky-note.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { formato, registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { STICKY_COLORS, type StickyColor, type StickyNoteChanges, type StickyNoteEventos } from './schemas.ts';
import css from 'iswc:css';

registrarTerminos('es', {
  stickyText: 'Texto de la nota',
  stickyEmpty: 'Nota vacía',
  stickyColors: 'Color de la nota',
  stickyColor: (color: string) => ({ amarillo: 'Amarillo', azul: 'Azul', verde: 'Verde', rosa: 'Rosa' })[color] ?? color,
  stickyPin: 'Fijar',
  stickyUnpin: 'Soltar',
  stickyRemove: 'Borrar',
  stickyPinned: 'fijada',
  stickySaving: 'Guardando…',
  stickyRetry: 'Reintentar',
});
registrarTerminos('en', {
  stickyText: 'Note text',
  stickyEmpty: 'Empty note',
  stickyColors: 'Note color',
  stickyColor: (color: string) => ({ amarillo: 'Yellow', azul: 'Blue', verde: 'Green', rosa: 'Pink' })[color] ?? color,
  stickyPin: 'Pin',
  stickyUnpin: 'Unpin',
  stickyRemove: 'Delete',
  stickyPinned: 'pinned',
  stickySaving: 'Saving…',
  stickyRetry: 'Retry',
});

const DAY = 86_400_000;

/**
 * `<iswc-sticky-note>` — una nota adhesiva: papel de color, texto, autor y cuándo. Se edita en el sitio.
 *
 *   <iswc-sticky-note text="Prefiere la tarde" color="azul" author="Julián" when="2026-12-27T15:00:00Z"></iswc-sticky-note>
 *
 * No guarda nada: cambia lo que se ve y avisa. Quien la usa pone `saving` y `error`.
 */
(() => {
  class IswcStickyNote extends IswcReactive {
    static override tag = 'iswc-sticky-note';
    declare static events: StickyNoteEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** El texto, siempre plano: un HTML se ve como texto. */
    @prop() accessor text = '';
    @prop({ enum: STICKY_COLORS }) accessor color: StickyColor = 'amarillo';
    @prop() accessor author = '';
    /** Cuándo se escribió, en ISO 8601. */
    @prop() accessor when = '';
    @prop({ type: 'bool' }) accessor pinned = false;
    @prop({ type: 'bool', attr: 'readonly' }) accessor readOnly = false;
    @prop({ type: 'bool' }) accessor saving = false;
    /** Por qué no se guardó. Con texto, sale «Reintentar». */
    @prop() accessor error = '';
    @prop({ type: 'num' }) accessor maxlength = 500;

    @state() accessor editing = false;
    #draft = '';
    /** Mientras el texto se cambia por el campo, el foco pasa por fuera: no es que la persona salga. */
    #opening = false;

    override onConnected(): void {
      this.addEventListener('focusout', this.#onLeave);
    }

    override onDisconnected(): void {
      this.removeEventListener('focusout', this.#onLeave);
    }

    override actualizado(): void {
      this.estado('editing', this.editing);
      this.estado('pinned', this.pinned);
      this.estado('saving', this.saving);
      this.estado('error', !!this.error);
      this.estado('readonly', this.readOnly);
    }

    /** Abre la edición con el cursor al final del texto. */
    edit(): void {
      if (this.readOnly || this.editing) return;
      this.#draft = this.text;
      this.#opening = true;
      this.editing = true;
      this.actualizarAhora();
      const field = this.#field();
      field?.focus();
      this.#opening = false;
      field?.setSelectionRange(field.value.length, field.value.length);
      this.emit('iswc-note-edit', { editing: true });
    }

    /** Cierra la edición y avisa si el texto cambió. Una nota que ya tenía texto no se queda vacía. */
    commit(): void {
      const changes = this.#close();
      if (changes.text !== undefined) this.emit('iswc-note-change', changes);
    }

    /** Cierra la edición sin guardar. */
    cancel(): void {
      this.#draft = this.text;
      this.#close();
    }

    #field(): HTMLTextAreaElement | null {
      return this.shadowRoot?.querySelector('textarea') ?? null;
    }

    #close(): StickyNoteChanges {
      if (!this.editing) return {};
      const text = this.#draft.trim();
      this.editing = false;
      const changes: StickyNoteChanges = {};
      if (text && text !== this.text) {
        this.text = text;
        changes.text = text;
      }
      this.emit('iswc-note-edit', { editing: false });
      return changes;
    }

    #onLeave = (e: FocusEvent): void => {
      if (this.#opening) return;
      const to = e.relatedTarget as Node | null;
      if (to && (this.contains(to) || this.shadowRoot?.contains(to))) return;
      this.commit();
    };

    #onInput(e: Event): void {
      this.#draft = (e.target as HTMLTextAreaElement).value;
    }

    #onKey(e: KeyboardEvent): void {
      const save = e.key === 'Enter' && (e.ctrlKey || e.metaKey);
      if ((e.key !== 'Escape' && !save) || e.isComposing) return;
      e.preventDefault();
      // Escape cierra la nota, no el cajón donde está.
      e.stopPropagation();
      if (save) this.commit();
      else this.cancel();
      this.actualizarAhora();
      this.shadowRoot?.querySelector<HTMLElement>('.read')?.focus();
    }

    /** El campo conserva el foco al pulsar una herramienta: sin esto, Safari cerraría la edición. */
    #keepFocus(e: Event): void {
      e.preventDefault();
    }

    #paint(color: StickyColor): void {
      if (color === this.color) return;
      this.color = color;
      this.emit('iswc-note-change', { color });
    }

    #pin(): void {
      const changes = this.#close();
      this.pinned = !this.pinned;
      this.emit('iswc-note-change', { ...changes, pinned: this.pinned });
    }

    #remove(): void {
      this.#draft = this.text;
      this.#close();
      this.emit('iswc-note-remove');
    }

    #retry(): void {
      this.emit('iswc-note-retry');
    }

    /** «hace 2 h», «ayer»; pasada una semana, la fecha. */
    #ago(date: Date): string {
      const past = date.getTime() - Date.now();
      const abs = Math.abs(past);
      if (abs >= 7 * DAY) return formato('date', this.locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
      const relative = formato('relative', this.locale, { numeric: 'auto', style: 'short' });
      if (abs >= DAY) return relative.format(Math.round(past / DAY), 'day');
      if (abs >= 3_600_000) return relative.format(Math.round(past / 3_600_000), 'hour');
      return relative.format(Math.round(past / 60_000), 'minute');
    }

    #meta(): Resultado {
      const date = new Date(this.when);
      const valid = !!this.when && !Number.isNaN(date.getTime());
      const full = valid ? formato('date', this.locale, { dateStyle: 'long', timeStyle: 'short' }).format(date) : '';
      const last = this.pinned ? this.t('stickyPinned') : valid ? this.#ago(date) : '';
      return html`<small class="meta" part="meta" title=${full || null}>${[this.author, last].filter(Boolean).join(' · ')}</small>`;
    }

    #tools(): Resultado {
      return html`<div class="tools" part="tools" @mousedown=${this.#keepFocus}>
        <div class="colors" part="colors" role="group" aria-label=${this.t('stickyColors')}>${repetir(STICKY_COLORS, (c) => c, (c) => html`<button type="button" class="swatch" data-color=${c} aria-pressed=${String(c === this.color)} aria-label=${this.t('stickyColor', c)} title=${this.t('stickyColor', c)} @click=${() => this.#paint(c)}></button>`)}</div>
        <button type="button" class="tool" part="pin" @click=${this.#pin}>${this.t(this.pinned ? 'stickyUnpin' : 'stickyPin')}</button>
        <button type="button" class="tool" part="remove" @click=${this.#remove}>${this.t('stickyRemove')}</button>
      </div>`;
    }

    #body(): Resultado {
      if (this.editing) return html`<textarea part="field" rows="3" aria-label=${this.t('stickyText')} maxlength=${this.maxlength} .value=${this.#draft} @input=${this.#onInput} @keydown=${this.#onKey}></textarea>`;
      if (this.readOnly) return html`<p class="text" part="text">${this.text}</p>`;
      return html`<button type="button" class="text read" part="text" @click=${this.edit}>${this.text || this.t('stickyEmpty')}</button>`;
    }

    override render(): Resultado {
      return html`<article class="paper" part="base" data-color=${this.color} aria-busy=${this.saving ? 'true' : null}>
        ${this.#body()}
        ${this.editing ? this.#tools() : html`<div class="foot">${this.#meta()}<slot name="handle"></slot></div>`}
        <div class="status" part="status" role="status">${this.saving ? this.t('stickySaving') : this.error}</div>
        <button type="button" class="tool retry" part="retry" ?hidden=${!this.error || this.saving} @click=${this.#retry}>${this.t('stickyRetry')}</button>
      </article>`;
    }
  }

  define(IswcStickyNote, 'IswcStickyNote');
})();
