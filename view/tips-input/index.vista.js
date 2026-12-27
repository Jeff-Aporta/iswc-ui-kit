// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-tips-input&gt;</code>: la propina por porcentaje o por monto</h1>
  <p>Los consumos de ejemplo viven en la base de datos del navegador (motor de DER). El componente calcula la propina sobre el consumo, ofrece los porcentajes sugeridos y avisa del valor con <code>iswc-tips-change</code>.</p>
</header>

<section>
  <h2>El componente de la casa (la moneda y los decimales de las preferencias)</h2>
  <div class="fila">
    <iswc-tips-input id="principal"></iswc-tips-input>
  </div>
  <ul id="log"></ul>
</section>

<section>
  <h2>Los consumos sembrados (uno por fila)</h2>
  <div class="fila" id="ejemplos"></div>
</section>

<section>
  <h2>Los dos modos</h2>
  <div class="fila">
    <div>
      <p>Por porcentaje:</p>
      <iswc-tips-input id="porcentaje" label="Propina" base="85000" currency="COP" decimals="0" percent="15"></iswc-tips-input>
    </div>
    <div>
      <p>Por monto:</p>
      <iswc-tips-input id="monto" label="Propina" base="85000" currency="COP" decimals="0" mode="amount" amount="10000"></iswc-tips-input>
    </div>
  </div>
</section>

<section>
  <h2>Estados</h2>
  <div class="fila">
    <div>
      <p>Deshabilitado:</p>
      <iswc-tips-input label="Propina" base="85000" currency="COP" decimals="0" disabled></iswc-tips-input>
    </div>
    <div>
      <p>Solo lectura:</p>
      <iswc-tips-input label="Propina" base="85000" currency="COP" decimals="0" percent="15" readonly></iswc-tips-input>
    </div>
    <div>
      <p>Obligatorio:</p>
      <iswc-tips-input label="Propina" base="85000" currency="COP" decimals="0" required></iswc-tips-input>
    </div>
    <div>
      <p>Con error:</p>
      <iswc-tips-input label="Propina" base="85000" currency="COP" decimals="0" error error-text="La propina no es válida"></iswc-tips-input>
    </div>
    <div>
      <p>Sin propina (importe 0):</p>
      <iswc-tips-input id="sin-propina" label="Propina" base="85000" currency="COP" decimals="0" percent="0"></iswc-tips-input>
    </div>
    <div>
      <p>Con sugerencias propias:</p>
      <iswc-tips-input label="Propina" base="85000" currency="COP" decimals="0" suggestions="5,20,30"></iswc-tips-input>
    </div>
  </div>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
