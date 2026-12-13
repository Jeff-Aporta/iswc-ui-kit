// @contexto INDICE.md · src/js/components/iswu/crm/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/crm`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */


/**
 * coupon-list.schemas.ts — los tipos de `<iswc-coupon-list>`.
 */

/** Un cupon de la lista. */
export type CouponFila = {
  /** El identificador del cupon. */
  id: string;
  /** El codigo del cupon (el que se Canjea). */
  codigo: string;
  /** El nombre del cupon. */
  nombre: string;
  /** El tipo de beneficio (`porcentaje` o `monto`). */
  tipoDescuento: string;
  /** El valor del beneficio. */
  valor: number;
  /** La fecha desde la que vale (YYYY-MM-DD; vacio = siempre). */
  vigenciaDesde: string;
  /** La fecha hasta la que vale (YYYY-MM-DD; vacio = siempre). */
  vigenciaHasta: string;
  /** Los usos maximos (0 = sin limite). */
  maxUsos: number;
  /** Los usos que lleva. */
  usos: number;
  /** El estado que declara la fila (`pausado`, `cancelado`...). */
  estado: string;
  /** El cliente al que pertenece el cupon (vacio = para todos). */
  clienteId: string;
};

/** Un canje (una redencion de un cupon). */
export type CanjeFila = {
  /** El identificador del canje. */
  id: string;
  /** El codigo (o el id) del cupon canjeado. */
  cupon: string;
  /** El id del cliente que canjeo. */
  clienteId: string;
  /** La fecha del canje (el texto que trae la base). */
  fecha: string;
  /** El valor del canje. */
  valor: number;
  /** El estado del canje (`canjeado`, `anulado`...). */
  estado: string;
};

/** Los filtros de la lista (el estado y la busqueda). */
export type CouponFiltros = {
  /** El estado que se ve (vacio = todos). */
  estado: string;
  /** Lo que se busca en el codigo o en el nombre (vacio = todos). */
  busqueda: string;
};

/** Los eventos del componente: `declare static events` en la clase. */
export type CouponListEventos = {
  /** Se cargaron los cupones (de la base de datos o de la propiedad). */
  'iswc-coupon-list-load': { total: number; visibles: number; canjes: number };
  /** Se aplicaron los filtros (el estado y la busqueda). */
  'iswc-coupon-list-filter': { estado: string; busqueda: string; visibles: number };
  /** Se pico un cupon de la lista. */
  'iswc-coupon-select': { id: string; codigo: string; estado: string; usos: number; maxUsos: number };
};

/**
 * customer-profile.schemas.ts — the types of `<iswc-customer-profile>`.
 */

/** The data of a customer (the profile). */
export type CustomerData = {
  /** The id of the customer. */
  id: string;
  /** The name of the customer. */
  name: string;
  /** The document (the identity card or the tax id). */
  document: string;
  /** The phone. */
  phone: string;
  /** The email. */
  email: string;
  /** The group or segment the customer belongs to. */
  group: string;
  /** The date the customer was registered (ISO). */
  since: string;
};

/** One purchase of the history (the order). */
export type CustomerOrder = {
  /** The id of the order. */
  id: string;
  /** The id of the customer the order belongs to. */
  customerId: string;
  /** The date of the order (ISO). */
  date: string;
  /** The total of the order. */
  total: number;
  /** The state of the order (`pagada`, `anulada`…). */
  state: string;
};

/** One redemption of a coupon (the canje). */
export type CustomerRedemption = {
  /** The id of the redemption. */
  id: string;
  /** The id of the customer the redemption belongs to. */
  customerId: string;
  /** The code of the coupon that was redeemed. */
  coupon: string;
  /** The date of the redemption (ISO). */
  date: string;
  /** The value of the redemption (what it was worth). */
  value: number;
  /** The state of the redemption (`canjeado`, `anulado`…). */
  state: string;
};

/** The events of the component: `declare static events` in the class. */
export type CustomerProfileEventos = {
  /** The data was loaded: the customer, its purchases, its redemptions and the accumulated value. */
  'iswc-customer-load': { customer: string; orders: number; redemptions: number; totalValue: number };
  /** A purchase of the history was picked: its id, its date and its total. */
  'iswc-customer-order': { id: string; date: string; total: number; currency: string };
};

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

/**
 * segment-picker.schemas.ts — the types of `<iswc-segment-picker>`.
 */

/** The kind of audience: a customer group, a segment or nobody. */
export type SegmentCriterion = 'grupo' | 'segmento' | 'no-inclusivo';

/** A customer group (the audience chosen by hand). */
export type SegmentGroup = {
  /** The id of the group. */
  id: string;
  /** The name of the group. */
  name: string;
  /** What the group is (its description). */
  description: string;
  /** How many clients the group has. */
  clients: number;
};

/** A segment (the audience chosen by its criterion). */
export type SegmentSegment = {
  /** The id of the segment. */
  id: string;
  /** The name of the segment. */
  name: string;
  /** The criterion of the segment (what makes a client belong to it). */
  criterion: string;
};

/** The audience that is chosen (the criterion, the id and the name). */
export type SegmentSelection = {
  /** The kind of audience. */
  type: SegmentCriterion;
  /** The id of the group or the segment (empty when nobody is included). */
  id: string;
  /** The name of the audience. */
  name: string;
  /** The criterion that is at hand (the criterion of the segment, the description of the group). */
  criterion: string;
};

/** The events of the component: `declare static events` in the class. */
export type SegmentPickerEventos = {
  /** The data was loaded: how many groups and segments there are and the criterion that is showing. */
  'iswc-segment-load': { groups: number; segments: number; criterion: SegmentCriterion };
  /** The audience changed: its kind, its id, its name and its criterion. */
  'iswc-segment-change': { type: SegmentCriterion; id: string; name: string; criterion: string };
};
