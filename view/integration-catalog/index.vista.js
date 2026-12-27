// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-integration-catalog&gt;</code>: el catálogo de integraciones</h1>
  <p>El catálogo es la lista de integraciones filtrable por país, por categoría y por estado, con la ficha de cada una. Las integraciones de ejemplo se siembran en la base de datos del navegador (motor de DER).</p>
</header>

<section>
  <h2>El catálogo (todo, desde la base de datos)</h2>
  <p>Las seis integraciones de ejemplo (de Colombia y de México, en los tres estados).</p>
  <iswc-integration-catalog id="catalogo" base="iswc-demo-integraciones"></iswc-integration-catalog>
</section>

<section>
  <h2>Los filtros (pais, categoría y estado)</h2>
  <p>El mismo catálogo con el filtro por país puesto (Colombia).</p>
  <iswc-integration-catalog id="filtrado" base="iswc-demo-integraciones" pais="CO"></iswc-integration-catalog>
</section>

<section>
  <h2>Sin integraciones</h2>
  <p>Un catálogo sin base de datos y sin integraciones: avisa que no hay nada que mostrar.</p>
  <iswc-integration-catalog id="vacio" base=""></iswc-integration-catalog>
</section>

<section>
  <h2>Registro</h2>
  <ul id="log"></ul>
  <p id="error"></p>
</section>
`);
