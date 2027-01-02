// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-node-card&gt;</code>: el estado de un equipo</h1>
  <p>Cada tarjeta se pinta desde un JSON <code>iswc-node-state/v1</code>. Los equipos de esta página son inventados.</p>
</header>

<section aria-label="Equipos">
  <h2>Normal</h2>
  <div class="rejilla" id="normales"></div>
</section>

<section>
  <h2>Compacta</h2>
  <div class="pila" id="compactas"></div>
</section>

<section>
  <h2>Barra de preferencias</h2>
  <iswc-theme-toggle scope="root"></iswc-theme-toggle>
  <p id="error"></p>
</section>
`);
