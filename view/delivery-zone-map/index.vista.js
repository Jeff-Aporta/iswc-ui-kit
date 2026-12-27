// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-delivery-zone-map&gt;</code>: el mapa de zonas de despacho</h1>
  <p>Las zonas viven en la base de datos del navegador (motor de DER). El mapa pinta el polígono de cada zona con su tarifa y dibuja la zona que se elige (con el clic en el polígono o con el botón de la lista).</p>
</header>

<section>
  <h2>El mapa de la casa (las zonas sembradas)</h2>
  <iswc-delivery-zone-map id="principal" base="iswc-demo-zonas"></iswc-delivery-zone-map>
  <ul id="log"></ul>
</section>

<section>
  <h2>El mapa que solo vive en la propiedad</h2>
  <p>Sin base de datos: las zonas llegan por la propiedad <code>zones</code>.</p>
  <iswc-delivery-zone-map id="props" base=""></iswc-delivery-zone-map>
</section>

<section>
  <h2>Estados</h2>
  <p>El mapa sin zonas avisa (no hay polígonos ni lista):</p>
  <iswc-delivery-zone-map id="vacio" base=""></iswc-delivery-zone-map>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
