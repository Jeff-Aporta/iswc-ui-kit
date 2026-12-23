// @contexto INDICE.md · src/js/components/iswu/forms/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/forms`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import { type IswcFormControlEventos } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { z } from 'zod';

/**
 * api-credentials.schemas.ts — tipos de `<iswc-api-credentials>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ApiCredentialsEventos = { 'iswc-credential-save': { integration: string; actualizado: string }; 'iswc-credential-copy': { ok: boolean }; 'iswc-credential-error': { message: string }; 'iswc-credential-input': { length: number }; 'iswc-credential-change': { length: number }; };

/**
 * btn-ref.schemas.ts — tipos de `<iswc-btn-ref>`.
 */

/** Una fila de la entidad (el dato crudo del motor DER). */
export type BtnRefRegistro = Record<string, unknown>;

/** La definicion de la entidad DER que el componente recibe (`esquema`). */
export type BtnRefEsquema = { plural: string; singular?: string; schema?: { columns?: Record<string, { type?: string; pk?: boolean; listar?: boolean }> }; };

/**
 * El motor DER de navegador (lo que el componente usa para leer y dar de alta).
 * Es el contrato minimo del motor (`crearMotorNavegador`): consultar, obtener e insertar.
 */
export type BtnRefMotor = { abrir(): Promise<void>; consultar(plural: string, spec?: { where?: unknown; page?: number; pageSize?: number }): Promise<BtnRefRegistro[]>; obtener(plural: string, pk: unknown): Promise<BtnRefRegistro | null>; insertar(plural: string, fila: BtnRefRegistro): Promise<BtnRefRegistro>; };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type BtnRefEventos = IswcFormControlEventos & { 'iswc-btn-ref-pick': { value: string; label: string; record: BtnRefRegistro }; 'iswc-btn-ref-create': { value: string; label: string; record: BtnRefRegistro }; 'iswc-selected-record': { record: BtnRefRegistro; records: BtnRefRegistro[]; value: string; label: string }; 'iswc-change': { value: string }; 'iswc-input': { value: string }; 'iswc-typing-end': { value: string }; };

/**
 * checkbox.schemas.ts — tipos de `<iswc-checkbox>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type CheckboxEventos = IswcFormControlEventos & { 'iswc-change': { checked: boolean; value: string } };

/**
 * color-picker.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const EyeDropperConstructorSchema = z.object({
  new: z.function({ input: [], output: z.unknown() /* TODO: ref EyeDropperInterface */ }),
});

const WindowWithEyeDropperSchema = z.object({
  EyeDropper: EyeDropperConstructorSchema.optional(),
});
export type WindowWithEyeDropper = z.infer<typeof WindowWithEyeDropperSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ColorPickerEventos = IswcFormControlEventos & { 'iswc-input': { value: string }; 'iswc-change': { value: string } };

/**
 * combobox.schemas.ts — tipos de `<iswc-combobox>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ComboboxEventos = IswcFormControlEventos & { 'iswc-show': Record<string, never>; 'iswc-hide': Record<string, never>; 'iswc-input': { value: string }; 'iswc-change': { value: string } };

/**
 * date-field-core.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const SectionMetaSchema = z.object({
  len: z.number(),
  min: z.number(),
  max: z.number(),
  label: z.string(),
  values: z.array(z.unknown() /* TODO: cannot convert */).optional(),
});
export type SectionMeta = z.infer<typeof SectionMetaSchema>;

const PartsSchema = z.object({
  year: z.number().optional(),
  month: z.number().optional(),
  day: z.number().optional(),
  hour: z.number().optional(),
  minute: z.number().optional(),
  second: z.number().optional(),
  meridiem: z.union([z.literal('AM'), z.literal('PM')]).optional(),
});
export type Parts = z.infer<typeof PartsSchema>;

const FieldKindSchema = z.union([z.literal('date'), z.literal('time'), z.literal('datetime')]);
export type FieldKind = z.infer<typeof FieldKindSchema>;

