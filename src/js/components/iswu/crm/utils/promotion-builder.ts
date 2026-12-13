// @contexto INDICE.md · src/js/components/iswu/crm/README.md
/**
 * promotion-builder.ts — las reglas del asistente de promoción (SIN DOM): el borrador, los pasos que están
 * listos, el resumen y la fila que se guarda en la base de datos del navegador.
 *
 * Estas reglas viven aquí (y no en el componente) para que las pruebas las comprueben sin navegador.
 */
import type {
  PromotionAudience,
  PromotionAudienceType,
  PromotionBenefit,
  PromotionDiscountType,
  PromotionDraft,
  PromotionSpecs,
  PromotionSummary,
} from '../schemas/promotion-builder.schemas.js';

/** Los tipos de descuento que ofrece el asistente. */
export const DISCOUNT_TYPES = ['porcentaje', 'monto'] as const;

/** Los tipos de audiencia que ofrece el asistente. */
export const AUDIENCE_TYPES = ['grupo', 'segmento', 'no-inclusivo'] as const;

/** La audiencia que no incluye a nadie. */
export const NO_INCLUSIVO: PromotionAudienceType = 'no-inclusivo';

/** Un texto limpio (sin los espacios de más). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/** Un número (cero cuando no es un número). */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** El tipo de descuento (el que no está en la lista no existe). */
export function discountTypeOf(value: unknown): PromotionDiscountType {
  const texto = str(value) as PromotionDiscountType;
  return DISCOUNT_TYPES.includes(texto) ? texto : 'porcentaje';
}

/** El tipo de audiencia (el que no está en la lista no existe). */
export function audienceTypeOf(value: unknown): PromotionAudienceType {
  const texto = str(value) as PromotionAudienceType;
  return AUDIENCE_TYPES.includes(texto) ? texto : 'grupo';
}

/** El beneficio de un borrador (con el tipo y el valor ya limpios). */
export function benefitOf(type: unknown, value: unknown): PromotionBenefit {
  return { type: discountTypeOf(type), value: num(value) };
}

/** La audiencia de un borrador. */
export function audienceOf(type: unknown, id: unknown, name: unknown): PromotionAudience {
  return { type: audienceTypeOf(type), id: str(id), name: str(name) };
}

/** Las especificaciones de un borrador. */
export function specsOf(from: unknown, to: unknown, uses: unknown, minimum: unknown, onePer: unknown): PromotionSpecs {
  return {
    validFrom: str(from),
    validTo: str(to),
    maxUses: num(uses),
    minAmount: num(minimum),
    onePerCustomer: onePer === true || onePer === 1 || onePer === '1' || onePer === 'true',
  };
}

/**
 * El borrador, limpio: lo que llega de las propiedades o de la base de datos.
 * Un borrador sin nombre, sin beneficio y sin audiencia es un borrador vacío (no un error).
 */
export function normalizeDraft(raw: unknown): PromotionDraft {
  const fila = (raw ?? {}) as Record<string, unknown>;
  const benefit = benefitOf(fila['discountType'] ?? fila['tipo_descuento'], fila['discountValue'] ?? fila['valor']);
  const audience = audienceOf(
    fila['audienceType'] ?? fila['audiencia_tipo'],
    fila['audienceId'] ?? fila['audiencia_id'],
    fila['audienceName'] ?? fila['audiencia_nombre'],
  );
  const specs = specsOf(
    fila['validFrom'] ?? fila['vigencia_desde'],
    fila['validTo'] ?? fila['vigencia_hasta'],
    fila['maxUses'] ?? fila['max_usos'],
    fila['minAmount'] ?? fila['minimo_consumo'],
    fila['onePerCustomer'] ?? fila['uno_por_cliente'],
  );
  return { id: str(fila['id']), name: str(fila['name'] ?? fila['nombre']), benefit, audience, specs };
}

