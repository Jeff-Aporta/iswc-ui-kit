// @contexto INDICE.md · src/js/components/iswu/layout/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/layout`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import { z } from 'zod';

/**
 * app-shell.schemas.ts — tipos de `<iswc-app-shell>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type AppShellEventos = { 'iswc-brand-home': { href: string } };

/**
 * modal-base.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const ModalBaseCtorSchema = z.intersection(z.unknown() /* TODO: cannot convert */, z.object({
  template: z.unknown() /* TODO: ref HTMLTemplateElement */,
  observedAttributes: z.array(z.unknown() /* TODO: cannot convert */),
}));
export type ModalBaseCtor = z.infer<typeof ModalBaseCtorSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ModalBaseEventos = { 'iswc-show': Record<string, never>; 'iswc-after-show': Record<string, never>; 'iswc-hide': { source: Element | null }; 'iswc-after-hide': Record<string, never> };

/**
 * dialog.schemas.ts — tipos de `<iswc-dialog>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type DialogEventos = ModalBaseEventos & { 'iswc-dialog-confirm': { trigger: HTMLElement | null }; 'iswc-dialog-cancel': { trigger: HTMLElement | null }; };

/**
 * doc-demo.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const LoaderLikeSchema = z.object({
  loadPageStyles: z.function({ input: [z.array(z.string())], output: z.promise(z.unknown()) }),
  loadPageModules: z.function({ input: [z.array(z.string())], output: z.promise(z.unknown()) }),
});
export type LoaderLike = z.infer<typeof LoaderLikeSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type DocDemoEventos = { 'iswc-doc-demo-ready': undefined; 'iswc-gallery-shell-ready': undefined };

/** Eventos de la caja de ejemplo (`iswc-demo`), el alias de esta pieza: se registra en este modulo. */
export type DemoEventos = { 'iswc-demo-connected': undefined };

/**
 * dock.schemas.ts — tipos de `<iswc-dock>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type DockEventos = { 'iswc-select': { item: HTMLElement } };

/**
 * drawer.schemas.ts — tipos de `<iswc-drawer>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type DrawerEventos = ModalBaseEventos;

/**
 * floor-plan.schemas.ts — tipos de `<iswc-floor-plan>`.
 */

/** Una mesa del plano: su número, su sector, su estado y dónde está (en % del plano). */
export type Mesa = { id: string; numero: string; sector: string; estado: string; x: number; y: number; capacidad?: number; };

/** Un sector del salón (los del filtro). */
export type Sector = { id: string; nombre: string; };

/** Eventos del componente (HOW-6): `declare static events` en la clase. */
export type FloorPlanEventos = { 'iswc-floor-plan-move': { id: string; x: number; y: number; sector: string }; 'iswc-floor-plan-state': { id: string; estado: string; anterior: string | null }; 'iswc-floor-plan-filter': { sector: string }; };

/**
 * login.schemas.ts — `accounts` y `sessions` de <iswc-login>.
 */

const LoginAccountSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  email: z.string().optional(),
  avatar: z.string().optional(),
  provider: z.string().optional(),
  lastUsed: z.string().optional(),
  /** Lo que tiene sin leer. */
  badge: z.number().optional(),
  /** Con la sesión viva no se pide clave; vencida, sí. Sin decirlo, se pide siempre. */
  state: z.enum(['active', 'expired']).optional(),
});
export type LoginAccount = z.infer<typeof LoginAccountSchema>;

const LoginSessionSchema = z.object({
  id: z.string(),
  ip: z.string().optional(),
  device: z.string().optional(),
  os: z.string().optional(),
  browser: z.string().optional(),
  lastAccess: z.string().optional(),
  current: z.boolean().optional(),
});
export type LoginSession = z.infer<typeof LoginSessionSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type LoginEventos = { 'iswc-remember-change': { remember: boolean }; 'iswc-sessions-refresh': Record<string, never>; 'iswc-forgot': { username: string }; 'iswc-logout-all': Record<string, never>; 'iswc-add-account': Record<string, never>; 'iswc-login-submit': { username: string; password: string; remember: boolean; provider: string }; 'iswc-password-change': { current: string; next: string }; 'iswc-account-select': { account: unknown }; 'iswc-remove-account': { account: unknown }; 'iswc-session-revoke': { sessionId: string } };

