// @contexto INDICE.md · src/components/forms/date-field.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { defineDateField } from '../utils/date-field-element.js';
import css from 'iswc:css';

/**
 * <iswc-date-field> — Campo de fecha editable por secciones (MUI DateField).
 *
 * Cada sección (día, mes, año, en el orden del locale) es un spinbutton:
 * flechas para subir/bajar, dígitos para teclear, izquierda/derecha para
 * saltar, Retroceso para vaciar. No usa <input type=date>.
 *
 * Atributos: label, hint, name, value (yyyy-mm-dd), min, max, required,
 *            disabled, readonly, clearable, locale, invalid,
 *            type (date|datetime: solo día o fecha y hora)
 * Slots: start, end
 * Events: iswc-change, iswc-input
 */

const IswcDateField = defineDateField({
  tag: 'iswc-date-field',
  kind: 'date',
  css,
});

/**
 * <iswc-date-time-field> — Alias de <iswc-date-field>: el MISMO editor por
 * secciones con el tipo `datetime` (fecha y hora). El valor es `yyyy-mm-ddTHH:mm[:ss]`.
 *
 * Atributos: los de iswc-date-field (el tipo ya viene fijado en `datetime`).
 * Slots: start, end
 * Events: iswc-change, iswc-input
 */
class IswcDateTimeField extends IswcDateField {
  static tag = 'iswc-date-time-field';

  constructor() {
    super();
    this.setAttribute('type', 'datetime');
  }
}

define(IswcDateTimeField, true);
