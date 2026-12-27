// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-coupon-list&gt;</code>: la lista de cupones</h1>
  <p>La lista muestra los cupones (el código, el nombre, la vigencia, el estado y los usos) y el historial de canje de cada uno. Al picar un código se avisa (para editarlo o para canjearlo).</p>
</header>

<section>
  <h2>La lista de la casa (los cupones, sembrados)</h2>
  <p>Los cupones y los canjes salen de la base de datos del navegador (motor de DER).</p>
  <iswc-coupon-list id="principal" base="iswc-demo-crm" currency="COP" decimals="0" hoy="2026-12-13"></iswc-coupon-list>
  <ul id="log"></ul>
</section>

<section>
  <h2>La lista que solo vive en las propiedades</h2>
  <p>Sin base de datos: los cupones llegan por la propiedad <code>coupons</code> y los canjes por <code>redemptions</code>.</p>
  <iswc-coupon-list id="props" base="" currency="COP" decimals="0" hoy="2026-12-13"></iswc-coupon-list>
</section>

<section>
  <h2>Estados</h2>
  <p>Sin cupones el componente avisa (no hay cupones):</p>
  <iswc-coupon-list id="vacio" base="" currency="COP" decimals="0" hoy="2026-12-13"></iswc-coupon-list>
  <p>Con un filtro que no deja nada, avisa de que no hay cupones con esos filtros:</p>
  <iswc-coupon-list id="filtrado" base="iswc-demo-crm" estado="cancelado" currency="COP" decimals="0" hoy="2026-12-13"></iswc-coupon-list>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
