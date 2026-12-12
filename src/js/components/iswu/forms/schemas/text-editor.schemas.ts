// @contexto INDICE.md · src/components/forms/README.md
/**
 * text-editor.schemas.ts — tipos del EDITOR DE TEXTO (la pieza que `iswc-inline-edit` e
 * `iswc-txt-edit` parametrizan por contexto).
 */

/** Las opciones de la fabrica: el tag, su hoja y el contexto que edita. */
export type TextEditorOpts = { tag: string; css: string; context: 'inline' | 'file' };

/** Los eventos del editor de texto: los del contexto en linea y los del contexto de fichero. */
export type TextEditorEventos = { 'iswc-edit': Record<string, never>; 'iswc-save': { value: string; previous: string | null }; 'iswc-cancel': { value: string; previous: string | null }; 'iswc-change': { value: string }; 'iswc-load': { bytes: number }; 'iswc-error': { reason: string } };
