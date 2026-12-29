// @contexto INDICE.md · src/js/components/iswu/layout/sticky-board.md
import './sticky-note.js';
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { STICKY_COLORS, type StickyBoardEventos, type StickyColor, type StickyNoteChanges, type StickyNoteData } from './schemas.ts';
import { moveNote, pinnedFirst, readNotes } from './utils/sticky-notes.js';
import css from 'iswc:css';

registrarTerminos('es', {
  boardLabel: 'Notas',
  boardAdd: 'Agregar nota',
  boardEmpty: 'Todavía no hay notas.',
  boardFull: (max: number) => `Máximo ${max} notas.`,
  boardMove: (place: number, total: number) => `Mover la nota ${place} de ${total}: arrastra o usa las flechas`,
  boardMoved: (place: number, total: number) => `Nota en el puesto ${place} de ${total}`,
  boardRemoved: 'Nota borrada',
  boardUndo: 'Deshacer',
});
registrarTerminos('en', {
  boardLabel: 'Notes',
  boardAdd: 'Add note',
  boardEmpty: 'No notes yet.',
  boardFull: (max: number) => `${max} notes at most.`,
  boardMove: (place: number, total: number) => `Move note ${place} of ${total}: drag or use the arrow keys`,
  boardMoved: (place: number, total: number) => `Note in place ${place} of ${total}`,
  boardRemoved: 'Note deleted',
  boardUndo: 'Undo',
});

/** Lo que se acaba de borrar: la nota, su puesto y si era nueva y no llegó a guardarse. */
type Removed = { note: StickyNoteData; index: number; isNew: boolean };
type NoteEl = HTMLElement & { edit(): void };

/** Cuánto hay que mover el puntero para que sea un arrastre y no un toque. */
const DRAG_START = 5;

/**
 * `<iswc-sticky-board>` — un tablero de notas adhesivas: agregar, ordenar, borrar y deshacer.
 *
 *   board.notes = [{ id: '7', text: 'Prefiere la tarde', color: 'azul', author: 'Julián', when: '2026-12-27T15:00:00Z' }];
 *
 * No guarda nada ni sabe de quién son las notas: cambia lo que se ve, avisa, y quien lo usa responde con `patchNote()`.
 */
