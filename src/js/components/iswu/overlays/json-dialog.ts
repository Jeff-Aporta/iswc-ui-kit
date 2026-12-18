// @contexto INDICE.md · src/components/overlays/json-dialog.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { crearNodo } from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import { atributosDe, PropsElement } from '@jeff-aporta/iswc-base/core/props-element.min.mjs';
import { JsonDialogPropsSchema, JsonValidationSchema, type JsonButton, type JsonDialogoEl, type JsonDialogProps, type JsonEditorEl, type JsonValidation, type JsonDialogEvents } from './schemas.ts';
import '../layout/plans/dialog.ts';
import '../code/code.ts';
import css from 'iswc:css';

/**
 * <iswc-json-dialog> — ver y editar un documento como JSON en un diálogo. Valida mientras se escribe, para que los
 * errores se vean junto al editor y «Aplicar» solo se encienda con un JSON válido.
 *
 * Eventos: iswc-json-close, iswc-json-apply { valor } (el `normalized` del validador).
 * CSS parts: dialogo, errores, editor.
 */

const Initial: JsonDialogProps = { open: false, titulo: 'JSON', valor: '{}', readonly: true, validar: null, textClose: 'Cerrar', textCancel: 'Cancelar', textApply: 'Aplicar JSON' };

function validateJson(texto: string): JsonValidation {
  try {
    return { ok: true, errors: [], normalized: JSON.parse(texto) as unknown };
  } catch (e) {
    return { ok: false, errors: [e instanceof Error ? e.message : String(e)], normalized: undefined };
  }
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = /* html */ `
  <iswc-dialog class="dialogo" part="dialogo" backdrop-variant="basic">
    <iswc-callout class="errores" part="errores" color="warning" role="alert" hidden><ul></ul></iswc-callout>
    <iswc-code class="editor" part="editor" data-language="json" placeholder="{}"></iswc-code>
    <iswc-button class="cerrar" slot="footer" variant="plain"></iswc-button>
    <iswc-button class="aplicar" slot="footer" variant="filled" color="brand"></iswc-button>
  </iswc-dialog>
`;

class IswcJsonDialog extends PropsElement<JsonDialogProps> {
  static override tag = 'iswc-json-dialog';
  declare static events: JsonDialogEvents;
  static override css = css;
  static override deps = ['iswc-callout', 'iswc-button'];
  static override observed = atributosDe(Initial);

  #dialogo: JsonDialogoEl;
  #errores: HTMLElement;
  #editor: JsonEditorEl;
  #cerrar: HTMLElement;
  #aplicar: JsonButton;
  /** Texto en edición: se toma de `valor` solo al abrir. Si se refrescara en cada sincronización, una edición a medias se perdería. */
  #texto = '';
  #validation: JsonValidation = { ok: false, errors: [], normalized: undefined };

  constructor() {
    super(Initial, JsonDialogPropsSchema.partial());
    const shadow = this.shadowRoot!;
    shadow.appendChild(TEMPLATE.content.cloneNode(true));
    this.#dialogo = shadow.querySelector<JsonDialogoEl>('.dialogo')!;
    this.#errores = shadow.querySelector<HTMLElement>('.errores')!;
    this.#editor = shadow.querySelector<JsonEditorEl>('.editor')!;
    this.#cerrar = shadow.querySelector<HTMLElement>('.cerrar')!;
    this.#aplicar = shadow.querySelector<JsonButton>('.aplicar')!;
    const cerrar = (): void => { emit(this, 'iswc-json-close'); };
    this.#dialogo.addEventListener('iswc-hide', cerrar);
    this.#cerrar.addEventListener('iswc-click', cerrar);
    this.#aplicar.addEventListener('iswc-click', () => { emit(this, 'iswc-json-apply', { valor: this.#validation.normalized }); });
    // Solo se toca el pie y los errores, nunca el editor: reescribirlo en cada tecla perdería el cursor.
    this.#editor.addEventListener('iswc-input', () => {
      this.#texto = this.#editor.value;
      this.#validar();
    });
  }

  /** Pasa el texto por el validador (el del consumidor es dato externo: se parsea) y muestra sus errores. */
  #validar(): void {
    const r = JsonValidationSchema.safeParse((this.props.validar ?? validateJson)(this.#texto));
    this.#validation = r.success ? r.data : { ok: false, errors: ['El validador devolvió una respuesta inválida.'], normalized: undefined };
    const { errors } = this.#validation;
    this.#errores.hidden = errors.length === 0;
    this.#errores.querySelector('ul')!.replaceChildren(...errors.map((e) => crearNodo('li', {}, e)));
    this.#aplicar.disabled = this.props.readonly || !this.#validation.ok;
  }

  protected override pintar(previos: JsonDialogProps): void {
    const { open, titulo, valor, readonly, textClose, textCancel, textApply } = this.props;
    if (open && (!previos.open || !this.#texto)) {
      this.#texto = valor;
      this.#editor.value = valor;
    }
    this.#dialogo.setAttribute('label', titulo);
    this.#dialogo.toggleAttribute('open', open);
    this.#editor.toggleAttribute('readonly', readonly);
    this.#cerrar.textContent = readonly ? textClose : textCancel;
    this.#aplicar.textContent = textApply;
    this.#aplicar.hidden = readonly;
    if (open) this.#validar();
  }
}

define(IswcJsonDialog, 'IswcJsonDialog');