const SectionFieldOptionsSchema = z.object({
  container: z.unknown() /* TODO: ref HTMLElement */,
  kind: FieldKindSchema.optional(),
  locale: z.string().optional(),
  ampm: z.boolean().optional(),
  seconds: z.boolean().optional(),
  onChange: z.function({ input: [z.string()], output: z.void() }).optional(),
});
export type SectionFieldOptions = z.infer<typeof SectionFieldOptionsSchema>;

/**
 * date-field-element.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const DateFieldKindSchema = z.union([z.literal('date'), z.literal('time'), z.literal('datetime')]);
export type DateFieldKind = z.infer<typeof DateFieldKindSchema>;

const DefineDateFieldOptsSchema = z.object({
  tag: z.string(),
  kind: DateFieldKindSchema,
  /** CSS del tag (`import css from 'iswc:css'` en el módulo que llama a la fábrica). */
  css: z.string(),
});
export type DefineDateFieldOpts = z.infer<typeof DefineDateFieldOptsSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type DateFieldEventos = IswcFormControlEventos & { 'iswc-input': { value: string }; 'iswc-change': { value: string } };

/**
 * date-picker.schemas.ts — tipos de `<iswc-date-picker>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type DatePickerEventos = { 'iswc-view-change': { view: string }; 'iswc-month-change': { month: string }; 'iswc-day-hover': { iso: string }; 'iswc-day-focus': { iso: string }; 'iswc-change': { value: string } | { start: string | null; end: string | null } };

/**
 * date-range-picker.schemas.ts — tipos de `<iswc-date-range-picker>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type DateRangePickerEventos = { 'iswc-change': { start: string | null; end: string | null; source?: string }; 'iswc-month-change': { month: string } };

/**
 * date-utils.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const ClockTimeSchema = z.object({
  h: z.number(),
  m: z.number(),
  s: z.number(),
});
export type ClockTime = z.infer<typeof ClockTimeSchema>;

const WeekdayLabelsOptsSchema = z.object({
  width: z.union([z.literal('short'), z.literal('long'), z.literal('narrow')]).optional(),
  firstDay: z.number().optional(),
});
export type WeekdayLabelsOpts = z.infer<typeof WeekdayLabelsOptsSchema>;

const MonthLabelsOptsSchema = z.object({
  width: z.union([z.literal('short'), z.literal('long'), z.literal('narrow')]).optional(),
  year: z.number().optional(),
});
export type MonthLabelsOpts = z.infer<typeof MonthLabelsOptsSchema>;

const FormatDateOptsSchema = z.intersection(z.unknown() /* TODO: cannot convert */, z.object({
  dateStyle: z.union([z.literal('full'), z.literal('long'), z.literal('medium'), z.literal('short')]).optional(),
  timeStyle: z.union([z.literal('full'), z.literal('long'), z.literal('medium'), z.literal('short')]).optional(),
}));
export type FormatDateOpts = z.infer<typeof FormatDateOptsSchema>;

const FormatTimeOptsSchema = z.object({
  seconds: z.boolean().optional(),
  hour12: z.boolean().optional(),
});
export type FormatTimeOpts = z.infer<typeof FormatTimeOptsSchema>;

/**
 * discount-control.schemas.ts — tipos de `<iswc-discount-control>`.
 */

/** Cómo descuenta: un porcentaje del importe o un monto fijo. */
export type DiscountType = 'percent' | 'amount';

/** Un descuento o una promoción. */
export type Discount = { /** El identificador (el que se aplica y el que se guarda). */ id: string; /** El nombre que ve la persona. */ name: string; /** Cómo descuenta: `percent` (porcentaje) o `amount` (monto fijo). */ type: DiscountType; /** El valor: el porcentaje (0-100) o el monto fijo. */ value: number; /** El importe mínimo para que el descuento sea aplicable (si lo hay). */ minAmount?: number; /** La descripción (la nota de la promoción). */ description?: string; /** Si el descuento está vigente (`false` = no se puede aplicar). */ active?: boolean; };

