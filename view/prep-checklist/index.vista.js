// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-prep-checklist&gt;</code>: el checklist de preparación</h1>
  <p>Las recetas y sus puntos de preparación viven en la base de datos del navegador (motor de DER). El componente lee la receta del plato, marca los puntos ya hechos y avisa del cambio con <code>iswc-prep-checklist-change</code>.</p>
</header>

<section>
  <h2>La receta de la casa (la primera receta sembrada)</h2>
  <div class="fila">
    <iswc-prep-checklist id="principal" base="iswc-demo-prep"></iswc-prep-checklist>
  </div>
  <ul id="log"></ul>
</section>

<section>
  <h2>Las recetas sembradas (una por fila)</h2>
  <div class="fila" id="ejemplos"></div>
</section>

<section>
  <h2>Estados</h2>
  <div class="fila">
    <div>
      <p>Sin receta (sin puntos):</p>
      <iswc-prep-checklist id="vacio" base="" dish="Plato sin receta"></iswc-prep-checklist>
    </div>
    <div>
      <p>Solo lectura:</p>
      <iswc-prep-checklist id="soloLectura" base="" dish="Solo lectura" readonly points='[{"id":"s1","text":"Montar el plato","done":false}]'></iswc-prep-checklist>
    </div>
    <div>
      <p>Con puntos por propiedad (sin base de datos):</p>
      <iswc-prep-checklist id="propiedad" base="" dish="Emplatado" points='[{"id":"e1","text":"Colocar la salsa","done":true},{"id":"e2","text":"Poner la guarnición","done":false}]'></iswc-prep-checklist>
    </div>
  </div>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
