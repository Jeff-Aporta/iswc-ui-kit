// @contexto INDICE.md · src/js/components/iswu/crm/README.md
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
