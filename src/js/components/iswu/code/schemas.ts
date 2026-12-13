// @contexto INDICE.md · src/js/components/iswu/code/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/code`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import { z } from 'zod';
import type { HighlightLine } from '@jeff-aporta/iswc-base/core/schemas.ts';

/**
 * code-format.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

export const CodeFormatConfigSchema = z.object({
  tabWidth: z.number().optional(),
  useTabs: z.boolean().optional(),
  printWidth: z.number().optional(),
  semi: z.boolean().optional(),
  singleQuote: z.boolean().optional(),
  trailingComma: z.boolean().optional(),
  endOfLine: z.union([z.literal('lf'), z.literal('crlf'), z.literal('cr')]).optional(),
});
export type CodeFormatConfig = z.infer<typeof CodeFormatConfigSchema>;

const NormalizedFormatConfigSchema = z.object({
  tabWidth: z.number(),
  useTabs: z.boolean(),
  printWidth: z.number(),
  semi: z.boolean(),
  singleQuote: z.boolean(),
  trailingComma: z.boolean(),
  endOfLine: z.union([z.literal('lf'), z.literal('crlf'), z.literal('cr')]),
});
export type NormalizedFormatConfig = z.infer<typeof NormalizedFormatConfigSchema>;

/**
 * code-theme.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

export const CodeThemeConfigSchema = z.record(z.string(), z.string());
export type CodeThemeConfig = z.infer<typeof CodeThemeConfigSchema>;

/**
 * code-model.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const CodeMarkKindSchema = z.union([z.literal('highlight'), z.literal('tooltip'), z.literal('message')]);
export type CodeMarkKind = z.infer<typeof CodeMarkKindSchema>;

const CodeMarkToneSchema = z.union([z.literal('error'), z.literal('warning'), z.literal('info'), z.literal('success'), z.literal('neutral')]);
export type CodeMarkTone = z.infer<typeof CodeMarkToneSchema>;

export const CodeMarkSchema = z.object({
  id: z.string(),
  from: z.number(),
  to: z.number(),
  kind: CodeMarkKindSchema,
  tone: CodeMarkToneSchema,
  message: z.string().optional(),
  title: z.string().optional(),
  body: z.string().optional(),
  className: z.string().optional(),
});
export type CodeMark = z.infer<typeof CodeMarkSchema>;

const CodeMarkInputSchema = z.object({
  id: z.unknown().optional(),
  from: z.unknown().optional(),
  to: z.unknown().optional(),
  kind: z.unknown().optional(),
  tone: z.unknown().optional(),
  message: z.unknown().optional(),
  title: z.unknown().optional(),
  body: z.unknown().optional(),
  className: z.unknown().optional(),
});
export type CodeMarkInput = z.infer<typeof CodeMarkInputSchema>;

export const CodeDocumentSchema = z.object({
  $schema: z.literal('iswc-code-doc/v1'),
  lang: z.string(),
  value: z.string(),
  marks: z.array(CodeMarkSchema),
  format: CodeFormatConfigSchema.optional(),
  theme: CodeThemeConfigSchema.optional(),
});
export type CodeDocument = z.infer<typeof CodeDocumentSchema>;

export const CodeDocOptsSchema = z.object({
  lang: z.string().optional(),
  marks: z.array(CodeMarkInputSchema).optional(),
  format: CodeFormatConfigSchema.optional(),
  theme: CodeThemeConfigSchema.optional(),
});
export type CodeDocOpts = z.infer<typeof CodeDocOptsSchema>;

const CodeDocumentInputSchema = z.object({
  $schema: z.string().optional(),
  value: z.unknown().optional(),
  lang: z.unknown().optional(),
  marks: z.array(CodeMarkInputSchema).optional(),
  format: z.custom<z.infer<typeof CodeFormatConfigSchema>>().optional(),
  theme: z.custom<z.infer<typeof CodeThemeConfigSchema>>().optional(),
});
export type CodeDocumentInput = z.infer<typeof CodeDocumentInputSchema>;

/**
 * code.preview.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const CodeDocSchema = CodeDocumentSchema;
export type CodeDoc = z.infer<typeof CodeDocSchema>;

type CodeElement = HTMLElement & {
  lang: string;
  mode: 'inline' | 'block';
  value: string;
  lineNumbers: boolean | string;
  ready: boolean;
  themeConfig: CodeThemeConfig | null;
  setMarks(marks: readonly CodeMarkInput[]): void;
  code2json(opts: { marks?: readonly CodeMarkInput[] }): CodeDocument;
  setDocument(doc: CodeDocument): void;
  format(): void;
  refresh(): void;
};

const IswcCodeElSchema = z.custom<CodeElement>(
  (value) => typeof HTMLElement !== "undefined" && value instanceof HTMLElement,
);
export type IswcCodeEl = z.infer<typeof IswcCodeElSchema>;

type FormatElement = HTMLElement & {
  format(): void;
};

const IswcFormatElSchema = z.custom<FormatElement>(
  (value) => typeof HTMLElement !== "undefined" && value instanceof HTMLElement,
);
export type IswcFormatEl = z.infer<typeof IswcFormatElSchema>;

/**
 * code.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const CodeLangDefSchema = z.object({
  id: z.string(),
  aliases: z.array(z.string()).optional(),
  heavy: z.boolean().optional(),
  load: z.function({ input: [], output: z.promise(z.void()) }).optional(),
  lineClass: z.function({ input: [z.string()], output: z.union([z.string(), z.null()]) }).optional(),
});
export type CodeLangDef = z.infer<typeof CodeLangDefSchema>;

type TooltipElement = HTMLElement & {
  open: boolean;
};

const IswcTooltipElSchema = z.custom<TooltipElement>(
  (value) => typeof HTMLElement !== "undefined" && value instanceof HTMLElement,
);
export type IswcTooltipEl = z.infer<typeof IswcTooltipElSchema>;

const HighlightLineSchema = z.custom<CoreHighlightLine>();
export type HighlightLine = z.infer<typeof HighlightLineSchema>;

const HighlightResultSchema = z.object({
  lines: z.array(HighlightLineSchema),
  html: z.string(),
  withNumbers: z.boolean(),
});
export type HighlightResult = z.infer<typeof HighlightResultSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type CodeEventos = { 'iswc-change': { value: string; formatted?: boolean; format?: string }; 'iswc-error': { error: string }; 'iswc-ready': { lang: string; value: string }; 'iswc-input': { value: string }; 'iswc-cursor': { line: number; ch: number; index: number }; 'iswc-mark-activate': { mark: unknown; phase: 'enter' | 'leave' } };
