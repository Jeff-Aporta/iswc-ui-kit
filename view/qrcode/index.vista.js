// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-qrcode&gt;</code>: el QR de cada mesa, con su enlace y su caducidad</h1>
  <p>Cada mesa (y cada caja) tiene su QR con su enlace. El QR caduca solo cuando pasa la fecha y caduca antes cuando se revoca: entonces deja de pintarse y avisa del estado. Los datos viven en la base de datos del navegador (motor de DER).</p>
</header>

<section>
  <h2>Mesas (con su fila en la base de datos del navegador)</h2>
  <div class="fila" id="mesas"></div>
  <p><button type="button" id="revocar">Revocar la mesa 1</button> <button type="button" id="restaurar">Restaurar la mesa 1</button></p>
</section>

<section>
  <h2>Caja (pick up)</h2>
  <div class="fila" id="cajas"></div>
</section>

<section>
  <h2>Sin fila y contenido libre</h2>
  <div class="fila" id="otras"></div>
</section>

<section>
  <h2>Registro</h2>
  <ul id="log"></ul>
  <p id="error"></p>
</section>
`);
