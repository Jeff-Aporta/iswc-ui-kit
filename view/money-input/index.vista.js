// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-money-input&gt;</code>: el importe con su moneda y sus decimales</h1>
  <p>Las preferencias y los importes de ejemplo viven en la base de datos del navegador (motor de DER). El campo bloquea lo que no es número, normaliza el importe y avisa del valor con <code>iswc-money-change</code>.</p>
</header>

<section>
  <h2>El campo de la casa (moneda y decimales de las preferencias)</h2>
  <div class="fila">
    <iswc-money-input id="principal" currency="COP" decimals="0" label="Importe"></iswc-money-input>
  </div>
  <ul id="log"></ul>
</section>

<section>
  <h2>Los importes sembrados (uno por fila)</h2>
  <div class="fila" id="ejemplos"></div>
</section>

<section>
  <h2>Estados</h2>
  <div class="fila">
    <div>
      <p>Deshabilitado:</p>
      <iswc-money-input currency="COP" decimals="0" value="12500" disabled></iswc-money-input>
    </div>
    <div>
      <p>Solo lectura:</p>
      <iswc-money-input currency="COP" decimals="0" value="12500" readonly></iswc-money-input>
    </div>
    <div>
      <p>Obligatorio:</p>
      <iswc-money-input currency="COP" decimals="0" required></iswc-money-input>
    </div>
    <div>
      <p>Con error:</p>
      <iswc-money-input currency="COP" decimals="0" error error-text="El importe no es válido"></iswc-money-input>
    </div>
    <div>
      <p>Negativo:</p>
      <iswc-money-input currency="USD" decimals="2" value="-25.5"></iswc-money-input>
    </div>
    <div>
      <p>Con límites (0 a 1000):</p>
      <iswc-money-input currency="USD" decimals="2" min="0" max="1000" value="25.5"></iswc-money-input>
    </div>
  </div>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
