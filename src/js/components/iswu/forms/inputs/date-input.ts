// @contexto INDICE.md · src/components/forms/date-input.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { definePickerInput } from '../utils/picker-element.js';
import './date-field.js';
import '../pickers/date-picker.js';
import '../pickers/time-clock.js';
import css from 'iswc:css';

/**
 * <iswc-date-input> — Campo de fecha con calendario en un panel (MUI DatePicker).
 *
 * Compone <iswc-date-field> (edición por secciones) e <iswc-date-picker> (el
 * calendario) dentro de un <dialog> del top layer. Con `type="datetime"` el
 * panel suma el reloj digital y el campo pasa a editar fecha y hora.
 *
 * Atributos: label, hint, name, value (yyyy-mm-dd), min, max, required,
 *            disabled, readonly, clearable, locale, color (desktop|mobile),
 *            action-bar, placement, close-on-select, views, open-to,
 *            first-day-of-week, show-outside-days, fixed-weeks,
 *            show-week-numbers, disable-past, disable-future, disabled-dates,
 *            disabled-days, type (date|datetime)
 * Events: iswc-change, iswc-show, iswc-hide
 * Methods: show(), hide()
 */

const IswcDateInput = definePickerInput({
  tag: 'iswc-date-input',
  kind: 'date',
  css,
  fieldTag: 'iswc-date-field',
  panels: ({ host }: { host: HTMLElement }): HTMLElement[] => {
    const calendar = document.createElement('iswc-date-picker');
    calendar.dataset.role = 'date';
    calendar.setAttribute('frameless', '');
    if (host.getAttribute('type') !== 'datetime') return [calendar];
    const clock = document.createElement('iswc-time-clock');
    clock.dataset.role = 'time';
    clock.setAttribute('mode', 'digital');
    clock.setAttribute('layout', 'list');
    clock.className = 'flush';
    return [calendar, clock];
  },
});

/**
 * <iswc-date-time-input> — Alias de <iswc-date-input>: el MISMO componente con
 * el tipo `datetime` (fecha y hora). El valor es `yyyy-mm-ddTHH:mm[:ss]`.
 *
 * Atributos: los de iswc-date-input (el tipo ya viene fijado en `datetime`).
 * Events: iswc-change, iswc-show, iswc-hide
 * Methods: show(), hide()
 */
class IswcDateTimeInput extends IswcDateInput {
  static tag = 'iswc-date-time-input';

  constructor() {
    super();
    this.setAttribute('type', 'datetime');
  }
}

define(IswcDateTimeInput, true);
