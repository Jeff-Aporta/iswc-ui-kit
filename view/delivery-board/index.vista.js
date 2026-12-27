// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-delivery-board&gt;</code>: la bandeja de delivery</h1>
  <p>Los pedidos viven en la base de datos del navegador (motor de DER). La bandeja pinta una columna por estado (recibido, en preparación, en camino y entregado), con el canal de cada pedido y la aceptación automática de los que llegan.</p>
</header>

<section>
  <h2>La bandeja de la casa (los pedidos sembrados)</h2>
  <iswc-delivery-board id="principal" base="iswc-demo-delivery" accept-mode="auto"></iswc-delivery-board>
  <ul id="log"></ul>
</section>

<section>
  <h2>La bandeja que solo vive en las propiedades (y acepta a mano)</h2>
  <p>Sin base de datos: los pedidos y sus ítems llegan por las propiedades y el botón «Aceptar» los mueve.</p>
  <iswc-delivery-board id="props" base=""></iswc-delivery-board>
</section>

<section>
  <h2>La bandeja filtrada por canal</h2>
  <p>Con <code>channel="Web"</code> solo salen los pedidos de ese canal.</p>
  <iswc-delivery-board id="canal" base="" channel="Web"></iswc-delivery-board>
</section>

<section>
  <h2>Estados</h2>
  <p>La bandeja sin pedidos avisa (no hay columnas ni tarjetas):</p>
  <iswc-delivery-board id="vacio" base=""></iswc-delivery-board>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
