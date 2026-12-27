// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-cart&gt;</code>: el carrito con sus notas y sus totales</h1>
  <p>Las líneas viven en la base de datos del navegador (motor de DER). Se cambia la cantidad, se anota el ítem y se ven el subtotal, el descuento y el total.</p>
</header>

<section>
  <h2>El carrito (las líneas sembradas)</h2>
  <iswc-cart id="principal" base="iswc-demo-cart" currency="COP" decimals="0"></iswc-cart>
  <ul id="log"></ul>
</section>

<section>
  <h2>El carrito vacío</h2>
  <p>Sin líneas, el componente lo avisa.</p>
  <iswc-cart id="vacio" base="" currency="COP" decimals="0" empty-text="Todavía no hay nada en el carrito"></iswc-cart>
</section>

<section>
  <h2>El carrito de solo lectura</h2>
  <p>Los controles quedan deshabilitados: el carrito solo se lee.</p>
  <iswc-cart id="lectura" base="" currency="COP" decimals="0" read-only></iswc-cart>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
