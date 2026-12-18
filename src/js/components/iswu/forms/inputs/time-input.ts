// @contexto INDICE.md · src/components/forms/time-input.md
import { definePickerInput } from '../utils/picker-element.js';
import './time-field.js';
import '../pickers/time-clock.js';
import css from 'iswc:css';

/**
 * <iswc-time-input> — Campo de hora con panel (MUI TimePicker).
 *
 * `panel` elige la superficie: columnas digitales (por defecto, como el picker
 * de escritorio de MUI), lista simple o reloj analógico.
 *
 * Atributos: label, hint, name, value (HH:mm[:ss]), min, max, required,
 *            disabled, readonly, clearable, locale, ampm, hour24, seconds,
 *            panel (sections|list|clock), minutes-step, step, color,
 *            action-bar, placement, close-on-select
 * Events: iswc-change, iswc-show, iswc-hide
 * Methods: show(), hide()
 */

definePickerInput({
  tag: 'iswc-time-input',
  kind: 'time',
  css,
  fieldTag: 'iswc-time-field',
  panels: ({ host }: { host: HTMLElement }): HTMLElement[] => {
    const mode = host.getAttribute('panel') || 'sections';
    const clock = document.createElement('iswc-time-clock');
    clock.dataset.role = 'time';
    if (mode === 'clock') {
      clock.setAttribute('mode', 'analog');
      return [clock];
    }
    clock.setAttribute('mode', 'digital');
    clock.setAttribute('layout', mode === 'list' ? 'list' : 'sections');
    return [clock];
  },
});
