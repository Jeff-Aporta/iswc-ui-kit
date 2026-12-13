// @contexto INDICE.md · src/components/media/README.md
/**
 * media-assign.schemas.ts — props de `<iswc-media-assign>`.
 */
import { z } from "zod";

/** Una imagen de la galería. */
const MediaImagenSchema = z.object({
  /** El id de la imagen (la clave con la que se asigna). */
  id: z.string(),
  /** La URL de la imagen (la miniatura y la vista previa). */
  url: z.string(),
  /** El nombre de la imagen (el texto alternativo y el pie de la vista previa). */
  titulo: z.string().optional(),
});
export type MediaImagen = z.infer<typeof MediaImagenSchema>;

/** Un producto (el objetivo de la asignación cuando el modo es `producto`). */
const MediaProductoSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  /** La categoría del producto (el nodo de la jerarquía del que hereda la imagen). */
  categoria: z.string().optional(),
});
export type MediaProducto = z.infer<typeof MediaProductoSchema>;

/** Un nodo de la jerarquía (el objetivo de la asignación cuando el modo es `jerarquia`). */
const MediaNodoSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  /** El id del nodo padre (la jerarquía: sección › subsección). */
  padreId: z.string().optional(),
});
export type MediaNodo = z.infer<typeof MediaNodoSchema>;

/** Una asignación guardada: qué imagen tiene cada objetivo. */
const MediaAsignacionSchema = z.object({
  /** El id del objetivo (un producto o un nodo de la jerarquía). */
  objetivo: z.string(),
  /** El id de la imagen asignada. */
  imagen: z.string(),
  /** El modo en el que se hizo la asignación. */
  modo: z.enum(["producto", "jerarquia"]),
});
export type MediaAsignacion = z.infer<typeof MediaAsignacionSchema>;

/** El modo de asignación: por producto o por jerarquía. */
export const ModoMediaAssign = ["producto", "jerarquia"] as const;

/** Detalle de `iswc-media-assign-change`: la imagen que tiene ahora el objetivo. */
const MediaAssignChangeDetailSchema = z.object({
  /** El objetivo al que se asignó (un producto o un nodo de la jerarquía). */
  objetivo: z.string(),
  /** La imagen asignada (vacía si se quitó la asignación). */
  imagen: z.string(),
  /** El modo en el que se hizo. */
  modo: z.enum(["producto", "jerarquia"]),
  /** `true` si la imagen es la propia del objetivo; `false` si la hereda de un ancestro. */
  propia: z.boolean(),
});
export type MediaAssignChangeDetail = z.infer<typeof MediaAssignChangeDetailSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type MediaAssignEventos = { "iswc-media-assign-change": MediaAssignChangeDetail };
