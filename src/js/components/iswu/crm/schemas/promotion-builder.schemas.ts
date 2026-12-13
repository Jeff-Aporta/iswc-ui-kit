// @contexto INDICE.md · src/js/components/iswu/crm/README.md
/**
 * promotion-builder.schemas.ts — los tipos del asistente de promoción (`<iswc-promotion-builder>`).
 *
 * El borrador de la promoción (lo que la persona está armando), el resumen que se ve al lado
 * y el tipo de los eventos que emite la pieza.
 */

/** El tipo de descuento (el beneficio). */
export type PromotionDiscountType = 'porcentaje' | 'monto';

/** El tipo de audiencia (a quién aplica la promoción). */
export type PromotionAudienceType = 'grupo' | 'segmento' | 'no-inclusivo';

/** Los tres pasos del asistente. */
export type PromotionStep = 1 | 2 | 3;

/** El beneficio: el tipo de descuento y su valor. */
export type PromotionBenefit = {
  type: PromotionDiscountType;
  value: number;
};

/** La audiencia: el tipo, su id y su nombre. */
export type PromotionAudience = {
  type: PromotionAudienceType;
  id: string;
  name: string;
};

/** Las especificaciones: la vigencia, los usos y las restricciones. */
export type PromotionSpecs = {
  validFrom: string;
  validTo: string;
  maxUses: number;
  minAmount: number;
  onePerCustomer: boolean;
};

/** El borrador completo de la promoción. */
export type PromotionDraft = {
  id: string;
  name: string;
  benefit: PromotionBenefit;
  audience: PromotionAudience;
  specs: PromotionSpecs;
};

/** El resumen que se ve al lado del asistente. */
export type PromotionSummary = {
  id: string;
  name: string;
  benefit: PromotionBenefit;
  audience: PromotionAudience;
  specs: PromotionSpecs;
  /** Un booleano por paso: si el paso está listo. */
  steps: boolean[];
  /** Cuántos pasos están listos. */
  stepsDone: number;
  /** Si la promoción se puede guardar. */
  canSave: boolean;
};

/** Los eventos que emite el asistente. */
export type PromotionBuilderEventos = {
  'iswc-promotion-load': { promotions: number; id: string };
  'iswc-promotion-step': { from: number; to: number; step: number };
  'iswc-promotion-change': { id: string; step: number; field: string };
  'iswc-promotion-save': {
    id: string;
    name: string;
    discountType: string;
    discountValue: number;
    audienceType: string;
    audienceId: string;
    validFrom: string;
    validTo: string;
    maxUses: number;
    minAmount: number;
    onePerCustomer: boolean;
  };
  'iswc-promotion-invalid': { reason: string; step: number };
};