/**
 * main.preview.ts — tipos del behavior de `<iswc-main>`.
 *
 * W54: los tipos viven aquí.
 */

/**
 * `<iswc-main>`: HTMLElement con la API de scroll-memory que
 * `core/prefs.ts` le pega al host (`bindScrollMemoryApi`).
 *
 * El preview hace `querySelector<MainEl>('iswc-main')`: el tipo tiene que
 * ser un elemento real (hereda `scrollTop` y `addEventListener` de `Element`).
 */
export type MainEl = HTMLElement & { /** Sube el scroll del contenedor a 0. */ scrollToTop: (opts?: ScrollToOptions) => void; /** Guarda la posición actual en el storage del kit. */ saveScroll: () => void; /** Borra la posición guardada. */ clearRememberedScroll: () => void; };

/**
 * page-header.schemas.ts — props de `<iswc-page-header>`.
 */

export const PageHeaderPropsSchema = z.object({
  titulo: z.string(),
  subtitulo: z.string(),
  /** Ícono Iconify (`mdi:home`) junto al título. */
  icono: z.string(),
});
export type PageHeaderProps = z.infer<typeof PageHeaderPropsSchema>;

/**
 * preview-component.ts — tipos extraídos de este módulo.
 *
 * W54: los tipos viven aquí. `DrawerEl` describe el `<iswc-drawer>` real
 * (un HTMLElement con la API pública de ModalBase), no un objeto plano:
 * el consumidor lo mete en el DOM (append / setAttribute) y le escucha
 * eventos, así que el tipo tiene que ser un elemento de verdad.
 */

/**
 * `<iswc-drawer>`: el elemento del drawer con la API pública de ModalBase.
 *
 * `show()`/`hide()` son opcionales porque el consumidor siempre los invoca
 * con `?.`: un drawer sin esos métodos sigue siendo un HTMLElement válido
 * (y el código cae al `setAttribute('open','')` de siempre).
 */
export type DrawerEl = HTMLElement & { show?: () => void; hide?: () => void; };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type PreviewComponentEventos = { 'iswc-preview-ready': { tag: string } };

/**
 * preview-controls.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

export const OpcionPanelSchema = z.object({
  value: z.unknown(),
  label: z.string(),
  icon: z.string().optional(),
  html: z.string().optional(),
  description: z.string().optional(),
  placeholder: z.boolean().optional(),
});
export type OpcionPanel = z.infer<typeof OpcionPanelSchema>;

export const PanelInfoSchema = z.object({
  description: z.string().optional(),
  type: z.string().optional(),
  default: z.string().optional(),
  values: z.array(z.string()).optional(),
  example: z.string().optional(),
});
export type PanelInfo = z.infer<typeof PanelInfoSchema>;

export const ControlPanelSchema = z.object({
  control: z.string(),
  prop: z.string(),
  label: z.string(),
  group: z.string().optional(),
  disclosure: z.boolean().optional(),
  options: z.array(z.union([z.string(), OpcionPanelSchema])).optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().optional(),
  placeholder: z.string().optional(),
  default: z.unknown().optional(),
  value: z.unknown().optional(),
  info: PanelInfoSchema.optional(),
});
export type ControlPanel = z.infer<typeof ControlPanelSchema>;

/**
 * Control ya enriquecido (`enriquecerControl` en preview-controls.ts).
 *
 * El JSON del panel puede traer las `options` de un select como strings
 * sueltos ("brand") o como objetos {value,label,icon}. El panel normaliza
 * esas dos formas a `OpcionPanel` ANTES de pintar, así que a partir de
 * ahí las opciones son siempre objetos: este tipo dice exactamente eso,
 * en vez de dejar que el consumidor tenga que Narrowar la unión.
 */
export type ControlPanelEnriquecido = Omit<ControlPanel, 'options'> & { options?: OpcionPanel[]; };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type PreviewControlsEventos = { 'iswc-controls-change': { def: unknown; valor: unknown } };

/**
 * scrollspy.schemas.ts — tipos de `<iswc-scrollspy>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ScrollspyEventos = { 'iswc-deactivated': { id: string; link: HTMLElement | null }; 'iswc-activated': { id: string; link: HTMLElement } };

/**
 * seat-panel.schemas.ts — tipos de `<iswc-seat-panel>`.
 */

