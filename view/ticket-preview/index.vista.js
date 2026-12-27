// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-ticket-preview&gt;</code>: la comanda o la precuenta imprimible</h1>
  <p>Las comandas viven en la base de datos del navegador (motor de DER). El componente pinta los ítems, las notas y los totales, y avisa de la carga y de la impresión.</p>
</header>

<section>
  <h2>La precuenta (la comanda sembrada, con su propina)</h2>
  <iswc-ticket-preview id="principal" base="iswc-demo-ticket" negocio="Restaurante La Barra" variante="precuenta" currency="COP" decimals="0"></iswc-ticket-preview>
  <ul id="log"></ul>
</section>

<section>
  <h2>La comanda de la cocina y la de la entrega</h2>
  <div class="fila">
    <div>
      <p>La comanda (lo que va a la cocina):</p>
      <iswc-ticket-preview id="comanda" base="iswc-demo-ticket" negocio="Restaurante La Barra" variante="comanda" currency="COP" decimals="0"></iswc-ticket-preview>
    </div>
    <div>
      <p>La entrega (la segunda comanda, con su descuento):</p>
      <iswc-ticket-preview id="entrega" ticket-id="K-1043" base="iswc-demo-ticket" negocio="Restaurante La Barra" variante="precuenta" currency="COP" decimals="0"></iswc-ticket-preview>
    </div>
  </div>
</section>

<section>
  <h2>El ticket que solo vive en las propiedades</h2>
  <p>Sin base de datos: la cabecera y los ítems llegan por las propiedades.</p>
  <iswc-ticket-preview id="props" base="" negocio="Restaurante La Barra" variante="precuenta" currency="COP" decimals="0"></iswc-ticket-preview>
</section>

<section>
  <h2>Estados</h2>
  <div class="fila">
    <div>
      <p>El ticket vacío:</p>
      <iswc-ticket-preview id="vacio" base="" variante="precuenta" currency="COP" decimals="0"></iswc-ticket-preview>
    </div>
    <div>
      <p>Sin botón de imprimir (el papel sale limpio):</p>
      <iswc-ticket-preview id="sin-imprimir" base="" variante="precuenta" currency="COP" decimals="0"></iswc-ticket-preview>
    </div>
  </div>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
