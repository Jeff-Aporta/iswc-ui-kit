// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-modifier-picker&gt;</code>: los extras del producto</h1>
  <p>Los extras viven en la base de datos del navegador (motor de DER por CDN, con el SHA pinado). La lista dice su precio, deja elegir entre un mínimo y un máximo, admite una nota por ítem y suma lo que cuestan al precio del producto; lo elegido se recuerda al recargar.</p>
</header>

<section>
  <h2>Los extras (el producto cuesta 25.000; mínimo 1, máximo 2)</h2>
  <div class="fila">
    <iswc-modifier-picker id="extras" base="iswc-demo-extras" product="bisty" product-price="25000" min="1" max="2" currency="COP"></iswc-modifier-picker>
  </div>
  <ul id="log"></ul>
</section>

<section>
  <h2>Variantes</h2>
  <div class="fila">
    <div>
      <p>Sin mínimo ni máximo (se pueden elegir todos):</p>
      <iswc-modifier-picker id="sin-minimo" base="iswc-demo-extras-sin-minimo" product="otro" product-price="18000" min="0" max="0" currency="COP" extras='[{"id":"queso","name":"Queso extra","price":3000},{"id":"bacon","name":"Bacon","price":4500}]'></iswc-modifier-picker>
    </div>
    <div>
      <p>Sin extras (el estado vacío):</p>
      <iswc-modifier-picker id="vacio" base="iswc-demo-extras-vacio" product="vacio" product-price="18000" currency="COP"></iswc-modifier-picker>
    </div>
  </div>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