/** Los estados de una mesa en el panel (los del ciclo del salón). */
export type EstadoMesaPanel = 'libre' | 'ocupada';

/** La mesa del panel: su número, su sector, su estado y el garzón que la atiende. */
export type MesaPanel = { id: string; numero: string; capacidad: number; sector: string; estado: EstadoMesaPanel; garzonId: string; };

/** Un comensal sentado en la mesa. */
export type ComensalPanel = { id: string; nombre: string; };

/** Una línea de la cuenta de un comensal (la misma forma que una línea del carrito). */
export type LineaCuenta = { id: string; comensalId: string; nombre: string; precio: number; cantidad: number; descuento: number; };

/** Un garzón (a quien se le puede asignar la mesa). */
export type Garzon = { id: string; nombre: string; };

/** La cuenta de un comensal: sus líneas y lo que suman. */
export type CuentaComensal = { id: string; nombre: string; lineas: number; importe: number; };

/** Eventos del componente (HOW-6): `declare static events` en la clase. */
export type SeatPanelEventos = { /** La mesa se abrió. */ 'iswc-seat-panel-open': { mesa: string; garzon: string }; /** La mesa se cerró (con lo que había que cobrar). */ 'iswc-seat-panel-close': { mesa: string; total: number }; /** La mesa cambió de garzón. */ 'iswc-seat-panel-garzon': { mesa: string; garzon: string }; /** El panel cambió (la mesa, el garzón, los comensales o la cuenta). */ 'iswc-seat-panel-change': { mesa: string; estado: EstadoMesaPanel; garzon: string; comensales: number; total: number; }; };

/**
 * session-menu.schemas.ts — tipos de `<iswc-session-menu>` (la sesion en la barra: el acceso y el menu
 * de sesion son el MISMO tag con distinto modo).
 */

const LoginChoiceSchema = z.object({
  id: z.string(),
  label: z.string(),
  icon: z.string().optional(),
});
export type LoginChoice = z.infer<typeof LoginChoiceSchema>;

const LoginModeSchema = z.enum(['password', 'token']);
export type LoginMode = z.infer<typeof LoginModeSchema>;

const LoginDropdownSubmitSchema = z.object({
  mode: LoginModeSchema,
  username: z.string(),
  password: z.string(),
  remember: z.boolean(),
  provider: z.string().optional(),
  token: z.string().optional(),
  choice: z.string().optional(),
});
export type LoginDropdownSubmit = z.infer<typeof LoginDropdownSubmitSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type SessionMenuEventos = { 'iswc-login-submit': { username: string; password: string }; 'iswc-logout': Record<string, never>; };

/**
 * Contratos de `spa-state.ts`: estado de una SPA serializado en la URL
 * (`?s=<base64url de un JSON>`). W54: los tipos viven en `schemas.ts`.
 */

/** Estado de la vista: JSON plano (lo que viaja en `?s=`). */
export type EstadoSpa = Record<string, unknown>;

export type OpcionesSpaState = { /** Parámetro de la query. Default `s`. */ param?: string; /** Espera antes de reescribir la URL tras un cambio que no es de vista. Default 300 ms. */ debounceMs?: number; /** Tope por valor (longitud de cadena o del JSON); lo que lo supera no viaja en la URL. */ maxValue?: number; /** Tope del base64 completo; si se supera tras recortar, la URL no se reescribe. */ maxB64Len?: number; /** Clave que se marca en `history.state` (para distinguir entradas propias). */ historyKey?: string | null; /** Estado inicial (sin `?s=`, en `reset` y `clearQuery`). */ initial?: EstadoSpa | (() => EstadoSpa); /** Recorte propio de lo que viaja en la URL (por defecto, `maxValue`). */ slimForUrl?: (estado: EstadoSpa) => EstadoSpa; /** Valida/normaliza lo leído de la URL (por defecto, cualquier objeto). */ normalize?: (crudo: unknown, actual: EstadoSpa) => EstadoSpa; /** Combina un parcial con el estado (por defecto, spread). */ merge?: (estado: EstadoSpa, parcial: EstadoSpa) => EstadoSpa; /** Identidad de la vista: si cambia, la URL entra al historial; si no, se reemplaza la entrada. */ viewOf?: (estado: EstadoSpa) => string; /* Enlaces SPA: los `<a>` de la misma página que solo cambian `?<param>=` navegan sin recargar (incluso dentro de shadow DOM). Default true; `data-spa="off"` en un enlace lo excluye. */ links?: boolean; /** Se llama una vez tras leer la URL al arrancar. */ onInit?: (estado: EstadoSpa, api: SpaState) => void; };

