// @contexto INDICE.md · src/components/feedback/confirm-modal.md
import { define, emit } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcDialog } from '../layout/dialog.js';
import css from 'iswc:css';
import type { ConfirmModalEventos } from './schemas/confirm-modal.schemas.js';

/**
 * <iswc-confirm-modal> — ALIAS de `<iswc-dialog>` en modo confirmación.
 *
 * Grupo 9 del plan del ecosistema (11-dic-2026): las confirmaciones son UNA
 * pieza. La implementación vive en `<iswc-dialog mode="confirm">` (mensaje,
 * botones de aceptar y cancelar, verificación de texto); este tag solo la
 * llama y traduce los nombres viejos. No hay una segunda implementación.
 *
 *   <iswc-button id="del">Borrar</iswc-button>
 *   <iswc-confirm-modal for="del" heading="Eliminar registro" message="¿Seguro?">
 *     <iswc-button slot="confirm" color="danger">Sí, eliminar</iswc-button>
 *     <iswc-button slot="cancel">Cancelar</iswc-button>
 *   </iswc-confirm-modal>
 *
 * Puente (11-dic-2026): el alias se retira el 11-dic-2027.Mientras viva,
 * `heading` es el `label` del diálogo y los eventos viejos se siguen
 * emitiendo; lo nuevo es `<iswc-dialog mode="confirm">`.
 *
 * Atributos
 *   for       string  — id del trigger element (abre el modal al click).
 *   heading   string  — título del modal (el `label` del diálogo).
 *   message   string  — texto principal.
 *   open      boolean — controlado.
 *   color         brand | danger | … — color del botón de aceptar por defecto (default brand).
 *   confirm-label texto del botón de aceptar por defecto (default "Aceptar").
 *   cancel-label  texto del botón de cancelar por defecto (default "Cancelar").
 *
 * Slots
 *   message — contenido rico en vez del atributo message.
 *   confirm — botón de confirmación (default "Aceptar").
 *   cancel  — botón de cancelar (default "Cancelar").
 *
 * Eventos (los del diálogo, más los nombres viejos)
 *   iswc-dialog-confirm / iswc-dialog-cancel  detail: { trigger }
 *   iswc-confirm-show / iswc-confirm-hide      detail: { trigger }
 *   iswc-confirm-confirm / iswc-confirm-cancel detail: { trigger }
 */
export class IswcConfirmModal extends IswcDialog {
  static override tag = 'iswc-confirm-modal';
  declare static events: ConfirmModalEventos;
  static override css = css;
  /** El alias ES la confirmación: no hace falta poner `mode`. */
  static override modoPorDefecto = 'confirm';

  static override observed = [...IswcDialog.observed, 'heading'];

  override onConnected(): void {
    super.onConnected();
    this.#syncHeading();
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

  override onAttributeChanged(name: string, oldVal: string | null, newVal: string | null): void {
    super.onAttributeChanged(name, oldVal, newVal);
    if (name === 'heading') this.#syncHeading();
  }

  /** `heading` es el nombre viejo de `label`: el alias lo traduce. */
  #syncHeading(): void {
    const heading = this.getAttribute('heading');
    if (heading === null) return;
    if (this.getAttribute('label') === null) this.label = heading;
  }

  #onShow = (): void => {
    emit(this, 'iswc-confirm-show', { trigger: this.trigger });
  };

  #onHide = (): void => {
    emit(this, 'iswc-confirm-hide', { trigger: this.trigger });
  };

  #onConfirm = (): void => {
    emit(this, 'iswc-confirm-confirm', { trigger: this.trigger });
  };

  #onCancel = (): void => {
    emit(this, 'iswc-confirm-cancel', { trigger: this.trigger });
  };
}

define(IswcConfirmModal, 'IswcConfirmModal');
