// @contexto INDICE.md · src/js/components/iswu/feedback/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/feedback`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import { z } from 'zod';

/**
 * confirm-modal.schemas.ts — tipos de `<iswc-confirm-modal>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ConfirmModalEventos = { 'iswc-dialog-confirm': { trigger: HTMLElement | null }; 'iswc-dialog-cancel': { trigger: HTMLElement | null }; 'iswc-confirm-show': { trigger: HTMLElement | null }; 'iswc-confirm-hide': { trigger: HTMLElement | null }; 'iswc-confirm-confirm': { trigger: HTMLElement | null }; 'iswc-confirm-cancel': { trigger: HTMLElement | null }; };

/**
 * empty-state.schemas.ts — props de `<iswc-empty-state>`.
 */

const EmptyStateEstadoSchema = z.enum(["vacio", "cargando", "error"]);

/** `caja` punteada para listas; `tarjeta` con cuerpo propio para una vista entera (sin sesión, sin permiso). */
const EmptyStateVarianteSchema = z.enum(["caja", "tarjeta"]);

export const EmptyStatePropsSchema = z.object({
  icono: z.string(),
  titulo: z.string(),
  texto: z.string(),
  estado: EmptyStateEstadoSchema,
  variante: EmptyStateVarianteSchema,
  /** Título mientras `estado` es `cargando`. */
  textoCargando: z.string(),
});
export type EmptyStateProps = z.infer<typeof EmptyStatePropsSchema>;

/**
 * llm-agent-prompt.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const SkillDocSchema = z.object({
  label: z.string(),
  url: z.string(),
});
export type SkillDoc = z.infer<typeof SkillDocSchema>;

const LoadAgentPromptOptsSchema = z.object({
  importMetaUrl: z.string().optional(),
  force: z.boolean().optional(),
});
export type LoadAgentPromptOpts = z.infer<typeof LoadAgentPromptOptsSchema>;

const BuildLlmPromptOptsSchema = z.object({
  sha: z.string().optional(),
  base: z.string().optional(),
});
export type BuildLlmPromptOpts = z.infer<typeof BuildLlmPromptOptsSchema>;

/**
 * palette-selector.ts — Zod schemas para los tipos del selector de paletas.
 */

/** Entrada normalizada de paleta, lista para render. */
const PaletteSchema = z.object({
  value: z.string(),
  label: z.string(),
  family: z.string(),
  origin: z.string(),
  mood: z.string(),
  accent: z.string(),
  css: z.string(),
  h: z.union([z.number(), z.null()]),
  s: z.string(),
  b: z.string(),
  contrastH: z.union([z.number(), z.null()]),
  contrastS: z.string(),
  contrastL: z.string(),
  tint: z.union([z.number(), z.null()]),
  fontTint: z.union([z.number(), z.null()]),
  /** `value` de la base de la que esta paleta es variante ('' si es base). */
  variante: z.string(),
});
export type Palette = z.infer<typeof PaletteSchema>;

/** Entrada cruda que puede llegar en el atributo `palettes`. */
const PaletteCrudaSchema = z.object({
  value: z.unknown().optional(),
  label: z.unknown().optional(),
  family: z.unknown().optional(),
  origin: z.unknown().optional(),
  mood: z.unknown().optional(),
  accent: z.unknown().optional(),
  css: z.unknown().optional(),
  h: z.unknown().optional(),
  s: z.unknown().optional(),
  b: z.unknown().optional(),
  contrastH: z.unknown().optional(),
  contrastS: z.unknown().optional(),
  contrastL: z.unknown().optional(),
  tint: z.unknown().optional(),
  fontTint: z.unknown().optional(),
});
export type PaletteCruda = z.infer<typeof PaletteCrudaSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type PaletteSelectorEventos = { 'iswc-palette-change': { value: string; palette: Palette; container: HTMLElement }; 'iswc-panda-change': { panda: boolean; container: HTMLElement } };

