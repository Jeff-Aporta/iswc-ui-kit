// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-split-bill&gt;</code>: la división de la cuenta</h1>
  <p>Los comensales y las cuentas de ejemplo viven en la base de datos del navegador (motor de DER). El componente reparte el total en partes iguales o por monto y avisa del reparto con <code>iswc-split-bill-change</code>.</p>
</header>

<section>
  <h2>La cuenta de la casa (la primera cuenta sembrada, con los comensales)</h2>
  <div class="fila">
    <iswc-split-bill id="principal" base="iswc-split-bill"></iswc-split-bill>
  </div>
  <ul id="log"></ul>
</section>

<section>
  <h2>Las cuentas sembradas (una por fila)</h2>
  <div class="fila" id="ejemplos"></div>
</section>

<section>
  <h2>Los dos modos</h2>
  <div class="fila">
    <div>
      <p>En partes iguales:</p>
      <iswc-split-bill id="igual" base="" total="85000" currency="COP" decimals="0" people="3" names="Ana,Luis,Marta"></iswc-split-bill>
    </div>
    <div>
      <p>Por monto:</p>
      <iswc-split-bill id="monto" base="" total="85000" currency="COP" decimals="0" people="3" names="Ana,Luis,Marta" mode="amount" montos=""></iswc-split-bill>
    </div>
  </div>
</section>

<section>
  <h2>Estados</h2>
  <div class="fila">
    <div>
      <p>Sin total:</p>
      <iswc-split-bill base="" total="0" currency="COP" decimals="0" people="2"></iswc-split-bill>
    </div>
    <div>
      <p>Una persona:</p>
      <iswc-split-bill base="" total="85000" currency="COP" decimals="0" people="1"></iswc-split-bill>
    </div>
    <div>
      <p>Muchas personas:</p>
      <iswc-split-bill base="" total="85000" currency="COP" decimals="0" people="10"></iswc-split-bill>
    </div>
  </div>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
