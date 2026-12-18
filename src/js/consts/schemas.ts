// @contexto INDICE.md · src/js/consts/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/consts`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import { z } from '../base/zod.js';

/**
 * componentes.schemas.ts — forma de las `props` de cada componente y tipos auxiliares de la base.
 *
 * Regla: los tipos salen de `z.infer<>`; no hay `type`/`interface` sueltos fuera de `schemas.ts`.
 * Datos que vienen de fuera (API, URL, almacenamiento) se PARSEAN con su schema (`safeParse`),
 * nunca se castean con `as`.
 */

/** `<iswu-app>`: el shell. Recibe la vista activa. */
export const IswuAppPropsSchema = z.object({
  vista: z.string().default('hola'),
});
export type IswuAppProps = z.infer<typeof IswuAppPropsSchema>;

/** `<iswu-hola>`: pantalla de bienvenida. `modal` abre/cierra el modal. */
export const IswuHolaPropsSchema = z.object({
  modal: z.boolean().default(false),
});
export type IswuHolaProps = z.infer<typeof IswuHolaPropsSchema>;

/** `<iswm-estudio-medios>`: el shell de la vista «estudio». `titulo` es el encabezado de la página. */
export const IswmEstudioMediosPropsSchema = z.object({
  titulo: z.string().default('Estudio de medios'),
});
export type IswmEstudioMediosProps = z.infer<typeof IswmEstudioMediosPropsSchema>;

/** Tarjeta de la portada (dominio de la vista `hola`). */
export const CaracteristicaSchema = z.object({ icono: z.string(), titulo: z.string().min(1), texto: z.string().min(1) });
export type Caracteristica = z.infer<typeof CaracteristicaSchema>;

/** Comando para empezar, con su propósito. */
export const StartStepSchema = z.object({ comando: z.string().min(1), para: z.string().min(1) });
export type StartStep = z.infer<typeof StartStepSchema>;

/** Base (`component.ts`): atributos e hijos del helper `el()`. */
export type Attributes = Record<string, unknown>;

/**
 * @deprecated Renombrado a `Attributes` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 6: no usar en código nuevo.
 */
export type Atributos = Attributes;
export type Children = Array<Node | string | null | undefined> | Node | string | null | undefined;

/**
 * demo.schemas.ts — playground `iswc-preview/v1` de cada componente (`<tag>.json`) y el índice de la
 * galería (`view/demo/manifest.json`). La forma canónica completa vive en el kit
 * (`@iswc/component-schemas`, pineado en deno.json; los guardianes validan contra ella); aquí va lo
 * que la galería usa en runtime, con `.passthrough()` para no romper campos extra.
 */

/** `attr:x` escribe el atributo · `prop:x` la propiedad JS · `props:x` mezcla `{ x }` en `.props`. */
export const ControlDemoSchema = z.object({
  control: z.enum(['select', 'text', 'boolean', 'number']),
  prop: z.string().regex(/^(?:(?:attr|prop|props):)?[\w-]+$/),
  label: z.string(),
  default: z.unknown().optional(),
  options: z.array(z.unknown()).optional(),
}).passthrough();
export type ControlDemo = z.infer<typeof ControlDemoSchema>;

export const BlockDemoSchema = z.object({
  kind: z.enum(['demo', 'html', 'callout', 'code', 'table', 'lede']).optional(),
  html: z.union([z.string(), z.array(z.string())]).optional(),
  target: z.string().optional(),
  props: z.record(z.string(), z.unknown()).optional(),
  controls: z.array(ControlDemoSchema).optional(),
}).passthrough();
export type BlockDemo = z.infer<typeof BlockDemoSchema>;

/**
 * Marcador de candidato a iswc-base: componente general de la app (sin dominio) que se evalúa
 * periódicamente para subirlo al kit. Misma forma que `ReusoCandidatoSchema` del kit. Solo el nombre canónico
 * `iswc-base` (el histórico no se acepta: el codemod de nomenclatura del kit lo corrige con `--raiz=<app>`).
 */
export const ReusoDemoSchema = z.object({
  candidato: z.literal('iswc-base'),
  motivo: z.string().trim().min(10),
  propuesta: z.string().regex(/^iswc-[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  cubre: z.string().regex(/^iswc-[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
}).strict();
export type ReusoDemo = z.infer<typeof ReusoDemoSchema>;

export const DefinicionDemoSchema = z.object({
  $schema: z.literal('iswc-preview/v1'),
  tag: z.string().regex(/^[a-z][a-z0-9]*-[a-z0-9-]+$/),
  category: z.string(),
  navTitle: z.string(),
  title: z.string(),
  storageKey: z.string(),
  sections: z.array(z.object({ id: z.string(), title: z.string().optional(), blocks: z.array(BlockDemoSchema) }).passthrough()).min(1),
  reuso: ReusoDemoSchema.optional(),
}).passthrough();
export type DefinicionDemo = z.infer<typeof DefinicionDemoSchema>;

/**
 * El índice de la galería: una línea por componente (`{ tag, file }`), con `file` relativo a
 * `view/demo/`. Admite el sufijo de cache-busting (`?v=<hash>`) que usa el build.
 */
export const ManifestDemoSchema = z.array(z.object({ tag: z.string(), file: z.string().regex(/\.json(?:\?.*)?$/) }));
export type ManifestDemo = z.infer<typeof ManifestDemoSchema>;

/** Lo que la galería usa del loader del kit. */
export type LoaderGallery = { load: (...t: string[]) => Promise<unknown>; selfBase: string };
export type WithProps = HTMLElement & { props?: Record<string, unknown> };

/**
 * loader.schemas.ts — lo que la app usa del loader del kit (`globalThis.iswcLoader`).
 * La forma canónica completa vive en el kit (`@iswc/loader-schemas`, pineado en deno.json);
 * aquí solo el subconjunto que la app llama, validado en runtime.
 */

const fn = <T>() => z.custom<T>((v) => typeof v === 'function');

export const LoaderAppSchema = z.object({
  registerApp: fn<(mapa: Record<string, string | { href: string; type?: 'module' | 'classic' }>, opts?: { installSheets?: boolean }) => unknown>(),
  load: fn<(...tags: string[]) => Promise<unknown>>(),
}).passthrough();
export type LoaderApp = z.infer<typeof LoaderAppSchema>;

/**
 * @deprecated Renombrado a `Children` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 6: no usar en código nuevo.
 */
export type Hijos = Children;

/**
 * @deprecated Renombrado a `StartStepSchema` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 6: no usar en código nuevo.
 */
export const PasoInicioSchema = StartStepSchema;

/**
 * @deprecated Renombrado a `StartStep` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 6: no usar en código nuevo.
 */
export type PasoInicio = StartStep;

/**
 * @deprecated Renombrado a `BlockDemoSchema` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 6: no usar en código nuevo.
 */
export const BloqueDemoSchema = BlockDemoSchema;

/**
 * @deprecated Renombrado a `BlockDemo` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 6: no usar en código nuevo.
 */
export type BloqueDemo = BlockDemo;

/**
 * @deprecated Renombrado a `LoaderGallery` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 6: no usar en código nuevo.
 */
export type LoaderGaleria = LoaderGallery;

/**
 * @deprecated Renombrado a `WithProps` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 6: no usar en código nuevo.
 */
export type ConProps = WithProps;
