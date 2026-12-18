// @contexto INDICE.md · src/components/navigation/README.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import './tree.js';
import '../feedback/tag.ts';
import css from 'iswc:css';
import { type TreeViewEvents } from './schemas.ts';

/**
 * <iswc-tree-view> — la jerarquía con arrastre entre ramas y estado por nodo (datos en DER navegador).
 *
 * Es la ampliación de `<iswc-tree>`: el arrastre, la jerarquía, la expansión y el teclado son los del
 * árbol (UNA sola implementación); esta pieza añade el ESTADO por nodo (la mesa conserva el suyo al
 * cambiar de sector) y guarda la jerarquía (que sector tiene cada mesa) en la base de datos del
 * navegador (motor de DER, por CDN con el SHA pinado).
 *
 *   <iswc-tree-view base="salon">
 *     <iswc-tree-item id="terraza" data-tipo="sector">Terraza
 *       <iswc-tree-item id="m1" data-tipo="mesa" data-estado="ocupada">Mesa 1</iswc-tree-item>
 *     </iswc-tree-item>
 *   </iswc-tree-view>
 *
 * Atributos <iswc-tree-view>
 *   base       nombre de la base DER donde se guarda (por defecto 'iswc-tree-view').
 *   selection  modo de selección del árbol (none | single | leaf | multiple).
 *
 * Atributos <iswc-tree-item> (los que usa esta pieza)
 *   id          identificador del nodo (obligatorio: es la clave en la base).
 *   data-tipo   tipo del nodo ('sector', 'mesa'…).
 *   data-estado estado del nodo (la mesa ocupada, reservada, libre…). Viaja con el nodo.
 *
 * Eventos
 *   iswc-tree-view-move   detail: { id, etiqueta, from, to, estado } — el nodo cambió de rama.
 *   iswc-tree-view-state  detail: { id, etiqueta, estado, anterior } — cambió el estado del nodo.
 *
 * CSS Parts
 *   iswc-tree-view: ::part(base) ::part(tree)
 */
(() => {
  registrarTerminos('es', {
    treeView: 'Jerarquía',
    emptyState: 'Sin estado',
  });

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la pagina lo resuelve por CDN. */
  const SPECIFIER_DER = '@der/navegador';

  /** La entidad de los nodos (la misma que siembra la pagina de prueba). */
  const ENTITY_NODES = {
    plural: 'nodos',
    singular: 'nodo',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        etiqueta: { type: 'string', length: 80 },
        tipo: { type: 'string', length: 20 },
        padre: { type: 'string', length: 40 },
        orden: { type: 'int' },
        estado: { type: 'string', length: 20 },
      },
    },
  };

  /** Lo mínimo del motor de DER que usa esta pieza (el motor de navegador). */
type Engine = { abrir(): Promise<void>; listar(plural: string): Promise<Record<string, unknown>[]>; insertar(plural: string, fila: Record<string, unknown>): Promise<Record<string, unknown>>; actualizar(plural: string, id: string, cambios: Record<string, unknown>): Promise<Record<string, unknown> | null>; };