/** La fila de la base de datos del navegador (las columnas son las del dominio). */
export function rowOf(draft: PromotionDraft): Record<string, unknown> {
  return {
    id: draft.id,
    nombre: draft.name,
    tipo_descuento: draft.benefit.type,
    valor: draft.benefit.value,
    audiencia_tipo: draft.audience.type,
    audiencia_id: draft.audience.id,
    vigencia_desde: draft.specs.validFrom,
    vigencia_hasta: draft.specs.validTo,
    max_usos: draft.specs.maxUses,
    minimo_consumo: draft.specs.minAmount,
    uno_por_cliente: draft.specs.onePerCustomer ? 1 : 0,
  };
}

/** El borrador que sale de una fila de la base de datos. */
export function draftOfRow(fila: Record<string, unknown>): PromotionDraft {
  return normalizeDraft(fila);
}

/** `true` cuando el texto es una fecha (YYYY-MM-DD). */
export function isDate(value: unknown): boolean {
  const texto = str(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const partes = texto.split('-').map((parte) => Number(parte));
  const anio = partes[0] ?? 0;
  const mes = partes[1] ?? 0;
  const dia = partes[2] ?? 0;
  if (mes < 1 || mes > 12) return false;
  if (dia < 1 || dia > 31) return false;
  return anio > 1970;
}

/** `true` cuando la vigencia está bien puesta (las dos fechas y el orden). */
export function datesOk(from: unknown, to: unknown): boolean {
  const inicio = str(from);
  const fin = str(to);
  if (!isDate(inicio) || !isDate(fin)) return false;
  return fin >= inicio;
}

/** El paso del beneficio está listo cuando hay nombre y un valor mayor que cero. */
export function benefitReady(draft: PromotionDraft): boolean {
  return draft.name !== '' && draft.benefit.value > 0;
}

/**
 * El paso de la audiencia está listo cuando se eligió un tipo.
 * La audiencia que no incluye a nadie es una elección (no hace falta un id).
 */
export function audienceReady(draft: PromotionDraft): boolean {
  if (draft.audience.type === NO_INCLUSIVO) return true;
  return draft.audience.id !== '';
}

/** El paso de las especificaciones está listo cuando la vigencia está bien puesta. */
export function specsReady(draft: PromotionDraft): boolean {
  return datesOk(draft.specs.validFrom, draft.specs.validTo);
}

/** Un booleano por paso (beneficio, audiencia, especificaciones). */
export function stepsReady(draft: PromotionDraft): boolean[] {
  return [benefitReady(draft), audienceReady(draft), specsReady(draft)];
}

/** Cuántos pasos están listos. */
export function stepsDone(draft: PromotionDraft): number {
  return stepsReady(draft).filter(Boolean).length;
}

/**
 * El resumen que se ve al lado del asistente.
 * La promoción se puede guardar cuando el beneficio y la audiencia están listos.
 */
export function summaryOf(draft: PromotionDraft): PromotionSummary {
  const steps = stepsReady(draft);
  return {
    id: draft.id,
    name: draft.name,
    benefit: { ...draft.benefit },
    audience: { ...draft.audience },
    specs: { ...draft.specs },
    steps,
    stepsDone: steps.filter(Boolean).length,
    canSave: steps[0] === true && steps[1] === true,
  };
}

/** El nombre de la audiencia (el grupo o el segmento con ese id). */
export function audienceNameOf(
  type: unknown,
  id: unknown,
  groups: readonly { id: string; name: string }[],
  segments: readonly { id: string; name: string }[],
): string {
  const tipo = audienceTypeOf(type);
  const clave = str(id);
  if (tipo === NO_INCLUSIVO) return '';
  if (!clave) return '';
  const lista = tipo === 'grupo' ? groups : segments;
  return lista.find((item) => item.id === clave)?.name ?? '';
}

/** El id de una promoción nueva (la persona no lo escribe). */
export function newPromotionId(now: number = Date.now()): string {
  return `P-${now.toString(36)}`;
}
