// @contexto INDICE.md · src/js/components/iswu/navigation/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/navigation`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import { z } from 'zod';

/**
 * app-nav.schemas.ts — Forma de `rows` de <iswc-app-nav> (contrato público, ver agents/specs/app-shell/spec.md).
 */

const AppNavTabSchema = z.object({
  id: z.string(),
  label: z.string(),
  icon: z.string().optional(),
  href: z.string().optional(),
  hidden: z.boolean().optional(),
  disabled: z.boolean().optional(),
});
export type AppNavTab = z.infer<typeof AppNavTabSchema>;

const AppNavRowSchema = z.object({
  id: z.string(),
  label: z.string().optional(),
  value: z.string().optional(),
  parent: z.string().optional(),
  tabs: z.array(AppNavTabSchema),
});
export type AppNavRow = z.infer<typeof AppNavRowSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type AppNavEventos = { 'iswc-nav-select': { row: string; id: string; href: string | null } };

/**
 * carousel.schemas.ts — tipos de `<iswc-carousel>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type CarouselEventos = { 'iswc-carousel-slide-end': undefined; 'iswc-carousel-change': { from: number; to: number; item: unknown }; 'iswc-carousel-play': undefined; 'iswc-carousel-pause': { reason: string } };

/**
 * mega-menu.schemas.ts — tipos de `<iswc-mega-menu>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type MegaMenuEventos = { 'iswc-show': undefined; 'iswc-after-show': undefined; 'iswc-after-hide': undefined; 'iswc-select': { href: string | null; text: string } };

/**
 * Tipos del modo prev-next de `<iswc-pagination>` (su alias `<iswc-pager>`).
 */

/** Lado del paginador. */
/** Modo de la paginacion: `numbers` (pista de numeros), `range` (pie de tabla) o `prev-next` (anterior/siguiente con titulo). */
const PaginationModoSchema = z.enum(["numbers", "range", "prev-next"]);
export type PaginationModo = z.infer<typeof PaginationModoSchema>;

const PagerDirectionSchema = z.enum(["prev", "next"]);
export type PagerDirection = z.infer<typeof PagerDirectionSchema>;

/** Detalle del evento cancelable `iswc-pager-navigate` (`href` vacío si el lado es un botón). */
const PagerNavigateDetailSchema = z.object({ direction: PagerDirectionSchema, href: z.string() });
export type PagerNavigateDetail = z.infer<typeof PagerNavigateDetailSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type PagerEventos = { 'iswc-pager-navigate': PagerNavigateDetail };

/**
 * pagination.schemas.ts — tipos de `<iswc-pagination>`.
 */

/** Textos para lectores de pantalla; `{n}` y `{total}` se reemplazan. */
export const PaginationTextosSchema = z.object({
  pagina: z.string(),
  irA: z.string(),
  resumen: z.string(),
  izquierda: z.string(),
  derecha: z.string(),
  tamano: z.string(),
});
export type PaginationTextos = z.infer<typeof PaginationTextosSchema>;

const PaginationChangeDetailSchema = z.object({ page: z.number() });
export type PaginationChangeDetail = z.infer<typeof PaginationChangeDetailSchema>;

const PaginationSizeDetailSchema = z.object({ pageSize: z.number() });
export type PaginationSizeDetail = z.infer<typeof PaginationSizeDetailSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type PaginationEventos = { 'iswc-page-change': PaginationChangeDetail; 'iswc-page-size-change': PaginationSizeDetail; 'iswc-pager-navigate': PagerNavigateDetail };

/**
 * scroller.schemas.ts — tipos de `<iswc-scroller>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ScrollerEventos = { 'iswc-scroll-start': undefined; 'iswc-scroll-end': undefined; 'iswc-scroll-overflow': { overflowing: boolean }; 'iswc-scroll-position': { scrollLeft: number; scrollTop: number } };

/**
 * stepper.schemas.ts — tipos de `<iswc-stepper>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type StepperEventos = { 'iswc-stepper-complete': undefined; 'iswc-stepper-change': { from: number; to: number; step: unknown } };

/**
 * tab-group.schemas.ts — tipos de `<iswc-tab-group>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type TabGroupEventos = { 'iswc-tab-show': { name: string; panel: HTMLElement | null; tab: HTMLElement | null } };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type TabEventos = { 'iswc-tab-close': { tab: HTMLElement; name: string | null } };

/**
 * tree-view.schemas.ts — tipos de `<iswc-tree-view>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase. */
