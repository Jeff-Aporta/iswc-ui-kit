// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-batch-bar&gt;</code>: la barra de lo elegido</h1>
  <p>Cuántos hay elegidos, las acciones sobre ellos y soltar. «Abrir» solo aplica con uno y «Unir» con dos o más.</p>
</header>

<section>
  <h2>Con tres elegidos</h2>
  <iswc-batch-bar id="lote" count="3"></iswc-batch-bar>
  <ul id="log"></ul>
</section>

<section>
  <h2>Con uno y un control propio en el slot</h2>
  <iswc-batch-bar id="uno" count="1"><iswc-button variant="outlined">Etiquetar</iswc-button></iswc-batch-bar>
</section>
<p id="error"></p>
`);
