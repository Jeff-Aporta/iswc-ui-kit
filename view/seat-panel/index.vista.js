// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-seat-panel&gt;</code>: el panel de una mesa</h1>
  <p>La mesa, sus comensales, sus cuentas y los garzones viven en la base de datos del navegador (motor de DER por CDN, con el SHA pinado). El panel abre y cierra la mesa, le asigna el garzón y lista los comensales con su cuenta.</p>
</header>

<section>
  <h2>La mesa 2 (de la base de datos)</h2>
  <iswc-seat-panel id="panel" base="iswc-demo-seat-panel" mesa="m2" locale="en-US"></iswc-seat-panel>
  <ul id="log"></ul>
</section>

<section>
  <h2>La mesa 3, todavía cerrada y sin comensales</h2>
  <iswc-seat-panel id="panel-vacia" base="iswc-demo-seat-panel" mesa="m3" locale="en-US"></iswc-seat-panel>
</section>

<section>
  <h2>Variantes</h2>
  <div class="fila">
    <div>
      <p>Sin mesa (solo los atributos):</p>
      <iswc-seat-panel id="simple" numero="9" sector="barra" locale="en-US"></iswc-seat-panel>
    </div>
  </div>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
