// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-api-credentials&gt;</code>: la credencial de una integración</h1>
  <p>Las credenciales de ejemplo viven en la base de datos del navegador (motor de DER). Cada campo carga la suya, la enmascara, la copia al portapapeles y la vuelve a guardar.</p>
</header>

<section>
  <h2>Las integraciones sembradas (una por fila)</h2>
  <div class="fila" id="ejemplos"></div>
</section>

<section>
  <h2>Estados</h2>
  <div class="fila">
    <div>
      <p>Sin credencial (aún sin guardar):</p>
      <iswc-api-credentials id="vacia" integration="nueva" label="Clave de la nueva"></iswc-api-credentials>
    </div>
    <div>
      <p>En claro:</p>
      <iswc-api-credentials id="clara" integration="stripe" reveal label="Clave de stripe"></iswc-api-credentials>
    </div>
    <div>
      <p>Deshabilitada:</p>
      <iswc-api-credentials id="deshabilitada" integration="stripe" disabled label="Clave de stripe"></iswc-api-credentials>
    </div>
    <div>
      <p>Solo lectura:</p>
      <iswc-api-credentials id="lectura" integration="stripe" readonly label="Clave de stripe"></iswc-api-credentials>
    </div>
    <div>
      <p>Obligatoria:</p>
      <iswc-api-credentials id="obligatoria" integration="nueva" required label="Clave de la nueva"></iswc-api-credentials>
    </div>
    <div>
      <p>Sin integración (no hay dónde guardar):</p>
      <iswc-api-credentials id="sin-integracion" label="Clave"></iswc-api-credentials>
    </div>
  </div>
</section>

<section>
  <h2>Registro</h2>
  <ul id="log"></ul>
  <p id="error"></p>
</section>
`);
