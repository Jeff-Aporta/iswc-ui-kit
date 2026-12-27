// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-customer-profile&gt;</code>: la ficha del cliente</h1>
  <p>Los datos del cliente, el historial de compra, los canjes y el valor acumulado. Los datos vienen de la base de datos del navegador (motor de DER): la base manda sobre las propiedades.</p>
</header>

<section>
  <h2>La ficha de Ana (C-1)</h2>
  <p>Tres compras (una anulada, que no suma) y dos canjes (uno anulado). El valor acumulado son las dos compras pagadas.</p>
  <iswc-customer-profile id="principal" customer="C-1" base="iswc-demo-crm" currency="COP" decimals="0"></iswc-customer-profile>
  <ul id="log"></ul>
</section>

<section>
  <h2>La ficha de Luis (C-2)</h2>
  <p>Un cliente nuevo: una compra y ningún canje.</p>
  <iswc-customer-profile id="segundo" customer="C-2" base="iswc-demo-crm" currency="COP" decimals="0"></iswc-customer-profile>
</section>

<section>
  <h2>Sin base de datos (solo propiedades)</h2>
  <p>La misma ficha pintada con lo que llega en las propiedades: el cliente, sus compras y sus canjes.</p>
  <iswc-customer-profile id="propiedades" customer="C-3" base="" currency="COP" decimals="0"
    customer-data='{"id":"C-3","name":"Marta Gómez","document":"CC 5.555.555","phone":"320 333 4455","email":"marta@correo.co","group":"Frecuente","since":"2026-03-05"}'
    orders='[{"id":"O-9","customerId":"C-3","date":"2026-10-30","total":75000,"state":"pagada"}]'
    redemptions='[{"id":"R-9","customerId":"C-3","coupon":"CUMPLE-2026","date":"2026-10-30","value":10000,"state":"canjeado"}]'></iswc-customer-profile>
</section>

<section>
  <h2>Un cliente que no existe</h2>
  <p>La ficha avisa que no hay cliente que mostrar.</p>
  <iswc-customer-profile id="inexistente" customer="C-9" base="iswc-demo-crm"></iswc-customer-profile>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
