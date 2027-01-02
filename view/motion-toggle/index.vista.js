// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-motion-toggle&gt;</code>: el optimizador de animaciones</h1>
  <p>Auto mide los fotogramas por segundo y aligera solo si el equipo no llega. Completas y Ligeras son la elección a mano. La página sabe cuál rige por <code>html[data-motion]</code>.</p>
</header>

<section>
  <h2>En una barra</h2>
  <div class="barra">
    <iswc-motion-toggle id="principal"></iswc-motion-toggle>
    <iswc-motion-toggle id="compacto" compact></iswc-motion-toggle>
    <iswc-prefs-clear id="limpiar" reload="false" confirm="false"></iswc-prefs-clear>
    <iswc-theme-toggle scope="root"></iswc-theme-toggle>
  </div>
</section>

<section>
  <h2>Lo que se aligera</h2>
  <div class="pista" aria-hidden="true"><span class="punto"></span></div>
  <p>Ahora rige: <strong id="rige"></strong></p>
  <p id="error"></p>
</section>
`);