type Nodo = { id: string; etiqueta: string; tipo: string; padre: string | null; orden: number; estado: string | null; };

  const Template = document.createElement('template');
  Template.innerHTML = /* html */ `
    <div class="base" part="base">
      <iswc-tree part="tree" selection="single" reorderable allow-nesting></iswc-tree>
    </div>
  `;

  class IswcTreeView extends IswcReactive {
    static tag = 'iswc-tree-view';
    declare static events: TreeViewEvents;
    static css = css;

    /** La base de datos (el namespace del motor de DER). */
    @prop({ type: 'str' }) accessor base = 'iswc-tree-view';

    /** El modo de seleccion del árbol. */
    @prop({ type: 'str', enum: ['none', 'single', 'leaf', 'multiple'] }) accessor selection = 'single';

    #arbol!: HTMLElement;
    #motor: Engine | null = null;
    /** Las filas de la base (la jerarquía y el estado). */
    #filas = new Map<string, Nodo>();
    /** La etiqueta legible de cada nodo (para los eventos). */
    #etiquetas = new Map<string, string>();
    /** El padre de cada nodo (para saber de dónde a dónde se movió). */
    #parents = new Map<string, string | null>();

    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.appendChild(Template.content.cloneNode(true));
      this.#arbol = shadow.querySelector<HTMLElement>('iswc-tree')!;
      this.#arbol.addEventListener('iswc-tree-reorder', this.#onReorder);
    }

    override onConnected(): void {
      this.#arbol.setAttribute('selection', this.selection);
      void this.#arrancar();
    }

    override onDisconnected(): void {
      this.#motor = null;
    }

    /** El modo de seleccion se refleja en el arbol. */
    @watch('selection') onChangeSelection(anterior: string, ahora: string): void {
      if (anterior === ahora) return;
      this.#arbol.setAttribute('selection', ahora);
    }

    /** Los nodos que hay ahora mismo (el modelo en memoria). */
    get nodos(): Nodo[] {
      return [...this.#filas.values()].map((n) => ({ ...n }));
    }

    /** El estado de un nodo (null si no tiene). */
    /**
     * @deprecated Renombrado a `ofState` (migración de idioma, 11-dic-2026).
     * Se retira tras la Ola 6: no usar en código nuevo.
     */
    get ofState(): typeof this.ofState {
      return this.ofState.bind(this);
    }

    /**
     * @deprecated Renombrado a `ofState` (migración de idioma, 11-dic-2026).
     * Se retira tras la Ola 6: no usar en código nuevo.
     */
    get estadoDe(): typeof this.ofState {
      return this.ofState.bind(this);
    }

    ofState(id: string): string | null {
      return this.#filas.get(id)?.estado ?? null;
    }

    /** Cambia el estado de un nodo y lo guarda (viaja con el nodo cuando se mueve). */
    async setEstado(id: string, estado: string | null): Promise<void> {
      const fila = this.#filas.get(id);
      if (!fila) return;
      const anterior = fila.estado;
      if (anterior === estado) return;
      fila.estado = estado;
      const item = this.#itemOf(id);
      if (item) this.#paintState(item, estado);
      await this.#guardar(fila);
      emit(this, 'iswc-tree-view-state', { id, etiqueta: fila.etiqueta, estado, anterior });
    }

    // ---- arranque y datos ----

    async #arrancar(): Promise<void> {
      const motor = await this.#abrirMotor();
      this.#motor = motor;
      const guardadas = motor ? await motor.listar(ENTITY_NODES.plural) : [];
      if (guardadas.length) {
        this.#filas = new Map(guardadas.map((f) => [String(f['id']), this.#RowNode(f)]));
        this.#pintar();
        return;
      }
      const ofAuthor = this.#readAuthor();
      for (const nodo of ofAuthor) await this.#guardar(nodo);
      this.#filas = new Map(ofAuthor.map((n) => [n.id, n]));
      this.#pintar();
    }

    async #abrirMotor(): Promise<Engine | null> {
      try {
        const mod = (await import(SPECIFIER_DER)) as { crearMotorNavegador?: (opciones: unknown) => Engine };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTITY_NODES] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** Los nodos que declara el autor en el light DOM (la fuente inicial). */
    #readAuthor(): Nodo[] {
      const items = [...this.querySelectorAll<HTMLElement>('iswc-tree-item')];
      const nodos: Nodo[] = [];
      items.forEach((item, indice) => {
        const etiqueta = this.#textOf(item);
        const id = item.getAttribute('id') ?? `${indice}-${etiqueta.replace(/\s+/g, '-').toLowerCase()}`;
        const parentNode = item.parentElement;
        const parentItem = parentNode?.tagName?.toLowerCase() === 'iswc-tree-item' ? (parentNode as HTMLElement) : null;
        const padre = parentItem ? (parentItem.getAttribute('id') ?? '') : null;
        nodos.push({
          id,
          etiqueta,
          tipo: item.getAttribute('data-tipo') ?? '',
          padre: padre && padre !== '' ? padre : null,
          orden: nodos.filter((n) => n.padre === (padre && padre !== '' ? padre : null)).length,
          estado: item.getAttribute('data-estado'),
        });
      });
      return nodos;
    }

    /** El texto del nodo (la etiqueta; la pastilla de estado no cuenta). */
    #textOf(item: HTMLElement): string {
      const etiqueta = item.getAttribute('data-etiqueta');
      if (etiqueta) return etiqueta;
      const partes: string[] = [];
      for (const nodo of item.childNodes) {
        if (nodo.nodeType === Node.TEXT_NODE) partes.push(nodo.textContent ?? '');
      }
      return partes.join(' ').trim();
    }

    #RowNode(fila: Record<string, unknown>): Nodo {
      return {
        id: String(fila['id'] ?? ''),
        etiqueta: String(fila['etiqueta'] ?? ''),
        tipo: String(fila['tipo'] ?? ''),
        padre: fila['padre'] == null || fila['padre'] === '' ? null : String(fila['padre']),
        orden: typeof fila['orden'] === 'number' ? fila['orden'] : 0,
        estado: fila['estado'] == null || fila['estado'] === '' ? null : String(fila['estado']),
      };
    }

    #NodeRow(nodo: Nodo): Record<string, unknown> {
      return {
        id: nodo.id,
        etiqueta: nodo.etiqueta,
        tipo: nodo.tipo,
        padre: nodo.padre,
        orden: nodo.orden,
        estado: nodo.estado,
      };
    }

    async #guardar(nodo: Nodo): Promise<void> {
      if (!this.#motor) return;
      try {
        const guardado = await this.#motor.actualizar(ENTITY_NODES.plural, nodo.id, this.#NodeRow(nodo));
        if (!guardado) await this.#motor.insertar(ENTITY_NODES.plural, this.#NodeRow(nodo));
      } catch {
        /* el motor puede estar cerrado: el estado sigue en memoria */
      }
    }

    // ---- pintado ----

    /** Los hijos de un nodo (en orden). */
    #childrenOf(padre: string | null): Nodo[] {
      return [...this.#filas.values()].filter((n) => n.padre === padre).sort((a, b) => a.orden - b.orden);
    }

    /** Pinta el árbol: los nodos se crean (o se reutilizan) dentro del `<iswc-tree>`. */
    #pintar(): void {
      this.#arbol.replaceChildren();
      this.#parents.clear();
      for (const nodo of this.#childrenOf(null)) this.#colgar(nodo, this.#arbol);
      this.#arbol.setAttribute('selection', this.selection);
    }

    #colgar(nodo: Nodo, padre: HTMLElement): void {
      const item = document.createElement('iswc-tree-item');
      item.setAttribute('id', nodo.id);
      item.setAttribute('data-tipo', nodo.tipo);
      item.setAttribute('data-etiqueta', nodo.etiqueta);
      item.appendChild(document.createTextNode(nodo.etiqueta));
      this.#paintState(item, nodo.estado);
      if (nodo.tipo === 'sector') item.setAttribute('expanded', '');
      this.#etiquetas.set(nodo.id, nodo.etiqueta);
      this.#parents.set(nodo.id, nodo.padre);
      padre.appendChild(item);
      for (const hijo of this.#childrenOf(nodo.id)) this.#colgar(hijo, item);
    }

    /** La pastilla del estado (viaja con el nodo: no se pierde al moverlo). */
    #paintState(item: HTMLElement, estado: string | null): void {
      let chip = item.querySelector<HTMLElement>('iswc-tag');
      if (!estado) {
        chip?.remove();
        item.removeAttribute('data-estado');
        return;
      }
      item.setAttribute('data-estado', estado);
      if (!chip) {
        chip = document.createElement('iswc-tag');
        chip.setAttribute('pill', '');
        item.appendChild(chip);
      }
      if (chip.textContent !== estado) chip.textContent = estado;
    }

    /** El item de un nodo (por id). */
    #itemOf(id: string): HTMLElement | null {
      return this.#arbol.querySelector<HTMLElement>(`iswc-tree-item[id="${id}"]`);
    }

    // ---- movimiento (lo hace el árbol: aquí se guarda y se avisa) ----

    /**
     * El árbol ha movido un nodo (su propio arrastre). Aquí se guarda la jerarquía nueva y se avisa.
     */
    #onReorder = (): void => {
      const nodos = this.#TreeRead();
      const movidos: { id: string; from: string | null; to: string | null }[] = [];
      for (const nodo of nodos) {
        const antes = this.#parents.get(nodo.id) ?? null;
        if (antes === nodo.padre) continue;
        this.#parents.set(nodo.id, nodo.padre);
        movidos.push({ id: nodo.id, from: antes, to: nodo.padre });
      }
      for (const nodo of nodos) {
        const fila = this.#filas.get(nodo.id);
        if (!fila) continue;
        fila.padre = nodo.padre;
        fila.orden = nodo.orden;
        void this.#guardar(fila);
      }
      for (const movido of movidos) {
        const fila = this.#filas.get(movido.id);
        if (!fila) continue;
        emit(this, 'iswc-tree-view-move', {
          id: movido.id,
          etiqueta: fila.etiqueta,
          from: movido.from,
          to: movido.to ?? '',
          estado: fila.estado,
        });
      }
    };

    /** La jerarquía que hay ahora mismo en el árbol (tras un movimiento). */
    #TreeRead(): Nodo[] {
      const salida: Nodo[] = [];
      const caminar = (padre: HTMLElement, padreId: string | null): void => {
        const hijos = [...padre.children].filter((c: Element) => c.tagName?.toLowerCase() === 'iswc-tree-item') as HTMLElement[];
        hijos.forEach((item, indice) => {
          const id = item.getAttribute('id') ?? '';
          const fila = this.#filas.get(id);
          const etiqueta = this.#etiquetas.get(id) ?? this.#textOf(item);
          salida.push({
            id,
            etiqueta,
            tipo: item.getAttribute('data-tipo') ?? fila?.tipo ?? '',
            padre: padreId,
            orden: indice,
            estado: item.getAttribute('data-estado') ?? fila?.estado ?? null,
          });
          caminar(item, id);
        });
      };
      caminar(this.#arbol, null);
      return salida;
    }
  }

  define(IswcTreeView, 'IswcTreeView');
})();
