// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<h1>Índice de prueba del kit</h1>
<p>Cada componente con comportamiento propio tiene su página de prueba: los datos van sembrados y todos sus estados y variantes se ven.</p>
<ul>
  <li><a href="consolidaciones/"><code>&lt;iswc-pagination&gt;</code>, <code>&lt;iswc-progress-ring&gt;</code> e <code>&lt;iswc-avatar&gt;</code></a> — las piezas consolidadas con sus alias (<code>iswc-pager</code>, <code>iswc-progress-bar</code> e <code>iswc-person</code> encima del avatar).</li>
  <li><a href="btn-ref/"><code>&lt;iswc-btn-ref&gt;</code></a> — el campo de referencia con modo picker: busca por texto, muestra resultados, elige uno y da de alta el que no existe.</li>
  <li><a href="date-range-picker/"><code>&lt;iswc-date-range-picker&gt;</code></a> — el calendario de rango: los meses del rango (min/max) en un solo scroll continuo, vertical u horizontal, con el encabezado de mes fijo y el separador de año.</li>
  <li><a href="qrcode/"><code>&lt;iswc-qrcode&gt;</code></a> — el QR de cada mesa o caja, con su enlace y su caducidad (y caduca al revocarlo).</li>
  <li><a href="tree/"><code>&lt;iswc-tree&gt;</code></a> — el orden de la carta se rearrange (arrastre y teclado) y se guarda en la base de datos del navegador.</li>
  <li><a href="full-calendar/"><code>&lt;iswc-full-calendar&gt;</code></a> — el calendario abre la ficha de la reserva y marca la mesa con la «R».</li>
  <li><a href="tree-view/"><code>&lt;iswc-tree-view&gt;</code></a> — la mesa se mueve de sector arrastrándola y conserva su estado.</li>
  <li><a href="tenant-selector/"><code>&lt;iswc-tenant-selector&gt;</code></a> — el cliente activo: muestra su jerarquía (cadena › zona › local) y dice qué datos cambian con él.</li>
  <li><a href="ai-tool/"><code>&lt;iswc-ai-tool&gt;</code></a> — el botón de IA abre el panel de conversación y la respuesta trae su gráfico.</li>
  <li><a href="ai-chat-panel/"><code>&lt;iswc-ai-chat-panel&gt;</code></a> — el panel de pregunta y respuesta sobre los datos: la pregunta en lenguaje natural y la respuesta con el dato y su gráfico (es de solo lectura).</li>
  <li><a href="media-assign/"><code>&lt;iswc-media-assign&gt;</code></a> — la imagen de cada producto (o de cada nodo de la jerarquía): la galería, la vista previa y el guardado.</li>
  <li><a href="money-input/"><code>&lt;iswc-money-input&gt;</code></a> — el importe con su moneda y sus decimales: normaliza el valor y avisa del cambio.</li>
  <li><a href="modifier-picker/"><code>&lt;iswc-modifier-picker&gt;</code></a> — los extras de un producto: el mínimo y el máximo, la nota por ítem y el precio que suma al producto.</li>
  <li><a href="discount-control/"><code>&lt;iswc-discount-control&gt;</code></a> — los descuentos y las promociones que aplican a un importe: la lista, aplicar uno y calcular el descuento y el total.</li>
  <li><a href="floor-plan/"><code>&lt;iswc-floor-plan&gt;</code></a> — el plano del salón: las mesas se arrastran, cada una tiene su estado y su sector, y el plano filtra por sector.</li>
  <li><a href="batch-bar/"><code>&lt;iswc-batch-bar&gt;</code></a> — la barra de lo elegido en una lista: cuántos, las acciones y soltar.</li>
  <li><a href="table-chip/"><code>&lt;iswc-table-chip&gt;</code></a> — la pastilla de una mesa: el número, la capacidad, el sector y el estado, con la «R» de la reservada.</li>
  <li><a href="seat-panel/"><code>&lt;iswc-seat-panel&gt;</code></a> — el panel de una mesa: la abre y la cierra, le asigna el garzón y lista los comensales con su cuenta.</li>
  <li><a href="catalog-grid/"><code>&lt;iswc-catalog-grid&gt;</code></a> — el catálogo por categorías: el precio, la disponibilidad, el filtro por texto y la marca del agotado.</li>
  <li><a href="cart/"><code>&lt;iswc-cart&gt;</code></a> — el carrito: las líneas del pedido, la cantidad de cada una, la nota por ítem y los totales (subtotal, descuento y total).</li>
  <li><a href="tips-input/"><code>&lt;iswc-tips-input&gt;</code></a> — la propina por porcentaje o por monto, con la sugerencia y el cálculo sobre el consumo.</li>
  <li><a href="checkout-sheet/"><code>&lt;iswc-checkout-sheet&gt;</code></a> — la hoja de cobro: la forma de pago, el descuento, la propina y el resumen (el consumo, el descuento, la propina y el total).</li>
  <li><a href="ticket-preview/"><code>&lt;iswc-ticket-preview&gt;</code></a> — la vista imprimible de la comanda o la precuenta, con los ítems, las notas y los totales.</li>
  <li><a href="split-bill/"><code>&lt;iswc-split-bill&gt;</code></a> — la división de la cuenta: en partes iguales o por monto, y el reparto del total entre las personas.</li>
  <li><a href="delivery-board/"><code>&lt;iswc-delivery-board&gt;</code></a> — la bandeja de delivery: una columna por estado (recibido, en preparación, en camino, entregado), con el canal del pedido y la aceptación automática.</li>
  <li><a href="delivery-zone-map/"><code>&lt;iswc-delivery-zone-map&gt;</code></a> — el mapa de las zonas de despacho: el polígono de cada zona con su tarifa y la zona elegida dibujada.</li>
  <li><a href="proof-of-delivery/"><code>&lt;iswc-proof-of-delivery&gt;</code></a> — la prueba de la entrega: pide el código de cuatro dígitos, admite la foto de evidencia y cierra la entrega solo si el código coincide.</li>
  <li><a href="cash-count/"><code>&lt;iswc-cash-count&gt;</code></a> — el conteo de efectivo por denominación: la diferencia con lo esperado y el cierre solo con la diferencia justificada.</li>
  <li><a href="ticket-item-row/"><code>&lt;iswc-ticket-item-row&gt;</code></a> — la línea de comanda: el plato, la cantidad, la nota de cocción en rojo y el estado de preparación.</li>
  <li><a href="shift-prices/"><code>&lt;iswc-shift-prices&gt;</code></a> — las reglas de precio por turno o franja: la lista, la que se aplica (con el total que queda) y el aviso de las que se solapan.</li>
  <li><a href="cash-session/"><code>&lt;iswc-cash-session&gt;</code></a> — el turno y la caja: se abre con el efectivo inicial, muestra los movimientos y se cierra con el cierre X y el Z.</li>
  <li><a href="reservation-board/"><code>&lt;iswc-reservation-board&gt;</code></a> — la agenda de reservas del día: las reservas, su estado, el filtro y la ficha de la elegida.</li>
  <li><a href="branch-selector/"><code>&lt;iswc-branch-selector&gt;</code></a> — el selector de local de una cadena: la jerarquía (cadena, zona y local), la búsqueda y el aviso del alcance de los datos.</li>
  <li><a href="customer-profile/"><code>&lt;iswc-customer-profile&gt;</code></a> — la ficha del cliente: sus datos, el historial de compra, los canjes y el valor acumulado (las compras anuladas no suman).</li>
  <li><a href="fiscal-document-view/"><code>&lt;iswc-fiscal-document-view&gt;</code></a> — el documento fiscal: el QR, el folio, el CUFE y los datos del emisor, listo para imprimir y para reimprimir.</li>
  <li><a href="segment-picker/"><code>&lt;iswc-segment-picker&gt;</code></a> — el selector de audiencia: un grupo de clientes, un segmento (con su criterio a la vista) o nadie.</li>
  <li><a href="fiscal-document-list/"><code>&lt;iswc-fiscal-document-list&gt;</code></a> — el historial de documentos fiscales: la lista de lo emitido, con el filtro por fecha, por tipo y por estado.</li>
  <li><a href="promotion-builder/"><code>&lt;iswc-promotion-builder&gt;</code></a> — el asistente de promoción: tres pasos (beneficio, audiencia y especificaciones) con el resumen lateral y el guardado.</li>
  <li><a href="reservation-form/"><code>&lt;iswc-reservation-form&gt;</code></a> — el formulario de la reserva: el alta y la edición con la fecha, la hora, la mesa, el turno y el cliente.</li>
  <li><a href="coupon-list/"><code>&lt;iswc-coupon-list&gt;</code></a> — la lista de cupones: la vigencia, el estado, los usos y el historial de canje de cada uno.</li>
  <li><a href="sync-queue/"><code>&lt;iswc-sync-queue&gt;</code></a> — la cola de lo pendiente de sincronizar: el orden de salida y el reintento de lo que falló.</li>
  <li><a href="node-card/"><code>&lt;iswc-node-card&gt;</code></a> — el estado de un equipo desde un JSON: normal y compacta, viejo, caído y en pausa.</li>
  <li><a href="list-query/"><code>&lt;iswc-list-query&gt;</code></a> — buscar, filtrar, ordenar y paginar una lista que sale de una consulta.</li>
  <li><a href="motion-toggle/"><code>&lt;iswc-motion-toggle&gt;</code></a> — animaciones automáticas, completas o ligeras: el modo, la medida y la limpieza.</li>
  <li><a href="integration-catalog/"><code>&lt;iswc-integration-catalog&gt;</code></a> — el catálogo de integraciones: el filtro por país, por categoría y por estado, con la ficha de cada una.</li>
  <li><a href="api-credentials/"><code>&lt;iswc-api-credentials&gt;</code></a> — la credencial de una integración: la enmascara, la copia y la guarda en la base de datos del navegador (y avisa si la copia falla).</li>
  <li><a href="offline-indicator/"><code>&lt;iswc-offline-indicator&gt;</code></a> — el estado de conexión (en línea, caída o forzado) y el aviso del riesgo de perder información.</li>
  <li><a href="order-void/"><code>&lt;iswc-order-void&gt;</code></a> — la anulación de una orden cerrada: el motivo obligatorio, el aviso y el reinicio de sus pagos.</li>
  <li><a href="paletas/">Comparar paletas</a> — los componentes de cada familia con la paleta y el modo elegidos, y el paso a la paleta anterior o siguiente.</li>
  <li><a href="estudio/">Estudio de medios</a> — la vista de los medios del estudio.</li>
</ul>
`);
