// @contexto INDICE.md · src/js/components/iswu/overlays/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/overlays`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import { z } from 'zod';

/**
 * command-palette.preview.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

/** `<iswc-command-palette>` es un elemento DOM con su API pública de apertura. */
const PaletteElSchema = z.intersection(z.custom<HTMLElement>(() => true), z.object({
  open: z.function({ input: [], output: z.void() }),
  close: z.function({ input: [], output: z.void() }),
}));
export type PaletteEl = z.infer<typeof PaletteElSchema>;

const SelectDetailSchema = z.object({
  command: z.object({
  id: z.string(),
}),
});
export type SelectDetail = z.infer<typeof SelectDetailSchema>;

/**
 * command-palette.schemas.ts — tipos de `<iswc-command-palette>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type CommandPaletteEventos = { 'iswc-show': undefined; 'iswc-after-show': undefined; 'iswc-hide': undefined; 'iswc-after-hide': undefined; 'iswc-select': { command: { id: string; run?: () => void }; id: string } };

/**
 * json-dialog.schemas.ts — props de `<iswc-json-dialog>`.
 */

/** Resultado de validar el texto: `normalized` es lo que viaja en `iswc-json-apply`. */
export const JsonValidacionSchema = z.object({
  ok: z.boolean(),
  errors: z.array(z.string()),
  normalized: z.unknown(),
});
export type JsonValidacion = z.infer<typeof JsonValidacionSchema>;

type JsonValidador = (texto: string) => JsonValidacion;

export const JsonDialogPropsSchema = z.object({
  open: z.boolean(),
  titulo: z.string(),
  /** JSON inicial: se toma al abrir, no en cada sincronización. */
  valor: z.string(),
  readonly: z.boolean(),
  /** Validador del consumidor; sin él, basta con que sea JSON válido. */
  validar: z.custom<JsonValidador>((v) => v === null || typeof v === "function").nullable(),
  textoCerrar: z.string(),
  textoCancelar: z.string(),
  textoAplicar: z.string(),
});
export type JsonDialogProps = z.infer<typeof JsonDialogPropsSchema>;

/** Lo que este componente usa de sus piezas del kit. */
export type JsonDialogoEl = HTMLElement & { open: boolean };
export type JsonEditorEl = HTMLElement & { value: string };
export type JsonBotonEl = HTMLElement & { disabled: boolean };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type JsonDialogEventos = { 'iswc-json-close': undefined; 'iswc-json-apply': { valor: unknown } };

/**
 * semantic-search.schemas.ts — props de `<iswc-semantic-search>`.
 */

/** Comando de la paleta: la forma de `iswc-command-palette`. Campos extra del consumidor se conservan. */
const SemanticComandoSchema = z.looseObject({
  id: z.string(),
  title: z.string(),
  group: z.string().optional(),
  icon: z.string().optional(),
  hint: z.string().optional(),
  keywords: z.array(z.string()).optional(),
});
export type SemanticComando = z.infer<typeof SemanticComandoSchema>;

/** Reordena (o filtra) por significado los comandos para la consulta. */
type SemanticRanker = (consulta: string, comandos: SemanticComando[]) => SemanticComando[] | Promise<SemanticComando[]>;
/** Trae resultados que no son comandos (registros encontrados por embeddings en el servidor del consumidor). */
type SemanticBuscar = (consulta: string) => Promise<SemanticComando[]>;

export const SemanticSearchPropsSchema = z.object({
  comandos: z.array(SemanticComandoSchema),
  ranker: z.custom<SemanticRanker>((v) => v === null || typeof v === "function").nullable(),
  buscar: z.custom<SemanticBuscar>((v) => v === null || typeof v === "function").nullable(),
  /** Texto del botón. */
  boton: z.string(),
  /** `aria-label` del botón. */
  etiqueta: z.string(),
  /** Atajo que se muestra en el botón. Vacío lo oculta. */
  atajo: z.string(),
  /** Combinación que abre la paleta (`iswc-command-palette`). Vacío la desactiva. */
  hotkey: z.string(),
  placeholder: z.string(),
  vacio: z.string(),
  maxResultados: z.number().int().positive(),
});
export type SemanticSearchProps = z.infer<typeof SemanticSearchPropsSchema>;

/** Lo que este componente usa de `iswc-command-palette`. */
export type SemanticPaletaEl = HTMLElement & { open(): void; close(): void; ranker?: (q: string, comandos: SemanticComando[]) => Promise<SemanticComando[]> };

/**
 * window.schemas.ts — tipos de `<iswc-window>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type WindowEventos = { 'iswc-show': undefined; 'iswc-after-show': undefined; 'iswc-minimize': undefined; 'iswc-maximize': undefined; 'iswc-restore': { was: 'normal' | 'minimized' | 'maximized' }; 'iswc-hide': undefined; 'iswc-after-hide': undefined };
