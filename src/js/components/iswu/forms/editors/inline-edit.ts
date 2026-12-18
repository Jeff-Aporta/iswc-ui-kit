// @contexto INDICE.md · src/components/forms/inline-edit.md
import css from 'iswc:css';
import { defineTextEditor } from '../utils/text-editor-core.js';

/**
 * <iswc-inline-edit> — "Inplace" / "Inline edit".
 *
 * Muestra `value` como texto plano; clic → input (o textarea) editable;
 * Enter guarda y sale; Esc cancela y revierte; blur guarda por defecto.
 *
 * Atributos
 *   value           Texto inicial y actual (tras guardar).
 *   mode            text (default) | textarea
 *   placeholder     visible cuando value es vacío
 *   name            form-associated
 *   disabled, readonly, required
 *   cancel-on-blur  por defecto blur guarda; este flag hace que blur cancele
 *   maxlength       (solo mode=text)
 *   rows, max-rows  (solo mode=textarea)
 *   variant      ... ver CSS
 *
 * Slots
 *   display   contenido personalizado en lugar del value plano (útil para HTML
 *             como avatares, badges). Si se rellena, ese markup se muestra en
 *             modo lectura y se reemplaza por el editor al editar.
 *
 * Custom states: idle, editing, saved, cancelled
 * Eventos:
 *   iswc-edit      al entrar al modo edición
 *   iswc-save      detalle: { value, previous }
 *   iswc-cancel    detalle: { value, previous }
 *
 * Tokens CSS:
 *   --iswc-inline-edit-min-h   altura mínima del textarea (modo textarea)
 *   --iswc-inline-edit-radius
 *
 * Es el editor de texto en su contexto EN LINEA. El mismo editor, con el contexto
 * de fichero, es `<iswc-txt-edit>` (grupo 16 del plan del ecosistema): una sola
 * implementación, el contexto es el parametro.
 */
defineTextEditor({ tag: 'iswc-inline-edit', css, context: 'inline' });
