// @contexto INDICE.md · src/js/components/iswu/delivery/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/delivery`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */


/**
 * courier-list.schemas.ts — los tipos de `<iswc-courier-list>`.
 */

/** El estado de un repartidor (libre, ocupado, en descanso o fuera de línea). */
export type CourierState = 'available' | 'busy' | 'resting' | 'offline';

/** El filtro de la lista (todos los repartidores, o solo un estado). */
export type CourierFilter = 'all' | CourierState;

/** Un repartidor (la persona que lleva los paquetes). */
export type Courier = { /** El identificador del repartidor. */ id: string; /** El nombre del repartidor. */ name: string; /** El estado del repartidor (libre por defecto). */ state?: CourierState; /** El teléfono del repartidor (opcional). */ phone?: string; /** La zona en la que trabaja el repartidor (opcional). */ zone?: string; /** Cuántas entregas tiene asignadas el repartidor (la carga asignada). */ load?: number; /** El último punto al que llegó el repartidor (opcional). */ lastPoint?: string; /** El instante del último punto (cadena ISO o milisegundos). */ lastPointAt?: string | number; /** Cuántas entregas ya están hechas (opcional). */ deliveries?: number; /** La nota del repartidor (opcional). */ note?: string; };

/** Los eventos del componente: `declare static events` en la clase. */
export type CourierListEvents = { /** La lista se cargó (de la base de datos del navegador o de las propiedades). */ 'iswc-courier-load': { couriers: number }; /** Se eligió un repartidor (la fila de la lista). */ 'iswc-courier-select': { courier: string; state: CourierState }; };

/**
 * delivery-board.schemas.ts — los tipos de `<iswc-delivery-board>`.
 */

/** Los estados de un pedido de entrega (las columnas de la bandeja). */
export type DeliveryState = 'received' | 'preparing' | 'onway' | 'delivered';

/** Cómo acepta la bandeja los pedidos (automáticamente cuando llegan, o a mano). */
export type AcceptMode = 'auto' | 'manual';

/** Un pedido de entrega (el paquete que sale de la cocina). */
export type DeliveryOrder = { /** El identificador del pedido. */ id: string; /** El canal por el que llegó el pedido (web, app, propio, teléfono…; opcional). */ channel?: string; /** El cliente (opcional). */ client?: string; /** La dirección de la entrega (opcional). */ address?: string; /** La zona de la entrega (opcional). */ zone?: string; /** El repartidor que lo lleva (opcional). */ courier?: string; /** El estado del pedido (recibido por defecto). */ state?: DeliveryState; /** La nota del pedido (opcional). */ note?: string; /** El total del pedido (opcional). */ total?: number; /** El código que da el cliente para confirmar la entrega (opcional). */ deliveryCode?: string; /** El instante en que se hizo el pedido (cadena ISO o milisegundos). */ orderedAt?: string | number; /** El instante en que se aceptó el pedido (cadena ISO o milisegundos). */ acceptedAt?: string | number; /** El instante en que el pedido salió para el cliente (cadena ISO o milisegundos). */ dispatchedAt?: string | number; /** El instante en que se entregó el pedido (cadena ISO o milisegundos). */ deliveredAt?: string | number; };

/** Una línea de un pedido de entrega (un plato que sale en el paquete). */
export type DeliveryItem = { /** El identificador de la línea. */ id: string; /** El pedido al que pertenece la línea. */ orderId: string; /** El nombre del plato. */ name: string; /** Cuántas unidades (una por defecto). */ quantity?: number; /** La nota de la línea (sin cebolla, picante…; opcional). */ note?: string; };

/** Los eventos del componente: `declare static events` en la clase. */
export type DeliveryBoardEvents = { /** La bandeja se cargó (de la base de datos del navegador o de las propiedades). */ 'iswc-delivery-load': { orders: number }; /** Se aceptó un pedido (a mano o automáticamente). */ 'iswc-delivery-accepted': { order: string; channel: string; auto: boolean }; /** Un pedido cambió de estado. */ 'iswc-delivery-moved': { order: string; from: DeliveryState; to: DeliveryState }; /** Se entregó un pedido. */ 'iswc-delivery-delivered': { order: string; code: string }; };

/**
 * delivery-zone-map.schemas.ts — los tipos de `<iswc-delivery-zone-map>`.
 */

/** Un punto de un polígono de zona (el mapa se dibuja en sus propias coordenadas). */
export type ZonePoint = { /** La coordenada horizontal. */ x: number; /** La coordenada vertical. */ y: number; };

/** Una zona de reparto (el polígono del mapa y su tarifa de entrega). */
export type DeliveryZone = { /** El identificador de la zona. */ id: string; /** El nombre de la zona (el identificador cuando no tiene nombre). */ name: string; /** La tarifa de entrega de la zona. */ tariff: number; /** Los puntos del polígono (en las coordenadas del mapa). */ points: ZonePoint[]; };

/** Los eventos del componente: `declare static events` en la clase. */
export type DeliveryZoneMapEvents = { /** El mapa se cargó (de la base de datos del navegador o de las propiedades). */ 'iswc-zone-load': { zones: number }; /** Se eligió una zona (y se dibujó en el mapa). */ 'iswc-zone-select': { zone: string; name: string; tariff: number }; };

/**
 * proof-of-delivery.schemas.ts — los tipos de `<iswc-proof-of-delivery>`.
 */

/** Cómo está la prueba de una entrega (esperando, rechazada, esperando la foto o cerrada). */
export type ProofStatus = 'pending' | 'rejected' | 'waiting-photo' | 'verified';

/** La foto que prueba la entrega (el archivo que hizo el repartidor). */
export type ProofEvidence = { /** El nombre del archivo (o «evidencia» cuando la foto viene de fuera). */ name: string; /** El tipo del archivo (el tipo MIME; vacío cuando no se conoce). */ type: string; /** El tamaño del archivo en bytes (cero cuando no se conoce). */ size: number; /** La foto en sí (una URL o una data URL). */ url: string; };

/** Los eventos del componente: `declare static events` en la clase. */
export type ProofOfDeliveryEvents = { /** La entrega se cerró: el código coincidió con el esperado. */ 'iswc-proof-verified': { order: string; code: string; photo: string }; /** El código no coincidió: la entrega sigue abierta. */ 'iswc-proof-rejected': { order: string; code: string }; /** Se adjuntó una foto de evidencia. */ 'iswc-proof-photo': { photo: string; name: string }; };
