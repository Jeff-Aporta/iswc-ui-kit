// @contexto INDICE.md · src/components/feedback/popconfirm.md
import { define, emit } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcDialog } from '../layout/dialog.js';
import css from 'iswc:css';
import type { PopconfirmEventos } from './schemas/popconfirm.schemas.js';

/**
 * <iswc-popconfirm> — ALIAS de `<iswc-dialog>` en modo confirmación.
 *
 * Grupo 9 del plan del ecosistema (11-dic-2026): las confirmaciones son UNA
 * pieza. La implementación vive en `<iswc-dialog mode="confirm">` (mensaje,
 * botones de aceptar y cancelar, verificación de texto); este tag solo la
 * llama y traduce los nombres viejos. No hay una segunda implementación.
 *
 *   <iswc-button id="trigger">Borrar</iswc-button>
 *   <iswc-popconfirm for="trigger" message="¿Seguro?" color="danger" confirm-label="Sí, borrar"></iswc-popconfirm>
 *
 * Cambio de contrato (11-dic-2026): la confirmación ya no es un globo anclado
 * al disparador, es el diálogo de confirmación. `placement` y `hide-arrow` se
 * aceptan y se ignoran. El alias se retira el 11-dic-2027.
 *
 * Atributos
 *   for           string — id del trigger element.
 *   message       string — texto principal.
 *   open          boolean — controlado.
 *   color         brand | danger | … — color del botón de aceptar por defecto (default brand).
 *   confirm-label texto del botón de aceptar por defecto (default "Aceptar").
 *   cancel-label  texto del botón de cancelar por defecto (default "Cancelar").
 *   placement     Ignorado (se acepta por compatibilidad): el diálogo no se ancla.
 *   hide-arrow    Ignorado (se acepta por compatibilidad).
 *
 * Slots
 *   message — contenido rico en vez del atributo message.
 *   confirm — sustituye el botón de aceptar; su click confirma.
 *   cancel  — sustituye el botón de cancelar; su click cancela.
 *
 * Eventos (los del diálogo, más los nombres viejos)
 *   iswc-dialog-confirm / iswc-dialog-cancel  detail: { trigger }
 *   iswc-popconfirm-show / iswc-popconfirm-hide      detail: { trigger }
 *   iswc-popconfirm-confirm / iswc-popconfirm-cancel detail: { trigger }
 */
export class IswcPopconfirm extends IswcDialog {
  static override tag = 'iswc-popconfirm';
  declare static events: PopconfirmEventos;
  static override css = css;
  /** El alias ES la confirmación: no hace falta poner `mode`. */
  static override modoPorDefecto = 'confirm';

  static override observed = [...IswcDialog.observed, 'placement', 'hide-arrow'];

  override onConnected(): void {
    super.onConnected();
    this.addEventListener('iswc-show', this.#onShow);
    this.addEventListener('iswc-after-hide', this.#onHide);
    this.addEventListener('iswc-dialog-confirm', this.#onConfirm);
    this.addEventListener('iswc-dialog-cancel', this.#onCancel);
  }

  override onDisconnected(): void {
    this.removeEventListener('iswc-show', this.#onShow);
    this.removeEventListener('iswc-after-hide', this.#onHide);
    this.removeEventListener('iswc-dialog-confirm', this.#onConfirm);
    this.removeEventListener('iswc-dialog-cancel', this.#onCancel);
    super.onDisconnected();
  }

  #onShow = (): void => {
    emit(this, 'iswc-popconfirm-show', { trigger: this.trigger });
  };

  #onHide = (): void => {
    emit(this, 'iswc-popconfirm-hide', { trigger: this.trigger });
  };

  #onConfirm = (): void => {
    emit(this, 'iswc-popconfirm-confirm', { trigger: this.trigger });
  };

  #onCancel = (): void => {
    emit(this, 'iswc-popconfirm-cancel', { trigger: this.trigger });
  };
}

define(IswcPopconfirm, 'IswcPopconfirm');
