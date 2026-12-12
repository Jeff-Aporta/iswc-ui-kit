// @contexto INDICE.md · src/components/forms/README.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { escapeHtml } from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import { setOptionalAttr } from '@jeff-aporta/iswc-base/core/attrs.min.mjs';
import type { TextEditorEventos, TextEditorOpts } from '../schemas/text-editor.schemas.js';

/**
 * Fábrica del EDITOR DE TEXTO (grupo 16 del plan del ecosistema).
 *
 * `iswc-inline-edit` e `iswc-txt-edit` hacen lo mismo en contextos distintos:
 * editar un texto. Ahora hay **una sola implementación** y el contexto es el
 * parámetro de la fábrica:
 *
 *   inline — el valor se muestra y, al hacer clic, se edita dentro (Enter guarda, Esc cancela).
 *   file   — un `textarea` de alto completo que edita siempre el texto (el editor de un fichero).
 *
 * Cada tag conserva su hoja (`.scss`) y su ficha: lo que cambia es el contexto.
 */
/** Los atributos que el editor de texto observa (los de sus dos contextos). */
export const OBSERVED_TEXT_EDITOR: readonly string[] = [
  'value', 'placeholder', 'name', 'mode',
  'disabled', 'readonly', 'required', 'cancel-on-blur',
  'maxlength', 'rows', 'max-rows', 'variant',
  'src', 'content', 'height',
];

