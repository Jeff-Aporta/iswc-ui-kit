// @contexto INDICE.md · src/js/components/iswu/locales/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/locales`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import { z } from 'zod';

/**
 * branch-selector.schemas.ts — los tipos de `<iswc-branch-selector>`.
 */

/** Los tipos de nodo de la jerarquía: la cadena, la zona y el local. */
export const TIPOS_LOCAL = ['cadena', 'zona', 'local'] as const;

/**
 * Un nodo de la jerarquía de locales: la cadena, la zona o el local.
 * `padreId` es el id del padre (la zona de la cadena, el local de la zona).
 */
const LocalSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  /** El tipo de nodo (cadena, zona o local). */
  tipo: z.enum(TIPOS_LOCAL),
  /** El id del padre en la jerarquía (cadena → zona → local). */
  padreId: z.string().optional(),
  /** El código del local (la sucursal). */
  codigo: z.string().optional(),
  /** El estado del local (activo, inactivo). */
  estado: z.string().optional(),
  /** Qué datos cambian al activar este nodo. */
  alcance: z.string().optional(),
  /** El detalle del alcance (nº de locales, módulos…). */
  datos: z.string().optional(),
});
export type Local = z.infer<typeof LocalSchema>;

/** Detalle de `iswc-branch-change`: el nodo elegido, su camino y su alcance. */
const BranchChangeDetailSchema = z.object({
  /** El id del nodo elegido. */
  id: z.string(),
  /** El tipo del nodo elegido (cadena, zona o local). */
  tipo: z.enum(TIPOS_LOCAL),
  /** El nombre del nodo elegido. */
  nombre: z.string(),
  /** Los nombres del camino (raíz → nodo). */
  jerarquia: z.array(z.string()),
  /** Qué datos cambian al activar el nodo. */
  alcance: z.string(),
  /** El detalle del alcance. */
  datos: z.string().optional(),
});
export type BranchChangeDetail = z.infer<typeof BranchChangeDetailSchema>;

/** Los eventos del componente (HOW-6): `declare static events` en la clase. */
export type BranchSelectorEventos = {
  /** Los locales se cargaron: cuántos hay y de dónde salieron. */
  'iswc-branch-load': { total: number; origen: 'base' | 'propiedad' };
  /** Se eligió un nodo (un local, una zona o una cadena). */
  'iswc-branch-change': BranchChangeDetail;
};
