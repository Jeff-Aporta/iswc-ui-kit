// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-order-void&gt;</code>: la anulación de la orden</h1>
  <p>La anulación de una orden cerrada: avisa de lo que va a pasar, pide el motivo (obligatorio) y reinicia sus pagos. El estado se siembra en la base de datos del navegador (motor de DER).</p>
</header>

<section>
  <h2>La orden cerrada (la que se puede anular)</h2>
  <div class="casos">
    <iswc-order-void
      id="cerrada"
      base="iswc-demo-orden"
      currency="USD"
      decimals="2"
      orden='{"id":"O-1","estado":"cerrada","total":42000}'
      pagos='[{"id":"p1","metodo":"tarjeta","monto":42000,"estado":"pagado"}]'
    ></iswc-order-void>
  </div>
</section>

<section>
  <h2>La orden abierta (no se puede anular)</h2>
  <div class="casos">
    <iswc-order-void
      id="abierta"
      orden='{"id":"O-2","estado":"abierta","total":12500}'
      pagos='[]'
    ></iswc-order-void>
  </div>
</section>

<section>
  <h2>La orden ya anulada (vemida de la base de datos)</h2>
  <div class="casos">
    <iswc-order-void
      id="anulada"
      base="iswc-demo-orden"
      orden='{"id":"O-9","estado":"cerrada","total":18500}'
      pagos='[{"id":"p1","metodo":"tarjeta","monto":18500,"estado":"pagado"}]'
    ></iswc-order-void>
  </div>
</section>

<section>
  <h2>Registro</h2>
  <ul id="log"></ul>
  <p id="error"></p>
</section>
`);
