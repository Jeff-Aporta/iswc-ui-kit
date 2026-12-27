// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-catalog-grid&gt;</code>: el catálogo con precio y disponibilidad</h1>
  <p>Las categorías y los productos viven en la base de datos del navegador (motor de DER). La grilla filtra por texto y por categoría, muestra el precio con su moneda y marca el agotado.</p>
</header>

<section>
  <h2>La carta completa (los productos sembrados)</h2>
  <iswc-catalog-grid id="principal" currency="COP" decimals="0"></iswc-catalog-grid>
  <ul id="log"></ul>
</section>

<section>
  <h2>El agotado</h2>
  <p>El producto sin existencias se marca y no se puede elegir.</p>
  <iswc-catalog-grid id="agotado" currency="COP" decimals="0"></iswc-catalog-grid>
</section>

<section>
  <h2>Sin coincidencias</h2>
  <p>El filtro deja la lista vacía y el componente lo avisa.</p>
  <iswc-catalog-grid id="vacio" currency="COP" decimals="0"></iswc-catalog-grid>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
