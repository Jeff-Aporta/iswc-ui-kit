// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-tenant-selector&gt;</code>: el cliente activo, su jerarquía y qué datos cambian</h1>
  <p>Las cadenas, las zonas y los locales viven en la base de datos del navegador (motor de DER). El selector elige el cliente activo, muestra el camino (cadena › zona › local) y dice qué datos cambian con él.</p>
</header>

<section>
  <h2>El selector de la app (con jerarquía y alcance)</h2>
  <div class="fila">
    <iswc-tenant-selector id="selector"></iswc-tenant-selector>
  </div>
  <ul id="log"></ul>
</section>

<section>
  <h2>Variantes</h2>
  <div class="fila">
    <div>
      <p>Sin jerarquía:</p>
      <iswc-tenant-selector id="sin-jerarquia"></iswc-tenant-selector>
    </div>
    <div>
      <p>Sin alcance:</p>
      <iswc-tenant-selector id="sin-alcance"></iswc-tenant-selector>
    </div>
    <div>
      <p>Sin opciones:</p>
      <iswc-tenant-selector id="sin-opciones"></iswc-tenant-selector>
    </div>
    <div>
      <p>Sin jerarquía en los datos (el selector simple):</p>
      <iswc-tenant-selector id="simple"></iswc-tenant-selector>
    </div>
  </div>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
