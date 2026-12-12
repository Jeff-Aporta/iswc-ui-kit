// @contexto INDICE.md · src/components/navigation/README.md
/**
 * tree-view.schemas.ts — tipos de `<iswc-tree-view>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase. */
export type TreeViewEventos = {
  'iswc-tree-view-move': { id: string; etiqueta: string; from: string | null; to: string; estado: string | null };
  'iswc-tree-view-state': { id: string; etiqueta: string; estado: string | null; anterior: string | null };
};