/** El resumen del descuento aplicado (lo que avisa el componente). */
export type DiscountSummary = { /** El importe base (el consumo al que se le aplica el descuento). */ amount: number; /** Lo que descuenta (cero si no hay descuento aplicado). */ discount: number; /** El total después del descuento. */ total: number; /** La moneda (código ISO 4217). */ currency: string; };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type DiscountControlEvents = { 'iswc-discount-apply': { id: string; name: string; type: DiscountType; value: number } & DiscountSummary; 'iswc-discount-remove': DiscountSummary; };

/**
 * doc-editor.schemas.ts — tipos de `<iswc-doc-editor>`.
 */

/** Un bloque del documento (modo `bloques`). */
export type Bloque = { id: string; type: string; text: string; checked: boolean };

/** El modo del editor: `bloques` (por defecto) o `markdown`. */
export type ModoEditor = 'bloques' | 'markdown';

/**
 * Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts.
 *
 * `iswc-change` lleva siempre los tres campos: en modo `bloques`, `blocks` es el array de bloques y
 * `value` su JSON; en modo `markdown`, `blocks` va vacío y `value` es el texto markdown.
 */
export type DocEditorEventos = { 'iswc-focus': { id: string }; 'iswc-change': { mode: ModoEditor; blocks: Bloque[]; value: string }; };

/**
 * dropzone.schemas.ts — tipos de `<iswc-dropzone>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type DropzoneEventos = { 'iswc-error': { id?: string | null; file?: File; reason: 'max-files' | 'max-size' | 'accept'; limit?: number }; 'iswc-upload-start': { id: string; file: File }; 'iswc-upload-progress': { id: string; file: File; progress: number }; 'iswc-upload-end': { id: string; file: File; ok: boolean }; 'iswc-files-change': { files: { id: string; file: File; name: string; size: number; type: string; status: string; progress: number; url: string }[] } };

/**
 * duration-picker.schemas.ts — tipos de `<iswc-duration-picker>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type DurationPickerEventos = { 'iswc-change': { value: number; text: string }; 'iswc-input': undefined };

/**
 * file-input.schemas.ts — tipos de `<iswc-file-input>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type FileInputEventos = { 'iswc-change': { files: File[] } };

/**
 * full-calendar.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const CalEventSchema = z.object({
  id: z.string(),
  title: z.string(),
  date: z.string(),
  start: z.string().optional(),
  end: z.string().optional(),
  color: z.string().optional(),
  tipo: z.enum(["evento", "reserva"]).optional(),
  mesa: z.string().optional(),
  cliente: z.string().optional(),
  estado: z.string().optional(),
  turno: z.string().optional(),
  personas: z.number().optional(),
  notas: z.string().optional(),
});
export type CalEvent = z.infer<typeof CalEventSchema>;

/** Una reserva del calendario: la fila de la base de datos del navegador (o la de un evento). */
export const ReservaSchema = z.object({
  id: z.string(),
  fecha: z.string(),
  hora: z.string().optional(),
  mesa: z.string().optional(),
  cliente: z.string().optional(),
  estado: z.string().optional(),
  turno: z.string().optional(),
  personas: z.number().optional(),
  notas: z.string().optional(),
});
export type Reserva = z.infer<typeof ReservaSchema>;

const ViewSchema = z.union([z.literal('month'), z.literal('week'), z.literal('day')]);
export type View = z.infer<typeof ViewSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type FullCalendarEventos = { 'iswc-view-change': { view: View; date: string }; 'iswc-day-click': { date: string }; 'iswc-event-click': { event: CalEvent | undefined; date: string }; 'iswc-reserva-click': { reserva: Reserva; fecha: string }; 'iswc-reserva-cambio': { reserva: Reserva; estado: string }; 'iswc-mesas-reservadas': { fecha: string; mesas: string[] }; };

/**
 * text-editor.schemas.ts — tipos del EDITOR DE TEXTO (la pieza que `iswc-inline-edit` e
 * `iswc-txt-edit` parametrizan por contexto).
 */

