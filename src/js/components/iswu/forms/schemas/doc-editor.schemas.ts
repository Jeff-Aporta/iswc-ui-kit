// @contexto INDICE.md · src/components/forms/README.md
/**
 * doc-editor.schemas.ts — tipos de `<iswc-doc-editor>`.
 */

/** Un bloque del documento (modo `bloques`). */
export type Bloque = { id: string; type: string; text: string; checked: boolean };

/** El modo del editor: `bloques` (por defecto) o `markdown`. */
export type ModoEditor = 'bloques' | 'markdown';

/**
 * Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts.
 *
 * `iswc-change` lleva siempre los tres campos: en modo `bloques`, `blocks` es el array de bloques y
 * `value` su JSON; en modo `markdown`, `blocks` va vacío y `value` es el texto markdown.
 */
export type DocEditorEventos = {
  'iswc-focus': { id: string };
  'iswc-change': { mode: ModoEditor; blocks: Bloque[]; value: string };
};
