// @contexto INDICE.md · src/components/forms/README.md
/**
 * discount-control.schemas.ts — tipos de `<iswc-discount-control>`.
 */

/** Cómo descuenta: un porcentaje del importe o un monto fijo. */
export type DiscountType = 'percent' | 'amount';

/** Un descuento o una promoción. */
export type Discount = {
  /** El identificador (el que se aplica y el que se guarda). */
  id: string;
  /** El nombre que ve la persona. */
  name: string;
  /** Cómo descuenta: `percent` (porcentaje) o `amount` (monto fijo). */
  type: DiscountType;
  /** El valor: el porcentaje (0-100) o el monto fijo. */
  value: number;
  /** El importe mínimo para que el descuento sea aplicable (si lo hay). */
  minAmount?: number;
  /** La descripción (la nota de la promoción). */
  description?: string;
  /** Si el descuento está vigente (`false` = no se puede aplicar). */
  active?: boolean;
};

/** El resumen del descuento aplicado (lo que avisa el componente). */
export type DiscountSummary = {
  /** El importe base (el consumo al que se le aplica el descuento). */
  amount: number;
  /** Lo que descuenta (cero si no hay descuento aplicado). */
  discount: number;
  /** El total después del descuento. */
  total: number;
  /** La moneda (código ISO 4217). */
  currency: string;
};

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type DiscountControlEvents = {
  'iswc-discount-apply': { id: string; name: string; type: DiscountType; value: number } & DiscountSummary;
  'iswc-discount-remove': DiscountSummary;
};
