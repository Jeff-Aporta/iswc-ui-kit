// @contexto INDICE.md · src/components/forms/doc-editor.md
import { emit, IswcElement, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import css from 'iswc:css';
import { type DocEditorEventos } from './schemas.ts';

/**
 * <iswc-doc-editor> — EL editor de documentos (grupo 16 del plan del ecosistema).
 *
 * Una sola pieza con dos modos:
 *   mode="bloques" (por defecto) — el documento por bloques (Notion-like).
 *   mode="markdown"             — el documento en markdown: la fuente y su vista previa.
 *
 * Bloques (mode="bloques")
 *   Cada bloque es uno de:
 *     paragraph | heading-1 | heading-2 | heading-3 | bullet-list | todo |
 *     numbered-list | quote | code | divider
 *
 * Atributos
 *   value       bloques (JSON) o, en modo markdown, el texto markdown
 *   mode        bloques (por defecto) | markdown
 *   placeholder texto cuando un bloque está vacío
 *   readonly    el markdown no se puede escribir (solo se mira)
 *
 * Contenido inicial declarativo
 *   <script type="application/json">[…]</script>  (modo bloques)
 *   <script type="text/markdown">…</script>        (modo markdown)
 *
 * Slots
 *   default — opcional, contenido inicial (oculto tras parsearse)
 *
 * API
 *   doc.value        el valor: el JSON de los bloques o el texto markdown
 *   doc.blocks       array vivo de bloques (read-only)
 *   doc.addBlock(type, after?)
 *   doc.removeBlock(id)
 *   doc.updateBlock(id, { text, checked })
 *
 * Eventos
 *   iswc-change   detail: { mode, blocks, value }
 *   iswc-focus    detail: { id }
 *
 * Atajos (modo bloques)
 *   Enter        crear nuevo bloque (mismo tipo)
 *   Backspace    en bloque vacío → elimina el bloque y enfoca el previo
 *   Slash "/"    abre menú de tipos
 *   Tab / Shift+Tab indenta nivel (todo)
 */
(() => {
  const OBSERVED: string[] = ['value', 'placeholder', 'mode', 'readonly'];

  type Modo = 'bloques' | 'markdown';
  type BlockType = 'paragraph' | 'heading-1' | 'heading-2' | 'heading-3' | 'bullet-list' | 'todo' | 'numbered-list' | 'quote' | 'code' | 'divider';
  type Block = { id: string; type: BlockType; text: string; checked: boolean };
  type BlockDef = { tag: string; item?: string; placeholder?: string };

  const TYPES: Record<BlockType, BlockDef> = {
    paragraph:     { tag: 'p',  placeholder: 'Escribe algo…' },
    'heading-1':   { tag: 'h1', placeholder: 'Título 1' },
    'heading-2':   { tag: 'h2', placeholder: 'Título 2' },
    'heading-3':   { tag: 'h3', placeholder: 'Título 3' },
    'bullet-list': { tag: 'ul', item: 'li', placeholder: 'Item' },
    'todo':        { tag: 'ul', item: 'li-todo', placeholder: 'Hacer…' },
    'numbered-list':{ tag: 'ol', item: 'li', placeholder: 'Item' },
    'quote':       { tag: 'blockquote', placeholder: 'Cita…' },
    'code':        { tag: 'pre', placeholder: 'Código…' },
    'divider':     { tag: 'hr' },
  };

  class IswcDocEditor extends IswcElement {
    static override tag = 'iswc-doc-editor';
    declare static events: DocEditorEventos;
    static override css = css;
    static override observed = OBSERVED;
    /** La vista previa del markdown la pinta el núcleo (`iswc-md-render`): el motor de markdown es uno. */
    static deps = ['iswc-md-render'];

    #mounted = false;
    #blocks: Block[] = [];
    #markdown = '';
    #previewTimer: ReturnType<typeof setTimeout> | null = null;

    constructor() {
      super();
      this.shadowRoot!.innerHTML = /* html */ `
        <div part="root" class="root">
          <div part="blocks" class="blocks"></div>
          <div part="menu" class="menu" hidden></div>
          <div part="markdown" class="markdown" hidden>
            <textarea part="editor" class="source" spellcheck="false" aria-label="Editor markdown"></textarea>
            <div part="preview" class="preview"><iswc-md-render></iswc-md-render></div>
          </div>
        </div>
      `;
      this.#blocksEl = this.shadowRoot!.querySelector<HTMLElement>('.blocks')!;
      this.#menu = this.shadowRoot!.querySelector<HTMLElement>('.menu')!;
      this.#markdownEl = this.shadowRoot!.querySelector<HTMLElement>('.markdown')!;
      this.#sourceEl = this.shadowRoot!.querySelector<HTMLTextAreaElement>('textarea.source')!;
      this.#previewEl = this.shadowRoot!.querySelector<HTMLElement>('iswc-md-render')!;

      this.#sourceEl.addEventListener('input', () => {
        this.#markdown = this.#sourceEl.value;
        this.#pintarPreview();
        this.#emit();
      });

      this.#onDocPointerDown = (e: PointerEvent): void => {
        if (!e.composedPath().includes(this)) this.#hideMenu();
      };
    }

    override connectedCallback(): void {
      this.#mounted = true;
      this.#readInitial();
      this.#renderAll();
      document.addEventListener('pointerdown', this.#onDocPointerDown, true);
    }

    override disconnectedCallback(): void {
      this.#mounted = false;
      document.removeEventListener('pointerdown', this.#onDocPointerDown, true);
      if (this.#previewTimer != null) clearTimeout(this.#previewTimer);
    }

    override attributeChangedCallback(name: string): void {
      if (!this.#mounted) return;
      if (name === 'readonly') { this.#syncReadonly(); return; }
      this.#readInitial();
      this.#renderAll();
    }

    /** El modo del editor: `bloques` (por defecto) o `markdown`. */
    get mode(): Modo {
      return this.getAttribute('mode') === 'markdown' ? 'markdown' : 'bloques';
    }
    set mode(v: Modo) {
      this.setAttribute('mode', v);
    }

    /** El valor del editor: el JSON de los bloques o el texto markdown (según el modo). */
    get value(): string {
      if (this.mode === 'markdown') return this.#markdown;
      this.#syncDirty();
      return JSON.stringify(this.#blocks);
    }
    set value(v: string | Block[] | null | undefined) {
      if (this.mode === 'markdown') {
        this.setAttribute('value', typeof v === 'string' ? v : '');
        return;
      }
      this.setAttribute('value', typeof v === 'string' ? v : JSON.stringify(v || []));
    }

    /** Los bloques vivos (modo markdown: la lista va vacía). */
    get blocks(): Block[] { return this.mode === 'markdown' ? [] : this.#blocks; }

    #readInitial(): void {
      if (this.mode === 'markdown') {
        this.#markdown = this.getAttribute('value') ?? this.#inlineMarkdown() ?? '';
        return;
      }
      const v = this.getAttribute('value') ?? this.#inlineJson();
      if (!v) { this.#blocks = [{ id: 'b0', type: 'paragraph', text: '', checked: false }]; return; }
      try {
        const data = typeof v === 'string' ? JSON.parse(v) : v;
        if (Array.isArray(data)) {
          this.#blocks = (data as Block[])
            .filter((b): b is Block => !!b && !!TYPES[(b as Block).type as BlockType])
            .map((b, i: number) => ({
              id: b.id || (crypto.randomUUID?.() ?? `b${Date.now()}_${i}`),
              text: b.text || '',
              checked: !!b.checked,
              type: b.type,
            }));
        } else this.#blocks = [];
      } catch {
        this.#blocks = [];
      }
      if (!this.#blocks.length) this.#blocks = [{ id: 'b0', type: 'paragraph', text: '', checked: false }];
    }

    /** Semilla declarativa: mismo convenio que el resto del kit. */
    #inlineJson(): string | null {
      const script = this.querySelector<HTMLElement>('script[type="application/json"]');
      const texto = script?.textContent?.trim();
      return texto || null;
    }

    /** Semilla declarativa del markdown (el convenio del núcleo: `text/markdown`). */
    #inlineMarkdown(): string | null {
      const script = this.querySelector<HTMLElement>('script[type="text/markdown"]');
      const texto = script?.textContent?.replace(/^\n/, '');
      return texto || null;
    }

    #renderAll(): void {
      const markdown = this.mode === 'markdown';
      this.#blocksEl.hidden = markdown;
      this.#markdownEl.hidden = !markdown;
      if (markdown) {
        this.#hideMenu();
        this.#pintarMarkdown();
        return;
      }
      this.#blocksEl.innerHTML = '';
      this.#blocks.forEach((b: Block) => this.#appendBlockEl(b));
    }

    /** Pinta el modo markdown: la fuente y su vista previa. */
    #pintarMarkdown(): void {
      if (this.#sourceEl.value !== this.#markdown) this.#sourceEl.value = this.#markdown;
      this.#syncReadonly();
      this.#previewEl.setAttribute('value', this.#markdown);
    }

    /** La vista previa se repinta con un respiro: el markdown es caro de renderizar. */
    #pintarPreview(): void {
      if (this.#previewTimer != null) clearTimeout(this.#previewTimer);
      this.#previewTimer = setTimeout(() => {
        this.#previewTimer = null;
        this.#previewEl.setAttribute('value', this.#markdown);
      }, 120);
    }

    #syncReadonly(): void {
      this.#sourceEl.readOnly = this.hasAttribute('readonly');
    }

    #appendBlockEl(block: Block): void {
      const def = TYPES[block.type] || TYPES.paragraph;
      const root = document.createElement('div');
      root.className = `block block-${block.type}`;
      root.dataset.id = block.id;
      const ed = document.createElement(def.tag);
      if (def.tag === 'hr') {
        root.appendChild(ed);
      } else if (block.type === 'todo') {
        // La casilla editable va dentro de un <li>: un <ul contenteditable> con texto
        // directo es una lista sin celdas (axe:list).
        const li = document.createElement('li');
        li.contentEditable = 'true';
        li.dataset.placeholder = def.placeholder ?? '';
        li.textContent = block.text;
        const list = document.createElement(def.tag);
        list.appendChild(li);
        root.appendChild(list);
        const check = document.createElement('input');
        check.type = 'checkbox';
        check.className = 'check';
        check.checked = !!block.checked;
        // La casilla necesita nombre propio (axe:label): el texto de la tarea.
        check.setAttribute('aria-label', block.text.trim() || 'Tarea');
        check.addEventListener('change', () => { block.checked = check.checked; li.classList.toggle('iswc-checked', block.checked); this.#emit(); });
        // La casilla va fuera del bloque editable: dentro de un contenteditable el click se va a la edicion.
        const wrap = document.createElement('div');
        wrap.className = 'row';
        wrap.appendChild(check);
        root.insertBefore(wrap, list);
        this.#bindEditable(li, block);
      } else if (def.item === 'li' || def.item === 'li-todo') {
        const li = document.createElement('li');
        li.contentEditable = 'true';
        li.dataset.placeholder = def.placeholder ?? '';
        li.textContent = block.text;
        const list = document.createElement(def.tag);
        list.appendChild(li);
        root.appendChild(list);
        this.#bindEditable(li, block);
      } else {
        ed.contentEditable = 'true';
        ed.dataset.placeholder = def.placeholder ?? '';
        ed.textContent = block.text;
        root.appendChild(ed);
        this.#bindEditable(ed, block);
      }
      this.#blocksEl.appendChild(root);
    }

    #bindEditable(el: HTMLElement, block: Block): void {
      const onInput = (): void => {
        block.text = el.textContent ?? '';
        // El nombre de la casilla de una tarea es su texto.
        const casilla = el.parentElement?.querySelector<HTMLInputElement>('input.check');
        if (casilla) casilla.setAttribute('aria-label', block.text.trim() || 'Tarea');
        this.#emit();
      };
      el.addEventListener('input', onInput);
      el.addEventListener('focus', () => emit(this, 'iswc-focus', { id: block.id }));
      el.addEventListener('keydown', (e: KeyboardEvent) => this.#onKey(e, el, block));
    }

    #onKey(e: KeyboardEvent, el: HTMLElement, block: Block): void {
      const idx = this.#blocks.findIndex((b: Block) => b.id === block.id);
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const newBlock: Block = { id: 'b' + Date.now() + Math.random().toString(36).slice(2, 6), type: block.type === 'divider' ? 'paragraph' : block.type, text: '', checked: false };
        this.#blocks.splice(idx + 1, 0, newBlock);
        this.#renderAll();
        this.#focusById(newBlock.id);
      } else if (e.key === 'Backspace' && (el.textContent === '' || (el.tagName === 'LI' && idx > 0))) {
        e.preventDefault();
        if (this.#blocks.length === 1) return;
        this.#blocks.splice(idx, 1);
        this.#renderAll();
        const target = this.#blocks[Math.max(0, idx - 1)];
        if (target) this.#focusById(target.id);
      } else if (e.key === '/') {
        const selectionStart = (el as HTMLElement & { selectionStart?: number }).selectionStart ?? 0;
        const isStart = ((el.textContent ?? '').slice(0, selectionStart)).trim() === '';
        if (isStart) {
          e.preventDefault();
          this.#showMenu(el, block);
        }
      } else if (e.key === 'Escape') {
        this.#hideMenu();
      }
    }

    #showMenu(el: HTMLElement, block: Block): void {
      const rect = el.getBoundingClientRect();
      const root = this.getBoundingClientRect();
      this.#menu.style.left = `${rect.left - root.left}px`;
      this.#menu.style.top = `${rect.bottom - root.top + 0.25 * (parseFloat(getComputedStyle(this).fontSize) || 16)}px`;
      this.#menu.innerHTML = '';
      for (const type of Object.keys(TYPES) as BlockType[]) {
        const opt = document.createElement('button');
        opt.type = 'button';
        opt.className = 'opt';
        opt.textContent = type;
        opt.addEventListener('mousedown', (e: Event) => e.preventDefault());
        opt.addEventListener('click', () => {
          block.type = type;
          block.text = '';
          this.#renderAll();
          this.#focusById(block.id);
          this.#hideMenu();
        });
        this.#menu.appendChild(opt);
      }
      this.#menu.hidden = false;
    }

    #hideMenu(): void { this.#menu.hidden = true; this.#menu.innerHTML = ''; }

    #focusById(id: string): void {
      requestAnimationFrame(() => {
        const ed = this.shadowRoot!.querySelector<HTMLElement>(`[data-id="${id}"] [contenteditable="true"]`);
        if (ed) ed.focus();
      });
    }

    #syncDirty(): void { /* placeholder for any deferred sync */ }

    #emit(): void {
      if (this.mode === 'markdown') {
        emit(this, 'iswc-change', { mode: 'markdown', blocks: [], value: this.#markdown });
        return;
      }
      emit(this, 'iswc-change', { mode: 'bloques', blocks: structuredClone(this.#blocks), value: JSON.stringify(this.#blocks) });
    }

    #blocksEl!: HTMLElement;
    #menu!: HTMLElement;
    #markdownEl!: HTMLElement;
    #sourceEl!: HTMLTextAreaElement;
    #previewEl!: HTMLElement;
    #onDocPointerDown!: (e: PointerEvent) => void;
  }

  define(IswcDocEditor);

  /**
   * <iswc-md-editor> — Alias de <iswc-doc-editor>: el MISMO editor con el modo markdown fijado.
   *
   * El tag viejo sigue enrutando (el puente de los nombres viejos, 12-dic-2026) y conserva su
   * ficha y su demo, pero ya no es un componente: no hay copia del codigo.
   *
   * El editor del nucleo (`<iswc-md-editor>` del repo del nucleo) se retira: el editor de
   * documentos es UNO, con su modo (`markdown|bloques`).
   */
  class IswcMdEditor extends IswcDocEditor {
    static override tag = 'iswc-md-editor';

    /** `can-edit` es el nombre viejo: el atributo se observa para traducirlo. */
    static override observed = [...OBSERVED, 'can-edit'];

    /** El modo del piece: markdown. */
    constructor() {
      super();
      this.setAttribute('mode', 'markdown');
    }

    /** `can-edit` es el nombre viejo: sin el, el editor viejo era solo lectura. */
    override attributeChangedCallback(name: string): void {
      if (name === 'can-edit') {
        this.toggleAttribute('readonly', !this.hasAttribute('can-edit'));
        return;
      }
      super.attributeChangedCallback(name);
    }

    override connectedCallback(): void {
      if (!this.hasAttribute('can-edit')) this.setAttribute('readonly', '');
      super.connectedCallback();
    }
  }

  define(IswcMdEditor, true);
})();
