// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-floor-plan&gt;</code>: el plano del salón</h1>
  <p>Las mesas viven en la base de datos del navegador (motor de DER por CDN, con el SHA pinado). Se arrastran con el puntero o con las flechas del teclado, un clic pasa su estado al siguiente (libre → ocupada → reservada) y el filtro deja ver un sector o todos.</p>
</header>

<section>
  <h2>El plano (con el filtro por sector)</h2>
  <div class="fila">
    <iswc-floor-plan id="plano" base="iswc-demo-floor-plan"></iswc-floor-plan>
  </div>
  <ul id="log"></ul>
</section>

<section>
  <h2>Variantes</h2>
  <div class="fila">
    <div>
      <p>Filtrado por sector (solo la barra):</p>
      <iswc-floor-plan id="filtrado" base="iswc-demo-floor-plan-filtrado" filtro-sector="barra"></iswc-floor-plan>
    </div>
    <div>
      <p>Sin mesas (el estado vacío):</p>
      <iswc-floor-plan id="vacio" base="iswc-demo-floor-plan-vacio"></iswc-floor-plan>
    </div>
  </div>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