/** Las opciones de la fabrica: el tag, su hoja y el contexto que edita. */
export type TextEditorOpts = { tag: string; css: string; context: 'inline' | 'file' };

/** Los eventos del editor de texto: los del contexto en linea y los del contexto de fichero. */
export type TextEditorEventos = { 'iswc-edit': Record<string, never>; 'iswc-save': { value: string; previous: string | null }; 'iswc-cancel': { value: string; previous: string | null }; 'iswc-change': { value: string }; 'iswc-load': { bytes: number }; 'iswc-error': { reason: string } };

/**
 * inline-edit.schemas.ts — tipos de `<iswc-inline-edit>` (el editor de texto en su contexto en linea).
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type InlineEditEventos = TextEditorEventos;

/**
 * masks-tokens.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const MaskTokenDefSchema = z.object({
  re: z.unknown() /* TODO: ref RegExp */,
  transform: z.function({ input: [z.string()], output: z.string() }),
  required: z.boolean(),
});
export type MaskTokenDef = z.infer<typeof MaskTokenDefSchema>;

const SlotTokenSchema = z.object({
  kind: z.literal('token'),
  char: z.string(),
  re: z.unknown() /* TODO: ref RegExp */,
  transform: z.function({ input: [z.string()], output: z.string() }),
  required: z.boolean(),
});
export type SlotToken = z.infer<typeof SlotTokenSchema>;

const SlotLiteralSchema = z.object({
  kind: z.literal('literal'),
  char: z.string(),
});

const SlotSchema = z.union([SlotTokenSchema, SlotLiteralSchema]);
export type Slot = z.infer<typeof SlotSchema>;

/**
 * input.schemas.ts — tipos de `<iswc-input>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type InputEventos = IswcFormControlEventos & { 'iswc-input': { value: string }; 'iswc-change': { value: string }; 'iswc-typing-end': { value: string }; 'iswc-enter': { value: string }; 'iswc-otp': { code: string } };

/**
 * masked-input.schemas.ts — tipos de `<iswc-masked-input>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type MaskedInputEventos = IswcFormControlEventos & { 'iswc-change': { value: string }; 'iswc-input': undefined; 'iswc-complete': undefined };

/**
 * mention.schemas.ts — tipos de `<iswc-mention>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type MentionEventos = IswcFormControlEventos & { 'iswc-change': { value: string }; 'iswc-input': undefined; 'iswc-select': { trigger: string; item: string; range: [number, number] } };

/**
 * modifier-picker.schemas.ts — tipos de `<iswc-modifier-picker>`.
 */

/** Un extra (un modificador del producto): lo que se puede elegir y lo que suma al producto. */
export type Extra = { /** El identificador (el que se guarda y el que se avisa). */ id: string; /** El nombre que ve la persona. */ name: string; /** Lo que suma al producto (cero si el extra es gratis). */ price: number; /** Si el extra está disponible (`false` = no se puede elegir). */ available?: boolean; };

/** Un extra elegido (con su nota, si la tiene). */
export type SelectedExtra = { /** El identificador del extra. */ id: string; /** El nombre que ve la persona. */ name: string; /** Lo que suma al producto. */ price: number; /** La nota del ítem (lo que la persona escribe para ese extra). */ note: string; };

/** El resumen de la selección (lo que avisa el componente). */
export type ModifierSummary = { /** Los extras elegidos (con su nota). */ selected: SelectedExtra[]; /** Cuántos extras hay elegidos. */ count: number; /** El mínimo de extras a elegir. */ min: number; /** El máximo de extras a elegir (0 = sin máximo). */ max: number; /** Lo que suman los extras (el precio que se suma al producto). */ extraTotal: number; /** El precio del producto con los extras sumados. */ total: number; /** El precio del producto sin extras. */ productPrice: number; /** La moneda (código ISO 4217). */ currency: string; /** `true` cuando la selección cumple el mínimo (y no pasa del máximo). */ valid: boolean; };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ModifierPickerEvents = { 'iswc-modifier-change': ModifierSummary; 'iswc-modifier-apply': ModifierSummary; };