/**
 * popconfirm.schemas.ts — tipos de `<iswc-popconfirm>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type PopconfirmEventos = { 'iswc-dialog-confirm': { trigger: HTMLElement | null }; 'iswc-dialog-cancel': { trigger: HTMLElement | null }; 'iswc-popconfirm-show': { trigger: HTMLElement | null }; 'iswc-popconfirm-hide': { trigger: HTMLElement | null }; 'iswc-popconfirm-confirm': { trigger: HTMLElement | null }; 'iswc-popconfirm-cancel': { trigger: HTMLElement | null }; };

/**
 * prefs-clear.schemas.ts — tipos de `<iswc-prefs-clear>`.
 */

/** Alcance de la limpieza: `prefs` (todo lo `iswc:` de localStorage/sessionStorage + cachés en memoria del kit: config, memoria de los is-*, íconos), `cache` (+ Cache Storage, IndexedDB, sesión) o `all` (+ todo el localStorage). */
const PrefsClearScopeSchema = z.enum(['prefs', 'cache', 'all']);
export type PrefsClearScope = z.infer<typeof PrefsClearScopeSchema>;

/** Detalle del evento `iswc-prefs-clear`: qué se borró y si la página se recarga. */
const PrefsClearDetailSchema = z.object({
  tags: z.array(z.string()),
  /** Llaves `iswc:` borradas (localStorage y sessionStorage). */
  keys: z.array(z.string()),
  appCfg: z.array(z.string()),
  reloaded: z.boolean(),
  scope: PrefsClearScopeSchema,
  caches: z.array(z.string()),
  bases: z.array(z.string()),
});
export type PrefsClearDetail = z.infer<typeof PrefsClearDetailSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type PrefsClearEventos = { 'iswc-prefs-clear': PrefsClearDetail };

/**
 * progress-bar.preview.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const ProgressBarElSchema = z.object({
  value: z.number(),
  label: z.string(),
});
export type ProgressBarEl = z.infer<typeof ProgressBarElSchema>;

/**
 * status-pill.schemas.ts — props de `<iswc-status-pill>`.
 */

const StatusPillStatusSchema = z.enum(["pending", "done", "error"]);
export type StatusPillStatus = z.infer<typeof StatusPillStatusSchema>;

export const StatusPillPropsSchema = z.object({
  /** Frase del paso. Sin ella, la pastilla muestra solo el rótulo del estado. */
  text: z.string(),
  status: StatusPillStatusSchema,
  /** Marca de tiempo; entra en el `title` junto con la frase y el estado. */
  ts: z.string(),
  /** Ícono de los estados `done` y `error` (por defecto, uno por estado). */
  icon: z.string(),
  pendingLabel: z.string(),
  doneLabel: z.string(),
  errorLabel: z.string(),
});
export type StatusPillProps = z.infer<typeof StatusPillPropsSchema>;

/**
 * stream-bubble.schemas.ts — props de `<iswc-stream-bubble>`.
 */

const StreamBubbleStateSchema = z.enum(["idle", "streaming", "end", "error"]);

/** Un paso previo a la respuesta (tool, búsqueda…): `icono` es texto corto, por ejemplo un emoji. */
const StreamBubblePasoSchema = z.object({ icono: z.string().default(""), texto: z.string() });
export type StreamBubblePaso = z.infer<typeof StreamBubblePasoSchema>;

/** Textos visibles; cada clave reemplaza la de por defecto. */
const StreamBubbleTextosSchema = z.object({
  idle: z.string(),
  streaming: z.string(),
  end: z.string(),
  error: z.string(),
  esperando: z.string(),
  pensando: z.string(),
  sinDetalle: z.string(),
});
export type StreamBubbleTextos = z.infer<typeof StreamBubbleTextosSchema>;

export const StreamBubblePropsSchema = z.object({
  /** Texto en markdown ligero, acumulado hasta el momento. */
  text: z.string(),
  state: StreamBubbleStateSchema,
  /** Escribe el texto nuevo letra a letra mientras `state` es `streaming`. */
  animated: z.boolean(),
  progress: z.array(StreamBubblePasoSchema),
  /** Quien responde. */
  name: z.string(),
  /** Inicial del avatar. Vacío lo oculta. */
  avatar: z.string(),
  textos: StreamBubbleTextosSchema.partial(),
});
export type StreamBubbleProps = z.infer<typeof StreamBubblePropsSchema>;

