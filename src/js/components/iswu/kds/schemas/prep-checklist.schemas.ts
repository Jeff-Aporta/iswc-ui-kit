// @contexto INDICE.md · src/components/kds/README.md
/**
 * prep-checklist.schemas.ts — tipos de `<iswc-prep-checklist>`.
 */

/** Un punto de preparación (un paso de la receta de un plato). */
export type PrepPoint = {
  /** El id del punto (en la base de datos, el de la fila). */
  id: string;
  /** Lo que hay que hacer (el texto del punto). */
  text: string;
  /** Si el punto ya está hecho. */
  done: boolean;
  /** El orden del punto en la receta. */
  order: number;
  /** La nota del punto (el modo de cocción, la cantidad…). */
  note?: string;
};

/** La receta de un plato (sus puntos de preparación). */
export type PrepRecipe = {
  /** El id de la receta. */
  id: string;
  /** El nombre del plato. */
  dish: string;
  /** Los puntos de la receta, en orden. */
  points: PrepPoint[];
};

/** El avance del checklist (lo que viaja en el aviso del cambio). */
export type PrepProgress = {
  /** El id de la receta. */
  recipe: string;
  /** El nombre del plato. */
  dish: string;
  /** El punto que cambió. */
  point: string;
  /** Si el punto quedó hecho (o pendiente). */
  done: boolean;
  /** Cuántos puntos están hechos. */
  doneCount: number;
  /** Cuántos puntos tiene la receta. */
  total: number;
};

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type PrepChecklistEventos = {
  /** Se cargó la receta (la base de datos del navegador). */
  'iswc-prep-checklist-load': { recipe: string; dish: string; points: number };
  /** Cambió un punto de la receta (se marcó o se desmarcó). */
  'iswc-prep-checklist-change': PrepProgress;
};