/**
 * money-input.schemas.ts — tipos de `<iswc-money-input>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type MoneyInputEventos = { 'iswc-money-change': { value: number; currency: string; decimals: number; formatted: string }; };

/**
 * month-calendar.schemas.ts — tipos de `<iswc-month-calendar>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type MonthCalendarEventos = { 'iswc-change': { value: string; year: number; month: number } };

/**
 * picker-element.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const PickerKindSchema = z.union([z.literal('date'), z.literal('time'), z.literal('datetime')]);

const PickerPanelDefSchema = z.intersection(z.unknown() /* TODO: ref HTMLElement */, z.object({
  dataset: z.object({
  role: z.string().optional(),
  which: z.string().optional(),
  sync: z.string().optional(),
}),
  setAttribute: z.function({ input: [z.string(), z.string()], output: z.void() }),
  removeAttribute: z.function({ input: [z.string()], output: z.void() }),
  focus: z.function({ input: [z.object({
  preventScroll: z.boolean().optional(),
})], output: z.void() }),
  addEventListener: z.function({ input: [z.string(), z.unknown() /* TODO: ref EventListener */, z.union([z.unknown() /* TODO: ref AddEventListenerOptions */, z.boolean()])], output: z.void() }),
  removeEventListener: z.function({ input: [z.string(), z.unknown() /* TODO: ref EventListener */], output: z.void() }),
}));
export type PickerPanelDef = z.infer<typeof PickerPanelDefSchema>;

const PickerFieldSchema = z.intersection(z.unknown() /* TODO: ref HTMLElement */, z.object({
  value: z.string(),
  setAttribute: z.function({ input: [z.string(), z.string()], output: z.void() }),
  removeAttribute: z.function({ input: [z.string()], output: z.void() }),
  checkValidity: z.function({ input: [], output: z.boolean() }).optional(),
  reportValidity: z.function({ input: [], output: z.boolean() }).optional(),
  focus: z.function({ input: [z.object({
  preventScroll: z.boolean().optional(),
})], output: z.void() }).optional(),
}));
export type PickerField = z.infer<typeof PickerFieldSchema>;

const PanelsBuilderSchema = z.array(z.function({ input: [z.object({
  host: z.unknown() /* TODO: ref HTMLElement */,
  range: z.boolean(),
})], output: z.unknown() /* TODO: ref PickerPanelDef */ }));

const DefinePickerInputOptsSchema = z.object({
  tag: z.string(),
  kind: PickerKindSchema,
  /** CSS del tag (`import css from 'iswc:css'` en el módulo que llama a la fábrica). */
  css: z.string(),
  fieldTag: z.string(),
  panels: PanelsBuilderSchema,
  range: z.boolean().optional(),
  styleAttrs: z.record(z.string(), z.string()).optional(),
});
export type DefinePickerInputOpts = z.infer<typeof DefinePickerInputOptsSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type PickerInputEventos = { 'iswc-show': Record<string, never>; 'iswc-hide': Record<string, never>; 'iswc-change': { value: string; source: string } };

/**
 * pin-input.schemas.ts — tipos de `<iswc-pin-input>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type PinInputEventos = { 'iswc-pin-change': { value: string; index: number }; 'iswc-otp': { code: string }; 'iswc-pin-complete': { value: string } };

/**
 * radio-group.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const IswcRadioElementSchema = z.object({
  value: z.string(),
  checked: z.boolean(),
  disabled: z.boolean(),
  syncFromGroup: z.function({ input: [], output: z.void() }).optional(),
});
export type IswcRadioElement = z.infer<typeof IswcRadioElementSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type RadioGroupEventos = IswcFormControlEventos & { 'iswc-change': { value: string } };

/**
 * radio.schemas.ts — tipos de `<iswc-radio>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type RadioEventos = { 'iswc-radio-select': { value: string } };

/**
 * rating.schemas.ts — tipos de `<iswc-rating>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type RatingEventos = IswcFormControlEventos & { 'iswc-change': { value: number; label: string }; 'iswc-hover': { value: number; phantomValue: number | null; label: string } };

/**
 * rte.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const RteCommandDefSchema = z.object({
  icon: z.string().optional(),
  title: z.string().optional(),
  run: z.function({ input: [z.unknown() /* TODO: ref HTMLElement */], output: z.void() }),
});
export type RteCommandDef = z.infer<typeof RteCommandDefSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type RteEventos = { 'iswc-blur': undefined; 'iswc-source-change': { source: boolean }; 'iswc-input': undefined; 'iswc-change': { value: string; text: string } };

