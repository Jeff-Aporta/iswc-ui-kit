// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-list-query&gt;</code>: buscar, filtrar, ordenar y paginar</h1>
  <p>La lista va dentro. Con cada cambio, el componente dice qué pedir; aquí contesta una consulta de mentira.</p>
</header>
<iswc-list-query id="query" label="Buscar un producto" page-size="5"><ul id="items"></ul><iswc-theme-toggle slot="actions" scope="root"></iswc-theme-toggle></iswc-list-query>
<p id="error"></p>
`);