export type SpaState = { readonly PARAM: string; /** Copia del estado actual. */ get(): EstadoSpa; /** Aplica un parcial; reescribe la URL (push si cambió la vista, replace si no) y notifica. */ merge(parcial: EstadoSpa): EstadoSpa; /* Reemplaza el estado completo (no mezcla): la navegación homogénea de la app. Push si cambia la vista, replace si no (o el `modo` que se indique). */ navigate(estado: EstadoSpa, modo?: 'push' | 'replace'): EstadoSpa; /** URL que tendría la app con ese parcial aplicado (para enlaces `href`). */ hrefFor(parcial?: EstadoSpa): string; /** Vuelve al estado inicial conservando `?s=` coherente. */ reset(): EstadoSpa; /** Vuelve al estado inicial y deja la URL sin query (la portada). */ clearQuery(): EstadoSpa; /** Suscripción a cambios (incluye atrás/adelante del navegador). Devuelve la baja. */ subscribe(fn: (estado: EstadoSpa) => void): () => void; /** Estado leído al arrancar. */ boot: EstadoSpa; /** Quita los listeners del navegador (pruebas y desmontaje). */ destroy(): void; };

/**
 * table-chip.schemas.ts — tipos de `<iswc-table-chip>`.
 */

/** Los estados de una mesa (los del ciclo del salón). */
export type EstadoMesa = 'libre' | 'ocupada' | 'reservada';

/** Una mesa: su número, su capacidad, su sector y su estado. */
export type MesaChip = { id: string; numero: string; capacidad: number; comensales: number; sector: string; estado: EstadoMesa; };

/** Eventos del componente (HOW-6): `declare static events` en la clase. */
export type TableChipEventos = { 'iswc-table-chip-select': { id: string; numero: string; capacidad: number; comensales: number; sector: string; estado: EstadoMesa; }; };

/**
 * sticky-note y sticky-board — tipos de `<iswc-sticky-note>` y `<iswc-sticky-board>`.
 */

/** Los colores del catálogo: la clave viaja en los datos; el tono lo pone el tema. */
const StickyColorSchema = z.enum(['amarillo', 'azul', 'verde', 'rosa']);
export const STICKY_COLORS = StickyColorSchema.options;
export type StickyColor = z.infer<typeof StickyColorSchema>;

/** Una nota tal como la recibe el tablero. Lo que no encaja cae a su valor por defecto. */
export const StickyNoteDataSchema = z.object({
  id: z.union([z.string().min(1), z.number()]).transform(String),
  text: z.string().catch(''),
  color: StickyColorSchema.catch('amarillo'),
  pinned: z.boolean().catch(false),
  author: z.string().catch(''),
  when: z.string().catch(''),
  readonly: z.boolean().catch(false),
  saving: z.boolean().catch(false),
  error: z.string().catch(''),
});
export type StickyNoteData = z.infer<typeof StickyNoteDataSchema>;

/** Lo que una persona cambia en una nota. */
export type StickyNoteChanges = { text?: string; color?: StickyColor; pinned?: boolean };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type StickyNoteEventos = { 'iswc-note-change': StickyNoteChanges; 'iswc-note-remove': undefined; 'iswc-note-retry': undefined; 'iswc-note-edit': { editing: boolean } };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type StickyBoardEventos = { 'iswc-board-add': { id: string; text: string; color: StickyColor; pinned: boolean }; 'iswc-board-change': { id: string; changes: StickyNoteChanges }; 'iswc-board-order': { id: string; ids: string[] }; 'iswc-board-remove': { id: string }; 'iswc-board-restore': { id: string }; 'iswc-board-retry': { id: string; note: StickyNoteData; isNew: boolean } };