/**
 * select.schemas.ts — tipos de `<iswc-select>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type SelectEventos = IswcFormControlEventos & { 'iswc-change': { value: string; values: string[] }; 'iswc-show': Record<string, never>; 'iswc-hide': Record<string, never> };

/**
 * signature.schemas.ts — tipos de `<iswc-signature>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type SignatureEventos = { 'iswc-change': { strokes: { x: number; y: number }[][] }; 'iswc-stroke-end': { dataURL: string } };

/**
 * slider.schemas.ts — tipos de `<iswc-slider>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type SliderEventos = IswcFormControlEventos & { 'iswc-input': { value: number | number[]; values: number[] }; 'iswc-change': { value: number | number[]; values: number[] } };

/**
 * switch.schemas.ts — tipos de `<iswc-switch>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type SwitchEventos = IswcFormControlEventos & { 'iswc-change': { checked: boolean; value: string } };

/**
 * tenant-selector.schemas.ts — props de `<iswc-tenant-selector>`.
 */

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

/**
 * textarea.schemas.ts — tipos de `<iswc-textarea>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type TextareaEventos = IswcFormControlEventos & { 'iswc-input': { value: string }; 'iswc-change': { value: string } };

/**
 * time-clock.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const ParsedTimeSchema = z.object({
  h: z.number(),
  m: z.number(),
  s: z.number(),
});
export type ParsedTime = z.infer<typeof ParsedTimeSchema>;

const RingItemSchema = z.object({
  label: z.string(),
  raw: z.number(),
});
export type RingItem = z.infer<typeof RingItemSchema>;

const TimeClockViewSchema = z.union([z.literal('hours'), z.literal('minutes'), z.literal('seconds')]);
export type TimeClockView = z.infer<typeof TimeClockViewSchema>;

const MeridiemSchema = z.union([z.literal('AM'), z.literal('PM')]);
export type Meridiem = z.infer<typeof MeridiemSchema>;

const CommitOptsSchema = z.object({
  advance: z.boolean().optional(),
});
export type CommitOpts = z.infer<typeof CommitOptsSchema>;

const PickOptsSchema = z.object({
  advance: z.boolean().optional(),
});
export type PickOpts = z.infer<typeof PickOptsSchema>;

const OptionInputSchema = z.object({
  label: z.string(),
  raw: z.union([z.string(), z.number()]),
  selected: z.boolean(),
  disabled: z.boolean(),
});
export type OptionInput = z.infer<typeof OptionInputSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type TimeClockEventos = { 'iswc-view-change': { view: TimeClockView }; 'iswc-change': { value: string } };

/**
 * tips-input.schemas.ts — tipos de `<iswc-tips-input>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase. */
export type TipsInputEventos = { 'iswc-tips-change': { mode: 'percent' | 'amount'; percent: number; amount: number; base: number; total: number; currency: string; decimals: number; formatted: string; }; };

/**
 * year-calendar.schemas.ts — tipos de `<iswc-year-calendar>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type YearCalendarEventos = { 'iswc-change': { value: string; year: number } };

/** Eventos de `<iswc-angle-dial>` (HOW-6): `declare static events` en la clase. */
export type AngleDialEventos = { 'iswc-input': { value: number }; 'iswc-change': { value: number } };

/** Eventos de `<iswc-color-range>` (HOW-6): `declare static events` en la clase. */
export type ColorRangeEventos = { 'iswc-input': { value: number }; 'iswc-change': { value: number } };
