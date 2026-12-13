// @contexto INDICE.md · src/js/components/iswu/catalog/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/catalog`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */


/**
 * catalog-grid.schemas.ts — tipos de `<iswc-catalog-grid>`.
 */

/** Un producto del catálogo. */
export type ProductoCatalogo = {
  /** Identificador estable del producto (lo usa la lista para no perder el DOM al filtrar). */
  id: string;
  /** El nombre del producto. */
  nombre: string;
  /** La categoría a la que pertenece (la agrupa la grilla). */
  categoria: string;
  /** El precio (un número). */
  precio: number;
  /** `false` cuando el producto está agotado: se marca y no se puede elegir. */
  disponible: boolean;
  /** La descripción (opcional). */
  descripcion?: string;
  /** La imagen (opcional). */
  imagen?: string;
  /** La moneda del precio (opcional; si no, la del componente). */
  moneda?: string;
};

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type CatalogGridEventos = {
  /** El filtro cambió (el texto o la categoría). */
  'iswc-catalog-filter': { search: string; category: string; count: number };
  /** Se eligió un producto. */
  'iswc-catalog-pick': { id: string; producto: ProductoCatalogo };
};
