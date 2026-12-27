// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-branch-selector&gt;</code>: el selector de local de una cadena</h1>
  <p>Los locales viven en la base de datos del navegador (motor de DER). El selector pinta la jerarquía (la cadena, sus zonas y sus locales), deja buscar por nombre o por código y avisa del alcance de los datos: qué se ve al cambiar de local. La elección se guarda en la base de datos.</p>
</header>

<section>
  <h2>La cadena (con la base de datos)</h2>
  <div id="selector-caja"></div>
</section>

<section>
  <h2>Los locales en la propiedad (sin base de datos)</h2>
  <div id="semilla-caja"></div>
</section>

<section>
  <h2>Una cadena sin locales</h2>
  <div id="vacio-caja"></div>
</section>

<section>
  <h2>Registro</h2>
  <ul id="log"></ul>
  <p id="error"></p>
</section>
`);
