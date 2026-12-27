// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-media-assign&gt;</code>: la imagen de cada producto y de cada sección</h1>
  <p>Los productos, las secciones y las imágenes viven en la base de datos del navegador (motor de DER). El asignador muestra la galería, deja elegir la imagen de cada objetivo y guarda lo que se asigna.</p>
</header>

<section>
  <h2>El asignador de la app (por producto)</h2>
  <iswc-media-assign id="asignar"></iswc-media-assign>
  <ul id="log"></ul>
</section>

<section>
  <h2>Variantes</h2>
  <div class="fila">
    <div>
      <p>Por jerarquía (las secciones y sus descendientes):</p>
      <iswc-media-assign id="jerarquia"></iswc-media-assign>
    </div>
    <div>
      <p>Sin imágenes:</p>
      <iswc-media-assign id="sin-imagenes"></iswc-media-assign>
    </div>
    <div>
      <p>Sin objetivos:</p>
      <iswc-media-assign id="sin-objetivos"></iswc-media-assign>
    </div>
  </div>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
