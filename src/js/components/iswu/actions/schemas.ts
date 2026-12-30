// @contexto INDICE.md · src/js/components/iswu/actions/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/actions`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import { z } from 'zod';

/**
 * button-group.schemas.ts — tipos de `<iswc-button-group>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ButtonGroupEventos = { 'iswc-change': { value: string | string[]; values: string[] } };

/**
 * button.preview.ts — tipos del behavior de `<iswc-button>`.
 *
 * W54: los tipos viven aquí.
 */

/**
 * Contexto de montaje del playground de `<iswc-button>`.
 *
 * `main`/`root` son el contenedor donde el preview pintó el demo: el
 * playground busca ahí sus nodos. Si no hay contexto, el behavior cae al
 * `document`.
 */
export type MountCtx = { /** Contenedor principal del preview. */ main?: HTMLElement; /** Raíz del preview. */ root?: HTMLElement; };

/**
 * button.schemas.ts — tipos de `<iswc-button>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ButtonEventos = { 'iswc-focus': { originalEvent: Event }; 'iswc-blur': { originalEvent: Event }; 'iswc-click': { originalEvent: Event }; 'iswc-invalid': { originalEvent: Event; validationMessage: string } };

/**
 * check-icon-button.schemas.ts — tipos de `<iswc-check-icon-button>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type CheckIconButtonEventos = { 'iswc-change': { checked: boolean } };

/**
 * context-menu.preview.ts — tipos del behavior de `<iswc-context-menu>`.
 *
 * W54: los tipos viven aquí.
 */

/**
 * Evento custom con `detail` tipado.
 *
 * Es el `CustomEvent<T>` del navegador, visto por el preview: cada
 * consumidor declara la forma de su detalle (aquí, `{ value?: string }`).
 */
export type CustomEventWithDetail<T = unknown> = { detail?: T; };

/**
 * context-menu.schemas.ts — tipos de `<iswc-context-menu>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ContextMenuEventos = { 'iswc-open': { x: number; y: number }; 'iswc-close': undefined; 'iswc-select': { item: HTMLElement; value: string } };

/**
 * copy-button.schemas.ts — tipos de `<iswc-copy-button>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type CopyButtonEventos = { 'iswc-copy': { value: string }; 'iswc-error': undefined };

/**
 * dropdown-item.schemas.ts — tipos de `<iswc-dropdown-item>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type DropdownItemEventos = { 'iswc-dropdown-item-select': { item: HTMLElement } };

/**
 * dropdown.ts — tipos extraídos de este módulo.
 *
 * W54: los tipos viven aquí.
 */

/**
 * `<iswc-dropdown-item>`: el elemento del item con la API que consume
 * `<iswc-dropdown>`.
 *
 * No se importa su clase: crearía una dependencia circular (el item ya
 * importa cosas de aquí) y el bundle los trata como módulos externos.
 * Declarar solo lo que se usa es además lo que documenta el acoplamiento
 * real entre los dos.
 *
 * Al ser un HTMLElement de verdad, `querySelector<DropdownItemEl>` y el
 * type guard del slot funcionan sin casts.
 */
export type DropdownItemEl = HTMLElement & { /** Item deshabilitado: el dropdown lo salta al navegar con flechas. */ disabled?: boolean; /** Rol del item dentro del menú. */ type?: string; /** Cierra el submenú propio del item (si lo tiene). */ closeSubmenu?: () => void; };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type DropdownEventos = { 'iswc-show': undefined; 'iswc-after-show': undefined; 'iswc-hide': undefined; 'iswc-after-hide': undefined; 'iswc-select': { item: DropdownItemEl } };

/**
 * fab.schemas.ts — tipos de `<iswc-fab>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type FabEventos = { 'iswc-fab-click': { originalEvent: Event } };

/**
 * opciones.schemas.ts — tipos de `<iswc-opciones>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type OpcionesEventos = { 'iswc-elegir': { value: string }; 'iswc-abrir': { modo: string }; 'iswc-cerrar': { modo: string } };

/** Modos de presentación del panel. */
export type ModoOpciones = 'auto' | 'dropdown' | 'modal' | 'drawer';

/** Una opción del panel. */
export type OpcionOpciones = { value: string; label?: string; icon?: string; tono?: string; disabled?: boolean; selected?: boolean; };

/** Opciones de la confirmación (`confirmar`). */
export type OpcionesConfirmar = { titulo?: string; mensaje?: string; aceptar?: string; cancelar?: string; tono?: string; modo?: ModoOpciones; };

/**
 * share-button.schemas.ts — tipos de `<iswc-share-button>`.
 */

/**
 * split-button — tipos de `<iswc-split-button>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type SplitButtonEventos = { 'iswc-click': { originalEvent: Event }; 'iswc-select': { item: DropdownItemEl }; 'iswc-show': undefined; 'iswc-hide': undefined };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ShareButtonEventos = { 'iswc-share': { how: 'shared' | 'copied'; url: string; text: string; title: string }; 'iswc-error': undefined };

/**
 * speed-dial.schemas.ts — tipos de `<iswc-speed-dial>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type SpeedDialEventos = { 'iswc-toggle': { open: boolean }; 'iswc-select': { action: HTMLElement } };

/**
 * web-share.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const ShareDataSchema = z.object({
  title: z.string().optional(),
  text: z.string().optional(),
  url: z.string().optional(),
  /** Ficheros a compartir: los de `navigator.share` son `File`. */
  files: z.array(z.custom<File>(() => true)).optional(),
});
export type ShareData = z.infer<typeof ShareDataSchema>;

const ShareResultSchema = z.union([z.literal('shared'), z.literal('copied'), z.literal('abort'), z.literal('fail')]);
export type ShareResult = z.infer<typeof ShareResultSchema>;

const NativeShareDataSchema = z.object({
  title: z.string().optional(),
  text: z.string().optional(),
  url: z.string().optional(),
  /** Ficheros a compartir: los de `navigator.share` son `File`. */
  files: z.array(z.custom<File>(() => true)).optional(),
});
export type NativeShareData = z.infer<typeof NativeShareDataSchema>;

/**
 * batch-bar.schemas.ts — tipos de `<iswc-batch-bar>`.
 */
export const BatchActionSchema = z.object({
  id: z.string().min(1),
  titulo: z.string().min(1),
  icono: z.string().default(''),
  minimo: z.number().int().min(0).optional(),
  maximo: z.number().int().min(1).optional(),
});

export type BatchButton = { id: string; titulo: string; icono: string; apagada: boolean };

export type BatchBarEventos = { 'iswc-batch-action': { id: string }; 'iswc-batch-release': void };
