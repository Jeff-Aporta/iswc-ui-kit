// @contexto INDICE.md · src/components/files/txt-edit.md
import css from 'iswc:css';
import { defineTextEditor } from '../../../iswu/forms/utils/text-editor-core.js';

/**
 * <iswc-txt-edit> — el editor de texto en su contexto de FICHERO.
 *
 * Un `textarea` de alto completo que edita siempre el texto: el contenido inicial
 * viene de `content` (o de `src`, que se descarga), y cada cambio emite `iswc-change`.
 *
 * Atributos
 *   src       URL del texto (si no hay `content`, se descarga).
 *   content   el texto inicial (gana sobre `src`).
 *   height    alto del editor.
 *   readonly  el texto no se puede escribir.
 *
 * Eventos
 *   iswc-change   detalle: { value }
 *   iswc-load     detalle: { bytes }
 *   iswc-error    detalle: { reason }
 *
 * Es el MISMO editor que `<iswc-inline-edit>` (grupo 16 del plan del ecosistema):
 * una sola implementacion, el contexto es el parametro.
 */
defineTextEditor({ tag: 'iswc-txt-edit', css, context: 'file' });