export function defineTextEditor({ tag, css, context }: TextEditorOpts): typeof HTMLElement {
  const OBSERVED: readonly string[] = OBSERVED_TEXT_EDITOR;

  type Contexto = 'inline' | 'file';
  type Estado = 'idle' | 'editing' | 'saved' | 'cancelled';

  const ESTADOS: string[] = ['idle', 'editing', 'saved', 'cancelled'];

  class IswcTextEditor extends IswcReactive {
    static override tag = tag;
    declare static events: TextEditorEventos;
    static override css = css;
    static override observed = OBSERVED;

    #mounted = false;
    #estado: Estado = 'idle';
    #snapshot: string | null = null;
    #timer: ReturnType<typeof setTimeout> | null = null;
    #gen = 0;

    constructor() {
      super();
      this.#render();
      this.addEventListener('click', (e: MouseEvent) => this.#onClick(e));
      this.addEventListener('keydown', (e: KeyboardEvent) => this.#onKeyDown(e));
    }

    override connectedCallback(): void {
      this.#mounted = true;
      this.#render();
      if (this.#fichero) {
        this.#sincronizarAlto();
        this.#cargar();
      }
      this.#sync();
      this.#syncStateClass();
    }

    override disconnectedCallback(): void {
      if (this.#timer != null) clearTimeout(this.#timer);
    }

    override attributeChangedCallback(name: string, oldVal: string | null, newVal: string | null): void {
      if (!this.#mounted || oldVal === newVal) return;
      if (name === 'value') { this.#pintarValor(); this.#sync(); return; }
      if (name === 'mode' || name === 'rows' || name === 'max-rows' || name === 'maxlength' || name === 'placeholder') {
        this.#render();
        this.#sync();
      }
      if (name === 'disabled' || name === 'readonly') this.#syncDisabled();
      if (name === 'src' || name === 'content') { if (this.#fichero) this.#cargar(); }
      if (name === 'height') this.#sincronizarAlto();
    }

    /* ── API ──────────────────────────────────────────────────────────── */

    /** El contexto del editor: `inline` (por defecto) o `file`. Lo fija la fabrica. */
    get context(): Contexto { return context; }

    /** La URL del texto (contexto `file`). */
    get src(): string | null { return this.getAttribute('src'); }
    set src(v: string | null) { setOptionalAttr(this, 'src', v); }

    /** El texto inicial (contexto `file`). */
    get content(): string | null { return this.getAttribute('content'); }
    set content(v: string | null) { setOptionalAttr(this, 'content', v); }

    /** El alto del editor (contexto `file`). */
    get height(): string | null { return this.getAttribute('height'); }
    set height(v: string | null) { setOptionalAttr(this, 'height', v); }

    /**
     * El texto del editor.
     * En contexto `inline` es el atributo `value`; en contexto `file` es el texto vivo
     * del `textarea` (y el atributo `content` guarda el inicial).
     */
    get value(): string {
      if (this.#fichero) {
        const ta = this.shadowRoot?.querySelector<HTMLTextAreaElement>('textarea');
        return ta ? ta.value : (this.getAttribute('content') ?? this.getAttribute('value') ?? '');
      }
      return this.getAttribute('value') ?? '';
    }
    set value(v: string | null) {
      if (this.#fichero) {
        setOptionalAttr(this, 'content', v);
        return;
      }
      setOptionalAttr(this, 'value', v);
    }

    /** ¿Está editando? (solo en contexto `inline`) */
    get editing(): boolean { return this.#estado === 'editing'; }

    /** Modo lectura: sale del modo edición y revierte. */
    cancel(): void {
      if (this.#estado !== 'editing') return;
      if (this.#snapshot !== null) this.value = this.#snapshot;
      emit(this, 'iswc-cancel', { value: this.value, previous: this.#snapshot });
      this.#setState('cancelled', 280);
      this.#render();
    }

    /** Sale guardando. */
    save(): void {
      if (this.#estado !== 'editing') return;
      const input = this.shadowRoot!.querySelector<HTMLInputElement | HTMLTextAreaElement>('input,textarea');
      if (!input) return;
      emit(this, 'iswc-save', { value: input.value, previous: this.#snapshot });
      this.value = input.value;
      this.#setState('saved', 280);
      this.#render();
    }

    /** Entra en modo edición. */
    edit(): void {
      if (this.hasAttribute('disabled') || this.hasAttribute('readonly')) return;
      if (this.#fichero) return;
      this.#snapshot = this.value;
      this.#setState('editing');
      this.#render();
      const input = this.shadowRoot!.querySelector<HTMLInputElement | HTMLTextAreaElement>('input,textarea');
      if (input) {
        input.focus();
        // cursor al final
        const len = input.value.length;
        try { input.setSelectionRange(len, len); } catch { /* noop */ }
      }
      emit(this, 'iswc-edit', {});
    }

    /* ── Interno ──────────────────────────────────────────────────────── */

    /** El contexto de fichero: el `textarea` de alto completo. */
    get #fichero(): boolean { return this.context === 'file'; }

    #onClick(_e: MouseEvent): void {
      if (this.#estado === 'editing') return;
      if (this.#fichero) return;
      this.edit();
    }

    #onKeyDown(e: KeyboardEvent): void {
      if (this.#fichero) return;
      if (this.#estado !== 'editing') return;
      if (e.key === 'Enter' && this.getAttribute('mode') !== 'textarea') {
        e.preventDefault();
        this.save();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this.cancel();
      }
    }

    #sync(): void {
      // Sin `static formAssociated` el valor no entra en el <form> (el antiguo `setFormValue` fallaba en silencio).
      // Escribir sobre [part="display"] borraría el <slot name="display">; el
      // texto plano vive en el .text hermano.
      if (this.#fichero) return;
      const text = this.shadowRoot!.querySelector<HTMLElement>('[part="display"] .text');
      if (text) text.textContent = this.value || this.getAttribute('placeholder') || '';
      this.estado('blank', !this.value);
    }

    #syncDisabled(): void {
      const dis = this.hasAttribute('disabled');
      const ro = this.hasAttribute('readonly');
      const input = this.shadowRoot!.querySelector<HTMLInputElement | HTMLTextAreaElement>('input,textarea');
      if (input) {
        input.disabled = dis;
        input.readOnly = ro;
      }
    }

    /** El texto inicial del contexto de fichero: `content` gana sobre `value`. */
    #textoInicial(): string {
      const content = this.getAttribute('content');
      if (content != null && content !== '') return content;
      return this.getAttribute('value') ?? '';
    }

    /** Pinta el editor del contexto que toca. */
    #render(): void {
      if (this.#fichero) { this.#renderFichero(); return; }
      this.#renderInline();
    }

    /** Contexto en línea: se muestra el valor y se edita dentro al hacer clic. */
    #renderInline(): void {
      const mode = this.getAttribute('mode') || 'text';
      const placeholder = this.getAttribute('placeholder') || '';
      const value = this.value;
      const editing = this.#estado === 'editing';
      const disabled = this.hasAttribute('disabled');
      const readonly = this.hasAttribute('readonly');
      const maxlength = this.getAttribute('maxlength') || '';
      const rows = this.getAttribute('rows') || '';

      const editorAttrs = [
        `part="editor"`,
        `id="editor"`,
        mode === 'textarea' ? 'multiline' : '',
        `placeholder="${placeholder.replace(/"/g, '&quot;')}"`,
        maxlength ? `maxlength="${maxlength}"` : '',
        rows ? `rows="${rows}"` : '',
        disabled ? 'disabled' : '',
        readonly ? 'readonly' : '',
      ].filter(Boolean).join(' ');

      const editorEl = mode === 'textarea'
        ? `<textarea ${editorAttrs}>${escapeHtml(value)}</textarea>`
        : `<input ${editorAttrs} type="text" value="${escapeHtml(value)}" />`;

      this.shadowRoot!.innerHTML = /* html */ `
        <div part="root" class="root ${editing ? 'iswc-editing' : 'iswc-idle'}">
          <div part="display" class="display">
            <slot name="display"></slot>
            <span class="text"></span>
          </div>
          <div part="editor-wrap" class="editor-wrap">
            ${editorEl}
          </div>
        </div>
      `;
      // texto del display re-poblado
      const displayText = this.shadowRoot!.querySelector<HTMLElement>('[part="display"] .text');
      if (displayText) displayText.textContent = value || placeholder || '';

      const input = this.shadowRoot!.querySelector<HTMLInputElement | HTMLTextAreaElement>('input,textarea');
      if (input) {
        input.addEventListener('blur', () => {
          if (!this.#mounted) return;
          if (this.#estado !== 'editing') return;
          if (this.hasAttribute('cancel-on-blur')) this.cancel();
          else this.save();
        });
        input.addEventListener('input', () => this.estado('blank', !input.value));
      }
      this.#syncStateClass();
    }

    /** Contexto de fichero: el `textarea` de alto completo, siempre editable. */
    #renderFichero(): void {
      const placeholder = this.getAttribute('placeholder') || '';
      const disabled = this.hasAttribute('disabled');
      const readonly = this.hasAttribute('readonly');
      const maxlength = this.getAttribute('maxlength') || '';
      const rows = this.getAttribute('rows') || '';

      const attrs = [
        `part="editor"`,
        `id="editor"`,
        `spellcheck="false"`,
        `aria-label="${placeholder ? placeholder.replace(/"/g, '&quot;') : 'Editor de texto'}"`,
        maxlength ? `maxlength="${maxlength}"` : '',
        rows ? `rows="${rows}"` : '',
        disabled ? 'disabled' : '',
        readonly ? 'readonly' : '',
      ].filter(Boolean).join(' ');

      this.shadowRoot!.innerHTML = /* html */ `
        <div part="root" class="root iswc-file">
          <div part="editor-wrap" class="editor-wrap">
            <textarea ${attrs}></textarea>
          </div>
        </div>
      `;

      const ta = this.shadowRoot!.querySelector<HTMLTextAreaElement>('textarea');
      if (!ta) return;
      ta.value = this.#textoInicial();
      ta.addEventListener('input', () => {
        emit(this, 'iswc-change', { value: ta.value });
      });
      this.#syncStateClass();
    }

    /** Pinta el texto en el editor (el contexto en línea lo muestra en el `display`). */
    #pintarValor(): void {
      const input = this.shadowRoot!.querySelector<HTMLInputElement | HTMLTextAreaElement>('input,textarea');
      if (!input) return;
      const texto = this.#fichero ? this.#textoInicial() : this.value;
      if (input.value !== texto) input.value = texto;
    }

    /** El alto del editor de fichero: el atributo `height` llega al token que usa la hoja. */
    #sincronizarAlto(): void {
      const alto = this.getAttribute('height');
      if (alto) this.style.setProperty('--iswc-file-height', alto);
      else this.style.removeProperty('--iswc-file-height');
    }

    /** Carga el texto del `src` (el contenido inicial gana: si hay, no se descarga). */
    async #cargar(): Promise<void> {
      const gen = ++this.#gen;
      const src = this.getAttribute('src');
      if (!src) return;
      if (this.#textoInicial() !== '') return;
      try {
        const r = await fetch(src);
        if (!r.ok) {
          const err = new Error(`fetch ${r.status}`) as Error & { reason: string };
          err.reason = 'fetch';
          throw err;
        }
        const texto = await r.text();
        if (gen !== this.#gen) return;
        this.setAttribute('content', texto);
        this.#pintarValor();
        emit(this, 'iswc-load', { bytes: texto.length });
      } catch (e) {
        if (gen !== this.#gen) return;
        emit(this, 'iswc-error', { reason: (e as { reason?: string })?.reason || 'fetch' });
      }
    }

    #setState(name: Estado, autoRevertMs?: number): void {
      this.#estado = name;
      // Los estados son excluyentes: limpiar todos antes de marcar el activo,
      // si no `editing` sobrevive a `save()` y el selector :state(editing)
      // queda pegado.
      for (const candidate of ESTADOS) {
        this.estado(candidate, candidate === name);
      }
      this.#syncStateClass();
      if (autoRevertMs) {
        if (this.#timer != null) clearTimeout(this.#timer);
        this.#timer = setTimeout(() => {
          if (this.#estado === name) this.#setState('idle');
        }, autoRevertMs);
      }
    }

    #syncStateClass(): void {
      const root = this.shadowRoot?.querySelector<HTMLElement>('.root');
      if (root) root.className = `root iswc-${this.#estado}`;
    }
  }

  define(IswcTextEditor, true);
  return IswcTextEditor;
}