export type TreeViewEventos = { 'iswc-tree-view-move': { id: string; etiqueta: string; from: string | null; to: string; estado: string | null }; 'iswc-tree-view-state': { id: string; etiqueta: string; estado: string | null; anterior: string | null }; };

/**
 * tree.schemas.ts — tipos de `<iswc-tree>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type TreeEventos = { 'iswc-tree-toggle': { item: HTMLElement; expanded: boolean }; 'iswc-tree-select': { item: HTMLElement; selected: boolean; selectedItems: HTMLElement[] }; 'iswc-tree-reorder': { item: HTMLElement; parent: HTMLElement | null; order: string[] }; 'iswc-tree-saved': { key: string; order: string[] }; 'iswc-tree-restored': { key: string; order: string[] }; };

/** Modo efectivo de `<iswc-adaptive-menu>`: `pointer` (ratón sin pantalla táctil) o `touch`. */
export type AdaptiveMenuModo = 'pointer' | 'touch';
export type AdaptiveMenuEventos = { 'iswc-adaptive-mode': { mode: AdaptiveMenuModo } };

/**
 * shortcut-bar.schemas.ts — tipos de `<iswc-shortcut-bar>` y `<iswc-shortcut-editor>`.
 */

/** Un acceso que se puede fijar en la barra. Solo `key` es obligatorio. */
export const ShortcutItemSchema = z.object({
  key: z.string().min(1),
  title: z.string().catch(''),
  icon: z.string().catch(''),
  description: z.string().catch(''),
  badge: z.union([z.string(), z.number(), z.boolean()]).catch(false),
  href: z.string().catch(''),
});
export type ShortcutItem = z.infer<typeof ShortcutItemSchema>;

/** Qué provocó un cambio de la lista fijada. */
export type ShortcutAction = 'add' | 'remove' | 'move' | 'undo';

/** A quién le vale lo que se edita: a quien edita o a toda la empresa. */
export type ShortcutScope = 'me' | 'company';

/** Cuántos accesos salen en la barra y cuántos se van a «Más». */
export type ShortcutFit = { shown: number; more: boolean };

export type ShortcutBarEventos = { 'iswc-shortcut-open': { key: string; href: string }; 'iswc-pin-change': { pinned: string[]; key: string; action: ShortcutAction; scope: ShortcutScope }; 'iswc-shortcut-layout': { mode: 'side' | 'bottom'; shown: string[]; hidden: string[] } };

export type ShortcutEditorEventos = { 'iswc-pin-change': { pinned: string[]; key: string; action: ShortcutAction; scope: ShortcutScope }; 'iswc-pin-reset': { scope: ShortcutScope }; 'iswc-scope-change': { scope: ShortcutScope }; 'iswc-editor-close': Record<string, never> };

/** Un filtro que ofrece `<iswc-list-query>`. */
export type ListQueryField = { id: string; label: string; kind: 'select' | 'range' | 'text'; options?: { value: string; label: string }[] };
/** Un orden que se ofrece; `up` y `down` dicen cada sentido con palabras. */
export type ListQuerySort = { id: string; label: string; up: string; down: string };
/** Lo puesto en un filtro; apagado conserva su valor. `to` es el final de un rango. */
export type ListQueryFilter = { active: boolean; value: string; to: string };
/** Lo elegido: el texto, los filtros por su id, el orden (con `-` delante, al revés; vacío, el de siempre) y la página. */
export type ListQueryValue = { q: string; filters: Record<string, ListQueryFilter>; sort: string; page: number };
/** Eventos de `<iswc-list-query>` (HOW-6): `declare static events` en la clase. */
export type ListQueryEvents = { 'iswc-list-query-change': ListQueryValue };
