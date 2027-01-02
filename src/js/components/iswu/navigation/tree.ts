// @contexto INDICE.md · src/components/navigation/tree.md
import { emit, IswcElement, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import '../forms/checkbox';
import css from 'iswc:css';
import { type TreeEventos } from './schemas.ts';
import { aplicarOrden, guardarOrden, idDe, leerOrden, ordenActual, sincronizarSlots, itemsDe } from './utils/tree-orden.js';
import { idPorNodo, seleccion } from '@jeff-aporta/iswc-base/core/seleccion.min.mjs';
import { menuSeleccion } from '@jeff-aporta/iswc-base/core/seleccion-menu.min.mjs';

/**
 * <iswc-tree> + <iswc-tree-item> — Web Components (vanilla, zero dependencies).
 *
 * Árbol jerárquico con expansión, selección, checkboxes, navegación por teclado
 * (Arrow, Home, End, Enter, Space) e iconos por slot.
 *
 *   <iswc-tree selection="leaf">
 *     <iswc-tree-item expanded>
 *       <iswc-icon slot="icon" icon="mdi:folder"></iswc-icon>
 *       Documentos
 *       <iswc-tree-item> … </iswc-tree-item>
 *       <iswc-tree-item> … </iswc-tree-item>
 *     </iswc-tree-item>
 *   </iswc-tree>
 *
 * Atributos <iswc-tree>
 *   selection  none | single | leaf | multiple (default 'single')
 *   expanded   boolean — todos los nodos empiezan expandidos.
 *   reorderable boolean — el orden se rearrange con arrastre (y con teclado).
 *   store-key  string  — clave del guardado del orden (base de datos del navegador: DER).
 *   allow-nesting boolean — el arrastre puede meter un item dentro de otro.
 *
 * Atributos <iswc-tree-item>
 *   expanded         boolean
 *   selected         boolean
 *   disabled         boolean
 *   has-children     boolean (si lo declaras, se ignoran los hijos declarados)
 *   lazy             boolean — carga hijos bajo demanda.
 *   id               string  — identificador estable: sin `id` el item no se guarda.
 *
 * Slots
 *   <iswc-tree-item>
 *     (default)   label.
 *     icon        icono a la izquierda.
 *     expand-icon override del caret.
 *     checkbox    override del checkbox.
 *
 * Eventos
 *   iswc-tree-select    detail: { item, selected, selectedItems }
 *   iswc-tree-expand    detail: { item, expanded }
 *   iswc-tree-toggle    detail: { item, expanded }
 *   iswc-tree-reorder   detail: { item, parent, order }
 *   iswc-tree-saved     detail: { key, order }
 *   iswc-tree-restored  detail: { key, order }
 *
 * CSS Parts
 *   iswc-tree: ::part(base) ::part(items) ::part(live)
 *   iswc-tree-item: ::part(item) ::part(item-content) ::part(item-children) ::part(checkbox) ::part(expand-toggle)
 */
(() => {
  registrarTerminos('es', {
    arbol: 'Árbol',
    ordenMovido: (nombre: string, donde: string) => `«${nombre}» movido ${donde}`,
    ordenGuardado: 'Orden guardado',
    ordenRestaurado: 'Orden restaurado',
    ordenNoGuardado: 'No se pudo guardar el orden',
    ordenExtremo: (nombre: string) => `«${nombre}» ya está en su sitio`,
  });

  const TREE_TEMPLATE = document.createElement('template');
  TREE_TEMPLATE.innerHTML = /* html */ `
    <div class="tree" part="base" role="tree">
      <div class="items" part="items"><slot></slot></div>
    </div>
    <div class="live" part="live" role="status" aria-live="polite"></div>
  `;

  const TREE_OBSERVED = ['selection', 'expanded'];

  const VALID_SELECTION = ['none', 'single', 'leaf', 'multiple'];

  /** Dónde se suelta un item arrastrado. */
  type ModoSoltar = 'before' | 'after' | 'inside';

  class IswcTree extends IswcReactive {
    static override tag = 'iswc-tree';
    declare static events: TreeEventos;
    static override css = css;

    static override observed = [...TREE_OBSERVED];

    /** El árbol se puede reordenar (arrastre y teclado). */
    @prop({ type: 'bool' }) accessor reorderable: boolean = false;

    /** Clave del guardado del orden en la base de datos del navegador (DER). Vacío = no guarda. */
    @prop() accessor storeKey: string = '';

    /** El arrastre puede meter un item dentro de otro (anidarlo). */
    @prop({ type: 'bool' }) accessor allowNesting: boolean = false;

    #syncObserver: MutationObserver | null = null;

    #sel: ReturnType<typeof seleccion> | null = null;
    #idDe = idPorNodo();
    #menuDe = menuSeleccion(this.shadowRoot!);

    /** El item que se está arrastrando (o moviendo con el teclado). */
    #dragItem: HTMLElement | null = null;

    /** El item marcado como destino del arrastre. */
    #dropTarget: HTMLElement | null = null;

    /** Promesa de la restauración del orden guardado (resuelve aunque no hubiera nada guardado). */
    restauracion: Promise<void> = Promise.resolve();

    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.appendChild(TREE_TEMPLATE.content.cloneNode(true));
      this.addEventListener('click', this.#onClick);
      this.addEventListener('keydown', this.#onKeyDown);
      this.addEventListener('dragstart', this.#onDragStart);
      this.addEventListener('dragover', this.#onDragOver);
      this.addEventListener('drop', this.#onDrop);
      this.addEventListener('dragend', this.#onDragEnd);
    }

    /** Etiqueta del árbol en el idioma heredado (repinta al cambiar `lang`). */
    override actualizado(): void {
      this.shadowRoot!.querySelector('.tree')!.setAttribute('aria-label', this.t('arbol'));
      this.estado('reorderable', this.reorderable);
      this.#pintarArrastrable();
    }

    override onConnected() {
      if (!this.hasAttribute('selection')) this.setAttribute('selection', 'single');
      this.#armarSeleccion();
      this.#syncRoots();
      // Re-sincronizar atributos ARIA cuando el subtree cambie (hijos añadidos
      // por JS o templates que se hidratan tras el connect).
      this.#syncObserver = new MutationObserver(() => this.#syncRoots());
      this.#syncObserver.observe(this, { childList: true, subtree: true });
      // El orden guardado se restaura (si lo hay): la promesa avisa de cuándo está.
      const inicial = ordenActual(this).join('|');
      this.restauracion = this.#restaurar(inicial);
    }

    override onDisconnected() {
      this.#sel?.desconectar();
      this.#sel = null;
      this.#syncObserver?.disconnect();
      this.#syncObserver = null;
    }

    override onAttributeChanged(name: string, oldVal: string | null, newVal: string | null) {
      if (name === 'selection') {
        if (newVal && !VALID_SELECTION.includes(newVal)) this.setAttribute('selection', 'single');
        if (this.isConnected) this.#armarSeleccion();
        this.#syncRoots();
      }
      if (name === 'expanded') {
        this.#syncExpansion();
        this.#syncRoots();
      }
    }

    get selection(): 'none' | 'single' | 'leaf' | 'multiple' {
      const v = this.getAttribute('selection');
      return (v && (VALID_SELECTION as readonly string[]).includes(v)) ? (v as 'none' | 'single' | 'leaf' | 'multiple') : 'single';
    }
    set selection(v: 'none' | 'single' | 'leaf' | 'multiple' | null | undefined) {
      if (v == null) this.removeAttribute('selection');
      else if ((VALID_SELECTION as readonly string[]).includes(v)) this.setAttribute('selection', v);
    }

    /** El orden actual del árbol (las rutas de los items con `id`). */
    get order(): string[] {
      return ordenActual(this);
    }

    // ---- private ----

    #syncRoots() {
      const items = [...this.querySelectorAll<HTMLElement>(':scope > iswc-tree-item')];
      items.forEach((it: HTMLElement) => {
        if (it.parentElement === this) it.setAttribute('data-root', '');
      });
      // Atributos de posición para lectores de pantalla (aria-setsize/posinset/level)
      // — se calculan sobre TODOS los items para que cada nodo conozca sus
      // hermanos a cualquier nivel.
      const all = this.#allItems();
      all.forEach((it, idx) => {
        const siblings = [...((it.parentElement as HTMLElement | null)?.children ?? [])]
          .filter((c: Element) => c.tagName?.toLowerCase() === 'iswc-tree-item');
        // Todo ítem es `treeitem` (no solo las raíces): sin rol, aria-level/posinset/setsize no están permitidos.
        it.setAttribute('role', 'treeitem');
        it.setAttribute('aria-setsize', String(siblings.length));
        it.setAttribute('aria-posinset', String(siblings.indexOf(it) + 1));
        it.setAttribute('aria-level', String(this.#depthOf(it)));
        // El shadow del ítem no ve el atributo del árbol: se lo sellamos.
        it.setAttribute('data-selection', this.selection);
        // selected: aria-selected=true cuando selected (los checkbox ya lo hacen visible).
        if (it.hasAttribute('selected')) it.setAttribute('aria-selected', 'true');
        else it.removeAttribute('aria-selected');
        // expanded: aria-expanded refleja el atributo expanded (para nodos con hijos).
        const hasKids = it.hasAttribute('has-children') || it.querySelectorAll(':scope > iswc-tree-item').length > 0;
        if (hasKids) {
          it.setAttribute('aria-expanded', it.hasAttribute('expanded') ? 'true' : 'false');
        } else {
          it.removeAttribute('aria-expanded');
        }
      });
      if (this.hasAttribute('expanded')) this.#syncExpansion();
      this.#pintarArrastrable();
    }

    #depthOf(item: HTMLElement): number {
      let depth = 1;
      let p: HTMLElement | null = item.parentElement;
      while (p && p !== this) {
        if (p.tagName?.toLowerCase() === 'iswc-tree-item') depth++;
        p = p.parentElement;
      }
      return depth;
    }

    #syncExpansion() {
      const all = [...this.querySelectorAll<HTMLElement>('iswc-tree-item')];
      const expanded = this.hasAttribute('expanded');
      all.forEach((it: HTMLElement) => {
        if (expanded && !it.hasAttribute('expanded') && !it.hasAttribute('disabled')) it.setAttribute('expanded', '');
        if (!expanded) it.removeAttribute('expanded');
      });
    }

    #allItems(): HTMLElement[] {
      // BFS de todos los iswc-tree-item descendientes.
      const all: HTMLElement[] = [];
      const walk = (root: Element) => {
        const items = [...root.children].filter((c: Element) => c.tagName && c.tagName.toLowerCase() === 'iswc-tree-item') as HTMLElement[];
        items.forEach((it: HTMLElement) => { all.push(it); walk(it); });
      };
      walk(this);
      return all;
    }

    #selectedItems() {
      return this.#allItems().filter((it: HTMLElement) => it.hasAttribute('selected'));
    }

    /** Los items se pueden arrastrar solo si el árbol es reordenable. */
    #pintarArrastrable(): void {
      for (const item of this.#allItems()) {
        item.draggable = this.reorderable && !item.hasAttribute('disabled');
      }
    }

    // ---- arrastre ----

    /** El item (del árbol) que hay bajo un nodo del evento. */
    #itemDe(nodo: EventTarget | null): HTMLElement | null {
      if (!(nodo instanceof Element)) return null;
      const item = nodo.closest('iswc-tree-item');
      if (!(item instanceof HTMLElement)) return null;
      return this.contains(item) ? item : null;
    }

    /** Un item no puede soltarse dentro de sí mismo ni dentro de su propio descendiente. */
    #esDescendiente(ancestro: HTMLElement, item: HTMLElement): boolean {
      return item !== ancestro && ancestro.contains(item);
    }

    /** Dónde caería el arrastre según la posición del puntero sobre el item. */
    #modoDeSoltar(e: DragEvent, item: HTMLElement): ModoSoltar {
      const rect = item.getBoundingClientRect();
      if (rect.height <= 0) return 'before';
      const ratio = (e.clientY - rect.top) / rect.height;
      if (this.allowNesting && ratio > 0.35 && ratio < 0.65) return 'inside';
      return ratio < 0.5 ? 'before' : 'after';
    }

    /** Marca el item destino del arrastre (solo uno a la vez). */
    #marcarDestino(item: HTMLElement, modo: ModoSoltar): void {
      if (this.#dropTarget && this.#dropTarget !== item) this.#dropTarget.removeAttribute('data-drop');
      this.#dropTarget = item;
      item.setAttribute('data-drop', modo);
    }

    #limpiarDestino(): void {
      if (this.#dropTarget) this.#dropTarget.removeAttribute('data-drop');
      this.#dropTarget = null;
    }

    #onDragStart = (e: DragEvent) => {
      if (!this.reorderable) {
        e.preventDefault();
        return;
      }
      const item = this.#itemDe(e.target);
      if (!item || item.hasAttribute('disabled')) {
        e.preventDefault();
        return;
      }
      this.#dragItem = item;
      item.setAttribute('data-dragging', '');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', idDe(item));
      }
    };

    #onDragOver = (e: DragEvent) => {
      if (!this.reorderable || !this.#dragItem) return;
      const item = this.#itemDe(e.target);
      if (!item || item === this.#dragItem || this.#esDescendiente(item, this.#dragItem)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      this.#marcarDestino(item, this.#modoDeSoltar(e, item));
    };

    #onDrop = (e: DragEvent) => {
      if (!this.reorderable || !this.#dragItem) return;
      const origen = this.#dragItem;
      const item = this.#itemDe(e.target);
      if (!item || item === origen || this.#esDescendiente(item, origen)) {
        this.#limpiarArrastre();
        return;
      }
      e.preventDefault();
      this.#mover(origen, item, this.#modoDeSoltar(e, item));
      this.#limpiarArrastre();
    };

    #onDragEnd = () => {
      this.#limpiarArrastre();
    };

    #limpiarArrastre(): void {
      if (this.#dragItem) this.#dragItem.removeAttribute('data-dragging');
      this.#dragItem = null;
      this.#limpiarDestino();
    }

    /**
     * Mueve un item: antes o después de otro, o dentro de otro (anidado).
     * El movimiento se hace en el DOM (los items viven en el light DOM del árbol).
     */
    #mover(origen: HTMLElement, destino: HTMLElement, modo: ModoSoltar): void {
      if (modo === 'inside') {
        destino.appendChild(origen);
        origen.setAttribute('slot', 'children');
        if (!destino.hasAttribute('expanded')) destino.setAttribute('expanded', '');
      } else {
        const padre = destino.parentElement;
        if (!padre) return;
        const referencia = modo === 'before' ? destino : destino.nextSibling;
        padre.insertBefore(origen, referencia);
      }
      sincronizarSlots(this);
      this.#syncRoots();
      const order = ordenActual(this);
      emit(this, 'iswc-tree-reorder', { item: origen, parent: origen.parentElement, order });
      this.#anunciar(this.t('ordenMovido', this.#nombreDe(origen), this.#dondeDe(origen)));
      void this.#guardar();
    }

    /** El nombre legible de un item (su texto). */
    #nombreDe(item: HTMLElement): string {
      return (item.textContent ?? '').trim().slice(0, 60);
    }

    /** Dónde ha quedado el item (para el anuncio del lector de pantalla). */
    #dondeDe(item: HTMLElement): string {
      const padre = item.parentElement;
      if (!padre || padre === this) return 'al principio';
      const hermanos = itemsDe(padre);
      const i = hermanos.indexOf(item);
      if (i === 0) return 'al principio de su grupo';
      if (i === hermanos.length - 1) return 'al final de su grupo';
      return `a la posición ${i + 1} de su grupo`;
    }

    // ---- teclado (reordenar sin ratón) ----

    #moverEntreHermanos(item: HTMLElement, delta: number): void {
      const padre = item.parentElement;
      if (!padre) return;
      const hermanos = itemsDe(padre);
      const i = hermanos.indexOf(item);
      const j = i + delta;
      if (i === -1 || j < 0 || j >= hermanos.length) {
        this.#anunciar(this.t('ordenExtremo', this.#nombreDe(item)));
        return;
      }
      const referencia: Node | null = delta < 0 ? (hermanos[j] ?? null) : (hermanos[j + 1] ?? null);
      padre.insertBefore(item, referencia);
      this.#syncRoots();
      const order = ordenActual(this);
      emit(this, 'iswc-tree-reorder', { item, parent: padre, order });
      this.#anunciar(this.t('ordenMovido', this.#nombreDe(item), this.#dondeDe(item)));
      void this.#guardar();
      item.focus();
    }

    /** Anida el item dentro del hermano anterior. */
    #anidar(item: HTMLElement): void {
      const padre = item.parentElement;
      if (!padre) return;
      const hermanos = itemsDe(padre);
      const i = hermanos.indexOf(item);
      if (i <= 0) {
        this.#anunciar(this.t('ordenExtremo', this.#nombreDe(item)));
        return;
      }
      const nuevoPadre = hermanos[i - 1]!;
      this.#mover(item, nuevoPadre, 'inside');
      item.focus();
    }

    /** Saca el item del grupo: queda como hermano de su padre. */
    #sacar(item: HTMLElement): void {
      const padre = item.parentElement;
      if (!padre || padre === this) {
        this.#anunciar(this.t('ordenExtremo', this.#nombreDe(item)));
        return;
      }
      const abuelo = padre.parentElement;
      if (!abuelo) return;
      this.#mover(item, padre, 'after');
      item.focus();
    }

    // ---- guardado (base de datos del navegador: motor de DER) ----

    /** Recupera el orden guardado (si lo hay) y lo aplica al árbol. */
    async #restaurar(inicial: string): Promise<void> {
      const clave = this.storeKey;
      if (!clave) return;
      try {
        const orden = await leerOrden(clave);
        if (!orden || !orden.length) return;
        // Si el usuario ya movió algo mientras se leía el guardado, su orden gana.
        if (ordenActual(this).join('|') !== inicial) return;
        aplicarOrden(this, orden);
        this.#syncRoots();
        emit(this, 'iswc-tree-restored', { key: clave, order: orden });
        this.#anunciar(this.t('ordenRestaurado'));
      } catch {
        this.#anunciar(this.t('ordenNoGuardado'));
      }
    }

    /** El orden guardado de este árbol en la base de datos del navegador (`null` si no hay). */
    async ordenGuardado(): Promise<string[] | null> {
      return leerOrden(this.storeKey);
    }

    /** Borra el orden guardado de este árbol (el árbol vuelve al orden que tenga en el DOM). */
    async borrarOrdenGuardado(): Promise<void> {
      await borrarOrden(this.storeKey);
    }

    /** Guarda el orden actual del árbol. */
    async #guardar(): Promise<void> {
      const clave = this.storeKey;
      if (!clave) return;
      const order = ordenActual(this);
      try {
        await guardarOrden(clave, order);
        emit(this, 'iswc-tree-saved', { key: clave, order });
        this.#anunciar(this.t('ordenGuardado'));
      } catch {
        this.#anunciar(this.t('ordenNoGuardado'));
      }
    }

    /** Anuncia un cambio a los lectores de pantalla (región `role="status"`). */
    #anunciar(texto: string): void {
      const live = this.shadowRoot!.querySelector<HTMLElement>('.live');
      if (live) live.textContent = texto;
    }

    #onClick = (e: PointerEvent) => {
      if (!(e.target instanceof Element)) return;
      // El chevrón vive en el shadow del ítem: e.target ya viene reapuntado al host.
      const toggle = e.composedPath().find((n) => n instanceof Element && n.getAttribute('data-tree-toggle') === '');
      if (toggle) {
        const item = e.target.closest('iswc-tree-item');
        if (item instanceof HTMLElement) {
          item.toggleAttribute('expanded');
          emit(this, 'iswc-tree-toggle', { item, expanded: item.hasAttribute('expanded') });
        }
        e.stopPropagation();
        return;
      }
      const item = e.target.closest('iswc-tree-item');
      if (!(item instanceof HTMLElement) || item.hasAttribute('disabled')) return;
      // Con teclas lo resuelve la utilidad común; sobre la casilla, es un clic normal.
      const conTecla = e.ctrlKey || e.metaKey || e.shiftKey;
      if (conTecla && this.#sel && !e.composedPath().some((n) => (n as Element).classList?.contains('checkbox'))) return;
      this.#select(item);
    };

    /** Con varios elegibles, sumar, tramos, mantener pulsado, clic derecho y teclado son los de toda lista. */
    #armarSeleccion(): void {
      this.#sel?.desconectar();
      this.#sel = null;
      if (this.selection !== 'multiple') return;
      const control = new AbortController();
      const elegidos = (): string[] => this.#selectedItems().map(this.#idDe);
      // Antes que los gestos de la utilidad: parten de lo que está marcado ahora.
      for (const tipo of ['pointerdown', 'click', 'contextmenu', 'keydown']) {
        this.addEventListener(tipo, () => sel.fijar(elegidos()), { capture: true, signal: control.signal });
      }
      const sel = seleccion(this, {
        controlada: true,
        teclado: true,
        clic: 'libre',
        items: () => this.#allItems(),
        recorrido: () => this.#visibleItems().map(this.#idDe),
        idDe: this.#idDe,
        menu: this.#menuDe,
        alCambiar: (ids) => {
          const si = new Set(ids);
          const cambiados = this.#allItems().filter((it) => !it.hasAttribute('disabled') && it.hasAttribute('selected') !== si.has(this.#idDe(it)));
          for (const it of cambiados) it.toggleAttribute('selected', si.has(this.#idDe(it)));
          const item = cambiados.at(-1);
          if (!item) return;
          this.#syncRoots();
          emit(this, 'iswc-tree-select', { item, selected: item.hasAttribute('selected'), selectedItems: this.#selectedItems() });
        },
      });
      this.#sel = { ...sel, desconectar: () => { control.abort(); sel.desconectar(); } };
    }

    #onKeyDown = (e: KeyboardEvent) => {
      if (!(e.target instanceof Element)) return;
      const item = e.target.closest('iswc-tree-item');
      if (!(item instanceof HTMLElement)) return;
      if (!item) return;
      // Reordenar con el teclado: Alt + flechas (el árbol navegable sigue igual).
      if (e.altKey && this.reorderable) {
        if (e.key === 'ArrowUp') {
          this.#moverEntreHermanos(item, -1);
          e.preventDefault();
          return;
        }
        if (e.key === 'ArrowDown') {
          this.#moverEntreHermanos(item, 1);
          e.preventDefault();
          return;
        }
        if (e.key === 'ArrowRight' && this.allowNesting) {
          this.#anidar(item);
          e.preventDefault();
          return;
        }
        if (e.key === 'ArrowLeft') {
          this.#sacar(item);
          e.preventDefault();
          return;
        }
      }
      const visible = this.#visibleItems();
      const idx = visible.indexOf(item);
      if (idx === -1) return;
      let next = -1;
      switch (e.key) {
        case 'ArrowDown':
          next = Math.min(idx + 1, visible.length - 1);
          e.preventDefault();
          break;
        case 'ArrowUp':
          next = Math.max(idx - 1, 0);
          e.preventDefault();
          break;
        case 'ArrowRight':
          if (item.hasAttribute('expanded')) {
            next = Math.min(idx + 1, visible.length - 1);
          } else {
            item.setAttribute('expanded', '');
            emit(this, 'iswc-tree-toggle', { item, expanded: true });
          }
          e.preventDefault();
          break;
        case 'ArrowLeft':
          if (item.hasAttribute('expanded')) {
            item.removeAttribute('expanded');
            emit(this, 'iswc-tree-toggle', { item, expanded: false });
          } else {
            const parent = item.parentElement && item.parentElement.closest('iswc-tree-item');
            if (parent instanceof HTMLElement) next = visible.indexOf(parent);
          }
          e.preventDefault();
          break;
        case 'Home':
          next = 0;
          e.preventDefault();
          break;
        case 'End':
          next = visible.length - 1;
          e.preventDefault();
          break;
        case ' ':
        case 'Enter':
          this.#select(item);
          e.preventDefault();
          break;
      }
      if (next !== -1 && visible[next]) visible[next].focus();
    };

    #visibleItems(): HTMLElement[] {
      const out: HTMLElement[] = [];
      const walk = (root: Element) => {
        const items = [...root.children].filter((c: Element) => c.tagName && c.tagName.toLowerCase() === 'iswc-tree-item') as HTMLElement[];
        items.forEach((it: HTMLElement) => {
          out.push(it);
          if (it.hasAttribute('expanded')) walk(it);
        });
      };
      walk(this);
      return out;
    }

    #select(item: HTMLElement) {
      const sel = this.selection;
      if (sel === 'none') return;
      const isLeaf = item.querySelectorAll<HTMLElement>(':scope > iswc-tree-item').length === 0;
      if (sel === 'leaf' && !isLeaf) return;
      const willSelect = !item.hasAttribute('selected');
      if (sel === 'single' || sel === 'leaf') {
        this.#allItems().forEach((it: HTMLElement) => it.removeAttribute('selected'));
      }
      if (willSelect) item.setAttribute('selected', '');
      else item.removeAttribute('selected');
      emit(this, 'iswc-tree-select', {
          item,
          selected: willSelect,
          selectedItems: this.#selectedItems(),
        });
    }
  }

  define(IswcTree, 'IswcTree');

  // ============ <iswc-tree-item> ============
  const ITEM_TEMPLATE = document.createElement('template');
  ITEM_TEMPLATE.innerHTML = /* html */ `
    <div class="row" part="item">
      <button type="button" class="expand-toggle" part="expand-toggle" tabindex="-1" data-tree-toggle aria-hidden="true">
        <slot name="expand-icon">
          <iswc-icon icon="mdi:chevron-right" aria-hidden="true"></iswc-icon>
        </slot>
      </button>
      <span class="checkbox" part="checkbox">
        <slot name="checkbox">
          <iswc-checkbox aria-hidden="true" tabindex="-1"></iswc-checkbox>
        </slot>
      </span>
      <span class="icon" part="icon" hidden><slot name="icon"></slot></span>
      <span class="content" part="item-content"><slot></slot></span>
    </div>
    <div class="children" part="item-children" role="group">
      <slot name="children"></slot>
    </div>
  `;

  const ITEM_OBSERVED = ['expanded', 'selected', 'disabled', 'has-children', 'lazy'];

  class IswcTreeItem extends IswcElement {
    static override tag = 'iswc-tree-item';
    static override css = css;
    static override observed = ITEM_OBSERVED;


    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.appendChild(ITEM_TEMPLATE.content.cloneNode(true));
    }

    override onConnected() {
      // El `tabindex` se escribe al conectar, NO en el constructor: un elemento creado
      // por script (document.createElement('iswc-tree-item')) no puede traer atributos
      // cuando su constructor termina. Blink los descarta y avisa con un NotSupportedError
      // sin capturado ('The result must not have attributes'). Si el autor puso su
      // `tabindex`, manda el suyo.
      if (!this.hasAttribute('tabindex')) this.setAttribute('tabindex', '0');
      const padre = this.parentElement;
      // Los ítems anidados van al panel plegable; el slot por defecto es solo la etiqueta.
      if (padre instanceof IswcTreeItem) {
        this.slot = 'children';
        padre.#sync();
      }
      const icono = this.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="icon"]')!;
      const verIcono = () => { icono.parentElement!.hidden = icono.assignedNodes().length === 0; };
      icono.addEventListener('slotchange', verIcono);
      verIcono();
      this.#sync();
      // El iswc-checkbox se sincroniza al conectar (despues que el item) y devuelve
      // el tabindex a "0": la casilla decorativa se corrige en el turno siguiente.
      queueMicrotask(() => this.#casillaDecorativa());
    }

    override onAttributeChanged(name: string, oldVal: string | null, newVal: string | null) {
      this.#sync();
    }

    #sync() {
      const children = this.querySelectorAll<HTMLElement>(':scope > iswc-tree-item');
      const hasKids = this.hasAttribute('has-children') || children.length > 0;
      const toggle = this.shadowRoot!.querySelector<HTMLElement>('.expand-toggle');
      const childrenPane = this.shadowRoot!.querySelector<HTMLElement>('.children');
      if (!hasKids) {
        if (toggle) {
          toggle.hidden = true;
          toggle.setAttribute('aria-hidden', 'true');
        }
      } else {
        if (toggle) toggle.hidden = false;
        if (this.hasAttribute('expanded')) {
          if (toggle) toggle.setAttribute('aria-expanded', 'true');
          if (childrenPane) childrenPane.hidden = false;
        } else {
          if (toggle) toggle.setAttribute('aria-expanded', 'false');
          if (childrenPane) childrenPane.hidden = true;
        }
      }
      const cb = this.shadowRoot!.querySelector<HTMLElement>('iswc-checkbox');
      if (cb) {
        (cb as unknown as { checked: boolean }).checked = this.hasAttribute('selected');
        // La casilla es decorativa (aria-hidden): el iswc-checkbox se sincroniza solo
        // y vuelve a poner tabindex="0", asi que se corrige DESPUES de su sincronizacion.
        cb.setAttribute('tabindex', '-1');
      }
    }

    /**
     * El iswc-checkbox se sincroniza solo (en su conectar y en cada cambio) y siempre
     * deja tabindex="0". Como aqui la casilla es decorativa (aria-hidden), hay que
     * volver a dejarla fuera del recorrido DESPUES de que el componente la configure.
     */
    #casillaDecorativa(): void {
      const cb = this.shadowRoot!.querySelector<HTMLElement>('iswc-checkbox');
      if (!cb) return;
      if (cb.getAttribute('tabindex') !== '-1') cb.setAttribute('tabindex', '-1');
    }

    override focus() {
      // Hacer focusable el shadow host.
      super.focus();
    }
  }

  define(IswcTreeItem, 'IswcTreeItem');
})();
