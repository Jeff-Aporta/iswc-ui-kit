// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-discount-control&gt;</code>: los descuentos y las promociones</h1>
  <p>Los descuentos viven en la base de datos del navegador (motor de DER por CDN, con el SHA pinado). La lista dice cuáles son aplicables al importe, deja aplicar uno y calcula el importe del descuento y el total; el descuento aplicado se recuerda al recargar.</p>
</header>

<section>
  <h2>El control (con el consumo de 125.000)</h2>
  <div class="fila">
    <iswc-discount-control id="descuentos" base="iswc-demo-descuentos" amount="125000" currency="COP"></iswc-discount-control>
  </div>
  <ul id="log"></ul>
</section>

<section>
  <h2>Variantes</h2>
  <div class="fila">
    <div>
      <p>Sin importe (todo a cero y ningún descuento aplicable):</p>
      <iswc-discount-control id="sin-importe" base="iswc-demo-descuentos-sin-importe" amount="0" currency="COP"></iswc-discount-control>
    </div>
    <div>
      <p>Sin descuentos (el estado vacío):</p>
      <iswc-discount-control id="vacio" base="iswc-demo-descuentos-vacio" amount="125000" currency="COP"></iswc-discount-control>
    </div>
  </div>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
