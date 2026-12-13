// @contexto INDICE.md · src/js/components/iswu/crm/README.md
/**
 * cupones.ts — el vocabulario de datos de los cupones y de los canjes (las entidades de la base de datos del
 * navegador, la del motor de DER).
 *
 * Las entidades viven aqui (y no dentro de un componente) para que las usen SIN COPIA las piezas que las leen: la
 * ficha del cliente (`<iswc-customer-profile>`) y la lista de cupones (`<iswc-coupon-list>`).
 */

/** La entidad del cupon (la que se lista). */
export const ENTIDAD_CUPONES = {
  plural: 'cupon',
  singular: 'cupon',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      codigo: { type: 'string', length: 60 },
      nombre: { type: 'string', length: 80 },
      tipo_descuento: { type: 'string', length: 20 },
      valor: { type: 'float' },
      vigencia_desde: { type: 'string', length: 40 },
      vigencia_hasta: { type: 'string', length: 40 },
      max_usos: { type: 'int' },
      usos: { type: 'int' },
      estado: { type: 'string', length: 20 },
      cliente_id: { type: 'string', length: 40 },
    },
  },
};

/** La entidad del canje (el historial de canje de un cupon). */
export const ENTIDAD_CANJES = {
  plural: 'canje',
  singular: 'canje',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      clienteId: { type: 'string', length: 40 },
      cupon: { type: 'string', length: 60 },
      fecha: { type: 'string', length: 40 },
      valor: { type: 'float' },
      estado: { type: 'string', length: 20 },
    },
  },
};
