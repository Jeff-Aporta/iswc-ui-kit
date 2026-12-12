// @contexto INDICE.md · src/components/forms/README.md
/**
 * tenant-selector.schemas.ts — props de `<iswc-tenant-selector>`.
 */
import { z } from "zod";

/**
 * Un cliente (empresa, organización, espacio) al que pertenece el usuario.
 * Con `padreId` las opciones forman una jerarquía (cadena → zona → local).
 */
const TenantOpcionSchema = z.object({
  id: z.union([z.string(), z.number()]),
  nombre: z.string(),
  /** Id del padre en la jerarquía (cadena → zona → local). */
  padreId: z.union([z.string(), z.number()]).optional(),
  /** Qué datos cambian al activar este nodo. */
  alcance: z.string().optional(),
  /** Detalle del alcance (nº de locales, registros…). */
  datos: z.string().optional(),
});
export type TenantOpcion = z.infer<typeof TenantOpcionSchema>;

export const TenantSelectorPropsSchema = z.object({
  opciones: z.array(TenantOpcionSchema),
  /** Id activo; sin él se muestra la primera opción. */
  activa: z.union([z.string(), z.number()]).nullable(),
  icono: z.string(),
  /** `aria-label` del selector. */
  etiqueta: z.string(),
  /** Texto de la etiqueta cuando no hay opciones. */
  sinOpciones: z.string(),
  /** `auto` muestra la jerarquía solo si las opciones la tienen; `visible` la fuerza; `oculta` la esconde. */
  jerarquia: z.enum(["auto", "visible", "oculta"]),
  /** `auto` muestra el alcance solo si la opción activa lo declara; `visible` lo fuerza; `oculta` lo esconde. */
  alcance: z.enum(["auto", "visible", "oculta"]),
  /** Título de la jerarquía (vacío: el texto del idioma). */
  tituloJerarquia: z.string(),
  /** Título del alcance (vacío: el texto del idioma). */
  tituloAlcance: z.string(),
});
export type TenantSelectorProps = z.infer<typeof TenantSelectorPropsSchema>;

/** Detalle de `iswc-tenant-change`: el id tal como vino en `opciones`, con la jerarquía y el alcance. */
const TenantChangeDetailSchema = z.object({
  id: z.union([z.string(), z.number()]),
  /** Nombres de la cadena (raíz → nodo activo). */
  jerarquia: z.array(z.string()).optional(),
  /** Qué datos cambian al activar el nodo. */
  alcance: z.string().optional(),
});
export type TenantChangeDetail = z.infer<typeof TenantChangeDetailSchema>;

/** Lo que este componente lee de `iswc-select`. */
export type TenantSelectEl = HTMLElement & { value: string };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type TenantSelectorEventos = { 'iswc-tenant-change': TenantChangeDetail };
