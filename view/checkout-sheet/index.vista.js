// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-checkout-sheet&gt;</code>: la forma de pago, el descuento, la propina y el resumen</h1>
  <p>El estado vive en la base de datos del navegador (motor de DER). Se elige la forma de pago, se aplica el descuento, se deja la propina y se ve el total.</p>
</header>

<section>
  <h2>La hoja de cobro (el consumo sembrado)</h2>
  <iswc-checkout-sheet id="principal" base="iswc-demo-checkout" consumo="125000" currency="COP" decimals="0"></iswc-checkout-sheet>
  <ul id="log"></ul>
</section>

<section>
  <h2>La hoja sin consumo</h2>
  <p>Sin consumo no hay nada que cobrar: el botón queda deshabilitado.</p>
  <iswc-checkout-sheet id="vacio" base="" consumo="0" currency="COP" decimals="0"></iswc-checkout-sheet>
</section>

<section>
  <h2>La hoja de solo lectura</h2>
  <p>Los controles quedan deshabilitados: la hoja solo se lee.</p>
  <iswc-checkout-sheet id="lectura" base="" consumo="125000" currency="COP" decimals="0" read-only></iswc-checkout-sheet>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
