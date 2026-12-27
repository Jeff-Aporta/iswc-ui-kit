// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1>La línea de comanda</h1>
  <p>El plato, la cantidad, la nota de cocción (en rojo) y el estado de preparación. Las líneas de ejemplo se siembran en la base de datos del navegador (motor de DER).</p>
</header>

<section>
  <h2>La línea de la casa (la línea sembrada)</h2>
  <iswc-ticket-item-row id="principal" base="iswc-demo-kds" item-id="i1"></iswc-ticket-item-row>
  <ul id="log"></ul>
</section>

<section>
  <h2>Los estados</h2>
  <p>La misma línea en cada estado de preparación:</p>
  <div class="filas">
    <iswc-ticket-item-row id="pendiente" plato="Sopa de Patricio" cantidad="1" estado="pendiente"></iswc-ticket-item-row>
    <iswc-ticket-item-row id="preparando" plato="Bandeja de mariscos" cantidad="2" nota="Alergia: camarón" estado="preparando"></iswc-ticket-item-row>
    <iswc-ticket-item-row id="listo" plato="Papas fritas" cantidad="1" estado="listo"></iswc-ticket-item-row>
  </div>
</section>

<section>
  <h2>Las variantes</h2>
  <p>Sin nota, sin acciones y la línea que no tiene plato:</p>
  <div class="filas">
    <iswc-ticket-item-row id="sin-nota" plato="Arepa de queso" cantidad="3"></iswc-ticket-item-row>
    <iswc-ticket-item-row id="sin-acciones" plato="Limonada de la casa" cantidad="2" nota="Sin hielo"></iswc-ticket-item-row>
    <iswc-ticket-item-row id="vacia" plato=""></iswc-ticket-item-row>
  </div>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
