// @contexto INDICE.md · src/components/files/README.md
/**
 * despachador.ts — el motor UNICO de las dos puertas de la familia de ficheros.
 *
 * `iswc-file-view` (ver) e `iswc-file-edit` (editar) son la misma pieza con distinto modo:
 * eligen la hoja interna segun el tipo del archivo (MIME, nombre o extension) y la montan en su `stage`.
 * Las hojas por tipo (txt, csv, docx, pptx y el visor de PDF) son piezas INTERNAS del despachador:
 * se cargan bajo demanda y no son componentes publicos del plugin.
 */
import { emit, IswcElement } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { setOptionalAttr } from '@jeff-aporta/iswc-base/core/attrs.min.mjs';
import { setStringAttr } from '@jeff-aporta/iswc-base/core/attrs-basics.min.mjs';
import { pintarEstado, sincronizarAlto } from './file-estado.js';
import { resolveDispatch } from './mime-map.js';

/** Atributos que observan las dos puertas. */
export const OBSERVED_DESPACHADOR: readonly string[] = ['src', 'content', 'type', 'name', 'height'];

/** Lo que cambia entre las dos puertas: el mensaje del tipo no soportado y los eventos que se reenvian. */
const MODOS: Record<'view' | 'edit', { noSoportado: string; eventos: readonly string[] }> = {
  view: { noSoportado: 'Tipo de archivo no soportado', eventos: ['iswc-load', 'iswc-error'] },
  edit: { noSoportado: 'Este tipo de archivo no admite edición en el kit', eventos: ['iswc-load', 'iswc-error', 'iswc-change'] },
};

/** Las hojas internas del despachador: se cargan solo cuando el tipo del archivo las pide. */
const HOJAS: Record<string, () => Promise<unknown>> = {
  'iswc-txt-view': () => import('../txt-view.js'),
  'iswc-txt-edit': () => import('../txt-edit.js'),
  'iswc-csv-view': () => import('../csv-view.js'),
  'iswc-csv-edit': () => import('../csv-edit.js'),
  'iswc-docx-view': () => import('../docx-view.js'),
  'iswc-pptx-view': () => import('../pptx-view.js'),
  'iswc-pdf-viewer': () => import('../../overlays/pdf-viewer.js'),
};

/**
 * Base de las dos puertas: el motor del despacho (elegir la hoja interna y montarla).
 * El tag concreto (`iswc-file-view` o `iswc-file-edit`) fija el modo con `static modo`.
 */
export class IswcDespachador extends IswcElement {
  /** Modo de la puerta: `view` (ver) o `edit` (editar). Lo fija el tag. */
  static modo: 'view' | 'edit' = 'view';

  static override observed = OBSERVED_DESPACHADOR;

  #stage!: HTMLElement;
  #gen = 0;

  constructor() {
    super();
    const shadow = this.shadowRoot!;
    shadow.innerHTML = `<div class="root" part="root"><div class="stage" part="stage"></div></div>`;
    this.#stage = shadow.querySelector('.stage')!;
  }

  override onConnected() { sincronizarAlto(this); this.#montar(); }
  override onAttributeChanged() { sincronizarAlto(this); this.#montar(); }

  get src() { return this.getAttribute('src'); }
  set src(v) { setOptionalAttr(this, 'src', v); }
  get content() { return this.getAttribute('content') ?? ''; }
  set content(v) { setStringAttr(this, 'content', v); }
  get type() { return this.getAttribute('type') ?? ''; }
  set type(v) { setStringAttr(this, 'type', v); }
  get name() { return this.getAttribute('name') ?? ''; }
  set name(v) { setStringAttr(this, 'name', v); }

  /** El modo de esta puerta (lo fija el tag). */
  get modo(): 'view' | 'edit' { return (this.constructor as typeof IswcDespachador).modo; }

  async #montar(): Promise<void> {
    const gen = ++this.#gen;
    const modo = this.modo;
    const d = resolveDispatch({
      type: this.getAttribute('type'),
      name: this.getAttribute('name'),
      src: this.getAttribute('src'),
      mode: modo,
    });
    this.#stage.replaceChildren();
    if (d.unsupported || !d.tag) {
      pintarEstado(this.#stage, MODOS[modo].noSoportado, 'error');
      emit(this, 'iswc-error', { reason: 'unsupported', kind: d.kind });
      return;
    }
    const hoja = HOJAS[d.tag];
    if (hoja) await hoja();
    if (gen !== this.#gen) return;
    await customElements.whenDefined(d.tag);
    if (gen !== this.#gen) return;
    const el = document.createElement(d.tag);
    const src = this.getAttribute('src');
    const content = this.getAttribute('content');
    const height = this.getAttribute('height');
    if (src) el.setAttribute('src', src);
    if (content != null && content !== '') el.setAttribute('content', content);
    if (height) el.setAttribute('height', height);
    for (const nombre of MODOS[modo].eventos) {
      el.addEventListener(nombre, (ev) => emit(this, nombre, (ev as CustomEvent).detail));
    }
    this.#stage.append(el);
    emit(this, 'iswc-dispatch', { tag: d.tag, kind: d.kind, mode: modo });
  }
}
