// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-shift-prices&gt;</code>: las reglas de precio por turno o franja</h1>
  <p>Las reglas viven en la base de datos del navegador (motor de DER). La lista muestra cada regla con su ambito y su valor, avisa de las que se solapan y deja aplicar una (el total sale calculado).</p>
</header>

<section>
  <h2>Las reglas de la casa (las sembradas)</h2>
  <p>Se está cobrando el turno <code>T1</code> a las <code>17:30</code>, sobre <code>50000</code>.</p>
  <iswc-shift-prices id="principal" base="iswc-demo-precios" amount="50000" currency="COP" decimals="0" shift="T1" time="17:30"></iswc-shift-prices>
  <ul id="log"></ul>
</section>

<section>
  <h2>Las reglas que solo viven en la propiedad</h2>
  <p>Sin base de datos: las reglas llegan por la propiedad <code>rules</code>.</p>
  <iswc-shift-prices id="props" base="" amount="50000" currency="COP" decimals="0" shift="T2" time="08:00"></iswc-shift-prices>
</section>

<section>
  <h2>Estados</h2>
  <p>Sin reglas el componente avisa (no hay lista):</p>
  <iswc-shift-prices id="vacio" base=""></iswc-shift-prices>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
