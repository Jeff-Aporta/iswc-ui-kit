// @contexto INDICE.md · src/js/components/iswm/files/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswm/files`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import { z } from 'zod';
import type { TextEditorEventos } from '../../iswu/forms/schemas.ts';

/**
 * csv-edit.schemas.ts — tipos de `<iswc-csv-edit>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type CsvEditEventos = { 'iswc-change': { value: string; rows: number }; 'iswc-load': { rows: number }; 'iswc-error': { reason: string } };

/**
 * csv-view.schemas.ts — tipos de `<iswc-csv-view>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type CsvViewEventos = { 'iswc-load': { rows: number }; 'iswc-error': { reason: string } };

/**
 * docx-view.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const MammothApiSchema = z.object({
  convertToHtml: z.function({ input: [z.object({
  arrayBuffer: z.unknown() /* TODO: ref ArrayBuffer */,
})], output: z.promise(z.object({
  value: z.string(),
})) }),
});
export type MammothApi = z.infer<typeof MammothApiSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type DocxViewEventos = { 'iswc-load': undefined; 'iswc-error': { reason: string } };

/**
 * file-edit.schemas.ts — tipos de `<iswc-file-edit>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type FileEditEventos = { 'iswc-error': { reason: string; kind: string }; 'iswc-load': unknown; 'iswc-change': unknown; 'iswc-dispatch': { tag: string; kind: string; mode: string } };

/**
 * file-source.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const FileSourceSchema = z.union([z.object({
  kind: z.literal('empty'),
}), z.object({
  kind: z.literal('content'),
  content: z.string(),
}), z.object({
  kind: z.literal('src'),
  src: z.string(),
})]);
export type FileSource = z.infer<typeof FileSourceSchema>;

/**
 * file-view.schemas.ts — tipos de `<iswc-file-view>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type FileViewEventos = { 'iswc-error': { reason: string; kind: string }; 'iswc-load': unknown; 'iswc-dispatch': { tag: string; kind: string; mode: string } };

/**
 * mime-map.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const FileKindSchema = z.union([z.literal('txt'), z.literal('csv'), z.literal('pdf'), z.literal('docx'), z.literal('pptx'), z.literal('unknown')]);
export type FileKind = z.infer<typeof FileKindSchema>;

const FileDispatchSchema = z.object({
  kind: FileKindSchema,
  viewTag: z.union([z.string(), z.null()]),
  editTag: z.union([z.string(), z.null()]),
  tag: z.union([z.string(), z.null()]),
  unsupported: z.boolean(),
});
export type FileDispatch = z.infer<typeof FileDispatchSchema>;

/**
 * pptx-view.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const ZipLikeSchema = z.object({
  loadAsync: z.function({ input: [z.unknown() /* TODO: ref ArrayBuffer */], output: z.promise(z.object({
  file: z.function({ input: [z.string()], output: z.union([z.object({
  async: z.function({ input: [z.string()], output: z.promise(z.string()) }),
}), z.null()]) }),
  files: z.record(z.string(), z.unknown()),
})) }),
});
export type ZipLike = z.infer<typeof ZipLikeSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type PptxViewEventos = { 'iswc-load': { slides: number }; 'iswc-error': { reason: string } };

/**
 * txt-edit.schemas.ts — tipos de `<iswc-txt-edit>` (el editor de texto en su contexto de fichero).
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type TxtEditEventos = TextEditorEventos;

/**
 * txt-view.schemas.ts — tipos de `<iswc-txt-view>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type TxtViewEventos = { 'iswc-load': { bytes: number }; 'iswc-error': { reason: string } };

/**
 * file-explorer.ts — los tipos de `<iswc-file-explorer>`.
 */

/** Las clases de archivo que distingue el explorador. */
export const FILE_KINDS = ['image', 'sticker', 'audio', 'video', 'document'] as const;
export type ExplorerKind = (typeof FILE_KINDS)[number];
/** Cómo se ordena la lista (la ordena quien trae los datos). */
export const FILE_SORTS = ['newest', 'oldest', 'largest'] as const;
export type FileSort = (typeof FILE_SORTS)[number];
export const FILE_LAYOUTS = ['grid', 'list'] as const;
export type FileLayout = (typeof FILE_LAYOUTS)[number];

/** Uno de los tamaños de una imagen. */
export type ExplorerSize = { name: string; /** La extensión con que quedó: al optimizar puede cambiar. */ format: string; width: number; height: number; bytes: number; url: string };
/** Un archivo del explorador; una imagen con varios tamaños es UNO. */
export type ExplorerFile = { id: string; name: string; mime: string; kind: ExplorerKind; /** Con todos sus tamaños. */ bytes: number; date: string; url: string; thumb: string; /** De quién es, si hace falta decirlo. */ owner: string; /** Lo que conviene saber de él: «Se borra el 3 de febrero». */ note: string; removable: boolean; sizes: ExplorerSize[] };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type FileExplorerEventos = { 'iswc-files-more': undefined; 'iswc-files-query': { text: string; kind: ExplorerKind | ''; sort: FileSort }; 'iswc-files-select': { id: string }; 'iswc-files-open': { id: string; url: string }; 'iswc-files-remove': { id: string } };
