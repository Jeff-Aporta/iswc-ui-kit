// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-table-chip&gt;</code>: la pastilla de una mesa</h1>
  <p>Las mesas viven en la base de datos del navegador (motor de DER por CDN, con el SHA pinado). Cada pastilla dice el número de la mesa, su capacidad, su sector y su estado; la mesa reservada lleva la «R». Un clic avisa de la mesa elegida.</p>
</header>

<section>
  <h2>Las mesas del salón (de la base de datos)</h2>
  <div class="salon" id="mesas"></div>
  <ul id="log"></ul>
</section>

<section>
  <h2>Variantes</h2>
  <div class="fila">
    <div>
      <p>Con comensales sentados (2 de 4):</p>
      <iswc-table-chip id="con-comensales" numero="8" capacidad="4" comensales="2" sector="barra" estado="ocupada"></iswc-table-chip>
    </div>
    <div>
      <p>Sin capacidad ni sector:</p>
      <iswc-table-chip id="simple" numero="9" estado="libre"></iswc-table-chip>
    </div>
    <div>
      <p>Sin número (la mesa vacía):</p>
      <iswc-table-chip id="vacia" estado="reservada"></iswc-table-chip>
    </div>
  </div>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