(() => {
  class IswcStickyBoard extends IswcReactive {
    static override tag = 'iswc-sticky-board';
    declare static events: StickyBoardEventos;
    static override css = css;

    /** Las notas, en su orden. Las fijadas se pintan primero. */
    @prop({ type: 'json', reflect: false }) accessor notes: unknown[] = [];
    /** El título. Por defecto, «Notas». */
    @prop() accessor label = '';
    @prop({ type: 'bool', attr: 'readonly' }) accessor readOnly = false;
    @prop({ type: 'num' }) accessor max = 50;
    /** El color con el que nace una nota. */
    @prop({ enum: STICKY_COLORS, attr: 'new-color' }) accessor newColor: StickyColor = 'amarillo';
    /** Cuántos milisegundos se puede deshacer un borrado. */
    @prop({ type: 'num', attr: 'undo-time' }) accessor undoTime = 10_000;

    @state() accessor items: StickyNoteData[] = [];
    @state() accessor removed: Removed | null = null;
    @state() accessor editingId = '';
    @state() accessor targetId = '';
    @state() accessor notice = '';

    /** Las notas nuevas que aún no tienen id de verdad. */
    #fresh = new Set<string>();
    #count = 0;
    #timer = 0;
    #stopDrag: (() => void) | null = null;

    override onDisconnected(): void {
      this.#stopDrag?.();
      clearTimeout(this.#timer);
      this.removed = null;
    }

    /** Llegan datos: mandan ellos, salvo lo que se está borrando y lo nuevo que aún no se guardó. */
    @watch('notes')
    onNotes(): void {
      const read = readNotes(this.notes).filter((n) => n.id !== this.removed?.note.id);
      const ids = new Set(read.map((n) => n.id));
      const fresh = this.items.filter((n) => this.#fresh.has(n.id) && !ids.has(n.id));
      for (const id of ids) this.#fresh.delete(id);
      this.items = pinnedFirst([...fresh, ...read]);
    }

    override actualizado(): void {
      this.estado('empty', !this.items.length);
      this.estado('readonly', this.readOnly);
      this.estado('dragging', !!this.targetId);
    }

    /** Cambia una nota desde fuera: `saving`, `error` o, al guardar una nueva, su `id` de verdad. */
    patchNote(id: string, patch: Partial<StickyNoteData>): void {
      const next = patch.id === undefined ? id : String(patch.id);
      if (next !== id) {
        this.#fresh.delete(id);
        // Si los datos ya trajeron la nota guardada, la provisional sobra.
        if (this.items.some((n) => n.id === next)) {
          this.items = this.items.filter((n) => n.id !== id);
          return;
        }
        if (this.editingId === id) this.editingId = next;
      }
      this.items = pinnedFirst(this.items.map((n) => (n.id === id ? { ...n, ...patch, id: next } : n)));
    }

    /** Pone una nota nueva y la deja lista para escribir. */
    add(): void {
      if (this.readOnly || this.items.length >= this.max) return;
      const id = `new-${++this.#count}`;
      this.#fresh.add(id);
      const note: StickyNoteData = { id, text: '', color: this.newColor, pinned: false, author: '', when: '', readonly: false, saving: false, error: '' };
      this.items = pinnedFirst([note, ...this.items]);
      this.actualizarAhora();
      this.#noteEl(id)?.edit();
    }

    /** Devuelve la última nota borrada a su puesto. */
    undo(): void {
      const removed = this.removed;
      if (!removed) return;
      clearTimeout(this.#timer);
      this.removed = null;
      if (removed.isNew) this.#fresh.add(removed.note.id);
      const next = [...this.items];
      next.splice(removed.index, 0, removed.note);
      this.items = pinnedFirst(next);
      this.actualizarAhora();
      this.#noteEl(removed.note.id)?.focus();
      if (!removed.isNew) this.emit('iswc-board-restore', { id: removed.note.id });
    }

    #noteEl(id: string): NoteEl | null {
      return this.#cell(id)?.querySelector<NoteEl>('iswc-sticky-note') ?? null;
    }

    #cell(id: string): HTMLElement | null {
      return [...(this.shadowRoot?.querySelectorAll<HTMLElement>('.cell') ?? [])].find((c) => c.dataset['id'] === id) ?? null;
    }

    #onEdit(id: string, e: CustomEvent<{ editing: boolean }>): void {
      e.stopPropagation();
      if (e.detail.editing) {
        this.editingId = id;
        return;
      }
      if (this.editingId === id) this.editingId = '';
      // Una nota nueva que se deja en blanco no llega a existir. Se mira después, cuando ya entró su texto.
      queueMicrotask(() => {
        const note = this.items.find((n) => n.id === id);
        if (note && !note.text && this.#fresh.has(id)) this.#drop(id);
      });
    }

    #drop(id: string): void {
      this.#fresh.delete(id);
      this.items = this.items.filter((n) => n.id !== id);
    }

    #onChange(id: string, e: CustomEvent<StickyNoteChanges>): void {
      e.stopPropagation();
      const before = this.items.find((n) => n.id === id);
      if (!before) return;
      const note = { ...before, ...e.detail };
      this.items = pinnedFirst(this.items.map((n) => (n.id === id ? note : n)));
      if (this.#fresh.has(id)) {
        // La primera vez que tiene texto se agrega; lo que cambie mientras se guarda va como un cambio más.
        if (!note.text) return;
        if (!before.text) {
          this.emit('iswc-board-add', { id, text: note.text, color: note.color, pinned: note.pinned });
          return;
        }
      }
      this.emit('iswc-board-change', { id, changes: e.detail });
    }

    #onRetry(id: string, e: Event): void {
      e.stopPropagation();
      const note = this.items.find((n) => n.id === id);
      if (note) this.emit('iswc-board-retry', { id, note, isNew: this.#fresh.has(id) });
    }

    #onRemove(id: string, e: Event): void {
      e.stopPropagation();
      const index = this.items.findIndex((n) => n.id === id);
      const note = this.items[index];
      if (!note) return;
      const isNew = this.#fresh.has(id);
      this.#drop(id);
      if (!note.text) return;
      this.removed = { note, index, isNew };
      this.#countdown();
      this.actualizarAhora();
      this.shadowRoot?.querySelector<HTMLElement>('.undo button')?.focus();
      if (!isNew) this.emit('iswc-board-remove', { id });
    }

    #countdown(): void {
      clearTimeout(this.#timer);
      this.#timer = setTimeout(() => { this.removed = null; }, this.undoTime);
    }

    /** Lleva la nota a su puesto nuevo, lo dice y avisa con el orden entero. */
    #move(id: string, to: number): void {
      const next = moveNote(this.items, id, to);
      if (next === this.items) return;
      this.items = [...next];
      this.notice = this.t('boardMoved', next.findIndex((n) => n.id === id) + 1, next.length);
      this.emit('iswc-board-order', { id, ids: next.filter((n) => !this.#fresh.has(n.id)).map((n) => n.id) });
    }

    #onKey(id: string, e: KeyboardEvent): void {
      const from = this.items.findIndex((n) => n.id === id);
      const rtl = getComputedStyle(this).direction === 'rtl';
      const back = rtl ? 'ArrowRight' : 'ArrowLeft';
      const ahead = rtl ? 'ArrowLeft' : 'ArrowRight';
      const to = ({ [back]: from - 1, ArrowUp: from - 1, [ahead]: from + 1, ArrowDown: from + 1, Home: 0, End: this.items.length } as Record<string, number>)[e.key];
      if (to === undefined) return;
      e.preventDefault();
      this.#move(id, to);
      this.actualizarAhora();
      this.#cell(id)?.querySelector<HTMLElement>('.handle')?.focus();
    }

    /** Arrastre con ratón o dedo: la nota sigue al puntero y el puesto donde caería se marca. */
    #onGrab(id: string, e: PointerEvent): void {
      if (e.button !== 0 || this.#stopDrag) return;
      const cell = this.#cell(id);
      if (!cell) return;
      const [x, y, pointer] = [e.clientX, e.clientY, e.pointerId];
      let moving = false;
      const place = (ev: PointerEvent): string => {
        const over = [...(this.shadowRoot?.querySelectorAll<HTMLElement>('.cell') ?? [])].find((c) => {
          const r = c.getBoundingClientRect();
          return c !== cell && ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
        });
        return over?.dataset['id'] ?? '';
      };
      const onMove = (ev: PointerEvent): void => {
        if (ev.pointerId !== pointer) return;
        moving ||= Math.hypot(ev.clientX - x, ev.clientY - y) >= DRAG_START;
        if (!moving) return;
        cell.toggleAttribute('data-dragging', true);
        cell.style.translate = `${ev.clientX - x}px ${ev.clientY - y}px`;
        this.targetId = place(ev);
      };
      const stop = (): void => {
        globalThis.removeEventListener('pointermove', onMove);
        globalThis.removeEventListener('pointerup', onUp);
        globalThis.removeEventListener('pointercancel', stop);
        globalThis.removeEventListener('keydown', onEscape, true);
        cell.removeAttribute('data-dragging');
        cell.style.translate = '';
        this.targetId = '';
        this.#stopDrag = null;
      };
      const onUp = (ev: PointerEvent): void => {
        if (ev.pointerId !== pointer) return;
        const to = moving ? this.items.findIndex((n) => n.id === place(ev)) : -1;
        stop();
        if (to >= 0) this.#move(id, to);
      };
      const onEscape = (ev: KeyboardEvent): void => {
        if (ev.key !== 'Escape') return;
        ev.preventDefault();
        ev.stopPropagation();
        stop();
      };
      this.#stopDrag = stop;
      globalThis.addEventListener('pointermove', onMove);
      globalThis.addEventListener('pointerup', onUp);
      globalThis.addEventListener('pointercancel', stop);
      globalThis.addEventListener('keydown', onEscape, true);
    }

    #handle(note: StickyNoteData, i: number): Resultado | null {
      if (this.readOnly || note.readonly || this.items.length < 2) return null;
      const label = this.t('boardMove', i + 1, this.items.length);
      return html`<button type="button" slot="handle" class="handle" part="handle" aria-label=${label} title=${label} @pointerdown=${(e: PointerEvent) => this.#onGrab(note.id, e)} @keydown=${(e: KeyboardEvent) => this.#onKey(note.id, e)}></button>`;
    }

    #note(note: StickyNoteData, i: number): Resultado {
      return html`<li class="cell" part="cell" data-id=${note.id} ?data-editing=${this.editingId === note.id} ?data-target=${this.targetId === note.id}><iswc-sticky-note exportparts="base:note" .text=${note.text} .color=${note.color} .author=${note.author} .when=${note.when} .pinned=${note.pinned} .readOnly=${this.readOnly || note.readonly} .saving=${note.saving} .error=${note.error}
        @iswc-note-edit=${(e: CustomEvent<{ editing: boolean }>) => this.#onEdit(note.id, e)} @iswc-note-change=${(e: CustomEvent<StickyNoteChanges>) => this.#onChange(note.id, e)} @iswc-note-remove=${(e: Event) => this.#onRemove(note.id, e)} @iswc-note-retry=${(e: Event) => this.#onRetry(note.id, e)}>${this.#handle(note, i)}</iswc-sticky-note></li>`;
    }

    override render(): Resultado {
      const label = this.label || this.t('boardLabel');
      const full = this.items.length >= this.max;
      return html`<section part="base" aria-label=${label}>
        <header part="header"><h3 part="label">${label}</h3><button type="button" class="add" part="add" ?hidden=${this.readOnly} ?disabled=${full} @click=${this.add}>${this.t('boardAdd')}</button></header>
        <p class="hint" part="hint" ?hidden=${!full || this.readOnly}>${this.t('boardFull', this.max)}</p>
        <p class="hint" part="empty" ?hidden=${this.items.length > 0}>${this.t('boardEmpty')}</p>
        <ul class="grid" part="grid" ?hidden=${!this.items.length}>${repetir(this.items, (n) => n.id, (n, i) => this.#note(n, i))}</ul>
        <div class="undo" part="undo" ?hidden=${!this.removed} @focusin=${() => clearTimeout(this.#timer)} @focusout=${this.#countdown} @pointerenter=${() => clearTimeout(this.#timer)} @pointerleave=${this.#countdown}><span role="status">${this.removed ? this.t('boardRemoved') : ''}</span><button type="button" @click=${this.undo}>${this.t('boardUndo')}</button></div>
        <span class="notice" role="status">${this.notice}</span>
      </section>`;
    }
  }

  define(IswcStickyBoard, 'IswcStickyBoard');
})();
