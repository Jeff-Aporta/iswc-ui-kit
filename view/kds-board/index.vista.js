// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-kds-board&gt;</code>: el tablero de la cocina</h1>
  <p>Las comandas viven en la base de datos del navegador (motor de DER). El tablero pinta una columna por estación, con el cronómetro de cada comanda, la alerta de retraso, el timbre del pedido nuevo y el botón de «listo».</p>
</header>

<section>
  <h2>El tablero de la casa (las comandas sembradas)</h2>
  <iswc-kds-board id="principal" base="iswc-demo-kds" warning-minutes="8"></iswc-kds-board>
  <ul id="log"></ul>
</section>

<section>
  <h2>El tablero que solo vive en las propiedades</h2>
  <p>Sin base de datos: las estaciones, las comandas y sus ítems llegan por las propiedades.</p>
  <iswc-kds-board id="props" base=""></iswc-kds-board>
</section>

<section>
  <h2>Estados</h2>
  <p>El tablero sin comandas avisa (no hay columnas ni tickets):</p>
  <iswc-kds-board id="vacio" base=""></iswc-kds-board>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