/**
 * tag.schemas.ts — tipos de `<iswc-tag>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type TagEventos = { 'iswc-remove': undefined };

/**
 * theme-toggle.schemas.ts — tipos de `<iswc-theme-toggle>`.
 */

/** Tema del contenedor (`data-theme`). */
const ThemeNameSchema = z.enum(['dark', 'light']);
export type ThemeName = z.infer<typeof ThemeNameSchema>;

/** Detalle del evento `iswc-theme-change`: el tema aplicado y el contenedor que lo recibió. */
export type ThemeChangeDetail = { theme: ThemeName; dark: boolean; container: HTMLElement };

/** Evento del `<iswc-check-icon-button>` interno (noche ↔ sol). */
export type IswcCheckIconButtonEvent = CustomEvent<{ checked: boolean }>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ThemeToggleEventos = { 'iswc-theme-change': ThemeChangeDetail };

/**
 * toast-item.schemas.ts — tipos de `<iswc-toast-item>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ToastItemEventos = { 'iswc-after-show': { color: string; message: string; caption: string | undefined; log: unknown }; 'iswc-after-hide': undefined };

/**
 * toast.preview.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const IswcToastElSchema = z.object({
  create: z.function({ input: [z.string(), z.record(z.string(), z.unknown())], output: z.promise(z.unknown() /* TODO: ref HTMLElement */) }),
  /* TODO: parse fail promise<T>(p: Promise<T>, callbacks: {;    loading?: string; */
  placement: z.string(),
});
export type IswcToastEl = z.infer<typeof IswcToastElSchema>;

/**
 * tooltip.schemas.ts — tipos de `<iswc-tooltip>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type TooltipEventos = { 'iswc-show': undefined; 'iswc-after-show': undefined; 'iswc-hide': undefined; 'iswc-after-hide': undefined };

/** Eventos de `<iswc-palette-adjust>` (HOW-6): `declare static events` en la clase. */
export type PaletteAdjustEventos = { 'iswc-adjust-change': { value: string; perfil: Record<string, unknown> }; 'iswc-adjust-reset': { value: string } };

/**
 * balance-bars — una fila de `<iswc-balance-bars>`.
 */
export const BalanceItemSchema = z.object({
  key: z.string().min(1),
  label: z.string().default(''),
  /** El saldo: a la izquierda del cero si es negativo. */
  value: z.number().finite(),
});
export type BalanceItem = z.infer<typeof BalanceItemSchema>;

/**
 * node-card — `iswc-node-state/v1` ya leído (lo que `<iswc-node-card>` puede pintar).
 */
export type NodeStatus = 'up' | 'stale' | 'down' | 'paused';
export type NodeActive = { value: number; limit?: number; label: string };
export type NodeCounter = { id: string; label: string; value: number; of?: number; hint?: string };
/** `ram` y `disk` en bytes; `cpu` es ocupación de 0 a 100. */
export type NodeMachine = { cores?: number; cpu?: number; ram?: { used: number; total: number }; disk?: { free: number; total: number } };
export type NodeNote = { text: string; tone: 'info' | 'warn' | 'bad'; hint?: string };
export type NodeMeter = { id: 'cpu' | 'ram' | 'disk'; label: string; text: string; pct: number; high: boolean };
export type NodeView = { id: string; name: string; icon: string; role: string; status: NodeStatus; reason: string; at: number | null; active?: NodeActive; counters: NodeCounter[]; machine?: NodeMachine; notes: NodeNote[]; };

/** Eventos de `<iswc-motion-toggle>` (HOW-6): `declare static events` en la clase. */
export type MotionToggleEventos = { 'iswc-motion-change': { mode: 'auto' | 'full' | 'lite'; lite: boolean } };
